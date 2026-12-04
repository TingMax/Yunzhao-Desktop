<#
.SYNOPSIS
  Builds Yunzhao and assembles a portable folder: dist/Yunzhao/.

.DESCRIPTION
  native (CMake, MSVC) -> settings (dotnet publish, self-contained WinUI 3)
  -> calendar (Electron win-unpacked) -> dist.
  Layout:
    dist/Yunzhao/Yunzhao.exe
    dist/Yunzhao/Settings/Yunzhao.Settings.exe (+ WinUI runtime, Fonts)
    dist/Yunzhao/Calendar/YunzhaoNote.exe (+ Electron runtime)
    dist/Yunzhao/Island/focusd-island.exe (when prebuilt)
    dist/Yunzhao/Teacher/ (backend + frontend/dist when present)
    dist/Yunzhao/Update.ps1, Uninstall.ps1, LICENSE
  -Zip also writes dist/Yunzhao-<version>-win-x64.zip.
#>
param(
    [string]$Configuration = "Release",
    [switch]$Zip,
    [switch]$Development
)
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$dist = Join-Path $root $(if ($Development) { "dist/Development/Yunzhao" } else { "dist/Yunzhao" })
$buildDirectory = if ($Development) { 'native/build/development' } else { 'native/build/win-x64' }
$developmentFlag = if ($Development) { 'ON' } else { 'OFF' }

