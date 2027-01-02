//! What the chat column runs on: the model, effort and speed the user picked, and the
//! last lists the agent offered, both per agent.
//!
//! Nothing is stored until the user chooses something. That matters: Claude
//! Code already picks by plan (Sonnet 5 on a Pro subscription, Opus 5 on Max),
//! and an app that hardcoded a model would either spend a Max user's plan on
//! the cheaper one or spend a Pro user's on the dearer. An empty store means
//! "whatever the agent would have run on its own".
//!
//! The option lists are cached because a part's chat has no adapter until its
//! first message, and the picker has to draw before then.

use std::collections::HashMap;
use std::fs;
use std::path::Path;
use std::sync::{Mutex, MutexGuard};

use serde::{Deserialize, Serialize};

use crate::kept::KeptFile;

/// The option categories the picker draws, in the order they are applied: the
/// model leads, because the effort list an agent offers depends on it.
///
/// Categories, not option ids, because the ids are per agent and picking by id
/// silently drops agents that name the same thing differently: Claude calls its
/// effort option `effort`, Codex calls it `reasoning_effort`, and both tag it
/// `thought_level`. Grok does not advertise config options at all: it puts
/// models on initialize `_meta.modelState` and effort under vendor session
/// config as category `mode`, and the picker maps that onto `thought_level`.
/// Fast mode rides last, under a category the app names itself: Codex tags it
/// `model_config`, a bucket other switches could share, and Claude's driver
/// has no ACP list at all. Grok offers no fast mode, so it never gets the row.
/// Everything else an adapter offers (permission mode, Codex's collaboration
/// mode, a subagent picker) stays session-local.
pub const SHOWN: [&str; 3] = ["model", "thought_level", "fast"];

/// One select the picker draws, flattened out of ACP's `SessionConfigOption`
/// so the cache and the webview share a shape. The category is the stable key
/// across agents; the id is what `session/set_config_option` wants back.
#[derive(Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ConfigRow {
    pub id: String,
    /// Defaulted so that changing this shape costs a stale cache and not the
    /// user's actual picks: without it one unreadable row fails the whole file.
    #[serde(default)]
    pub category: String,
    pub name: String,
    pub value: String,
    pub options: Vec<ConfigChoice>,
}

#[derive(Serialize, Deserialize, Clone)]
#[serde(rename_all = "camelCase")]
pub struct ConfigChoice {
    pub value: String,
    pub name: String,
    #[serde(default, skip_serializing_if = "Option::is_none")]
    pub description: Option<String>,
}

#[derive(Serialize, Deserialize, Clone, Default)]
#[serde(rename_all = "camelCase")]
struct AgentPrefs {
    /// Category to chosen value, for the categories in [`SHOWN`].
    #[serde(default)]
    chosen: HashMap<String, String>,
    #[serde(default)]
    rows: Vec<ConfigRow>,
    /// Grok's effort choices vary by model. Keeping each flattened row set lets
    /// a fresh chat rebuild the effort menu before an adapter exists.
    #[serde(default)]
    model_rows: HashMap<String, Vec<ConfigRow>>,
    /// The model from the agent's own settings that the person was told their account doesn't have.
    #[serde(default, skip_serializing_if = "String::is_empty")]
    told_missing: String,
}

/// A reopened Antigravity conversation knows only its own model, so its list
/// is not what Antigravity offers and must never stand in for it.
fn narrowed(agent: &str, rows: &[ConfigRow]) -> bool {
    agent == "antigravity"
        && rows
            .iter()
            .any(|row| row.category == "model" && row.options.len() < 2)
}

pub struct PrefStore {
    file: KeptFile,
    agents: Mutex<HashMap<String, AgentPrefs>>,
    /// Who answers a new part. The window decides and says so here.
    default_agent: Mutex<String>,
}

const DEFAULT_AGENT: &str = "default-agent";

