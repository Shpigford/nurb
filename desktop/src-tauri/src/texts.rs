//! The text under each part of a set, drafted by the person's own agent from the designs. One question and one
//! answer: no project session, no transcript and no tools. The engine says what goes in (`system_texts.asked`).
use std::{collections::BTreeMap, time::Duration};

use agent_client_protocol::schema::v1::{ContentBlock, TextContent};
use tauri::Manager;

use crate::agents::AgentKind;

const WHO: &str = "You write short, plain product texts. You answer with JSON only.";
const INSTRUCTIONS: &str = include_str!("texts.md");
/// An answer takes under a minute. Somebody's slow model may take longer.
const LIMIT: Duration = Duration::from_secs(180);

/// What came back, by part. One that is missing or no text is left out, and the screen says so.
fn parse(text: &str) -> Option<BTreeMap<String, String>> {
    let json = &text[text.find('{')?..=text.rfind('}')?];
    let answer: BTreeMap<String, serde_json::Value> = serde_json::from_str(json).ok()?;
    let said = answer.into_iter().filter_map(|(part, text)| {
        let text = text.as_str()?.split_whitespace().collect::<Vec<_>>().join(" ");
        (!text.is_empty() && text.chars().count() <= 400).then_some((part, text))
    });
    Some(said.collect())
}

#[tauri::command]
pub async fn write_texts(app: tauri::AppHandle, agent: String, input: String) -> Result<BTreeMap<String, String>, String> {
    let kind = AgentKind::parse(&agent)?;
    let launcher = app.state::<crate::env::Launcher>().inner().clone();
    let prompt = format!("{INSTRUCTIONS}\n{input}");
    let reply = if kind == AgentKind::Claude {
        crate::naming::long_answer(&launcher, WHO, prompt, LIMIT).await
    } else {
        let cwd = std::env::temp_dir().join("nurb-texts").join(kind.id());
        let blocks = vec![ContentBlock::Text(TextContent::new(prompt))];
        crate::acp::single_prompt(&launcher, kind, cwd, None, blocks, crate::acp::Purpose::Write).await.map(|a| a.0)
    };
    reply.and_then(|text| parse(&text)).ok_or_else(|| format!("No answer came from {}. Check your connection and sign-in.", kind.label()))
}

#[cfg(test)]
mod tests {
    #[test]
    fn keeps_the_texts_that_came_and_leaves_out_what_is_none() {
        let said = super::parse("Here they are:\n```json\n{\"hook\": \"Holds a  coat.\\n\", \"bin\": \"\", \"rail\": 3}\n```").unwrap();
        assert_eq!(said.into_iter().collect::<Vec<_>>(), [("hook".to_string(), "Holds a coat.".to_string())]);
        assert!(super::parse("Sorry, I can't.").is_none() && super::parse("{\"hook\": \"Holds").is_none());
    }
}
