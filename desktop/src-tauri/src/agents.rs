//! The agents the app can host, and everything that differs between them:
//! how their ACP process starts, display name, sign-in state, and the login
//! flow.
//!
//! Codex runs through a provisioned npm adapter. Claude runs directly in stream-json. Cursor, Grok, Antigravity and OpenCode speak ACP natively. Browser sign-in shares credentials with the terminal. Antigravity can also use a separate Google AI Studio key just for nurb.

#[cfg_attr(target_os = "linux", allow(unused_imports))]
use std::io::Write;
use std::path::PathBuf;
#[cfg_attr(not(windows), allow(unused_imports))]
use std::process::{Command, Stdio};
use std::sync::Mutex;
use std::time::Duration;

#[derive(Clone, Copy, PartialEq, Eq, Debug)]
pub enum AgentKind {
    /// The user's own Claude Code CLI, driven directly (see claude.rs).
    Claude,
    Codex,
    Cursor,
    Grok,
    /// Google's Antigravity CLI, `agy`, with Google sign-in or a Gemini API key.
    Antigravity,
    /// The user's own OpenCode CLI, `opencode acp`, reusing their configured
    /// providers and credentials.
    Opencode,
    /// An open model the person picks (on this computer, through OpenRouter,
    /// or on their own server), run by opencode. Neither adapter-hosted nor
    /// found: the app downloads it on first setup (see own_model.rs).
    Own,
}

pub const ALL: [AgentKind; 7] = [
    AgentKind::Claude,
    AgentKind::Codex,
    AgentKind::Antigravity,
    AgentKind::Cursor,
    AgentKind::Grok,
    AgentKind::Opencode,
    AgentKind::Own,
];

impl AgentKind {
    pub fn parse(id: &str) -> Result<Self, String> {
        match id {
            "claude" => Ok(Self::Claude),
            "codex" => Ok(Self::Codex),
            "cursor" => Ok(Self::Cursor),
            "grok" => Ok(Self::Grok),
            "antigravity" => Ok(Self::Antigravity),
            "opencode" => Ok(Self::Opencode),
            "own" => Ok(Self::Own),
            other => Err(format!("unknown agent: {other}")),
        }
    }

    pub fn id(self) -> &'static str {
        match self {
            Self::Claude => "claude",
            Self::Codex => "codex",
            Self::Cursor => "cursor",
            Self::Grok => "grok",
            Self::Antigravity => "antigravity",
            Self::Opencode => "opencode",
            Self::Own => "own",
        }
    }

    /// The name the UI shows. "Claude", not "Claude Code": the audience is
    /// hobbyists, and the Code suffix is developer branding.
    pub fn label(self) -> &'static str {
        match self {
            Self::Claude => "Claude",
            Self::Codex => "ChatGPT",
            Self::Cursor => "Cursor",
            Self::Grok => "Grok",
            Self::Antigravity => "Antigravity",
            Self::Opencode => "OpenCode",
            Self::Own => "Your own model",
        }
    }

    /// The company a conversation goes to, which a phone names before the first send.
    pub fn maker(self) -> &'static str {
        match self {
            Self::Claude => "Anthropic",
            Self::Codex => "OpenAI",
            Self::Cursor => "Cursor",
            Self::Grok => "xAI",
            Self::Antigravity => "Google",
            Self::Opencode => "OpenCode",
            Self::Own => "the model you chose",
        }
    }

    /// Exact adapter pins for the adapter-hosted agents; both projects
    /// release weekly, so no ranges. None for the ACP-native CLIs.
    pub fn adapter(self) -> Option<&'static str> {
        match self {
            Self::Codex => Some("@agentclientprotocol/codex-acp@2.14.0"),
            Self::Claude | Self::Cursor | Self::Grok | Self::Antigravity | Self::Opencode | Self::Own => None,
        }
    }

    /// The executable name npm installs for the adapter, for spawning it out
    /// of the provisioned runtime without npx.
    pub fn adapter_bin(self) -> Option<&'static str> {
        match self {
            Self::Codex => Some("codex-acp"),
            Self::Claude | Self::Cursor | Self::Grok | Self::Antigravity | Self::Opencode | Self::Own => None,
        }
    }

    /// Binary name and the args that start ACP over stdio, for the CLIs that
    /// speak it natively. None for the adapter-hosted agents.
    pub fn native_command(self) -> Option<(&'static str, &'static [&'static str])> {
        match self {
            // The driver builds its own argv, so the pair carries the binary
            // name and nothing else.
            Self::Claude => Some(("claude", &[] as &[&str])),
            // `cursor-agent`, not `agent`: Cursor's installer links both, but
            // Grok's installer also claims `agent`, so only the long name is
            // sure to be Cursor's.
            Self::Cursor => Some(("cursor-agent", &["acp"])),
            Self::Grok => Some(("grok", &["agent", "stdio"])),
            Self::Antigravity => Some(("agy", &["acp"])),
            Self::Opencode => Some(("opencode", &["acp"])),
            Self::Codex | Self::Own => None,
        }
    }

    /// Where a native CLI actually is: the vendor installer's fixed spot
    /// first, then the user's shell PATH for Homebrew, npm and other installs. None when it is not on this
    /// machine, which is what "installed: false" means for these agents.
    pub fn native_bin(self) -> Option<PathBuf> {
        let (name, _) = self.native_command()?;
        // Claude's own installer writes one of two spots depending on its age.
        let install_dirs: &[&str] = match self {
            Self::Claude => &[".local/bin", ".claude/local"],
            // On Windows the PATH is the one the app started with, and
            // Antigravity's installer does not add itself to PATH at all, so
            // look where each installer puts the binary.
            Self::Cursor => if cfg!(windows) { &["AppData/Local/cursor-agent"] } else { &[".local/bin"] },
            Self::Grok => &[".grok/bin"],
            Self::Antigravity => if cfg!(windows) { &["AppData/Local/agy/bin"] } else { &[".local/bin"] },
            Self::Opencode => &[".opencode/bin", ".local/bin"],
            Self::Codex | Self::Own => return None,
        };
        let home = crate::env::home_dir()?;
        find_bin(name, &home, install_dirs, Some(crate::env::user_path().into()))
    }

    /// What a signed-out user needs, in the pane and the chat column.
    pub fn subscription_note(self) -> &'static str {
        match self {
            Self::Claude => "works with a Claude subscription (Pro, from $20/month)",
            Self::Codex => "works with any ChatGPT account, free or paid",
            Self::Cursor => "works with a Cursor subscription (Pro, from $20/month)",
            Self::Grok => "works with an xAI subscription (SuperGrok, from $30/month)",
            Self::Antigravity => "works with a Google account, free or with Google AI Pro for more use",
            Self::Opencode => "uses your OpenCode providers and models",
            Self::Own => "works with an open model on this computer, through OpenRouter, or on your own server",
        }
    }

    /// The vendor's one-line installer, for the "need another agent?" help.
    /// Only the native CLIs have one; the adapter-hosted pair arrive with the
    /// app and are never absent outside a broken dev machine.
    pub fn install_command(self) -> Option<&'static str> {
        self.install_command_for(cfg!(windows))
    }

    fn install_command_for(self, windows: bool) -> Option<&'static str> {
        if windows {
            return match self {
                Self::Claude => Some("irm https://claude.ai/install.ps1 | iex"),
                Self::Cursor => Some("irm 'https://cursor.com/install?win32=true' | iex"),
                Self::Grok => Some("irm https://x.ai/cli/install.ps1 | iex"),
                Self::Antigravity => Some("irm https://antigravity.google/cli/install.ps1 | iex"),
                Self::Opencode => Some("npm install -g @opencode/cli"),
                Self::Codex | Self::Own => None,
            };
        }
        match self {
            Self::Claude => Some("curl -fsSL https://claude.ai/install.sh | bash"),
            Self::Cursor => Some("curl https://cursor.com/install -fsSL | bash"),
            Self::Grok => Some("curl -fsSL https://x.ai/cli/install.sh | bash"),
            Self::Antigravity => Some("curl -fsSL https://antigravity.google/cli/install.sh | bash"),
            Self::Opencode => Some("curl -fsSL https://opencode.ai/v2/install | bash"),
            Self::Codex | Self::Own => None,
        }
    }
}

