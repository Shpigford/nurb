//! The independent reader never inherits the builder's access or session.
use super::*;

pub(super) fn restrict_args(kind: AgentKind, args: &mut Vec<String>) {
    match kind {
        AgentKind::Antigravity => args.extend(["--sandbox".into(), "--include-default-customizations=false".into()]),
        AgentKind::Grok => {
            // The rule holds for every tool Grok has or gets, also over ACP, where it ignores `--tools`.
            args.splice(..0, ["--deny", "*", "--no-memory", "--disable-web-search", "--permission-mode", "plan"].map(String::from));
        }
        _ => {}
    }
}

pub(super) fn restrict_config(kind: AgentKind, config: AcpAgentConfig, model: &str) -> AcpAgentConfig {
    if !matches!(kind, AgentKind::Own | AgentKind::Opencode) {
        return config;
    }
    // OpenCode may also summarize the prompt to title its new session.
    let deny = serde_json::json!([{"action":"*", "resource":"*", "effect":"deny"}]);
    let overlay = serde_json::json!({
        "autoupdate": false,
        "model": model,
        "permissions": deny,
        "agents": {
            "title": {"model":model, "permissions":deny},
            "plan": {"model":model, "permissions":deny}
        }
    });
    config.env("OPENCODE_CONFIG_CONTENT", overlay.to_string())
}

fn mode_value(options: &[SessionConfigOption]) -> Option<(String, String)> {
    let mode = options.iter().find(|o| o.category.as_ref().map(wire_string).as_deref() == Some("mode"))?;
    let SessionConfigKind::Select(select) = &mode.kind else { return None };
    Some((wire_string(&mode.id), wire_string(&select.current_value)))
}

pub(super) async fn read_only(
    cx: &ConnectionTo<Agent>,
    session: &SessionId,
    kind: AgentKind,
    options: &[SessionConfigOption],
    modes: Option<&SessionModeState>,
    model: &str,
) -> bool {
    let required = match kind {
        AgentKind::Codex => "read-only",
        AgentKind::Cursor => "ask",
        AgentKind::Antigravity | AgentKind::Opencode | AgentKind::Own => "plan",
        // Grok sets tool access and permissions at process launch.
        AgentKind::Grok => return true,
        AgentKind::Claude => return false,
    };
    if let Some((id, _)) = mode_value(options) {
        let Ok(response) = cx.send_request(SetSessionConfigOptionRequest::new(session.clone(), id, required))
            .block_task().await else { return false };
        // A mode change can replace the model menu too.
        return mode_value(&response.config_options).is_some_and(|(_, value)| value == required)
            && rows(&response.config_options).iter().any(|row| row.category == "model" && row.value == model);
    }
    let Some(mode) = modes.and_then(|m| m.available_modes.iter().find(|mode| wire_string(&mode.id) == required)) else {
        return false;
    };
    cx.send_request(SetSessionModeRequest::new(session.clone(), mode.id.clone())).block_task().await.is_ok()
}

#[cfg(test)]
#[tokio::test]
async fn an_unconfirmed_picker_or_mode_never_gets_the_image() {
    let cwd = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
    std::fs::create_dir(&cwd).unwrap();
    for scenario in ["ok", "wrong-model", "reset", "text", "unsafe", "tool", "cut", "mcp"] {
        let log = cwd.join(scenario);
        let config = AcpAgentConfig::new("node").args([
            concat!(env!("CARGO_MANIFEST_DIR"), "/tests/inspection.mjs"),
            scenario,
            log.to_str().unwrap(),
        ]);
        let blocks = vec![
            ContentBlock::Text(TextContent::new("read")),
            ContentBlock::Image(ImageContent::new("AA==", "image/png")),
        ];
        let result = run_prompt(config, AgentKind::Codex, cwd.clone(), None, blocks, Purpose::Inspect("picked".into())).await;
        assert_eq!(result.map(|r| r.0), (scenario == "ok").then(|| "left".to_owned()), "{scenario}");
        if matches!(scenario, "ok" | "tool" | "cut") {
            assert_eq!(std::fs::read_to_string(log).unwrap(), "picked,read-only,text,image");
        } else {
            assert!(!log.exists(), "sent a photo in {scenario}");
        }
    }
    std::fs::remove_dir_all(cwd).unwrap();
}

#[cfg(test)]
#[tokio::test]
async fn each_acp_reader_restricts_the_session_before_prompting() {
    let cwd = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
    std::fs::create_dir(&cwd).unwrap();
    for (kind, mode) in [
        (AgentKind::Antigravity, "plan"),
        (AgentKind::Cursor, "ask"),
        (AgentKind::Opencode, "plan"),
        (AgentKind::Own, "plan"),
        (AgentKind::Grok, "launch"),
    ] {
        let log = cwd.join(kind.id());
        let mut args = Vec::new();
        restrict_args(kind, &mut args);
        let config = AcpAgentConfig::new("node").args([
            concat!(env!("CARGO_MANIFEST_DIR"), "/tests/inspection.mjs"),
            kind.id(),
            log.to_str().unwrap(),
        ]).args(args);
        let config = restrict_config(kind, config, "picked");
        let blocks = vec![ContentBlock::Image(ImageContent::new("AA==", "image/png"))];
        let result = run_prompt(config, kind, cwd.clone(), None, blocks, Purpose::Inspect("picked".into())).await;
        assert!(result.is_some(), "{kind:?}");
        assert_eq!(std::fs::read_to_string(log).unwrap(), format!("picked,{mode},image"));
    }
    std::fs::remove_dir_all(cwd).unwrap();
}

#[cfg(test)]
#[tokio::test]
async fn a_writer_thinks_little_and_says_what_went_wrong() {
    let cwd = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
    std::fs::create_dir(&cwd).unwrap();
    for (scenario, answer, why) in [("writer", Some("low"), None), ("limit", None, Some("You have hit your limit."))] {
        let log = cwd.join(scenario);
        let config = AcpAgentConfig::new("node").args([concat!(env!("CARGO_MANIFEST_DIR"), "/tests/inspection.mjs"), scenario, log.to_str().unwrap()]);
        let trouble = Trouble::default();
        let blocks = vec![ContentBlock::Text(TextContent::new("write"))];
        let said = run_prompt(config, AgentKind::Antigravity, cwd.clone(), None, blocks, Purpose::Write(trouble.clone())).await;
        assert_eq!(said.as_ref().map(|said| said.0.as_str()), answer);
        assert_eq!(trouble.lock().unwrap().as_deref(), why);
    }
    std::fs::remove_dir_all(cwd).unwrap();
}

#[cfg(test)]
#[tokio::test]
async fn a_lost_model_is_replaced_also_when_the_account_is_named_late() {
    let cwd = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
    std::fs::create_dir(&cwd).unwrap();
    // With an API key or a server of their own, the list doesn't say what the person can use.
    for (scenario, model) in [("late", "other"), ("api-key", "lost"), ("own-server", "lost")] {
        let log = cwd.join(scenario);
        let config = AcpAgentConfig::new("node").args([concat!(env!("CARGO_MANIFEST_DIR"), "/tests/inspection.mjs"), scenario, log.to_str().unwrap()]);
        let blocks = vec![ContentBlock::Text(TextContent::new("write"))];
        run_prompt(config, AgentKind::Codex, cwd.clone(), None, blocks, Purpose::Write(Trouble::default())).await;
        assert_eq!(std::fs::read_to_string(log).unwrap(), format!("{model},edit,text"), "{scenario}");
    }
    std::fs::remove_dir_all(cwd).unwrap();
}
