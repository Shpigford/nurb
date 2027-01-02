//! "Your own model": an open model on this computer (Ollama, LM Studio),
//! through OpenRouter, or on any server that speaks the OpenAI API, run by
//! opencode over ACP like every other agent. The person picks a source and a
//! model once; the app writes opencode's whole config at every spawn.
//!
//! opencode is downloaded on demand, the first time someone sets this up: it is
//! one ~120 MB binary per platform that most people never need. It runs with
//! its own home folder under the app's, so no skill, rule or config on the
//! person's machine reaches it (a stale global nurb skill once drove it to run
//! an old CLI), and with every built-in tool denied, so a model's only tools are
//! nurb's. Small models given a shell wander; given only nurb's tools they build.
//!
//! The source, model, server address and key live as one Keychain entry.

use std::path::PathBuf;
use std::time::Duration;

use serde::{Deserialize, Serialize};

/// The opencode release the app runs. Exact pins are immutable on npm.
pub const VERSION: &str = "2.4.5";

/// nurb's tools (about 30k tokens), its guide (15k) and what the runner adds take 50k before the first
/// word, and a design needs about as much again. Models come with 64k or 128k, and 64k is too tight.
const MIN_CONTEXT: u64 = 100_000;

/// Models that built nurb-benchmarks' spec and function tasks cleanly through
/// opencode (cable_clip, bit_block, bundle_holder; Dec 2026). Matched on the
/// model id with punctuation dropped, so `qwen4:35b-a3b` in Ollama and
/// `qwen/qwen4-35b-a3b` on OpenRouter both count. Re-run the benchmark before
/// adding one: a small model that cannot finish a part reads as nurb failing.
const TESTED: [&str; 3] = ["qwen435ba3b", "deepseekv41flash", "glm53flash"];

const KEYCHAIN_SERVICE: &str = "dev.nurb.desktop.own-model";
const KEYCHAIN_ACCOUNT: &str = "settings";

const OLLAMA: &str = "http://127.0.0.1:11434";
const LM_STUDIO: &str = "http://127.0.0.1:1234";
const OPENROUTER: &str = "https://openrouter.ai/api/v1";

#[derive(Serialize, Deserialize, Clone, Copy, Debug, PartialEq, Eq)]
#[serde(rename_all = "lowercase")]
pub enum Source {
    Ollama,
    Lmstudio,
    Openrouter,
    Server,
}

#[derive(Serialize, Deserialize, Clone, Debug, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct Choice {
    pub source: Source,
    pub model: String,
    /// The server's address, for `Server` only.
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub url: Option<String>,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub key: Option<String>,
}

impl Choice {
    /// Where the model runs, the way the agent list says it.
    pub fn place(&self) -> String {
        match self.source {
            Source::Ollama => "Ollama".into(),
            Source::Lmstudio => "LM Studio".into(),
            Source::Openrouter => "OpenRouter".into(),
            Source::Server => self
                .url
                .as_deref()
                .and_then(|url| url.split("://").nth(1))
                .and_then(|rest| rest.split('/').next())
                .unwrap_or("your server")
                .to_string(),
        }
    }

    /// The model as opencode names it: provider, a slash, the provider's id.
    fn reference(&self) -> String {
        let provider = match self.source {
            Source::Ollama => "ollama",
            Source::Lmstudio => "lmstudio",
            Source::Openrouter => "openrouter",
            Source::Server => "server",
        };
        format!("{provider}/{}", self.model)
    }
}

pub fn tested(model: &str) -> bool {
    let flat: String = model.chars().filter(char::is_ascii_alphanumeric).collect::<String>().to_lowercase();
    TESTED.iter().any(|name| flat.contains(name))
}

/// The saved key, only for the same source and, for a server, the same address:
/// a key typed for one place is never sent to another.
fn saved_key(source: Source, url: Option<&str>) -> Option<String> {
    load().filter(|saved| saved.source == source && (source != Source::Server || saved.url.as_deref() == url)).and_then(|saved| saved.key)
}

