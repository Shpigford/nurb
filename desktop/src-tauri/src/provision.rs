//! Windows releases download a prebuilt signed CAD runtime. Elsewhere, the bundled uv sidecar installs a managed
//! Python, syncs the bundled hash-pinned lock, and installs the bundled nurb
//! wheel into a venv under app data; a downloaded Node LTS plus `npm ci`
//! from the bundled adapter lock gives chat a runtime. Everything
//! streams phase events to the setup screen, and every component is checked
//! and redone independently so an app update or a half-finished install
//! repairs itself instead of wedging. On the uv path a new
//! wheel on an unchanged lock replaces nurb alone and keeps the environment.

use std::collections::VecDeque;
use std::io::{BufRead, BufReader, Write};
use std::path::PathBuf;
use std::process::{Command, Stdio};
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};

use sha2::{Digest, Sha256};
use tauri::ipc::Channel;
use tauri::Manager;

use crate::agents;
use crate::engine_files::{clear, FileFault};
use crate::env::{uv_sidecar, Launcher, Paths, NODE_VERSION};

#[cfg(windows)]
#[path = "windows_runtime.rs"]
mod windows_runtime;

const PYTHON_VERSION: &str = "3.13";
// Generous, because a slow check costs only time while a failed one throws the
// whole chat runtime away and reinstalls it on every launch (issue #278).
// The first exec of a freshly written Codex
// binary can stall for seconds while macOS assesses it (Gatekeeper/XProtect).
// A healthy check returns as soon as the process exits; only a hung one waits.
const HEALTH_TIMEOUT: Duration = Duration::from_secs(30);
/// macOS translates a whole Intel program before its first start on an Apple chip. Codex is 307 MB and
/// took 35 s on a slow one, and every Try again installs it anew, so it is translated from the start again.
const TRANSLATED_TIMEOUT: Duration = Duration::from_secs(300);
const NPM_CI_ARGS: &[&str] = &["ci", "--include=optional", "--no-fund", "--no-audit"];
// Import `nurb` before `build123d` so its Windows font guard runs before
// build123d 0.11.1 scans the system font folders at import time.
// `nurb.vocabulary` is what brings the kernel: `nurb.serve` starts without it.
const WARMUP_IMPORT: &str = "import nurb.vocabulary, build123d, nurb.serve";
static PROBE_ID: AtomicU64 = AtomicU64::new(0);

/// Published SHASUMS256 entries for the pinned Node archives.
fn node_release(os: &str, arch: &str) -> Result<(&'static str, &'static str), String> {
    match (os, arch) {
        ("macos", "aarch64") => Ok(("darwin-arm64.tar.xz", "3f1cf157479c1480352083105e13faf9d008ede98e7e157746b6df940d197b94")),
        ("macos", "x86_64") => Ok(("darwin-x64.tar.xz", "d35e95230f46f6f0751df497c56622c6735e05d5e1fb1630996a005b9d328fe4")),
        ("linux", "aarch64") => Ok(("linux-arm64.tar.xz", "01443c1e1a29e531ccad5a46fefa6df490d2189c49f7955904aecdbb0fe86fdc")),
        ("linux", "x86_64") => Ok(("linux-x64.tar.xz", "14b342e71204f811bde6153be8e04b62aef63c236fef92b55f9c83154b409647")),
        ("windows", "x86_64") => Ok(("win-x64.zip", "57f71ab3652e797d84acddc79c81cc9ff1c6ddb2a1974cdb83f00fee9bff4c73")),
        ("windows", "aarch64") => Ok(("win-arm64.zip", "8502f4a50b458d4cc38ed8f2001556c2cd239d464920f74017926ccb1e1c157f")),
        _ => Err(format!("unsupported chat runtime: {os} {arch}")),
    }
}

fn system_tool(name: &str) -> PathBuf {
    if cfg!(windows) {
        // App launches inherit SystemRoot from Windows, even when PATH has
        // been changed by a terminal or another development tool.
        PathBuf::from(std::env::var_os("SystemRoot").unwrap_or_else(|| "C:\\Windows".into()))
            .join("System32").join(format!("{name}.exe"))
    } else if cfg!(target_os = "linux") {
        // Not every distribution keeps these in /usr/bin, so PATH finds them.
        PathBuf::from(name)
    } else {
        PathBuf::from("/usr/bin").join(name)
    }
}

#[derive(Clone, serde::Serialize)]
#[serde(rename_all = "camelCase", tag = "kind")]
pub enum ProvisionEvent {
    /// A phase began; the frontend owns the copy per stage id.
    Stage { stage: &'static str },
    /// One line of tool output, for the setup screen's ticker.
    Detail { line: String },
}

/// What a finished install looked like. Compared per component: a changed lock
/// rebuilds the Python side, a changed wheel alone replaces nurb in it, a new
/// Node or adapter lock redoes the chat side, and neither touches the other.
#[derive(serde::Serialize, serde::Deserialize, Default, Clone)]
struct Stamp {
    lock: String,
    wheel: String,
    node: String,
    adapters: Vec<String>,
    adapter_lock: String,
    /// The Windows runtime last unpacked, and when in seconds. It outlives `clear_env`,
    /// so files that vanish during or soon after setup are noticed.
    #[serde(default)]
    unpacked: String,
    #[serde(default)]
    unpacked_at: u64,
}

pub struct Provisioner {
    /// Single flight: React StrictMode double-invokes the setup effect, and
    /// the second call must wait out the first, then see a healthy install.
    run: Mutex<()>,
    pgid: Mutex<Option<i32>>,
    shutting_down: AtomicBool,
}

impl Provisioner {
    pub fn new() -> Self {
        Self {
            run: Mutex::new(()),
            pgid: Mutex::new(None),
            shutting_down: AtomicBool::new(false),
        }
    }

