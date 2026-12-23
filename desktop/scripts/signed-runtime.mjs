// Which of a new Windows runtime's unsigned files the pinned release already shipped signed.
// The answer comes from the bytes, never from a name or a version: signing adds a certificate
// table at the end, points the header at it and updates the checksum, and changes nothing else.
// windows-runtime.ps1 checks the signatures themselves, which only Windows can.
import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

/** Where a PE file keeps its checksum and its certificate table, or null for anything else. */
function layout(bytes) {
  if (bytes.length < 64 || bytes.readUInt16LE(0) !== 0x5a4d) return null;
  const pe = bytes.readUInt32LE(60), optional = pe + 24;
  if (optional + 152 > bytes.length || bytes.readUInt32LE(pe) !== 0x4550) return null;
  const magic = bytes.readUInt16LE(optional);
  if (magic !== 0x10b && magic !== 0x20b) return null;
  const certificate = optional + (magic === 0x20b ? 112 : 96) + 4 * 8;
  return { checksum: optional + 64, certificate, start: bytes.readUInt32LE(certificate), size: bytes.readUInt32LE(certificate + 4) };
}

/** Whether `signed` is `fresh`, the publisher's unsigned file, with a signature added and nothing else. */
export function sameProgram(fresh, signed) {
  const a = layout(fresh), b = layout(signed);
  if (!a || !b || a.start || a.size || !b.start || !b.size) return false;
  if (a.certificate !== b.certificate || b.start + b.size !== signed.length) return false;
  // The table starts on an 8-byte boundary, so signing may pad the file with zeros first.
  if (b.start !== Math.ceil(fresh.length / 8) * 8) return false;
  const program = Buffer.alloc(b.start), kept = Buffer.from(signed.subarray(0, b.start));
  fresh.copy(program);
  for (const bytes of [program, kept]) {
    bytes.fill(0, a.checksum, a.checksum + 4);
    bytes.fill(0, a.certificate, a.certificate + 8);
  }
  return program.equals(kept);
}

/** The listed files, relative to both folders, that the pinned release shipped as the same program. */
export async function reusable(fresh, pinned, files) {
  const same = [];
  for (const file of files) {
    const signed = await readFile(path.join(pinned, file)).catch(error => {
      if (error.code === "ENOENT") return null;
      throw error;
    });
    if (signed && sameProgram(await readFile(path.join(fresh, file)), signed)) same.push(file);
  }
  return same;
}

/** Moves the pin to a published release, with the hash GitHub gives its runtime archive. */
async function pin(release) {
  const answer = await fetch(`https://api.github.com/repos/Shpigford/nurb/releases/tags/v${release}`);
  const published = answer.ok ? await answer.json() : null;
  const asset = published?.assets.find(asset => asset.name === "nurb-windows-x64-runtime.zip");
  if (!asset?.digest?.startsWith("sha256:")) throw new Error(`v${release} is not a published release with a Windows runtime`);
  const file = new URL("windows-signed-runtime.json", import.meta.url);
  const current = JSON.parse(await readFile(file, "utf8"));
  await writeFile(file, JSON.stringify({ ...current, release, sha256: asset.digest.slice(7) }, null, 2) + "\n");
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const [first, pinned, list, out] = process.argv.slice(2);
  if (first === "pin") await pin(pinned);
  else {
    const files = (await readFile(list, "utf8")).split(/\r?\n/).filter(Boolean);
    await writeFile(out, (await reusable(first, pinned, files)).join("\n"));
  }
}