fn find_bin(
    name: &str,
    home: &std::path::Path,
    install_dirs: &[&str],
    path: Option<std::ffi::OsString>,
) -> Option<PathBuf> {
    let names: Vec<String> = if cfg!(windows) {
        [".exe", ".com", ".cmd", ".bat", ""].iter().map(|suffix| format!("{name}{suffix}")).collect()
    } else { vec![name.to_owned()] };
    let mut dirs: Vec<PathBuf> = install_dirs.iter().map(|dir| home.join(dir)).collect();
    if cfg!(windows) {
        dirs.extend([home.join("AppData/Roaming/npm"), home.join("AppData/Local/Microsoft/WindowsApps")]);
    }
    if let Some(path) = path { dirs.extend(std::env::split_paths(&path)); }
    dirs.into_iter().flat_map(|dir| names.iter().map(move |name| dir.join(name)))
        .find(|candidate| candidate.is_file())
}

#[derive(serde::Serialize)]
#[serde(rename_all = "camelCase")]
pub struct AgentStatus {
    id: &'static str,
    label: &'static str,
    /// Whether the adapter can run at all: npx on PATH in dev, the
    /// provisioned node and adapter install otherwise.
    installed: bool,
    uses_gemini_key: bool,
    /// None means the check itself failed, not signed out.
    logged_in: Option<bool>,
    /// Who is signed in (usually an email address, or a masked API key tail),
    /// when the agent's status command or credential store exposes it.
    account: Option<String>,
    /// Extra detail worth showing ("max plan"), when the check provides it.
    detail: Option<String>,
    /// What is in the way of good work although it is set up: a model of their own that holds too little.
    warning: Option<String>,
    note: &'static str,
    /// The vendor's installer command, for agents the app finds but the user
    /// installs. The rail hides uninstalled agents; the help modal uses this.
    install: Option<&'static str>,
}

#[derive(Default, PartialEq, Eq, Debug)]
struct AuthCheck {
    logged_in: Option<bool>,
    account: Option<String>,
    detail: Option<String>,
}

#[tauri::command]
pub async fn agent_statuses(app: tauri::AppHandle) -> Vec<AgentStatus> {
    use tauri::Manager;
    let launcher = app.state::<crate::env::Launcher>().inner().clone();
    let checks = ALL.map(|agent| {
        let launcher = launcher.clone();
        tauri::async_runtime::spawn_blocking(move || {
            // Your own model is always offered: setting it up is what downloads it.
            let installed = agent == AgentKind::Own || launcher.adapter_available(agent);
            let mut uses_gemini_key = false;
            let auth = match agent {
                AgentKind::Antigravity => {
                    let (status, using_key) = antigravity_status(installed, crate::gemini::key());
                    uses_gemini_key = using_key;
                    status
                }
                _ if !installed => AuthCheck::default(),
                AgentKind::Claude => driver_auth_status(),
                AgentKind::Codex => codex_auth_status(),
                AgentKind::Cursor => cursor_auth_status(agent),
                AgentKind::Grok => grok_auth_status(),
                AgentKind::Opencode => opencode_auth_status(),
                AgentKind::Own => own_model_auth_status(&launcher),
            };
            AgentStatus {
                id: agent.id(),
                label: agent.label(),
                installed,
                uses_gemini_key,
                logged_in: auth.logged_in,
                account: auth.account,
                detail: auth.detail,
                warning: if agent == AgentKind::Own { crate::own_model::load().and_then(|choice| crate::own_model::lacks(&choice)) } else { None },
                note: agent.subscription_note(),
                install: agent.install_command(),
            }
        })
    });
    let mut statuses = Vec::new();
    for (agent, check) in ALL.into_iter().zip(checks) {
        statuses.push(check.await.unwrap_or(AgentStatus {
            id: agent.id(),
            label: agent.label(),
            installed: false,
            uses_gemini_key: false,
            logged_in: None,
            account: None,
            detail: None,
            warning: None,
            note: agent.subscription_note(),
            install: agent.install_command(),
        }));
    }
    statuses
}

fn non_empty_str(value: Option<&serde_json::Value>) -> Option<String> {
    value
        .and_then(|v| v.as_str())
        .map(str::trim)
        .filter(|s| !s.is_empty())
        .map(ToOwned::to_owned)
}

/// Decodes a JWT payload without verifying signatures: this only reads the
/// local user's own display claims (such as email or plan) from their stored
/// credential file.
fn jwt_claims(token: &str) -> Option<serde_json::Value> {
    use base64::Engine;
    let payload = token.split('.').nth(1)?.trim_end_matches('=');
    let bytes = base64::engine::general_purpose::URL_SAFE_NO_PAD
        .decode(payload)
        .ok()?;
    serde_json::from_slice(&bytes).ok()
}

/// Shows just the last four characters of an API key so multiple keys can be
/// told apart without exposing anything usable.
fn mask_api_key(key: &str) -> Option<String> {
    let trimmed = key.trim();
    let chars: Vec<char> = trimmed.chars().collect();
    if chars.len() < 8 {
        return None;
    }
    let tail: String = chars[chars.len() - 4..].iter().collect();
    Some(format!("Key …{tail}"))
}

/// Removes ANSI CSI escape sequences so colored CLI output does not bleed into
/// parsed account names.
fn strip_ansi(text: &str) -> String {
    let mut out = String::with_capacity(text.len());
    let mut chars = text.chars().peekable();
    while let Some(ch) = chars.next() {
        if ch == '\x1b' && chars.peek() == Some(&'[') {
            chars.next();
            for c in chars.by_ref() {
                if ('@'..='~').contains(&c) {
                    break;
                }
            }
            continue;
        }
        out.push(ch);
    }
    out
}

/// The driver's own check: `claude auth status` exits 0 signed in and
/// non-zero signed out, and prints JSON with `--json` on the versions that
/// have it, which also carries the email and plan.
fn driver_auth_status() -> AuthCheck {
    let Some(bin) = AgentKind::Claude.native_bin() else {
        return AuthCheck::default();
    };
    let Ok(output) = crate::process::command(bin)
        .args(["auth", "status", "--json"])
        .env("PATH", crate::env::user_path())
        .output() else {
        return AuthCheck::default();
    };
    parse_claude_auth_status(&output.stdout, output.status.success())
}

fn parse_claude_auth_status(stdout: &[u8], success: bool) -> AuthCheck {
    let parsed = serde_json::from_slice::<serde_json::Value>(stdout).ok();
    let logged_in = parsed
        .as_ref()
        .and_then(|json| json.get("loggedIn"))
        .and_then(|v| v.as_bool())
        .unwrap_or(success);
    if !logged_in {
        return AuthCheck {
            logged_in: Some(false),
            ..Default::default()
        };
    }
    let account = parsed.as_ref().and_then(|json| {
        non_empty_str(json.get("email"))
            .or_else(|| non_empty_str(json.get("orgName")))
            .or_else(|| {
                (non_empty_str(json.get("authMethod")).as_deref() == Some("api_key"))
                    .then(|| "API key".to_string())
            })
    });
    let detail = parsed
        .as_ref()
        .and_then(|json| non_empty_str(json.get("subscriptionType")))
        .map(|plan| format!("{plan} plan"));
    AuthCheck {
        logged_in: Some(true),
        account,
        detail,
    }
}

fn codex_auth_status() -> AuthCheck {
    let path = auth_file(".codex");
    if !path.is_file() {
        return AuthCheck {
            logged_in: Some(false),
            ..Default::default()
        };
    }
    let Ok(bytes) = std::fs::read(&path) else {
        return AuthCheck {
            logged_in: Some(true),
            ..Default::default()
        };
    };
    parse_codex_auth_file(&bytes)
}

fn parse_codex_auth_file(bytes: &[u8]) -> AuthCheck {
    let Ok(json) = serde_json::from_slice::<serde_json::Value>(bytes) else {
        return AuthCheck {
            logged_in: Some(true),
            ..Default::default()
        };
    };
    let tokens = json.get("tokens");
    let claims = tokens
        .and_then(|t| non_empty_str(t.get("id_token")))
        .and_then(|token| jwt_claims(&token))
        .or_else(|| {
            tokens
                .and_then(|t| non_empty_str(t.get("access_token")))
                .and_then(|token| jwt_claims(&token))
        });
    let account = claims
        .as_ref()
        .and_then(|c| {
            non_empty_str(c.get("email")).or_else(|| {
                c.get("https://api.openai.com/profile")
                    .and_then(|p| non_empty_str(p.get("email")))
            })
        })
        .or_else(|| {
            non_empty_str(json.get("OPENAI_API_KEY"))
                .map(|key| mask_api_key(&key).unwrap_or_else(|| "API key".to_string()))
        });
    let detail = claims
        .as_ref()
        .and_then(|c| c.get("https://api.openai.com/auth"))
        .and_then(|auth| non_empty_str(auth.get("chatgpt_plan_type")))
        .map(|plan| format!("{plan} plan"));
    AuthCheck {
        logged_in: Some(true),
        account,
        detail,
    }
}

