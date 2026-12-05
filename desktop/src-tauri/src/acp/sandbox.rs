//! On macOS, Seatbelt enforces the file boundary described below, and on Linux
//! bubblewrap does. Windows has no such boundary yet: its managed-child Job only
//! owns process lifetime, and agents run with the person's own access (see
//! policy.rs).
//! The macOS sandbox used to be approximated
//! in policy.rs by a shell-command parser deciding which permission requests
//! to auto-allow, and it lost by construction: bash's lexer is the spec, any
//! approximation misses shapes, and every miss was a dialog. Now the adapter
//! process (and so every command the agent runs) is spawned under a Seatbelt
//! profile: read almost anything, network allowed, write only where the app says.
//! Dialogs are gone because the kernel is the guard; a forbidden write fails
//! in the agent's own transcript instead of interrupting the user.
//!
//! On Linux the same boundary is drawn with bubblewrap. Without a working bwrap
//! no adapter starts, because the sandbox is what lets agents approve their own
//! tool calls.
//!
//! No entry in the profile is user-managed. Every writable root is computed
//! at spawn time from facts the app already owns: the project the user
//! opened, the app's own data directory (or the dev checkout), the per-user
//! temp and cache trees macOS assigns, and the state directories of the
//! agents the app ships. If a future change wants a user-typed path or a
//! setting here, it is the wrong change.

use std::path::{Path, PathBuf};

/// On macOS, sandbox-exec applies the profile and execs the target in place, so
/// the child pid, process group, and kill semantics the caller relies on are
/// unchanged. Windows uses the managed child for cancellation and keeps the
/// provider's permissions. Unix process groups and Windows Jobs own all descendants.
#[cfg(not(target_os = "linux"))]
pub(crate) fn wrap(
    program: String,
    args: Vec<String>,
    project: &Path,
    engine_root: &Path,
) -> Result<(String, Vec<String>), String> {
    #[cfg(not(target_os = "macos"))]
    {
        let _ = (project, engine_root);
        return Ok(crate::process::managed_args(program, args));
    }
    #[cfg(target_os = "macos")]
    {
    let mut wrapped = vec!["-p".into(), profile(project, engine_root), program];
    wrapped.extend(args);
    Ok(("/usr/bin/sandbox-exec".into(), wrapped))
    }
}

/// The Seatbelt profile. Later rules win, so: allow everything, deny all
/// writes, re-allow the app-derived writable roots, then shut the folders
/// macOS guards with a permission prompt and re-open the roots the agent works in.
#[cfg(target_os = "macos")]
fn profile(project: &Path, engine_root: &Path) -> String {
    let mut rules = String::new();
    let mut readable = String::new();
    for root in writable_roots(project, engine_root) {
        rules.push_str(&format!("  (subpath {})\n", quoted(&root)));
        readable.push_str(&format!("  (subpath {})\n", quoted(&root)));
    }
    if let Some(bundle) = app_bundle() {
        readable.push_str(&format!("  (subpath {})\n", quoted(&bundle)));
    }
    let mut private = String::new();
    for folder in private_folders() {
        private.push_str(&format!("  (subpath {})\n", quoted(&folder)));
    }
    if let Some(home) = home() {
        // The agents' own state (`~/.claude` and the `~/.claude.json` family,
        // `~/.codex`, `~/.gemini`, `~/.cursor`, `~/.grok`): one prefix rule per agent
        // home, so session files, config, and their temp-file variants are
        // all covered without enumerating filenames.
        for dot in [".claude", ".codex", ".gemini", ".cursor", ".grok"] {
            rules.push_str(&format!(
                "  (regex #\"^{}/\\{dot}\")\n",
                regex_escaped(&home.display().to_string())
            ));
        }
    }
    format!(
        "(version 1)\n\
         (allow default)\n\
         (deny file-write*)\n\
         (allow file-write*\n\
         \x20 (literal \"/dev/null\")\n\
         \x20 (literal \"/dev/tty\")\n\
         \x20 (literal \"/dev/ptmx\")\n\
         \x20 (literal \"/dev/dtracehelper\")\n\
         \x20 (regex #\"^/dev/ttys[0-9]\")\n\
         \x20 (subpath \"/private/tmp\")\n\
         {rules})\n\
         (deny file-read*\n\
         {private})\n\
         (allow file-read*\n\
         {readable})\n"
    )
}

