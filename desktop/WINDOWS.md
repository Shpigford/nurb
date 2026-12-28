# Windows desktop

nurb for Windows is a beta for 64-bit Windows 10 and Windows 11, built with Tauri's MSVC target and WebView2. It adds Windows integration for the existing desktop workbench, local CAD engine, agents, and encrypted phone host for the iPhone and iPad companion. Each release ships a signed installer, `nurb-windows-x64-setup.exe`, beside the Mac DMGs, and installed copies update themselves from the same feed. See [the verification record](verification/windows.md) for the checks completed on a native machine.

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

A local build is unsigned and uses uv for setup. On main, the `windows` workflow assembles standalone Python 3.13, the locked binary wheels and the nurb wheel. Existing valid signatures stay in place. The rest get the signed copy an earlier release shipped, or are signed by Azure Artifact Signing (see below). Packaging checks signatures again and embeds the archive SHA-256 in the desktop executable before signing the app and installer. The release script publishes `nurb-windows-x64-runtime.zip` with the installer under the same version tag. Only the installer goes into the update feed.

### The same signed files from release to release

Signing a file changes its hash, and antivirus programs know files by their hash. So a third-party file that has not changed since the last release ships as the same signed copy, byte for byte, and only new or changed files are signed.

`desktop/scripts/windows-signed-runtime.json` pins the release the copies come from: its version, the SHA-256 of its runtime archive, and the identity in our signing certificate. The build downloads that archive and stops if the hash is wrong. It then compares each unsigned file from the publisher with the signed copy, leaving out only what signing adds. Names and versions play no part. A copy is used when the program is the same and the signature is valid, timestamped and ours. Anything else is signed as new. The "Assemble the portable CAD runtime" step prints how many files were kept, which ones need signing, and the hash of `python.exe`.

A Python or library update needs no change here: the files it touches no longer match, so they are signed. They would be signed again in every later build, though, so after a release whose build had files to sign, move the pin to that release. The files it kept are in its archive too.

```sh
node desktop/scripts/signed-runtime.mjs pin X.Y.Z
```

Commit the changed JSON file. Pin only a published release, never a build from main. The `signer` value changes only if the Azure signing identity does.

First launch, an upgrade from the old environment, or a changed archive downloads the runtime. Setup checks the archive before clearing the previous environment and records success only after importing the CAD engine. Each new signed archive requires a fresh download. The app keeps its existing Python path, with the standard library and packages beside the interpreter. A Windows Application Control policy may still require administrator approval.

When a file of the engine is missing or blocked, the window says so and offers Try again. The engine starts again by itself twice, after 10 and 40 seconds, and then only when the person asks. If the files of a download unpacked in the last seven days are gone, setup says so before it downloads them again. Each run of the app sends at most one report of a missing or blocked file, and one of any other setup failure.

For development, first build the workbench and install the locked Python environment as above. Use a scratch app data directory so tests and experiments do not touch your own library:

```powershell
$env:NURB_DESKTOP_DATA = Join-Path $env:TEMP 'nurb-desktop-dev'
npm run tauri --workspace desktop -- dev --config src-tauri/tauri.windows.conf.json
```

Debug builds run the engine from the checkout and use the installed development tools. To exercise first-run provisioning in a debug bundle, set `NURB_DESKTOP_PROVISIONED=1` and keep the same scratch `NURB_DESKTOP_DATA` directory.

## Windows integration

The Windows runtime uses `python.exe` in the runtime's `Scripts` directory, a checksum-pinned Windows Node distribution, JavaScript entry points for npm and hosted adapters, and native executables for installed CLIs. Managed engine and agent processes run in a Windows Job Object so cancelling the owning process or exiting the app can stop their descendants. The app keeps the computer awake while making a part; idle pairing does not keep it awake.

Windows Credential Manager stores the phone host identity and your own model's API key under the signed-in account. These entries stay outside the library and sync folder. Other processes running as the same Windows user can access this credential store; it is not an application-specific security boundary.

Slicer discovery checks Program Files and per-user Programs installations of Bambu Studio, OrcaSlicer, Flash Studio and PrusaSlicer. The [Flash Studio 1.7.15 installer](https://github.com/FlashForge/Orca-Flashforge/releases/tag/1.7.15) puts `flash studio.exe` in `Flashforge\Flash Studio Desktop` under Program Files. The GUI executable is used for opening exports. An installed console companion is used for command-line slicing when available. Custom portable installations can still require manual configuration.

The desktop uses native window controls and Ctrl keyboard shortcuts. Settings > Connect another agent generates PowerShell commands on Windows. Shared `nurb://` links register with Windows and forward to the existing app instance. Settings > Devices pairs an iPhone or iPad with this computer.

## Model and agent permissions

On macOS, Seatbelt keeps a part's code to its own project's files and blocks it from the network, from starting programs and from writing outside its build folder. On Windows, a CAD worker is a separate process but has the signed-in account's access to files, programs and the network. A Job Object manages process lifetime; it does not restrict those permissions. The setup screen and Settings > General state this explicitly, and `/health` reports the actual build isolation. Build models from sources you trust.

AI providers retain their own default permission checks on Windows. The port does not turn on a blanket permission bypass to replace Seatbelt. Any explicit permission request remains visible in the chat UI. Agent availability still depends on the vendor's CLI supporting native Windows and being installed and signed in.

PNG, JPEG, GIF, WebP, BMP and TIFF reference images use native Rust decoding on Windows. HEIC and AVIF inputs display a message asking for a PNG or JPEG copy.

## Tests and CI

The `windows` GitHub Actions workflow builds on `windows-2022` for `x86_64-pc-windows-msvc`. It runs the UI and staging checks, installs the locked Python environment, exercises real CAD build/export and engine serving, runs Rust tests including process lifecycle integration tests, and, while main's version isn't released yet or when started by hand, builds an NSIS installer. Our own pull requests run it only with the label `full-round`. Pull requests exercise the installer code with an unsigned runtime in a scratch directory, including a CAD volume check. The resulting artifact is named `nurb-windows-x64`. A workflow definition is not evidence of a successful workflow run; the verification record lists execution results separately.

The Credential Manager test is deliberately opt-in. It writes a random test target and deletes it without opening existing app credentials:

```powershell
cd desktop/src-tauri
cargo test --locked --target x86_64-pc-windows-msvc
cargo test --locked --target x86_64-pc-windows-msvc credentials::tests::windows_credentials_round_trip_and_delete -- --ignored --exact
```

Before publishing, exercise the signed installer and first-run provisioning with Smart App Control enabled on a clean Windows 11 machine. Check the CodeIntegrity Operational log for blocked files. Also check tray reopen/quit, a generated part and export, agent sign-in and cancellation, a shared link, and an encrypted phone pairing on a native Windows machine. Run those checks in a scratch app data directory and record the exact build commit.
