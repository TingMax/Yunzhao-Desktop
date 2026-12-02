using System.Diagnostics;
using System.IO.Compression;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text.Json;

namespace Yunzhao.Settings;

// BITS owns downloads; its completion starts this executable in headless mode
// to validate/stage the package. Only the user's restart action replaces the app.
internal static class ReleaseInstaller
{
    internal sealed record Prepared(string Tag, string Version, string Directory);
    internal static string InstallDirectory => Path.GetDirectoryName(CoreClient.CoreExe()
        ?? throw new IOException("找不到 Yunzhao 程序目录。"))!;
    internal static string CacheDirectory => Path.Combine(Path.GetDirectoryName(CoreClient.SettingsPath)!, "Updates",
        Convert.ToHexString(SHA256.HashData(System.Text.Encoding.UTF8.GetBytes(InstallDirectory.ToUpperInvariant())))[..16]);
    private static string StatePath => Path.Combine(CacheDirectory, "ready.json");
    private static string DownloadPath => Path.Combine(CacheDirectory, "download.json");
    private static string WorkDirectory => Path.Combine(CacheDirectory, "package-background");
    internal static string ResultPath => Path.Combine(CacheDirectory, "result.json");
    private sealed record Download(ReleaseInfo Release, Guid Job, string? Error = null);
    internal sealed record TransferStatus(string Text, bool CanRetry = false);

