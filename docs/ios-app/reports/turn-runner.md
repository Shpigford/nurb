# Moving turn ownership out of the webview

**Recommendation:** put a per-project turn runner in Rust. SQLite holds every agent's finished turns, and the runner publishes one revisioned live snapshot that the desktop and the phone both read.

Written before the work, so line numbers are from the code it replaced. Paths are relative to the repo root. C = `desktop/src/Chat.tsx`, A = `desktop/src/App.tsx`, R = `desktop/src-tauri/src/`, E = `engine/src/nurb/`. This is from reading code; nothing was run.

**Simplification to take:** App only ever creates `PROJECT_CHAT` columns (A:457-477). So the runner key is just `project_id`. Part-keyed columns, `moveChat`, `rename_part_chat` and the "now called" note (C:1022-1025) never fire for new chats.

## 1. Inventory

**Must move**

| Responsibility | Evidence |
|---|---|
| Session start/resume, single-flight | C:863-903 |
| Saved pointer, pinned agent | A:457-477, 909-920; default agent is in localStorage, A:162 |
| Turn reservation, queue, drain | C:1142-1190, 1067-1122 |
| Attachment check | C:969-973 |
| Store the user turn, draft the part | C:986-1005 |
| `name_part` → `titleDraft` | C:1010-1016 |
| On-screen/new-part notes, `toldStage` | C:1027-1045 |
| Prose persistence, serialized | C:748-753, 778-789 |
| Part links, deduped per turn | C:754-764; `finishedPartWrite`, chatItems.ts:216 |
| Stop before and during the prompt | C:975, 1264-1270 |
| Session death → resume id | C:792-797 |
| Permissions, auth, busy | C:769-777, 1048-1061; A:922-938 |

**Can stay UI**
- Composer text, spots, `AttachmentDraft`, `stashDraft`, drag/paste, scrolling, sounds, wording (`activity`, `describe`, `claudeNote`), and card placement.
- `applyChatEvent` can stay as the live reducer for now.
- `pruneLanded`'s `seq` (the sequence number when the tool call started) must be stamped by the runner, because the desktop's value is 0 for unselected projects (A:1181-1187).
- Tabs and the `unseen` flag stay, but column retention (chatColumns.ts:32) no longer matters.

**Invariants**
1. Reserve the turn before any await. A double Enter must not start two sessions (C:1170-1172).
2. The session starts **before** the user row is written, so a signed-out start leaves no row or draft part (C:974 vs 986).
3. Earlier prose writes finish before the next user row (C:968).
4. A live block is dropped only after its row exists (C:782-788).
5. Stop during preflight returns the message unsent. Stop during a handoff survives, because a queued send does not reset `stoppedRef` (C:933).
6. The queue drains only after a completed, unstopped turn. Otherwise it returns to the composer in order (C:1069-1077, 1125-1133). In the runner, hold the queue as paused and let the client that queued a message reclaim it.
7. Closing a column stashes the queue as a draft (C:665-679). With a runner, the queue survives and only composer text is stashed.
8. `newPart` applies to one send. The drafted name in a folder is a placeholder, and the first write renames it under the same id (`E/mcp_server.py:859-861`, `E/db.py:763-788`).
9. Assistant prose stays unstamped (`part` null). `adopt_draft` and `_fold_container` refile null rows (`E/db.py:678, 782`).
10. Replayed events must not create links (C:755).
11. `onStage` is captured when the message is sent, not when it was queued (C:1027). A phone must send it explicitly.

**Fix while moving**
- **Usage limits drain the queue.** A Claude error result sends a note and then `finish(Ok)` (R/claude.rs:749-761). The UI treats that as complete and fires every queued message.
- **Session map race.** The old reader removes its entry by session id on exit (R/claude.rs:673). A fast resume with the same id could lose its new entry. Compare the `Arc` before removing.
- **Failed pipe write.** `turn` stays set if the write fails (R/claude.rs:132-145), so later prompts say "still answering".

## 2. What Rust owns

