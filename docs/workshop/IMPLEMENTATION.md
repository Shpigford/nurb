# Workshop Implementation Plan

## Overview
nurb learns which machines a person owns, splits a project's plate across them, gains one conversation on the library screen that can see every printer and part, shows what each connected printer is doing, alerts when a print ends, and can send a print. The approach is in `RESEARCH.md`: a per-machine record first, everything else attached to it, and printer status read by the engine's serve process over the local network.

## Prerequisites
- `sh .claude/scripts/session-setup.sh` has finished (`SESSION_SETUP_DONE` in its log).
- Every serve, test probe and debug bundle runs against a scratch home (`NURB_HOME`, `NURB_DESKTOP_DATA`, `XDG_CONFIG_HOME`), never the real library.
- Phase 4 onward: the access code from a Bambu printer on the same network as the library host. Keep the IP address and serial number for manual setup only.
- Phase 5: approval to deploy the relay, because new alert wording lives there.
- Phase 6: Bambu Connect installed on the Mac, and a person at the printer, because a real print starts.

## Phase Summary
Each phase is its own PR and can be released on its own. A phase needs the ones named here and no others: 2 needs 1. 3 needs 1. 4 needs 1. 5 needs 4. 6 needs 1 and 2. 7 needs 4 and 6, and one of its checks needs 5.

1. **Printers you own.** A printer becomes a machine with a name and a nozzle. Two of one model are two machines. The agent can list them.
2. **Plate per printer.** A project's plate assigns parts to machines and exports one 3MF for each.
3. **The library conversation.** A composer on the library screen that asks about printers and parts and can start a new part.
4. **Live status for Bambu.** Choose a nearby machine and enter its access code. Its card shows state, progress and time left.
5. **Alerts.** A finished or failed print notifies the computer and the iPhone, and the phone shows printer status.
6. **Send to Bambu.** A sliced file handed to Bambu Connect from the plate.
7. **Klipper printers.** Status and send for Moonraker, verified against a virtual printer.

PrusaLink is not in this plan. Nothing here can stand in for a real Prusa, and an unverified client does not ship. It becomes a phase when a Prusa is on hand.

---

## Phase 1: Printers you own

### Objective
A printer is a machine the person owns: an id, a name, a model, a nozzle. The same model can be added twice. The agent can read the list.

### Rationale
Every later phase points at a machine. Today a printer is a model key in a list that removes duplicates, so the plate cannot name "the second A1" and status has nowhere to keep an address.

### Tasks
- [x] Add the machine record in its own file beside `config.toml` (not inside it, because an older engine refuses unknown keys there). Fields: id, name, profile key, nozzle.
- [x] Read existing `printers` and `profile` lines as machines on first load, so nobody loses a printer or their default.
- [x] Let `workshop.py` add a second machine of a model already owned, and stop `AddPrinterDialog` dimming owned models.
- [x] Name a machine: a default from the model label ("X1C", then "X1C 2"), editable in `EditPrinterDialog`.
- [x] Move the nozzle to the machine. A project that set its own nozzle keeps it.
- [x] Point a project's printer choice and the fit-test history at the machine id, with the profile key as the fallback for projects that never chose.
- [x] Update the serve printer routes and `packages/workbench/src/api.ts` types to carry machines.
- [x] Run `/design` for the reworked Settings printers list and both dialogs, then build them. Replace the hardcoded "0.4 nozzle" in `Settings.tsx`.
- [x] Add the `list_printers` MCP tool (`tools.json`, `mcp_server.py`): each machine's id, name, model, bed, nozzle, and which one is the default.
- [x] Make `get_project` name the machine a project prints on even when it uses the default.
- [x] Add a short topic or doctrine line telling the agent to call `list_printers` before answering a question about the person's printers.
- [x] Desktop pass: `npm run typecheck` and `npm test` in `desktop/`.
- [x] iOS and Android: skip. The phone has no printer surface (`phone/ops.rs` lists no printer operation).

### Success Criteria
- With a scratch home whose `config.toml` lists `printers = ["bambu_x1c", "bambu_a1_mini"]` and `profile = "bambu_x1c"`, `GET /api/printers` returns two machines with the X1C as the default.
- Adding `bambu_a1` twice through `POST /api/printers` yields two machines with different ids and different names.
- In a debug bundle, Settings shows two A1 rows with different names after the second is added through the dialog.
- Renaming a machine in the edit dialog changes the name shown in Settings after the dialog closes.
- A machine saved with a 0.6 nozzle shows "0.6" in its Settings row.
- The MCP tool `list_printers` returns every machine with id, name, model, bed and nozzle, and marks exactly one as the default.
- `get_project` on a project that never chose a printer names the default machine in its `printer` field.
- A project that chose a printer before this change still reports the same model after it.
- `uv run pytest` passes in `engine/`.
- `npm run typecheck` passes in `desktop/`.
- `npm test` passes in `desktop/`.