    // Update.ps1 writes state.json before the install↔backup swap. If the helper
    // died mid-swap, finish or roll back before offering another download.
    internal static void TryRepairInterruptedSwap()
    {
        var seen = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        foreach (string cache in UpdateCaches())
        {
            if (!seen.Add(Path.GetFullPath(cache))) continue;
            string journal = Path.Combine(cache, "state.json");
            if (!File.Exists(journal)) continue;
            string script = Path.Combine(cache, "Update.ps1");
            if (!File.Exists(script))
                script = Path.Combine(AppContext.BaseDirectory, "Update.ps1");
            if (!File.Exists(script)) continue;
            string ready = Path.Combine(cache, "ready.json");
            var start = new ProcessStartInfo(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.System),
                "WindowsPowerShell", "v1.0", "powershell.exe"))
            {
                UseShellExecute = false,
                CreateNoWindow = true,
                WorkingDirectory = cache,
            };
            foreach (string arg in new[]
                     {
                         "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script,
                         "-StatePath", ready, "-RecoverOnly",
                     })
                start.ArgumentList.Add(arg);
            using var helper = Process.Start(start);
            helper?.WaitForExit(120_000);
        }
    }

    private static IEnumerable<string> UpdateCaches()
    {
        string root = Path.Combine(Path.GetDirectoryName(CoreClient.SettingsPath)!, "Updates");
        if (!Directory.Exists(root)) yield break;
        // Prefer this install's cache when the live tree is still discoverable.
        // The probe runs first so the yield stays outside the try block.
        bool preferLocal = false;
        try
        {
            preferLocal = CoreClient.CoreExe() != null && Directory.Exists(CacheDirectory);
        }
        catch (IOException) { }
        if (preferLocal)
            yield return CacheDirectory;
        foreach (string dir in Directory.EnumerateDirectories(root))
        {
            if (File.Exists(Path.Combine(dir, "state.json")))
                yield return dir;
        }
    }

    internal static Prepared? ReadPrepared(Version current)
    {
        var ready = ReadJson<Prepared>(StatePath);
        if (ready == null || !Version.TryParse(ready.Version, out var version) || version <= current) return null;
        if (!Path.GetFullPath(ready.Directory).StartsWith(CacheDirectory + Path.DirectorySeparatorChar, StringComparison.OrdinalIgnoreCase))
            throw new IOException("更新缓存路径无效，请重新下载。");
        ValidatePackage(ready.Directory, version);
        return ready;
    }

    internal static string? ReadFailure()
    {
        if (!File.Exists(ResultPath)) return null;
        using var result = JsonDocument.Parse(File.ReadAllText(ResultPath));
        string? error = result.RootElement.GetProperty("error").GetString();
        File.Delete(ResultPath);
        return string.IsNullOrEmpty(error) ? null : error;
    }

    internal static Process StartBackgroundDownload(ReleaseInfo release)
    {
        var start = BackgroundStart("--queue-update");
        start.ArgumentList.Add(Convert.ToBase64String(System.Text.Encoding.UTF8.GetBytes(JsonSerializer.Serialize(release))));
        return Process.Start(start) ?? throw new IOException("无法开始后台下载，请重试。");
    }

    internal static Process ResumeBackgroundDownload() => Process.Start(BackgroundStart("--resume-update"))
        ?? throw new IOException("无法恢复后台下载，请重试。");

    private static ProcessStartInfo BackgroundStart(string command)
    {
        var start = new ProcessStartInfo(Environment.ProcessPath!) { UseShellExecute = false, CreateNoWindow = true };
        start.ArgumentList.Add(command);
        return start;
    }

    internal static TransferStatus? ReadTransferStatus()
    {
        var download = ReadDownload();
        if (download == null || download.Release.Version <= CurrentVersion) return null;
        if (download.Error != null) return new("更新准备失败，请重试", true);
        using var job = BitsTransfer.Open(download.Job);
        // Job gone but the zip remains: the finish worker never ran (or died).
        // Offer retry so ResumeBackgroundDownload → Queue → Finish can finalize it,
        // instead of polling 「正在准备更新…」 forever with CanRetry=false.
        if (job == null) return File.Exists(Path.Combine(WorkDirectory, "release.zip"))
            ? new("更新准备中断，请重试", true) : new("下载未完成，请重试", true);
        if (job.CurrentState == BitsTransfer.State.Error)
        {
            // The package this job was fetching is gone from the server (its zip
            // was replaced by a newer release): fetch the one the manifest names now.
            Uri? current = null;
            try { current = ReleaseInfo.FetchLatestAsync(CancellationToken.None).GetAwaiter().GetResult()?.Download; }
            catch (HttpRequestException) { }
            if (current != null && current != download.Release.Download)
                return new("安装包已更新，请重新下载", true);
            return new("后台下载失败，请重试", true);
        }
        if (job.CurrentState == BitsTransfer.State.Transferred) return new("正在准备更新…");
        if (job.CurrentState == BitsTransfer.State.TransientError) return new("等待恢复后台下载…");
        var progress = job.CurrentProgress;
        return new(progress.Total is > 0 and < ulong.MaxValue
            ? $"正在后台下载… {Math.Min(100, progress.Transferred * 100 / progress.Total)}%" : "正在后台下载…");
    }

    internal static Version ProductVersion()
    {
        var core = CoreClient.CoreExe();
        if (!string.IsNullOrEmpty(core))
        {
            var info = FileVersionInfo.GetVersionInfo(core);
            if (info.FileMajorPart > 0 || info.FileMinorPart > 0)
                return new Version(info.FileMajorPart, info.FileMinorPart, info.FileBuildPart, info.FilePrivatePart);
        }
        var assembly = typeof(ReleaseInstaller).Assembly.GetName().Version ?? new Version(0, 0);
        return new Version(assembly.Major, assembly.Minor, Math.Max(0, assembly.Build), Math.Max(0, assembly.Revision));
    }

    private static Version CurrentVersion => ProductVersion();
    private static async Task<ReleaseInfo?> FetchLatestAsync() => await ReleaseInfo.FetchLatestAsync(CancellationToken.None);
    private static Download? ReadDownload() => ReadJson<Download>(DownloadPath);
    private static T? ReadJson<T>(string path)
    {
        try
        {
            // The worker atomically replaces/removes state as the UI reads progress.
            using var stream = new FileStream(path, FileMode.Open, FileAccess.Read, FileShare.Read | FileShare.Delete);
            return JsonSerializer.Deserialize<T>(stream) ?? throw new JsonException($"更新状态为空或不完整：{Path.GetFileName(path)}");
        }
        catch (FileNotFoundException) { return default; }
        catch (DirectoryNotFoundException) { return default; }
    }
    private static void SaveJson<T>(string path, T value)
    {
        string temporary = path + ".tmp";
        File.WriteAllText(temporary, JsonSerializer.Serialize(value));
        File.Move(temporary, path, true);
    }

    // Called before XAML starts. The mutex covers the short queue/finalize work,
    // not the transfer; closing any Yunzhao process never calls BITS.Cancel().
    internal static int RunBackground(string[] args)
    {
        Download? pending = null;
        string? cache = null;
        Mutex? mutex = null;
        bool acquired = false;
        try
        {
            cache = CacheDirectory;
            Directory.CreateDirectory(cache);
            mutex = new Mutex(false, @"Local\Yunzhao.Update." + Path.GetFileName(cache));
            try { mutex.WaitOne(); } catch (AbandonedMutexException) { }
            acquired = true;
            TryRepairInterruptedSwap();
            // Read once. Error reporting must not depend on the same corrupt or
            // inaccessible state that brought us into the catch branch.
            pending = ReadDownload();
            if (args[0] == "--queue-update")
            {
                var release = JsonSerializer.Deserialize<ReleaseInfo>(Convert.FromBase64String(args[1]))
                    ?? throw new JsonException("Missing release.");
                Queue(release, pending);
            }
            else if (args[0] == "--resume-update")
            {
                // A transfer can only be resumed while its source exists. When the
                // package was replaced on the server, start the one the manifest names.
                ReleaseInfo? latest = null;
                try { latest = FetchLatestAsync().GetAwaiter().GetResult(); }
                catch (HttpRequestException) { }
                var release = latest?.Download != null && latest.Version > CurrentVersion ? latest : pending?.Release;
                if (release != null) Queue(release, pending);
                else NotifyReady();
            }
            else if (args[0] == "--close-update") CloseQuietly(cache, pending);
            else Finish(pending);
            return 0;
        }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException or COMException or JsonException
            or FormatException or InvalidOperationException or ArgumentException or IndexOutOfRangeException)
        {
            App.LogCrash(error);
            if (cache != null)
            {
                try
                {
                    // A known transfer keeps its identity. Unknown/unreadable
                    // state is left intact, including any recoverable package.
                    SaveJson(Path.Combine(cache, "result.json"), new { error = $"更新未完成：{error.Message}" });
                    File.WriteAllText(Path.Combine(cache, "worker-error.txt"), error.ToString());
                    if (pending != null) SaveJson(DownloadPath, pending with { Error = error.Message });
                }
                catch (Exception reporting) when (reporting is IOException or UnauthorizedAccessException)
                { App.LogCrash(new AggregateException("无法写入更新错误状态", error, reporting)); }
            }
            return args[0] == "--finish-update" ? 0 : 1; // permanent failures wait for a retry, not callback loops
        }
        finally
        {
            if (acquired) mutex!.ReleaseMutex();
            mutex?.Dispose();
        }
    }

    private static void CloseQuietly(string cache, Download? pending)
    {
        try
        {
            if (pending != null)
            {
                using var job = BitsTransfer.Open(pending.Job);
                job?.Cancel();
            }
        }
        catch (Exception error) when (error is IOException or COMException or UnauthorizedAccessException)
        { }
        foreach (var path in new[] { DownloadPath, ResultPath, Path.Combine(cache, "worker-error.txt") })
        {
            try { if (File.Exists(path)) File.Delete(path); }
            catch (Exception error) when (error is IOException or UnauthorizedAccessException) { }
        }
    }

    private static void Queue(ReleaseInfo release, Download? pending)
    {
        if (release.Download == null || release.Version <= CurrentVersion) return;
        if (ReadPrepared(CurrentVersion) is { } ready && Version.Parse(ready.Version) >= release.Version)
        { NotifyReady(); return; }
        if (pending != null && pending.Release.Version > release.Version) release = pending.Release;
        if (release.Download == null) return;
        if (pending != null && pending.Release.Version >= release.Version && pending.Error == null)
        {
            bool finish = false;
            using (var existing = BitsTransfer.Open(pending.Job))
            {
                if (existing != null)
                {
                    existing.OnTransferred(Environment.ProcessPath!);
                    var state = existing.CurrentState;
                    finish = state == BitsTransfer.State.Transferred;
                    // A job in Error can never resume: its source is gone (the package
                    // was replaced) or BITS gave up. Resuming it returned to the same
                    // failure without ever starting a fresh download, which is why the
                    // second update always reported the first error again.
                    bool dead = state == BitsTransfer.State.Error || state == BitsTransfer.State.Cancelled ||
                                state == BitsTransfer.State.Acknowledged;
                    if (!finish && !dead) { existing.Resume(); return; }
                }
            }
            if (finish || File.Exists(Path.Combine(WorkDirectory, "release.zip"))) { Finish(pending); return; }
        }
        if (pending != null)
        {
            using var previous = BitsTransfer.Open(pending.Job);
            previous?.Cancel(); // only this install's superseded or failed transfer
        }
        if (Directory.Exists(WorkDirectory)) Directory.Delete(WorkDirectory, true);
        File.Delete(StatePath);
        Directory.CreateDirectory(WorkDirectory);
        using var job = BitsTransfer.Create("Yunzhao update " + Path.GetFileName(CacheDirectory));
        try
        {
            SaveJson(DownloadPath, new Download(release, job.Id));
            job.Add(release.ResolveFile(), Path.Combine(WorkDirectory, "release.zip"));
            job.OnTransferred(Environment.ProcessPath!);
            job.Resume();
        }
        catch { job.Cancel(); throw; }
    }

    private static void Finish(Download? pending)
    {
        if (pending == null) { NotifyReady(); return; }
        using (var job = BitsTransfer.Open(pending.Job))
        {
            if (job != null)
            {
                if (job.CurrentState == BitsTransfer.State.Error)
                { SaveJson(DownloadPath, pending with { Error = "后台下载失败" }); return; }
                if (job.CurrentState != BitsTransfer.State.Transferred) return;
                job.Complete();
            }
        }
        try
        {
            Finalize(pending);
        }
        catch (Exception error) when (error is IOException or InvalidDataException or UnauthorizedAccessException)
        {
            // A corrupt or mismatched download must not be retried forever: drop the
            // state and the partial package so the next attempt starts clean.
            try { File.Delete(DownloadPath); } catch (IOException) { }
            try { if (Directory.Exists(WorkDirectory)) Directory.Delete(WorkDirectory, true); } catch (IOException) { }
            throw;
        }
    }

    private static void Finalize(Download pending)
    {
        string zip = Path.Combine(WorkDirectory, "release.zip");
        if (pending.Release.Digest is not { Length: > 0 } digest)
            throw new IOException("更新包缺少校验值，已拒绝安装。");
        using (var stream = File.OpenRead(zip))
        {
            string actual = "sha256:" + Convert.ToHexString(SHA256.HashData(stream));
            if (!actual.Equals(digest, StringComparison.OrdinalIgnoreCase)) throw new IOException("更新包校验失败，请重新下载。");
        }
        string unpacked = Path.Combine(WorkDirectory, "unpacked");
        if (Directory.Exists(unpacked)) Directory.Delete(unpacked, true); // an interrupted extraction, not transfer data
        ZipFile.ExtractToDirectory(zip, unpacked);
        string root = File.Exists(Path.Combine(unpacked, "Yunzhao.exe"))
            ? unpacked
            : File.Exists(Path.Combine(unpacked, "Yunzhao", "Yunzhao.exe"))
                ? Path.Combine(unpacked, "Yunzhao")
                : Path.Combine(unpacked, "Atrium"); // older portable zips used this folder name
        ValidatePackage(root, pending.Release.Version);
        // Keep the helper in the update cache only. Do not copy into the live install
        // before the user agrees to restart; Restart already prefers cache/package.
        string helper = Path.Combine(root, "Update.ps1");
        if (File.Exists(helper))
        {
            try { File.Copy(helper, Path.Combine(CacheDirectory, "Update.ps1"), true); }
            catch (IOException) { }
        }
        SaveJson(StatePath, new Prepared(pending.Release.Tag, pending.Release.Version.ToString(), root));
        File.Delete(DownloadPath);
        File.Delete(zip);
        NotifyReady();
    }

    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern IntPtr FindWindow(string cls, string? title);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint process);
    [DllImport("user32.dll")] private static extern bool PostMessage(IntPtr hwnd, uint message, UIntPtr wp, IntPtr lp);
    private static void NotifyReady()
    {
        IntPtr host = FindWindow("YunzhaoCoreHost", null);
        if (host == IntPtr.Zero) return;
        GetWindowThreadProcessId(host, out uint pid);
        try
        {
            using var core = Process.GetProcessById((int)pid);
            if (string.Equals(core.MainModule?.FileName, CoreClient.CoreExe(), StringComparison.OrdinalIgnoreCase))
                PostMessage(host, 0x8000 + 11, UIntPtr.Zero, IntPtr.Zero);
        }
        catch (Exception error) when (error is ArgumentException or InvalidOperationException or System.ComponentModel.Win32Exception)
        { /* The core may have exited; it reads ready.json on its next startup. */ }
    }

    private static void ValidatePackage(string directory, Version expected)
    {
        string core = Path.Combine(directory, "Yunzhao.exe");
        string settings = Path.Combine(directory, "Settings", "Yunzhao.Settings.exe");
        if (!File.Exists(core) || !File.Exists(settings) || !File.Exists(Path.ChangeExtension(settings, ".dll")))
            throw new IOException("更新包缺少程序文件，请重新下载。");
        // The calendar ships as its own Electron program. Installing a package without it
        // silently removed the user's calendar, so a package that drops it is refused.
        string calendar = Path.Combine(directory, "Calendar", "YunzhaoNote.exe");
        if (!File.Exists(calendar))
            throw new IOException("更新包缺少日历程序（Calendar\\YunzhaoNote.exe），请重新下载。");
        var info = FileVersionInfo.GetVersionInfo(core);
        var version = new Version(info.FileMajorPart, info.FileMinorPart, info.FileBuildPart, info.FilePrivatePart);
        var settingsInfo = FileVersionInfo.GetVersionInfo(Path.ChangeExtension(settings, ".dll"));
        var settingsVersion = new Version(settingsInfo.FileMajorPart, settingsInfo.FileMinorPart, settingsInfo.FileBuildPart, settingsInfo.FilePrivatePart);
        if (version != expected || settingsVersion != expected) throw new IOException("更新包与发布版本不一致，请重新下载。");
    }

    internal static void Restart(Prepared ready, bool startCore)
    {
        TryRepairInterruptedSwap();
        ValidatePackage(ready.Directory, Version.Parse(ready.Version));
        // Prefer Update.ps1 from the downloaded package so a rename-era install that still
        // has Atrium.Settings.exe can be replaced by a helper that accepts that layout.
        string script = Path.Combine(CacheDirectory, "Update.ps1");
        string fromPackage = Path.Combine(ready.Directory, "Update.ps1");
        string fromApp = Path.Combine(AppContext.BaseDirectory, "Update.ps1");
        string source = File.Exists(fromPackage) ? fromPackage : fromApp;
        // Windows PowerShell 5.1 needs a BOM to read the helper's Chinese messages.
        File.WriteAllText(script, File.ReadAllText(source), new System.Text.UTF8Encoding(true));
        var start = new ProcessStartInfo(Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.System),
            "WindowsPowerShell", "v1.0", "powershell.exe")) { UseShellExecute = false, CreateNoWindow = true, WorkingDirectory = CacheDirectory };
        foreach (string arg in new[] { "-NoProfile", "-ExecutionPolicy", "Bypass", "-File", script,
            "-InstallDirectory", InstallDirectory, "-PackageDirectory", ready.Directory, "-StatePath", StatePath,
            "-WaitForProcessId", Environment.ProcessId.ToString(), "-StartCore", startCore ? "1" : "0" }) start.ArgumentList.Add(arg);
        // Check before closing any UI. Program Files installations need a writable
        // parent directory; do not stop the app and then discover access was denied.
        string probe = Path.Combine(Path.GetDirectoryName(InstallDirectory)!, ".yunzhao-update-" + Guid.NewGuid().ToString("N"));
        using (File.Create(probe)) { }
        File.Delete(probe);
        using var helper = Process.Start(start) ?? throw new IOException("无法启动更新，请重试。");
    }
}
