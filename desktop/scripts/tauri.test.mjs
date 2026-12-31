import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import test from "node:test";
import { identifier, INSTALLED, scratch, withIdentity } from "./tauri.mjs";

const config = (args) => JSON.parse(args[args.indexOf("--config") + 1]);

test("a debug build gets an identifier of its own, one for each checkout", () => {
  for (const args of [["dev"], ["build", "--debug"], ["build", "--bundles", "app", "-d"]]) {
    const built = withIdentity(args, "/work/nurb/moab");
    assert.equal(config(built).identifier, "dev.nurb.desktop.debug.moab");
    assert.equal(built[0], args[0]);
    assert.deepEqual(built.slice(3), args.slice(1));
  }
  assert.equal(identifier("/work/My nurb_2/"), "dev.nurb.desktop.debug.my-nurb-2");
  // A --config of the person's own comes later, and the later one wins.
  const own = withIdentity(["build", "--debug", "--config", "mine.json"], "/work/moab");
  assert.ok(own.lastIndexOf("--config") > own.indexOf("--config"));
});

test("a release and every other command stay as they are", () => {
  for (const args of [["build"], ["build", "--target", "aarch64-apple-darwin"], ["dev", "--release"], ["signer", "sign", "--", "-f", "key"], ["build", "--", "--debug"]]) {
    assert.deepEqual(withIdentity(args, "/work/moab"), args);
  }
});

test("tauri dev never sees the person's settings or library, unless they say so", () => {
  const data = resolve("/work/moab/.context/tmp/dev/desktop"); // with a drive on Windows
  assert.deepEqual(scratch(["dev"], "/work/moab", { CONDUCTOR_PORT: "1" }), { NURB_DESKTOP_DATA: data, NURB_HOME: join(data, "home"), XDG_CONFIG_HOME: join(data, "config") });
  for (const args of [["dev", "--own-settings"], ["build", "--debug"], ["dev", "--release"]]) assert.deepEqual(scratch(args, "/work/moab", {}), {});
});

test("the installed app's identifier is the same in all three places", async () => {
  const read = (file) => readFile(new URL(file, import.meta.url), "utf8");
  assert.equal(JSON.parse(await read("../src-tauri/tauri.conf.json")).identifier, INSTALLED);
  assert.match(await read("../src-tauri/src/lib.rs"), new RegExp(`INSTALLED: &str = "${INSTALLED}"`));
});
