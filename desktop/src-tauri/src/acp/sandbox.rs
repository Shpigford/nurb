//! On macOS, Seatbelt enforces the file boundary described below. Windows and
//! Linux have no such boundary yet: agents run with the person's own access, and
//! a Windows managed-child Job only owns process lifetime (see policy.rs).
//! The macOS sandbox used to be approximated
//! in policy.rs by a shell-command parser deciding which permission requests
//! to auto-allow, and it lost by construction: bash's lexer is the spec, any
//! approximation misses shapes, and every miss was a dialog. Now the adapter
//! process (and so every command the agent runs) is spawned under a Seatbelt
//! profile: read almost anything, network allowed, write only where the app says.
//! Dialogs are gone because the kernel is the guard; a forbidden write fails
//! in the agent's own transcript instead of interrupting the user.
//!
//! No entry in the profile is user-managed. Every writable root is computed
//! at spawn time from facts the app already owns: the project the user
//! opened, the app's own data directory (or the dev checkout), the per-user
//! temp and cache trees macOS assigns, and the state directories of the
//! agents the app ships. If a future change wants a user-typed path or a
//! setting here, it is the wrong change.
// The Seatbelt profile is macOS-only; Linux builds none of it.
#![cfg_attr(target_os = "linux", allow(dead_code))]

use std::path::{Path, PathBuf};

/// On macOS, sandbox-exec applies the profile and execs the target in place.
/// Windows uses the managed child for cancellation and keeps the provider's
/// permissions. Unix process groups and Windows Jobs own all descendants.
pub(crate) fn wrap(
    program: String,
    args: Vec<String>,
    project: &Path,
    engine_root: &Path,
) -> (String, Vec<String>) {
    #[cfg(not(target_os = "macos"))]
    {
        let _ = (project, engine_root);
        return crate::process::managed_args(program, args);
    }
    #[cfg(target_os = "macos")]
    {
    let mut wrapped = vec!["-p".into(), profile(project, engine_root), program];
    wrapped.extend(args);
    ("/usr/bin/sandbox-exec".into(), wrapped)
    }
}

/// The Seatbelt profile. Later rules win, so: allow everything, deny all
/// writes, re-allow the app-derived writable roots, then shut the folders
/// macOS guards with a permission prompt and re-open the roots the agent works in.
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
        // OpenCode keeps its SQLite database, logs and OAuth tokens under XDG
        // data/state/cache rather than a single dotdir; config stays read-only.
        for dir in [".local/share/opencode", ".local/state/opencode", ".cache/opencode"] {
            rules.push_str(&format!("  (subpath {})\n", quoted(&home.join(dir))));
        }
    }
    // Respect custom XDG data/state/cache roots for OpenCode when set, even
    // before the `opencode/` subfolder exists.
    for var in ["XDG_DATA_HOME", "XDG_STATE_HOME", "XDG_CACHE_HOME"] {
        if let Some(dir) = std::env::var_os(var).filter(|value| !value.is_empty()) {
            let base = PathBuf::from(dir);
            let resolved = base.canonicalize().unwrap_or(base).join("opencode");
            rules.push_str(&format!("  (subpath {})\n", quoted(&resolved)));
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
         {readable})\n\
         {}",
        shut()
    )
}

/// The folders macOS asks the user about before any app reads them. An agent
/// left to look around (`ls ~/Documents`, a search across the home folder) set
/// off one prompt per folder in nurb's name. Its project and attachments come
/// from the app, so it never needs these, and a refused read lands in its own
/// transcript instead of a dialog.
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
pub(super) fn app_bundle() -> Option<PathBuf> {
    let exe = std::env::current_exe().ok()?.canonicalize().ok()?;
    exe.ancestors()
        .find(|dir| dir.extension().is_some_and(|ext| ext == "app"))
        .map(Path::to_path_buf)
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
    if let Some(user_dir) = temp.parent() {
        push(user_dir.join("C"));
    }
    push(temp);
    if let Some(home) = home() {
        // Tool caches (uv resolves to ~/Library/Caches, npm to ~/.npm,
        // XDG-style tools to ~/.cache) and nurb's own config.
        push(home.join("Library/Caches"));
        push(home.join(".cache"));
        push(home.join(".npm"));
        push(home.join(".config/nurb"));
    }
    roots
}