function Get-YunzhaoReleaseVersion {
    # Same scrape used for the zip name; CMake project VERSION is the release number.
    $match = Select-String -Path (Join-Path $root 'native\CMakeLists.txt') `
        -Pattern 'project\(yunzhao_native VERSION (\d+\.\d+\.\d+)'
    if (-not $match) {
        throw 'native/CMakeLists.txt: missing project(yunzhao_native VERSION x.y.z)'
    }
    return $match.Matches[0].Groups[1].Value
}

function Assert-CoreRcMatchesRelease([string]$Version) {
    $rcPath = Join-Path $root 'native\core\core.rc'
    $fileVersion = Select-String -Path $rcPath -Pattern 'VALUE "FileVersion", "(\d+\.\d+\.\d+)"'
    $productVersion = Select-String -Path $rcPath -Pattern 'VALUE "ProductVersion", "(\d+\.\d+\.\d+)"'
    if (-not $fileVersion -or -not $productVersion) {
        throw "native/core/core.rc: missing FileVersion/ProductVersion string values"
    }
    $fv = $fileVersion.Matches[0].Groups[1].Value
    $pv = $productVersion.Matches[0].Groups[1].Value
    if ($fv -ne $Version -or $pv -ne $Version) {
        throw ("native/core/core.rc FileVersion/ProductVersion ($fv / $pv) != CMake $Version; " +
               'update core.rc when bumping project VERSION in native/CMakeLists.txt')
    }
}

function Assert-PackageLayout([string]$Directory) {
    $required = @(
        (Join-Path $Directory 'Yunzhao.exe'),
        (Join-Path $Directory 'Settings\Yunzhao.Settings.exe'),
        (Join-Path $Directory 'Settings\Yunzhao.Settings.dll'),
        (Join-Path $Directory 'Calendar\YunzhaoNote.exe')
    )
    $missing = @($required | Where-Object { -not (Test-Path -LiteralPath $_) })
    if ($missing.Count -gt 0) {
        throw ("package incomplete (matches ReleaseInstaller.ValidatePackage): missing " +
               (($missing | ForEach-Object { $_.Substring($Directory.Length).TrimStart('\') }) -join ', '))
    }
}

function Publish-Teacher([string]$Destination) {
    $teacherRoot = Join-Path $root 'third_party\teacher_works'
    $server = Join-Path $teacherRoot 'backend\server.js'
    $frontendDist = Join-Path $teacherRoot 'frontend\dist'
    if (-not (Test-Path -LiteralPath $server)) {
        Write-Host "teacher_works missing; skipping Teacher package"
        return
    }
    if (-not (Test-Path -LiteralPath (Join-Path $frontendDist 'index.html'))) {
        $frontend = Join-Path $teacherRoot 'frontend'
        if (Test-Path -LiteralPath (Join-Path $frontend 'package.json')) {
            Push-Location $frontend
            try {
                if (-not (Test-Path -LiteralPath (Join-Path $frontend 'node_modules'))) {
                    npm install --no-fund --no-audit
                    if ($LASTEXITCODE) { throw "teacher frontend npm install failed" }
                }
                npm run build
                if ($LASTEXITCODE) { throw "teacher frontend build failed" }
            }
            finally { Pop-Location }
        }
    }
    if (-not (Test-Path -LiteralPath (Join-Path $frontendDist 'index.html'))) {
        Write-Host "teacher frontend/dist missing; packaging backend only"
    }
    $backendSrc = Join-Path $teacherRoot 'backend'
    $backendOut = Join-Path $Destination 'backend'
    New-Item -ItemType Directory -Force -Path $backendOut | Out-Null
    Get-ChildItem -LiteralPath $backendSrc -Force | Where-Object {
        $_.Name -notin @('node_modules', 'uploads', 'database.sqlite', '.jwt-secret', '.initial-admin-password')
    } | ForEach-Object {
        Copy-Item -LiteralPath $_.FullName -Destination (Join-Path $backendOut $_.Name) -Recurse -Force
    }
    Push-Location $backendOut
    try {
        npm install --omit=dev --no-fund --no-audit
        if ($LASTEXITCODE) { throw "teacher backend npm install failed" }
    }
    finally { Pop-Location }
    if (Test-Path -LiteralPath (Join-Path $frontendDist 'index.html')) {
        $frontOut = Join-Path $Destination 'frontend\dist'
        New-Item -ItemType Directory -Force -Path $frontOut | Out-Null
        Copy-Item -Path (Join-Path $frontendDist '*') -Destination $frontOut -Recurse -Force
    }
    Write-Host "teacher packaged: $Destination"
}

function Publish-Calendar([string]$Destination, [string]$Version) {
    $noteRoot = Join-Path $root 'third_party\yunzhao_note2'
    $unpacked = Join-Path $noteRoot 'dist\win-unpacked'
    $exe = Join-Path $unpacked 'YunzhaoNote.exe'
    $asar = Join-Path $unpacked 'resources\app.asar'
    $schemaSrc = Join-Path $noteRoot 'src\main\db\db-schema.js'

    $needCalendarRebuild = -not (Test-Path -LiteralPath $exe)
    if (-not $needCalendarRebuild -and (Test-Path -LiteralPath $schemaSrc)) {
        $srcStamp = (Get-Item -LiteralPath $schemaSrc).LastWriteTimeUtc
        $packStamp = if (Test-Path -LiteralPath $asar) {
            (Get-Item -LiteralPath $asar).LastWriteTimeUtc
        } else {
            (Get-Item -LiteralPath $exe).LastWriteTimeUtc
        }
        if ($srcStamp -gt $packStamp) {
            Write-Host "Calendar package stale (db-schema newer than app.asar); rebuilding..."
            $needCalendarRebuild = $true
        }
    }
    if (-not $needCalendarRebuild -and (Test-Path -LiteralPath $schemaSrc) -and (Test-Path -LiteralPath $asar)) {
        $srcMatch = Select-String -Path $schemaSrc -Pattern 'DATABASE_SCHEMA_VERSION\s*=\s*(\d+)' | Select-Object -First 1
        $packMatch = Select-String -Path $asar -Pattern 'DATABASE_SCHEMA_VERSION\s*=\s*(\d+)' | Select-Object -First 1
        if ($srcMatch -and $packMatch -and $srcMatch.Matches[0].Groups[1].Value -ne $packMatch.Matches[0].Groups[1].Value) {
            Write-Host ("Calendar schema mismatch (source {0} vs packaged {1}); rebuilding..." -f `
                $srcMatch.Matches[0].Groups[1].Value, $packMatch.Matches[0].Groups[1].Value)
            $needCalendarRebuild = $true
        }
    }

    if ($needCalendarRebuild) {
        if (-not (Test-Path -LiteralPath $noteRoot)) {
            throw "calendar source missing: $noteRoot"
        }
        Push-Location $noteRoot
        try {
            if (-not (Test-Path -LiteralPath (Join-Path $noteRoot 'node_modules'))) {
                npm install --no-fund --no-audit
                if ($LASTEXITCODE) { throw "calendar npm install failed" }
            }
            npm run build:unpack:win
            if ($LASTEXITCODE) { throw "calendar build:unpack:win failed" }
        }
        finally {
            Pop-Location
        }
    }
    if (-not (Test-Path -LiteralPath $exe)) {
        throw "Calendar package missing: expected $exe (npm run build:unpack:win in third_party/yunzhao_note2)"
    }
    New-Item -ItemType Directory -Force -Path $Destination | Out-Null
    Copy-Item -Path (Join-Path $unpacked '*') -Destination $Destination -Recurse -Force

    # Stamp Windows FileVersion on the packaged exe to the Yunzhao release.
    # Do not rewrite third_party/yunzhao_note2/package.json: calendar's own updater
    # uses app.getVersion() for the separate yunzhao_note product line.
    $destExe = Join-Path $Destination 'YunzhaoNote.exe'
    $icon = Join-Path $root 'assets\yunzhao.ico'
    & (Join-Path $PSScriptRoot 'set-version-info.ps1') `
        -Exe $destExe `
        -Icon $icon `
        -Description 'Yunzhao 日历课表' `
        -Product 'Yunzhao' `
        -Version $Version
}

Push-Location $root
try {
    $version = Get-YunzhaoReleaseVersion
    Assert-CoreRcMatchesRelease $version

    cmake --preset win-x64 -S native -B $buildDirectory "-DYUNZHAO_DEVELOPMENT=$developmentFlag"
    if ($LASTEXITCODE) { throw "cmake configure failed" }
    cmake --build $buildDirectory --config $Configuration
    if ($LASTEXITCODE) { throw "native build failed" }

    if (Test-Path $dist) {
        # A running Yunzhao (or its settings window) locks files: stop before deleting anything.
        $full = (Resolve-Path $dist).Path
        $expected = [IO.Path]::GetFullPath((Join-Path $root $(if ($Development) { 'dist/Development/Yunzhao' } else { 'dist/Yunzhao' })))
        if (![string]::Equals($full, $expected, [StringComparison]::OrdinalIgnoreCase)) { throw 'Unexpected distribution path' }
        $busy = @(Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.Path -and $_.Path.StartsWith($full + '\', [StringComparison]::OrdinalIgnoreCase) })
        if ($busy) { throw "dist/Yunzhao is in use by $(($busy | ForEach-Object { "$($_.Name) ($($_.Id))" }) -join ', '); close it first" }
        Remove-Item -Recurse -Force $dist
    }
    New-Item -ItemType Directory -Force $dist | Out-Null
    $settingsOut = Join-Path $dist 'Settings'
    dotnet publish settings/Yunzhao.Settings/Yunzhao.Settings.csproj -c $Configuration -p:YunzhaoDevelopment=$($Development.IsPresent.ToString().ToLowerInvariant()) -o $settingsOut
    if ($LASTEXITCODE) { throw "settings publish failed" }

    Copy-Item (Join-Path "$buildDirectory/$Configuration" "Yunzhao.exe") $dist
    Publish-Calendar (Join-Path $dist 'Calendar') $version

    $island = Join-Path $root "third_party\fly-island\src-tauri\target\release\focusd-island.exe"
    if (Test-Path -LiteralPath $island) {
        $islandDir = Join-Path $dist "Island"
        New-Item -ItemType Directory -Force -Path $islandDir | Out-Null
        Copy-Item -LiteralPath $island -Destination (Join-Path $islandDir "focusd-island.exe")
    }

    # The pet keeps its frontend inside its executable, so the bundle has to exist first.
    $petRoot = Join-Path $root 'third_party\pet'
    if (Test-Path -LiteralPath $petRoot) {
        Push-Location $petRoot
        try {
            if (-not (Test-Path -LiteralPath (Join-Path $petRoot 'node_modules'))) {
                npm install --no-fund --no-audit
                if ($LASTEXITCODE) { throw "pet npm install failed" }
            }
            npm run build
            if ($LASTEXITCODE) { throw "pet frontend build failed" }
        }
        finally { Pop-Location }
    }

    $pet = Join-Path $root "third_party\pet\src-tauri\target\release\yunzhao-pet.exe"
    if (Test-Path -LiteralPath $pet) {
        $petDir = Join-Path $dist "Pet"
        New-Item -ItemType Directory -Force -Path $petDir | Out-Null
        Copy-Item -LiteralPath $pet -Destination (Join-Path $petDir "yunzhao-pet.exe")
    }

    Publish-Teacher (Join-Path $dist 'Teacher')
    Get-ChildItem $dist -Recurse -File | Where-Object { $_.Extension -eq '.pdb' -or $_.Name -eq 'createdump.exe' -or $_.Name -eq 'Microsoft.DiaSymReader.Native.amd64.dll' } | Remove-Item -Force
    # Drop unused .NET / WinUI satellites. Keep zh-CN (and en-*); real folders use zh-TW, not zh-Hant.
    Get-ChildItem $dist -Directory -Recurse | Where-Object {
        $_.Name -match '^(cs|de|es|fr|it|ja|ko|pl|pt-BR|ru|tr|zh-Hant|zh-TW)$'
    } | Remove-Item -Recurse -Force
    if ($Development) { Set-Content -LiteralPath (Join-Path $dist 'development.txt') -Value 'Development distribution: does not register or change Windows startup.' }
    Copy-Item (Join-Path $PSScriptRoot "Update.ps1") $dist
    Copy-Item (Join-Path $PSScriptRoot "Uninstall.ps1") $dist
    Copy-Item LICENSE $dist

    Assert-PackageLayout $dist

    if ($Zip) {
        $zipPath = if ($Development) { Join-Path $root "dist/Development/Yunzhao-$version-development-win-x64.zip" }
                   else { Join-Path $root "dist/Yunzhao-$version-win-x64.zip" }
        if (Test-Path $zipPath) { Remove-Item $zipPath }
        Compress-Archive -Path $dist -DestinationPath $zipPath
        Write-Host "wrote $zipPath"
    }
    Write-Host "dist ready: $dist"
}
finally {
    Pop-Location
}