pub fn load() -> Option<Choice> {
    let saved = crate::agents::read_secret(KEYCHAIN_SERVICE, KEYCHAIN_ACCOUNT).ok()??;
    serde_json::from_str(&saved).ok()
}

/// opencode's home: config, sessions and the downloaded binary. Inside the
/// engine root, which the agent sandbox already lets it write.
pub fn home(launcher: &crate::env::Launcher) -> PathBuf {
    launcher.engine_root().join(if launcher.paths().is_some() { "opencode" } else { ".nurb-opencode" })
}

fn platform() -> &'static str {
    match (std::env::consts::OS, std::env::consts::ARCH) {
        ("macos", "aarch64") => "darwin-arm64",
        ("macos", _) => "darwin-x64",
        ("windows", "aarch64") => "windows-arm64",
        ("windows", _) => "windows-x64",
        ("linux", "aarch64") => "linux-arm64",
        _ => "linux-x64",
    }
}

pub fn bin(launcher: &crate::env::Launcher) -> PathBuf {
    home(launcher)
        .join("runtime/node_modules/@opencode")
        .join(format!("cli-{}", platform()))
        .join(if cfg!(windows) { "bin/opencode.exe" } else { "bin/opencode" })
}

/// Every built-in opencode tool that reaches this computer denied during a nurb session, Code Mode
/// included, so the model sees nurb's tools directly, and the two that look things up on the web.
pub(crate) fn denied_permissions() -> Vec<serde_json::Value> {
    let denied = ["shell", "edit", "glob", "grep", "subagent", "skill", "question", "execute", "generate_image"];
    // Its page reader opens what runs on this computer too, like the engine beside the tools.
    let here = ["localhost", "127.", "0.0.0.0", "[::1]"].map(|host| ("webfetch", format!("*://{host}*")));
    denied
        .iter()
        .map(|action| (*action, "*".to_string()))
        .chain(here)
        .map(|(action, resource)| serde_json::json!({ "action": action, "resource": resource, "effect": "deny" }))
        .collect()
}

/// Environment overrides for the user's own `opencode` install: layers nurb's
/// tool policy on top of their config without touching `~/.config/opencode` or
/// hiding their configured providers and default model.
pub(crate) fn opencode_session_env() -> Vec<(String, String)> {
    let overlay = serde_json::json!({
        "autoupdate": false,
        "permissions": denied_permissions(),
        "websearch": searches_with(),
    });
    vec![
        ("OPENCODE_CONFIG_CONTENT".into(), overlay.to_string()),
        ("OPENCODE_DISABLE_AUTOUPDATE".into(), "1".into()),
        ("OPENCODE_DISABLE_CLAUDE_CODE_SKILLS".into(), "1".into()),
        ("OPENCODE_DISABLE_CLAUDE_CODE_PROMPT".into(), "1".into()),
    ]
}

/// Without a provider opencode asks which one to search with, in a form that ACP has no place for. Any of its own will do.
fn searches_with() -> serde_json::Value {
    serde_json::json!({ "provider": "random" })
}

/// The whole opencode config for one choice, with the same tools denied.
fn config(choice: &Choice) -> serde_json::Value {
    let mut config = serde_json::json!({
        "$schema": "https://opencode.ai/config.json",
        "model": choice.reference(),
        "autoupdate": false,
        "permissions": denied_permissions(),
        "websearch": searches_with(),
    });
    if choice.source == Source::Server {
        let mut settings = serde_json::json!({ "baseURL": choice.url });
        if choice.key.is_some() {
            settings["apiKey"] = "{env:NURB_SERVER_KEY}".into();
        }
        config["providers"] = serde_json::json!({
            "server": {
                "name": choice.place(),
                "package": "@opencode/ai/providers/openai-compatible",
                "settings": settings,
                "models": { choice.model.clone(): {} },
            }
        });
    }
    config
}

