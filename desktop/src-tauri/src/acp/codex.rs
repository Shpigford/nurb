//! What Codex says about itself, and a model in the person's own Codex settings that their account doesn't have.
//!
//! OpenAI sends each account its own list of models. A model named in `~/.codex/config.toml` wins over that list, so an old
//! line there starts every chat on a model that is turned down. nurb reads none of that file and never writes to it.

use std::time::{Duration, Instant};

use agent_client_protocol::schema::v1::{ContentBlock, ContentChunk};
use agent_client_protocol::{Agent, ConnectionTo, UntypedMessage};

use crate::agents::AgentKind;
use crate::prefs::ConfigRow;

/// The page's marker for a turn that ended because the account can't use the model. The model's name follows it.
pub(crate) const MODEL_REFUSED: &str = "model_refused";

pub(super) enum Said {
    Warning(String),
    /// A reopened conversation was held on another model than the settings name.
    OtherModel,
    ModelRefused,
}

/// codex-acp sends Codex's own warnings and errors as if the model had said them. Only the model's words carry a message id.
pub(super) fn own_words(kind: AgentKind, chunk: &ContentChunk) -> Option<Said> {
    let ContentBlock::Text(text) = &chunk.content else { return None };
    if kind != AgentKind::Codex || chunk.message_id.is_some() {
        return None;
    }
    let text = &text.text;
    if text.starts_with("Warning: This session was recorded with model") {
        return Some(Said::OtherModel);
    }
    if text.starts_with("Warning: ") || text.starts_with("Config warning: ") {
        return Some(Said::Warning(text.clone()));
    }
    // OpenAI's words for a model that is not for this account, not for this Codex, or gone.
    ["model is not supported when using Codex", "model requires a newer version of Codex", "does not exist or you do not have access to it"]
        .iter()
        .any(|refusal| text.contains(refusal))
        .then_some(Said::ModelRefused)
}

/// What ended a turn, in Codex's own words, like a used-up limit. While it tries again by itself nothing has ended.
pub(super) fn failure(meta: Option<&agent_client_protocol::schema::v1::Meta>) -> Option<String> {
    let error = meta?.get("codex")?.get("error")?;
    (error["willRetry"] != true).then(|| error["message"].as_str().map(String::from))?
}

#[derive(Debug, PartialEq)]
pub(super) struct Stale {
    pub(super) id: String,
    name: String,
    /// The first model on the account's list, which is the one Codex starts with when no setting names another.
    instead: String,
    instead_name: String,
}

/// codex-acp puts a model that is not on the account's list in front of it, as the only one without a description.
fn unlisted(rows: &[ConfigRow]) -> Option<Stale> {
    let row = rows.iter().find(|row| row.category == "model")?;
    let now = row.options.iter().find(|option| option.value == row.value && option.description.is_none())?;
    let first = row.options.iter().find(|option| option.description.is_some())?;
    Some(Stale {
        id: now.value.clone(),
        name: now.name.clone(),
        instead: first.value.clone(),
        instead_name: first.name.clone(),
    })
}

/// Only for a ChatGPT account: with an API key or a server of their own, the list is not what the person can use.
pub(super) async fn stale_model(cx: &ConnectionTo<Agent>, kind: AgentKind, rows: &[ConfigRow]) -> Option<Stale> {
    if kind != AgentKind::Codex {
        return None;
    }
    let stale = unlisted(rows)?;
    account(cx).await?.starts_with("ChatGPT").then_some(stale)
}

/// codex-acp gives Codex 100 ms to name the account and then says "unknown", so on a busy computer it has to be asked again.
/// It says the same, but at once, about a server of the person's own, and that start must not wait. Three times at once counts
/// as its answer, because news about the account that comes in between can also cut one short.
async fn account(cx: &ConnectionTo<Agent>) -> Option<String> {
    let started = Instant::now();
    let mut at_once = 0;
    while at_once < 3 && started.elapsed() < Duration::from_secs(5) {
        let asked = Instant::now();
        let status = cx.send_request(UntypedMessage::new("auth/status", serde_json::json!({})).ok()?).block_task().await.ok()?;
        if status["state"] != "unknown" {
            return status["accounts"][0]["label"].as_str().map(String::from);
        }
        if asked.elapsed() < Duration::from_millis(80) {
            at_once += 1;
            tokio::time::sleep(Duration::from_millis(50)).await;
        }
    }
    None
}

impl Stale {
    pub(super) fn drop_from(&self, rows: &mut [ConfigRow]) {
        if let Some(row) = rows.iter_mut().find(|row| row.category == "model") {
            row.options.retain(|option| option.value != self.id);
            row.value.clone_from(&self.instead);
        }
    }