/// The folders macOS asks the user about before any app reads them. An agent
/// left to look around (`ls ~/Documents`, a search across the home folder) set
/// off one prompt per folder in nurb's name. Its project and attachments come
/// from the app, so it never needs these, and a refused read lands in its own
/// transcript instead of a dialog.
#[cfg(target_os = "macos")]
fn private_folders() -> Vec<PathBuf> {
    let mut folders = vec![PathBuf::from("/Volumes")];
    if let Some(home) = home() {
        for name in ["Desktop", "Documents", "Downloads", "Library/CloudStorage", "Library/Mobile Documents"] {
            folders.push(home.join(name));
        }
    }
    folders
}

/// The .app the running binary lives in. Opened straight from the mounted DMG it
/// sits under /Volumes, and the adapters it bundles still have to be readable.
#[cfg(target_os = "macos")]
fn app_bundle() -> Option<PathBuf> {
    let exe = std::env::current_exe().ok()?.canonicalize().ok()?;
    exe.ancestors()
        .find(|dir| dir.extension().is_some_and(|ext| ext == "app"))
        .map(Path::to_path_buf)
}

/// Wrap an adapter invocation in bubblewrap: everything read-only, the writable
/// roots bound back over it, the private folders hidden, and no new Unix
/// sockets. Neither side starts a new session, so the caller's process group
/// holds both and `killpg` reaches the agent; `--die-with-parent` covers a bwrap
/// that dies first.
///
/// bwrap reads its seccomp program from a descriptor, and three of the spawn sites
/// belong to a library that cannot pass one, so a shell opens the filter and
/// execs bwrap in its place.
#[cfg(target_os = "linux")]
pub(crate) fn wrap(
    program: String,
    args: Vec<String>,
    project: &Path,
    engine_root: &Path,
) -> Result<(String, Vec<String>), String> {
    let bwrap = linux::bwrap().ok_or_else(|| linux::UNCONFINED.to_string())?;
    let filter = linux::socket_filter()?;
    let mut wrapped = vec![
        "-c".into(),
        r#"filter=$1; shift; exec "$0" "$@" 3<"$filter""#.into(),
        bwrap.display().to_string(),
        filter.display().to_string(),
        "--seccomp".into(),
        "3".into(),
    ];
    wrapped.extend(linux::arguments(project, engine_root));
    wrapped.push("--".into());
    wrapped.push(program);
    wrapped.extend(args);
    Ok(("/bin/sh".into(), wrapped))
}

#[cfg(target_os = "linux")]
mod linux {
    use super::{home, writable_roots};
    use std::path::{Path, PathBuf};
    use std::sync::Mutex;

    pub(super) const UNCONFINED: &str = "Agents need bubblewrap to run on Linux: it is the sandbox that keeps their writes inside your project. Install it (the package is called bubblewrap) and start the chat again. If it is installed, your system may block unprivileged user namespaces; on Ubuntu 24.04 and later, AppArmor does this unless bwrap has a profile that allows them.";

    /// The first bwrap on PATH that can build a namespace here (some distros turn
    /// unprivileged user namespaces off). Only a working one is remembered, so
    /// installing bubblewrap takes effect without restarting the app.
    pub(super) fn bwrap() -> Option<PathBuf> {
        static FOUND: std::sync::OnceLock<PathBuf> = std::sync::OnceLock::new();
        if let Some(found) = FOUND.get() {
            return Some(found.clone());
        }
        let path = std::env::var_os("PATH").unwrap_or_default();
        let found = std::env::split_paths(&path)
            .chain(["/usr/bin".into(), "/usr/local/bin".into()])
            .map(|dir| dir.join("bwrap"))
            .find(|bwrap| {
                std::process::Command::new(bwrap)
                    .args(["--ro-bind", "/", "/", "--dev", "/dev", "--proc", "/proc", "--unshare-pid", "--", "/bin/sh", "-c", ":"])
                    .stdin(std::process::Stdio::null())
                    .stdout(std::process::Stdio::null())
                    .stderr(std::process::Stdio::null())
                    .status()
                    .is_ok_and(|status| status.success())
            })?;
        Some(FOUND.get_or_init(|| found).clone())
    }