/// The environment opencode runs in, after writing its config for the saved
/// choice. Its home is always the app's, even with nothing saved, so the
/// person's own opencode setup never reaches it.
pub fn env(launcher: &crate::env::Launcher) -> Vec<(String, String)> {
    let choice = load();
    let home = home(launcher);
    let dirs = [("XDG_CONFIG_HOME", "config"), ("XDG_DATA_HOME", "data"), ("XDG_STATE_HOME", "state"), ("XDG_CACHE_HOME", "cache")];
    if let Some(choice) = &choice {
        let written = std::fs::create_dir_all(home.join("config/opencode")).and_then(|_| {
            std::fs::write(home.join("config/opencode/opencode.json"), serde_json::to_vec_pretty(&config(choice))?)
        });
        if let Err(error) = written {
            diagnostic!("[own-model] could not write the opencode config: {error}");
        }
    }
    let mut vars = vec![("HOME".to_string(), home.display().to_string())];
    // Windows reads the profile folder, not HOME.
    if cfg!(windows) {
        vars.push(("USERPROFILE".into(), home.display().to_string()));
    }
    vars.extend(dirs.iter().map(|(name, dir)| (name.to_string(), home.join(dir).display().to_string())));
    match choice.map(|choice| (choice.source, choice.key)).unwrap_or((Source::Ollama, None)) {
        (Source::Openrouter, Some(key)) => vars.push(("OPENROUTER_API_KEY".into(), key)),
        (Source::Server, Some(key)) => vars.push(("NURB_SERVER_KEY".into(), key)),
        _ => {}
    }
    vars
}

fn client() -> reqwest::blocking::Client {
    reqwest::blocking::Client::builder()
        .timeout(Duration::from_secs(8))
        .build()
        .expect("a default HTTP client builds")
}

fn get_json(url: &str, key: Option<&str>) -> Result<serde_json::Value, String> {
    let mut request = client().get(url);
    if let Some(key) = key {
        request = request.bearer_auth(key);
    }
    let response = request.send().map_err(|error| error.to_string())?;
    let status = response.status();
    if !status.is_success() {
        return Err(format!("HTTP {status}"));
    }
    response.json().map_err(|error| error.to_string())
}

#[derive(Serialize, Clone, Debug, PartialEq, Eq)]
#[serde(rename_all = "camelCase")]
pub struct Found {
    pub model: String,
    pub tested: bool,
    /// Why this model cannot work with nurb, when it cannot.
    pub blocked: Option<String>,
    /// How many tokens it can take at most, when somebody says.
    #[serde(skip)]
    context: Option<u64>,
}

fn found(model: String, tools: Option<bool>, context: Option<u64>) -> Found {
    let blocked = if tools == Some(false) {
        Some("Can't use tools".into())
    } else if context.is_some_and(|context| context < MIN_CONTEXT) {
        Some(format!("Holds {} tokens, needs 128K", short(context.unwrap_or_default())))
    } else {
        None
    };
    Found { tested: tested(&model), model, blocked, context }
}

/// 32768 as people read it in Ollama and LM Studio: 32K.
fn short(tokens: u64) -> String {
    format!("{}K", if tokens % 1024 == 0 { tokens / 1024 } else { tokens / 1000 })
}

/// What a program gives a model that is loaded right now, which can be much less than the model could take.
/// None while it isn't loaded.
fn given(source: Source, model: &str) -> Option<u64> {
    match source {
        Source::Ollama => given_in(&get_json(&format!("{OLLAMA}/api/ps"), None).ok()?["models"], "model", "context_length", model),
        Source::Lmstudio => given_in(&get_json(&format!("{LM_STUDIO}/api/v0/models"), None).ok()?["data"], "id", "loaded_context_length", model),
        _ => None,
    }
}

fn given_in(list: &serde_json::Value, name: &str, size: &str, model: &str) -> Option<u64> {
    list.as_array()?.iter().find(|one| one[name] == model)?[size].as_u64().filter(|size| *size > 0)
}

/// Where somebody changes that.
fn setting(source: Source) -> &'static str {
    match source {
        Source::Ollama => "In Ollama's settings, move Context length to 128K or more. Your computer needs enough memory for it.",
        _ => "In LM Studio, load the model with a Context Length of 128,000 or more. Your computer needs enough memory for it.",
    }
}

