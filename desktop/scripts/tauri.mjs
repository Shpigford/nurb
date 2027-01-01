// What `npm run tauri` starts: Tauri's own command, where a debug build gets an identifier of its own.
//
// macOS and Windows keep the page's storage (the open tabs, the last project) by the app's identifier, whatever
// HOME and NURB_DESKTOP_DATA say. With the installed app's identifier, a debug build writes over that app's.
// `own_identity` in src-tauri/src/lib.rs refuses to start a debug build that was built another way.
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { homedir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const INSTALLED = "dev.nurb.desktop";

/** One for each checkout, because several can have a debug app open at once. */
export function identifier(checkout) {
  const name = path.basename(checkout).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return `${INSTALLED}.debug.${name || "nurb"}`;
}

/** Whether these arguments make a debug build. */
export function isDebug([command, ...rest]) {
  const own = rest.includes("--") ? rest.slice(0, rest.indexOf("--")) : rest;
  return command === "dev" ? !own.includes("--release") : command === "build" && (own.includes("--debug") || own.includes("-d"));
}

/** The arguments with that identifier in them, before any --config of the person's own, which wins. */
export function withIdentity(args, checkout) {
  if (!isDebug(args)) return args;
  const [command, ...rest] = args;
  // A debug build never ships an update either, and signing one needs the release key.
  const config = { identifier: identifier(checkout), bundle: { createUpdaterArtifacts: false } };
  return [command, "--config", JSON.stringify(config), ...rest];
}

export const OWN = "--own-settings";

/** Where `tauri dev` keeps nurb's settings and library, the folders of scripts/dev.sh. None for a build, a release or with --own-settings.
 *  HOME stays, because Cargo needs it, so the AIs that are signed in still are. */
export function scratch(args, checkout, env = process.env) {
  if (args[0] !== "dev" || !isDebug(args) || args.includes(OWN)) return {};
  const data = path.resolve(env.NURB_DESKTOP_DATA || (env.CONDUCTOR_PORT ? path.join(checkout, ".context/tmp/dev/desktop") : path.join(homedir(), ".nurb-dev")));
  return { NURB_DESKTOP_DATA: data, NURB_HOME: path.join(data, "home"), XDG_CONFIG_HOME: path.join(data, "config") };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const checkout = fileURLToPath(new URL("../..", import.meta.url));
  const tauri = createRequire(import.meta.url).resolve("@tauri-apps/cli/tauri.js");
  if (process.platform === "darwin" && isDebug(process.argv.slice(2))) spawnSync("sh", [path.join(checkout, "scripts/rust-start.sh")], { stdio: "inherit" });
  const args = process.argv.slice(2);
  const env = scratch(args, checkout);
  if (env.NURB_DESKTOP_DATA) console.log(`nurb: scratch settings and library in ${env.NURB_DESKTOP_DATA} (${OWN} takes your own)`);
  const run = spawn(process.execPath, [tauri, ...withIdentity(args.filter((arg) => arg !== OWN), checkout)], { stdio: "inherit", env: { ...process.env, ...env } });
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => run.kill(signal));
  run.on("exit", (code, signal) => process.exit(signal ? 1 : code ?? 1));
}
