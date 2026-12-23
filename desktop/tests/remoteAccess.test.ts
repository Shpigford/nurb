import { strict as assert } from "node:assert";
import test from "node:test";
import { openRemote, remoteAddress, risk, serveCommand, STOP_COMMAND } from "../src/remoteAccess.ts";

test("the command forwards the tools' path to this computer only, and never with Funnel", () => {
  assert.equal(serveCommand(7380), "tailscale serve --bg --https=443 --set-path=/mcp http://127.0.0.1:7380/mcp");
  assert.ok(STOP_COMMAND.startsWith("tailscale serve ") && STOP_COMMAND.endsWith(" off"));
  assert.equal(remoteAddress("my-mac.tail1234.ts.net"), "https://my-mac.tail1234.ts.net/mcp");
});

test("the risk is stated as it is on this computer", () => {
  for (const walled of [true, false]) assert.ok(risk(walled).startsWith("Anyone with this address and token can make and run designs on this computer"));
  assert.ok(!risk(true).includes("delete"));
  assert.ok(risk(false).includes("change and delete"));
});

test("a refusal keeps the engine's own words", async () => {
  const real = globalThis.fetch;
  globalThis.fetch = async () => new Response(JSON.stringify({ error: "That is not a Tailscale address." }), { status: 400 });
  try {
    await assert.rejects(openRemote({ url: "http://127.0.0.1:1", token: "t" }, "x"), /not a Tailscale address/);
  } finally {
    globalThis.fetch = real;
  }
});