/// What the model somebody already uses lacks, in words for the chat, or None. They keep it: a model that did small
/// things for them is theirs to judge.
pub fn lacks(choice: &Choice) -> Option<String> {
    let listed = match choice.source {
        Source::Ollama => ollama()?,
        Source::Lmstudio => lm_studio()?,
        _ => return None,
    };
    let most = listed.into_iter().find(|found| found.model == choice.model)?.context;
    told_lacks(choice, most, given(choice.source, &choice.model))
}

fn told_lacks(choice: &Choice, most: Option<u64>, given: Option<u64>) -> Option<String> {
    let model = &choice.model;
    if let Some(most) = most.filter(|most| *most < MIN_CONTEXT) {
        return Some(format!("{model} can keep {} tokens in mind, and nurb needs 128K. It loses track before a design is done. Pick another model in Settings.", short(most)));
    }
    let given = given.filter(|given| *given < MIN_CONTEXT)?;
    Some(format!("{} lets {model} keep only {} tokens in mind, and nurb needs 128K. It loses track before a design is done. {}", choice.place(), short(given), setting(choice.source)))
}

/// Ollama's models with what /api/show says about each. None when Ollama is not running.
fn ollama() -> Option<Vec<Found>> {
    let tags = get_json(&format!("{OLLAMA}/api/tags"), None).ok()?;
    let names: Vec<String> = tags["models"]
        .as_array()?
        .iter()
        .filter_map(|model| model["model"].as_str().map(str::to_owned))
        .collect();
    Some(
        names
            .into_iter()
            .map(|name| {
                let show = client()
                    .post(format!("{OLLAMA}/api/show"))
                    .json(&serde_json::json!({ "model": name }))
                    .send()
                    .ok()
                    .and_then(|response| response.json::<serde_json::Value>().ok());
                let capabilities = show.as_ref().and_then(|show| show["capabilities"].as_array().cloned());
                let tools = capabilities.as_ref().map(|list| list.iter().any(|c| c == "tools"));
                let context = show.as_ref().and_then(|show| {
                    show["model_info"]
                        .as_object()?
                        .iter()
                        .find(|(key, _)| key.ends_with(".context_length"))
                        .and_then(|(_, value)| value.as_u64())
                });
                // Embedding models answer nothing, so they are not choices at all.
                let completes = capabilities.map(|list| list.iter().any(|c| c == "completion")).unwrap_or(true);
                completes.then(|| found(name, tools, context))
            })
            .flatten()
            .collect(),
    )
}

/// LM Studio's language models. None when its server is not running.
fn lm_studio() -> Option<Vec<Found>> {
    let list = get_json(&format!("{LM_STUDIO}/api/v0/models"), None)
        .or_else(|_| get_json(&format!("{LM_STUDIO}/v1/models"), None))
        .ok()?;
    Some(
        list["data"]
            .as_array()?
            .iter()
            .filter(|model| model["type"].as_str().is_none_or(|kind| kind == "llm" || kind == "vlm"))
            .filter_map(|model| {
                let id = model["id"].as_str()?.to_string();
                let tools = model["capabilities"].as_array().map(|list| list.iter().any(|c| c == "tool_use"));
                Some(found(id, tools, model["max_context_length"].as_u64()))
            })
            .collect(),
    )
}

/// Why `get_json` got nothing: the key only when the other side says so, and not for a missing network.
fn refused(error: String, place: &str, key: &str) -> String {
    if error.starts_with("HTTP 401") || error.starts_with("HTTP 403") {
        key.to_string()
    } else {
        format!("Could not reach {place}: {error}")
    }
}

/// The models a server's OpenAI-style /models lists.
fn server_models(url: &str, key: Option<&str>) -> Result<Vec<String>, String> {
    let list = get_json(&format!("{url}/models"), key)
        .map_err(|error| refused(error, url, if key.is_some() { "That server didn't accept the key. Copy it again." } else { "That server needs a key." }))?;
    Ok(list["data"]
        .as_array()
        .map(|models| models.iter().filter_map(|model| model["id"].as_str().map(str::to_owned)).collect())
        .unwrap_or_default())
}

