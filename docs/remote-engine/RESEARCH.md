# Remote engine research

## Overview

A Mac uses the engine on another computer, the way a paired iPhone already does. Someone runs nurb on a Mac mini, pairs their laptop with it, and the laptop's app then shows the mini's library, builds on the mini, and chats about the mini's parts. The laptop runs no engine of its own while it is connected.

## Problem statement

A customer asked for this directly: run the "root" app on a Mac mini server and point every other device at it, like OrcaSlicer's remote mode. iPhone and iPad already work that way through the relay. A second Mac cannot: the desktop app always starts and uses its own engine.

## Use cases

- A Mac mini at home holds the library. A MacBook pairs with it once, then opens nurb anywhere and sees the same parts, edits them, and chats with the agent about them.
- The laptop stops using the mini and goes back to its own library with one button.

## Technical research

### What already exists

- **Pairing and transport.** `relay/PROTOCOL.md`: a code (a link `https://nurb.app/pair#1.<room>.<hostKey>.<secret>`), a Noise IK channel through the relay, and an allowlist of operations in `desktop/src-tauri/src/phone/ops.rs`. The host side is `phone/host.rs`, which has no socket of its own; `phone/relay.rs` is the socket. The host already shows the code's link with a copy button in Settings, Phones.
- **One address for the engine.** `supervisor.rs` hands one `ServeInfo { url, port, pid, token }` to everything: `serve_info` for the webview (`App.tsx` calls `configure({ base, resolve })` from `@nurb/workbench`), `claude.rs` and `acp/mcp.rs` for the agents' MCP entry (`url + "/mcp"` with `Bearer token`), `turns.rs` for transcript writes (`acp::mcp::post`), and `phone/mod.rs` for the phone. Every Rust client uses `127.0.0.1:port`.
- **The serve trusts loopback only.** `TrustedHostMiddleware` allows `127.0.0.1` and `localhost`; the MCP transport allows `127.0.0.1:*` and `localhost:*`; `SameOrigin` refuses writes from other page origins; `/mcp` needs the bearer token from `connect.json`. MCP is `stateless=True, json_response=True`, so every MCP call is one request and one JSON answer, with no long-lived stream.
- **Relay limits.** Frames are at most 65,535 bytes. A room may move 1 GB and 500,000 frames a day (`relay/src/limits.ts`).

### Approach options

1. **Client speaks the phone's operations.** Safe and already built, but the client would only get phone features and need a new, smaller UI. Rejected.
2. **The client points the workbench at a URL (Tailscale or LAN).** The serve would bind beyond loopback, or sit behind `tailscale serve`, and allow extra hosts. Each person must install Tailscale or open a port, the host needs a settings surface to allow hosts, and the client still needs a remote mode. Faster transport, narrower audience.
3. **Tunnel the serve's HTTP and websocket through the existing paired channel.** The client runs a loopback proxy on `127.0.0.1:<port>`. Its supervisor reports that address as the engine. Each request goes through the relay to the host, whose app makes the same request to its own serve and sends the answer back. The workbench, the agents and the transcript writes all keep talking to "a serve on loopback", so none of them change.

### Recommended approach

Option 3. It reuses pairing, the relay and the encryption as they are, works for anyone with no extra software, and needs no change to the engine. Because the client's proxy is itself on loopback and the host's app calls its own serve from loopback, the proxy checks the local host, origin and bearer token before forwarding. The host sets its own token only for authenticated requests.

The tunnel adds operations that only a paired computer may use:

- `http`: method, path, a few headers (content type, origin, accept), and the body as `0x02` pieces sent ahead under the same request id. The answer is the status and a few headers, with the body as `0x02` pieces ahead of it. No base64.
- `ws.open` / `ws.close`: the host opens `/ws` on its serve and passes every message to the client as an event. The workbench only reads `/ws`.

The client:

- Holds the host's room, key and join token, and its own key pair, the same things the phone keeps.
- Connects to the relay as `/v1/phone`, does the Noise handshake as the initiator, pairs with `pair` (with `kind: "computer"`), and says `hello`.
- Runs the loopback proxy. A request that arrives while the link is down waits a short while, then gets a 502 with a sentence in its body.
- Tells the supervisor to use the proxy's `ServeInfo` and stops its own engine. Stopping use of the host clears that and starts the local engine again.