#[tauri::command]
pub fn set_default_agent(prefs: tauri::State<PrefStore>, agent: String) -> Result<(), String> {
    let agent = crate::agents::AgentKind::parse(&agent)?;
    prefs.set_default_agent(agent.id());
    Ok(())
}

impl PrefStore {
    pub fn load(dir: &Path) -> Self {
        let (file, mut agents) = KeptFile::open::<HashMap<String, AgentPrefs>>(dir.join("agent-config.json"));
        drop_narrowed(&mut agents);
        let default_agent = fs::read_to_string(dir.join(DEFAULT_AGENT))
            .ok()
            .filter(|agent| crate::agents::AgentKind::parse(agent).is_ok())
            .unwrap_or_else(|| "codex".into());
        Self {
            file,
            agents: Mutex::new(agents),
            default_agent: Mutex::new(default_agent),
        }
    }

    pub fn default_agent(&self) -> String {
        self.default_agent.lock().unwrap().clone()
    }

    fn set_default_agent(&self, agent: &str) {
        let mut now = self.default_agent.lock().unwrap();
        if *now != agent {
            *now = agent.into();
            let _ = fs::write(self.file.beside(DEFAULT_AGENT), agent);
        }
    }

    /// The user's picks as (category, value), in [`SHOWN`] order, to apply to a
    /// new session.
    pub fn chosen(&self, agent: &str) -> Vec<(String, String)> {
        let agents = self.agents();
        let Some(prefs) = agents.get(agent) else {
            return Vec::new();
        };
        SHOWN
            .iter()
            .filter_map(|category| {
                prefs
                    .chosen
                    .get(*category)
                    .map(|value| ((*category).to_string(), value.clone()))
            })
            .collect()
    }

    /// What the picker draws with no session running: the cached lists, showing
    /// the user's picks rather than whatever the last session happened to end on.
    pub fn rows(&self, agent: &str) -> Vec<ConfigRow> {
        let agents = self.agents();
        let Some(prefs) = agents.get(agent) else {
            return Vec::new();
        };
        let rows = prefs
            .chosen
            .get("model")
            .and_then(|model| prefs.model_rows.get(model))
            .unwrap_or(&prefs.rows);
        rows
            .iter()
            .filter(|row| !row.category.is_empty())
            .map(|row| match prefs.chosen.get(&row.category) {
                Some(value) => ConfigRow {
                    value: value.clone(),
                    ..row.clone()
                },
                None => row.clone(),
            })
            .collect()
    }

    pub fn remember(&self, agent: &str, category: &str, value: &str) {
        if !SHOWN.contains(&category) {
            return;
        }
        let mut agents = self.agents();
        let prefs = agents.entry(agent.to_string()).or_default();
        prefs
            .chosen
            .insert(category.to_string(), value.to_string());
        normalize_effort(prefs);
        self.file.save(&*agents);
    }

    /// True the first time only, so nurb says it once and not in every new chat.
    pub fn tell_missing(&self, agent: &str, model: &str) -> bool {
        let mut agents = self.agents();
        let prefs = agents.entry(agent.to_string()).or_default();
        if prefs.told_missing == model {
            return false;
        }
        prefs.told_missing = model.into();
        self.file.save(&*agents);
        true
    }

    /// Keep the lists a live session reported, for the next picker to draw.
    pub fn cache(&self, agent: &str, rows: Vec<ConfigRow>) {
        if rows.is_empty() || narrowed(agent, &rows) {
            return;
        }
        let mut agents = self.agents();
        agents.entry(agent.to_string()).or_default().rows = rows;
        self.file.save(&*agents);
    }

    /// A failed probe must leave the last usable picker intact.
    pub fn cache_models(&self, agent: &str, rows: Vec<ConfigRow>) -> Result<(), String> {
        if narrowed(agent, &rows)
            || !rows.iter().any(|row| row.category == "model" && !row.options.is_empty())
        {
            return Err("No model list received. Check your sign-in and try again.".into());
        }
        self.cache(agent, rows);
        Ok(())
    }