    pub(super) fn arguments(project: &Path, engine_root: &Path) -> Vec<String> {
        // Its own pid namespace, so an agent cannot signal the user's other programs.
        let mut out: Vec<String> = ["--ro-bind", "/", "/", "--dev", "/dev", "--proc", "/proc", "--unshare-pid", "--die-with-parent"]
            .into_iter()
            .map(String::from)
            .collect();
        let mut push = |flag: &str, path: &Path| {
            out.push(flag.into());
            out.push(path.display().to_string());
            if flag != "--tmpfs" {
                out.push(path.display().to_string());
            }
        };
        // bwrap refuses to mount over a symlink, so each path goes in resolved.
        let home = home().and_then(|home| home.canonicalize().ok());
        // Hidden first, so a project that lives under Documents is bound back
        // on top of the empty folder rather than hidden with it.
        for folder in private_folders().iter().filter_map(|folder| folder.canonicalize().ok()) {
            if folder.is_dir() && Some(&folder) != home.as_ref() {
                push("--tmpfs", &folder);
            }
        }
        for root in writable_roots(project, engine_root) {
            push("--bind", &root);
        }
        for path in agent_state().iter().filter_map(|path| path.canonicalize().ok()) {
            push("--bind", &path);
        }
        // Hidden last, so not even a project opened at the home folder binds it
        // back: the filter file every later agent starts under lives here.
        if let Some(secrets) = crate::agents::secrets_dir().and_then(|dir| dir.canonicalize().ok()) {
            push("--tmpfs", &secrets);
        }
        out
    }

    /// The folders people keep their own files in. Nothing asks before reading
    /// them on Linux, but an agent has no business there either: its project
    /// and attachments come from the app.
    fn private_folders() -> Vec<PathBuf> {
        let Some(home) = home() else {
            return Vec::new();
        };
        let mut folders: Vec<PathBuf> = ["Desktop", "Documents", "Downloads", "Pictures", "Videos", "Music"]
            .into_iter()
            .map(|name| home.join(name))
            .collect();
        let config = std::env::var_os("XDG_CONFIG_HOME").map_or_else(|| home.join(".config"), PathBuf::from);
        let named = std::fs::read_to_string(config.join("user-dirs.dirs")).unwrap_or_default();
        for folder in user_dirs(&named, &home) {
            if !folders.contains(&folder) {
                folders.push(folder);
            }
        }
        folders
    }

    /// The translated names from user-dirs.dirs (Dokumente, Bilder). A desktop
    /// that points one at the home folder itself means it has none, not that
    /// all of home is private.
    pub(super) fn user_dirs(file: &str, home: &Path) -> Vec<PathBuf> {
        let wanted = ["DESKTOP", "DOCUMENTS", "DOWNLOAD", "PICTURES", "VIDEOS", "MUSIC"];
        file.lines()
            .filter_map(|line| {
                let (key, value) = line.trim().strip_prefix("XDG_")?.split_once("_DIR=")?;
                wanted.contains(&key).then_some(())?;
                let value = value.trim_matches('"');
                let path = match value.strip_prefix("$HOME") {
                    Some(rest) => home.join(rest.trim_start_matches('/')),
                    None => PathBuf::from(value),
                };
                (path.is_absolute() && path.starts_with(home) && path != home).then_some(path)
            })
            .collect()
    }

    /// The seccomp program as a file only the app can write: beside the Gemini
    /// key, in the folder every sandbox hides. It refuses new Unix sockets,
    /// because the session bus and systemd's user manager listen on them and
    /// either would start a program outside the sandbox on request; and
    /// io_uring, which opens sockets without the socket syscall.
    pub(super) fn socket_filter() -> Result<PathBuf, String> {
        static WRITTEN: Mutex<bool> = Mutex::new(false);
        let file = crate::agents::secrets_dir()
            .ok_or("there is no home folder to keep the agent sandbox in")?
            .join("agent-seccomp.bpf");
        let mut written = WRITTEN.lock().unwrap_or_else(|poisoned| poisoned.into_inner());
        if !*written || !file.is_file() {
            crate::agents::write_private(&file, &filter_program()?)
                .map_err(|error| format!("could not write the agent sandbox's filter: {error}"))?;
            *written = true;
        }
        Ok(file)
    }

