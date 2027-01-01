# Workshop Progress

## Status: Phase 5 completed with simulated prints. Phase 4 hardware checks remain open.

## Quick Reference
- Research: `docs/workshop/RESEARCH.md`
- Implementation: `docs/workshop/IMPLEMENTATION.md`

---

## Phase Progress

### Phase 1: Printers you own
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- Restored the workbench build with npm ci. Reviewed Settings and printer selection.
- Added ordered machines, legacy migration, project overrides, fit identity, HTTP and MCP tools. Wired Settings, dialogs and print choices.

#### Evidence
- Independent scratch HTTP tests returned X1C as default and A1 and A1 2 with unique IDs across restarts. MCP client verified five printers and one default. Untouched project followed default swaps with no saved choice. Legacy probes kept P1S, MK4S and A1 mini. Contract tests caught missing tool hints, then passed all 11 checks after adding them.
- Debug bundle checks added two A1s through the dialog, renamed A1 3 to Studio A1 and verified 0.6 mm on save and reopen. Workbench switched shelf_basic to Garage A1, applied a project override, then restored the printer nozzle. Desktop typecheck and 82 tests passed. On both Linux and Windows, isolated copies passed the desktop frontend build, 82 desktop tests, 36 workbench control tests and five focused engine tests. Native UI was driven on macOS only.
- Independent full engine run with scratch homes finished with 2,049 tests passed, seven skipped and one Starlette deprecation warning. The suite started before review fixes. The final focused run covered those edits.
- Final macOS pass built the debug app without updater signing. Typechecks passed for UI, workbench and desktop. Test totals were 353 UI, 177 workbench, 82 desktop and 80 focused engine checks. The previous engine read the saved Notch project as bambu_a1 with the same 256 mm bed.
- Rendered at 1200 × 780 and 1440 × 900 with the macOS debug app and agent-browser. Checked the empty state, printer creation, duplicate names, editing, Settings and printer selection.
- Mobbin [device rows](https://mobbin.com/screens/4d1ef8ae-f245-446c-84d9-de9998be811e) and [rename flow](https://mobbin.com/flows/57971ae1-a712-4ffc-b623-307167b1e9c1), Taste MCP and bundled design guidelines. Paper MCP unavailable.

#### Decisions Made
- Keep the profile key portable. Store the id in a comment on its line because older engines reject unknown project settings. Read legacy machines on first load and persist them on the first edit. Bed and slicer customizations stay on the model. Nozzle overrides stay with the project until cleared.
- Skip phone apps because there are no printer operations on the phone. No relay or marketing change in this phase.

#### Blockers
- (none)

---

### Phase 2: Plate per printer
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- Grouped part and variant rows by machine. Added scoped HTTP and MCP layouts and exports, per-machine settings, fit suggestions and agent guidance.
- Added side-by-side or stacked beds, printer choices and machine-local overflow tabs in the embedded workbench. Single-printer projects retain the existing controls.
- Desktop uses the shared PartView and existing save and slicer callbacks. No shell changes required. No phone plate operations, relay change or marketing release.

#### Evidence
- Independent full engine run passed 2,053 tests with seven skips and one Starlette deprecation warning. It collected before the new regression tests landed.
- Final focused engine run passed 267 checks with one skip, including all 29 plate tests. The two 3MFs contained Bambu Studio settings for different printer models and nozzle sizes. Independent probe reopened SQLite and verified two different beds and both GLBs.
- Separate MCP exports produced two named 3MFs. Bambu Studio metadata mapped big_base to X1 Carbon 0.6 and little_cap to A1 mini 0.4. Fit probes covered X, Y, Z, duplicate printer names with numeric suffixes and overridden beds.
- Browser checks moved Fit coupon from A1 mini to X1C and back. The original image matched after restoring the assignment. Rebuilding a tile from 30 to 135 mm updated the mini while the X1C part stayed at 90 mm. Both old URLs returned 404. One, two and one owned printer showed zero, two and zero pickers.
- macOS debug app showed both beds and the four row controls. Desktop typecheck and 82 tests passed. Linux and Windows builds, 82 desktop tests and 25 workbench folder tests passed on each host. Both passed 28 plate and serve checks with two installed-slicer skips. Native UI checked on macOS only.
- Workbench build, typecheck and 179 tests passed. The macOS debug app at 1200 × 780 stacked the beds. The browser at 1440 × 900 showed them side by side. Changing the 220 mm tray to the A1 mini showed the warning in both. Switching to X1C cleared it. Browser export downloaded two 3MFs with two objects each and the correct printer settings. Plate and export requests returned 200 with no browser exceptions. The unrelated favicon request returned 404.
- Mobbin [Figma artboards](https://mobbin.com/screens/7b6dfcb5-122d-4b3c-9f45-741bbcc807dd) and [Superlist assignment](https://mobbin.com/flows/abd56857-46e8-4a64-bafb-ccd3b5cef403), Taste MCP and bundled guidelines. Added the [editable Paper mockup](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/PaU) after implementation and compared its two beds and fit warning with the browser capture.

#### Decisions Made
- Keep the existing overflow split within each printer. Plate numbers count from one in the MCP selection. A project nozzle and personal presets stay with the project printer. Other machines use their own nozzle and slicer defaults.

#### Blockers
- (none)

---

### Phase 3: The library conversation
**Status:** Completed
**Verified:** Yes

#### Tasks Completed
- Designed the library composer and expandable transcript. Mobbin [Sana](https://mobbin.com/flows/cd8997e3-ecb7-4474-b156-f0b0908c671e) and [Dropbox Dash](https://mobbin.com/screens/cae4ecb6-d9db-48f9-adea-d2723e2a9083), Taste MCP, bundled guidelines. Paper file nurb product design, Workshop · Library chat · [Suggestions](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/aUSU) and [Conversation](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/aV1N).
- Wired the local transcript, phone and sync filtering, agent prompts, project handoff and desktop composer. No new MCP tools. iOS and Android retain the existing start-a-part flow.

#### Evidence
- The debug app sent “which printers do I have” through Claude. Its list_printers reply matched the X1C and A1 mini in scratch Settings. Claude created Desk spacer and wrote it as a 25 × 25 × 8 mm solid. The app opened it. Its own chat answered a dimensions question using get_project. Back in the library, list_projects and the conversation context confirmed it fits both printers.
- Independent engine suite passed 2,064 tests with seven skips and one Starlette deprecation warning. It collected before the new handoff test, which passed separately on all three platforms. Desktop typecheck and all 82 tests passed. Rust tests passed 245 with one ignored Keychain test, plus all four macOS dialog checks. Later patches received focused checks.
- After quitting and relaunching the app, all seven library messages matched SQLite in order. The part follow-up appeared only in its own chat. The library showed one card and the reserved row had zero parts. An independent GET /api/projects check kept a real project named Library and excluded the conversation. Sync snapshots excluded its messages and owner.
- Final macOS run used two agents. ChatGPT made Calibration cube, 20 mm per side. Claude made Round pad, 24 × 24 × 5 mm. Each opened in its own workspace and produced a successful build and GLB. The pad chat answered “24 mm”. Claude named both printers in the library. No fetch errors or unhandled page errors on this run. The Mac locked during the final pass, so the debug hook advanced the paused startup animation and checked the app text. Earlier debug runs checked the layout visually.
- Checked the empty library at 1440 × 900, starting a turn, restored chat at 1200 × 780, collapsed chat and part follow-up. Checked the picker above the composer, the scrolling starter grid and editable suggestions.
- Workbench typecheck and 179 tests passed. Final checks passed on macOS for the two frontend typechecks, 82 desktop tests, focused Rust tests, and four engine checks. Linux and Windows each built the desktop frontend, passed all 82 tests, three engine checks and the native library runner test. Native UI checked on macOS only.

#### Decisions Made
- Josh chose to leave the exchange in the library and open the new part with its own chat for edits. The reserved library row holds only local messages. Its non-hex id cannot be a phone chat id.

#### Blockers
- (none)

---

### Phase 4: Live status for Bambu
**Status:** In progress
**Verified:** No

#### Tasks Completed
- Designed library cards, connect dialog and plate status. Implemented a read-only TLS reader, in-memory subscriptions, HTTP and MCP status.
- Added Find printers in the library. Collect four five-second searches by serial so a slow reply or the macOS permission dialog cannot hide earlier results. Users select their printer, enter the access code and can stay connected to Bambu Cloud. Manual setup remains available.

#### Evidence
- Mobbin [Google Home](https://mobbin.com/screens/9338c84f-8c3f-4256-bfb2-c7c31515df08) and [device linking](https://mobbin.com/flows/bae2ff16-747e-40d7-add1-53f61e22d204), Taste MCP and bundled guidelines. Paper file nurb product design, Workshop · [Live printers](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/aVBD), [Connect printer](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/aVKX) and [Plate status](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/aVV0).

- Simulated TLS 1.2 broker and production read path. Independent MCP probe reported printing at 62% with 40 minutes left before and after a serve restart. Disconnect restored null. A sibling with the same profile stayed separate. Wrong codes left the dialog open with an access code error. The later discovery design shows the code while typing.
- Simulated broker captured 301 reports in 600 seconds, one pushall publish, 30 keepalive pings and no other publishes. Not reachable replaced the print numbers after 45 seconds of silence. Both clients recovered automatically and the Disconnect action restored Connect.
- Checked the library, invalid code and two beds in agent-browser at 1440 × 900 and 1200 × 780. The library used its real React component in a Vite harness. The plate used a scratch Notch import. A pause changed its status while preserving the canvas.
- macOS Apple Development signed debug app with local network usage description. The locked screen paused the launch animation. Advanced it with the debug hook and used the library form against loopback. Verified printing, paused, finished and idle. Later confirmed the Local Network prompt with a physical printer.
- Independent parallel engine run passed 2,074, skipped seven, six Starlette deprecation warnings. Later fixes passed 24 focused checks. The final 12 reader checks include serial rejection before login, certificate pinning, a delta report and an unrelated topic. Engine manifest and lock unchanged. Workbench build, both typechecks, 179 workbench and 82 desktop tests passed. Reran 32 focused workbench tests including the new dropped-feed case. Focused Rust library prompt passed. Linux and Windows each built the desktop frontend, passed 82 desktop tests, the printer status hook and 10 reader checks with the macOS sandbox test skipped. No physical printer address available on either host.

- Discovery references include [Alexa’s device picker](https://mobbin.com/screens/9b5fd9a0-e29a-41d9-98b7-ecc0e5054922), Taste MCP, bundled guidelines and the [Paper mockup](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/aVVD). Browser checks used simulated devices for search, multiple printers, partial results, code entry, empty results and manual setup.
- On macOS the signed scratch app received a P1S and an A1 mini in separate windows on UDP 1990 while Studio held 2021. The picker listed both. Selecting the P1S and entering its code added a card showing Finished. The API and MCP agreed on 100% and zero minutes left. Verified owner-only read/write access on the connection file. Once Studio released UDP 2021, the signed app discovered all four printers. The list showed the H2C, X1 Carbon and A1 mini, leaving the already connected P1S on its card.
- In a second signed macOS build, confirmed the visible access code field and paired an actively printing H2C and a finished P1S in the same library. The H2C card, serve and MCP matched at 15% with 317 minutes left. The card ticked down to 316 minutes while the P1S remained Finished.
- Ten-minute P1S capture at the MQTT writer before TLS encryption. One connection, one subscription, one initial `pushall`, 29 keepalives and zero other publishes. The printer remained connected and reported Finished throughout. The capture recorded message types and timing only.
- Simulated discovery and pairing failed cleanly on a wrong code, added one printer on success and refused a duplicate serial. Switching printers cleared the field. Tests cover staggered announcements, a blocked first search, cancellation, unsupported models and rejected redirects. Agent-browser verified a readable demo code, no autocomplete and an empty input after changing printers.
- Discovery and connection checks on macOS passed 23 focused Python tests and 84 desktop tests. Linux and Windows each passed the desktop build, 84 desktop tests, the workbench status hook and 22 focused Python tests with the macOS sandbox test skipped.

#### Decisions Made
- Network discovery can include printers on another Bambu account. Always ask which printer to connect, even for one result. Show the code while typing and never load it back into the dialog.
- Josh chose a private plaintext file beside config.toml for standalone and remote engines. Windows uses a private subdirectory. The macOS part sandbox denies reads. Credentials stay off the API, change bus and MCP outputs.
- Match the certificate’s common name against the serial before login and pin the certificate for automatic reconnects. Initial pairing relies on the user trusting the local network.
- No phone or relay work until phase 5. No marketing changes until release.

#### Blockers
- X1C discovery worked, but the local status connection timed out twice before TLS or login on the same Wi-Fi subnet. A signed bundle verified the updated pre-login error against an unreachable loopback address. Keep the code out of reports and screenshots.
- Real printer checks still open for matching progress and minutes remaining to the physical screen, pause, idle and power-off.

---

### Phase 5: Alerts
**Status:** Completed
**Verified:** Yes, with simulated prints and a local APNs stand-in.

#### Tasks Completed
- Added terminal transitions, native desktop alerts, phone fan-out, printers.list, relay support, mobile library rows and notification routing.
- Added the iOS permission action on the connected computer sheet and the desktop Settings reminder to leave the computer awake. A print alone does not hold a wake lock. Android shows status only.

#### Evidence
- Simulated Bambu MQTT reports reached the signed macOS app. Across five jobs, Notification Center recorded three “Print finished” and two “Print stopped” messages, each naming X1C, once per job. Banners were muted. Independent checks covered repeated terminal reports, reconnection and two subscribed phones and a third opted out.
- With alerts enabled, the local relay captured one push per simulated print with no printer or part names. Injecting those bodies into the paired iPhone simulator showed finished and stopped. A tap dismissed the computer sheet or left the project to show the library. A second finish on the home screen opened the closed app to X1C marked Finished.
- iPhone, iPad and Android emulator showed the scratch printer at 62% with 40 minutes left. Checked the alert opt-in on iPhone and iPad. iOS passed 47 tests. Android passed 42 tests, lint and debug build. The emulator used a local relay override in a scratch build.
- Engine suite passed 2,086 with seven skipped and three timeouts. All three passed on rerun with 15 Bambu checks. Final phone tests passed on Mac (59, one ignored), Linux (61) and Windows (59). Both remote machines built the app and passed 14 engine checks with one macOS-only skip. Native notification display checked on Mac only.
- `ios/bin/e2e` passed all 30 checks on iOS 27.0 with the loopback relay. Stop and resend, missing messages after desktop restart, alert routing, reconnect and offline unpair all passed.
- Deployed the approved relay update to relay.nurb.app after tests, TypeScript and dry run. Cloudflare reported 100% on version `70d0e49c-7914-4154-b93d-2cf9cf6d3890`. An empty live host connection returned `printAlerts: true` with production and sandbox push support. No live push sent.
- Relay passed 19 tests against mock APNs. Desktop passed 84 tests and typecheck. First Rust suite passed 246 with one ignored. Independent phone::ops run passed 11.
- Mobbin [Google Home](https://mobbin.com/screens/9338c84f-8c3f-4256-bfb2-c7c31515df08), [Alexa](https://mobbin.com/screens/0f746e6a-42dd-4d62-89c5-bd1770644312), Taste MCP and bundled guidelines. Paper nurb product design, Workshop · [iPhone printers](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/aW5X), [Android printers](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/aW7C), [iPad printers](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/aW97) and [Enable print alerts](https://app.paper.design/file/01M1ER2PDE9AWQFPCBWS2EZ30H/aWB8).

#### Decisions Made
- Gate print pushes on the relay greeting. An older relay rejects unknown kinds. Only send a fresh opaque reference and fixed kind. Keep live printer status out of the offline library.

#### Blockers
- Josh approved deployment after checks and chose simulated prints. Real printer finish and cancellation, plus live Apple delivery to an iPhone, remain unverified.

---

### Phase 6: Send to Bambu
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- Needs Bambu Connect installed and a person at the printer.

---

### Phase 7: Klipper printers
**Status:** Not Started
**Verified:** No

#### Tasks Completed
- (none yet)

#### Evidence
- (none yet)

#### Decisions Made
- (none yet)

#### Blockers
- A virtual Klipper printer on one of GitHub's Linux machines is not yet tried.

---

## Session Log

### 2026-12-13
- Research written and its load-bearing claims put through a refutation pass (Bambu status reading, the Bambu Connect handoff, Moonraker, PrusaLink).
- Josh decided: machines and the plate split first; the library composer asks and makes; the build goes through alerts and send; Bambu is the printer on hand.
- Plan written in seven phases. PrusaLink left out until a Prusa is on hand.
- Planning session ended before implementation.
- Reordered after Josh asked whether each phase ships alone: Send to Bambu moved ahead of Klipper and now owns the sliced-file work, so nothing waits on the phase that has no real printer behind it.

### 2026-12-13, Phase 1
- Built local machine records and the desktop, workbench and MCP paths. Verified with scratch homes only. Kept existing models, the default and explicit project nozzle choices.
- Review caught stale removals, a possible fit history mix-up, presets lost on equivalent choices, an older-engine parsing failure and stale slice results. Added focused coverage and rechecked the affected paths.
- Phase 2 can use the selected machine id for each plate assignment and the profile key for the slicer.

### 2026-12-13, Phase 2
- Built and exercised the split plate on the two scratch printers and a Notch import. Independent review reproduced a partial export when the second bed overflowed and unrelated rows in a filtered layout. Fixed and rechecked both.
- Caught two names that normalized to the same filename, a hidden warning on an imported project and a project bed override that could suggest the wrong printer. Added regression coverage.
- The cache regression test initially started a shared build worker with its test printer settings. Moved fixture setup to database rows so the scratch serve owns that worker. The affected tests passed in the previously failing order.
- Phase 3 is the library conversation. Phase 2 made no changes to the chat runner.

### 2026-12-13, Phase 3
- Added the library conversation and its handoff. The first real ACP test exposed missing tool output. Moved creation tracking to the engine and verified the resulting navigation with ChatGPT and Claude.
- Fixed starter cards scrolling behind the composer, the agent picker opening outside the window, and project cleanup cancelling an active library request. Scoped saved sessions and working directories to the paired computer. Live remote pairing was not tested.

---

### 2026-12-13, Phase 4
- Built local Bambu monitoring. Review caught a stale card after engine loss, optional connection data blocking startup and ambiguous wording for a paired computer. Addressed all three. Hardware checks remain open.

### 2026-12-13, Phase 5
- Built and checked print alerts and live mobile status with a scratch Notch library. Replaced blocking macOS notification delivery with async delivery and shortened the permission text. The local debug simulator can register a test token with the loopback relay.
- The iOS end-to-end check caught a late transcript response overwriting the reason a stopped turn returned a queued message. Now a missing message gets the fallback reason only if it is still marked sent. Added regression coverage.
- Deployed only the relay. The client changes remain in the worktree.

## Files Changed
- Phase 5 engine printer_status.py and test_bambu.py. Desktop PhonesSetting, Cargo dependencies, phone host, ops, relay, watcher and tests. Relay protocol, greeting, push payloads and tests. iOS AppState, Alerts, Printers, PrinterRow, LibraryScreen, ReachNote, Handoff, Outbox, LibraryTests, TalkTests and bin/e2e. Android Printer, NurbModel, Library and CompanionModelTest. Workshop docs.
- Phase 4 engine bambu.py, bambu_discovery.py, printer_status.py, workshop.py, serve.py, mcp_server.py, tools.json, doctrine.md, sandbox.py and both Bambu test modules. Desktop Library, Printers, printerSearch and its tests, acp.rs, Info.plist. Workbench api, live, printerStatus, PlateView and hook tests. Workshop docs.
- Phase 3 engine storage, tool notifications and transcript routes in db.py, mcp_server.py, serve.py and sync.py with serve and sync tests. Desktop changes in App, Library, LibraryChat, Chat, lib.rs, turns.rs, turns_tests.rs, acp.rs, acp/events.rs, claude.rs and phone client and host modules. Workbench API and live event types. Workshop docs.
- Phase 2 engine work in `plate.py`, `checks.py`, `engine_run.py`, `slicing.py`, `serve.py`, `mcp_server.py`, `tools.json` and `topics/slicer-settings.md`. Tests in `test_plate.py` and `test_serve.py`. Workbench changes in `api.ts`, `PartView.tsx`, `PlateView.tsx` and `Folder.test.tsx`, plus Workshop docs.
- Engine machine storage and choices in `machines.py`, `workshop.py`, `checks.py`, `fit_tests.py`, `serve.py`, `mcp_server.py`, `tools.json` and `doctrine.md`. Coverage in `test_printer.py`, `test_serve.py` and `test_tools.py`.
- Desktop `Settings.tsx`, shared `AddPrinterDialog.tsx`, `EditPrinterDialog.tsx` and generated UI distribution. Workbench `api.ts`, `Slice.tsx` and `Controls.test.tsx`.
- Workshop implementation checklist and progress.

## Architectural Decisions
- The engine tracks active prints across connectivity loss. Only the first terminal report after printing or pausing emits an alert. One desktop listener handles local notifications even without a relay and forwards print alerts to opted-in phones. The relay supplies the words and the phone resolves the destination.
- The runner stores library messages under a reserved owner on first send. Existing project routes and tools cannot select it. Library MCP calls carry a per-launch identifier. The creation event names the originating desktop and project, so the shell waits for its card and the turn to finish before opening it. Leaving the library cancels navigation.
- Plate rows store an optional machine id next to count and inclusion. Group them at read time so unassigned rows follow project changes. One geometry version covers all machines, each with its own plate indexes.
- Printer status is read by the engine's serve process, not the Rust core: the serve owns the change bus and the agent's tools, and with a remote engine the printers are on the host's network.
- The machine record lives in its own file beside `config.toml`, because an older engine refuses unknown keys there.

## Lessons Learned
- A simulator may never receive a device token from Apple. Test the permission prompt, local relay request and tap separately from production APNs delivery. Keep synthetic tokens behind a simulator-only debug flag and a loopback URL.
- Status changes share the workshop bus but must skip plate invalidation. The engine can detect a silent printer, while the client has to clear readings when it loses the engine itself.
- An ACP adapter can report a successful tool call without its inputs or result. Test handoffs with both kinds of agent. Use the engine event to identify the new part.
- Use the effective project bed for fit suggestions. A project may override even a named machine’s dimensions.
- Changing the machine invalidates old slice results. Queue a geometry rebuild only when the bed or effective nozzle differs, or an in-flight slice can land on a superseded build.
- Record the printer, nozzle and material at fit-test export. A later confirmation can otherwise credit another machine before the next build.
- The plate split is the cheap part and the library conversation is the expensive part. The first guess had that backwards: `_plate_in_process` already takes a printer override, while every chat layer assumes a project.
