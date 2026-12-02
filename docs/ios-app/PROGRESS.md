# nurb iOS app: progress

## Status: Phase 1 - In Progress

Resume with `/build phase N ios-app`.

### Phase 1: Turns that outlive the window
**Status:** PR #444 open, waiting on review
**Verified:** Yes. Debug bundle with stub agents for failures, and with real Claude (Sonnet) and real Codex: build, edit, queued question after the tab closed, and Codex resumed after a relaunch with no duplicates

#### Evidence
- 902 engine, 125 Rust (32 for the runner), 50 desktop, 392 packages tests pass.
- Bundle: tab closed mid-turn, the turn finished, the part built, the queued message went out; reopening mid-turn showed the missed text; stop returned two queued messages in order; a limit held the queue; signed out left no message or part; a Grok reply survived a switch to Claude; an old ACP chat came over once across two launches.

#### Decisions
- One runner per project, because the app only ever mounted project conversations. Per-part chat plumbing removed from the desktop.
- The default agent stays in the window for now and rides on each message. Phase 3 needs Rust to know it.
- The queue is in memory. Phase 3 must decide what an acknowledged phone message survives.
- What was on screen is captured when a message is written, not when its turn comes.
- An unwatched idle agent is let go after 10 minutes.
- One adversarial review found seven bugs, all fixed. The four confirmed in the runner have tests.

#### Blockers

### Phase 2: Pair a phone and see your parts
**Status:** Not Started
**Verified:** No

#### Tasks completed
#### Evidence
#### Decisions
#### Blockers

### Phase 3: Make a part from the phone
**Status:** Not Started
**Verified:** No

#### Tasks completed
#### Evidence
#### Decisions
#### Blockers

### Phase 4: Number cards
**Status:** Not Started
**Verified:** No

#### Tasks completed
#### Evidence
#### Decisions
#### Blockers

### Phase 5: Ready alerts and the handoff
**Status:** Not Started
**Verified:** No

#### Tasks completed
#### Evidence
#### Decisions
#### Blockers

### Phase 6: Ship it
**Status:** Not Started
**Verified:** No

#### Tasks completed
#### Evidence
#### Decisions
#### Blockers

## Raise again when every phase is done
- Apple App ID (`dev.nurb.ios`, Push enabled) and an APNs key. Needed by Phase 5; raise it again in the final report, with the rest of the App Store setup.

## Session log

### 2026-12-02
- Research and plan written. Settled: chat only, stay running when paired, number cards, one PR per phase.

## Lessons learned
- Example parts' GLBs are 8 to 297 KB.
- A cold serve takes well over 15 s to publish `serve.json`; wait for the file.
- The encrypted relay and the native GLB view both ran as throwaway prototypes before the plan was written.
- Stub agents for the real app are run with HOME=<scratch> with `.local/bin/claude` and `.grok/bin/grok`, `NURB_DESKTOP_DATA`, `NURB_TEST_HOOK_PORT`. Move them into `desktop/tests/` when `ios/bin/e2e` needs them.
- A phone's live view must not wait on the project read: the store lock is held for a whole build.