    /// Cache Grok's complete per-model menus so model changes can update the
    /// effort picker even before a chat session starts.
    pub fn cache_model_rows(&self, agent: &str, rows: HashMap<String, Vec<ConfigRow>>) {
        let mut agents = self.agents();
        let prefs = agents.entry(agent.to_string()).or_default();
        prefs.model_rows = rows;
        normalize_effort(prefs);
        self.file.save(&*agents);
    }

    fn agents(&self) -> MutexGuard<'_, HashMap<String, AgentPrefs>> {
        let mut agents = self.agents.lock().unwrap();
        self.file.catch_up(&mut *agents, |now, mut before| {
            drop_narrowed(&mut before);
            for (agent, was) in before {
                let prefs = now.entry(agent).or_default();
                // What the person picked since counts, and the lists are the newest ones the agent gave.
                for (category, value) in was.chosen {
                    prefs.chosen.entry(category).or_insert(value);
                }
                if prefs.rows.is_empty() {
                    prefs.rows = was.rows;
                }
                if prefs.model_rows.is_empty() {
                    prefs.model_rows = was.model_rows;
                }
                normalize_effort(prefs);
            }
        });
        agents
    }
}

/// Older versions saved these; dropping one makes the picker ask again.
fn drop_narrowed(agents: &mut HashMap<String, AgentPrefs>) {
    if let Some(prefs) = agents.get_mut("antigravity") {
        if narrowed("antigravity", &prefs.rows) {
            prefs.rows.clear();
        }
    }
}

fn normalize_effort(prefs: &mut AgentPrefs) {
    let Some(rows) = prefs
        .chosen
        .get("model")
        .and_then(|model| prefs.model_rows.get(model))
    else {
        return;
    };
    let Some(effort) = rows.iter().find(|row| row.category == "thought_level") else {
        return;
    };
    let Some(chosen) = prefs.chosen.get("thought_level") else {
        return;
    };
    let valid = effort
        .options
        .iter()
        .any(|option| option.value == *chosen);
    if !valid {
        prefs
            .chosen
            .insert("thought_level".into(), effort.value.clone());
    }
}

#[cfg(test)]
mod tests {
    use super::{ConfigChoice, ConfigRow, PrefStore};
    use std::collections::HashMap;
    use std::path::PathBuf;

    fn scratch(name: &str) -> PathBuf {
        let dir = std::env::temp_dir().join(format!(
            "nurb-prefs-{name}-{}-{}",
            std::process::id(),
            std::time::SystemTime::now()
                .duration_since(std::time::UNIX_EPOCH)
                .unwrap()
                .as_nanos()
        ));
        std::fs::create_dir_all(&dir).unwrap();
        dir
    }

    fn row(id: &str, category: &str, value: &str) -> ConfigRow {
        ConfigRow {
            id: id.into(),
            category: category.into(),
            name: id.into(),
            value: value.into(),
            options: vec![ConfigChoice {
                value: value.into(),
                name: value.into(),
                description: None,
            }],
        }
    }

    #[test]
    fn a_missing_model_is_told_once() {
        let dir = scratch("missing");
        assert!(PrefStore::load(&dir).tell_missing("codex", "gpt-5.5"));
        assert!(!PrefStore::load(&dir).tell_missing("codex", "gpt-5.5"));
    }

    #[test]
    fn nothing_is_stored_until_the_user_chooses() {
        let dir = scratch("empty");
        let store = PrefStore::load(&dir);
        assert!(store.chosen("claude").is_empty());
        assert!(store.rows("claude").is_empty());
    }

    #[test]
    fn picks_survive_a_reload_and_lead_with_the_model() {
        let dir = scratch("picks");
        let store = PrefStore::load(&dir);
        // Written out of order on purpose: applying effort before model would
        // set it against the wrong model's list.
        store.remember("claude", "thought_level", "low");
        store.remember("claude", "model", "sonnet");
        store.remember("claude", "mode", "plan");

        let reloaded = PrefStore::load(&dir);
        assert_eq!(
            reloaded.chosen("claude"),
            vec![
                ("model".to_string(), "sonnet".to_string()),
                ("thought_level".to_string(), "low".to_string()),
            ]
        );
        // Permission mode is session-local, so it is never written.
        assert!(reloaded.chosen("codex").is_empty());
    }

