// The commands that hand this computer's local endpoint to a coding assistant.
// Pure string building so the Settings section stays a render and the shapes
// can be tested without a window.

import { desktopPlatform, type DesktopPlatform } from "./platform.ts";

export type ConnectInfo = { port: number; token: string };

export type ConnectCommands = {
  mcpUrl: string;
  claudeCode: string;
  codexCli: string;
  antigravity: string;
  cursorConfig: string;
  cursorLink: string;
};

export function mcpUrl(port: number): string {
  return `http://127.0.0.1:${port}/mcp`;
}

/// The server object Cursor keeps under mcpServers.nurb in its mcp.json.
export function cursorConfig(url: string, token: string): string {
  return JSON.stringify({ url, headers: { Authorization: `Bearer ${token}` } });
}

/// Cursor installs from a deeplink carrying that object as base64; the padding
/// and any + or / in it have to survive the query string.
export function cursorLink(url: string, token: string): string {
  return `cursor://anysphere.cursor-deeplink/mcp/install?name=nurb&config=${encodeURIComponent(btoa(cursorConfig(url, token)))}`;
}

export function connectCommands({ port, token }: ConnectInfo, platform: DesktopPlatform = desktopPlatform): ConnectCommands {
  const url = mcpUrl(port);
  const config = `\n[mcp_servers.nurb]\nurl = ${JSON.stringify(url)}\nhttp_headers = { Authorization = ${JSON.stringify(`Bearer ${token}`)} }\n`;
  const quotePowerShell = (value: string) => `'${value.replace(/'/g, "''")}'`;
  const codexWindows = `$nurbConfigDirectory = Join-Path $env:USERPROFILE '.codex'; New-Item -ItemType Directory -Force -Path $nurbConfigDirectory | Out-Null; [IO.File]::AppendAllText((Join-Path $nurbConfigDirectory 'config.toml'), ${quotePowerShell(config)}, [Text.UTF8Encoding]::new($false))`;
  return {
    mcpUrl: url,
    claudeCode: platform === "windows"
      ? `claude mcp add --transport http --scope user nurb ${url} --header ${quotePowerShell(`Authorization: Bearer ${token}`)}`
      : `claude mcp add --transport http --scope user nurb ${url} --header "Authorization: Bearer ${token}"`,
    // The Codex CLI has no header flag, so the server goes into its config file.
    codexCli: platform === "windows" ? codexWindows : `printf '\\n[mcp_servers.nurb]\\nurl = "${url}"\\nhttp_headers = { Authorization = "Bearer ${token}" }\\n' >> ~/.codex/config.toml`,
    // Flags must precede the server name in `agy mcp add`.
    antigravity: platform === "windows"
      ? `agy mcp add --header ${quotePowerShell(`Authorization: Bearer ${token}`)} nurb ${url}`
      : `agy mcp add --header "Authorization: Bearer ${token}" nurb ${url}`,
    cursorConfig: cursorConfig(url, token),
    cursorLink: cursorLink(url, token),
  };
}

/// Enough of the token to recognise it, never enough to use it.
export function maskToken(token: string): string {
  return `${token.slice(0, 6)}••••••••`;
}