/// Set up means a saved model and the downloaded runner to drive it.
fn own_model_auth_status(launcher: &crate::env::Launcher) -> AuthCheck {
    match crate::own_model::load() {
        Some(choice) if crate::own_model::bin(launcher).is_file() => AuthCheck {
            logged_in: Some(true),
            account: Some(choice.model.clone()),
            detail: Some(choice.place()),
        },
        _ => AuthCheck { logged_in: Some(false), ..Default::default() },
    }
}


fn grok_auth_status() -> AuthCheck {
    let path = auth_file(".grok");
    if !path.is_file() {
        return AuthCheck {
            logged_in: Some(false),
            ..Default::default()
        };
    }
    let Ok(bytes) = std::fs::read(&path) else {
        return AuthCheck {
            logged_in: Some(true),
            ..Default::default()
        };
    };
    parse_grok_auth_file(&bytes)
}

fn parse_grok_auth_file(bytes: &[u8]) -> AuthCheck {
    let Ok(json) = serde_json::from_slice::<serde_json::Value>(bytes) else {
        return AuthCheck {
            logged_in: Some(true),
            ..Default::default()
        };
    };
    let account = extract_email_from_auth_object(&json).or_else(|| {
        json.as_object()?
            .values()
            .find_map(extract_email_from_auth_object)
    });
    AuthCheck {
        logged_in: Some(true),
        account,
        detail: None,
    }
}

fn extract_email_from_auth_object(value: &serde_json::Value) -> Option<String> {
    let obj = value.as_object()?;
    if let Some(email) = non_empty_str(obj.get("email")).filter(|s| s.contains('@')) {
        return Some(email);
    }
    if let Some(email) = obj
        .get("user")
        .and_then(|u| non_empty_str(u.get("email")))
        .filter(|s| s.contains('@'))
    {
        return Some(email);
    }
    for key in ["id_token", "access_token", "key"] {
        if let Some(email) = non_empty_str(obj.get(key))
            .and_then(|token| jwt_claims(&token))
            .and_then(|claims| non_empty_str(claims.get("email")))
            .filter(|s| s.contains('@'))
        {
            return Some(email);
        }
    }
    None
}

/// Codex and Grok keep no status subcommand worth trusting, but both write
/// `auth.json` on every login and delete it on logout, so existence is the
/// signal. (An expired token still reads as signed in; the chat's -32000
/// handling catches that honestly on first use.) Codex alone honors a HOME
/// override env var.
fn auth_file(dir: &str) -> PathBuf {
    let home = if dir == ".codex" {
        std::env::var("CODEX_HOME").map(PathBuf::from).ok()
    } else {
        None
    };
    home.unwrap_or_else(|| crate::env::home_dir().unwrap_or_default().join(dir))
        .join("auth.json")
}

/// One secret from the system credential store (the macOS Keychain, Windows
/// Credential Manager). None when there is no entry, or it is empty.
#[cfg(target_os = "macos")]
pub(crate) fn read_secret(service: &str, account: &str) -> Result<Option<String>, String> {
    let output = crate::process::command("/usr/bin/security")
        .args(["find-generic-password", "-a", account, "-s", service, "-w"])
        .output()
        .map_err(|error| format!("could not read the Keychain: {error}"))?;
    if !output.status.success() {
        // Only errSecItemNotFound means we can safely use another account.
        return if output.status.code() == Some(44) {
            Ok(None)
        } else {
            Err("Could not read the Keychain. Unlock it and try again.".into())
        };
    }
    let value = String::from_utf8(output.stdout).map_err(|_| "a saved key is not valid text".to_string())?;
    let value = value.trim();
    Ok((!value.is_empty()).then(|| value.to_owned()))
}

#[cfg(target_os = "macos")]
pub(crate) fn save_secret(service: &str, account: &str, value: &str) -> Result<(), String> {
    let value = security_interactive_argument(value)?;
    let command = format!("add-generic-password -a \"{account}\" -s \"{service}\" -w {value} -U\n");
    let mut child = crate::process::command("/usr/bin/security")
        .arg("-i")
        .stdin(Stdio::piped())
        .spawn()
        .map_err(|error| error.to_string())?;
    let write_result = child
        .stdin
        .take()
        .ok_or_else(|| "could not open macOS Keychain input".to_string())?
        .write_all(command.as_bytes());
    let status = child.wait().map_err(|error| error.to_string())?;
    write_result.map_err(|error| error.to_string())?;
    status.success().then_some(()).ok_or_else(|| "macOS Keychain did not save it".into())
}

#[cfg(target_os = "macos")]
pub(crate) fn remove_secret(service: &str, account: &str) -> Result<(), String> {
    let output = crate::process::command("/usr/bin/security")
        .args(["delete-generic-password", "-a", account, "-s", service])
        .output()
        .map_err(|error| error.to_string())?;
    (output.status.success() || matches!(read_secret(service, account), Ok(None)))
        .then_some(())
        .ok_or_else(|| "macOS Keychain did not remove it".into())
}

#[cfg(any(windows, target_os = "linux"))]
pub(crate) fn read_secret(service: &str, account: &str) -> Result<Option<String>, String> {
    let Some(bytes) = crate::credentials::read(service, account)? else { return Ok(None) };
    let value = String::from_utf8(bytes).map_err(|_| "a saved key is not valid text")?;
    let value = value.trim();
    Ok((!value.is_empty()).then(|| value.to_owned()))
}

#[cfg(any(windows, target_os = "linux"))]
pub(crate) fn save_secret(service: &str, account: &str, value: &str) -> Result<(), String> {
    security_interactive_argument(value)?;
    crate::credentials::write(service, account, value.as_bytes())
}

#[cfg(any(windows, target_os = "linux"))]
pub(crate) fn remove_secret(service: &str, account: &str) -> Result<(), String> {
    crate::credentials::delete(service, account)
}

#[cfg(not(any(windows, target_os = "macos", target_os = "linux")))]
pub(crate) fn read_secret(_service: &str, _account: &str) -> Result<Option<String>, String> { Err("No system credential store is supported on this platform".into()) }

#[cfg(not(any(windows, target_os = "macos", target_os = "linux")))]
pub(crate) fn save_secret(_service: &str, _account: &str, _value: &str) -> Result<(), String> { Err("No system credential store is supported on this platform".into()) }

#[cfg(not(any(windows, target_os = "macos", target_os = "linux")))]
pub(crate) fn remove_secret(_service: &str, _account: &str) -> Result<(), String> { Err("No system credential store is supported on this platform".into()) }

fn security_interactive_argument(value: &str) -> Result<String, String> {
    if value.contains(['\r', '\n']) {
        return Err("The key contains a line break. Paste it again on one line.".into());
    }
    Ok(format!(
        "\"{}\"",
        value.replace('\\', "\\\\").replace('"', "\\\"")
    ))
}

/// `cursor-agent status` prints "Not logged in" signed out and "Logged in as <email>"
/// signed in, with no JSON form, so the text is the signal and anything
/// unrecognizable is honestly unknown rather than guessed.
fn cursor_auth_status(kind: AgentKind) -> AuthCheck {
    let Some(bin) = kind.native_bin() else {
        return AuthCheck::default();
    };
    let Ok(output) = crate::process::command(bin)
        .arg("status")
        .env("PATH", crate::env::user_path())
        .output() else {
        return AuthCheck::default();
    };
    let text = String::from_utf8_lossy(&output.stdout);
    parse_cursor_auth_status(&text, output.status.success())
}

fn parse_cursor_auth_status(stdout: &str, success: bool) -> AuthCheck {
    let cleaned = strip_ansi(stdout);
    if cleaned.contains("Not logged in") {
        return AuthCheck {
            logged_in: Some(false),
            ..Default::default()
        };
    }
    if success && !cleaned.trim().is_empty() {
        let lower = cleaned.to_ascii_lowercase();
        let needle = "logged in as ";
        let account = lower.find(needle).and_then(|pos| {
            let rest = cleaned[pos + needle.len()..].trim_start();
            let token = rest
                .split_whitespace()
                .next()?
                .trim_end_matches(['.', ',', ';', ':']);
            (!token.is_empty()).then(|| token.to_string())
        });
        AuthCheck {
            logged_in: Some(true),
            account,
            detail: None,
        }
    } else {
        AuthCheck::default()
    }
}