### Files Likely Affected
`engine/src/nurb/workshop.py`, `checks.py`, `fit_tests.py`, `serve.py`, `mcp_server.py`, `tools.json`, a topic file under `engine/src/nurb/topics/`, `packages/ui/src/AddPrinterDialog.tsx`, `EditPrinterDialog.tsx`, `panels/PrinterMenu.tsx`, `packages/workbench/src/api.ts`, `Slice.tsx`, `desktop/src/Settings.tsx`, `engine/tests/test_printer.py`.

---

## Phase 2: Plate per printer

### Objective
On a project's print plate, each part prints on a chosen machine. The plate shows one bed per machine in use and exports one 3MF per machine, each with that machine's presets.

### Rationale
This is the question that started the feature, and it works from the project conversation that exists today. The engine already accepts a printer override on the plate that nothing passes.

### Tasks
- [x] Store a machine id per part row in the plate settings (`projects.plate`). No machine means the project's printer.
- [x] Pass the machine's profile through `plate_geometry` into `_plate_in_process` (its `profile` parameter is unused today) and key the serve's plate GLB cache by machine.
- [x] Thread the machine through `slicing.kit` and `_print_finish`, so a file carries that machine's slicer name, nozzle and presets, not the project's.
- [x] Give `read_plate`, `set_plate` and `export_plate` a machine argument in `tools.json` and `mcp_server.py`. `read_plate` reports plates grouped by machine.
- [x] Plate routes: layout and export per machine. Export names each file after its machine.
- [x] Run `/design` for the plate with more than one machine: one bed per machine in use, a machine picker on each part row, and the export action. Then build it in `PlateView.tsx`.
- [x] A person with one machine sees the plate exactly as it is today.
- [x] A part too big for its assigned machine's bed says so on its row and offers the machines it does fit.
- [x] Rebuilding a part clears any cached plate result for every machine.
- [x] Add the how-to to a topic file so the agent can split a plate when asked.
- [x] Desktop pass: `npm run typecheck` and `npm test` in `desktop/`.
- [x] iOS and Android: skip. The phone has no plate (`phone/ops.rs` lists no plate operation).

### Success Criteria
- With two machines of different bed sizes, `set_plate` assigning one part to each makes `read_plate` report two plates, one per machine.
- `export_plate` for that project writes two 3MF files, each named for its machine.
- Each exported 3MF names its own machine's slicer printer in its settings, checked by reading the file.
- A part larger than its assigned machine's bed is reported as not fitting, with the machines it fits named.
- In the workbench against a scratch serve, a plate with parts on two machines draws two beds.
- In the workbench, moving a part to the other machine from its row redraws both beds.
- With one machine in the workshop, the plate page shows no machine picker.
- After a part on the plate rebuilds with a new size, the plate redraws with the new size on its machine.
- `uv run pytest` passes in `engine/`.
- `npm test` passes in `desktop/`.

### Files Likely Affected
`engine/src/nurb/plate.py`, `engine_run.py`, `builder.py`, `slicing.py`, `checks.py`, `serve.py`, `mcp_server.py`, `tools.json`, a topic file, `packages/workbench/src/PlateView.tsx`, `api.ts`, `engine/tests/test_plate.py`, `test_slicing.py`.

---

## Phase 3: The library conversation

### Objective
The library screen has a composer. One conversation there belongs to no part, answers questions using the person's printers and parts, and can start a new part.

### Rationale
With machines listed and the plate split in place, a conversation at this level has real things to see and do. It comes third because every chat layer assumes a project.

### Tasks
- [x] Give the conversation a home for its transcript: a reserved project row that the library, the phone's list and sync never show. Record the choice in PROGRESS.md.
- [x] Runner: a turn with the reserved id runs like any other, with a working folder that is not a part's.
- [x] Prompt: replace the "working on nurb project_id" preamble for this conversation with one that says it sees the whole library and the person's printers (`claude.rs`, `acp.rs`).
- [x] Check the agent can answer across the library with `list_projects`, `get_project` and `list_printers`. Add a tool only if a real question cannot be answered with those.
- [x] Ask and make: when the person asks for a new part, the agent creates it with `create_project`, and the app opens it. Settle at Step 6 of the phase whether the talk continues in the library conversation or moves to the part's.
- [x] Decouple `Chat` from `projectId` and `activeDir` in `App.tsx` so it can render on the library screen.
- [x] Run `/design` for the library screen with the composer and the open conversation, including the empty state with a few suggested asks. Then build it in `Library.tsx`.
- [x] Composer copy says what it does: "Ask about your printers and parts, or describe a part to make".
- [x] Add runner tests for the reserved conversation in `turns_tests.rs`.
- [x] Verify with a short real agent turn in a debug bundle, not a stub alone.
- [x] Desktop pass: `npm run typecheck` and `npm test` in `desktop/`, `cargo test` in `desktop/src-tauri/`.
- [x] iOS and Android: defer. The phone's library composer already starts a part, and a phone conversation id is a project id today. The phone gets the library conversation in a later phase of its own.