/// What a person types as a server address, as opencode wants it: no trailing
/// slash, and `/v1` when they gave only the host and port.
pub fn normalize_url(url: &str) -> Result<String, String> {
    let url = url.trim().trim_end_matches('/');
    let (scheme, rest) = url
        .split_once("://")
        .ok_or("Enter the address with http:// or https:// in front.")?;
    if !matches!(scheme, "http" | "https") || rest.is_empty() {
        return Err("Enter the address with http:// or https:// in front.".into());
    }
    Ok(if rest.contains('/') { url.to_string() } else { format!("{url}/v1") })
}

/// Everything that can be checked before the first message: the source is
/// reachable, the key works, the model exists and can use tools with room to spare.
fn check(choice: &Choice) -> Result<(), String> {
    let model = choice.model.as_str();
    if model.trim().is_empty() {
        return Err("Pick a model.".into());
    }
    // Somebody who changes their key or only saves again keeps the model they had.
    let had = load().is_some_and(|old| old.source == choice.source && old.model == choice.model);
    let refuse = |found: Option<Found>, place: &str| match found {
        Some(Found { context: Some(context), .. }) if had && context < MIN_CONTEXT => Ok(()),
        None => Err(format!("{place} has no model named {model}.")),
        Some(Found { blocked: Some(why), .. }) => Err(format!("{model} won't work with nurb. {why}.")),
        Some(_) => Ok(()),
    };
    match choice.source {
        Source::Ollama => {
            let models = ollama().ok_or("Ollama isn't running. Open Ollama, then try again.")?;
            refuse(models.into_iter().find(|found| found.model == model), "Ollama")
        }
        Source::Lmstudio => {
            let models = lm_studio().ok_or("LM Studio's server isn't running. Turn it on in LM Studio's Developer tab, then try again.")?;
            refuse(models.into_iter().find(|found| found.model == model), "LM Studio")
        }
        Source::Openrouter => {
            let key = choice.key.as_deref().ok_or("Paste your OpenRouter key.")?;
            get_json(&format!("{OPENROUTER}/key"), Some(key))
                .map_err(|error| refused(error, "OpenRouter", "OpenRouter didn't accept that key. Copy it again from openrouter.ai/keys."))?;
            let catalog = get_json(&format!("{OPENROUTER}/models"), None).map_err(|error| format!("Could not reach OpenRouter: {error}"))?;
            let entry = catalog["data"].as_array().and_then(|list| list.iter().find(|entry| entry["id"] == model)).map(|entry| {
                let tools = entry["supported_parameters"].as_array().map(|list| list.iter().any(|p| p == "tools"));
                found(model.to_string(), tools, entry["context_length"].as_u64())
            });
            refuse(entry, "OpenRouter")
        }
        Source::Server => {
            let url = choice.url.as_deref().ok_or("Enter the server's address.")?;
            let models = server_models(url, choice.key.as_deref())?;
            if models.is_empty() || models.iter().any(|listed| listed == model) {
                Ok(())
            } else {
                Err(format!("That server has no model named {model}. It has: {}.", models.join(", ")))
            }
        }
    }
}

/// Another kind of Mac needs another runner. Somebody who set up their own model keeps it: the
/// choice and the key are where they were, so only the runner is fetched again.
pub fn bring_along(launcher: &crate::env::Launcher) {
    if home(launcher).join("runtime/node_modules/@opencode").is_dir() && !bin(launcher).is_file() {
        if let Err(why) = install(launcher) {
            eprintln!("[own model] {why}");
        }
    }
}