fn antigravity_status(installed: bool, key: Result<Option<String>, String>) -> (AuthCheck, bool) {
    match key {
        Ok(Some(key)) => (AuthCheck {
            logged_in: Some(installed),
            account: mask_api_key(&key),
            detail: Some("Google AI Studio".into()),
        }, true),
        Ok(None) if installed => (antigravity_auth_status(), false),
        Ok(None) => (AuthCheck { logged_in: Some(false), ..Default::default() }, false),
        Err(error) => (AuthCheck { detail: Some(error), ..Default::default() }, false),
    }
}

fn parse_antigravity_login_status(text: &str, success: bool) -> Option<AuthCheck> {
    let cleaned = strip_ansi(text);
    let lower = cleaned.to_ascii_lowercase();
    if success {
        let needle = "signed in as ";
        let account = lower.find(needle).and_then(|pos| {
            let rest = cleaned[pos + needle.len()..].trim_start();
            let token = rest
                .split_whitespace()
                .next()?
                .trim_end_matches(['.', ',', ';', ':']);
            token.contains('@').then(|| token.to_string())
        });
        return Some(AuthCheck {
            logged_in: Some(true),
            account,
            detail: None,
        });
    }
    lower.contains("not signed in").then(|| AuthCheck {
        logged_in: Some(false),
        ..Default::default()
    })
}

fn parse_antigravity_models_status(text: &str, success: bool) -> AuthCheck {
    if success {
        AuthCheck {
            logged_in: Some(true),
            ..Default::default()
        }
    } else if strip_ansi(text).to_ascii_lowercase().contains("sign in") {
        AuthCheck {
            logged_in: Some(false),
            ..Default::default()
        }
    } else {
        AuthCheck::default()
    }
}

/// Antigravity 1.5.28+ has `agy login --status` (0 signed in, 1 otherwise);
/// older versions fall back to `agy models`, which exits 0 signed in and asks
/// you to sign in otherwise.
fn antigravity_auth_status() -> AuthCheck {
    let Some(bin) = AgentKind::Antigravity.native_bin() else {
        return AuthCheck::default();
    };
    antigravity_auth_status_with(&bin)
}

fn antigravity_auth_status_with(bin: &std::path::Path) -> AuthCheck {
    if let Ok(output) = crate::process::command(bin)
        .args(["login", "--status"])
        .env("PATH", crate::env::user_path())
        .stdin(Stdio::null())
        .output()
    {
        let text = format!(
            "{}{}",
            String::from_utf8_lossy(&output.stdout),
            String::from_utf8_lossy(&output.stderr)
        );
        if let Some(check) = parse_antigravity_login_status(&text, output.status.success()) {
            return check;
        }
    }
    let Ok(output) = crate::process::command(bin)
        .arg("models")
        .env("PATH", crate::env::user_path())
        .stdin(Stdio::null())
        .output() else {
        return AuthCheck::default();
    };
    let text = format!(
        "{}{}",
        String::from_utf8_lossy(&output.stdout),
        String::from_utf8_lossy(&output.stderr)
    );
    parse_antigravity_models_status(&text, output.status.success())
}

fn summarize_providers(names: &[String]) -> Option<String> {
    let mut unique: Vec<&str> = Vec::new();
    for name in names {
        let trimmed = name.trim();
        if !trimmed.is_empty() && !unique.contains(&trimmed) {
            unique.push(trimmed);
        }
    }
    match unique.len() {
        0 => None,
        1 => Some(unique[0].to_string()),
        2 => Some(format!("{}, {}", unique[0], unique[1])),
        n => Some(format!("{}, {} + {} more", unique[0], unique[1], n - 2)),
    }
}

/// Parses `opencode auth list --format json --standalone`. Returns `None` when
/// the output is not a JSON array (such as older v1 builds without `--format`).
fn parse_opencode_auth_json(stdout: &[u8]) -> Option<AuthCheck> {
    let list: Vec<serde_json::Value> = serde_json::from_slice(stdout).ok()?;
    if list.is_empty() {
        return Some(AuthCheck {
            logged_in: Some(false),
            ..Default::default()
        });
    }
    let names: Vec<String> = list
        .iter()
        .filter_map(|item| {
            non_empty_str(item.get("name")).or_else(|| non_empty_str(item.get("id")))
        })
        .collect();
    Some(AuthCheck {
        logged_in: Some(true),
        account: summarize_providers(&names),
        detail: None,
    })
}

/// Parses plain-text `opencode auth list` output from both v2 (`Provider ...`)
/// and v1 (`●  Provider oauth` / `0 credentials`).
fn parse_opencode_auth_text(text: &str, success: bool) -> AuthCheck {
    let cleaned = strip_ansi(text);
    let lower = cleaned.to_ascii_lowercase();
    if lower.contains("no authenticated integrations") || lower.contains("0 credentials") {
        return AuthCheck {
            logged_in: Some(false),
            ..Default::default()
        };
    }
    if !success {
        return AuthCheck::default();
    }
    let mut providers = Vec::new();
    for raw_line in cleaned.lines() {
        let line = raw_line.trim();
        if line.is_empty() {
            continue;
        }
        // v1 bullet lines: "●  Anthropic oauth" or "•  GitHub Copilot api"
        if let Some(rest) = line.strip_prefix('●').or_else(|| line.strip_prefix('•')) {
            let words: Vec<&str> = rest.split_whitespace().collect();
            let provider = match words.as_slice() {
                [head @ .., kind]
                    if !head.is_empty() && matches!(kind.to_ascii_lowercase().as_str(), "oauth" | "api" | "wellknown" | "env") =>
                {
                    head.join(" ")
                }
                _ => words.join(" "),
            };
            if !provider.is_empty() {
                providers.push(provider);
            }
            continue;
        }
        // Skip clack box-drawing / header / summary lines.
        if line.starts_with(['┌', '│', '└', '◇', '■', '├', '─'])
            || line.to_ascii_lowercase().starts_with("credentials")
        {
            continue;
        }
        // v2 table row: "OpenRouter  OPENROUTER_API_KEY          environment"
        if let Some(first) = line.split("  ").next().map(str::trim).filter(|s| !s.is_empty()) {
            providers.push(first.to_string());
        }
    }
    if !providers.is_empty() || lower.contains("credential") {
        AuthCheck {
            logged_in: Some(true),
            account: summarize_providers(&providers),
            detail: None,
        }
    } else {
        AuthCheck::default()
    }
}

/// OpenCode v2 supports `opencode auth list --format json --standalone`, which
/// reads the user's shared credential store without spawning a background
/// daemon. Older installs fall back to plain `opencode auth list`.
fn opencode_auth_status() -> AuthCheck {
    let Some(bin) = AgentKind::Opencode.native_bin() else {
        return AuthCheck::default();
    };
    opencode_auth_status_with(&bin)
}

fn opencode_auth_status_with(bin: &std::path::Path) -> AuthCheck {
    if let Ok(output) = crate::process::command(bin)
        .args(["auth", "list", "--format", "json", "--standalone"])
        .env("PATH", crate::env::user_path())
        .stdin(Stdio::null())
        .output()
    {
        if output.status.success() {
            if let Some(check) = parse_opencode_auth_json(&output.stdout) {
                return check;
            }
        }
    }
    let Ok(output) = crate::process::command(bin)
        .args(["auth", "list"])
        .env("PATH", crate::env::user_path())
        .stdin(Stdio::null())
        .output() else {
        return AuthCheck::default();
    };
    let text = format!(
        "{}{}",
        String::from_utf8_lossy(&output.stdout),
        String::from_utf8_lossy(&output.stderr)
    );
    parse_opencode_auth_text(&text, output.status.success())
}

/// Login children still running at app exit, killed by process group like
/// every other child the app spawns.
pub struct Logins(Mutex<Vec<i32>>);

impl Logins {
    pub fn new() -> Self {
        Self(Mutex::new(Vec::new()))
    }

    pub(crate) fn track(&self, pgid: i32) {
        self.0.lock().unwrap().push(pgid);
    }

