import assert from "node:assert/strict";
import { access, mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { checksum, digest, extractZipMember, verify } from "./artifacts.mjs";
import { sidecar, targets, UV_VERSION, wheelEnv, wheelTarget } from "./stage.mjs";

test("native Windows staging names the executable sidecar Tauri expects", () => {
  assert.deepEqual(targets({}, "win32", "x64"), ["x86_64-pc-windows-msvc"]);
  const asset = sidecar("x86_64-pc-windows-msvc");
  assert.equal(asset.output, "uv-x86_64-pc-windows-msvc.exe");
  assert.equal(asset.archive, "uv-x86_64-pc-windows-msvc.zip");
  assert.equal(asset.url, `https://github.com/astral-sh/uv/releases/download/${UV_VERSION}/${asset.archive}`);
});

test("macOS still stages both signed release architectures", () => {
  assert.deepEqual(targets({}, "darwin", "arm64"), ["aarch64-apple-darwin", "x86_64-apple-darwin"]);
  assert.equal(sidecar("aarch64-apple-darwin").output, "uv-aarch64-apple-darwin");
  assert.deepEqual(targets({ NURB_BUILD_TARGET: "x86_64-pc-windows-msvc" }, "linux", "x64"), ["x86_64-pc-windows-msvc"]);
  assert.throws(() => targets({}, "win32", "arm64"), /supports Windows x64/);
  assert.throws(() => sidecar("../../wrong"), /Unsupported desktop target/);
});

test("the wheel is for the one system it is built for, and names no folder of this computer", () => {
  assert.equal(wheelTarget({ TAURI_ENV_TARGET_TRIPLE: "x86_64-apple-darwin" }, "darwin", "arm64"), "x86_64-apple-darwin");
  assert.equal(wheelTarget({}, "darwin", "arm64"), "aarch64-apple-darwin");
  assert.equal(wheelTarget({}, "linux", "x64"), "x86_64-unknown-linux-gnu");
  const env = wheelEnv("x86_64-apple-darwin", { CARGO_HOME: "/maya's tools/cargo" }, "/Users/maya");
  assert.equal(env.MATURIN_PEP517_ARGS, "--target x86_64-apple-darwin");
  assert.deepEqual(env.CARGO_ENCODED_RUSTFLAGS.split("\x1f"), ["--remap-path-prefix=/maya's tools/cargo=cargo", `--remap-path-prefix=${path.join("/Users/maya", ".rustup")}=rust`]);
});

test("a corrupted artifact is rejected before it can be staged", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "nurb-artifact-test-"));
  try {
    const file = path.join(root, "uv.zip");
    await writeFile(file, "verified fixture");
    const wanted = digest(await readFile(file));
    assert.equal(checksum(`${wanted}  uv.zip\n`), wanted);
    await verify(file, wanted);
    await writeFile(file, "tampered fixture");
    await assert.rejects(verify(file, wanted), /SHA-256 mismatch/);
    assert.throws(() => checksum("not a checksum"), /no valid SHA-256/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("archive extraction writes only the chosen member, with quoted and Unicode paths", async () => {
  const root = await mkdtemp(path.join(tmpdir(), "nurb-zip-test-"));
  // Synthetic bytes, not a font. The archive also contains a traversal entry.
  const fixture = "UEsDBBQAAAAIAAAAIQB0Iw3nDgAAAAwAAAAmAAAAU2F0b3NoaS9Gb250cy9UVEYvU2F0b3NoaS1WYXJpYWJsZS50dGZLy88r0U3LrCgpLUoFAFBLAwQUAAAACAAAACEAOlXQBxcAAAAVAAAADgAAAC4uL291dHNpZGUudHh0yy0tLlHIyy9RSEpVSK0oKUpMLklNAQBQSwECFAMUAAAACAAAACEAdCMN5w4AAAAMAAAAJgAAAAAAAAAAAAAAgAEAAAAAU2F0b3NoaS9Gb250cy9UVEYvU2F0b3NoaS1WYXJpYWJsZS50dGZQSwECFAMUAAAACAAAACEAOlXQBxcAAAAVAAAADgAAAAAAAAAAAAAAgAFSAAAALi4vb3V0c2lkZS50eHRQSwUGAAAAAAIAAgCQAAAAlQAAAAAA";
  try {
    const archive = path.join(root, "designer's café.zip"), target = path.join(root, "chosen.ttf");
    await writeFile(archive, Buffer.from(fixture, "base64"));
    await extractZipMember(archive, "Fonts/TTF/Satoshi-Variable.ttf", target);
    assert.equal(await readFile(target, "utf8"), "font-fixture");
    await assert.rejects(access(path.join(root, "outside.txt")));
    await assert.rejects(extractZipMember(archive, "missing.ttf", target), /exactly one|Expected/);
  } finally { await rm(root, { recursive: true, force: true }); }
});
