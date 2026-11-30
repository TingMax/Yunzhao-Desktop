param(
    [Parameter(Mandatory)][string]$Exe,
    [Parameter(Mandatory)][string]$Icon,
    [Parameter(Mandatory)][string]$Description,
    [Parameter(Mandatory)][string]$Version,
    [string]$Product = "Yunzhao",
    [string]$Company = "Yunzhao",
    [string]$Copyright = "MIT License"
)
$ErrorActionPreference = 'Stop'

# electron-builder leaves the Electron runtime's own resource block in place
# ("Electron", "GitHub, Inc."), so the taskbar and the file properties name a
# different product. rcedit rewrites that block and the icon in one pass.
#
# -Version is the Yunzhao release (native/CMakeLists.txt project VERSION). It is
# independent of third_party/yunzhao_note2/package.json, which stays on the
# yunzhao_note product line for app.getVersion() / in-app updates.
if ($Version -notmatch '^\d+\.\d+\.\d+(\.\d+)?$') {
    throw "Version must be x.y.z or x.y.z.w, got: $Version"
}
$fileVersion = if ($Version -match '^\d+\.\d+\.\d+$') { "$Version.0" } else { $Version }

$rcedit = Get-ChildItem "$env:LOCALAPPDATA\electron-builder\Cache\winCodeSign" -Recurse -Filter "rcedit-x64.exe" -ErrorAction SilentlyContinue |
    Select-Object -First 1
if (-not $rcedit) { throw "rcedit-x64.exe not found in the electron-builder cache" }
if (-not (Test-Path $Exe)) { throw "missing $Exe" }

& $rcedit.FullName $Exe `
    --set-icon $Icon `
    --set-version-string "FileDescription" $Description `
    --set-version-string "ProductName" $Product `
    --set-version-string "CompanyName" $Company `
    --set-version-string "LegalCopyright" $Copyright `
    --set-file-version $fileVersion `
    --set-product-version $fileVersion
if ($LASTEXITCODE) { throw "rcedit failed for $Exe ($LASTEXITCODE)" }

$vi = (Get-Item $Exe).VersionInfo
Write-Output ("{0}: {1} / {2} / {3}" -f (Split-Path $Exe -Leaf), $vi.FileDescription, $vi.ProductName, $vi.FileVersion)
