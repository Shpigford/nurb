use agent_client_protocol::schema::v1::{
    ContentBlock, PermissionOption, RequestPermissionRequest, SessionUpdate,
};
use agent_client_protocol::schema::MaybeUndefined;
use serde::Serialize;

/// Where a session's events go. The turn runner listens (turns.rs), and every
/// screen that shows the conversation reads it from there.
#[derive(Clone)]
pub(crate) struct Sink(std::sync::Arc<dyn Fn(ChatEvent) + Send + Sync>);

impl Sink {
    pub(crate) fn new(hear: impl Fn(ChatEvent) + Send + Sync + 'static) -> Self {
        Self(std::sync::Arc::new(hear))
    }

    pub(crate) fn send(&self, event: ChatEvent) {
        mirror(&event);
        (self.0)(event);
    }
}

/// What a screen receives. Mirrors ChatEvent in src/chatItems.ts.
#[derive(Clone, Serialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub(crate) enum ChatEvent {
    UserText {
        text: String,
    },
    SessionInfo {
        title: Option<String>,
    },
    Note {
        text: String,
    },
    AgentText {
        text: String,
    },
    /// A finished assistant message. The Claude driver streams deltas and then
    /// repeats the whole block, so the webview swaps its streamed copy for
    /// this one rather than appending it twice.
    Prose {
        text: String,
    },
    AgentThought {
        text: String,
    },
    ToolCall {
        id: String,
        title: String,
        kind: String,
        status: String,
        #[serde(skip_serializing_if = "Option::is_none")]
        part_write: Option<PartWrite>,
        /// The tool's raw input (the command, the file), for the card's
        /// expandable detail.
        #[serde(skip_serializing_if = "Option::is_none")]
        input: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        output: Option<String>,
        /// The files the call touched, for the folder fallback's capture.
        #[serde(skip_serializing_if = "Vec::is_empty")]
        locations: Vec<String>,
    },
    ToolCallUpdate {
        id: String,
        title: Option<String>,
        status: Option<String>,
        #[serde(skip_serializing_if = "Option::is_none")]
        part_write: Option<PartWrite>,
        #[serde(skip_serializing_if = "Option::is_none")]
        input: Option<String>,
        /// Replaces earlier output (ACP update fields replace, not append).
        #[serde(skip_serializing_if = "Option::is_none")]
        output: Option<String>,
        #[serde(skip_serializing_if = "Vec::is_empty")]
        locations: Vec<String>,
    },
    PartWritten {
        #[serde(skip)]
        review_key: Option<String>,
        part_write: PartWrite,
    },
    Plan {
        entries: Vec<PlanItem>,
    },
    PermissionRequest {
        id: u32,
        title: String,
        options: Vec<PermissionChoice>,
    },
    PermissionResolved {
        id: u32,
    },
    SessionError {
        message: String,
    },
}

#[derive(Clone, Serialize)]
pub(crate) struct PartWrite {
    pub(crate) project_id: String,
    pub(crate) part_name: String,
}

impl PartWrite {
    pub(crate) fn from_input(title: Option<&str>, input: Option<&serde_json::Value>) -> Option<Self> {
        if title.is_some_and(|name| !matches!(name, "write_part_source" | "edit_part_source")) {
            return None;
        }
        let raw = input?;
        let input = raw.get("arguments").unwrap_or(raw);
        Some(Self {
            project_id: input.get("project_id")?.as_str()?.into(),
            part_name: input.get("part_name")?.as_str()?.into(),
        })
    }
}

#[derive(Clone, Serialize)]
pub(crate) struct PlanItem {
    content: String,
    status: String,
}

#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct PermissionChoice {
    option_id: String,
    name: String,
    kind: String,
}

/// The opening of the context block send_prompt appends to every prompt;
/// replayed transcripts hide it because it is framing, not user text.
const CONTEXT_PREFIX: &str = "Context: nurb project \"";

