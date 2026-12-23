// The one Tailscale address that may reach nurb, as Settings reads and changes it.

export type RemoteAccess = {
  on: boolean;
  host: string | null;
  last_used: string | null;
  // Whether this computer keeps a part's program from changing files, going online and starting other programs.
  walled: boolean;
  // Only in the answer that made it.
  token?: string;
};

type Serve = { url: string; token: string };

async function ask(serve: Serve, method: "GET" | "POST" | "DELETE", body?: unknown): Promise<RemoteAccess> {
  const res = await fetch(`${serve.url}/api/remote`, {
    method,
    headers: { Authorization: `Bearer ${serve.token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const said = await res.json().catch(() => null);
  if (!res.ok || !said) throw new Error(said?.error ?? "nurb did not answer. Try again.");
  return said;
}

export const readRemote = (serve: Serve) => ask(serve, "GET");
/** Turns it on for `host`, or gives it a new token when it is already on. */
export const openRemote = (serve: Serve, host: string) => ask(serve, "POST", { host });
export const closeRemote = (serve: Serve) => ask(serve, "DELETE");

/** Only the tools' own path is forwarded, so nothing else on the port is even asked. */
export function serveCommand(port: number): string {
  return `tailscale serve --bg --https=443 --set-path=/mcp http://127.0.0.1:${port}/mcp`;
}

export const STOP_COMMAND = "tailscale serve --https=443 --set-path=/mcp off";

export function remoteAddress(host: string): string {
  return `https://${host}/mcp`;
}

export function risk(walled: boolean): string {
  const opens = "Anyone with this address and token can make and run designs on this computer, and see your parts, chats and photos.";
  return walled
    ? `${opens} A design is a program, so they can use one to read your other files.`
    : `${opens} A design is a program, so they can use one to read, change and delete your other files, and to run other programs.`;
}
