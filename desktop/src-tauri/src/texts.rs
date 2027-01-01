//! The text under each part of a set, drafted by the person's own agent from the designs. One question and one
//! answer: no project session, no transcript and no tools. The engine says what goes in (`system_texts.asked`).
use std::{collections::BTreeMap, time::Duration};

use agent_client_protocol::schema::v1::{ContentBlock, TextContent};
use tauri::Manager;

use crate::agents::AgentKind;

const WHO: &str = "You write short, plain product texts. You answer with JSON only.";
const INSTRUCTIONS: &str = include_str!("texts.md");
/// An answer takes under a minute. Somebody's own model may take longer.
const LIMIT: Duration = Duration::from_secs(300);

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
    let trouble = crate::acp::Trouble::default();
    let reply = if kind == AgentKind::Claude {
        crate::naming::long_answer(&launcher, WHO, prompt, LIMIT).await.map(|(_, text)| text)
    } else {
        let cwd = std::env::temp_dir().join("nurb-texts").join(kind.id());
        let blocks = vec![ContentBlock::Text(TextContent::new(prompt))];
        crate::acp::single_prompt(&launcher, kind, cwd, None, blocks, crate::acp::Purpose::Write(trouble.clone())).await.map(|a| a.0)
    };
    if let Some(texts) = reply.as_deref().and_then(parse) {
        return Ok(texts);
    }
    let said = trouble.lock().unwrap().take();
    Err(why(kind.label(), said.or(reply)))
}

/// Why there is no text, for the person: the AI's own sentence when it has one, like a used-up limit, and never half an answer.
fn why(label: &str, said: Option<String>) -> String {
    let said = said.unwrap_or_default();
    let said = said.trim();
    if said.is_empty() || said.contains(['{', '}', '\n']) || said.chars().count() > 240 {
        return if said.is_empty() {
            format!("No answer came from {label}. Check your connection and sign-in.")
        } else {
            format!("What {label} answered can’t be used. You can try again, choose another AI or write them yourself.")
        };
    }
    let end = if said.ends_with(['.', '!', '?']) { "" } else { "." };
    format!("{label} says: {said}{end}")
}

#[cfg(test)]
mod tests {
    #[test]
    fn says_why_there_is_no_text() {
        assert_eq!(super::why("Grok", Some("You've hit your limit. It resets at 3pm".into())), "Grok says: You've hit your limit. It resets at 3pm.");
        assert!(super::why("Gemini", None).starts_with("No answer came from Gemini."));
        // Half an answer isn't shown to anybody.
        assert!(super::why("ChatGPT", Some("{\"hook\": \"Holds".into())).contains("can’t be used"));
    }

    #[test]
    fn keeps_the_texts_that_came_and_leaves_out_what_is_none() {
        let said = super::parse("Here they are:\n```json\n{\"hook\": \"Holds a  coat.\\n\", \"bin\": \"\", \"rail\": 3}\n```").unwrap();
        assert_eq!(said.into_iter().collect::<Vec<_>>(), [("hook".to_string(), "Holds a coat.".to_string())]);
        assert!(super::parse("Sorry, I can't.").is_none() && super::parse("{\"hook\": \"Holds").is_none());
    }
}