pub(super) fn forward(sink: &Sink, update: SessionUpdate, replaying: bool) {
    let event = match update {
        // Live turns render the composer text locally; only a session/load
        // replay carries user chunks worth forwarding. The app's own context
        // block is framing, not something the user typed, so it stays out of
        // the restored transcript. Claude replays each content block as its
        // own chunk; Codex merges the whole prompt into one chunk, so the
        // block must also be stripped off the end of merged text.
        SessionUpdate::UserMessageChunk(chunk) if replaying => text_of(chunk.content)
            .and_then(replayed_user_text)
            .map(|text| ChatEvent::UserText { text }),
        SessionUpdate::SessionInfoUpdate(info) => Some(ChatEvent::SessionInfo {
            title: match info.title {
                MaybeUndefined::Value(title) => Some(title),
                _ => None,
            },
        }),
        SessionUpdate::AgentMessageChunk(chunk) => {
            text_of(chunk.content).map(|text| ChatEvent::AgentText { text })
        }
        SessionUpdate::AgentThoughtChunk(chunk) => {
            text_of(chunk.content).map(|text| ChatEvent::AgentThought { text })
        }
        SessionUpdate::ToolCall(call) => {
            // An MCP tool arrives under whatever spelling the adapter gives
            // it; the card only renders a nurb verb once it is named as one.
            let (title, kind) = super::mcp::named(call.title, wire_string(&call.kind));
            // A replayed nurb call already has its row in the transcript, so
            // forwarding it would show the step twice.
            if replaying && kind == super::mcp::SERVER {
                return;
            }
            Some(ChatEvent::ToolCall {
                id: wire_string(&call.tool_call_id),
                part_write: PartWrite::from_input(Some(&title), call.raw_input.as_ref()),
                title,
                kind,
                status: wire_string(&call.status),
                input: input_of(call.raw_input.as_ref()),
                output: output_of(&call.content, call.raw_output.as_ref()),
                locations: paths_of(Some(&call.locations)),
            })
        }
        SessionUpdate::ToolCallUpdate(update) => {
            let title = update
                .fields
                .title
                .map(|title| super::mcp::named(title, String::new()).0);
            Some(ChatEvent::ToolCallUpdate {
                id: wire_string(&update.tool_call_id),
                part_write: PartWrite::from_input(title.as_deref(), update.fields.raw_input.as_ref()),
                title,
                status: update.fields.status.as_ref().map(wire_string),
                input: input_of(update.fields.raw_input.as_ref()),
                output: output_of(
                    update.fields.content.as_deref().unwrap_or(&[]),
                    update.fields.raw_output.as_ref(),
                ),
                locations: paths_of(update.fields.locations.as_deref()),
            })
        }
        SessionUpdate::Plan(plan) => Some(ChatEvent::Plan {
            entries: plan
                .entries
                .iter()
                .map(|entry| PlanItem {
                    content: entry.content.clone(),
                    status: wire_string(&entry.status),
                })
                .collect(),
        }),
        // usage_update, available_commands_update (an 85KB burst right after
        // the first prompt), mode/config/info updates: nothing to render yet.
        _ => None,
    };
    if let Some(event) = event {
        sink.send(event);
    }
}

/// Dev diagnostics: the webview's console is unreachable without an
/// interactive Safari, so every chat event mirrors to stderr.
fn mirror(event: &ChatEvent) {
    #[cfg(debug_assertions)]
    {
        use std::io::Write;
        let _ = writeln!(
            std::io::stderr(),
            "[chat-event] {}",
            serde_json::to_string(event).unwrap_or_default()
        );
    }
    #[cfg(not(debug_assertions))]
    let _ = event;
}

/// The files a tool call named, which the folder fallback captures back.
fn paths_of(
    locations: Option<&[agent_client_protocol::schema::v1::ToolCallLocation]>,
) -> Vec<String> {
    locations
        .unwrap_or_default()
        .iter()
        .map(|location| location.path.display().to_string())
        .collect()
}