- **ACP sessions** (`Chats`, R/acp.rs:347): one adapter process group per session. `send_prompt` waits for the turn and returns the stop reason (R/acp.rs:649-774).
- **Claude** (`Drivers`, R/claude.rs:55): one long-lived CLI child per session. Stop sends SIGINT, which ends the child, and the next message resumes from disk (R/claude.rs:161-167).
- **Other pieces:**
  - `sessions.rs` holds session → agent/part/engine, plus the part pointer.
  - `prefs.rs` holds model picks and menus.
  - `naming.rs` makes one 45 s CLI call.
  - `acp/mcp.rs` handles tool entry, checkout fallback, capture and photo saving.
- **What ends a session:**
  - column unmount → `close_chat` (C:606-616, R/acp.rs:1811)
  - agent death
  - app exit (R/lib.rs:475-481)
- **Unmount causes:** leaving a project with an idle, seen column (A:505), switching agent, or New conversation.
- The event `Channel` is fixed at `start_chat`, so there is no way to attach a second listener.

## 3. Transcripts

**Today**
- **Claude:** user and prose rows go to SQLite through `POST /messages`. A resume replays nothing.
- **ACP agents:** text lives in the agent's own store. `session/load` replays it (R/acp.rs:2017-2049), stripping the context block (R/acp/events.rs:306). Only the draft call touches SQLite (C:1000-1004).
- **Both:** tool steps, builds and specs already land in SQLite from the dispatcher (`E/mcp_server.py:251, 1488`).
- **Result:** ACP prose renders after all stored rows, and it disappears on an agent switch.

**What storing every agent takes**
1. **Build ACP prose blocks.** Buffer `AgentMessageChunk` and flush on a tool call, thought, plan, permission request or turn end. Notification handlers finish before the response is routed (R/acp.rs:1893-1895), so a flush after the prompt returns should be complete.
2. **Use `POST /messages` for all agents.** `/draft` becomes unused, and links always use `turn_id`.
3. **Extend the route** (`E/serve.py:1179-1227`). Accept a client `id` with insert-or-return-existing, so retries are safe. Store `agent` in the payload and return it from `_message`, because the speaker label is currently the column's agent (C:1514). No schema migration is needed.
4. **Use long timeouts.** Message writes share the lock that tool builds hold (`E/mcp_server.py:1526-1543`, `E/serve.py:1080-1088`), for up to about 225 s. `loopback_post`'s usual 10 s would lose prose.
5. **Suppress replay** for stored sessions. Add `transcript_stored: bool` (serde default false) to `SessionMeta`, and set it on sessions the runner creates.
6. **Import old ACP chats once.** On the first load of an unflagged session:
   - collect the replay into blocks
   - POST them as one transaction with ids derived from `(session_id, index)`
   - set the flag only after success

   Imported rows sort after existing step rows, which are mostly hidden. Replay has no thumbnails. Don't match duplicates by text. If the load fails, keep the current "fresh one" note.
7. **Existing Claude chats** need no import.

**Behaviour change:** ACP text will stay visible after New conversation, as Claude's does now. Messages also sync across computers (`E/db.py:250-260`), while sessions do not.

## 4. Target design

**Option A (chosen): Rust runner, `R/turns.rs`.** It sits beside the process code, sandbox, auth, permissions and photo conversion, and SQLite stays behind the serve.

**Option B: the runner in the serve.** It gets `/ws` and the database for free. But it means porting the ACP client, the Claude driver, sandboxing, Keychain access and provisioning to Python, or building a callback protocol into Rust. An engine restart would also end turns. Reject it.

```rust
Turns { projects: Mutex<HashMap<ProjectId, Arc<Project>>> }
Project { state: Mutex<Live>, feed: broadcast::Sender<Update> }
Live { rev, agent, session, phase, turn_id, items/events,
       queue, queue_paused, permissions, trouble, quiet_since }
// phase: Idle | Starting | Running | Stopping
```

