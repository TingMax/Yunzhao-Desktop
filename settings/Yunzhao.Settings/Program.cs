namespace Yunzhao.Settings;

internal static class Program
{
    [STAThread]
    private static int Main(string[] args)
    {
        // Never the install folder: what this starts would inherit it, and a folder some process
        // is in cannot be replaced by an update.
        string profile = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
        if (Directory.Exists(profile)) Environment.CurrentDirectory = profile;
        // A BITS completion launches the same executable without creating XAML,
        // a window, a graphics device, or the settings-window singleton.
        if (args.Length > 0 && args[0] is "--queue-update" or "--finish-update" or "--resume-update" or "--close-update")
            return Task.Run(() => ReleaseInstaller.RunBackground(args)).GetAwaiter().GetResult();
        // Finish or roll back an install↔backup swap that died mid-way.
        // Skip while the updater is verifying this very launch (--ready-event): the
        // journal is still open on purpose and moving the live tree would roll back
        // a successful swap under the new processes.
        if (!args.Contains("--ready-event"))
        {
            try { ReleaseInstaller.TryRepairInterruptedSwap(); }
            catch (Exception error) when (error is IOException or UnauthorizedAccessException or System.ComponentModel.Win32Exception)
            { App.LogCrash(error); }
        }
        XamlGeneratedProgram.XamlGeneratedMain();
        return 0;
    }
}
