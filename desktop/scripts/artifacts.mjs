import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { readFile, writeFile } from "node:fs/promises";

export function digest(bytes) {
  return createHash("sha256").update(bytes).digest("hex");
}

export async function download(url, target) {
  if (!url.startsWith("https://")) throw new Error("Build assets must use HTTPS");
  const response = await fetch(url, { signal: AbortSignal.timeout(180_000) });
  if (!response.ok) throw new Error(`Download failed (${response.status}): ${url}`);
  await writeFile(target, new Uint8Array(await response.arrayBuffer()));
}

export function checksum(text) {
  const value = text.trim().split(/\s+/)[0];
  if (!/^[a-f\d]{64}$/i.test(value)) throw new Error("The download has no valid SHA-256 checksum");
  return value.toLowerCase();
}

export async function verify(file, expected) {
  if (digest(await readFile(file)) !== expected) throw new Error(`SHA-256 mismatch: ${file}`);
}

// Extract one named entry to one caller-selected file. No archive path is ever
// joined to an output directory, even if an upstream archive is malformed.
export async function extractZipMember(archive, suffix, target) {
  if (process.platform === "win32") {
    const script = `
      $ErrorActionPreference = 'Stop'
      Add-Type -AssemblyName System.IO.Compression.FileSystem
      $zip = [System.IO.Compression.ZipFile]::OpenRead($env:NURB_ARCHIVE_FILE)
      try {
        $wanted = $env:NURB_ARCHIVE_MEMBER
        $entries = @($zip.Entries | Where-Object { $_.FullName -eq $wanted -or $_.FullName.EndsWith('/' + $wanted, [StringComparison]::Ordinal) })
        if ($entries.Count -ne 1) { throw "Expected exactly one $wanted in the archive" }
        $inputStream = $entries[0].Open()
        try {
          $outputStream = [IO.File]::Create($env:NURB_ARCHIVE_OUTPUT)
          try { $inputStream.CopyTo($outputStream) } finally { $outputStream.Dispose() }
        } finally { $inputStream.Dispose() }
      } finally { $zip.Dispose() }
    `;
    execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
      windowsHide: true,
      stdio: "pipe",
      env: { ...process.env, NURB_ARCHIVE_FILE: archive, NURB_ARCHIVE_MEMBER: suffix, NURB_ARCHIVE_OUTPUT: target },
    });
  } else {
    const entries = execFileSync("unzip", ["-Z1", archive], { encoding: "utf8" }).split(/\r?\n/)
      .filter(name => name === suffix || name.endsWith(`/${suffix}`));
    if (entries.length !== 1) throw new Error(`Expected exactly one ${suffix} in the archive`);
    const bytes = execFileSync("unzip", ["-p", archive, entries[0]], { maxBuffer: 100 * 1024 * 1024 });
    await writeFile(target, bytes);
  }
}