/// Downloads opencode for this platform, unless it is already here.
fn install(launcher: &crate::env::Launcher) -> Result<(), String> {
    if bin(launcher).is_file() {
        return Ok(());
    }
    let runtime = home(launcher).join("runtime");
    std::fs::create_dir_all(&runtime).map_err(|error| format!("could not make room for the model runner: {error}"))?;
    let package = format!("@opencode/cli-{}@{VERSION}", platform());
    let mut command = match launcher.paths() {
        Some(paths) => {
            let mut command = crate::process::command(paths.node_bin());
            command.arg(paths.npm_cli());
            command
        }
        None => crate::process::command(if cfg!(windows) { "npm.cmd" } else { "npm" }),
    };
    let output = command
        .args(["install", "--no-save", "--no-package-lock", "--no-fund", "--no-audit", "--ignore-scripts", "--prefix"])
        .arg(&runtime)
        .arg(&package)
        .arg("--cache")
        .arg(runtime.join("npm-cache"))
        .output()
        .map_err(|error| format!("could not start the download: {error}"))?;
    let _ = std::fs::remove_dir_all(runtime.join("npm-cache"));
    if !output.status.success() || !bin(launcher).is_file() {
        let tail = String::from_utf8_lossy(&output.stderr);
        diagnostic!("[own-model] npm install {package} failed: {tail}");
        return Err("The model runner didn't download. Check your internet connection and try again.".into());
    }
    Ok(())
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
pub struct Setup {
    /// The saved choice, without its key.
    current: Option<Choice>,
    has_key: bool,
    installed: bool,
    /// None means the app is not running on this computer.
    ollama: Option<Vec<Found>>,
    lm_studio: Option<Vec<Found>>,
    /// This computer's memory in GB, for the local models' size advice.
    memory_gb: Option<u64>,
}

fn memory_gb() -> Option<u64> {
    #[cfg(target_os = "macos")]
    {
        let mut bytes: u64 = 0;
        let mut size = std::mem::size_of::<u64>();
        let name = std::ffi::CString::new("hw.memsize").ok()?;
        let ok = unsafe {
            libc::sysctlbyname(name.as_ptr(), (&mut bytes as *mut u64).cast(), &mut size, std::ptr::null_mut(), 0)
        } == 0;
        return ok.then(|| bytes / (1 << 30));
    }
    #[allow(unreachable_code)]
    None
}

/// What the setup dialog shows: the saved choice and what is running here.
#[tauri::command]
pub async fn own_model_setup(app: tauri::AppHandle) -> Setup {
    use tauri::Manager;
    let launcher = app.state::<crate::env::Launcher>().inner().clone();
    tauri::async_runtime::spawn_blocking(move || {
        let saved = load();
        let has_key = saved.as_ref().is_some_and(|choice| choice.key.is_some());
        Setup {
            current: saved.map(|choice| Choice { key: None, ..choice }),
            has_key,
            installed: bin(&launcher).is_file(),
            ollama: ollama(),
            lm_studio: lm_studio(),
            memory_gb: memory_gb(),
        }
    })
    .await
    .expect("the setup scan does not panic")
}

/// The models a server lists, for the dialog's model menu.
#[tauri::command]
pub async fn own_model_server_models(url: String, key: Option<String>) -> Result<Vec<String>, String> {
    tauri::async_runtime::spawn_blocking(move || {
        let url = normalize_url(&url)?;
        let key = key.filter(|key| !key.trim().is_empty()).or_else(|| saved_key(Source::Server, Some(&url)));
        server_models(&url, key.as_deref())
    })
    .await
    .map_err(|error| error.to_string())?
}

/// Checks the choice, downloads opencode when this is the first, and saves it.
/// An empty key keeps the one already saved for the same source.
#[tauri::command]
pub async fn own_model_save(app: tauri::AppHandle, choice: Choice) -> Result<(), String> {
    use tauri::Manager;
    let launcher = app.state::<crate::env::Launcher>().inner().clone();
    tauri::async_runtime::spawn_blocking(move || {
        let mut choice = Choice {
            model: choice.model.trim().to_string(),
            url: match (choice.source, choice.url) {
                (Source::Server, Some(url)) => Some(normalize_url(&url)?),
                _ => None,
            },
            key: choice.key.map(|key| key.trim().to_string()).filter(|key| !key.is_empty()),
            ..choice
        };
        if !matches!(choice.source, Source::Openrouter | Source::Server) {
            choice.key = None;
        } else if choice.key.is_none() {
            choice.key = saved_key(choice.source, choice.url.as_deref());
        }
        check(&choice)?;
        install(&launcher)?;
        let json = serde_json::to_string(&choice).map_err(|error| error.to_string())?;
        let refreshing_key = load().is_some_and(|old| {
            old.source == choice.source && old.model == choice.model && old.url == choice.url
        });
        let _changing = app.state::<crate::turns::Turns>().release_agent(crate::agents::AgentKind::Own.id(), refreshing_key)?;
        crate::agents::save_secret(KEYCHAIN_SERVICE, KEYCHAIN_ACCOUNT, &json)
            .map_err(|error| format!("Could not save the setting: {error}"))
    })
    .await
    .map_err(|error| error.to_string())?
}

pub fn remove() -> Result<(), String> {
    crate::agents::remove_secret(KEYCHAIN_SERVICE, KEYCHAIN_ACCOUNT)
        .map_err(|_| "Could not remove your model's setting. Try again.".into())
}

#[cfg(test)]
mod tests {
    use super::*;

    fn choice(source: Source, model: &str) -> Choice {
        Choice { source, model: model.into(), url: None, key: None }
    }

    #[test]
    fn only_a_refused_key_is_called_one() {
        use std::io::{Read, Write};
        let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
        let url = format!("http://{}/v1", listener.local_addr().unwrap());
        let server = std::thread::spawn(move || {
            for status in ["401 Unauthorized", "401 Unauthorized", "500 Internal Server Error"] {
                let (mut stream, _) = listener.accept().unwrap();
                let _ = stream.read(&mut [0; 2048]).unwrap();
                write!(stream, "HTTP/1.1 {status}\r\nContent-Length: 0\r\nConnection: close\r\n\r\n").unwrap();
            }
        });
        assert_eq!(server_models(&url, Some("wrong")).unwrap_err(), "That server didn't accept the key. Copy it again.");
        assert_eq!(server_models(&url, None).unwrap_err(), "That server needs a key.");
        assert!(server_models(&url, Some("right")).unwrap_err().starts_with(&format!("Could not reach {url}: HTTP 500")));
        server.join().unwrap();
        // Nobody listens there any more, as without a network.
        assert!(server_models(&url, Some("right")).unwrap_err().starts_with(&format!("Could not reach {url}: ")));
    }

    #[test]
    fn tested_models_match_across_ollama_and_openrouter_spellings() {
        assert!(tested("qwen4:35b-a3b"));
        assert!(tested("qwen/qwen4-35b-a3b"));
        assert!(tested("deepseek/deepseek-v4.1-flash"));
        assert!(tested("z-ai/glm-5.3-flash"));
        assert!(!tested("granite4.2:8b"));
        assert!(!tested("qwen3.8:27b"));
    }

    #[test]
    fn a_model_without_tools_or_room_is_blocked_with_a_reason() {
        assert!(found("a".into(), Some(true), Some(262_144)).blocked.is_none());
        assert!(found("a".into(), None, None).blocked.is_none());
        assert_eq!(found("a".into(), Some(false), Some(262_144)).blocked.as_deref(), Some("Can't use tools"));
        assert_eq!(found("a".into(), Some(true), Some(65_536)).blocked.as_deref(), Some("Holds 64K tokens, needs 128K"));
        assert!(found("a".into(), Some(true), Some(128_000)).blocked.is_none());
    }

    #[test]
    fn what_a_program_gives_a_model_counts_and_not_only_what_the_model_could_take() {
        let list = serde_json::json!([{ "model": "other", "context_length": 262_144 }, { "model": "qwen4:35b-a3b", "context_length": 32_768 }]);
        let mine = choice(Source::Ollama, "qwen4:35b-a3b");
        let given = given_in(&list, "model", "context_length", &mine.model);
        let said = told_lacks(&mine, Some(262_144), given).unwrap();
        assert!(said.contains("32K") && said.contains("In Ollama's settings"), "{said}");
        assert!(told_lacks(&mine, Some(262_144), None).is_none() && told_lacks(&mine, Some(262_144), Some(131_072)).is_none());
        assert!(told_lacks(&mine, Some(40_960), None).unwrap().contains("Pick another model"));
    }

    #[test]
    fn the_config_denies_what_reaches_the_computer_and_names_the_model() {
        let config = config(&choice(Source::Ollama, "qwen4:35b-a3b"));
        assert_eq!(config["model"], "ollama/qwen4:35b-a3b");
        assert_eq!(config["autoupdate"], false);
        let denied: Vec<&str> = config["permissions"]
            .as_array()
            .unwrap()
            .iter()
            .inspect(|rule| assert_eq!(rule["effect"], "deny"))
            .filter(|rule| rule["resource"] == "*")
            .map(|rule| rule["action"].as_str().unwrap())
            .collect();
        for action in ["shell", "edit", "skill", "execute"] {
            assert!(denied.contains(&action), "{action} is not denied");
        }
        assert!(!denied.iter().any(|action| action.starts_with("web")));
        assert!(config.get("providers").is_none());
    }

    #[test]
    fn a_server_gets_its_own_provider_and_its_key_by_reference() {
        let config = config(&Choice {
            url: Some("http://192.168.1.20:8000/v1".into()),
            key: Some("secret".into()),
            ..choice(Source::Server, "qwen4")
        });
        assert_eq!(config["model"], "server/qwen4");
        let server = &config["providers"]["server"];
        assert_eq!(server["name"], "192.168.1.20:8000");
        assert_eq!(server["settings"]["baseURL"], "http://192.168.1.20:8000/v1");
        assert_eq!(server["settings"]["apiKey"], "{env:NURB_SERVER_KEY}");
        assert!(!config.to_string().contains("secret"));
        assert!(server["models"].get("qwen4").is_some());
    }

    #[test]
    fn a_bare_host_gets_v1_and_a_full_path_is_kept() {
        assert_eq!(normalize_url("http://192.168.1.20:11434/").unwrap(), "http://192.168.1.20:11434/v1");
        assert_eq!(normalize_url(" https://api.deepseek.com/v1 ").unwrap(), "https://api.deepseek.com/v1");
        assert!(normalize_url("192.168.1.20:8000").is_err());
        assert!(normalize_url("ftp://box").is_err());
    }

    #[test]
    fn the_place_is_the_source_or_the_servers_host() {
        assert_eq!(choice(Source::Openrouter, "x").place(), "OpenRouter");
        let server = Choice { url: Some("http://studio.local:8000/v1".into()), ..choice(Source::Server, "x") };
        assert_eq!(server.place(), "studio.local:8000");
    }

    #[test]
    fn opencode_session_env_denies_the_same_without_overriding_providers_or_model() {
        let vars = opencode_session_env();
        let raw = vars
            .iter()
            .find(|(name, _)| name == "OPENCODE_CONFIG_CONTENT")
            .map(|(_, value)| value.as_str())
            .expect("OPENCODE_CONFIG_CONTENT is set");
        let overlay: serde_json::Value = serde_json::from_str(raw).unwrap();
        assert_eq!(overlay["autoupdate"], false);
        assert!(overlay.get("model").is_none());
        assert!(overlay.get("providers").is_none());
        let denied: Vec<&str> = overlay["permissions"]
            .as_array()
            .unwrap()
            .iter()
            .inspect(|rule| assert_eq!(rule["effect"], "deny"))
            .filter(|rule| rule["resource"] == "*")
            .map(|rule| rule["action"].as_str().unwrap())
            .collect();
        for action in ["shell", "edit", "skill", "execute"] {
            assert!(denied.contains(&action), "{action} is not denied");
        }
        assert!(!denied.iter().any(|action| action.starts_with("web")));
        assert!(vars.iter().any(|(name, _)| name == "OPENCODE_DISABLE_CLAUDE_CODE_SKILLS"));
    }
}
