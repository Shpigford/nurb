# Run with a runtime our release signed: signed-copy.test.ps1 -Signed <folder that holds Scripts>
param([Parameter(Mandatory)][string]$Signed)
$ErrorActionPreference = "Stop"
. "$PSScriptRoot/signed-copy.ps1"
$signer = (Get-Content "$PSScriptRoot/windows-signed-runtime.json" | ConvertFrom-Json).signer
$python = Join-Path $Signed Scripts/python.exe
$copy = Join-Path ([IO.Path]::GetTempPath()) "nurb-tampered-$PID.exe"

function Assert-Rejected([string]$What, [scriptblock]$Change) {
    $bytes = [IO.File]::ReadAllBytes($python)
    & $Change $bytes
    [IO.File]::WriteAllBytes($copy, $bytes)
    if (Test-OurSignature $copy $signer) { throw "Accepted $What" }
}
try {
    if (-not (Test-OurSignature $python $signer)) { throw "Rejected our own python.exe" }
    if (Test-OurSignature $python "1.3.6.1.4.1.311.97.1.2.3.4") { throw "Accepted another signer" }
    if (Test-OurSignature (Join-Path $Signed Scripts/vcruntime140.dll) $signer) { throw "Accepted Microsoft's signature as ours" }
    Assert-Rejected "a changed program" { param($b) $b[4096] = $b[4096] -bxor 1 }
    Assert-Rejected "a changed signature" { param($b) $at = [BitConverter]::ToInt32($b, [BitConverter]::ToInt32($b, 60) + 168); 24..160 | ForEach-Object { $b[$at + $_] = $b[$at + $_] -bxor 1 } }
    "Only our own whole signatures are accepted."
} finally { Remove-Item $copy -Force -ErrorAction SilentlyContinue }