**API**, the same functions behind Tauri commands and the phone bridge:
- `turn_send {request_id, project_id, text, files, new_part, on_stage, agent?}` → `{queued | started}`. `request_id` is the idempotency key and the user row id.
- `turn_stop(project_id, turn_id?)`
- `turn_unqueue(project_id, id)` → returns the message for editing
- `turn_resume_queue`
- `turn_retry(turn_id)` → prompts again without a second row
- `turn_answer(project_id, permission_id, option_id)`
- `turn_fresh(project_id, agent?)`
- `turn_watch(project_id, Channel)` and `turn_unwatch`
- `turn_list()` → busy projects, for library cards and tabs

**Snapshot plus live**
- Under the state lock: apply the event, bump `rev`, broadcast. `watch` takes its snapshot and subscribes under that same lock, so there is no gap.
- A slow subscriber or a `rev` gap gets a fresh snapshot.
- Coalesce text deltas (about 50 ms) for the phone.
- History comes from `GET /api/projects/{id}`, and the snapshot holds only what is not stored yet.
- A prose item carries its future row id, so clients hide it once that row appears. This replaces the hold-until-saved trick.
- The history GET also waits on the build lock, so a phone must render the live snapshot without it.

**Internals**
- Replace `Channel<ChatEvent>` in `acp.rs`, `claude.rs` and `events.rs` with an `EventSink`. Sends are already narrow.
- Split `send_prompt` and `start_chat` into plain functions.
- Return `Completed | Stopped | Failed(Trouble)` instead of a string.
- Move `finishedPartWrite` to Rust.
- After a Claude stop, wait for the child to exit before going Idle.
- Persist the queue and the in-flight turn id if phone sends must survive a crash. Otherwise acknowledge only after the user row exists.

**Session lifetime:** the runner owns it. Close on fresh, agent switch, project deletion, app exit, or an idle timeout (say 10 min). Never close on unmount. Start lazily on send, except for the one-time ACP import.

**Desktop changes**
- `Chat.tsx` keeps the composer and rendering, subscribes through `turn_watch`, and calls `turn_send`.
- Delete `ensureSession`, `send`, `finishTurn`, `sendNextQueued` and the transcript chain.
- `App` gets busy state from `turn_list` plus an app event.
- Move `nurb-default-agent` from localStorage into `prefs.rs`.

**Order of work**
1. Sink and outcome types.
2. Store all agents' turns.
3. Runner, with the desktop switched over.
4. Phone bridge.

The serve rejects non-loopback hosts (`E/serve.py:2655-2660`), and most `/api` routes have no token. The bridge must authenticate in Rust and proxy an allowlist. Never expose the serve itself.

## 5. Tests

| Tests | Covers | After |
|---|---|---|
| `chatItems.test.ts` (14) | Reducer, prune, notes, words, part writes, mentions | Mostly survives; part-write test moves to Rust; prose and prune change with row ids |
| `chatDraft.test.ts` (4) | Restore, paste wait, stash, fold | Survives; queue folding is partly replaced |
| `chatColumns.test.ts` (5) | Agent pin, retention, rename | Mostly obsolete |
| `E/../tests/test_serve.py:1420-1516, 1590-1622, 2119` | Turns, drafts, files, links | Should survive; add id and agent cases |
| Claude fake-CLI tests (R/claude.rs:1100-1262) | Lost session, revoked token, stream | Need only the sink swap |

**No test mounts `Chat`.** Send, stop races, drain, auth return, stage notes and single-flight start have no coverage. Write Rust runner tests for invariants 1-11 with a fake CLI and a fake serve before deleting the JS.

## 6. New part, zero to prompt

1. `provision_status` is true (A:196); otherwise setup runs in the window.
2. `serve_info` → `Supervisor::ensure` starts or adopts the serve (R/supervisor.rs:110).
3. `POST /api/projects {folder:false}` → id with a placeholder name (A:667, `E/serve.py:1141`). No part row yet. Inside an existing project, skip this and send `new_part: true` (A:660-666).
4. `project_dir(id)` creates `<appdata>/projects/<id>` (R/lib.rs:81-94). The `checkout/` subfolder appears only if an ACP agent cannot reach the tools (R/acp.rs:216-219).
5. `saved_chat(id, "//project")` → none, so the default agent is used.
6. Optional `agent_statuses`. The UI does not block on signed-out. The real check is at start: `claude auth status` (R/claude.rs:578), or ACP -32000.
7. `check_attachments`, then `start_chat`.
8. `POST /messages {role:user, …, new_part}` creates the draft row (`E/serve.py:1221-1224`).
9. `name_part` → `POST /draft/title`, in parallel.
10. `send_prompt` with part `//project`.

