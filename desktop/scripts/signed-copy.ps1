# Our own signature, whole and timestamped. The certificate behind it lives for three days, so
# what stays the same between releases is the identity Azure puts in its key usages.
function Test-OurSignature([string]$File, [string]$Signer) {
    $signature = Get-AuthenticodeSignature -LiteralPath $File
    if ($signature.Status -ne "Valid" -or -not $signature.TimeStamperCertificate) { return $false }
    $usages = $signature.SignerCertificate.Extensions |
        Where-Object { $_.Oid.Value -eq "2.5.29.37" } |
        ForEach-Object { $_.EnhancedKeyUsages.Value }
    return $usages -contains $Signer
}
