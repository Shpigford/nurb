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


## Workspace review repairs

All 13 review findings addressed: authenticated loopback proxy with the original local credential and port; explicit persisted engine selection and incompatible-pair cleanup; existing paired devices paused in remote mode; TLS provider installed before starting the relay; actual upstream websocket readiness and reconnect; MCP routing headers and same-origin writes preserved; safe attachment limits, native mesh filenames and chat artwork replacement; local slicer action hidden in remote mode.

Verification: engine full gate 1,821 passed, 2 skipped; Rust full gate 216 passed, 1 ignored, followed by 52 passing focused phone tests after the final lifecycle changes; desktop typecheck and 67 tests passed. Fresh macOS debug bundles on scratch homes over a local relay showed the remote library, reused the original local engine port, returned 35 tools over modern MCP, forwarded same-origin writes and websocket changes, recovered after the host engine restarted, and returned to the local library when stopped. A three-computer scratch run verified previously paired devices cannot see the newly selected library and reconnect to their original library on return. Slicer launching is deliberately disabled in remote mode; exported files can still be opened on the client. The final debug bundle also showed the unavailable-credential state without creating a local library; Stop using it restored the local engine. Windows and Linux runtime behavior was not exercised.

## Pairing by QR code or six letters

A long link is hard to get from one computer to another, so there is no link to copy anywhere. The computer shows the squares for a phone's camera and six letters under them for another computer or a phone that cannot scan. The secret is the hash of the six letters, and the relay keeps the computer's room and key for the code's five minutes so a device that types them can find it (`GET /v1/code`, in `relay/PROTOCOL.md`). This trades the 32 random bytes for a guessable code; what keeps it safe is five minutes, one use and 30 tries a minute for each address. The relay's operator could pair while a code is up, and the device would then show in the list.

The Settings panel now grows with the window, up to 860 px, so Devices with a code up no longer hides "Use another computer's nurb" below a scroll.

Verification: relay suite 18 passed with a lookup test; Rust 218 passed; desktop tests and typecheck passed; iOS unit tests 44 passed, with hashes checked against the same values as the desktop's. `ios/bin/e2e` passed every check, among them "a typed code connects, in place of the pairing before it" (it had to be fixed first: the name tag example moved to the starter parts in #612). Two scratch debug apps over a local relay: the second typed the first one's code in lower case with a space, paired, relaunched into the first one's library, and the first listed it as a computer. The relay with `/v1/code` and the `Code` object is not deployed.
