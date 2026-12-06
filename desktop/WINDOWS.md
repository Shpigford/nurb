# Windows desktop

The Windows source preview targets 64-bit Windows 10 and Windows 11 using Tauri's MSVC target and WebView2. It adds Windows integration for the existing desktop workbench, local CAD engine, agents, and encrypted phone host for the iPhone and iPad companion. The native CI workflow is included, but full application compilation and Windows runtime validation remain pending. The current build host terminated the upstream Windows bindings compiler before it reached the application. No Windows installer or release has been produced. See [the verification record](verification/windows.md) for checks actually completed and remaining gates.

## Build on Windows

Install [Tauri's Windows prerequisites](https://v2.tauri.app/start/prerequisites/#windows): Visual Studio Build Tools with **Desktop development with C++** and the Windows SDK, Microsoft Edge WebView2, and Rust with the MSVC toolchain. Also install Node 24 and [uv](https://docs.astral.sh/uv/getting-started/installation/). `uv` installs the project's Python 3.13 runtime from the existing lockfile. Use a PowerShell terminal in the repository root.

```powershell
npm ci
npm run build --workspace packages/ui
npm run build --workspace packages/workbench
uv sync --project engine --locked --dev --python 3.13
npm run tauri --workspace desktop -- build --target x86_64-pc-windows-msvc --config src-tauri/tauri.windows.conf.json --bundles nsis
```

The installer is written to `desktop/src-tauri/target/x86_64-pc-windows-msvc/release/bundle/nsis/`. It installs for the current user and offers the WebView2 bootstrapper when needed. The build does not require a POSIX shell. The staging script builds the engine wheel, exports the locked Python dependencies, copies the adapter metadata, and downloads a checksum-verified Windows uv sidecar.

The installer is not code-signed by this workflow. Publishing and code signing require the release owner's credentials. Windows automatic updates are disabled because the existing upstream update feed contains macOS releases. Install a newer Windows build manually to update; the installer preserves app data.

For development, first build the workbench and install the locked Python environment as above. Use a scratch app data directory so tests and experiments do not touch your own library:

```powershell
$env:NURB_DESKTOP_DATA = Join-Path $env:TEMP 'nurb-desktop-dev'
npm run tauri --workspace desktop -- dev --config src-tauri/tauri.windows.conf.json
```

Debug builds run the engine from the checkout and use the installed development tools. To exercise first-run provisioning in a debug bundle, set `NURB_DESKTOP_PROVISIONED=1` and keep the same scratch `NURB_DESKTOP_DATA` directory.

## Windows integration

The Windows runtime uses `python.exe` in the venv's `Scripts` directory, a checksum-pinned Windows Node distribution, JavaScript entry points for npm and hosted adapters, and native executables for installed CLIs. Managed engine and agent processes run in a Windows Job Object so cancelling the owning process or exiting the app can stop their descendants. The app keeps the computer awake while making a part; idle pairing does not keep it awake.

Windows Credential Manager stores the phone host identity and Gemini API key under the signed-in account. These entries stay outside the library and sync folder. Other processes running as the same Windows user can access this credential store; it is not an application-specific security boundary.

Slicer discovery checks Program Files and per-user Programs installations of Bambu Studio, OrcaSlicer and PrusaSlicer. The GUI executable is used for opening exports. An installed console companion is used for command-line slicing when available. Custom portable installations can still require manual configuration.

The desktop uses native window controls and Ctrl keyboard shortcuts. Settings > Connect generates PowerShell commands on Windows. Shared `nurb://` links register with Windows and forward to the existing app instance. Settings > Phones pairs an iPhone or iPad with this computer.

## Model and agent permissions

macOS keeps its existing Seatbelt restrictions. On Windows, a CAD worker is a separate process but has the signed-in account's access to files, programs and the network. A Job Object manages process lifetime; it does not restrict those permissions. The setup screen and Settings > General state this explicitly, and `/health` reports the actual build isolation. Build models from sources you trust.

AI providers retain their own default permission checks on Windows. The port does not turn on a blanket permission bypass to replace Seatbelt. Any explicit permission request remains visible in the chat UI. Agent availability still depends on the vendor's CLI supporting native Windows and being installed and signed in.

PNG, JPEG, GIF, WebP, BMP and TIFF reference images use native Rust decoding on Windows. HEIC and AVIF inputs display a message asking for a PNG or JPEG copy.

## Tests and CI

The `windows` GitHub Actions workflow builds on `windows-2022` for `x86_64-pc-windows-msvc`. It runs the UI and staging checks, installs the locked Python environment, exercises real CAD build/export and engine serving, runs Rust tests including process lifecycle integration tests, and builds an NSIS installer. The resulting artifact is named `nurb-windows-x64`. A workflow definition is not evidence of a successful workflow run; the verification record lists execution results separately.

The Credential Manager test is deliberately opt-in. It writes a random test target and deletes it without opening existing app credentials:

```powershell
cd desktop/src-tauri
cargo test --locked --target x86_64-pc-windows-msvc
cargo test --locked --target x86_64-pc-windows-msvc credentials::tests::windows_credentials_round_trip_and_delete -- --ignored --exact
```

Before publishing, exercise the installer, first-run provisioning, tray reopen/quit, a generated part and export, agent sign-in and cancellation, a shared link, and an encrypted phone pairing on a native Windows machine. Run those checks in a scratch app data directory and record the exact build commit.