    #[test]
    fn the_default_agent_is_chatgpt_until_the_window_says_otherwise() {
        let dir = scratch("default-agent");
        let store = PrefStore::load(&dir);
        assert_eq!(store.default_agent(), "codex");
        store.set_default_agent("claude");
        assert_eq!(PrefStore::load(&dir).default_agent(), "claude");
        std::fs::write(dir.join(super::DEFAULT_AGENT), "nobody").unwrap();
        assert_eq!(PrefStore::load(&dir).default_agent(), "codex");
    }

    #[test]
    fn picks_of_a_file_that_couldnt_be_read_at_the_start_come_back() {
        let dir = scratch("held");
        let first = PrefStore::load(&dir);
        first.remember("claude", "model", "opus");
        first.remember("codex", "model", "sol");
        let file = dir.join("agent-config.json");
        let before = std::fs::read(&file).unwrap();
        let held = crate::kept::held::hold(&file);
        let store = PrefStore::load(&dir);
        store.remember("codex", "model", "luna");
        drop(held);
        assert_eq!(std::fs::read(&file).unwrap(), before);
        store.remember("codex", "thought_level", "low");
        for store in [store, PrefStore::load(&dir)] {
            assert_eq!(store.chosen("claude"), [("model".to_string(), "opus".to_string())]);
            assert!(store.chosen("codex").contains(&("model".into(), "luna".into())));
        }
    }

    /// The two agents name the same option differently; the category is what
    /// makes one store work for both.
    #[test]
    fn each_agent_keeps_its_own_picks_under_a_shared_category() {
        let dir = scratch("agents");
        let store = PrefStore::load(&dir);
        store.remember("claude", "thought_level", "low");
        store.remember("codex", "thought_level", "high");
        store.cache("claude", vec![row("effort", "thought_level", "xhigh")]);
        store.cache("codex", vec![row("reasoning_effort", "thought_level", "medium")]);

        let reloaded = PrefStore::load(&dir);
        assert_eq!(reloaded.rows("claude")[0].id, "effort");
        assert_eq!(reloaded.rows("claude")[0].value, "low");
        assert_eq!(reloaded.rows("codex")[0].id, "reasoning_effort");
        assert_eq!(reloaded.rows("codex")[0].value, "high");
    }

