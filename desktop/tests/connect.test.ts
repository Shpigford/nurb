import { strict as assert } from "node:assert";
import test from "node:test";
import { connectCommands, maskToken, mcpUrl } from "../src/connect.ts";

const info = { port: 7373, token: "abc123XYZ" };

test("the address carries the port", () => {
  assert.equal(mcpUrl(7373), "http://127.0.0.1:7373/mcp");
});

test("every command carries the address and the token", () => {
  const c = connectCommands(info);
  assert.ok(c.claudeCode.includes(c.mcpUrl));
  assert.ok(c.claudeCode.includes("Bearer abc123XYZ"));
  assert.ok(c.codexCli.includes(c.mcpUrl));
  assert.ok(c.codexCli.includes("Bearer abc123XYZ"));
  assert.ok(c.antigravity.includes(c.mcpUrl));
  assert.ok(c.antigravity.includes("Bearer abc123XYZ"));
});

test("the macOS Codex command appends a server block to its config", () => {
  const c = connectCommands(info, "macos");
  assert.ok(c.codexCli.startsWith("printf '"));
  assert.ok(c.codexCli.includes("[mcp_servers.nurb]"));
  assert.ok(c.codexCli.endsWith(">> ~/.codex/config.toml"));
});

test("the Antigravity command puts flags before the server name", () => {
  const c = connectCommands(info, "macos");
  assert.equal(c.antigravity, 'agy mcp add --header "Authorization: Bearer abc123XYZ" nurb http://127.0.0.1:7373/mcp');
});

test("the Cursor link decodes to the server object", () => {
  const c = connectCommands(info);
  const config = new URL(c.cursorLink).searchParams.get("config") ?? "";
  assert.equal(
    atob(config),
    '{"url":"http://127.0.0.1:7373/mcp","headers":{"Authorization":"Bearer abc123XYZ"}}',
  );
  assert.ok(c.cursorLink.startsWith("cursor://anysphere.cursor-deeplink/mcp/install?name=nurb&"));
  assert.equal(atob(config), c.cursorConfig);
});

test("masking keeps six characters of the token", () => {
  assert.equal(maskToken("abc123XYZ"), "abc123••••••••");
  assert.ok(!maskToken("abc123XYZ").includes("XYZ"));
});

test("Windows connection commands use PowerShell paths and UTF-8 without a BOM", () => {
  const c = connectCommands(info, "windows");
  assert.ok(c.codexCli.includes("Join-Path $env:USERPROFILE '.codex'"));
  assert.ok(c.codexCli.includes("New-Item -ItemType Directory -Force"));
  assert.ok(c.codexCli.includes("[Text.UTF8Encoding]::new($false)"));
  assert.ok(c.codexCli.includes("[mcp_servers.nurb]"));
  assert.ok(c.codexCli.includes(c.mcpUrl));
  assert.ok(!c.codexCli.includes("printf"));
  assert.ok(c.claudeCode.includes("--header 'Authorization: Bearer abc123XYZ'"));
  assert.equal(c.antigravity, "agy mcp add --header 'Authorization: Bearer abc123XYZ' nurb http://127.0.0.1:7373/mcp");
});

test("Windows connection commands keep quoted values inside their arguments", () => {
  const c = connectCommands({ port: 7373, token: "a'$(Get-Item secret)" }, "windows");
  assert.ok(c.claudeCode.includes("'Authorization: Bearer a''$(Get-Item secret)'"));
  assert.ok(c.codexCli.includes("Bearer a''$(Get-Item secret)"));
  assert.ok(c.antigravity.includes("--header 'Authorization: Bearer a''$(Get-Item secret)' nurb "));
});