    fn filter_program() -> Result<Vec<u8>, String> {
        const LD: u16 = 0x20;
        const JEQ: u16 = 0x15;
        const JGE: u16 = 0x35;
        const RET: u16 = 0x06;
        const KILL: u32 = 0x8000_0000;
        const ALLOW: u32 = 0x7fff_0000;
        const DENY: u32 = 0x0005_0000 | libc::EACCES as u32;
        let arch: u32 = match std::env::consts::ARCH {
            "x86_64" => 0xc000_003e,
            "aarch64" => 0xc000_00b7,
            other => return Err(format!("agents cannot be sandboxed on {other} yet")),
        };
        let program: [(u16, u8, u8, u32); 13] = [
            (LD, 0, 0, 4),
            (JEQ, 1, 0, arch),
            (RET, 0, 0, KILL),
            (LD, 0, 0, 0),
            // The x32 numbers, which reach the same calls under other numbers.
            (JGE, 0, 1, 0x4000_0000),
            (RET, 0, 0, KILL),
            (JEQ, 0, 1, libc::SYS_io_uring_setup as u32),
            (RET, 0, 0, DENY),
            (JEQ, 0, 3, libc::SYS_socket as u32),
            (LD, 0, 0, 16),
            (JEQ, 0, 1, libc::AF_UNIX as u32),
            (RET, 0, 0, DENY),
            (RET, 0, 0, ALLOW),
        ];
        Ok(program
            .iter()
            .flat_map(|&(code, jt, jf, k)| [&code.to_ne_bytes()[..], &[jt, jf], &k.to_ne_bytes()].concat())
            .collect())
    }

    /// The agents' own state. Codex and Gemini are provisioned by the app, so
    /// their homes are made here if missing (bwrap cannot bind a path that does
    /// not exist, and they create theirs on first run); the vendor-installed
    /// CLIs already made theirs when they were installed.
    fn agent_state() -> Vec<PathBuf> {
        let Some(home) = home() else {
            return Vec::new();
        };
        for dot in [".codex", ".gemini"] {
            let _ = std::fs::create_dir_all(home.join(dot));
        }
        [
            ".claude",
            ".claude.json",
            ".claude.json.backup",
            ".codex",
            ".gemini",
            ".cursor",
            ".grok",
            ".config/cursor",
            ".local/share/claude",
            ".local/state/claude",
            ".local/share/cursor-agent",
        ]
        .into_iter()
        .map(|name| home.join(name))
        .collect()
    }
}

/// Directory roots the adapter may write, symlink-resolved because Seatbelt
/// matches syscall paths after resolution (/tmp is really /private/tmp).
/// Roots that do not exist are skipped: a rule for a missing path is dead
/// weight, and everything here is created by macOS or the app before an
/// adapter ever spawns.
fn writable_roots(project: &Path, engine_root: &Path) -> Vec<PathBuf> {
    let mut roots = Vec::new();
    let mut push = |path: PathBuf| {
        if let Ok(real) = path.canonicalize() {
            if !roots.contains(&real) {
                roots.push(real);
            }
        }
    };
    // The project the user opened, and the engine's home: the provisioned
    // app-data dir on user machines, the repo checkout in dev builds (where
    // `uv run --project` and `npx -y` write build state).
    push(project.to_path_buf());
    push(engine_root.to_path_buf());
    // The per-user temp tree macOS hands the app (TMPDIR under
    // /var/folders/...) and its sibling cache tree; child shells inherit the
    // same confstr answers.
    let temp = std::env::temp_dir();
    #[cfg(target_os = "macos")]
    if let Some(user_dir) = temp.parent() {
        push(user_dir.join("C"));
    }
    push(temp);
    if let Some(home) = home() {
        // Tool caches (uv resolves to ~/Library/Caches, npm to ~/.npm,
        // XDG-style tools to ~/.cache) and nurb's own config.
        #[cfg(target_os = "macos")]
        push(home.join("Library/Caches"));
        push(home.join(".cache"));
        push(home.join(".npm"));
        push(home.join(".config/nurb"));
    }
    roots
}

