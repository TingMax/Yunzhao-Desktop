using System.Runtime.InteropServices;
using Microsoft.UI.Xaml;

namespace Yunzhao.Settings;

public partial class App : Application
{
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern IntPtr FindWindow(string? cls, string title);
    [DllImport("user32.dll")] private static extern bool SetForegroundWindow(IntPtr hwnd);
    [DllImport("user32.dll")] private static extern bool ShowWindow(IntPtr hwnd, int cmd);
    [DllImport("user32.dll")] private static extern bool PostMessage(IntPtr hwnd, uint message, UIntPtr wparam, IntPtr lparam);
    [DllImport("user32.dll")] private static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint process);
    [DllImport("user32.dll", CharSet = CharSet.Unicode)] private static extern int MessageBox(IntPtr hwnd, string text, string title, uint type);
    internal const uint OpenAboutMessage = 0x8000 + 31;

    public const string WindowTitle = "Yunzhao 设置";
    private const string LegacyWindowTitle = "Atrium 设置";
    private static Mutex? s_instance;
    private MainWindow? _window;

    public App()
    {
        InitializeComponent();
        // A crash leaves its exception in %LOCALAPPDATA%\Yunzhao\logs\settings.log (WinUI itself reports only 0xc000027b).
        UnhandledException += (_, e) => LogCrash(e.Exception);
    }

    public static void LogCrash(Exception e)
    {
        try
        {
            var dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "Yunzhao", "logs");
            Directory.CreateDirectory(dir);
            File.AppendAllText(Path.Combine(dir, "settings.log"), $"{DateTime.Now:yyyy-MM-dd HH:mm:ss} {e}\n");
        }
        catch (IOException) { }
        catch (UnauthorizedAccessException) { }
    }

    protected override void OnLaunched(LaunchActivatedEventArgs args)
    {
        // Single instance: a second launch (tray menu, double click) brings the
        // existing window to the front instead of opening another one.
        s_instance = new Mutex(true, @"Local\Yunzhao.Settings", out bool created);
        if (!created)
        {
            // The first instance may still be creating its window. Retry briefly
            // instead of exiting silently when the mutex is held but FindWindow misses.
            IntPtr other = IntPtr.Zero;
            for (int attempt = 0; attempt < 20 && other == IntPtr.Zero; attempt++)
            {
                if (attempt > 0) Thread.Sleep(50);
                // Title was renamed from Atrium; try both so an already-open window still comes forward.
                other = FindWindow(null, WindowTitle);
                if (other == IntPtr.Zero)
                    other = FindWindow(null, LegacyWindowTitle);
            }
            if (other != IntPtr.Zero)
            {
                GetWindowThreadProcessId(other, out uint pid);
                bool same = false;
                try
                {
                    using var process = System.Diagnostics.Process.GetProcessById((int)pid);
                    same = string.Equals(process.MainModule?.FileName, Environment.ProcessPath, StringComparison.OrdinalIgnoreCase);
                }
                catch (Exception error) when (error is ArgumentException or InvalidOperationException or System.ComponentModel.Win32Exception) { }
                if (!same)
                {
                    MessageBox(IntPtr.Zero, "另一位置的 Yunzhao 设置正在运行。请先关闭该窗口，再打开本目录中的设置中心。", "Yunzhao", 0x40);
                    Exit();
                    return;
                }
                ShowWindow(other, 9 /* SW_RESTORE */);
                SetForegroundWindow(other);
                var command = Environment.GetCommandLineArgs();
                int page = Array.IndexOf(command, "--page");
                if (page >= 0 && page + 1 < command.Length && command[page + 1] == "about")
                    PostMessage(other, OpenAboutMessage, UIntPtr.Zero, IntPtr.Zero);
            }
            Exit();
            return;
        }
        try
        {
            _window = new MainWindow();
            _window.Activate();
        }
        catch (Exception e)
        {
            LogCrash(e);
            throw;
        }
    }

    internal static void SignalStartupReady(bool coreReady)
    {
        var command = Environment.GetCommandLineArgs();
        if (command.Contains("--require-core-ready") && !coreReady) return;
        int index = Array.IndexOf(command, "--ready-event");
        if (index < 0 || index + 1 >= command.Length || !command[index + 1].StartsWith(@"Local\Yunzhao.Update.Settings.", StringComparison.Ordinal)) return;
        try
        {
            using var ready = EventWaitHandle.OpenExisting(command[index + 1]);
            ready.Set();
        }
        catch (WaitHandleCannotBeOpenedException) { }
    }
}
