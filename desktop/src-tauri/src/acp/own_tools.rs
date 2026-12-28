//! What an AI may use in a nurb chat: nurb's tools and the web. Its terminal, its file tools and the
//! person's other connections (their mail, their shops) stay out of the chat, by each AI's own switches.
//! Claude and OpenCode have theirs in claude.rs and own_model.rs.
use super::*;

const NAME: &str = "nurb";
const ABOUT: &str = "Designs things with nurb's tools.";

/// Grok gives the model only the tools its profile names. Antigravity keeps the tool that reads files,
/// because it writes what nurb's tools take, and long answers, into files of its own. `policy.rs` holds it to those.
fn profile(kind: AgentKind) -> Option<(&'static str, String)> {
    let (file, settings) = match kind {
        AgentKind::Grok => ("grok.md", "tools: search_tool, use_tool, web_search, web_fetch\n"),
        AgentKind::Antigravity => (".agents/agents/nurb.md", "inheritMcp: false\ntools:\n  - search_web\n  - read_file\n"),
        _ => return None,
    };
    Some((file, format!("---\nname: {NAME}\ndescription: {ABOUT}\n{settings}---\nYou design things with nurb's tools.\n")))
}

/// Rules that refuse every server's tools but nurb's. A refusal always wins in Grok, so none can say
/// "all but this one": each names a letter where another server's name leaves nurb's.
fn no_other_server() -> Vec<String> {
    let ours = format!("{}__", mcp::ENTRY);
    ours.char_indices().map(|(at, letter)| format!("MCPTool({}[!{letter}]*)", &ours[..at])).collect()
}

pub(super) fn args(kind: AgentKind, cwd: &Path, args: &mut Vec<String>) -> Result<(), String> {
    let Some((file, text)) = profile(kind) else { return Ok(()) };
    let path = cwd.join(file);
    std::fs::create_dir_all(path.parent().unwrap_or(cwd))
        .and_then(|()| std::fs::write(&path, text))
        .map_err(|error| format!("Could not get {} ready: {error}", kind.label()))?;
    if kind == AgentKind::Antigravity {
        args.extend(["--agent".into(), NAME.into()]);
        return Ok(());
    }
    // `grok <rules> agent --agent-profile <file> stdio`
    let at = args.iter().position(|arg| arg == "agent").map_or(0, |at| at + 1);
    args.splice(at..at, ["--agent-profile".into(), path.to_string_lossy().into_owned()]);
    let refused = ["Bash(*)".into(), "Edit(**)".into()].into_iter().chain(no_other_server());
    args.splice(..0, refused.flat_map(|rule| ["--deny".into(), rule]).collect::<Vec<_>>());
    Ok(())
}

pub(super) fn config(kind: AgentKind, config: AcpAgentConfig) -> AcpAgentConfig {
    match kind {
        AgentKind::Codex => config.env("CODEX_CONFIG", codex(&codex_servers()).to_string()),
        // Servers that Grok would take over from other programs or fetch for the account.
        AgentKind::Grok => ["GROK_MANAGED_MCPS_ENABLED", "GROK_CLAUDE_MCPS_ENABLED", "GROK_CURSOR_MCPS_ENABLED"]
            .into_iter()
            .fold(config, |config, name| config.env(name, "false"))
            // It cuts a longer answer and keeps the rest in a file, which it can't open here. nurb's guide has 60,000 letters.
            .env("GROK_MAX_MCP_OUTPUT_BYTES", "200000"),
        _ => config,
    }
}

/// Whatever the person's own Codex is set to: the web is on, because a board nobody knows is only on its maker's page.
fn codex(servers: &[String]) -> serde_json::Value {
    let off = ["shell_tool", "unified_exec", "view_image", "image_generation", "multi_agent", "code_mode_host", "apps", "plugins", "computer_use", "browser_use"];
    serde_json::json!({
        "web_search": "live",
        "features": off.iter().map(|name| (name.to_string(), false.into())).collect::<serde_json::Map<_, _>>(),
        "mcp_servers": servers.iter().map(|name| (name.clone(), serde_json::json!({ "enabled": false }))).collect::<serde_json::Map<_, _>>(),
    })
}

/// Codex has no switch for all of them, so each is switched off by its name.
fn codex_servers() -> Vec<String> {
    let path = crate::agents::codex_home().join("config.toml");
    let Ok(text) = std::fs::read_to_string(&path) else { return Vec::new() };
    servers_in(&text)
}

fn servers_in(config: &str) -> Vec<String> {
    let config: toml::Table = config.parse().unwrap_or_default();
    config.get("mcp_servers").and_then(toml::Value::as_table).map(|servers| servers.keys().cloned().collect()).unwrap_or_default()
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn grok_gets_a_profile_and_refuses_every_server_but_nurbs() {
        let cwd = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        std::fs::create_dir(&cwd).unwrap();
        let mut said = vec!["agent".to_string(), "stdio".into()];
        args(AgentKind::Grok, &cwd, &mut said).unwrap();
        let file = cwd.join("grok.md").to_string_lossy().into_owned();
        assert_eq!(said[said.len() - 4..], ["agent".to_string(), "--agent-profile".into(), file.clone(), "stdio".into()]);
        assert!(std::fs::read_to_string(file).unwrap().contains("tools: search_tool, use_tool, web_search, web_fetch\n"));
        let rules = no_other_server();
        assert_eq!(rules[0], "MCPTool([!n]*)");
        assert_eq!(rules.last().unwrap(), "MCPTool(nurb_app_[!_]*)");
        assert!(rules.iter().all(|rule| said.contains(rule)));
        std::fs::remove_dir_all(cwd).unwrap();
    }

    #[test]
    fn antigravity_gets_an_agent_without_a_terminal_or_other_servers() {
        let cwd = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
        std::fs::create_dir(&cwd).unwrap();
        let mut said = vec!["acp".to_string()];
        args(AgentKind::Antigravity, &cwd, &mut said).unwrap();
        assert_eq!(said, ["acp", "--agent", "nurb"]);
        let text = std::fs::read_to_string(cwd.join(".agents/agents/nurb.md")).unwrap();
        assert!(text.contains("inheritMcp: false\n") && !text.contains("run_command"));
        std::fs::remove_dir_all(cwd).unwrap();
    }

    #[test]
    fn codex_switches_off_each_server_of_the_persons_own() {
        let found = servers_in("model = \"x\"\n[mcp_servers.mail]\nurl = \"https://a.example\"\n[mcp_servers.\"my shop\".env]\nA = \"1\"\n");
        assert_eq!(found, ["mail", "my shop"]);
        assert!(servers_in("not toml [").is_empty());
        let config = codex(&found);
        assert_eq!(config["web_search"], "live");
        assert_eq!(config["features"]["shell_tool"], false);
        assert_eq!(config["mcp_servers"]["my shop"]["enabled"], false);
    }
}
