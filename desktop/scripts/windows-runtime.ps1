# Build in a fresh directory. Signing a hard link would modify uv's shared cache.
param(
    [Parameter(Mandatory)][string]$OutputDir,
    [ValidateSet("prepare", "pack")][string]$Step = "prepare",
    [switch]$RequireSignatures
)
$ErrorActionPreference = "Stop"
$PSNativeCommandUseErrorActionPreference = $true
$resources = Join-Path $PSScriptRoot "../src-tauri/resources"
$root = Join-Path $OutputDir runtime
$python = Join-Path $root Scripts/python.exe
$uv = Join-Path $PSScriptRoot "../src-tauri/binaries/uv-x86_64-pc-windows-msvc.exe"
$archive = Join-Path $OutputDir nurb-windows-x64-runtime.zip

if ($Step -eq "prepare") {
    New-Item -Type Directory $root | Out-Null
    $env:UV_PYTHON_INSTALL_DIR = Join-Path $OutputDir managed
    $env:UV_NO_CONFIG = "1"
    & $uv python install 3.13 --no-bin
    $base = & $uv python find --managed-python --no-project 3.13
    # A full standalone distribution keeps sys.prefix relative to python.exe.
    # A venv would still point at the runner's interpreter after extraction.
    Copy-Item -Recurse (Split-Path $base) (Join-Path $root Scripts)
    # nurb draws no Tk windows, and SignTool rejects some builds of these DLLs as malformed.
    Remove-Item "$root/Scripts/DLLs/tcl86t.dll", "$root/Scripts/DLLs/tk86t.dll", "$root/Scripts/DLLs/_tkinter.pyd", "$root/Scripts/tcl" -Recurse -Force
    $site = Join-Path $root Scripts/Lib/site-packages
    $install = @("pip", "install", "--python", $python, "--target", $site, "--link-mode", "copy", "--no-deps")
    & $uv @install --require-hashes --only-binary :all: -r "$resources/requirements.lock"
    $wheel = Get-Item "$resources/nurb-*.whl"
    & $uv @install $wheel.FullName
    # Console shims and the local wheel receipt contain absolute runner paths.
    Remove-Item "$site/bin" -Recurse -Force
    Remove-Item "$site/nurb-*.dist-info/direct_url.json"
    Copy-Item "$PSScriptRoot/../src/licenses/OCCT_*.txt" "$root/Scripts"
}

$unsigned = foreach ($file in Get-ChildItem $root -File -Recurse -Include *.exe,*.dll,*.pyd) {
    $status = (Get-AuthenticodeSignature -LiteralPath $file.FullName).Status
    if ($status -eq "Valid") { continue }
    if ($status -ne "NotSigned" -or ($Step -eq "pack" -and $RequireSignatures)) {
        throw "$($file.FullName) signature status: $status"
    }
    [IO.Path]::GetRelativePath($OutputDir, $file.FullName)
}
if ($Step -eq "prepare") {
    $unsigned | Set-Content "$OutputDir/unsigned.txt" -Encoding utf8NoBOM
    return
}

tar.exe -acf $archive -C $root Scripts
$hash = (Get-FileHash $archive -Algorithm SHA256).Hash.ToLowerInvariant()
if ($env:GITHUB_ENV) { "NURB_WINDOWS_RUNTIME_SHA256=$hash" >> $env:GITHUB_ENV }
$hash
