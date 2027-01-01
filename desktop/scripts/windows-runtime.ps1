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
. "$PSScriptRoot/signed-copy.ps1"

# The signed copies a pinned release shipped go back in for every file that is still the same
# program, so python.exe and the libraries keep the hash antivirus programs already know.
# Returns what is left to sign.
function Restore-SignedCopies([string[]]$Files) {
    $pin = Get-Content "$PSScriptRoot/windows-signed-runtime.json" | ConvertFrom-Json
    $zip = Join-Path $OutputDir pinned.zip
    $signed = Join-Path $OutputDir pinned
    # Quiet, or it would land in what this function returns.
    curl.exe -fsSL --max-time 60 --retry 3 --retry-all-errors -o $zip "https://github.com/Shpigford/nurb/releases/download/v$($pin.release)/nurb-windows-x64-runtime.zip" | Out-Host
    if ((Get-FileHash $zip -Algorithm SHA256).Hash -ne $pin.sha256) {
        throw "The Windows runtime of $($pin.release) is not the file windows-signed-runtime.json pins."
    }
    New-Item -Type Directory $signed | Out-Null
    tar.exe -xf $zip -C $signed
    $list = Join-Path $OutputDir unsigned.txt
    $same = Join-Path $OutputDir same.txt
    $Files | Set-Content $list -Encoding utf8NoBOM
    node "$PSScriptRoot/signed-runtime.mjs" $OutputDir/runtime $signed $list $same | Out-Host
    $kept = @(Get-Content $same | Where-Object { $_ } | Where-Object {
        $ours = Test-OurSignature (Join-Path $signed $_) $pin.signer
        if (-not $ours) { Write-Host "Signing afresh, the copy in $($pin.release) is not validly ours: $_" }
        $ours
    })
    foreach ($file in $kept) { Copy-Item -LiteralPath (Join-Path $signed $file) (Join-Path $root $file) -Force }
    $left = @($Files | Where-Object { $_ -notin $kept })
    Write-Host "$($kept.Count) files keep their signed copy from $($pin.release), $($left.Count) to sign."
    $left | ForEach-Object { Write-Host "To sign: $_" }
    Write-Host "python.exe is $((Get-FileHash $python -Algorithm SHA256).Hash.ToLowerInvariant())"
    return $left
}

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
    [IO.Path]::GetRelativePath($root, $file.FullName)
}
if ($Step -eq "prepare") {
    $left = @(Restore-SignedCopies $unsigned)
    # The signing action reads paths relative to its catalog.
    $left | ForEach-Object { Join-Path runtime $_ } | Set-Content "$OutputDir/unsigned.txt" -Encoding utf8NoBOM
    if ($env:GITHUB_ENV) { "NURB_FILES_TO_SIGN=$($left.Count)" >> $env:GITHUB_ENV }
    return
}

tar.exe -acf $archive -C $root Scripts
$hash = (Get-FileHash $archive -Algorithm SHA256).Hash.ToLowerInvariant()
if ($env:GITHUB_ENV) { "NURB_WINDOWS_RUNTIME_SHA256=$hash" >> $env:GITHUB_ENV }
$hash