For a phone, `turn_send` does steps 2 and 4-10. Add `turn_create(request_id, …)` for step 3, so a retry does not leave an empty container.

**Headless needs:** the app process running, the engine provisioned, and an agent installed and signed in. No window is technically required once the runner exists.

**Closing the window on macOS quits the app today.** No `ExitRequested` or `CloseRequested` handler exists in `R/`. tauri-runtime-wry 2.12.4 exits when the last window is destroyed (its `src/lib.rs:4259-4272`), which kills the serve and the agents (R/lib.rs:475).

Needed:
- Intercept close and hide the window.
- Handle `RunEvent::Reopen` to show it again.
- Provide a visible sign and a Quit.
- Hold a sleep assertion during turns; none exists now.

A hidden webview may also be throttled, another reason the runner can't live there.

## 7. Photos

- `save_pasted_image` takes raw bytes plus a `mime` header and writes `$TMPDIR/nurb-paste-…/pasted-image.<ext>`. HEIC is allowed (R/lib.rs:152-194).
- `check_attachments` reads and converts everything before the turn (R/acp.rs:886).
- HEIC, HEIF, TIFF, BMP and AVIF go through `sips` to JPEG, longest edge 2576 (R/acp.rs:933-969). JPEG, PNG, GIF and WebP pass through **unresized** with a 10 MB limit (R/acp.rs:920).
- Thumbnails are 240 px data URLs (R/acp.rs:981), stored in the message payload, max 400,000 characters each (`E/serve.py:1206-1219`).
- `remember_photos` stores the converted bytes as project attachments for `find_photos`. Failures are only logged (R/acp.rs:833).

**For the phone:** upload bytes → call `write_pasted_image` → get an opaque upload id, never a path → pass ids to `turn_send`. Keep the `pasted-image` stem: attachments are unique by project and name and get overwritten (`E/db.py:1131-1141`), and only that stem gets a UUID (R/acp.rs:877). Keep files until the turn is stored; temp files do not survive reliably. Have the phone resize to about 2576 px JPEG.

## 8. Permissions and errors

**Permissions**
- Claude has only nurb tools and never asks.
- ACP requests are auto-answered with allow-once (R/acp/policy.rs:20).
- A dialog appears only when no allow-once option exists (R/acp.rs:1940-1987), and it waits with no timeout.
- The phone needs the title and options, and the first answer wins. `permission_resolved` is sent only on cancel or turn end today, not after an answer (R/acp.rs:1069-1089). It must be broadcast then too.

| Trouble | Today | Phone |
|---|---|---|
| Claude missing, outdated or signed out | Note with a terminal command (chatItems.ts:302) | Show "fix on your computer", offer retry |
| Claude token revoked mid-turn | `session_error: auth_required`; the row is already stored, so the text does not return to the composer (R/claude.rs:749, C:1052) | `turn_retry` |
| Codex, Cursor or Grok signed out | `auth_required:` → sign-in button; login runs on the computer | Say so; optionally trigger the computer's login |
| Gemini key missing | Prompt for a key | Computer only |
| Usage limit | Claude: raw note and the queue drains. ACP: "X error: …" | `trouble: {kind: limit, text}`, queue paused |
| Agent crash, lost session | `session_error` or note, never stored | In the snapshot until the next send |
| Engine down, setup needed | Full-window screens | Distinct states |

Limits have no structured code today, so keep the agent's own words and fall back to `kind: failed`. `trouble` must live in the snapshot, because notes are live-only and a phone that reconnects would otherwise see a silent stop.