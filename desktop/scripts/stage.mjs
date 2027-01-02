// Stage the wheel, locked dependencies, adapter metadata and verified uv sidecars.
// This is a Node entry point so a native Windows build never needs a POSIX shell.
import { execFileSync } from "node:child_process";
import { chmod, copyFile, mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from "node:fs/promises";
import { homedir, tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { checksum, digest, download, extractZipMember, verify } from "./artifacts.mjs";

export const UV_VERSION = "0.12.1";
const desktop = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

export function sidecar(target) {
  const allowed = new Set(["aarch64-apple-darwin", "x86_64-apple-darwin", "x86_64-pc-windows-msvc", "x86_64-unknown-linux-gnu", "aarch64-unknown-linux-gnu"]);
  if (!allowed.has(target)) throw new Error(`Unsupported desktop target: ${target}`);
  const windows = target.endsWith("-windows-msvc");
  const archive = `uv-${target}.${windows ? "zip" : "tar.gz"}`;
  return { target, windows, archive, output: `uv-${target}${windows ? ".exe" : ""}`, url: `https://github.com/astral-sh/uv/releases/download/${UV_VERSION}/${archive}` };
}

export function targets(env = process.env, platform = process.platform, arch = process.arch) {
  const target = env.NURB_BUILD_TARGET || env.TAURI_ENV_TARGET_TRIPLE;
  if (target && target !== "universal-apple-darwin") return [sidecar(target).target];
  // The macOS release script stages both architectures before separate builds.
  if (platform === "darwin" || target === "universal-apple-darwin") return ["aarch64-apple-darwin", "x86_64-apple-darwin"];
  if (platform === "win32" && arch === "x64") return ["x86_64-pc-windows-msvc"];
  if (platform === "linux" && ["x64", "arm64"].includes(arch)) return [`${arch === "arm64" ? "aarch64" : "x86_64"}-unknown-linux-gnu`];
  throw new Error("This desktop build supports Windows x64 and macOS. Set NURB_BUILD_TARGET for a supported cross-build.");
}

/** The one system the wheel is for, because nurb's compiled part is in it. Without a target, as in `npm run stage`, this computer. */
export function wheelTarget(env = process.env, platform = process.platform, arch = process.arch) {
  const all = targets(env, platform, arch);
  return all.length === 1 ? all[0] : `${arch === "arm64" ? "aarch64" : "x86_64"}-apple-darwin`;
}

/** What Cargo needs to know for a wheel that leaves this computer. */
export function wheelEnv(target, env = process.env, home = homedir()) {
  // Rust writes where its sources lay into the program, and with that whose computer it was.
  const flags = [[env.CARGO_HOME || path.join(home, ".cargo"), "cargo"], [env.RUSTUP_HOME || path.join(home, ".rustup"), "rust"]];
  return { MATURIN_PEP517_ARGS: `--target ${target}`, CARGO_ENCODED_RUSTFLAGS: flags.map(([from, to]) => `--remap-path-prefix=${from}=${to}`).join("\x1f") };
}

async function stageUv(folder, target) {
  const asset = sidecar(target);
  const out = path.join(folder, asset.output);
  const receipt = out + ".json";
  try {
    const saved = JSON.parse(await readFile(receipt, "utf8"));
    if (saved.version === UV_VERSION && saved.target === target && digest(await readFile(out)) === saved.binarySha256) return;
  } catch { /* Missing or modified cache entries are downloaded again. */ }
  const temp = await mkdtemp(path.join(tmpdir(), "nurb-uv-"));
  try {
    console.log(`stage: downloading uv ${UV_VERSION} for ${target}`);
    const archive = path.join(temp, asset.archive), sums = archive + ".sha256", binary = path.join(temp, asset.windows ? "uv.exe" : "uv");
    await download(asset.url, archive);
    await download(asset.url + ".sha256", sums);
    const expected = checksum(await readFile(sums, "utf8"));
    await verify(archive, expected);
    if (asset.windows) await extractZipMember(archive, "uv.exe", binary);
    else await writeFile(binary, execFileSync("tar", ["-xOzf", archive, `uv-${target}/uv`], { maxBuffer: 100 * 1024 * 1024 }));
    // Copy across volumes, then rename within the destination directory.
    await copyFile(binary, out + ".tmp");
    if (!asset.windows) await chmod(out + ".tmp", 0o755);
    await rename(out + ".tmp", out);
    await writeFile(receipt, JSON.stringify({ version: UV_VERSION, target, archiveSha256: expected, binarySha256: digest(await readFile(out)) }) + "\n");
  } finally {
    await rm(temp, { recursive: true, force: true });
  }
}

export async function stage() {
  const tauri = path.join(desktop, "src-tauri"), engine = path.resolve(desktop, "../engine");
  const resources = path.join(tauri, "resources"), binaries = path.join(tauri, "binaries");
  await mkdir(resources, { recursive: true });
  await mkdir(binaries, { recursive: true });
  for (const name of await readdir(resources)) if (/^nurb-.*\.whl$/.test(name)) await rm(path.join(resources, name));
  const run = (args, env = {}) => execFileSync("uv", args, { stdio: "inherit", windowsHide: true, env: { ...process.env, ...env } });
  run(["build", "--wheel", "--project", engine, "-o", resources], wheelEnv(wheelTarget()));
  // release.sh sets it. A wheel for this computer alone needs no signature.
  if (process.platform === "darwin" && process.env.APPLE_SIGNING_IDENTITY) {
    const [wheel] = (await readdir(resources)).filter(name => /^nurb-.*\.whl$/.test(name));
    run(["run", "--no-project", "--python", "3.13", path.join(desktop, "scripts/sign_wheel.py"), path.join(resources, wheel), process.env.APPLE_SIGNING_IDENTITY]);
  }
  run(["export", "--project", engine, "--locked", "--no-dev", "--no-emit-project", "--no-header", "--no-annotate", "--format", "requirements-txt", "-q", "-o", path.join(resources, "requirements.lock")]);
  await copyFile(path.join(desktop, "adapter-runtime/package.json"), path.join(resources, "adapter-package.json"));
  await copyFile(path.join(desktop, "adapter-runtime/package-lock.json"), path.join(resources, "adapter-package-lock.json"));
  if (process.platform === "darwin") await copyFile(path.join(desktop, "adapter-runtime/codex.sh"), path.join(resources, "codex.sh"));
  for (const target of targets()) await stageUv(binaries, target);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  stage().catch(error => { console.error(`stage: ${error.message}`); process.exitCode = 1; });
}