fn home() -> Option<PathBuf> {
    std::env::var_os("HOME").map(PathBuf::from)
}

/// A Seatbelt string literal: double-quoted, with quotes and backslashes
/// escaped ("Banana Holder" is a normal project name; quotes would be
/// pathological but must not break out of the string).
#[cfg(target_os = "macos")]
fn quoted(path: &Path) -> String {
    let escaped = path
        .display()
        .to_string()
        .replace('\\', "\\\\")
        .replace('"', "\\\"");
    format!("\"{escaped}\"")
}

/// A path made safe for use inside a Seatbelt regex literal.
#[cfg(target_os = "macos")]
fn regex_escaped(path: &str) -> String {
    let mut out = String::new();
    for c in path.chars() {
        if "\\^$.|?*+()[]{}\"".contains(c) {
            out.push('\\');
        }
        out.push(c);
    }
    out
}

#[cfg(all(test, target_os = "macos"))]
mod tests {
    use super::*;
    use std::process::Command;

    fn sh(profile: &str, script: &str) -> bool {
        Command::new("/usr/bin/sandbox-exec")
            .args(["-p", profile, "/bin/sh", "-c", script])
            .output()
            .expect("sandbox-exec runs")
            .status
            .success()
    }

    #[test]
    fn the_kernel_enforces_the_write_boundary() {
        // The test IS the security property: writes inside the project
        // succeed, writes beside it fail, reads work everywhere.
        let project = std::env::temp_dir().join(format!("nurb-sbx-{}", std::process::id()));
        let outside = std::env::temp_dir().join(format!("nurb-sbx-out-{}", std::process::id()));
        std::fs::create_dir_all(&project).unwrap();
        std::fs::create_dir_all(&outside).unwrap();
        // A profile whose only writable root is the project: temp trees are
        // excluded here on purpose, because the test's "outside" lives there.
        let profile = format!(
            "(version 1)\n(allow default)\n(deny file-write*)\n(allow file-write* (subpath {}) (literal \"/dev/null\"))\n",
            quoted(&project.canonicalize().unwrap())
        );
        assert!(sh(&profile, &format!("echo hi > '{}/inside.txt'", project.display())));
        assert!(!sh(&profile, &format!("echo hi > '{}/escape.txt'", outside.display())));
        assert!(sh(&profile, "cat /etc/hosts > /dev/null"));
        std::fs::remove_dir_all(&project).ok();
        std::fs::remove_dir_all(&outside).ok();
    }

    #[test]
    fn the_real_profile_admits_the_project_and_agent_state() {
        let project = std::env::temp_dir().join(format!("nurb-sbx-real-{}", std::process::id()));
        std::fs::create_dir_all(&project).unwrap();
        let profile = profile(&project, &project);
        // Inside the project: allowed. The user's own dotfiles: refused.
        assert!(sh(&profile, &format!("echo hi > '{}/part.py'", project.display())));
        assert!(!sh(&profile, "echo hacked >> \"$HOME/nurb-sbx-canary\" && rm \"$HOME/nurb-sbx-canary\""));
        // Agents that run commands in a terminal (Antigravity) open one through /dev/ptmx.
        assert!(sh(&profile, "python3 -c 'import os; os.openpty()'"));
        // Agent state under each agent home writes fine (created and removed).
        for dot in [".claude", ".codex", ".gemini", ".cursor", ".grok"] {
            let existed = home().map(|h| h.join(dot).exists()).unwrap_or(false);
            assert!(sh(
                &profile,
                &format!("mkdir -p \"$HOME/{dot}/nurb-sbx-test\" && rmdir \"$HOME/{dot}/nurb-sbx-test\"")
            ));
            // Do not leave dotdirs behind for agents this machine lacks.
            if !existed {
                if let Some(h) = home() {
                    std::fs::remove_dir(h.join(dot)).ok();
                }
            }
        }
        std::fs::remove_dir_all(&project).ok();
    }

