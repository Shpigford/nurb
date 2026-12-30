# Workshop Research

## Overview
nurb as the place a person goes for anything about their printing, not only for one part. It knows each machine they own, it can split a set of parts across those machines, it shows what each machine is doing right now, and there is one conversation that can see all of it.

## Problem Statement
Today nurb knows a printer only as a model name, and only one per project. A person with an X1C and an A1 mini who asks "split this set across my printers" has nowhere to ask and nothing that could act on the answer. General printing questions go to a general chat app, which knows nothing about their machines, their parts or their filament. And once a file leaves nurb for the slicer, nurb never learns whether it printed.

## User Stories / Use Cases
- I own two printers. I open a project's print plate, put the tall parts on the big machine and the small ones on the other, and get one file for each.
- I own two of the same printer. Both show in my printers, each with its own name.
- I ask "which of my printers fits this" or "why does PETG string on my A1" from the library, with no part open, and the answer uses my machines and my parts.
- I glance at the library and see that the X1C is at 62% with 40 minutes left, and the A1 is idle.
- My phone tells me when a print finishes or stops with an error.
- Later: I send a plate to a printer from nurb.

## Technical Research

### Approach Options
1. **A chat tab.** A new rail entry with a general 3D printing conversation. Cheap to describe, expensive to build (see Integration Points), and on its own it is a worse version of any general chat app.
2. **Machines first, then the conversation.** Give a printer an identity, let the plate assign parts to machines, expose both to the agent, then add a conversation at the library level and live status on the same machine records.
3. **A separate monitoring app or a cloud service.** Out of scope. Printer status has to be read from the person's own network, and the computer running nurb is already on it.

### Recommended Approach
Option 2, in this order. Each phase ships something a person can use, and each later phase stands on the record the first one adds.

1. **A printer becomes a machine.** A record per machine: id, name, model profile, nozzle, and later its address. Two of the same model are two machines. One new tool, `list_printers`, so the agent can see the bench. Small.
2. **Plate per printer.** The print plate assigns parts to machines and exports one 3MF per machine, each with that machine's presets. The agent gets the same through `set_plate` and `export_plate`. This answers the question that started this, inside the project conversation that already exists. Medium.
3. **The library conversation.** A composer on the library screen and one conversation that belongs to no part. It reads the machines and every project through the existing tools. Medium to large, because every layer of chat assumes a project today.
4. **Live status.** Each machine can be connected by address. The engine's serve process reads its status and puts it on the change bus. Printer cards show state, progress and time left, and the agent can read the same numbers. Bambu, Moonraker and PrusaLink first. Large, mostly because of per-vendor testing.
5. **Alerts.** A finished or failed print raises a notification on the computer and a push to paired phones. Medium, and it needs a relay deploy.
6. **Send to printer.** Last, and narrow. Moonraker takes a multipart upload with `print=true`, and PrusaLink takes a `PUT` with `Print-After-Upload: ?1`. Bambu gets a handoff: nurb opens `bambu-connect://import-file?path=...&name=...&version=1.0.0`, and the person picks the printer and presses Send inside Bambu Connect. nurb hears nothing back from it. All three need a sliced file, which nurb does not keep today, and Bambu Connect rejects an unsliced 3MF with "file format error".

Status belongs in the engine's serve process, not the Rust core. The serve already owns the database and the `/ws` change bus (which has a `workshop` event kind), the agent's tools live there, and with a remote engine the printers are on the host computer's network, not the client's. It can also be done with no new dependency: `websockets` covers Moonraker and stock Creality, the standard library's `urllib` covers PrusaLink, and a subscribe-only MQTT client over `ssl` is small enough to write (connect, subscribe, read publishes, ping). That last point is my estimate and is not yet proven in code.