/// What stays shut whatever else is open. A file boundary holds only while a command can't
/// have somebody outside it do the work, so commands start no apps and send other apps
/// nothing. nurb opens what the person asks for itself: a link in a reply, a file, a slicer.
///
/// A board on the desk belongs to the engine, which asks the person first, so its serial
/// port and its drive are shut too, along with the service that could mount the drive in another
/// place. The terminals a command opens for itself (`/dev/ttys*`, `/dev/ptmx`) are others.
///
/// Signals go to the agent's own processes, which carry this same profile, and to nobody
/// else's. Stopping an agent is the app's, from outside.
const SHUT: &str = include_str!("shut.sb");

/// The paragraphs of `rules` that this macOS takes. One name it doesn't know, and
/// sandbox-exec would start nothing at all, so no agent would ever answer.
fn known(rules: &str) -> String {
    let takes = |rules: &str| {
        crate::process::command("/usr/bin/sandbox-exec")
            .args(["-p", &format!("(version 1)\n(allow default)\n{rules}"), "/usr/bin/true"])
            .output()
            .is_ok_and(|out| out.status.success())
    };
    if takes(rules) {
        return rules.into();
    }
    rules
        .split("\n\n")
        .filter(|rule| {
            let known = takes(rule);
            if !known {
                diagnostic!("[sandbox] this macOS doesn't know: {rule}");
            }
            known
        })
        .collect::<Vec<_>>()
        .join("\n\n")
}

fn shut() -> &'static str {
    static SHUT_HERE: std::sync::OnceLock<String> = std::sync::OnceLock::new();
    SHUT_HERE.get_or_init(|| known(SHUT))
}

/// Told to every agent, so that one asked to open something takes the way that works.
pub(crate) const OPENS_NOTHING: &str = if cfg!(target_os = "macos") {
    " Commands you run can't open apps, files, folders or web pages, and trying again changes nothing. Give a web page as a link in your reply, which the user clicks. For a slicer, the user presses the button in Print. A file you exported is in the user's Downloads folder, so say its name."
} else {
    ""
};

fn home() -> Option<PathBuf> {
    std::env::var_os("HOME").map(PathBuf::from)
}

/// A Seatbelt string literal: double-quoted, with quotes and backslashes
/// escaped ("Banana Holder" is a normal project name; quotes would be
/// pathological but must not break out of the string).
fn quoted(path: &Path) -> String {
    let escaped = path
        .display()
        .to_string()
        .replace('\\', "\\\\")
        .replace('"', "\\\"");
    format!("\"{escaped}\"")
}