fn text_of(content: ContentBlock) -> Option<String> {
    match content {
        ContentBlock::Text(text) => Some(text.text),
        _ => None,
    }
}

/// Expanded cards show raw material, but the webview does not need 85KB of
/// build output to make the point.
const DETAIL_CAP: usize = 20_000;

pub(crate) fn capped(mut text: String) -> Option<String> {
    if text.trim().is_empty() {
        return None;
    }
    if text.len() > DETAIL_CAP {
        let mut end = DETAIL_CAP;
        while !text.is_char_boundary(end) {
            end -= 1;
        }
        text.truncate(end);
        text.push_str("\n… (truncated)");
    }
    Some(text)
}

/// What a tool call was given, for the card's expandable detail: the command
/// for terminal calls (both adapters' shapes), else the file the well-known
/// path keys name. The full raw input can carry an entire file's content, so
/// anything else stays out.
fn input_of(raw: Option<&serde_json::Value>) -> Option<String> {
    if let Some(command) = super::policy::command_of(raw) {
        return capped(command);
    }
    let raw = raw?;
    for key in ["file_path", "path", "abs_path", "notebook_path", "pattern", "url"] {
        if let Some(value) = raw.get(key).and_then(|v| v.as_str()) {
            return capped(value.to_string());
        }
    }
    None
}

/// What a tool call produced: its text content blocks, else the string-ish
/// parts of raw output. Diffs and terminal embeds stay out; the app's promise
/// is plain language first, and errors arrive as text.
fn output_of(
    content: &[agent_client_protocol::schema::v1::ToolCallContent],
    raw: Option<&serde_json::Value>,
) -> Option<String> {
    use agent_client_protocol::schema::v1::ToolCallContent;
    let texts: Vec<String> = content
        .iter()
        .filter_map(|item| match item {
            ToolCallContent::Content(block) => text_of(block.content.clone()),
            _ => None,
        })
        .collect();
    if !texts.is_empty() {
        return capped(texts.join("\n"));
    }
    match raw? {
        serde_json::Value::String(text) => capped(text.clone()),
        object => {
            // codex-acp puts MCP results in rawOutput.result. Keep images,
            // metadata and unrelated raw fields out of the transcript.
            let result = object.get("result").unwrap_or(object);
            if let Some(key) = result.get("structuredContent").unwrap_or(result).get("review_key").and_then(|v| v.as_str()) {
                return capped(serde_json::json!({"review_key":key}).to_string());
            }
            if let Some(block) = result.get("content").and_then(|v| v.as_array()).and_then(|blocks| blocks.first()) {
                if block["type"] == "text" {
                    return capped(block["text"].as_str()?.into());
                }
            }
            let parts: Vec<String> = ["output", "stdout", "stderr", "error"]
                .iter()
                .filter_map(|key| object.get(key).and_then(|v| v.as_str()))
                .map(str::to_string)
                .collect();
            capped(parts.join("\n"))
        }
    }
}

/// What a replayed user chunk shows in the transcript, with the app's context
/// framing removed wherever the adapter put it.
fn replayed_user_text(text: String) -> Option<String> {
    let kept = match text.find(CONTEXT_PREFIX).or_else(|| text.find("Context: nurb library.")) {
        Some(0) => return None,
        Some(at) => text[..at].trim_end().to_string(),
        None => text,
    };
    Some(kept).filter(|text| !text.is_empty())
}

pub(super) fn permission_title(agent_label: &str, request: &RequestPermissionRequest) -> String {
    request
        .tool_call
        .fields
        .title
        .clone()
        .unwrap_or_else(|| format!("{agent_label} wants to use a tool"))
}

pub(super) fn permission_choice(option: &PermissionOption) -> PermissionChoice {
    PermissionChoice {
        option_id: wire_string(&option.option_id),
        name: option.name.clone(),
        kind: wire_string(&option.kind),
    }
}

