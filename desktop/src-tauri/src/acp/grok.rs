//! Grok works on a design through nurb's tools, the web and whatever else the person has connected to it, so it
//! starts without its own terminal and file tools.
use super::*;

/// The model gets only the tools its profile names. `search_tool` and `use_tool` reach every connected server.
const PROFILE: &str = "---\nname: nurb\ndescription: Designs things with nurb's tools.\ntools: search_tool, use_tool, web_search, web_fetch\n---\nYou design things with nurb's tools.\n";

/// `grok --deny … agent --agent-profile <file> stdio`. The rules hold too where Grok doesn't load a profile.
pub(super) fn args(cwd: &Path, args: &mut Vec<String>) -> Result<(), String> {
    let path = cwd.join("grok.md");
    std::fs::write(&path, PROFILE).map_err(|error| format!("Could not get Grok ready: {error}"))?;
    let at = args.iter().position(|arg| arg == "agent").map_or(0, |at| at + 1);
    args.splice(at..at, ["--agent-profile".into(), path.to_string_lossy().into_owned()]);
    args.splice(..0, ["--deny", "Bash(*)", "--deny", "Edit(**)"].map(String::from));
    Ok(())
}

/// Grok cuts a longer answer and keeps the rest in a file, which it can't open here. nurb's guide has 60,000 letters.
pub(super) const WHOLE_ANSWERS: (&str, &str) = ("GROK_MAX_MCP_OUTPUT_BYTES", "200000");

#[cfg(test)]
#[test]
fn grok_starts_without_a_terminal_and_keeps_every_connection() {
    let cwd = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
    std::fs::create_dir(&cwd).unwrap();
    let mut said = vec!["agent".to_string(), "stdio".into()];
    args(&cwd, &mut said).unwrap();
    let file = cwd.join("grok.md").to_string_lossy().into_owned();
    assert_eq!(said, ["--deny", "Bash(*)", "--deny", "Edit(**)", "agent", "--agent-profile", &file, "stdio"]);
    assert!(PROFILE.contains("use_tool") && !PROFILE.contains("read_file") && !said.iter().any(|arg| arg.contains("MCP")));
    std::fs::remove_dir_all(cwd).unwrap();
}