/// A path made safe for use inside a Seatbelt regex literal.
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
        // OpenCode's XDG data/state dirs are writable, while its config stays read-only.
        for dir in [".local/share/opencode", ".local/state/opencode"] {
            let Some(h) = home() else { continue };
            let target = h.join(dir);
            if target.exists() {
                assert!(sh(
                    &profile,
                    &format!("mkdir -p \"$HOME/{dir}/nurb-sbx-test\" && rmdir \"$HOME/{dir}/nurb-sbx-test\"")
                ));
            }
        }
        if let Some(h) = home() {
            if h.join(".config/opencode").exists() {
                assert!(!sh(&profile, "touch \"$HOME/.config/opencode/nurb-sbx-canary\" && rm \"$HOME/.config/opencode/nurb-sbx-canary\""));
            }
            assert!(profile.contains(&quoted(&h.join(".local/share/opencode"))));
            assert!(profile.contains(&quoted(&h.join(".local/state/opencode"))));
            assert!(!profile.contains(&quoted(&h.join(".config/opencode"))));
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

    fn said(profile: &str, script: &str) -> String {
        let out = Command::new("/usr/bin/sandbox-exec").args(["-p", profile, "/bin/sh", "-c", script]).output().unwrap();
        String::from_utf8_lossy(&[out.stdout, out.stderr].concat()).into_owned()
    }

    /// Looks at names only: no port and no drive is opened, whatever is plugged in.
    #[test]
    fn a_boards_port_and_any_drive_are_shut_and_a_terminal_is_not() {
        let project = std::env::temp_dir().join(format!("nurb-sbx-dev-{}", std::process::id()));
        std::fs::create_dir_all(&project).unwrap();
        let profile = profile(&project, &project);
        assert!(sh("(version 1)(allow default)", "ls -ld /dev/disk0"));
        assert!(said(&profile, "ls -ld /dev/disk0 /dev/rdisk0").matches("not permitted").count() == 2);
        // A name that isn't there answers so in either case, and a Mac without any port has none to ask for.
        let ports = "ls /dev | grep -E '^(cu|tty)\\.' | while read p; do ls -ld /dev/$p; done 2>&1";
        let there = said("(version 1)(allow default)", ports).lines().count();
        assert_eq!(said(&profile, ports).matches("not permitted").count(), there);
        assert!(!sh(&profile, "diskutil list"));
        assert!(sh(&profile, "python3 -c 'import os; a, b = os.openpty(); os.write(b, b\"x\"); os.ttyname(b)'"));
        assert!(sh(&profile, "df / > /dev/null && mount > /dev/null"));
        std::fs::remove_dir_all(&project).ok();
    }

    #[test]
    fn a_rule_this_macos_doesnt_know_costs_that_rule_and_no_agent() {
        assert_eq!(known(SHUT), SHUT);
        let left = known("(deny lsopen)\n\n(deny something-from-the-future)\n\n(deny signal)\n(allow signal (target same-sandbox))");
        assert_eq!(left, "(deny lsopen)\n\n(deny signal)\n(allow signal (target same-sandbox))");
    }

    #[test]
    fn nothing_outside_works_for_a_command() {
        let project = std::env::temp_dir().join(format!("nurb-sbx-out-{}", uuid::Uuid::new_v4()));
        let app = project.join("Probe.app/Contents");
        std::fs::create_dir_all(app.join("MacOS")).unwrap();
        std::fs::write(app.join("Info.plist"), "<plist version=\"1.0\"><dict><key>CFBundleExecutable</key><string>probe</string><key>CFBundleIdentifier</key><string>dev.nurb.probe</string><key>LSBackgroundOnly</key><true/></dict></plist>").unwrap();
        crate::process::write_script(&app.join("MacOS/probe"), format!("#!/bin/sh\ntouch '{}/ran'\n", project.display()));
        let profile = profile(&project, &project);
        assert!(!sh(&profile, &format!("open -g '{}/Probe.app'", project.display())));
        assert!(!sh(&profile, "open https://nurb.invalid/"));
        assert!(!sh(&profile, "osascript -e 'tell application \"System Events\" to count processes'"));
        assert!(sh(&profile, "osascript -e '1 + 1'"));
        std::thread::sleep(std::time::Duration::from_secs(1));
        assert!(!project.join("ran").exists());
        std::fs::remove_dir_all(&project).ok();
    }

    #[test]
    fn a_command_stops_its_own_processes_and_nobody_elses() {
        let project = std::env::temp_dir();
        let profile = profile(&project, &project);
        let mut other = Command::new("/bin/sleep").arg("30").spawn().unwrap();
        assert!(sh("(version 1)(allow default)", &format!("kill -0 {}", other.id())));
        assert!(!sh(&profile, &format!("kill -0 {0} || kill {0}", other.id())));
        assert!(other.try_wait().unwrap().is_none());
        other.kill().unwrap();
        other.wait().unwrap();
        assert!(sh(&profile, "sleep 30 & kill $! && ! wait $!"));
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