### Success Criteria
- In a debug bundle with a scratch home, the library screen shows a composer below the parts grid.
- Sending "which printers do I have" from that composer returns a reply naming the machines saved in Settings.
- Sending a request for a new part from that composer creates a part that then appears in the library.
- After quitting and reopening the app, the library conversation shows its earlier messages.
- The reserved conversation does not appear as a project or a part anywhere in the library.
- `GET /api/projects` does not list the reserved row.
- A part's own conversation still sends and receives after this change.
- `cargo test` passes in `desktop/src-tauri/`.
- `npm test` passes in `desktop/`.
- `uv run pytest` passes in `engine/`.

### Files Likely Affected
`engine/src/nurb/db.py`, `serve.py`, `mcp_server.py`, `sync.py`, `desktop/src-tauri/src/turns.rs`, `turns_tests.rs`, `claude.rs`, `acp.rs`, `sessions.rs`, `lib.rs`, `phone/host.rs` (to keep the row off the phone), `desktop/src/App.tsx`, `Chat.tsx`, `turns.ts`, `Library.tsx`.

---

## Phase 4: Live status for Bambu

### Objective
A person chooses a Bambu printer on the local network and enters its access code. The printer can stay connected to Bambu Cloud. Its card on the library screen shows what it is doing, and the agent can read the same numbers.

### Rationale
Bambu is the printer on hand, and reading its status is allowed in the printer's normal mode. This phase also builds the parts every other vendor reuses: the connection on a machine, the status shape, the cards, the tool.

### Tasks
- [x] Discover Bambu printers from the library host. List nearby printers across accounts, let the person choose one, and keep manual entry available if discovery misses it. Pairing a new printer must succeed before creating its card.
- [x] Show the code during entry. Never prefill the saved code.
- [x] Save the access code in a restricted plaintext file beside `config.toml` on the computer hosting the library. Use a private subdirectory on Windows.
- [x] Add connection fields to the machine: kind, host, serial, credential.
- [x] Write the status reader in the engine with no new dependency: MQTT over TLS on port 8883, user `bblp`, subscribe to `device/<serial>/report`, one `pushall` on connect. Cap at TLS 1.2. Check the certificate's name equals the serial.
- [x] Never publish anything but `pushall`. No command is sent to learn what the printer allows.
- [x] One status shape for every vendor: state (idle, printing, paused, finished, failed, not reachable), percent, minutes left, layer, file name, error text.
- [x] The serve keeps status in memory, reconnects with a delay, and sends each change on `/ws` as a `workshop` event. A reader that has heard nothing recently reports "Not reachable", never the last progress.
- [x] `GET /api/printers` carries each machine's status. Add the `read_printer_status` MCP tool.
- [x] Run `/design` for the printer cards on the library screen and for the connect dialog. Then build them. A machine with no address shows "Connect" on its card.
- [x] Show the same status on the plate beside each machine's bed, in `packages/workbench`.
- [x] Say in the connect dialog that the connection stays on the local network.
- [x] Add `NSLocalNetworkUsageDescription` if macOS asks for it, and test in a signed bundle.
- [ ] Verify against the real printer: idle, printing, paused, finished, and switched off.
- [x] Linux and Windows: build and run on the test machines. Say in the report whether either can reach the printer; if not, the reader is verified there against recorded messages only.
- [x] Desktop pass: `npm run typecheck` and `npm test` in `desktop/`.
- [x] iOS and Android: printer status reaches the phone in phase 5.

