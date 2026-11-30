using System.Runtime.InteropServices;
using System.Text;

namespace Yunzhao.Settings;

// Writes translation API keys to the same Windows Credential Manager entries
// fly-island's keyring uses (target = "{provider}.com.focusd.island.translation").
internal static class IslandCredentials
{
    private const string Service = "com.focusd.island.translation";

    public static void SaveTranslationSecret(string provider, string secret)
    {
        string user = string.IsNullOrWhiteSpace(provider) ? "siliconflow" : provider.Trim();
        string target = user + "." + Service;
        if (string.IsNullOrEmpty(secret))
        {
            CredDelete(target, 1 /* CRED_TYPE_GENERIC */, 0);
            return;
        }

        byte[] bytes = Encoding.UTF8.GetBytes(secret);
        var blob = Marshal.AllocHGlobal(bytes.Length);
        try
        {
            Marshal.Copy(bytes, 0, blob, bytes.Length);
            var cred = new Credential
            {
                Type = 1,
                TargetName = target,
                UserName = user,
                CredentialBlobSize = (uint)bytes.Length,
                CredentialBlob = blob,
                Persist = 3, // CRED_PERSIST_ENTERPRISE / local machine for current user store
                AttributeCount = 0,
                Attributes = IntPtr.Zero,
            };
            if (!CredWrite(ref cred, 0))
                throw new InvalidOperationException("无法写入 Windows 凭据管理器（翻译密钥）。");
        }
        finally
        {
            Marshal.FreeHGlobal(blob);
        }
    }

    [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
    private struct Credential
    {
        public uint Flags;
        public uint Type;
        public string TargetName;
        public string? Comment;
        public System.Runtime.InteropServices.ComTypes.FILETIME LastWritten;
        public uint CredentialBlobSize;
        public IntPtr CredentialBlob;
        public uint Persist;
        public uint AttributeCount;
        public IntPtr Attributes;
        public string? TargetAlias;
        public string? UserName;
    }

    [DllImport("advapi32.dll", EntryPoint = "CredWriteW", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool CredWrite(ref Credential credential, uint flags);

    [DllImport("advapi32.dll", EntryPoint = "CredDeleteW", CharSet = CharSet.Unicode, SetLastError = true)]
    private static extern bool CredDelete(string targetName, uint type, uint flags);
}