    pub fn shutdown(&self) {
        self.shutting_down.store(true, Ordering::SeqCst);
        if let Some(pgid) = *self.pgid.lock().unwrap() {
            crate::process::signal_tree(pgid, crate::process::TERM);
        }
    }
}

struct Resources {
    wheel: PathBuf,
    wheel_hash: String,
    lock: PathBuf,
    lock_hash: String,
    adapter_package: PathBuf,
    adapter_lock: PathBuf,
    adapter_lock_hash: String,
}

fn file_hash(path: &std::path::Path, what: &str) -> Result<String, String> {
    let bytes = std::fs::read(path)
        .map_err(|e| format!("bundled {what} missing at {}: {e}", path.display()))?;
    Ok(format!("{:x}", Sha256::digest(&bytes)))
}

fn resources(app: &tauri::AppHandle) -> Result<Resources, String> {
    let dir = app
        .path()
        .resource_dir()
        .map_err(|e| format!("no resource dir: {e}"))?
        .join("resources");
    let lock = dir.join("requirements.lock");
    let lock_hash = file_hash(&lock, "lock")?;
    #[cfg(windows)]
    let lock_hash = windows_runtime::SHA.unwrap_or(&lock_hash).to_owned();
    let adapter_package = dir.join("adapter-package.json");
    let adapter_lock = dir.join("adapter-package-lock.json");
    let adapter_lock_hash = file_hash(&adapter_lock, "adapter lock")?;
    let wheel = pick_wheel(
        std::fs::read_dir(&dir)
            .map_err(|e| format!("cannot read {}: {e}", dir.display()))?
            .filter_map(|entry| entry.ok())
            .map(|entry| entry.path()),
        &app.package_info().version.to_string(),
    )
    .ok_or_else(|| format!("no nurb wheel bundled in {}", dir.display()))?;
    let wheel_hash = file_hash(&wheel, "wheel")?;
    Ok(Resources {
        wheel,
        wheel_hash,
        lock,
        lock_hash,
        adapter_package,
        adapter_lock,
        adapter_lock_hash,
    })
}

fn read_stamp(paths: &Paths) -> Stamp {
    std::fs::read(paths.stamp())
        .ok()
        .and_then(|bytes| serde_json::from_slice(&bytes).ok())
        .unwrap_or_default()
}

fn write_stamp(paths: &Paths, stamp: &Stamp) -> Result<(), String> {
    let json = serde_json::to_vec_pretty(stamp).map_err(|e| e.to_string())?;
    std::fs::write(paths.stamp(), json).map_err(|e| format!("could not record install: {e}"))
}

/// Whether a program is only for the other kind of Mac. After the Intel nurb on an Apple chip has
/// brought the right one, the Python and Node it installed still run, translated, until macOS stops
/// doing that. The file says it in its first bytes, so nothing has to run to find out.
fn for_other_mac(program: &std::path::Path) -> bool {
    use std::io::Read;

    let mut head = [0u8; 8];
    cfg!(target_os = "macos")
        && std::fs::File::open(program).and_then(|mut file| file.read_exact(&mut head)).is_ok()
        && other_chip(head, std::env::consts::ARCH)
}

/// Mach-O for one chip begins with this magic number and then the chip.
fn other_chip(head: [u8; 8], ours: &str) -> bool {
    let chip = match head {
        [0xcf, 0xfa, 0xed, 0xfe, 0x07, 0, 0, 1] => "x86_64",
        [0xcf, 0xfa, 0xed, 0xfe, 0x0c, 0, 0, 1] => "aarch64",
        _ => return false,
    };
    chip != ours
}

fn venv_runs(paths: &Paths, code: &str) -> bool {
    if for_other_mac(&paths.venv_python()) {
        return false;
    }
    paths.python_command()
        .args(["-c", code])
        .env("PYTHONUTF8", "1")
        .stdin(Stdio::null())
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .status()
        .map(|status| status.success())
        .unwrap_or(false)
}

fn stamp_matches(res: &Resources, stamp: &Stamp) -> bool {
    stamp.lock == res.lock_hash && stamp.wheel == res.wheel_hash
}

/// The launch check: a venv that matches the bundled wheel and lock, and whose
/// interpreter can find nurb. A stamp alone lies after an interrupted repair,
/// and the wheel installs last, so finding it means the install finished. It
/// stops short of importing nurb, which loads OCCT and takes seconds warm and
/// far longer after a reboot (issue #338). `parts_import` catches the rest.
/// A spec with no origin is a folder of leftovers that Python reads as a
/// namespace package, which finds `nurb` but never `nurb.serve` (NURB-DESKTOP-5).
fn parts_ok(paths: &Paths, res: &Resources, stamp: &Stamp) -> bool {
    stamp_matches(res, stamp)
        && venv_runs(
            paths,
            "import importlib.util, sys; s = importlib.util.find_spec('nurb'); sys.exit(s is None or s.origin is None)",
        )
}

/// The slow proof, for when the engine has already failed or setup is deciding
/// what to redo: damage inside the venv only shows up as a failed import.
fn parts_import(paths: &Paths, res: &Resources, stamp: &Stamp) -> bool {
    stamp_matches(res, stamp) && venv_runs(paths, "import nurb.vocabulary, nurb.serve")
}

/// Whether the environment holds what this app wants apart from nurb itself.
/// The stamp's lock is cleared before a rebuild starts, so a match means that
/// lock finished syncing. The Python check is there because the lock is
/// universal: moving to a new Python would not change it.
fn env_reusable(paths: &Paths, res: &Resources, stamp: &Stamp) -> bool {
    stamp.lock == res.lock_hash
        && venv_runs(
            paths,
            &format!("import sys; sys.exit('%d.%d' % sys.version_info[:2] != '{PYTHON_VERSION}')"),
        )
}

fn chat_ok(paths: &Paths, res: &Resources, stamp: &Stamp) -> bool {
    if stamp.node != NODE_VERSION
        || stamp.adapters != adapter_pins()
        || stamp.adapter_lock != res.adapter_lock_hash
    {
        return false;
    }

    chat_runtime_ok(paths)
}

fn chat_runtime_ok(paths: &Paths) -> bool {
    chat_runtime_check(paths).is_ok()
}

/// Says which component failed and why, so a broken install surfaces as an
/// actionable message on the setup screen instead of a dead end (issue #157).
fn chat_runtime_check(paths: &Paths) -> Result<(), String> {
    if for_other_mac(&paths.node_bin()) {
        return Err("the chat runtime is for another kind of Mac".into());
    }
    let mut node = crate::process::command(paths.node_bin());
    node.arg("--version");
    probe_version(node, paths.data(), NODE_VERSION, HEALTH_TIMEOUT)
        .map_err(|why| format!("the chat runtime check failed: {why}"))?;

    // Side by side, because the library waits for all of them at each start.
    std::thread::scope(|scope| {
        // Only the adapter-hosted agents; Cursor and Grok are not provisioned.
        let adapters: Vec<_> = agents::ALL
            .iter()
            .filter_map(|kind| Some((*kind, kind.adapter()?)))
            .map(|(kind, adapter_pin)| {
                scope.spawn(move || {
                    let script = paths.adapter_script(kind);
                    if !script.is_file() {
                        return Err(format!("the {} adapter is missing", kind.label()));
                    }
                    let mut adapter = crate::process::command(paths.node_bin());
                    adapter.arg(script).arg("--version");
                    let version = adapter_pin.rsplit_once('@').unwrap().1;
                    probe_version(adapter, paths.data(), version, HEALTH_TIMEOUT)
                        .map_err(|why| format!("the {} adapter check failed: {why}", kind.label()))
                })
            })
            .collect();
        let codex = scope.spawn(|| codex_runs(paths));
        for check in adapters {
            check.join().unwrap()?;
        }
        codex.join().unwrap()
    })
}

/// Adapter --version never loads the native CLI supplied as an optional npm
/// package. Exercise that platform-specific binary so a skipped package
/// cannot be stamped healthy and surface later as a misleading auth error.
fn codex_runs(paths: &Paths) -> Result<(), String> {
    let mut codex = if cfg!(windows) {
        crate::process::command(paths.codex_cli())
    } else {
        let mut command = crate::process::command(paths.node_bin());
        command.arg(paths.codex_cli());
        command
    };
    codex.arg("--version");
    let patience = if crate::translated() { TRANSLATED_TIMEOUT } else { HEALTH_TIMEOUT };
    probe_output(codex, paths.data(), patience)
        .map_err(|why| format!("the Codex CLI check failed: {why}"))?;
    Ok(())
}

/// Run a tiny version command without trusting that a corrupt executable will
/// return. Output goes to a file, not a pipe that a noisy or forked process can
/// hold open forever; the last token is the version emitted by both adapters.
fn probe_version(
    command: Command,
    output_dir: &std::path::Path,
    expected: &str,
    timeout: Duration,
) -> Result<(), String> {
    let text = probe_output(command, output_dir, timeout)?;
    match text.split_whitespace().last() {
        Some(version) if version == expected => Ok(()),
        Some(version) => Err(format!("it reported {version} instead of {expected}")),
        None => Err("it reported nothing".into()),
    }
}

fn probe_output(
    mut command: Command,
    output_dir: &std::path::Path,
    timeout: Duration,
) -> Result<String, String> {
    let base = output_dir.join(format!(
        ".health-{}-{}",
        std::process::id(),
        PROBE_ID.fetch_add(1, Ordering::Relaxed)
    ));
    let output_path = base.with_extension("out");
    // stderr goes to its own file: it is only quoted in failure messages, so
    // a stray warning can never corrupt the version parsed from stdout.
    let errors_path = base.with_extension("err");
    let open = |path: &std::path::Path| {
        std::fs::OpenOptions::new()
            .write(true)
            .create_new(true)
            .open(path)
            .map_err(|e| format!("could not capture its output: {e}"))
    };
    let output = open(&output_path)?;
    let errors = match open(&errors_path) {
        Ok(errors) => errors,
        Err(e) => {
            let _ = std::fs::remove_file(&output_path);
            return Err(e);
        }
    };
    command
        .stdin(Stdio::null())
        .stdout(Stdio::from(output))
        .stderr(Stdio::from(errors))
        ;
    let mut child = match command.spawn() {
        Ok(child) => child,
        Err(e) => {
            let _ = std::fs::remove_file(&output_path);
            let _ = std::fs::remove_file(&errors_path);
            return Err(format!("it did not start: {e}"));
        }
    };
    let pgid = child.id() as i32;
    let deadline = Instant::now() + timeout;
    // Ok(()) ran clean, Err(Some(status)) exited badly, Err(None) timed out.
    let result: Result<(), Option<std::process::ExitStatus>> = loop {
        match child.try_wait() {
            Ok(Some(status)) if status.success() => break Ok(()),
            Ok(Some(status)) => break Err(Some(status)),
            Ok(None) if Instant::now() < deadline => {
                std::thread::sleep(Duration::from_millis(5));
            }
            Ok(None) | Err(_) => {
                crate::process::signal_tree(pgid, crate::process::KILL);
                let _ = child.wait();
                break Err(None);
            }
        }
    };
    let text = std::fs::read_to_string(&output_path).unwrap_or_default();
    let errors = std::fs::read_to_string(&errors_path).unwrap_or_default();
    let _ = std::fs::remove_file(output_path);
    let _ = std::fs::remove_file(errors_path);
    match result {
        Ok(()) => Ok(text),
        Err(None) => Err(format!("it did not finish within {}s", timeout.as_secs())),
        Err(Some(status)) => {
            // The last few lines, because loader errors like dyld's spread the
            // useful part (library, referenced from, reason) across lines.
            // stderr first: that is where CLIs put the failure.
            let tail = |stream: &str| {
                let mut lines: Vec<&str> = stream
                    .lines()
                    .map(str::trim)
                    .filter(|line| !line.is_empty())
                    .rev()
                    .take(3)
                    .collect();
                lines.reverse();
                lines.join(" / ")
            };
            let said = Some(tail(&errors))
                .filter(|t| !t.is_empty())
                .or_else(|| Some(tail(&text)).filter(|t| !t.is_empty()))
                .map(|t| format!(" saying {t:?}"))
                .unwrap_or_default();
            match status.code() {
                Some(code) => Err(format!("it exited with status {code}{said}")),
                None => Err(format!("it was killed{said}")),
            }
        }
    }
}

fn adapter_pins() -> Vec<String> {
    agents::ALL
        .iter()
        .filter_map(|kind| kind.adapter().map(String::from))
        .collect()
}

/// The wheel filename is the one place the bundled nurb version is written
/// down (`nurb-0.10.0-py3-none-any.whl`); the stamp only stores hashes.
fn wheel_version(name: &str) -> Option<&str> {
    name.strip_prefix("nurb-")?
        .strip_suffix(".whl")?
        .split('-')
        .next()
}

/// The bundled wheel to install, when the resources folder holds more than one.
///
/// The NSIS installer lays its files down over an existing install rather than
/// clearing it, and the wheel is named after its version, so an updated app can
/// ship `nurb-1.14.1-...whl` beside the `nurb-1.13.0-...whl` an earlier release
/// left behind. Taking whichever entry comes back first then provisions the older
/// engine, and because `read_dir` hands back NTFS's alphabetical order on Windows
/// the older name wins every time: the app reports its own new version while the
/// serve answers with the version the stale wheel carried.
///
/// Going back to an older nurb leaves a newer wheel behind in the same way, and the
/// older app then asked for the newer one's CAD engine (NURB-DESKTOP-25).
///
/// So the app takes the wheel of its own version, and without one the newest.
/// Comparing the numbers rather than the filenames matters: `1.10.0` sorts below
/// `1.9.0` as text.
fn pick_wheel(paths: impl IntoIterator<Item = PathBuf>, app_version: &str) -> Option<PathBuf> {
    paths
        .into_iter()
        .filter_map(|path| {
            let version = wheel_version(path.file_name()?.to_str()?)?;
            let numbers: Vec<u64> = version.split('.').filter_map(|part| part.parse().ok()).collect();
            (numbers.len() == version.split('.').count()).then(|| (version == app_version, numbers, path.clone()))
        })
        .max_by(|(left_own, left, _), (right_own, right, _)| {
            if left_own != right_own {
                return left_own.cmp(right_own);
            }
            let len = left.len().max(right.len());
            for i in 0..len {
                let a = left.get(i).copied().unwrap_or(0);
                let b = right.get(i).copied().unwrap_or(0);
                if a != b {
                    return a.cmp(&b);
                }
            }
            std::cmp::Ordering::Equal
        })
        .map(|(_, _, path)| path)
}

/// The OCCT version behind the pinned kernel bindings: nanocct's version starts with
/// the OCCT release it binds, so `nanocct==8.0.2.2` in the lock means OCCT 8.0.2,
/// which the notices screen turns into a pointer at the exact sources.
fn occt_version(lock: &str) -> Option<String> {
    let pin = lock
        .lines()
        .find_map(|line| line.trim().strip_prefix("nanocct=="))?;
    let version = pin.split_whitespace().next()?;
    let parts: Vec<&str> = version.split('.').take(3).collect();
    (parts.len() == 3).then(|| parts.join("."))
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AboutInfo {
    pub app_version: String,
    pub nurb_version: String,
    pub occt_version: Option<String>,
    pub os_version: String,
    pub arch: String,
}

#[tauri::command]
pub fn about_info(app: tauri::AppHandle) -> Result<AboutInfo, String> {
    let app_version = app.package_info().version.to_string();
    let dir = app
        .path()
        .resource_dir()
        .map_err(|e| format!("no resource dir: {e}"))?
        .join("resources");
    let wheels = std::fs::read_dir(&dir)
        .map_err(|e| format!("cannot read {}: {e}", dir.display()))?
        .filter_map(|entry| entry.ok())
        .map(|entry| entry.path());
    let nurb_version = pick_wheel(wheels, &app_version)
        .and_then(|wheel| wheel_version(wheel.file_name()?.to_str()?).map(str::to_string))
        .ok_or_else(|| format!("no nurb wheel bundled in {}", dir.display()))?;
    let occt_version = std::fs::read_to_string(dir.join("requirements.lock"))
        .ok()
        .and_then(|lock| occt_version(&lock));
    #[cfg(target_os = "linux")]
    let os_version = linux_os_version();
    #[cfg(not(target_os = "linux"))]
    let os_version = {
        let mut version_command = if cfg!(windows) {
            let mut command = crate::process::command(system_tool("cmd"));
            command.args(["/D", "/C", "ver"]);
            command
        } else {
            let mut command = crate::process::command("sw_vers");
            command.arg("-productVersion");
            command
        };
        version_command.output().ok()
            .filter(|out| out.status.success())
            .and_then(|out| String::from_utf8(out.stdout).ok())
            .map(|v| v.trim().to_string())
            .unwrap_or_else(|| std::env::consts::OS.into())
    };
    Ok(AboutInfo {
        app_version,
        nurb_version,
        occt_version,
        os_version,
        arch: std::env::consts::ARCH.into(),
    })
}

/// The distribution's own name for itself ("Arch Linux", "Ubuntu 24.04.1 LTS")
/// and the kernel, which is what a Linux bug report needs.
#[cfg(target_os = "linux")]
fn linux_os_version() -> String {
    let release = std::fs::read_to_string("/etc/os-release").unwrap_or_default();
    let name = release
        .lines()
        .find_map(|line| line.strip_prefix("PRETTY_NAME="))
        .map(|name| name.trim_matches('"').to_string())
        .unwrap_or_else(|| "Linux".into());
    match std::fs::read_to_string("/proc/sys/kernel/osrelease") {
        Ok(kernel) => format!("{name}, kernel {}", kernel.trim()),
        Err(_) => name,
    }
}

#[tauri::command]
pub async fn provision_status(app: tauri::AppHandle) -> Result<bool, String> {
    let launcher = app.state::<Launcher>().inner().clone();
    tauri::async_runtime::spawn_blocking(move || {
        let Some(paths) = launcher.paths() else {
            return Ok(true);
        };
        let res = resources(&app)?;
        let stamp = read_stamp(paths);
        Ok(parts_ok(paths, &res, &stamp) && chat_ok(paths, &res, &stamp))
    })
    .await
    .map_err(|e| e.to_string())?
}

/// Start the engine as the app opens, when what it needs is installed. It takes the longest of all, and used to wait for
/// the window's page and for every program that `provision_status` tries first. The page asks for it later and gets
/// this one. When it does not start, that same question tries again and says why.
pub fn start_engine_early(app: &tauri::AppHandle) {
    let app = app.clone();
    std::thread::spawn(move || {
        let launcher = app.state::<Launcher>().inner().clone();
        let Some(paths) = launcher.paths() else { return };
        let Ok(res) = resources(&app) else { return };
        if parts_ok(paths, &res, &read_stamp(paths)) {
            let _ = app.state::<crate::supervisor::Supervisor>().ensure();
        }
    });
}

/// Whether somebody is about to set up the Intel nurb on a Mac with an Apple chip. One that was
/// set up before goes on, because its next update brings the right build.
#[tauri::command]
pub fn wrong_mac(launcher: tauri::State<Launcher>) -> bool {
    crate::translated() && launcher.paths().is_some_and(|paths| never_set_up(&read_stamp(paths)))
}

/// Whether GitHub can be reached, where most of what setup downloads comes from. The page's rules
/// don't let it ask any site itself.
#[tauri::command]
pub async fn online() -> bool {
    tauri::async_runtime::spawn_blocking(|| {
        use std::net::{TcpStream, ToSocketAddrs};
        let mut found = ("github.com", 443).to_socket_addrs().into_iter().flatten();
        found.any(|address| TcpStream::connect_timeout(&address, Duration::from_secs(4)).is_ok())
    })
    .await
    .unwrap_or(false)
}

/// The chat runtime is the last thing setup installs, so without it nobody has used this nurb yet.
fn never_set_up(stamp: &Stamp) -> bool {
    stamp.node.is_empty()
}

/// Asked after the serve fails to start, so a venv damaged since install goes
/// back through setup instead of failing the same way on every retry.
#[tauri::command]
pub async fn parts_import_ok(app: tauri::AppHandle) -> Result<bool, String> {
    let launcher = app.state::<Launcher>().inner().clone();
    tauri::async_runtime::spawn_blocking(move || {
        let Some(paths) = launcher.paths() else {
            return Ok(true);
        };
        let res = resources(&app)?;
        Ok(parts_import(paths, &res, &read_stamp(paths)))
    })
    .await
    .map_err(|e| e.to_string())?
}

#[tauri::command]
pub async fn provision(
    app: tauri::AppHandle,
    // The person chose Try again, so what is missing may be downloaded again.
    asked: bool,
    on_event: Channel<ProvisionEvent>,
) -> Result<(), crate::EngineFailure> {
    let launcher = app.state::<Launcher>().inner().clone();
    tauri::async_runtime::spawn_blocking(move || {
        let Some(paths) = launcher.paths() else {
            return Ok(());
        };
        run(&app, paths, asked, &on_event)
    })
    .await
    .unwrap_or_else(|e| Err(e.to_string()))
    .map_err(|message| {
        crate::crash::setup_failed(&message);
        crate::EngineFailure { file: FileFault::in_setup(&message), message }
    })
}

fn run(
    app: &tauri::AppHandle,
    paths: &Paths,
    asked: bool,
    channel: &Channel<ProvisionEvent>,
) -> Result<(), String> {
    let provisioner = app.state::<Provisioner>();
    let _guard = provisioner.run.lock().unwrap();
    let res = resources(app)?;
    std::fs::create_dir_all(paths.data()).map_err(|e| format!("could not create app data: {e}"))?;
    let mut stamp = read_stamp(paths);
    if !parts_import(paths, &res, &stamp) {
        // Windows only: the same download was unpacked days ago at most, so something
        // took files out of it, or setup was cut short. Fetching 268 MB again unasked
        // would hide that and most likely end the same way.
        let kept = if recently_unpacked(&stamp, &res.lock_hash, unix_now()) {
            warmup(&provisioner, paths, channel)
        } else {
            Err(String::new())
        };
        match kept {
            Ok(()) => {}
            Err(why) if !why.is_empty() && !asked => return Err(why),
            Err(_) => install_parts(&provisioner, paths, &res, &mut stamp, channel)?,
        }
        stamp.lock = res.lock_hash.clone();
        stamp.wheel = res.wheel_hash.clone();
        write_stamp(paths, &stamp)?;
    }
    if !chat_ok(paths, &res, &stamp) {
        provision_chat(&provisioner, paths, &res, channel)?;
        stamp.node = NODE_VERSION.into();
        stamp.adapters = adapter_pins();
        stamp.adapter_lock = res.adapter_lock_hash.clone();
        write_stamp(paths, &stamp)?;
        crate::own_model::bring_along(app.state::<Launcher>().inner());
    }
    Ok(())
}

fn unix_now() -> u64 {
    std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |now| now.as_secs())
}

fn recently_unpacked(stamp: &Stamp, runtime: &str, now: u64) -> bool {
    const WEEK: u64 = 7 * 24 * 60 * 60;
    stamp.unpacked == runtime && now.saturating_sub(stamp.unpacked_at) < WEEK
}

#[cfg(test)]
#[test]
fn only_this_download_from_the_last_week_counts_as_just_unpacked() {
    let day = 24 * 60 * 60;
    let stamp = Stamp { unpacked: "this".into(), unpacked_at: 100 * day, ..Stamp::default() };
    assert!(recently_unpacked(&stamp, "this", 106 * day));
    assert!(!recently_unpacked(&stamp, "this", 108 * day));
    assert!(!recently_unpacked(&stamp, "an update", 101 * day));
    // A stamp written before nurb kept this still reads.
    let old: Stamp = serde_json::from_str(r#"{"lock":"this","wheel":"","node":"","adapters":[],"adapter_lock":""}"#).unwrap();
    assert!(!recently_unpacked(&old, "this", day));
}

/// uv, contained: managed Python installs, the cache, and all discovery kept
/// inside app data (cwd included, so uv never finds a stray pyproject).
fn uv(paths: &Paths) -> Result<Command, String> {
    let mut command = crate::process::command(uv_sidecar()?);
    command
        .env("UV_PYTHON_INSTALL_DIR", paths.python_dir())
        .env("UV_CACHE_DIR", paths.uv_cache())
        .env("UV_NO_CONFIG", "1")
        .env("UV_NO_PROGRESS", "1")
        // Either one forbids the download that this is for. An index or a mirror of a company stays.
        .env_remove("UV_OFFLINE")
        .env_remove("UV_PYTHON_DOWNLOADS")
        // uv's defaults (30 s per read, 3 retries) fail a first launch on a slow
        // or congested connection, mid-download of ~500 MB (#503).
        .env("UV_HTTP_TIMEOUT", "120")
        .env("UV_HTTP_RETRIES", "5")
        .env("PYTHONUTF8", "1")
        .current_dir(paths.data());
    Ok(command)
}

fn install_parts(
    provisioner: &Provisioner,
    paths: &Paths,
    res: &Resources,
    stamp: &mut Stamp,
    channel: &Channel<ProvisionEvent>,
) -> Result<(), String> {
    #[cfg(windows)]
    if let Some(sha) = windows_runtime::SHA {
        let url = windows_runtime::release_url(&res.wheel)?;
        return windows_runtime::install(provisioner, paths, stamp, channel, &url, sha);
    }
    // Installing nurb needs no network, so an update works offline. If the
    // environment turns out to be damaged, the import fails and it rebuilds.
    let kept = env_reusable(paths, res, stamp)
        && install_nurb(provisioner, paths, res, channel)
            .map_err(|why| {
                let _ = writeln!(std::io::stderr(), "[provision] rebuilding: {why}");
            })
            .is_ok();
    if !kept {
        provision_parts(provisioner, paths, res, stamp, channel)?;
    }
    Ok(())
}

fn provision_parts(
    provisioner: &Provisioner,
    paths: &Paths,
    res: &Resources,
    stamp: &mut Stamp,
    channel: &Channel<ProvisionEvent>,
) -> Result<(), String> {
    stage(channel, "python");
    if for_other_mac(&paths.venv_python()) && paths.python_dir().exists() {
        // uv would find that one and could take it again.
        clear(&paths.python_dir())
            .map_err(|e| format!("could not clear the old Python: {e}"))?;
    }
    let mut install = uv(paths)?;
    install.args(["python", "install", PYTHON_VERSION]);
    // uv would also link python3.x into ~/.local/bin, the person's own PATH.
    install.arg("--no-bin");
    run_step(provisioner, channel, install, "the Python download", None)?;

    clear_env(paths, stamp)?;
    let mut venv = uv(paths)?;
    venv.arg("venv")
        .arg(paths.venv())
        .args(["--python", PYTHON_VERSION, "--managed-python"]);
    run_step(provisioner, channel, venv, "the environment setup", None)?;

    stage(channel, "deps");
    let mut sync = uv(paths)?;
    sync.args(["pip", "sync", "--python"])
        .arg(paths.venv_python())
        .arg(&res.lock);
    run_step(provisioner, channel, sync, "the CAD engine download", None)?;

    install_nurb(provisioner, paths, res, channel)
}

/// A changed lock or a damaged venv repairs by deletion, never by patching. The
/// stamp goes first, so a rebuild cut short never looks reusable to `env_reusable`.
fn clear_env(paths: &Paths, stamp: &mut Stamp) -> Result<(), String> {
    stamp.lock.clear();
    stamp.wheel.clear();
    write_stamp(paths, stamp)?;
    if paths.venv().exists() {
        clear(&paths.venv())
            .map_err(|e| format!("could not clear the old environment: {e}"))?;
    }
    Ok(())
}

/// The last step of a rebuild and the whole of an update. The warmup proves the
/// result, since a venv damaged earlier fails here.
fn install_nurb(
    provisioner: &Provisioner,
    paths: &Paths,
    res: &Resources,
    channel: &Channel<ProvisionEvent>,
) -> Result<(), String> {
    let mut wheel = uv(paths)?;
    wheel
        // Without the reinstall, uv skips a version it finds already there,
        // even when that install's files are gone (NURB-DESKTOP-5).
        .args([
            "pip",
            "install",
            "--no-deps",
            "--reinstall-package",
            "nurb",
            "--python",
        ])
        .arg(paths.venv_python())
        .arg(&res.wheel);
    run_step(provisioner, channel, wheel, "the nurb install", None)?;

    warmup(provisioner, paths, channel)
}

fn warmup(
    provisioner: &Provisioner,
    paths: &Paths,
    channel: &Channel<ProvisionEvent>,
) -> Result<(), String> {
    stage(channel, "warmup");
    let mut warmup = paths.python_command();
    // The first OCCT import is the slow one; do it here, never on the first
    // project open.
    // `nurb.serve` is what the engine runs and `nurb.vocabulary` what a design does, so they are what this proves.
    // On Windows it also takes seconds to let a walled build read all of this, so that is done here too.
    let walls = if cfg!(windows) { "; from nurb import appcontainer; appcontainer.prepare()" } else { "" };
    warmup.args(["-c", &format!("{WARMUP_IMPORT}{walls}")]);
    run_step(provisioner, channel, warmup, "the CAD engine warmup", None)?;
    // Same tradeoff as the npm cache below: ~480 MB that only speeds up a
    // reinstall, on a machine that just proved it can download the wheels.
    let _ = std::fs::remove_dir_all(paths.uv_cache());
    Ok(())
}

fn provision_chat(
    provisioner: &Provisioner,
    paths: &Paths,
    res: &Resources,
    channel: &Channel<ProvisionEvent>,
) -> Result<(), String> {
    stage(channel, "chat");
    let (platform, sha) = node_release(std::env::consts::OS, std::env::consts::ARCH)?;
    let tarball_name = format!("node-{NODE_VERSION}-{platform}");
    let tarball = paths.data().join(&tarball_name);
    let mut download = crate::process::command(system_tool("curl"));
    download
        // -s drops the progress meter, which redraws with carriage returns and so
        // reads as one endless line; -S keeps the error a failure message quotes.
        .args(["-fsSL", "--retry", "3", "-o"])
        .arg(&tarball)
        .arg(format!(
            "https://nodejs.org/dist/{NODE_VERSION}/{tarball_name}"
        ));
    run_step(provisioner, channel, download, "the chat runtime download", Some("Downloading the assistant"))?;
    let bytes =
        std::fs::read(&tarball).map_err(|e| format!("could not read {tarball_name}: {e}"))?;
    if format!("{:x}", Sha256::digest(&bytes)) != sha {
        let _ = std::fs::remove_file(&tarball);
        return Err("the chat runtime download did not match its checksum".into());
    }
    if paths.node_dir().exists() {
        clear(&paths.node_dir())
            .map_err(|e| format!("could not clear the old runtime: {e}"))?;
    }
    std::fs::create_dir_all(paths.node_dir()).map_err(|e| e.to_string())?;
    let mut extract = crate::process::command(system_tool("tar"));
    extract
        .arg("-xf")
        .arg(&tarball)
        .arg("-C")
        .arg(paths.node_dir())
        .args(["--strip-components", "1"]);
    run_step(provisioner, channel, extract, "the chat runtime unpack", Some("Unpacking the assistant"))?;
    let _ = std::fs::remove_file(&tarball);

    if paths.adapters().exists() {
        clear(&paths.adapters())
            .map_err(|e| format!("could not clear the old agents: {e}"))?;
    }
    std::fs::create_dir_all(paths.adapters())
        .map_err(|e| format!("could not create the agent environment: {e}"))?;
    std::fs::copy(&res.adapter_package, paths.adapters().join("package.json"))
        .map_err(|e| format!("could not stage the agent manifest: {e}"))?;
    std::fs::copy(
        &res.adapter_lock,
        paths.adapters().join("package-lock.json"),
    )
    .map_err(|e| format!("could not stage the agent lock: {e}"))?;

    let mut install = crate::process::command(paths.node_bin());
    install
        .arg(paths.npm_cli())
        // A user's npm config may omit optional dependencies, but both agent
        // SDKs ship native binaries as platform-specific optionals.
        .args(NPM_CI_ARGS)
        .arg("--cache")
        .arg(paths.adapters().join("npm-cache"))
        .current_dir(paths.adapters());
    run_step(provisioner, channel, install, "the agent install", Some("Installing the assistant"))?;
    // The npm cache is ~250 MB that only helps a reinstall, and adapter pins
    // change with app updates, not day to day.
    let _ = std::fs::remove_dir_all(paths.adapters().join("npm-cache"));
    chat_runtime_check(paths).map_err(|why| format!("the agent install finished, but {why}"))
}

fn stage(channel: &Channel<ProvisionEvent>, stage: &'static str) {
    let _ = channel.send(ProvisionEvent::Stage { stage });
}

/// Spawns one provisioning child in its own process group (killed on app
/// exit like every other child), streaming its output lines to the setup
/// screen and keeping a short tail for the error message.
fn run_step(
    provisioner: &Provisioner,
    channel: &Channel<ProvisionEvent>,
    mut command: Command,
    what: &str,
    // A plain line to show in place of the tool's own output, for tools whose output
    // is progress meters or package names rather than anything a person reads.
    say: Option<&str>,
) -> Result<(), String> {
    if provisioner.shutting_down.load(Ordering::SeqCst) {
        return Err("app is shutting down".into());
    }
    command
        .stdin(Stdio::null())
        .stdout(Stdio::piped())
        .stderr(Stdio::piped())
        ;
    let mut child = command
        .spawn()
        .map_err(|e| format!("could not start {what}: {e}"))?;
    let pgid = child.id() as i32;
    *provisioner.pgid.lock().unwrap() = Some(pgid);
    // A shutdown can land between the check above and the spawn; now that the
    // pgid is published, re-check so that window cannot leak the child.
    if provisioner.shutting_down.load(Ordering::SeqCst) {
        crate::process::signal_tree(pgid, crate::process::TERM);
    }
    if let Some(line) = say {
        let _ = channel.send(ProvisionEvent::Detail { line: line.into() });
    }
    let forward = say.is_none();
    let tail = Arc::new(Mutex::new(Tail::default()));
    let readers = [
        child.stdout.take().map(|out| {
            stream_lines(
                Box::new(out) as Box<dyn std::io::Read + Send>,
                channel.clone(),
                tail.clone(),
                forward,
            )
        }),
        child.stderr.take().map(|err| {
            stream_lines(
                Box::new(err) as Box<dyn std::io::Read + Send>,
                channel.clone(),
                tail.clone(),
                forward,
            )
        }),
    ];
    let status = child.wait();
    *provisioner.pgid.lock().unwrap() = None;
    for reader in readers.into_iter().flatten() {
        let _ = reader.join();
    }
    let status = status.map_err(|e| format!("{what} failed: {e}"))?;
    if status.success() {
        Ok(())
    } else if provisioner.shutting_down.load(Ordering::SeqCst) {
        Err("app is shutting down".into())
    } else {
        let tail = tail.lock().unwrap();
        let lines: Vec<&str> = tail.last.iter().map(|l| l.trim()).collect();
        Err(failure_message(what, &lines.join(" / "), tail.cause.as_deref()))
    }
}

/// What a step said last, and its own word for why it failed, which npm says long before its last line.
#[derive(Default)]
struct Tail {
    last: VecDeque<String>,
    cause: Option<String>,
}

/// "ECONNRESET" from npm, "curl 35" from curl, and "disk full" from all of them. Never anything else of what they said,
/// because this goes in a report.
fn cause(line: &str) -> Option<String> {
    let full = ["ENOSPC", "No space left", "os error 28)", "os error 112)", "not enough space on the disk"];
    if full.iter().any(|sign| line.contains(sign)) {
        return Some("disk full".into());
    }
    let word = |text: &str, end: char| text.split(end).next().map(str::trim).filter(|w| !w.is_empty() && w.len() < 40).map(str::to_owned);
    if let Some(code) = line.trim().strip_prefix("npm error code ") {
        return word(code, ' ').filter(|w| w.chars().all(|c| c.is_ascii_alphanumeric() || c == '_'));
    }
    let code = word(line.trim().strip_prefix("curl: (")?, ')')?;
    code.parse::<u32>().is_ok().then(|| format!("curl {code}"))
}

/// The causes that are the connection's, and pass when it is back.
const CONNECTION: &[&str] = &[
    "ECONNREFUSED", "ECONNRESET", "ECONNABORTED", "ETIMEDOUT", "ENOTFOUND", "EAI_AGAIN", "ENETUNREACH", "ENETDOWN", "EHOSTUNREACH", "ERR_SOCKET_TIMEOUT",
    // No address, no connection, HTTP/2 broken, cut short, timed out, no secure connection, nothing came, sending and receiving failed.
    "curl 5", "curl 6", "curl 7", "curl 16", "curl 18", "curl 28", "curl 35", "curl 52", "curl 55", "curl 56", "curl 92",
];

/// A download that dropped is the common first-launch failure, and the tool's
/// own error chain does not tell a hobbyist that retrying is the fix.
fn failure_message(what: &str, output: &str, cause: Option<&str>) -> String {
    if cause == Some("disk full") {
        return format!("This computer is full, so nurb could not finish {what}. Make some room, then Try again. ({output})");
    }
    // Only the last four lines survive, so match the causes deep in the chain.
    let network = [
        "Failed to fetch",
        "Failed to download",
        "error sending request",
        "client error (Connect)",
        "dns error",
        "timed out",
        "Could not resolve host",
    ]
    .iter()
    .any(|sign| output.contains(sign))
        || cause.is_some_and(|cause| CONNECTION.contains(&cause));
    if network {
        format!("Could not reach the internet for {what}. Check your connection, then Try again. ({output})")
    } else {
        let cause = cause.map(|cause| format!(" ({cause})")).unwrap_or_default();
        format!("{what} failed{cause}: {output}")
    }
}

fn stream_lines(
    reader: Box<dyn std::io::Read + Send>,
    channel: Channel<ProvisionEvent>,
    tail: Arc<Mutex<Tail>>,
    forward: bool,
) -> std::thread::JoinHandle<()> {
    std::thread::spawn(move || {
        for line in BufReader::new(reader).lines() {
            let Ok(line) = line else { break };
            // Not eprintln!, which panics on a broken stderr pipe.
            let _ = writeln!(std::io::stderr(), "[provision] {line}");
            if line.trim().is_empty() {
                continue;
            }
            let mut tail = tail.lock().unwrap();
            if tail.last.len() >= 4 {
                tail.last.pop_front();
            }
            tail.last.push_back(line.clone());
            // The first one is the reason, and what follows comes from it. A full disk explains all the others.
            match cause(&line) {
                Some(found) if tail.cause.is_none() || found == "disk full" => tail.cause = Some(found),
                _ => {}
            }
            drop(tail);
            if forward {
                let _ = channel.send(ProvisionEvent::Detail { line });
            }
        }
    })
}

#[cfg(all(test, windows))]
mod windows_tests {
    use super::*;

    #[test]
    fn windows_health_probes_report_wrong_versions_and_exit_failures() {
        let dir = std::env::temp_dir().join(format!("nurb health ü {}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        let probe = |script: &str, expected: &str| {
            let mut command = crate::process::command(system_tool("cmd"));
            command.args(["/D", "/C", script]);
            probe_version(command, &dir, expected, Duration::from_secs(10))
        };
        let good = probe("echo adapter 1.2.3", "1.2.3");
        assert!(good.is_ok(), "{good:?}");
        assert_eq!(probe("echo adapter 9.9.9", "1.2.3").unwrap_err(), "it reported 9.9.9 instead of 1.2.3");
        let failed = probe("echo no such device & exit /b 3", "1.2.3").unwrap_err();
        assert!(failed.contains("status 3") && failed.contains("no such device"), "{failed}");
        assert_eq!(std::fs::read_dir(&dir).unwrap().count(), 0, "probe left temporary files");
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn windows_health_probes_terminate_a_hung_command() {
        let dir = std::env::temp_dir().join(format!("nurb health {}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        let mut command = crate::process::command(system_tool("cmd"));
        command.args(["/D", "/C", "ping -n 30 127.0.0.1 > nul"]);
        let started = Instant::now();
        let error = probe_version(command, &dir, "1.2.3", Duration::from_millis(250)).unwrap_err();
        assert!(error.contains("did not finish"), "{error}");
        assert!(started.elapsed() < Duration::from_secs(5));
        assert_eq!(std::fs::read_dir(&dir).unwrap().count(), 0, "probe left temporary files");
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn windows_runtime_uses_the_pinned_zip_and_platform_optional_packages() {
        for (arch, archive) in [("x86_64", "win-x64.zip"), ("aarch64", "win-arm64.zip")] {
            let (name, checksum) = node_release("windows", arch).unwrap();
            assert_eq!(name, archive);
            assert_eq!(checksum.len(), 64);
            assert!(checksum.chars().all(|letter| letter.is_ascii_hexdigit()));
        }
        assert!(node_release("windows", "x86").is_err());
        assert!(NPM_CI_ARGS.contains(&"--include=optional"));
    }

    #[test]
    fn windows_warmup_imports_nurb_before_build123d() {
        let nurb = WARMUP_IMPORT.find("nurb").unwrap();
        let build123d = WARMUP_IMPORT.find("build123d").unwrap();
        assert!(nurb < build123d);
        assert!(WARMUP_IMPORT.contains("nurb.serve"));
    }
}

#[cfg(all(test, unix))]
mod tests {
    use std::process::Command;
    use std::time::Duration;

    use super::{
        cause, chat_runtime_check, chat_runtime_ok, clear_env, env_reusable, failure_message, file_hash,
        for_other_mac, install_nurb, occt_version, other_chip, parts_import, parts_ok, pick_wheel, probe_version, read_stamp, uv,
        wheel_version, write_stamp, Provisioner, Resources, Stamp, NPM_CI_ARGS, PROBE_ID,
        PYTHON_VERSION, WARMUP_IMPORT,
    };
    use std::path::PathBuf;
    use crate::env::{Paths, NODE_VERSION};

    // #503: a slow connection hit uv's 30 s default read timeout.
    #[test]
    fn uv_waits_out_a_slow_connection() {
        let paths = Paths::new(std::env::temp_dir().join("nurb-uv-env"));
        let command = uv(&paths).unwrap();
        let env: Vec<_> = command.get_envs().collect();
        let get = |key: &str| {
            env.iter()
                .find(|(k, _)| *k == key)
                .and_then(|(_, v)| v.and_then(|v| v.to_str()))
        };
        assert_eq!(get("UV_HTTP_TIMEOUT"), Some("120"));
        assert_eq!(get("UV_HTTP_RETRIES"), Some("5"));
    }

    #[test]
    fn a_dropped_download_says_to_try_again() {
        let output = "  Caused by: Failed to fetch: `https://pypi.org/simple/starlette/` /   Caused by: operation timed out";
        let message = failure_message("the CAD engine download", output, None);
        assert!(message.starts_with(
            "Could not reach the internet for the CAD engine download. Check your connection, then Try again."
        ));
        assert!(message.contains("operation timed out"));
        let offline = "  Caused by: client error (Connect) /   Caused by: dns error /   Caused by: failed to lookup address information";
        assert!(failure_message("the Python download", offline, None).contains("Try again"));
        assert_eq!(
            failure_message("the nurb install", "no such file", None),
            "the nurb install failed: no such file"
        );
    }

    /// npm says why it stopped some twenty lines before its last one, and those last ones name only a log file.
    #[test]
    fn a_step_says_why_it_stopped() {
        assert_eq!(cause("npm error code ECONNRESET").as_deref(), Some("ECONNRESET"));
        assert_eq!(cause("curl: (7) Failed to connect to 127.0.0.1 port 9").as_deref(), Some("curl 7"));
        assert_eq!(cause("npm error path /Users/ada/x"), None);
        assert_eq!(cause("npm error code /Users/ada/x"), None);
        let last = "npm error A complete log of this run can be found in: x";
        for connection in ["ECONNRESET", "curl 7"] {
            assert!(failure_message("the agent install", last, Some(connection)).starts_with("Could not reach the internet for the agent install."));
        }
        assert!(failure_message("the agent install", last, Some("EACCES")).starts_with("the agent install failed (EACCES): npm error"));
        let full = cause("npm error ENOSPC: no space left on device, write");
        assert!(failure_message("the agent install", last, full.as_deref()).starts_with("This computer is full"));
    }

    #[test]
    fn wheel_filename_yields_the_bundled_version() {
        assert_eq!(
            wheel_version("nurb-0.10.0-py3-none-any.whl"),
            Some("0.10.0")
        );
        assert_eq!(wheel_version("requirements.lock"), None);
        assert_eq!(wheel_version("nurb-0.10.0.tar.gz"), None);
    }

    /// An updated NSIS install leaves the previous release's wheel in the resources
    /// folder, and `read_dir` on NTFS hands back names in alphabetical order, so
    /// "whichever entry comes first" provisions the older engine: the app says it is
    /// 1.14.1 while the serve reports 1.13.0.
    #[test]
    fn a_leftover_older_wheel_does_not_win_the_resources_folder() {
        let older = PathBuf::from("resources/nurb-1.13.0-py3-none-any.whl");
        let newer = PathBuf::from("resources/nurb-1.14.1-py3-none-any.whl");
        // Listed old-first, which is the order NTFS actually returns.
        assert_eq!(pick_wheel(vec![older.clone(), newer.clone()], "1.14.1"), Some(newer.clone()));
        // And the choice does not depend on the order the folder happened to give.
        assert_eq!(pick_wheel(vec![newer.clone(), older.clone()], "1.14.1"), Some(newer));
    }

    /// Going back to an older nurb leaves the newer one's wheel, and then the app asked
    /// for a CAD engine that is not its own (NURB-DESKTOP-25).
    #[test]
    fn a_leftover_newer_wheel_does_not_win_over_the_apps_own() {
        let own = PathBuf::from("resources/nurb-1.58.0-py3-none-any.whl");
        let newer = PathBuf::from("resources/nurb-1.59.0-py3-none-any.whl");
        assert_eq!(pick_wheel(vec![own.clone(), newer.clone()], "1.58.0"), Some(own));
    }

    /// Two-digit components sort wrong as text, so the comparison is numeric:
    /// "1.10.0" is greater than "1.9.0" even though it sorts below it.
    #[test]
    fn wheel_versions_compare_as_numbers_not_strings() {
        let ten = PathBuf::from("resources/nurb-1.10.0-py3-none-any.whl");
        let nine = PathBuf::from("resources/nurb-1.9.0-py3-none-any.whl");
        assert_eq!(pick_wheel(vec![nine, ten.clone()], "1.11.0"), Some(ten));
    }

    #[test]
    fn a_folder_with_no_usable_wheel_has_no_pick() {
        let none: Option<PathBuf> = None;
        assert_eq!(pick_wheel(vec![PathBuf::from("resources/requirements.lock")], "1.0.0"), none);
        assert_eq!(pick_wheel(Vec::new(), "1.0.0"), none);
    }

    #[test]
    fn occt_version_comes_from_the_nanocct_pin() {
        let lock = "build123d==0.15.0 \\\n    --hash=sha256:aa\nnanocct==8.0.2.2 \\\n    --hash=sha256:bb\n";
        assert_eq!(occt_version(lock), Some("8.0.2".into()));
        assert_eq!(occt_version("trimesh==4.0.0"), None);
    }

    #[test]
    fn resource_hash_changes_with_same_named_wheel_contents() {
        let dir = std::env::temp_dir().join(format!("nurb-wheel-hash-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        let wheel = dir.join("nurb-0.10.0-py3-none-any.whl");
        std::fs::write(&wheel, b"first build").unwrap();
        let first = file_hash(&wheel, "wheel").unwrap();
        std::fs::write(&wheel, b"changed build").unwrap();
        let second = file_hash(&wheel, "wheel").unwrap();

        assert_ne!(first, second);
        std::fs::remove_dir_all(dir).unwrap();
    }

    #[test]
    fn health_probe_requires_the_expected_version_and_cannot_hang() {
        let dir = std::env::temp_dir();
        let mut good = crate::process::command("/bin/sh");
        good.args(["-c", "printf 'adapter 1.2.3\\n'"]);
        assert!(probe_version(good, &dir, "1.2.3", Duration::from_secs(1)).is_ok());

        let mut wrong = crate::process::command("/bin/sh");
        wrong.args(["-c", "printf '9.9.9\\n'"]);
        let mismatch = probe_version(wrong, &dir, "1.2.3", Duration::from_secs(1));
        assert_eq!(mismatch.unwrap_err(), "it reported 9.9.9 instead of 1.2.3");

        let mut failing = crate::process::command("/bin/sh");
        failing.args(["-c", "echo 'no such device'; exit 3"]);
        let failed = probe_version(failing, &dir, "1.2.3", Duration::from_secs(1));
        assert_eq!(
            failed.unwrap_err(),
            "it exited with status 3 saying \"no such device\""
        );

        let mut loud = crate::process::command("/bin/sh");
        loud.args([
            "-c",
            "printf 'dyld: Library not loaded\\nReferenced from: claude\\nReason: image not found\\n' >&2; exit 134",
        ]);
        let crashed = probe_version(loud, &dir, "1.2.3", Duration::from_secs(1));
        assert_eq!(
            crashed.unwrap_err(),
            "it exited with status 134 saying \"dyld: Library not loaded / Referenced from: claude / Reason: image not found\""
        );

        let mut hung = crate::process::command("/bin/sh");
        hung.args(["-c", "sleep 5"]);
        let timed_out = probe_version(hung, &dir, "1.2.3", Duration::from_millis(50));
        assert_eq!(timed_out.unwrap_err(), "it did not finish within 0s");
    }

    /// A venv whose interpreter is a real python with `site` on its path.
    fn fake_venv(site: &std::path::Path) -> Paths {
        let dir = std::env::temp_dir().join(format!(
            "nurb-parts-check-{}-{}",
            std::process::id(),
            PROBE_ID.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
        ));
        let paths = Paths::new(dir);
        std::fs::create_dir_all(paths.venv_python().parent().unwrap()).unwrap();
        crate::process::write_script(
            &paths.venv_python(),
            format!(
                "#!/bin/sh\nPYTHONPATH='{}' exec python3 \"$@\"\n",
                site.display()
            ),
        );
        paths
    }

    fn resources_and_stamp() -> (Resources, Stamp) {
        let res = Resources {
            wheel: "w".into(),
            wheel_hash: "wheel".into(),
            lock: "l".into(),
            lock_hash: "lock".into(),
            adapter_package: "p".into(),
            adapter_lock: "a".into(),
            adapter_lock_hash: "adapters".into(),
        };
        let stamp = Stamp {
            lock: "lock".into(),
            wheel: "wheel".into(),
            ..Stamp::default()
        };
        (res, stamp)
    }

    // The launch check runs before the window has anything to draw behind it,
    // so it must never pay for the OCCT import (issue #338). A package that
    // raises on import is how a test can tell the check never imported it.
    #[test]
    fn the_launch_check_finds_nurb_without_importing_it() {
        let site = fake_site("raise SystemExit(1)");
        let paths = fake_venv(&site);
        let (res, stamp) = resources_and_stamp();
        assert!(parts_ok(&paths, &res, &stamp));
        assert!(!parts_import(&paths, &res, &stamp));

        let stale = Stamp {
            wheel: "older".into(),
            ..stamp.clone()
        };
        assert!(!parts_ok(&paths, &res, &stale));

        // Files gone but the folder left behind (NURB-DESKTOP-5): Python reads it
        // as a namespace package, so `import nurb` passes and `nurb.serve` fails.
        std::fs::remove_file(site.join("nurb/__init__.py")).unwrap();
        std::fs::remove_file(site.join("nurb/serve.py")).unwrap();
        std::fs::create_dir_all(site.join("nurb/__pycache__")).unwrap();
        assert!(!parts_ok(&paths, &res, &stamp));
        assert!(!parts_import(&paths, &res, &stamp));

        // The wheel installs last, so an interrupted install has no nurb at all.
        std::fs::remove_dir_all(site.join("nurb")).unwrap();
        assert!(!parts_ok(&paths, &res, &stamp));

        std::fs::remove_file(paths.venv_python()).unwrap();
        assert!(!parts_ok(&paths, &res, &stamp));

        std::fs::remove_dir_all(paths.data()).unwrap();
        std::fs::remove_dir_all(site).unwrap();
    }

    fn fake_site(init: &str) -> std::path::PathBuf {
        let site = std::env::temp_dir().join(format!(
            "nurb-parts-site-{}-{}",
            std::process::id(),
            PROBE_ID.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
        ));
        std::fs::create_dir_all(site.join("nurb")).unwrap();
        std::fs::write(site.join("nurb/__init__.py"), init).unwrap();
        std::fs::write(site.join("nurb/serve.py"), "").unwrap();
        std::fs::write(site.join("nurb/vocabulary.py"), "").unwrap();
        site
    }

    const INTEL: [u8; 8] = [0xcf, 0xfa, 0xed, 0xfe, 0x07, 0, 0, 1];
    const APPLE: [u8; 8] = [0xcf, 0xfa, 0xed, 0xfe, 0x0c, 0, 0, 1];

    #[test]
    fn a_program_says_which_mac_it_is_for() {
        assert!(other_chip(INTEL, "aarch64") && other_chip(APPLE, "x86_64"));
        assert!(!other_chip(INTEL, "x86_64") && !other_chip(APPLE, "aarch64"));
        // One file for both kinds, and a script.
        assert!(!other_chip([0xca, 0xfe, 0xba, 0xbe, 0, 0, 0, 2], "aarch64"));
        assert!(!other_chip(*b"#!/bin/s", "aarch64"));
        assert!(!for_other_mac(std::path::Path::new("/no/such/program")));
    }

    #[test]
    fn only_a_nurb_nobody_finished_setting_up_is_a_new_one() {
        let parts = Stamp { lock: "a".into(), wheel: "b".into(), ..Stamp::default() };
        assert!(super::never_set_up(&Stamp::default()) && super::never_set_up(&parts));
        assert!(!super::never_set_up(&Stamp { node: "v24.0.0".into(), ..parts }));
    }

    /// The Intel nurb on an Apple chip has brought the right one. What it installed would still
    /// run, so nothing but the file itself says that it has to go.
    #[cfg(target_os = "macos")]
    #[test]
    fn python_and_node_for_another_kind_of_mac_are_never_used() {
        let paths = Paths::new(scratch_dir("other-mac"));
        let _ = std::fs::remove_dir_all(paths.data());
        for (program, runs) in [(paths.venv_python(), "/usr/bin/true"), (paths.node_bin(), "/usr/bin/true")] {
            std::fs::create_dir_all(program.parent().unwrap()).unwrap();
            std::os::unix::fs::symlink(runs, &program).unwrap();
        }
        assert!(super::venv_runs(&paths, ""));
        let foreign = if cfg!(target_arch = "aarch64") { INTEL } else { APPLE };
        for program in [paths.venv_python(), paths.node_bin()] {
            std::fs::remove_file(&program).unwrap();
            std::fs::write(&program, foreign).unwrap();
        }
        assert!(!super::venv_runs(&paths, ""));
        assert!(chat_runtime_check(&paths).unwrap_err().contains("another kind of Mac"));
        std::fs::remove_dir_all(paths.data()).unwrap();
    }

    fn scratch_dir(name: &str) -> std::path::PathBuf {
        let dir = std::env::temp_dir().join(format!(
            "nurb-{name}-{}-{}",
            std::process::id(),
            PROBE_ID.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
        ));
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    /// A real wheel, small enough to build in a test: one module and its metadata.
    fn fake_wheel(name: &str, version: &str, body: &str) -> std::path::PathBuf {
        let dir = scratch_dir("wheel");
        let wheel = dir.join(format!("{name}-{version}-py3-none-any.whl"));
        let script = format!(
            r#"
import sys, zipfile
info = "{name}-{version}.dist-info"
with zipfile.ZipFile(sys.argv[1], "w") as z:
    z.writestr("{name}/__init__.py", {body:?})
    z.writestr("{name}/serve.py", "")
    z.writestr("{name}/vocabulary.py", "")
    z.writestr(info + "/METADATA", "Metadata-Version: 2.1\nName: {name}\nVersion: {version}\n")
    z.writestr(info + "/WHEEL", "Wheel-Version: 1.0\nGenerator: test\nRoot-Is-Purelib: true\nTag: py3-none-any\n")
    z.writestr(info + "/RECORD", "")
"#
        );
        let status = crate::process::command("python3")
            .args(["-c", &script])
            .arg(&wheel)
            .status()
            .unwrap();
        assert!(status.success());
        wheel
    }

    fn venv_output(paths: &Paths, code: &str) -> String {
        let out = crate::process::command(paths.venv_python())
            .args(["-c", code])
            .output()
            .unwrap();
        String::from_utf8(out.stdout).unwrap().trim().to_string()
    }

    fn uv_step(paths: &Paths, args: &[&str]) {
        assert!(uv(paths).unwrap().args(args).status().unwrap().success());
    }

    // The update path against the real uv: nurb changes, and the rest of the
    // environment is the same files as before (issue #333).
    #[test]
    fn a_new_wheel_replaces_nurb_and_keeps_the_environment() {
        let paths = Paths::new(scratch_dir("update"));
        let venv = paths.venv();
        let venv = venv.to_str().unwrap();
        let python = paths.venv_python();
        let python = python.to_str().unwrap();
        uv_step(&paths, &["venv", venv, "--python", "python3"]);
        let cad = fake_wheel("build123d", "1.0.0", "");
        uv_step(
            &paths,
            &["pip", "install", "--python", python, cad.to_str().unwrap()],
        );
        let cad_file = venv_output(&paths, "import build123d; print(build123d.__file__)");
        let cad_written = std::fs::metadata(&cad_file).unwrap().modified().unwrap();
        let old = fake_wheel("nurb", "1.0.0", "version = 'old'");
        uv_step(
            &paths,
            &["pip", "install", "--python", python, old.to_str().unwrap()],
        );

        let (mut res, _) = resources_and_stamp();
        let provisioner = Provisioner::new();
        let channel = tauri::ipc::Channel::new(|_| Ok(()));
        let print = "import nurb; print(nurb.version)";

        res.wheel = fake_wheel("nurb", "2.0.0", "version = 'new'");
        install_nurb(&provisioner, &paths, &res, &channel).unwrap();
        assert_eq!(venv_output(&paths, print), "new");
        assert_eq!(
            std::fs::metadata(&cad_file).unwrap().modified().unwrap(),
            cad_written
        );

        // Same version, different build, at the same path with the same mtime.
        let built = std::fs::metadata(&res.wheel).unwrap().modified().unwrap();
        std::fs::rename(
            fake_wheel("nurb", "2.0.0", "version = 'rebuilt'"),
            &res.wheel,
        )
        .unwrap();
        std::fs::File::options()
            .write(true)
            .open(&res.wheel)
            .unwrap()
            .set_modified(built)
            .unwrap();
        install_nurb(&provisioner, &paths, &res, &channel).unwrap();
        assert_eq!(venv_output(&paths, print), "rebuilt");

        // The same wheel over an install whose files are gone (NURB-DESKTOP-5).
        // uv sees the version already there and skips it unless told to redo it.
        let package = venv_output(
            &paths,
            "import nurb, os; print(os.path.dirname(nurb.__file__))",
        );
        std::fs::remove_file(format!("{package}/__init__.py")).unwrap();
        std::fs::remove_file(format!("{package}/serve.py")).unwrap();
        install_nurb(&provisioner, &paths, &res, &channel).unwrap();
        assert_eq!(venv_output(&paths, print), "rebuilt");

        // A wheel that cannot import is an error, so the caller rebuilds.
        res.wheel = fake_wheel("nurb", "3.0.0", "raise SystemExit(1)");
        assert!(install_nurb(&provisioner, &paths, &res, &channel).is_err());

        std::fs::remove_dir_all(paths.data()).unwrap();
    }

    #[test]
    fn only_a_matching_lock_and_python_keep_the_environment() {
        let paths = Paths::new(scratch_dir("reusable"));
        std::fs::create_dir_all(paths.venv_python().parent().unwrap()).unwrap();
        let python = |version: &str| {
            let script = format!(
                "#!/bin/sh\nPYTHONPATH= exec python3 -c 'import sys; v=\"{version}\"; sys.exit(v != \"{PYTHON_VERSION}\")'\n"
            );
            crate::process::write_script(&paths.venv_python(), script);
        };
        let (res, stamp) = resources_and_stamp();
        let newer_wheel = Stamp {
            wheel: "older".into(),
            ..stamp.clone()
        };
        let new_lock = Stamp {
            lock: "older".into(),
            ..stamp.clone()
        };

        python(PYTHON_VERSION);
        assert!(env_reusable(&paths, &res, &newer_wheel));
        assert!(!env_reusable(&paths, &res, &new_lock));
        python("3.0");
        assert!(!env_reusable(&paths, &res, &newer_wheel));
        std::fs::remove_file(paths.venv_python()).unwrap();
        assert!(!env_reusable(&paths, &res, &newer_wheel));

        std::fs::remove_dir_all(paths.data()).unwrap();
    }

    // A rebuild cut short leaves a partial venv. It must not read as a finished
    // one on the next launch, or the update path would keep it.
    #[test]
    fn clearing_the_environment_forgets_the_lock_first() {
        let paths = Paths::new(scratch_dir("clear"));
        std::fs::create_dir_all(paths.venv()).unwrap();
        let (res, mut stamp) = resources_and_stamp();
        stamp.node = "kept".into();
        write_stamp(&paths, &stamp).unwrap();

        clear_env(&paths, &mut stamp).unwrap();

        let on_disk = read_stamp(&paths);
        assert_ne!(on_disk.lock, res.lock_hash);
        assert_eq!(on_disk.node, "kept");
        assert!(!paths.venv().exists());
        std::fs::remove_dir_all(paths.data()).unwrap();
    }

    #[test]
    fn npm_install_forces_platform_optional_dependencies() {
        assert!(NPM_CI_ARGS
            .windows(2)
            .any(|args| args == ["ci", "--include=optional"]));
    }

    #[test]
    fn warmup_imports_nurb_before_build123d() {
        let nurb = WARMUP_IMPORT.find("nurb").unwrap();
        let build123d = WARMUP_IMPORT.find("build123d").unwrap();
        assert!(nurb < build123d);
        assert!(WARMUP_IMPORT.contains("nurb.serve"));
    }

    #[test]
    fn chat_health_exercises_the_native_agent_cli() {
        let dir = std::env::temp_dir().join(format!(
            "nurb-chat-health-{}-{}",
            std::process::id(),
            PROBE_ID.fetch_add(1, std::sync::atomic::Ordering::Relaxed)
        ));
        let paths = Paths::new(dir.clone());
        std::fs::create_dir_all(paths.node_dir().join("bin")).unwrap();
        std::fs::create_dir_all(paths.adapters().join("node_modules/.bin")).unwrap();

        let node = paths.node_bin();
        crate::process::write_script(
            &node,
            format!(
                r#"#!/bin/sh
case "$*" in
  "--version") echo "{NODE_VERSION}" ;;
  *"codex-acp --version"*) echo "@agentclientprotocol/codex-acp 2.14.0" ;;
  *"/codex --version"*)
    [ ! -f "$0.missing-codex" ] || exit 1
    [ ! -f "$0.slow-codex" ] || sleep 3
    echo "codex-cli 0.177.3"
    ;;
  *) exit 1 ;;
esac
"#
            ),
        );
        for agent in ["codex-acp", "codex"] {
            std::fs::write(paths.adapters().join("node_modules/.bin").join(agent), b"").unwrap();
        }

        assert!(chat_runtime_ok(&paths));
        let slow_codex = format!("{}.slow-codex", node.display());
        std::fs::write(&slow_codex, b"").unwrap();
        assert!(chat_runtime_ok(&paths));
        std::fs::remove_file(slow_codex).unwrap();
        std::fs::write(format!("{}.missing-codex", node.display()), b"").unwrap();
        let why = chat_runtime_check(&paths).unwrap_err();
        assert!(why.starts_with("the Codex CLI check failed:"), "{why}");

        std::fs::remove_dir_all(dir).unwrap();
    }
}
