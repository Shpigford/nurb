import assert from "node:assert/strict";
import { mkdir, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { reusable, sameProgram } from "./signed-runtime.mjs";

const PE = 128, OPTIONAL = PE + 24, CERTIFICATE = OPTIONAL + 112 + 32;

/** A 64-bit PE header over some bytes of program, as a publisher ships it. */
function program(body = "the program", length = 501) {
  const bytes = Buffer.alloc(length, 7);
  bytes.fill(0, 0, 400);
  bytes.write("MZ");
  bytes.writeUInt32LE(PE, 60);
  bytes.write("PE\0\0", PE, "latin1");
  bytes.writeUInt16LE(0x20b, OPTIONAL);
  bytes.write(body, 400);
  return bytes;
}

/** What signing does to it: zeros up to 8 bytes, a certificate, its address and a new checksum. */
function sign(fresh, certificate = "our certificate.") {
  const start = Math.ceil(fresh.length / 8) * 8;
  const bytes = Buffer.concat([fresh, Buffer.alloc(start - fresh.length), Buffer.from(certificate)]);
  bytes.writeUInt32LE(12345, OPTIONAL + 64);
  bytes.writeUInt32LE(start, CERTIFICATE);
  bytes.writeUInt32LE(certificate.length, CERTIFICATE + 4);
  return bytes;
}

const changed = (bytes, at) => { const copy = Buffer.from(bytes); copy[at] ^= 1; return copy; };

test("a signed copy of the publisher's file is the same program", () => {
  assert.equal(sameProgram(program(), sign(program())), true);
  assert.equal(sameProgram(program("aligned", 504), sign(program("aligned", 504))), true);
});

test("a tampered or different file is never the same program", () => {
  const fresh = program(), signed = sign(fresh);
  for (const at of [2, PE + 8, OPTIONAL + 16, 405, 500, 502]) assert.equal(sameProgram(fresh, changed(signed, at)), false, `byte ${at}`);
  assert.equal(sameProgram(program("a newer program"), signed), false);
  assert.equal(sameProgram(program("the program", 493), signed), false);
  assert.equal(sameProgram(fresh, Buffer.concat([signed, Buffer.from("added")])), false);
});

test("only an unsigned file and a signed copy of it can match", () => {
  const fresh = program(), signed = sign(fresh);
  assert.equal(sameProgram(fresh, fresh), false);
  assert.equal(sameProgram(signed, signed), false);
  assert.equal(sameProgram(Buffer.from("not a program"), signed), false);
  assert.equal(sameProgram(fresh, Buffer.alloc(0)), false);
});

test("a build keeps the files that match and signs new, changed and tampered ones", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "nurb-signed-"));
  try {
    const fresh = path.join(root, "fresh"), pinned = path.join(root, "pinned");
    await mkdir(fresh);
    await mkdir(pinned);
    const same = program(), files = ["same.exe", "changed.dll", "tampered.pyd", "new.dll"];
    for (const file of files) await writeFile(path.join(fresh, file), same);
    await writeFile(path.join(pinned, "same.exe"), sign(same));
    await writeFile(path.join(pinned, "changed.dll"), sign(program("last release")));
    await writeFile(path.join(pinned, "tampered.pyd"), changed(sign(same), 410));
    assert.deepEqual(await reusable(fresh, pinned, files), ["same.exe"]);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("the pin names one release, its archive and who signed it", async () => {
  const pin = JSON.parse(await readFile(new URL("windows-signed-runtime.json", import.meta.url), "utf8"));
  assert.match(pin.release, /^\d+\.\d+\.\d+/);
  assert.match(pin.sha256, /^[a-f\d]{64}$/);
  assert.match(pin.signer, /^1\.3\.6\.1\.4\.1\.311\.97\.(\d+\.){3}\d+$/);
});