/// The wire (serde) spelling of a schema value: ids and enums serialize as
/// plain strings, which is exactly what the frontend speaks.
pub(super) fn wire_string<T: Serialize>(value: &T) -> String {
    match serde_json::to_value(value) {
        Ok(serde_json::Value::String(text)) => text,
        Ok(other) => other.to_string(),
        Err(_) => String::new(),
    }
}

#[cfg(test)]
mod tests {
    use super::{input_of, output_of, replayed_user_text};
    use agent_client_protocol::schema::v1::ToolCallContent;

    #[test]
    fn cards_get_the_command_or_file_in_and_the_text_out() {
        // Claude's terminal shape and its file shape.
        let command = serde_json::json!({ "command": "nurb check lid", "timeout": 120 });
        assert_eq!(input_of(Some(&command)).as_deref(), Some("nurb check lid"));
        let edit = serde_json::json!({ "file_path": "/p/parts/lid.py", "content": "whole file" });
        assert_eq!(input_of(Some(&edit)).as_deref(), Some("/p/parts/lid.py"));
        assert_eq!(input_of(None), None);

        // Text content blocks win; diffs and terminal embeds stay out.
        let content: Vec<ToolCallContent> = serde_json::from_value(serde_json::json!([
            { "type": "content", "content": { "type": "text", "text": "3 findings" } },
            { "type": "diff", "path": "/p/parts/lid.py", "newText": "code" }
        ]))
        .unwrap();
        assert_eq!(output_of(&content, None).as_deref(), Some("3 findings"));

        // With no blocks, the string-ish parts of raw output.
        let raw = serde_json::json!({ "stdout": "built in 2.1s", "exitCode": 0 });
        assert_eq!(output_of(&[], Some(&raw)).as_deref(), Some("built in 2.1s"));
        assert_eq!(output_of(&[], Some(&serde_json::json!({ "exitCode": 0 }))), None);
        assert_eq!(output_of(&[], None), None);
    }

    #[test]
    fn codex_mcp_write_keeps_its_part_and_result_without_images() {
        let raw = serde_json::json!({"server":"nurb_app","tool":"write_part_source",
            "arguments":{"project_id":"p1","part_name":"clip"}});
        let (tool, _) = super::super::mcp::named("nurb_app: write_part_source".into(), "execute".into());
        let part = super::PartWrite::from_input(Some(&tool), Some(&raw)).unwrap();
        assert_eq!(part.part_name, "clip");
        let result = serde_json::json!({"review_key":"run"});
        for raw in [
            serde_json::json!({"result":{"content":[{"type":"text","text":result.to_string()},{"type":"image","data":"omit"}]}}),
            serde_json::json!({"structuredContent":result}),
            result.clone(),
        ] {
            assert_eq!(output_of(&[], Some(&raw)), Some(result.to_string()));
        }
    }

    #[test]
    fn detail_is_capped_not_forwarded_whole() {
        let huge = serde_json::Value::String("x".repeat(100_000));
        let out = output_of(&[], Some(&huge)).unwrap();
        assert!(out.len() < 25_000);
        assert!(out.ends_with("… (truncated)"));
    }

    #[test]
    fn replay_hides_the_context_block_in_both_adapter_shapes() {
        assert_eq!(replayed_user_text("Which printers? Context: nurb library. No part.".into()).as_deref(), Some("Which printers?"));
        // Claude replays the block as its own chunk.
        assert_eq!(
            replayed_user_text("Context: nurb project \"box\". etc".into()),
            None
        );
        // Codex merges the whole prompt into one chunk.
        assert_eq!(
            replayed_user_text("make it 50mm wide Context: nurb project \"box\". etc".into())
                .as_deref(),
            Some("make it 50mm wide")
        );
        assert_eq!(
            replayed_user_text("plain user text".into()).as_deref(),
            Some("plain user text")
        );
        assert_eq!(replayed_user_text(String::new()), None);
    }
}
