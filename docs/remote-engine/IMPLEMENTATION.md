# Remote engine implementation plan

## Overview

A Mac pairs with another computer's nurb and uses its engine, through the relay, as described in `RESEARCH.md`. The client runs a loopback proxy and its supervisor reports that proxy as the engine, so the workbench, the agents and the transcript writes are unchanged.

## Phase 1: Pair a Mac and use the other computer's engine

### Tasks
- [ ] Host: a paired device has a `kind`; `pair` takes `kind: "computer"`
- [ ] Host: `http` operation, body pieces both ways, `Host` and token set by the host
- [ ] Host: `ws.open` / `ws.close`, the serve's `/ws` passed on as events
- [ ] Client: `phone/client.rs`, the initiator side: link parsing, keys, relay socket, handshake, pair, hello, reconnect
- [ ] Client: the loopback proxy (HTTP and `/ws`)
- [ ] Supervisor: a remote `ServeInfo` that wins over the local engine; the local engine stops
- [ ] Settings: "Use another computer" on the client; "Phones and computers" copy on the host
- [ ] Rust tests for the new operations against the fake desk

### Success criteria
- `cargo test` in `desktop/src-tauri` passes, including new tests for `http` and `ws` through a real channel.
- A computer paired through `pair` with `kind: "computer"` can use `http`; a phone cannot.
- In a debug bundle with a scratch home, pasting the host's link connects, and the library shown is the host's.
- Changing a parameter on the client rebuilds the part on the host, and the new shape appears on the client.
- A chat message sent on the client runs a turn whose tools reach the host's engine.
- "Stop using it" returns the client to its own library.

## Phase 2: Close the machine-local gaps

### Tasks
- [ ] Hide Import folder, Export as folder and Sync while using another computer; skip the 0.x migration
- [ ] Chat attachments go as bytes: meshes, artwork, objects
- [ ] Measure a GLB's trip through the relay
- [ ] Docs: `relay/PROTOCOL.md`, CLAUDE.md's line about what a phone may ask

### Success criteria
- While using another computer, Import folder, Export as folder and Sync are not shown.
- Attaching an STL in chat on the client reaches the host's engine and is described.
- `npm run typecheck` and `npm test` in `desktop/` pass.
- `uv run pytest` for the touched engine route passes.