### Required Technologies
- No new engine dependency if the MQTT reader is hand-written. The alternative is `paho-mqtt` as a seventh dependency, or `rumqttc` in the Rust core with the status piped to the serve.
- Bambu: local MQTT over TLS on port 8883, user `bblp`, the access code from the printer's screen, topic `device/<serial>/report`, one `pushall` request on connect. The printer stays in its normal cloud-connected mode. Bambu's wording is that "MQTT status push for tools like HomeAssistant" needs no authorization; it never names the port or the local broker. The Home Assistant integration reads exactly this way today on every firmware. No client certificate is needed. The signed desktop app read a real P1S in phase 4.
- Moonraker (Klipper): websocket JSON-RPC on port 7125, `printer.objects.subscribe` for `print_stats`, `virtual_sdcard` and `display_status`, pushes as `notify_status_update` carrying only the fields that changed. `print_stats.state` is one of standby, printing, paused, complete, error, cancelled. A printer that trusts its LAN needs no key (QIDI's stock config does). A plain install trusts nobody: the socket opens, every call answers 401 until the client sends `server.connection.identify` with an API key. So a machine carries an optional key. Confirmed against the Moonraker source.
- PrusaLink: HTTP on port 80, `GET /api/v1/status` (state, progress, time remaining), polled, because there is no push channel. The printer's screen shows a user (`maker`) and a password, and the firmware accepts that password in an `X-Api-Key` header, so digest auth is not needed. Confirmed against the Buddy firmware source.
- Discovery moved into phase 4 for Bambu. Listen on UDP 2021 and 1990 for Bambu SSDP and send a service-specific search. Our P1S and A1 mini announcements arrived on 1990 with Studio holding 2021. Keep manual entry available. PrusaLink announces `_prusalink._tcp` and Moonraker announces `_moonraker._tcp` only when the owner turns it on.

### Data Requirements
- A machine record per printer: id, name, profile key, nozzle, and for a connected one its kind (bambu, moonraker, prusalink), host, and what that kind needs: a serial and access code for Bambu, an optional API key for Moonraker, the password for PrusaLink. It lives in a file of its own beside `config.toml`, the way `hardware.toml` does, because an older engine refuses unknown keys in `config.toml`. Fit tests and a project's printer choice should point at the machine id, with the profile key kept as the fallback for projects that never chose.
- Plate settings (`projects.plate` JSON) gain a machine per part row.
- Live status is not stored. It is held in memory by the serve and sent on `/ws`. A finished or failed print may be worth one row later, for a print history, but nothing here needs it.
- The library conversation needs a home for its transcript. `messages.project_id` is `NOT NULL` with a cascade, so either a reserved project row that the library lists filter out, or a nullable column plus a second runner key. The reserved row is the smaller change.

## Platforms
- Workbench (desktop and browser): **build**. The plate's machine assignment, the per-machine export, and the status on the plate's printer.
- Desktop shell: **build**. Machines in Settings, printer cards and the composer on the library screen, the library conversation in the runner.
- Engine and MCP: **build**. The machine record, `list_printers`, plate tools with a machine argument, the status readers, a `read_printer_status` tool.
- iOS and Android: **adapt, later**. The phone already has a library composer that starts a new part. Printer cards and print alerts come with phases 4 and 5. Android has no push at all today.
- Relay: **adapt** in phase 5. New alert kinds.
- Linux and Windows: **build**, verified on GitHub's machines. Bambu Connect has no Linux version, so phase 6 on Linux is Moonraker and PrusaLink only.
- Marketing: **skip** until a phase ships.

## UI/UX Considerations
- No new tab and no new screen. The library gains a row of printer cards above the grid and a composer at the bottom of the column. People keep one home.
- Printer card: name, one status line, a progress bar only while printing. Mobbin references: the device rows in [Google Home](https://mobbin.com/screens/9338c84f-8c3f-4256-bfb2-c7c31515df08) and [Amazon Alexa](https://mobbin.com/screens/0f746e6a-42dd-4d62-89c5-bd1770644312), and the machine list in [Tailscale](https://mobbin.com/screens/9bcf227b-1066-4066-bb0d-3f13dba0cdab). All three use a name, one state line and one state color, and nothing else at rest.
- A machine with no address is still a card. Its status line offers "Connect" in place, so the feature does not dead-end on setup.
- Composer: one input with a few suggested asks under it, as in [Notion](https://mobbin.com/screens/9a9b1268-e0d5-4873-900b-aa75e9a81177), [Perplexity](https://mobbin.com/screens/03208743-f3de-4860-af03-84cff8eb03bc) and [Lovable](https://mobbin.com/screens/82f5f1b7-6b50-4208-8eab-9d981de94a21). The placeholder says what it does: "Ask about your printers and parts".
- The word people see is "printers". "Workshop" is the code's name and may stay there.
- Status that outlived its source is worse than none: a card that has not heard from its printer shows "Not reachable", never the last known progress.
- The plate shows one bed per machine in use, and a part moves between machines from its own row.
- The mock in Paper and the `/design` pass come with each phase's build, not with this document.

## Integration Points
- Printers: `engine/src/nurb/workshop.py` (the list is profile keys and removes duplicates at line 72), `checks.py` (`profiles`, `printer`, `slicer_name`, `nozzle`, `presets`), `fit_tests.py`, `serve.py` printer routes, `packages/ui` `AddPrinterDialog` and `EditPrinterDialog`, `desktop/src/Settings.tsx`.
- Plate: `engine/src/nurb/plate.py`, `engine_run.py` (`_plate_in_process` already takes a `profile` that nothing passes), `builder.plates`, `slicing.kit` (reads only the project's printer, nozzle and presets, so this is the core engine change), `serve.py` plate routes and GLB cache, `tools.json` (`read_plate`, `set_plate`, `export_plate`, `set_printer`), `packages/workbench/src/PlateView.tsx`.
- Conversation: `desktop/src-tauri/src/turns.rs` (one runner per project), `claude.rs` and `acp.rs` (the prompt names a project id, the working folder is the project's), `db.py` `messages`, `serve.py` messages route, `desktop/src/App.tsx`, `Chat.tsx`, `turns.ts`, `Library.tsx`.
- Status: a new engine module, `serve.py` (`/ws` `workshop` events), `mcp_server.py`, `packages/workbench/src/live.ts` and `api.ts`.
- Alerts: `relay/src/push.ts` (the four fixed phrasings), `relay/PROTOCOL.md`, `desktop/src-tauri/src/phone/host.rs` (alerts fire only for chat turns today), iOS `Alerts.swift`.
- Send: `slicing.py` (`write_project` exports without slicing; the sliced G-code from `run` is thrown away after the time estimate).

## Risks and Challenges
- **Bambu can close the door.** Status pushes need no authorization today, but the same announcement says "the restrictions might change", every statement predates the H2, P2S, X2D, A2L, H3C and P3C, and Bambu blocked a community cloud login in November 2026. Read only, never send a command to test what is allowed, and never touch Bambu's cloud.
- **Bambu TLS is awkward.** The printer's certificate comes from Bambu's private authority, its name is the serial and not the address, each new model has arrived with a new authority that broke strict clients (X2D in April 2026, A2L in June 2026), and P2S firmware never answers a TLS 1.3 handshake. The reader caps at TLS 1.2 and does its own identity check (the certificate's name equals the serial the person entered) instead of shipping Bambu's certificate files.
- **No test hardware is named.** Every vendor client has to be driven against a real printer before it ships. Which machines are on hand decides which vendors come first.
- **macOS local network permission.** The app has no `NSLocalNetworkUsageDescription`. Whether the serve, a Python child of the app, triggers the prompt and is attributed to nurb has to be tested in a signed bundle.
- **The credential.** A Bambu access code and a PrusaLink password must be readable by the serve. The Keychain is used only from the Rust side today.
- **Alerts need the computer awake.** Pushes start at the desktop app. If the Mac sleeps, no alert. The app does not hold the computer awake for a print, and should not without asking.
- **The conversation touches every chat layer.** Runner key, transcript table, working folder, prompt preamble and phone chat ids all assume a project. This is the phase most likely to grow.
- **The "local only" promise.** `slicing.py` states "no network call, no printer credentials". Connecting a printer is opt-in per machine, stays on the local network, and the doc and the UI should say so.

## Decisions Made
Josh decided, on 2026-12-13:
- **Machines and the plate split ship first.** The plate split is reachable from today's project conversation, so the first two phases answer the original question with no new chat scope. The library conversation follows.
- **The library composer asks and makes.** One conversation answers questions about printers and parts and can also start a new part, as the phone's library composer does.
- **The build covers everything**, through alerts and send to printer.
- **Save the Bambu access code on the library host.** Use a private plaintext file beside `config.toml` so standalone and remote engines can reconnect without the desktop. Windows uses a restricted subdirectory.
- **Bambu is the printer on hand.** So Bambu is the first and the only vendor verified on real hardware.

Following from those, and from the research:
- Moonraker is built second and verified against a virtual Klipper printer on one of GitHub's Linux machines, if one can be stood up there. That is not yet tried. PrusaLink waits for a real Prusa, because nothing here can stand in for one and an unverified client does not ship.
- Status is read by the serve, not the Rust core.
- Read-only for Bambu. Sending to Bambu goes through Bambu Connect, never a direct upload.
- No camera, and no failure detection from video.
- No new tab. The library is the home.
- Stock Creality (the undocumented port 9999 socket), Elegoo, Anycubic, FlashForge and OctoPrint are out of this build. OctoPrint's own usage count fell from about 85,000 to about 51,000 instances between November 2024 and December 2026.

## Unconfirmed
- A hand-written MQTT reader in the engine is my estimate. No code proves it yet.
- Whether a 3MF sliced through nurb's slicer handoff is accepted by Bambu Connect. Untested. Also untested: which path form Bambu Connect wants on Windows, and whether its 2.6.0 release (November 2026), which "hardened" deep links, still accepts the import link.
- Checking the Bambu certificate's name against the serial, in place of trusting Bambu's authority files, is a suggestion from community notes. Not proven in code.
- The local camera stream in cloud mode. Community sources only, and not needed here.
- Developer Mode on the newest Bambu models (H3C, P3C, A2L, X2D). The wiki names only families.
- Which Creality K1 firmware versions expose Moonraker without root. Sources conflict.
- Brand share among hobbyists. The All3DP poll numbers (Bambu 44%, Prusa about 15%) came from search snippets, with no sample size.
- Bambu's terms of use. The legal pages could not be fetched.
- No vendor client was run against a real printer during this research.

## Open Questions
- When the library conversation starts a new part, does the talk continue there or move into the part's own conversation?
- Do machines sync across a person's computers? Printer settings do not sync today.
- Is a print history (one row per finished print) wanted?

## References
- Bambu Lab: [third-party integration](https://wiki.bambulab.com/en/software/third-party-integration), [authorization control announcement](https://blog.bambulab.com/firmware-update-introducing-new-authorization-control-system-2), [Bambu Connect](https://wiki.bambulab.com/en/software/bambu-connect), [network ports](https://wiki.bambulab.com/en/general/printer-network-ports), [Developer Mode](https://wiki.bambulab.com/en/knowledge-sharing/enable-developer-mode), [cloud access statement, May 2026](https://blog.bambulab.com/setting-the-record-straight-on-cloud-access-and-community/).
- Bambu report fields: [Bambu Studio DeviceManager.cpp](https://github.com/bambulab/BambuStudio/blob/master/src/slic3r/GUI/DeviceManager.cpp). Community protocol notes: [OpenBambuAPI](https://github.com/Doridian/OpenBambuAPI/blob/main/mqtt.md), [ha-bambulab](https://github.com/greghesp/ha-bambulab).
- Moonraker: [external API](https://github.com/Arksine/moonraker/blob/master/docs/external_api/introduction.md), [printer objects](https://github.com/Arksine/moonraker/blob/master/docs/printer_objects.md), [authorization](https://github.com/Arksine/moonraker/blob/master/docs/external_api/authorization.md). A stock vendor config: [QIDI Q2](https://github.com/QIDITECH/QIDI_Q2/blob/main/config/moonraker.conf).
- PrusaLink: [OpenAPI spec](https://github.com/prusa3d/Prusa-Link-Web/blob/master/spec/openapi.yaml), [Buddy firmware](https://github.com/prusa3d/Prusa-Firmware-Buddy), [PrusaLink and Prusa Connect explained](https://help.prusa3d.com/article/prusa-connect-and-prusalink-explained_302608).
- Upload and start across vendors, as a reference to read and not to copy (AGPL): [OrcaSlicer print hosts](https://github.com/OrcaSlicer/OrcaSlicer/tree/v2.5.3/src/slic3r/Utils).
- OctoPrint usage: [instance stats](https://data.octoprint.org/export/instance_stats_30d.json).
- Mobbin: Google Home, Amazon Alexa and Tailscale device lists; Notion, Perplexity and Lovable home composers.