    /// Removes `pgid` from the live list and returns whether `shutdown()`
    /// already drained it to cancel the sign-in.
    pub(crate) fn finish(&self, pgid: i32) -> bool {
        let mut live = self.0.lock().unwrap();
        let cancelled = !live.contains(&pgid);
        live.retain(|p| *p != pgid);
        cancelled
    }

    pub fn shutdown(&self) {
        for pgid in self.0.lock().unwrap().drain(..) {
            crate::process::signal_tree(pgid, crate::process::TERM);
        }
    }
}

/// Every agent ships a browser OAuth flow as a CLI subcommand that opens the
/// browser itself and exits 0 once the login lands in the shared credential
/// store. Driving those beats holding an ACP `authenticate` request pending
/// for however long a human takes in a browser.
#[tauri::command]
pub async fn agent_login(
    app: tauri::AppHandle,
    agent: String,
) -> Result<(), String> {
    use tauri::Manager;
    let kind = AgentKind::parse(&agent)?;
    login_agent(app.clone(), kind).await?;
    app.state::<crate::acp::Chats>().account_changed(kind);
    Ok(())
}

async fn login_agent(app: tauri::AppHandle, kind: AgentKind) -> Result<(), String> {
    use tauri::Manager;
    // The driver never touches credentials: the CLI owns its own sign-in, and
    // it is already installed on this Mac.
    if kind == AgentKind::Own {
        return Err("Set up your model in Settings, under Agents.".into());
    }
    if kind == AgentKind::Opencode {
        return Err("Connect a provider in your terminal with `opencode auth login`, then return to nurb.".into());
    }
    install_if_missing(kind).await?;
    // Antigravity's ACP `authenticate` works across all ACP-capable agy
    // versions, opening Google's sign-in in the browser and answering once it
    // lands in the credential store.
    if kind == AgentKind::Antigravity {
        if crate::gemini::key()?.is_some() {
            return Err("Change or remove your Google AI Studio key in Settings under Agents.".into());
        }
        return crate::acp::authenticate(app, kind, "oauth-personal").await;
    }
    let launcher = app.state::<crate::env::Launcher>();
    let (program, mut args) = launcher.adapter(kind);
    let adapter_path = launcher.adapter_path();
    // codex-acp's login spawns `codex app-server` off PATH, unlike the rest of
    // the adapter, which falls back to the copy npm installed beside it. On a
    // user's machine nothing but node is on that PATH, so the spawn fails with
    // ENOENT and the login reports only its exit code. Point it at the
    // bundled CLI. (Dev checkouts run the adapter through npx, which puts that
    // same CLI on PATH itself, which is why this only ever broke the shipped
    // app.)
    let codex_cli = match kind {
        AgentKind::Codex => launcher.paths().map(crate::env::Paths::codex_cli),
        _ => None,
    };
    match kind {
        AgentKind::Codex => args.push("login".into()),
        // Native CLIs: drop the ACP args the launcher put on, login is its
        // own subcommand. Claude's opens the browser and waits for the
        // callback with no terminal attached.
        AgentKind::Claude => args = vec!["auth".into(), "login".into()],
        AgentKind::Cursor | AgentKind::Grok => args = vec!["login".into()],
        AgentKind::Antigravity | AgentKind::Opencode | AgentKind::Own => unreachable!(),
    }
    let (pgid_tx, pgid_rx) = std::sync::mpsc::channel::<i32>();
    let done = tauri::async_runtime::spawn_blocking(move || -> Result<(), String> {
        let mut command = crate::process::command(program);
        if let Some(path) = adapter_path {
            command.env("PATH", path);
        } else if kind.native_command().is_some() {
            // A Dock-launched app has a bare PATH; the CLI needs the user's to open the browser.
            command.env("PATH", crate::env::user_path());
        }
        if let Some(cli) = codex_cli {
            command.env("CODEX_PATH", cli);
        }
        let mut child = command
            .args(&args)
            .stdin(std::process::Stdio::null())
            .stdout(std::process::Stdio::piped())
            .stderr(std::process::Stdio::piped())
            .spawn()
            .map_err(|e| format!("could not start the sign-in: {e}"))?;
        let pgid = child.id() as i32;
        let _ = pgid_tx.send(pgid);
        let handle = app.state::<Logins>();
        handle.track(pgid);
        let status = child.wait();
        let cancelled = handle.finish(pgid);
        let status = status.map_err(|e| format!("sign-in failed: {e}"))?;
        if cancelled && !status.success() {
            Err("cancelled".into())
        } else if status.success() {
            Ok(())
        } else {
            // No terminal advice: the audience is hobbyists, and the usual
            // cause is a browser tab closed before the login landed.
            Err("The sign-in did not finish. Try again, and complete the sign-in in the browser tab that opens.".into())
        }
    });
    // A human in a browser sets the pace; ten minutes is generous. On timeout
    // the process group is killed, which also unblocks the waiting thread.
    match tokio::time::timeout(Duration::from_secs(600), done).await {
        Ok(joined) => joined.map_err(|e| e.to_string())?,
        Err(_) => {
            if let Ok(pgid) = pgid_rx.try_recv() {
                crate::process::signal_tree(pgid, crate::process::TERM);
            }
            Err("The sign-in timed out. Try again.".into())
        }
    }
}

/// Stops a sign-in still waiting on the browser, so the person can start over
/// or pick a different AI.
#[tauri::command]
pub fn agent_login_cancel(logins: tauri::State<Logins>) {
    logins.shutdown();
}

/// Runs the vendor's own installer for a CLI the app finds but does not ship,
/// so nobody has to open a terminal. The installer puts the binary where
/// `native_bin` already looks.
#[tauri::command]
pub async fn agent_install(agent: String) -> Result<(), String> {
    let kind = AgentKind::parse(&agent)?;
    install_if_missing(kind).await
}

pub(crate) async fn install_if_missing(kind: AgentKind) -> Result<(), String> {
    let Some(line) = kind.install_command() else { return Ok(()) };
    if kind.native_bin().is_some() {
        return Ok(());
    }
    let failed = format!("Could not install {}. Check your internet connection and try again.", kind.label());
    let done = tauri::async_runtime::spawn_blocking(move || {
        let mut command = if cfg!(windows) {
            let mut c = crate::process::command("powershell");
            c.args(["-NoProfile", "-ExecutionPolicy", "Bypass", "-Command", line]);
            c
        } else {
            let mut c = crate::process::command("/bin/bash");
            c.args(["-c", line]);
            c
        };
        command
            .env("PATH", crate::env::user_path())
            .stdin(Stdio::null())
            .output()
            .map(|out| out.status.success() && kind.native_bin().is_some())
    });
    match tokio::time::timeout(Duration::from_secs(300), done).await {
        Ok(Ok(Ok(true))) => Ok(()),
        _ => Err(failed),
    }
}

/// Signs the agent out through its own CLI, so the next sign-in can be a different account.
/// Its idle conversations let go of their processes first: a running agent keeps the account
/// it started with, and the next turn starts a fresh one that reads the new store.
#[tauri::command]
pub async fn agent_logout(app: tauri::AppHandle, agent: String) -> Result<(), String> {
    use tauri::Manager;
    let kind = AgentKind::parse(&agent)?;
    let _changing = app.state::<crate::turns::Turns>().let_go_of(kind.id())?;
    app.state::<crate::acp::Chats>().account_changed(kind);
    tauri::async_runtime::spawn_blocking(move || logout(kind))
        .await
        .map_err(|e| e.to_string())?
}

fn logout(kind: AgentKind) -> Result<(), String> {
    let failed = || format!("Could not sign out of {}. Try again.", kind.label());
    match kind {
        // Codex's own logout deletes this file, and it is all the status check reads.
        AgentKind::Codex => match std::fs::remove_file(auth_file(".codex")) {
            Err(e) if e.kind() != std::io::ErrorKind::NotFound => Err(failed()),
            _ => Ok(()),
        },
        AgentKind::Own => crate::own_model::remove(),
        AgentKind::Opencode => Err(
            "Sign out of OpenCode providers in your terminal with `opencode auth logout`.".into(),
        ),
        AgentKind::Claude | AgentKind::Cursor | AgentKind::Grok => {
            let bin = kind.native_bin().ok_or_else(failed)?;
            let args: &[&str] = if kind == AgentKind::Claude { &["auth", "logout"] } else { &["logout"] };
            let output = crate::process::command(bin)
                .args(args)
                .env("PATH", crate::env::user_path())
                .stdin(Stdio::null())
                .output()
                .map_err(|_| failed())?;
            output.status.success().then_some(()).ok_or_else(failed)
        }
        AgentKind::Antigravity => {
            if crate::gemini::key()?.is_some() {
                return Err("Remove your Google AI Studio key in Settings under Agents.".into());
            }
            let bin = kind.native_bin().ok_or_else(failed)?;
            antigravity_logout_with(&bin)
        }
    }
}

