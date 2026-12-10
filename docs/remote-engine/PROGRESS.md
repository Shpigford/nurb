# Remote engine progress

## Status: Phases 1 and 2 built and checked in two debug apps over a local relay

## Quick reference
- Research: `docs/remote-engine/RESEARCH.md`
- Implementation: `docs/remote-engine/IMPLEMENTATION.md`

### Phase 1: Pair a Mac and use the other computer's engine
**Status:** Completed
**Verified:** Yes, end to end in two scratch debug apps (host A, client B) against a local relay. No separate verifier subagents; one adversarial review pass.

#### Evidence
- `cargo test`: 212 passed. Includes `a_paired_computer_uses_the_engine_and_a_phone_cannot` and `a_paired_computer_hears_the_change_bus_until_it_ends`.
- A broken link shows "That is not a nurb link. Copy it from Settings on the other computer." (`.context/screenshots/client-bad-link.png`).
- Pasting the host's link pairs the client and relaunches it. Afterwards `engine_state` is the host's name with `"link":"online"`, `serve_info` points at the proxy (`127.0.0.1:7403`, token `remote`), and `/health` through the proxy reports the host engine's pid.
- The client's library shows the host's notch project with thumbnails and no Import folder button (`.context/screenshots/client-library-remote.png`).
- A part opens on the client with every parameter (`.context/screenshots/client-part-remote.png`). Moving bin depth to 90 rebuilt it on the host at 90 x 75.5 x 60 mm (`.context/screenshots/client-param-rebuilt.png`).
- MCP through the proxy: `tools/list` returns 35 tools, and a real Claude turn configured as the app configures its agent answered "One project: notch, 13 parts."
- The host lists the client as "Computer · Connected now" (`.context/screenshots/host-devices-computer.png`).
- "Stop using it" relaunches the client on its own engine and empty library with Import folder back (`.context/screenshots/client-after-stop.png`). The host's list is empty afterwards.

### Phase 2: Close the machine-local gaps
**Status:** Completed
**Verified:** Partly. See below.

#### Evidence
- Hidden while remote: Import folder (button, menu, shortcut, empty shelf), Export as folder, Sync settings. The 0.x migration and the focus sync are skipped.
- Chat attachments (meshes, artwork, objects) go as bytes while remote. `/api/mesh` takes `filename` and `data`. `test_an_attached_mesh_can_come_as_bytes_from_another_computer` passes.
- GLB through the local tunnel: a 297 KB GLB takes 53 ms, against 1 ms direct. Latency through relay.nurb.app over the internet is not measured.
- `relay/PROTOCOL.md` and CLAUDE.md describe the computer ops.
- With the host quit, a request through the proxy fails in about 4 s with "nurb can't reach ... right now", and Devices reads "Can't reach it · Trying again" (`.context/screenshots/client-host-down.png`). Started again, the client was online about 6 s later.
- Not exercised in the app: an attachment sent from a remote chat (no agent signed in on the scratch homes).

## Review fixes
One adversarial review pass. Fixed: the relay's host up/down message ends the session, a long upload no longer counts as silence, queued requests no longer expire behind an upload, the proxy refuses foreign Host headers (400) and foreign websocket Origins (403), a computer's own link is refused, a 403 from the relay means removed, the change bus reopens with backoff from a timer, and a retry keeps "Can't reach it" showing. All checked live in the debug apps, except the upload change (code and tests only).

## Design
- Paper file "nurb — product design", page "44 · iPhone and iPad, and Settings Phones", artboards "66 · Settings — Devices: phones and computers" and "66b · Settings — Devices: using another computer" (`.context/screenshots/mockup-devices.png`, `.context/screenshots/mockup-using-another.png`).
- References: Mobbin, Wise's manual pairing code field, and Sketch's signed-in devices rows.

## Session log

### 2026-12-09
- Research and plan written. Tailscale deferred (see RESEARCH.md).
- Built the host ops, the client and proxy, the Devices settings, the hidden local actions and attachments as bytes. Verified in two debug apps.

## Lessons learned
- A relaunched debug app sends stdout to /dev/null, so the `eval:` hook answers vanish after `crate::relaunch`. Start it again under the launcher to read them.
- Killing a debug app with SIGTERM leaves its serve running. Kill the serve by PID afterwards.