### Success Criteria
- Selecting a real Bambu printer and entering its access code shows its current state in the library without typing an IP address or serial number.
- While the real printer prints, its card shows a percent that matches the printer's own screen within two points.
- While the real printer prints, its card shows minutes left that match the printer's own screen within two minutes.
- When the printer is switched off, its card shows "Not reachable" within one minute.
- A wrong access code shows an error in the connect dialog that names the access code as the problem.
- `read_printer_status` returns state, percent and minutes left for the connected machine.
- A capture of the traffic to the printer during a ten-minute session shows no published message other than `pushall`.
- With recorded report messages as input, the reader's test suite maps printing, paused, finished and failed to the shared states.
- A machine with no address still shows as a card with a "Connect" action.
- `uv run pytest` passes in `engine/`.
- `npm test` passes in `desktop/`.
- The engine's dependency list in `engine/pyproject.toml` is unchanged.

### Files Likely Affected
A new status module and a Bambu reader under `engine/src/nurb/`, `workshop.py`, `serve.py`, `mcp_server.py`, `tools.json`, `packages/workbench/src/api.ts`, `live.ts`, `PlateView.tsx`, `packages/ui` (printer card, connect dialog), `desktop/src/Library.tsx`, `Settings.tsx`, `desktop/src-tauri/Info.plist`, new engine tests with recorded messages.

---

## Phase 5: Alerts

### Objective
When a print finishes or fails, the computer shows a notification and a paired iPhone gets a push. The phone's library shows each printer's status.

### Rationale
Status is only useful on the library screen while someone is looking at it. This phase carries the two moments that matter to wherever the person is.

### Tasks
- [x] Detect the change from printing to finished or failed in the serve, once per print, and send it on `/ws`.
- [x] Desktop: a system notification on each. This needs a notification capability the app does not have today.
- [x] Relay: two new alert kinds with their wording in `relay/src/push.ts`, and the protocol note in `relay/PROTOCOL.md`. Stop and ask before deploying.
- [x] Desktop core: a path in `phone/host.rs` that sends an alert to every phone with alerts on, not only phones watching a conversation.
- [x] A phone operation that lists machines with their status, added to `phone/ops.rs` and the protocol. It takes no path.
- [x] iOS: run `/design` for printer status on the library screen, build it, and handle the two new alert kinds so a tap opens the library.
- [x] Android: printer status on the library screen from the same operation. No push: Android has no push of any kind today, and adding it is a project of its own.
- [x] Say in Settings that alerts need the computer awake. Do not hold the computer awake for a print.
- [x] Verify simulated Bambu finish and cancellation reports with the paired iPhone simulator and local APNs stand-in.
- [x] iPad: check the library layout on an iPad simulator.

Josh approved simulated prints for this phase on 2026-12-13. A real finish, cancellation at the printer and delivery through Apple to a paired iPhone remain separate hardware checks.

### Success Criteria
- When the simulated printer finishes, the Mac shows a notification naming the printer.
- When the simulated printer reports a cancellation, the Mac shows a notification that the print stopped.
- The local relay sends a push for each outcome to the APNs stand-in. The paired iPhone simulator with alerts on displays each captured payload.
- Tapping that push opens the phone app on its library screen.
- One finished print produces exactly one notification on the Mac.
- The iOS library screen shows the connected printer's state, checked in the simulator against a scratch library.
- The Android library screen shows the connected printer's state, checked on the test phone or emulator.
- `cargo test phone::ops` passes.
- The relay's own tests pass.
- `ios/bin/e2e` passes.

### Files Likely Affected
The status module, `serve.py`, `desktop/src-tauri/src/phone/host.rs`, `ops.rs`, `mod.rs`, `desktop/src-tauri/Cargo.toml` and capabilities, `relay/src/push.ts`, `relay/PROTOCOL.md`, iOS `LibraryScreen.swift`, `Alerts.swift`, Android `ui/Library.kt`.

---

## Phase 6: Send to Bambu

### Objective
From the plate, a person sends a sliced file for a Bambu machine to Bambu Connect, where they pick the printer and press Send.

### Rationale
Bambu blocks direct sending unless the person gives up the cloud. Bambu Connect is the route Bambu supports. It comes before Klipper because Bambu is the printer on hand, and this phase adds the sliced file that any send needs.

### Tasks
- [ ] First, test what the research could not: that Bambu Connect accepts a 3MF sliced through nurb's slicer handoff, and that its 2.6.0 release still accepts the import link. If either fails, stop and report before building the surface.
- [ ] Keep a sliced file: a slice action that writes a sliced 3MF for a machine, where today the estimate's G-code is thrown away. It is kept until the part rebuilds.
- [ ] Add a `send_to_printer` MCP tool. For a Bambu machine it opens Bambu Connect and says the person finishes there.
- [ ] Open `bambu-connect://import-file?path=...&name=...&version=1.0.0` with both values encoded.
- [ ] Detect whether Bambu Connect is installed. If not, the action offers the download in place.
- [ ] Copy that tells the truth: "Open in Bambu Connect", and a line that the print starts from there. nurb hears nothing back, so it never says "sent".
- [ ] Run `/design` for the action's states on the plate, then build them.
- [ ] Windows: find the path form Bambu Connect accepts and verify it on one of GitHub's Windows machines.
- [ ] Linux: the action is absent, because Bambu Connect has no Linux version. "Open in slicer" stays.
- [ ] Verify on the Mac with the real printer, with a person at the printer.