fn antigravity_logout_with(bin: &std::path::Path) -> Result<(), String> {
    let failed = || "Could not sign out of Antigravity. Try again.".to_string();
    let output = crate::process::command(bin)
        .arg("logout")
        .env("PATH", crate::env::user_path())
        .stdin(Stdio::null())
        .output()
        .map_err(|_| failed())?;
    if output.status.success() {
        return Ok(());
    }
    let stderr = String::from_utf8_lossy(&output.stderr);
    let stdout = String::from_utf8_lossy(&output.stdout);
    if stderr.contains("unexpected argument") || stdout.contains("unexpected argument") {
        return Err(
            "This version of Antigravity can't sign out from nurb. Update Antigravity and try again."
                .into(),
        );
    }
    Err(failed())
}

#[cfg(test)]
mod tests {
    use super::AgentKind;

    #[test]
    fn keychain_input_quotes_the_key_as_one_interactive_argument() {
        assert_eq!(
            super::security_interactive_argument("dummy \\\"key"),
            Ok("\"dummy \\\\\\\"key\"".into())
        );
        assert!(super::security_interactive_argument("dummy\ncommand").is_err());
    }

    #[test]
    fn agent_ids_roundtrip() {
        for agent in super::ALL {
            assert_eq!(AgentKind::parse(agent.id()), Ok(agent));
        }
        assert!(AgentKind::parse("unknown").is_err());
    }

    /// Every agent starts one way or the other, never both: an npm adapter
    /// the app provisions, or a native CLI the app only finds.
    #[test]
    fn each_agent_is_adapter_hosted_or_native() {
        for agent in super::ALL.into_iter().filter(|agent| *agent != AgentKind::Own) {
            assert_eq!(agent.adapter().is_some(), agent.native_command().is_none());
            assert_eq!(agent.adapter().is_some(), agent.adapter_bin().is_some());
        }
    }

    /// A native CLI the app only finds is one the user installs, so the Add
    /// an agent dialog needs its installer on every platform, or the row has
    /// nothing to click (issue #569: Cursor and Antigravity on Windows).
    #[test]
    fn every_native_agent_has_an_installer_on_each_platform() {
        for agent in super::ALL.into_iter().filter(|agent| agent.native_command().is_some()) {
            for windows in [false, true] {
                let command = agent.install_command_for(windows);
                assert!(command.is_some(), "{} has no installer (windows: {windows})", agent.id());
                assert_eq!(command.unwrap().contains("| bash"), !windows);
            }
        }
    }

    #[test]
    fn adapter_runtime_manifest_and_lock_match_the_spawn_pins() {
        let manifest: serde_json::Value =
            serde_json::from_str(include_str!("../../adapter-runtime/package.json")).unwrap();
        let lock: serde_json::Value =
            serde_json::from_str(include_str!("../../adapter-runtime/package-lock.json")).unwrap();
        let locked = &lock["packages"][""]["dependencies"];

        for agent in super::ALL {
            let Some(adapter) = agent.adapter() else {
                continue;
            };
            let (package, version) = adapter.rsplit_once('@').unwrap();
            assert_eq!(manifest["dependencies"][package], version);
            assert_eq!(locked[package], version);
        }
    }

    /// Grok's installer links `~/.local/bin/agent` to Grok, so a machine
    /// with only that name has no Cursor; Cursor's installer always adds
    /// `cursor-agent` beside it.
    #[test]
    fn cursor_is_found_by_its_own_name_not_groks_agent_alias() {
        let home = std::env::temp_dir().join(format!("nurb-cursor-bin-{}", std::process::id()));
        let bin = home.join(".local/bin");
        std::fs::create_dir_all(&bin).unwrap();
        std::fs::write(bin.join("agent"), b"").unwrap();
        let (name, _) = AgentKind::Cursor.native_command().unwrap();
        assert_eq!(super::find_bin(name, &home, &[".local/bin"], None), None);

        std::fs::write(bin.join("cursor-agent"), b"").unwrap();
        assert_eq!(
            super::find_bin(name, &home, &[".local/bin"], None),
            Some(bin.join("cursor-agent"))
        );
        std::fs::remove_dir_all(home).unwrap();
    }

    /// Homebrew's cask puts claude in /opt/homebrew/bin, outside every
    /// installer spot, so it is found through the PATH the shell reports.
    #[test]
    #[cfg(unix)]
    fn a_cli_outside_the_installer_spots_is_found_on_the_path() {
        let root = std::env::temp_dir().join(format!("nurb-brew-bin-{}", std::process::id()));
        let (home, brew) = (root.join("home"), root.join("homebrew/bin"));
        std::fs::create_dir_all(&home).unwrap();
        std::fs::create_dir_all(&brew).unwrap();
        std::fs::write(brew.join("claude"), b"").unwrap();
        let path = format!("/usr/bin:{}", brew.display());
        assert_eq!(
            super::find_bin("claude", &home, &[".local/bin", ".claude/local"], Some(path.into())),
            Some(brew.join("claude"))
        );
        std::fs::remove_dir_all(root).unwrap();
    }

    #[test]
    #[cfg(windows)]
    fn windows_cli_lookup_preserves_path_spaces_and_finds_exe_or_cmd() {
        let root = std::env::temp_dir().join(format!("nurb cli lookup {}", uuid::Uuid::new_v4()));
        let home = root.join("home");
        let bin = root.join("tools with spaces");
        std::fs::create_dir_all(&bin).unwrap();
        let path = std::env::join_paths([root.join("empty"), bin.clone()]).unwrap();
        for name in ["claude.cmd", "claude.exe"] {
            std::fs::write(bin.join(name), b"").unwrap();
            assert_eq!(super::find_bin("claude", &home, &[], Some(path.clone())), Some(bin.join(name)));
        }
        std::fs::remove_dir_all(root).unwrap();
    }

    /// `agent_login` hands Codex a CODEX_PATH pointing at `.bin/codex`, which
    /// only exists because the adapter depends on a Codex CLI that installs
    /// under that name. An adapter bump that dropped it would put the login
    /// back on the bare PATH lookup that broke it.
    #[test]
    fn the_codex_adapter_installs_the_cli_its_login_is_pointed_at() {
        let lock: serde_json::Value =
            serde_json::from_str(include_str!("../../adapter-runtime/package-lock.json")).unwrap();
        let codex = &lock["packages"]["node_modules/@openai/codex"];
        assert!(codex["bin"]["codex"].is_string(), "no codex bin: {codex}");
    }

