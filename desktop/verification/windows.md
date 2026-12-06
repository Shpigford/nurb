# Windows port verification

This record describes the Windows desktop port. The original verification used upstream base `e497f787a64c133d60faf62de564b28cc225401d`. The independent Windows branch integrates the port onto upstream `e7456d8c67a8862b87628f758960d646ea70713d`, preserving its section and measurement tools and provisioning retry and error handling. Commands below refer to the repository root unless a working directory is named.

## Checks before upstream integration

| Check | Observed result | Host |
| --- | --- | --- |
| Desktop test suite | 57 passed | Linux, Node 24 |
| Final focused connection/platform/download tests | 10 passed | Linux, Node 24 |
| Workbench test suite | 131 passed across 18 files | Linux, Vitest |
| Desktop and workbench type checking | Passed | Linux |
| UI package, workbench and desktop production builds | Passed | Linux, Vite |
| Staging/checksum/archive tests | 4 passed | Linux, Node |
| Locked engine platform, CAD and serving checks | 39 passed | Linux, Python 3.13.5 |
| Locked engine slicing, sync, guide and shutdown-flush checks | 102 passed | Linux, Python 3.13.5 |
| Windows core and phone source subset | MSVC target check, including test code, passed against real pinned dependencies | Linux cross compiler |
| Same core and phone subset's unit tests | 36 passed | Linux, Rust |
| Bounded shutdown HTTP client | 4 standalone Rust tests passed before inclusion in the larger subset | Linux, Rust |
| Windows engine wheel and uv sidecar staging | Passed; workbench and platform module verified inside the wheel | Linux cross staging |
| Desktop visual checks | Passed using the real production bundle with official Tauri mocks | Chromium 158 |
| Source whitespace checks | `git diff --check` passed | Linux |

The 39 engine checks include a real spawned CAD worker, GLB and PNG generation, STEP export, a home directory containing spaces and Unicode, unsafe/colliding path rejection, token persistence, server ownership, health metadata, and MCP bearer authentication. The 102-case batch includes the final sync snapshot endpoint, its bearer and origin checks, and confirmation that shutdown does not merge other machines' snapshots.

The Windows uv sidecar came from the official 0.12.1 release. Its archive SHA-256 is `8fcb0cb46e1229065e344758980924e569bef5882ef45f46fada8fb24e06b74a`; the extracted `uv.exe` SHA-256 is `f537cc65c1791d9d1a022132302b21ecd48cdf0a605a7b345809fbe8af4e807d`. Staging checks the archive and records the binary digest for subsequent cache validation.

## Upstream integration checks

The independent Windows branch applies the port onto `e7456d8c67a8862b87628f758960d646ea70713d` using a three-way patch. The only conflict was in the provisioning environment chain: the result retains upstream's `UV_HTTP_TIMEOUT=120`, `UV_HTTP_RETRIES=5`, failure-message helper and regression tests, together with the port's `PYTHONUTF8=1`. The workbench retains upstream's Measure and Section controls. Phone settings retain the existing iPhone/iPad support and scanning instructions while using computer and system-tray wording. The Windows workflow now accepts relevant pushes on feature branches as well as pull requests.

After a clean dependency install, the integrated branch passed 57 desktop tests, 140 workbench tests across 18 files, and four staging/checksum/archive tests on Linux with Node 24.22.3. UI, workbench and desktop type checks and production builds all passed. The workbench suite includes the upstream measurement and section tests. Both application builds emitted the existing large-chunk warning. Source whitespace checks passed, and the 16 upstream-only changed files were preserved byte-for-byte. No Android source or workflow is included in this branch.

These integration checks did not repeat the Rust cross-target, Python engine, or browser visual runs recorded elsewhere in this document. They do not establish native Windows runtime or installer success.

## Native build and execution status

The original Linux cross-target application and test-code check against `x86_64-pc-windows-msvc` used Rust 1.100.1, LLVM 19 and the official Microsoft CRT/SDK obtained with xwin. Both attempts were terminated with signal 9 while compiling the upstream `windows 0.62.2` bindings, before application code was reached. The second attempt used one Cargo job, one CPU, no incremental compilation and no debug information; the supervisor sampled a peak compiler resident set of 812,532 KiB before termination. No particular per-process limit is established by that sample. The full native Cargo test build later completed in the third Windows CI run described below. No Windows installer has been produced.