### Success Criteria
- On the Mac, pressing "Open in Bambu Connect" on a plate for a Bambu machine opens Bambu Connect with that plate's file loaded.
- From there, pressing Send in Bambu Connect starts the print on the real printer.
- With Bambu Connect not installed, the action shows a download link and opens nothing.
- On Windows, the same action opens Bambu Connect with the file loaded.
- On Linux, the plate for a Bambu machine shows no Bambu Connect action.
- After the part rebuilds, the old sliced file is gone from scratch.
- No string in the app says the print was sent or started by nurb.
- `uv run pytest` passes in `engine/`.
- `npm test` passes in `desktop/`.

### Files Likely Affected
`engine/src/nurb/slicing.py`, `serve.py`, `packages/workbench/src/PlateView.tsx`, `api.ts`, `desktop/src-tauri/src/lib.rs` (opening the link), `desktop/src-tauri/src/linux.rs`.

---

## Phase 7: Klipper printers

### Objective
A machine running Klipper with Moonraker connects by address, shows status, and can receive and start a print.

### Rationale
One client covers the widest set of other brands and has the best documentation. It also proves the status shape and the send action against a second vendor. It is last because it is the only phase verified without a real printer, so it is the one to drop or delay without holding anything else up.

### Tasks
- [ ] Stand up a virtual Klipper printer with Moonraker on one of GitHub's Linux machines. If that cannot be done, stop and report: this phase does not ship unverified.
- [ ] Moonraker reader on the existing `websockets` dependency: `printer.objects.subscribe` for `print_stats`, `virtual_sdcard` and `display_status`, merged from `notify_status_update` pushes into the shared status shape.
- [ ] Optional API key on the machine, sent with `server.connection.identify` when a call answers 401.
- [ ] Reuse the slice action from phase 6 to write G-code for a Klipper machine.
- [ ] Send: multipart upload to `/server/files/upload` with `print=true`.
- [ ] Run `/design` for "Send to printer" on the plate, with its confirmation that a print is about to start. Then build it in `PlateView.tsx`, beside the Bambu action from phase 6.
- [ ] Extend `send_to_printer` to Klipper machines. The agent asks before it starts a print.
- [ ] Desktop pass: `npm run typecheck` and `npm test` in `desktop/`.
- [ ] iOS and Android: status shows through the phase 5 operation with no new work. Send from the phone is out of scope.

### Success Criteria
- Connecting the virtual printer by address turns its card from "Connect" to "Idle".
- While the virtual printer runs a job, its card shows a rising percent.
- Against a Moonraker with no trusted clients, connecting without a key shows an error that asks for the API key.
- Against that same Moonraker, connecting with the key shows the printer's state.
- Pressing "Send to printer" on a plate starts a job on the virtual printer, seen in Moonraker's own job state.
- The send action shows a confirmation before anything is uploaded.
- A finished job on the virtual printer raises the phase 5 notification.
- `uv run pytest` passes in `engine/`.
- `npm test` passes in `desktop/`.

### Files Likely Affected
A Moonraker reader under `engine/src/nurb/`, the status module, `slicing.py`, `serve.py`, `mcp_server.py`, `tools.json`, `packages/workbench/src/PlateView.tsx`, `api.ts`, `packages/ui` connect dialog.

---

## Post-Implementation
- [ ] Changelog entry per release that ships a phase (`/changelog`).
- [ ] Update `CLAUDE.md`: the layout list for the new modules, and the stale `ProjectsRail.tsx` reference.
- [ ] One complete round on GitHub (the label `full-round`) and one `ios/bin/e2e` run before the last PR.
- [ ] Check the serve's idle cost with two connected printers: CPU and reconnect behavior over an hour.
- [ ] Marketing: a site mention only after phases 4 and 5 ship. No "offline" claims.

## Notes
- Decisions already made are in `RESEARCH.md` under Decisions Made. Do not reopen them.
- Three forks are left for the phase that reaches them: where the credential lives (phase 4), whether a new part's talk stays in the library conversation (phase 3), and whether machines sync across computers (not in this plan; printer settings do not sync today).
- A print history is not in this plan.
- Each phase is its own PR. A phase that touches the relay or starts a real print stops and asks first.