    fn fake_jwt(claims: serde_json::Value) -> String {
        use base64::Engine;
        let header = base64::engine::general_purpose::URL_SAFE_NO_PAD.encode(r#"{"alg":"RS256"}"#);
        let payload =
            base64::engine::general_purpose::URL_SAFE_NO_PAD.encode(claims.to_string().as_bytes());
        format!("{header}.{payload}.sig")
    }

    #[test]
    fn claude_auth_status_surfaces_email_and_plan_only_when_signed_in() {
        let signed_in = br#"{"loggedIn":true,"email":"maker@example.com","subscriptionType":"max"}"#;
        assert_eq!(
            super::parse_claude_auth_status(signed_in, true),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("maker@example.com".into()),
                detail: Some("max plan".into()),
            }
        );

        let signed_out = br#"{"loggedIn":false,"email":"stale@example.com","subscriptionType":"pro"}"#;
        assert_eq!(
            super::parse_claude_auth_status(signed_out, false),
            super::AuthCheck {
                logged_in: Some(false),
                account: None,
                detail: None,
            }
        );

        let api_key = br#"{"loggedIn":true,"authMethod":"api_key"}"#;
        assert_eq!(
            super::parse_claude_auth_status(api_key, true),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("API key".into()),
                detail: None,
            }
        );
    }

    #[test]
    fn codex_auth_file_reads_jwt_email_and_plan_or_masked_api_key() {
        let id_token = fake_jwt(serde_json::json!({
            "email": "codex@example.com",
            "https://api.openai.com/auth": { "chatgpt_plan_type": "pro" }
        }));
        let oauth = serde_json::json!({
            "OPENAI_API_KEY": null,
            "tokens": { "id_token": id_token }
        });
        assert_eq!(
            super::parse_codex_auth_file(oauth.to_string().as_bytes()),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("codex@example.com".into()),
                detail: Some("pro plan".into()),
            }
        );

        let api_key = serde_json::json!({ "OPENAI_API_KEY": "sk-proj-examplekey9876" });
        assert_eq!(
            super::parse_codex_auth_file(api_key.to_string().as_bytes()),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("Key …9876".into()),
                detail: None,
            }
        );
    }

    #[test]
    fn cursor_auth_status_strips_ansi_and_extracts_account() {
        assert_eq!(
            super::parse_cursor_auth_status("\x1b[32m✓\x1b[0m Logged in as maker@example.com\n", true),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("maker@example.com".into()),
                detail: None,
            }
        );
        assert_eq!(
            super::parse_cursor_auth_status("Not logged in\n", false),
            super::AuthCheck {
                logged_in: Some(false),
                account: None,
                detail: None,
            }
        );
        assert_eq!(
            super::parse_cursor_auth_status("Authenticated\n", true),
            super::AuthCheck {
                logged_in: Some(true),
                account: None,
                detail: None,
            }
        );
    }

    #[test]
    fn grok_auth_file_extracts_email_from_nested_provider_entry_or_jwt() {
        let direct = serde_json::json!({
            "https://accounts.x.ai/sign-in": { "email": "grok@example.com", "key": "opaque" }
        });
        assert_eq!(
            super::parse_grok_auth_file(direct.to_string().as_bytes()),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("grok@example.com".into()),
                detail: None,
            }
        );

        let jwt = fake_jwt(serde_json::json!({ "email": "oidc@example.com" }));
        let nested_jwt = serde_json::json!({
            "https://accounts.x.ai/sign-in": { "id_token": jwt }
        });
        assert_eq!(
            super::parse_grok_auth_file(nested_jwt.to_string().as_bytes()),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("oidc@example.com".into()),
                detail: None,
            }
        );
    }

    #[test]
    fn mask_api_key_keeps_only_the_tail_and_skips_short_keys() {
        assert_eq!(super::mask_api_key("AIzaSyDummyKeyValue4x9Q"), Some("Key …4x9Q".into()));
        assert_eq!(super::mask_api_key("short"), None);
    }

    #[test]
    fn antigravity_shows_only_the_saved_key_tail_and_never_guesses_on_read_errors() {
        let (status, using_key) = super::antigravity_status(true, Ok(Some("fake-key-1234".into())));
        assert!(using_key);
        assert_eq!(status.logged_in, Some(true));
        assert_eq!(status.account.as_deref(), Some("Key …1234"));
        assert_eq!(status.detail.as_deref(), Some("Google AI Studio"));
        let (locked, _) = super::antigravity_status(true, Err("locked".into()));
        assert_eq!(locked.logged_in, None);
        assert_eq!(locked.detail.as_deref(), Some("locked"));
        assert_eq!(super::antigravity_status(false, Ok(None)).0.logged_in, Some(false));
    }

    #[test]
    fn antigravity_login_status_extracts_account_and_falls_back_on_older_cli() {
        assert_eq!(
            super::parse_antigravity_login_status("Signed in as maker@example.com.\n", true),
            Some(super::AuthCheck {
                logged_in: Some(true),
                account: Some("maker@example.com".into()),
                detail: None,
            })
        );
        assert_eq!(
            super::parse_antigravity_login_status("Signed in as maker@example.com (Google AI Pro).\n", true),
            Some(super::AuthCheck {
                logged_in: Some(true),
                account: Some("maker@example.com".into()),
                detail: None,
            })
        );
        assert_eq!(
            super::parse_antigravity_login_status("Signed in.\n", true),
            Some(super::AuthCheck {
                logged_in: Some(true),
                account: None,
                detail: None,
            })
        );
        assert_eq!(
            super::parse_antigravity_login_status("Signed in via Gemini API key (AIza...1234).\n", true),
            Some(super::AuthCheck {
                logged_in: Some(true),
                account: None,
                detail: None,
            })
        );
        assert_eq!(
            super::parse_antigravity_login_status("Error: not signed in; run 'agy login' to sign in\n", false),
            Some(super::AuthCheck {
                logged_in: Some(false),
                account: None,
                detail: None,
            })
        );
        // Older agy binaries reject `login`, signalling fallback to `agy models`.
        assert_eq!(
            super::parse_antigravity_login_status(
                "Error: unexpected argument \"login\".\nPrompts are read only from -p/--print.\n",
                false
            ),
            None
        );
        assert_eq!(super::parse_antigravity_login_status("network unreachable\n", false), None);
    }

    #[test]
    fn antigravity_models_status_matches_sign_in_case_insensitively() {
        assert_eq!(
            super::parse_antigravity_models_status("gemini-4-neon-medium\n", true),
            super::AuthCheck {
                logged_in: Some(true),
                account: None,
                detail: None,
            }
        );
        assert_eq!(
            super::parse_antigravity_models_status("Error: Please Sign In to view available models.\n", false),
            super::AuthCheck {
                logged_in: Some(false),
                account: None,
                detail: None,
            }
        );
        assert_eq!(
            super::parse_antigravity_models_status("Error: connection reset\n", false),
            super::AuthCheck::default()
        );
    }

    #[cfg(unix)]
    fn write_fake_agy(dir: &std::path::Path, name: &str, body: &str) -> std::path::PathBuf {
        std::fs::create_dir_all(dir).unwrap();
        let path = dir.join(name);
        crate::process::write_script(&path, format!("#!/bin/sh\n{body}\n"));
        path
    }

    #[test]
    #[cfg(unix)]
    fn antigravity_auth_status_prefers_login_status_and_falls_back_to_models() {
        let dir = std::env::temp_dir().join(format!("nurb-agy-status-{}", std::process::id()));
        let call_log = dir.join("calls.log");

        // Modern agy 1.5.28+: `login --status` answers directly without running `models`.
        let modern_in = write_fake_agy(
            &dir,
            "agy-modern-in",
            &format!(
                r#"echo "$*" >> '{log}'
if [ "$1" = "login" ] && [ "$2" = "--status" ]; then
  echo "Signed in as maker@example.com."
  exit 0
fi
exit 99"#,
                log = call_log.display()
            ),
        );
        assert_eq!(
            super::antigravity_auth_status_with(&modern_in),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("maker@example.com".into()),
                detail: None,
            }
        );
        assert_eq!(std::fs::read_to_string(&call_log).unwrap().trim(), "login --status");

        let modern_out = write_fake_agy(
            &dir,
            "agy-modern-out",
            r#"if [ "$1" = "login" ] && [ "$2" = "--status" ]; then
  echo "Error: not signed in; run 'agy login' to sign in" >&2
  exit 1
fi
exit 99"#,
        );
        assert_eq!(
            super::antigravity_auth_status_with(&modern_out),
            super::AuthCheck {
                logged_in: Some(false),
                account: None,
                detail: None,
            }
        );

        // Older agy: `login --status` fails as unexpected argument, falling back to `models`.
        let legacy_log = dir.join("legacy.log");
        let legacy_in = write_fake_agy(
            &dir,
            "agy-legacy-in",
            &format!(
                r#"echo "$*" >> '{log}'
if [ "$1" = "login" ]; then
  echo 'Error: unexpected argument "login".' >&2
  exit 2
fi
if [ "$1" = "models" ]; then
  echo "gemini-4-neon-medium"
  exit 0
fi
exit 1"#,
                log = legacy_log.display()
            ),
        );
        assert_eq!(
            super::antigravity_auth_status_with(&legacy_in),
            super::AuthCheck {
                logged_in: Some(true),
                account: None,
                detail: None,
            }
        );
        assert_eq!(
            std::fs::read_to_string(&legacy_log).unwrap().lines().collect::<Vec<_>>(),
            vec!["login --status", "models"]
        );

        let legacy_out = write_fake_agy(
            &dir,
            "agy-legacy-out",
            r#"if [ "$1" = "login" ]; then
  echo 'Error: unexpected argument "login".' >&2
  exit 2
fi
echo "Error: Please sign in to view available models." >&2
exit 1"#,
        );
        assert_eq!(
            super::antigravity_auth_status_with(&legacy_out),
            super::AuthCheck {
                logged_in: Some(false),
                account: None,
                detail: None,
            }
        );

        std::fs::remove_dir_all(&dir).ok();
    }

    #[test]
    #[cfg(unix)]
    fn antigravity_logout_runs_agy_logout_and_explains_older_binaries() {
        let dir = std::env::temp_dir().join(format!("nurb-agy-logout-{}", std::process::id()));
        let call_log = dir.join("calls.log");

        let ok_bin = write_fake_agy(
            &dir,
            "agy-logout-ok",
            &format!(
                r#"echo "$*" > '{log}'
exit 0"#,
                log = call_log.display()
            ),
        );
        assert_eq!(super::antigravity_logout_with(&ok_bin), Ok(()));
        assert_eq!(std::fs::read_to_string(&call_log).unwrap().trim(), "logout");

        let old_bin = write_fake_agy(
            &dir,
            "agy-logout-old",
            r#"echo 'Error: unexpected argument "logout".' >&2
exit 2"#,
        );
        let old_err = super::antigravity_logout_with(&old_bin).unwrap_err();
        assert!(old_err.contains("Update Antigravity"), "{old_err}");

        let fail_bin = write_fake_agy(
            &dir,
            "agy-logout-fail",
            r#"echo 'Error: keyring unavailable' >&2
exit 1"#,
        );
        assert_eq!(
            super::antigravity_logout_with(&fail_bin),
            Err("Could not sign out of Antigravity. Try again.".into())
        );

        std::fs::remove_dir_all(&dir).ok();
    }

    #[test]
    fn opencode_is_found_in_opencode_bin_and_local_bin() {
        let home = std::env::temp_dir().join(format!("nurb-opencode-bin-{}", std::process::id()));
        let (name, args) = AgentKind::Opencode.native_command().unwrap();
        assert_eq!(name, "opencode");
        assert_eq!(args, &["acp"]);

        let local_bin = home.join(".local/bin");
        std::fs::create_dir_all(&local_bin).unwrap();
        std::fs::write(local_bin.join("opencode"), b"").unwrap();
        assert_eq!(
            super::find_bin(name, &home, &[".opencode/bin", ".local/bin"], None),
            Some(local_bin.join("opencode"))
        );

        let opencode_bin = home.join(".opencode/bin");
        std::fs::create_dir_all(&opencode_bin).unwrap();
        std::fs::write(opencode_bin.join("opencode"), b"").unwrap();
        assert_eq!(
            super::find_bin(name, &home, &[".opencode/bin", ".local/bin"], None),
            Some(opencode_bin.join("opencode"))
        );

        std::fs::remove_dir_all(home).ok();
    }

    #[test]
    fn opencode_auth_json_parses_empty_and_connected_providers() {
        assert_eq!(
            super::parse_opencode_auth_json(b"[]"),
            Some(super::AuthCheck {
                logged_in: Some(false),
                account: None,
                detail: None,
            })
        );
        let one = br#"[{"id":"openrouter","name":"OpenRouter","connections":[{"type":"env"}]}]"#;
        assert_eq!(
            super::parse_opencode_auth_json(one),
            Some(super::AuthCheck {
                logged_in: Some(true),
                account: Some("OpenRouter".into()),
                detail: None,
            })
        );
        let many = br#"[{"id":"anthropic","name":"Anthropic"},{"id":"openai","name":"OpenAI"},{"id":"openrouter","name":"OpenRouter"}]"#;
        assert_eq!(
            super::parse_opencode_auth_json(many),
            Some(super::AuthCheck {
                logged_in: Some(true),
                account: Some("Anthropic, OpenAI + 1 more".into()),
                detail: None,
            })
        );
        assert_eq!(super::parse_opencode_auth_json(b"not json"), None);
    }

    #[test]
    fn opencode_auth_text_parses_v1_and_v2_output() {
        assert_eq!(
            super::parse_opencode_auth_text("No authenticated integrations\n", true),
            super::AuthCheck {
                logged_in: Some(false),
                account: None,
                detail: None,
            }
        );
        assert_eq!(
            super::parse_opencode_auth_text(
                "┌  Credentials ~/.local/share/opencode/auth.json\n│\n└  0 credentials\n",
                true,
            ),
            super::AuthCheck {
                logged_in: Some(false),
                account: None,
                detail: None,
            }
        );
        assert_eq!(
            super::parse_opencode_auth_text(
                "\x1b[32m●\x1b[0m  GitHub Copilot oauth\n●  OpenAI api\n└  2 credentials\n",
                true,
            ),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("GitHub Copilot, OpenAI".into()),
                detail: None,
            }
        );
        assert_eq!(
            super::parse_opencode_auth_text("OpenRouter  OPENROUTER_API_KEY          environment\n", true),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("OpenRouter".into()),
                detail: None,
            }
        );
        assert_eq!(
            super::parse_opencode_auth_text("Error: database locked\n", false),
            super::AuthCheck::default()
        );
    }

    #[test]
    #[cfg(unix)]
    fn opencode_auth_status_prefers_json_standalone_and_falls_back_to_plain_list() {
        let dir = std::env::temp_dir().join(format!("nurb-opencode-status-{}", std::process::id()));
        let call_log = dir.join("calls.log");

        // Modern v2 opencode: `auth list --format json --standalone` answers directly.
        let v2_in = write_fake_agy(
            &dir,
            "opencode-v2-in",
            &format!(
                r#"echo "$*" >> '{log}'
if [ "$1" = "auth" ] && [ "$2" = "list" ] && [ "$3" = "--format" ]; then
  echo '[{{"id":"anthropic","name":"Anthropic"}}]'
  exit 0
fi
exit 99"#,
                log = call_log.display()
            ),
        );
        assert_eq!(
            super::opencode_auth_status_with(&v2_in),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("Anthropic".into()),
                detail: None,
            }
        );
        assert_eq!(
            std::fs::read_to_string(&call_log).unwrap().trim(),
            "auth list --format json --standalone"
        );

        let v2_out = write_fake_agy(
            &dir,
            "opencode-v2-out",
            r#"if [ "$1" = "auth" ] && [ "$2" = "list" ] && [ "$3" = "--format" ]; then
  echo '[]'
  exit 0
fi
exit 99"#,
        );
        assert_eq!(
            super::opencode_auth_status_with(&v2_out),
            super::AuthCheck {
                logged_in: Some(false),
                account: None,
                detail: None,
            }
        );

        // Older v1 opencode: rejects --format/--standalone and falls back to plain `auth list`.
        let v1_log = dir.join("v1.log");
        let v1_in = write_fake_agy(
            &dir,
            "opencode-v1-in",
            &format!(
                r#"echo "$*" >> '{log}'
if [ "$3" = "--format" ]; then
  echo "Unknown flag: --format" >&2
  exit 1
fi
echo "┌  Credentials ~/.local/share/opencode/auth.json"
echo "●  Anthropic oauth"
echo "└  1 credential"
exit 0"#,
                log = v1_log.display()
            ),
        );
        assert_eq!(
            super::opencode_auth_status_with(&v1_in),
            super::AuthCheck {
                logged_in: Some(true),
                account: Some("Anthropic".into()),
                detail: None,
            }
        );
        assert_eq!(
            std::fs::read_to_string(&v1_log).unwrap().lines().collect::<Vec<_>>(),
            vec!["auth list --format json --standalone", "auth list"]
        );

        std::fs::remove_dir_all(&dir).ok();
    }

    #[test]
    #[cfg(windows)]
    fn windows_adapter_entries_match_the_pinned_packages() {
        let lock: serde_json::Value = serde_json::from_str(include_str!("../../adapter-runtime/package-lock.json")).unwrap();
        let paths = crate::env::Paths::new(std::env::temp_dir().join("nurb runtime"));
        for agent in [AgentKind::Codex] {
            let (package, _) = agent.adapter().unwrap().rsplit_once('@').unwrap();
            let folder = format!("node_modules/{package}");
            let script = lock["packages"][&folder]["bin"][agent.adapter_bin().unwrap()].as_str().unwrap();
            assert_eq!(paths.adapter_script(agent), paths.adapters().join(folder).join(script));
        }
        let codex = &lock["packages"]["node_modules/@openai/codex"];
        assert!(codex["optionalDependencies"]["@openai/codex-win32-x64"].is_string());
        assert!(lock["packages"]["node_modules/@openai/codex-win32-x64"]["os"].as_array().unwrap().contains(&serde_json::json!("win32")));
    }
}