    #[test]
    fn the_folders_macos_guards_are_shut_and_the_project_stays_open() {
        let project = std::env::temp_dir().join(format!("nurb-sbx-read-{}", std::process::id()));
        std::fs::create_dir_all(&project).unwrap();
        std::fs::write(project.join("part.py"), "x = 1\n").unwrap();
        let profile = profile(&project, &project);
        assert!(sh(&profile, &format!("cat '{}/part.py' > /dev/null", project.display())));
        assert!(sh(&profile, "cat /etc/hosts > /dev/null && ls \"$HOME\" > /dev/null"));
        // Where an attachment's copy lands, which is not the project.
        let copy = std::env::temp_dir().join(format!("nurb-sbx-copy-{}", std::process::id()));
        std::fs::write(&copy, "x").unwrap();
        assert!(sh(&profile, &format!("cat '{}' > /dev/null", copy.display())));
        std::fs::remove_file(&copy).ok();
        for folder in ["Documents", "Desktop", "Downloads"] {
            if home().is_some_and(|h| h.join(folder).is_dir()) {
                assert!(!sh(&profile, &format!("ls \"$HOME/{folder}\" > /dev/null")), "{folder} is readable");
            }
        }
        std::fs::remove_dir_all(&project).ok();
    }

    #[test]
    fn quoting_survives_hostile_paths() {
        let path = PathBuf::from("/Users/me/Documents/nurb/Banana Holder");
        assert_eq!(quoted(&path), "\"/Users/me/Documents/nurb/Banana Holder\"");
        let tricky = PathBuf::from("/Users/me/a\"b");
        assert_eq!(quoted(&tricky), "\"/Users/me/a\\\"b\"");
        assert_eq!(regex_escaped("/Users/j.p"), "/Users/j\\.p");
    }
}

#[cfg(all(test, target_os = "linux"))]
mod linux_tests {
    use super::*;
    use std::process::Command;

    fn sh(project: &Path, script: &str) -> bool {
        let (program, args) = wrap("/bin/sh".into(), vec!["-c".into(), script.into()], project, project)
            .expect("this machine has a working bwrap");
        Command::new(program).args(args).output().expect("bwrap runs").status.success()
    }