    /// Puts the account's own first model among the picks, unless the person picked one in nurb that is on the list.
    pub(super) fn replace_in(&self, chosen: &mut Vec<(String, String)>, rows: &[ConfigRow]) -> bool {
        let listed = |value: &str| {
            value != self.id
                && rows.iter().any(|row| row.category == "model" && row.options.iter().any(|option| option.value == value))
        };
        if chosen.iter().any(|(category, value)| category == "model" && listed(value)) {
            return false;
        }
        chosen.retain(|(category, _)| category != "model");
        // First, because the thinking levels depend on the model.
        chosen.insert(0, ("model".into(), self.instead.clone()));
        true
    }

    pub(super) fn note(&self) -> String {
        format!("Your ChatGPT account doesn’t offer the model {}, so nurb is using {}.", self.name, self.instead_name)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use crate::prefs::ConfigChoice;
    use agent_client_protocol::schema::v1::TextContent;

    fn model(value: &str) -> Vec<ConfigRow> {
        let choice = |id: &str, about: Option<&str>| ConfigChoice { value: id.into(), name: id.replace("gpt-", ""), description: about.map(Into::into) };
        let mut options = vec![choice("gpt-6.3-astra", Some("Most capable.")), choice("gpt-6.2-sol", Some("Fast."))];
        if !options.iter().any(|option| option.value == value) {
            options.insert(0, choice(value, None));
        }
        vec![ConfigRow { id: "model".into(), category: "model".into(), name: "Model".into(), value: value.into(), options }]
    }

    #[test]
    fn an_old_model_gives_way_to_the_accounts_own_list() {
        assert_eq!(unlisted(&model("gpt-6.2-sol")), None);
        let mut rows = model("gpt-5.5");
        let stale = unlisted(&rows).unwrap();
        assert_eq!(stale.note(), "Your ChatGPT account doesn’t offer the model 5.5, so nurb is using 6.3-astra.");

        // What the person picked in nurb wins while it is on the list, and not after that.
        let mut picked = vec![("model".to_string(), "gpt-6.2-sol".to_string())];
        assert!(!stale.replace_in(&mut picked, &rows));
        for before in ["gpt-5.5", "gpt-5.1"] {
            let mut chosen = vec![("model".to_string(), before.to_string()), ("thought_level".to_string(), "high".to_string())];
            assert!(stale.replace_in(&mut chosen, &rows));
            assert_eq!(chosen[0].1, "gpt-6.3-astra");
            assert_eq!(chosen.len(), 2);
        }

        stale.drop_from(&mut rows);
        assert_eq!((rows[0].value.as_str(), rows[0].options.len()), ("gpt-6.3-astra", 2));
    }

    #[test]
    fn only_what_ended_the_turn_is_a_failure() {
        let said = |retry: bool| serde_json::from_value::<agent_client_protocol::schema::v1::Meta>(serde_json::json!({"codex": {"error": {"message": "You've hit your usage limit.", "willRetry": retry}}})).unwrap();
        assert_eq!(failure(Some(&said(false))).as_deref(), Some("You've hit your usage limit."));
        assert_eq!(failure(Some(&said(true))), None);
        assert_eq!(failure(Some(&serde_json::from_value(serde_json::json!({"codex": {"threadStatus": {"type": "idle"}}})).unwrap())), None);
    }

    #[test]
    fn codexs_own_words_are_not_the_answer() {
        let said = |text: &str, id: Option<&str>| {
            let mut chunk = ContentChunk::new(ContentBlock::Text(TextContent::new(text)));
            chunk.message_id = id.map(|id| id.to_string().into());
            chunk
        };
        let warning = "Warning: Model metadata for `gpt-5.5` not found. Defaulting to fallback metadata; this can degrade performance and cause issues.\n\n";
        let refusal = r#"{"detail":"The 'gpt-5.5' model is not supported when using Codex with a ChatGPT account."}"#;
        assert!(matches!(own_words(AgentKind::Codex, &said(warning, None)), Some(Said::Warning(_))));
        let reopened = "Warning: This session was recorded with model `gpt-6.3-astra` but is resuming with `gpt-5.5`.";
        assert!(matches!(own_words(AgentKind::Codex, &said(reopened, None)), Some(Said::OtherModel)));
        assert!(matches!(own_words(AgentKind::Codex, &said(refusal, None)), Some(Said::ModelRefused)));
        assert!(own_words(AgentKind::Codex, &said("Warning: this wall is thin.", Some("m1"))).is_none());
        assert!(own_words(AgentKind::Codex, &said("Codex can't reach chatgpt.com.", None)).is_none());
        assert!(own_words(AgentKind::Grok, &said("Warning: this wall is thin.", None)).is_none());
    }
}