### Required technologies

All in the tree already: `snow` (Noise), `tokio-tungstenite` (relay socket, and `accept_async` for the proxy's `/ws`), `reqwest` (the host's call to its own serve, which may answer chunked), `tokio` (needs the `net` feature named explicitly for the listener).

### Data

- Host: a paired computer is a row in the phones book with `kind: "computer"`.
- Client: a credential-store entry holds the host's name, room, public key, join token and this computer's key pair. A nonsecret mode marker beside the phone book records that the remote library is selected, even when the credential store cannot be read.

## Platforms

- **macOS desktop:** build. Both roles.
- **Windows and Linux desktop:** adapt for free. The code is the same Rust and React; the host role already runs there. Not separately verified in this run.
- **iOS:** skip. The phone already uses the host.
- **Engine:** no change.
- **Relay:** no code change. Capacity is measured, not changed, in this run.
- **Site:** skip for now; the changelog picks this up at release.

## UI

- **Host:** Settings, Phones becomes "Phones and computers". The same code works for both; the list shows computers too. Under the squares are six letters to type on another computer or a phone that cannot scan. There is no link to copy: getting a long link from one computer to another is the hard part for most people.
- **Client:** a new section in Settings, "Use another computer". A field to type the six letters, a button to connect, and when connected: the host's name, the link state, and "Stop using it". While connected, the window shows the host's library and a quiet line in the projects rail naming the computer in use, so nobody is confused about whose parts these are.

## Integration points

- `supervisor.rs`: a remote `ServeInfo` that `ensure()` and `published_live()` return before anything else, and `shutdown()` leaves alone.
- `phone/`: `kind` in the book, the `http` and `ws.*` operations, and a new `client.rs` beside `host.rs` for the client's side, reusing `channel.rs`.
- `desktop/src`: a settings section and a reload of the window after switching, which re-runs `serve_info`.

## Risks

- **Things that act on one machine.** See "Machine-local actions" below.
- **Speed and the relay's day.** Each build's GLB crosses the relay twice per viewer. The daily 1 GB per room is shared with phones. To measure, not guess.
- **Two runners on one project.** If both Macs chat in the same project at once, both write its transcript. Rare, and out of scope.
- **The client's private key.** Debug builds keep keys in files; release builds use the Keychain for the host identity. The client key follows the same `Vault`.

## Decisions made

- A paired computer gets the whole engine. No trust levels. People agree to connect their own devices, so the app should not be overly protective.
- Built on the existing pairing and relay, not a LAN or Tailscale address. (Recommended in conversation, confirmed by "build".)

## Unconfirmed

- Relay throughput for GLBs of a few MB. To measure in the run.

## Machine-local actions

Page exports (STL, 3MF, STEP, plate, instructions PDF) already come back as bytes and are saved on the client, so they work through the tunnel. Slicing, printers, hardware and fonts are the host's, which is right: the host is the engine. What breaks:

| Action | Why | Plan |
|---|---|---|
| Import a folder (Library, File menu, nurb 0.x migration) | The serve reads a path on its own disk | Hidden while using another computer |
| Export as folder | The serve writes the folder on its own disk | Hidden while using another computer |
| Sync settings | The folder and the identity are the host's | Hidden while using another computer |
| Chat attachments: meshes, artwork, objects | `acp/mcp.rs` sends a path | Send bytes. Artwork and objects already take `{filename, data}`; `/api/mesh` gets the same |
| Open in slicer | The slicer list is the host's; the app opens it by name on the client | The client hides Open in slicer while remote; the 3MF download remains available for opening locally |
| Agent tools that take or return a path (`export_part`, `add_object`, `import_artwork`), and the folder fallback for agents without MCP | The path is on the other computer | Follow-up. Claude and Codex use MCP and the page's own exports |

## Tailscale

Deferred. The relay tunnel covers everyone with no extra software. A direct address needs the serve to trust other hosts and a surface on the host to allow them. Worth building if the relay proves slow or the daily cap bites, which this run measures.