    /// A cache written by an older shape must cost the cache and nothing else.
    /// The picks are the part worth keeping, and the next project open rewrites
    /// the rows anyway.
    #[test]
    fn a_stale_cache_is_dropped_without_taking_the_picks_with_it() {
        let dir = scratch("stale");
        std::fs::write(
            dir.join("agent-config.json"),
            r#"{"claude":{"chosen":{"model":"sonnet"},
                 "rows":[{"id":"model","name":"Model","value":"opus[1m]","options":[]}]}}"#,
        )
        .unwrap();

        let store = PrefStore::load(&dir);
        assert_eq!(
            store.chosen("claude"),
            vec![("model".to_string(), "sonnet".to_string())]
        );
        assert!(store.rows("claude").is_empty());
    }

    #[test]
    fn a_one_model_antigravity_list_is_never_kept() {
        let dir = scratch("agy-narrowed");
        let store = PrefStore::load(&dir);
        store.cache("antigravity", vec![row("model", "model", "gemini-4-hydrogen")]);
        store.cache("codex", vec![row("model", "model", "gpt-5.6-sol")]);
        assert!(store.rows("antigravity").is_empty());

        std::fs::write(
            dir.join("agent-config.json"),
            r#"{"antigravity":{"rows":[{"id":"model","category":"model","name":"Model",
                 "value":"gemini-4-hydrogen","options":[{"value":"gemini-4-hydrogen","name":"Gemini 4 Hydrogen"}]}]},
               "codex":{"rows":[{"id":"model","category":"model","name":"Model",
                 "value":"gpt-5.6-sol","options":[{"value":"gpt-5.6-sol","name":"GPT"}]}]}}"#,
        )
        .unwrap();
        let reloaded = PrefStore::load(&dir);
        assert!(reloaded.rows("antigravity").is_empty());
        assert_eq!(reloaded.rows("codex").len(), 1);
    }

    #[test]
    fn refreshing_replaces_stale_models_only_with_a_usable_list() {
        let dir = scratch("refresh");
        let store = PrefStore::load(&dir);
        let mut model = row("model", "model", "old");
        store.cache("codex", vec![model.clone()]);
        store.remember("codex", "model", "old");
        model.options.clear();
        assert!(store.cache_models("codex", vec![model]).is_err());
        assert_eq!(store.rows("codex")[0].options[0].value, "old");

        let mut fresh = row("model", "model", "new");
        fresh.options.extend(row("model", "model", "old").options);
        store.cache_models("codex", vec![fresh]).unwrap();
        let rows = PrefStore::load(&dir).rows("codex");
        assert_eq!(rows[0].options[0].value, "new");
        assert_eq!(rows[0].value, "old");
    }

    #[test]
    fn cached_rows_show_the_users_pick_not_the_last_session() {
        let dir = scratch("cache");
        let store = PrefStore::load(&dir);
        store.cache("claude", vec![row("model", "model", "opus[1m]")]);
        store.remember("claude", "model", "sonnet");

        let rows = PrefStore::load(&dir).rows("claude");
        assert_eq!(rows.len(), 1);
        assert_eq!(rows[0].value, "sonnet");
    }

    #[test]
    fn cached_model_switch_rebuilds_and_normalizes_the_effort_menu() {
        fn rows(model: &str, efforts: &[&str]) -> Vec<ConfigRow> {
            vec![
                ConfigRow {
                    id: "model".into(),
                    category: "model".into(),
                    name: "Model".into(),
                    value: model.into(),
                    options: ["grok-4.6", "grok-4.5"]
                        .into_iter()
                        .map(|value| ConfigChoice {
                            value: value.into(),
                            name: value.into(),
                            description: None,
                        })
                        .collect(),
                },
                ConfigRow {
                    id: "thought_level".into(),
                    category: "thought_level".into(),
                    name: "Effort".into(),
                    value: "high".into(),
                    options: efforts
                        .iter()
                        .map(|value| ConfigChoice {
                            value: (*value).into(),
                            name: (*value).into(),
                            description: None,
                        })
                        .collect(),
                },
            ]
        }

        let dir = scratch("model-rows");
        let store = PrefStore::load(&dir);
        let grok_46 = rows("grok-4.6", &["xhigh", "high", "medium", "low"]);
        let grok_45 = rows("grok-4.5", &["high", "medium", "low"]);
        store.cache("grok", grok_46.clone());
        store.cache_model_rows(
            "grok",
            HashMap::from([
                ("grok-4.6".into(), grok_46),
                ("grok-4.5".into(), grok_45),
            ]),
        );
        store.remember("grok", "model", "grok-4.6");
        assert_eq!(
            store.chosen("grok"),
            vec![("model".into(), "grok-4.6".into())]
        );
        store.remember("grok", "thought_level", "xhigh");
        store.remember("grok", "model", "grok-4.5");

        let rows = store.rows("grok");
        assert_eq!(rows[0].value, "grok-4.5");
        assert_eq!(rows[1].value, "high");
        assert_eq!(rows[1].options.len(), 3);
        assert!(!rows[1]
            .options
            .iter()
            .any(|option| option.value == "xhigh"));
        assert_eq!(
            store.chosen("grok"),
            vec![
                ("model".into(), "grok-4.5".into()),
                ("thought_level".into(), "high".into()),
            ]
        );
    }
}