    /// A scratch dir under HOME, because the temp tree is a writable root and a
    /// test of "outside" must sit somewhere the sandbox does not open.
    fn scratch(name: &str) -> PathBuf {
        let dir = home().unwrap().join(format!(".nurb-sbx-{name}-{}", std::process::id()));
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    #[test]
    fn the_kernel_enforces_the_write_boundary() {
        // The test IS the security property: writes inside the project
        // succeed, writes beside it fail, reads work everywhere.
        let project = scratch("project");
        let outside = scratch("outside");
        assert!(sh(&project, &format!("echo hi > '{}/inside.txt'", project.display())));
        assert!(!sh(&project, &format!("echo hi > '{}/escape.txt'", outside.display())));
        assert!(!sh(&project, "echo hacked >> \"$HOME/nurb-sbx-canary\""));
        assert!(!sh(&project, "touch /usr/nurb-sbx-canary"));
        assert!(!sh(&project, "touch \"$XDG_RUNTIME_DIR/nurb-sbx-canary\""));
        assert!(sh(&project, "cat /etc/hosts > /dev/null && ls \"$HOME\" > /dev/null"));
        assert!(sh(&project, "f=$(mktemp) && rm \"$f\""));
        assert!(sh(&project, "mkdir -p \"$HOME/.codex/nurb-sbx-test\" && rmdir \"$HOME/.codex/nurb-sbx-test\""));
        std::fs::remove_dir_all(&project).ok();
        std::fs::remove_dir_all(&outside).ok();
    }

    #[test]
    fn translated_folder_names_are_hidden_but_never_the_whole_home() {
        let home = Path::new("/home/ada");
        let file = "# written by xdg-user-dirs-update\nXDG_DESKTOP_DIR=\"$HOME/\"\nXDG_DOCUMENTS_DIR=\"$HOME/Dokumente\"\nXDG_PICTURES_DIR=\"/home/ada/Bilder\"\nXDG_TEMPLATES_DIR=\"$HOME/Vorlagen\"\nXDG_MUSIC_DIR=\"/srv/music\"\n";
        assert_eq!(linux::user_dirs(file, home), [home.join("Dokumente"), home.join("Bilder")]);
    }

    #[test]
    fn private_folders_are_hidden_and_a_project_inside_one_stays_open() {
        let documents = home().unwrap().join("Documents");
        if !documents.is_dir() {
            return;
        }
        let project = documents.join(format!("nurb-sbx-{}", std::process::id()));
        std::fs::create_dir_all(&project).unwrap();
        let other = scratch("other");
        assert!(sh(&other, "test -z \"$(ls -A \"$HOME/Documents\")\""));
        assert!(sh(&project, &format!("echo hi > '{}/part.py'", project.display())));
        std::fs::remove_dir_all(&project).ok();
        std::fs::remove_dir_all(&other).ok();
    }

    #[test]
    fn the_gemini_key_is_out_of_reach() {
        // The secrets folder stays: other tests mount sandboxes in parallel, and
        // one removed between their check and bwrap's mount would fail them.
        let project = scratch("secrets");
        let secrets = crate::agents::secrets_dir().unwrap();
        std::fs::create_dir_all(&secrets).unwrap();
        let canary = secrets.join(format!("sbx-canary-{}", std::process::id()));
        std::fs::write(&canary, "key").unwrap();
        assert!(!sh(&project, &format!("cat '{}'", canary.display())));
        // A project opened at the home folder binds all of it back, but not this.
        assert!(!sh(&home().unwrap(), &format!("cat '{}'", canary.display())));
        std::fs::remove_file(&canary).ok();
        std::fs::remove_dir_all(&project).ok();
    }

    #[test]
    fn an_agent_cannot_ask_the_session_for_a_program_outside_the_sandbox() {
        // systemd-run hands a command to the user's service manager over its
        // Unix socket, and the manager starts it unconfined. The hidden folder
        // is where that command would write.
        let project = scratch("escape");
        let hidden = home().unwrap().join("Documents");
        let canary = hidden.join(format!(".nurb-sbx-escape-{}", std::process::id()));
        // Outside the sandbox the bus answers, so a refusal inside is the filter.
        let bus_here = Command::new("busctl").args(["--user", "list"]).output().is_ok_and(|out| out.status.success());
        if bus_here {
            assert!(!sh(&project, "busctl --user list"));
        }
        if hidden.is_dir() {
            sh(&project, &format!("systemd-run --user --quiet --wait --pipe touch '{}'", canary.display()));
            assert!(!canary.exists(), "a sandboxed agent started a program outside the sandbox");
        }
        assert!(sh(&project, &format!("! kill -0 {}", std::process::id())));
        std::fs::remove_dir_all(&project).ok();
    }

    #[test]
    fn killing_the_process_group_reaches_the_sandboxed_child() {
        use std::os::unix::process::CommandExt;
        let project = scratch("kill");
        let started = project.join("started");
        let marker = project.join("still-alive");
        let script = format!("touch '{}'; sleep 1; touch '{}'", started.display(), marker.display());
        let (program, args) = wrap("/bin/sh".into(), vec!["-c".into(), script], &project, &project).unwrap();
        let mut child = Command::new(program).args(args).process_group(0).spawn().unwrap();
        // Killed once it runs, as a chat is: a signal during bwrap's own setup is another test.
        let deadline = std::time::Instant::now() + std::time::Duration::from_secs(10);
        while !started.exists() {
            assert!(child.try_wait().unwrap().is_none(), "the sandbox exited before the child ran");
            assert!(std::time::Instant::now() < deadline, "the sandboxed child never started");
            std::thread::sleep(std::time::Duration::from_millis(20));
        }
        unsafe {
            libc::killpg(child.id() as i32, libc::SIGTERM);
        }
        child.wait().unwrap();
        std::thread::sleep(std::time::Duration::from_millis(1500));
        assert!(!marker.exists(), "the sandboxed child outlived killpg");
        std::fs::remove_dir_all(&project).ok();
    }
}