A separate, smaller harness successfully typechecked the actual process, credential, image, shutdown, environment and phone book/channel/operation modules, the original process integration tests, and exact production extracts for attachment reads, Windows power requests, agent lookup, naming, downloads and slicer exports. It used real pinned dependencies, including an actual AWS-LC Windows build, and supplied no Tauri stand-ins. The expanded Windows check completed in 119 seconds, with a sampled peak child resident set of 408,000 KiB. Its source scope and hashes are recorded in the accompanying verification bundle. This validates the included Windows API calls and test code; it does not establish that the full Tauri application compiles or execute that code on Windows.

The same subset's 36 unit tests passed on Linux. They exercise image conversion, final-sync HTTP handling and deadlines, environment helpers, naming command construction, phone identity persistence, Noise transport rejection/reassembly, operation allowlists, slicer resolution, export-path bounds, and download collision handling. Windows-only runtime tests were typechecked but not executed. A launch-path check found and fixed automatic naming passing the native Windows Codex executable to Node; its regression test preserves the read-only permission argument.

The first native Windows CI run, [47602851518](https://github.com/mh0pe/nurb/actions/runs/47602851518), completed four staging tests, UI/workbench production builds, and UI/workbench/desktop type checks. The desktop suite reported 56 passes and one failure: a POSIX-specific Codex command test relied on the host's default platform and received the correct PowerShell command on Windows. Its follow-up fix explicitly selects macOS for that assertion while retaining the separate Windows command and quoting tests. Python, Rust, Credential Manager, installer, and artifact steps were skipped after the failure. A successful full native workflow and Windows smoke pass remain outstanding.

After this fixture correction, the seven connection tests passed twice on Linux with Node 24: once with `navigator.platform` set to `MacIntel`, and once set to `Win32`. The remaining default-platform assertions check platform-independent addresses, bearer tokens, and Cursor links. These focused runs cover command generation without executing PowerShell and do not replace the native workflow rerun.

The second native run, [47603122103](https://github.com/mh0pe/nurb/actions/runs/47603122103), passed the staging/UI step and installed the locked Windows Python environment. Its engine batch reported 38 passes and one failure in 93.78 seconds. The unchanged token/port restart test timed out in its helper after the restarted child logged a serving address. Rust, Credential Manager, installer, and artifact steps were skipped.

Source inspection identified a Windows virtual-environment launcher PID mismatch as the likely cause: the helper compared `Popen.pid` with the interpreter PID published in `serve.json`. [CPython's Windows multiprocessing implementation](https://github.com/python/cpython/blob/v3.13.0/Lib/multiprocessing/popen_spawn_win32.py) starts the base interpreter directly and sets `__PYVENV_LAUNCHER__` to retain the virtual environment. The helper now follows that pattern only for the current interpreter inside a Windows virtual environment. It retains the exact published-PID guard, 60-second deadline, and kill/wait cleanup, and also verifies the health response's PID before declaring readiness. The restart assertions remain unchanged. This source-based diagnosis awaits confirmation by the next native run.

Python syntax and five focused command/environment checks passed for this helper change: Windows virtual-environment module and custom-script launches, a different Windows command, a base Windows interpreter, and a POSIX virtual environment. The checks preserved all command arguments, inherited environment entries, the isolated home, and shared command-list immutability. They intercepted process creation and did not execute a server or native Windows process. The workflow also retains its Rust cache after failure; its validation gates are unchanged.

The production supervisor does not compare the managed launcher's PID with the engine PID: it checks the published port and matches the health PID to `ServeInfo.pid`. Shutdown flushes the owned engine through its published connection, then stops the managed helper whose Job owns descendants. Existing Windows process tests cover helper termination, grandchild cleanup, parent death, and a missing owner; those tests still await native execution. No production code changed for this helper correction.

The third native run, [47603926294](https://github.com/mh0pe/nurb/actions/runs/47603926294), passed all 39 engine checks in 59.36 seconds, including the unchanged token/port restart assertions. Engine wheel and verified uv sidecar staging passed. The full native Rust test build completed in 6 minutes 9 seconds and ran 165 library tests: 161 passed, three failed, and the opt-in credential test was ignored. Process integration tests, the explicit credential test, and installer packaging did not run after the library test failure.

One failure was a scan attachment test that required the POSIX string suffix `/scan.stl`; it now checks the native path component `scan.stl` while retaining the actual file-byte comparison. The other two failures were provisioning probe assertions that discarded their returned errors. The Cargo log placed the unit-test executable under `debug/build/nurb/<hash>/out/`, while the test-only managed-helper locator recognized only a `deps/` parent and otherwise returned the libtest executable. The locator now recognizes both Cargo layouts and selects the real application binary from the profile directory. The probe assertions also retain their exact behavior checks while reporting the returned error on failure. These focused corrections await the next native run; production process lookup and permissions are unchanged.

Native Credential Manager, Job Object lifecycle, installer/first-run provisioning, WebView2, tray behavior, real agent sign-in/cancellation, and encrypted phone pairing require the native workflow and a Windows smoke pass. The opt-in credential test uses a UUID target and deletes only its own test entry.

## Interrupted checks

The full engine suite was attempted once and terminated with signal 9, exit 137, after 34 passing test markers. A 147-case folder/share regression batch was also terminated, after 43 completed passes. Neither log reports an assertion failure, but neither is a completed passing run. Smaller batches then exercised the changed engine paths and completed as recorded above. The full engine suite remains an unmet verification gate.

An initial desktop production build and default Rustup installation were also terminated by the host. The desktop build passed after bounding Node/worker concurrency, and Rustup completed with one I/O thread and a bounded unpack buffer. The Windows SDK completed preparation with one worker after an earlier extraction was terminated. These environment workarounds are not application changes.

The repository's full `cargo fmt --all --check` reports extensive pre-existing formatting differences. Only new Rust modules were formatted and checked, avoiding an unrelated repository-wide reformat. Existing modules were parsed by rustfmt and checked for whitespace errors.

## Desktop visual pass

The actual bundled React and CSS rendered with `navigator.platform = "Win32"`, official `@tauri-apps/api/mocks`, and fixture engine responses. Setup, General, Connect, Phones, About, and library shortcut labels were inspected at 1440 × 900 and 1200 × 640. General was inspected in light and dark themes. The final pass recorded no page errors, console errors, failed resource requests, or document overflow. A remaining macOS-only Settings header spacer found during the pass was removed and the corrected bundle was captured again.

The final JavaScript entry SHA-256 is `6d4a1a7991bfa6a683cac8d0a73cad96eee5d9cbc7a1b5a1fb2218fb573423a9`. This is browser rendering evidence, not native Windows WebView2 execution. Agent and phone rows in those screenshots are fixture data. The tested setup error fits the minimum window size; longer error text was not visually exercised.

## Independent review

One independent Windows review was completed. Its confirmed findings were fixed: Windows slicer handoff now resolves a stable name through a native allowlisted command; quitting an owned engine requests a bounded final sync; Windows gets a View submenu and navigation shortcuts; attachment labels strip both Windows and Unix directory separators. Cargo.lock includes the added Windows plugins and image codecs. Subsequent checks targeted those fixes.

## Reproduction

```sh
npm ci
npm run build --workspace packages/ui
npm run typecheck --workspace packages/workbench
npm test --workspace packages/workbench
npm run build --workspace packages/workbench
npm run typecheck --workspace desktop
npm test --workspace desktop
npm run test:build --workspace desktop
npm run build --workspace desktop
uv sync --project engine --locked --dev --python 3.13
```

Run the platform and CAD checks from `engine/`:

```sh
uv run --no-sync pytest -q tests/test_platform_support.py tests/test_desktop_portability.py
uv run --no-sync pytest -q tests/test_slicing.py tests/test_sync.py tests/test_guide.py
```

The complete native Windows sequence, including Rust tests and NSIS packaging, is in `.github/workflows/windows.yml`. Keep development data under a scratch `NURB_HOME` and `NURB_DESKTOP_DATA`; never point test runs at a person's existing library. See [the Windows build guide](../WINDOWS.md) for native prerequisites and commands.
