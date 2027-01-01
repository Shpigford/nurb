//! A short name for a new part, from the person's own agent, while the real
//! turn is still thinking. Until the agent writes the part it has no name, and
//! the opening words of a prompt make a poor header ("I want to make a banana
//! airpod pro…"). One single-turn call to the agent the chat runs on, on its
//! cheapest model where the CLI lets us pick one, so nothing needs a key or a
//! subscription the person does not already have. Any failure is silent: the
//! prompt's words stay until the agent names the part itself.

use std::time::Duration;

use tauri::Manager;

use crate::acp::sandbox;
use crate::agents::AgentKind;

const ASK: &str = "Name the thing this person wants to make in 2 to 4 plain words, \
title case, no quotes. Reply with the name and nothing else.\n\nWhat they said: ";

/// The CLI invocation for one single-turn answer, or None when this agent has
/// no way to give one here.
fn command(launcher: &crate::env::Launcher, kind: AgentKind, prompt: String) -> Option<(String, Vec<String>)> {
    let native = || kind.native_bin().map(|bin| bin.to_string_lossy().into_owned());
    let args = |list: &[&str]| list.iter().map(|arg| arg.to_string()).collect::<Vec<_>>();
    Some(match kind {
        AgentKind::Claude => {
            let mut a = args(&["-p", "--model", "haiku", "--tools", "", "--no-session-persistence", "--setting-sources", "", "--strict-mcp-config"]);
            a.push(prompt);
            (native()?, a)
        }
        AgentKind::Codex => {
            let mut a = args(&["exec", "--skip-git-repo-check", "--ephemeral", "-s", "read-only", "-c", "model_reasoning_effort=\"low\""]);
            // Skip the same Git marketplace refresh as chat.
            #[cfg(target_os = "macos")]
            a.extend(args(&["--disable", "plugins"]));
            a.push(prompt);
            match launcher.paths() {
                // Windows installs a native executable; Unix uses the npm
                // script through the provisioned Node runtime.
                Some(paths) if cfg!(windows) => (paths.codex_cli().to_string_lossy().into_owned(), a),
                Some(paths) => {
                    let mut with_script = vec![paths.codex_cli().to_string_lossy().into_owned()];
                    with_script.extend(a);
                    (paths.node_bin().to_string_lossy().into_owned(), with_script)
                }
                None => ("codex".into(), a),
            }
        }
        AgentKind::Cursor => {
            let mut a = args(&["-p", "--output-format", "text"]);
            a.push(prompt);
            (native()?, a)
        }
        AgentKind::Grok | AgentKind::Antigravity => (native()?, vec!["-p".into(), prompt]),
        // A local or user-configured OpenCode model may be slow or still loading;
        // the agent names the part itself.
        AgentKind::Opencode | AgentKind::Own => return None,
    })
}

/// The model's answer as a title, or None when it is not one: a refusal, a
/// question back, or a paragraph.
fn title_from(output: &str) -> Option<String> {
    let line = output.lines().map(str::trim).filter(|line| !line.is_empty()).last()?;
    let title = line.trim_matches(|c: char| c == '"' || c == '\'' || c == '*' || c == '.' || c.is_whitespace());
    let words = title.split_whitespace().count();
    (1..=6).contains(&words).then(|| title.to_string()).filter(|t| t.len() <= 60 && !t.contains('?'))
}

pub(crate) async fn name_part(app: tauri::AppHandle, agent: String, text: String) -> Option<String> {
    let kind = AgentKind::parse(&agent).ok()?;
    let text = text.trim();
    if text.is_empty() {
        return None;
    }
    let launcher = app.state::<crate::env::Launcher>().inner().clone();
    let prompt = format!("{ASK}{}", text.chars().take(2000).collect::<String>());
    title_from(&single_answer(&launcher, kind, prompt).await?)
}

pub(crate) async fn single_answer(launcher: &crate::env::Launcher, kind: AgentKind, prompt: String) -> Option<String> {
    let (program, args) = command(launcher, kind, prompt)?;
    let (fine, text) = answer(launcher, kind, program, args, None, Duration::from_secs(45)).await?;
    fine.then_some(text)
}

/// The same for Claude with a long question. It goes in through stdin, because Windows
/// takes about 32,000 characters on a command line. Whether it worked, and what came: a limit
/// or a missing sign-in says so there too.
pub(crate) async fn long_answer(launcher: &crate::env::Launcher, who: &str, prompt: String, limit: Duration) -> Option<(bool, String)> {
    let program = AgentKind::Claude.native_bin()?.to_string_lossy().into_owned();
    let args = ["-p", "--model", "sonnet", "--tools", "", "--no-session-persistence", "--setting-sources", "", "--strict-mcp-config", "--system-prompt", who];
    answer(launcher, AgentKind::Claude, program, args.map(String::from).to_vec(), Some(prompt), limit).await
}

async fn answer(launcher: &crate::env::Launcher, kind: AgentKind, program: String, mut args: Vec<String>, said: Option<String>, limit: Duration) -> Option<(bool, String)> {
    let key = crate::gemini::configure(kind, &mut args).ok()?;
    // A scratch folder to stand in, under the same sandbox every agent runs in.
    let cwd = std::env::temp_dir().join("nurb-naming");
    std::fs::create_dir_all(&cwd).ok()?;
    let (program, args) = sandbox::wrap(program, args, &cwd, launcher);
    let mut command = crate::process::async_command(program);
    if let Some(key) = key {
        command.env(crate::gemini::KEY_ENV, key);
    }
    command
        .args(args)
        .env("PATH", launcher.adapter_path().unwrap_or_else(|| crate::env::user_path().into()))
        .current_dir(&cwd)
        .stdin(if said.is_some() { std::process::Stdio::piped() } else { std::process::Stdio::null() })
        .stdout(std::process::Stdio::piped())
        .stderr(std::process::Stdio::null())
        .kill_on_drop(true);
    let output = tokio::time::timeout(limit, said_to(&mut command, said)).await.ok()?.ok()?;
    Some((output.status.success(), String::from_utf8(output.stdout).ok()?))
}

/// What a program answers. It may start to answer before it has read everything.
async fn said_to(command: &mut tokio::process::Command, said: Option<String>) -> std::io::Result<std::process::Output> {
    use tokio::io::AsyncWriteExt;
    let mut child = command.spawn()?;
    let stdin = child.stdin.take();
    let asks = async move {
        if let (Some(text), Some(mut stdin)) = (said, stdin) {
            // One that closes early says why in its answer.
            let _ = stdin.write_all(text.as_bytes()).await;
        }
    };
    tokio::join!(asks, child.wait_with_output()).1
}

#[cfg(test)]
mod tests {
    use super::title_from;

    #[cfg(unix)]
    #[test]
    fn a_question_longer_than_a_command_line_goes_in_whole() {
        // `cat` stands in for the agent: it says what it was asked.
        let long = "a".repeat(400_000);
        let mut command = tokio::process::Command::new("cat");
        command.stdin(std::process::Stdio::piped()).stdout(std::process::Stdio::piped());
        let back = tauri::async_runtime::block_on(super::said_to(&mut command, Some(long.clone()))).unwrap();
        assert_eq!(String::from_utf8(back.stdout).unwrap(), long);
    }

    #[test]
    fn provisioned_codex_naming_uses_the_platform_cli_without_widening_permissions() {
        let paths = crate::env::Paths::new(std::env::temp_dir().join("nurb naming runtime"));
        let launcher = crate::env::Launcher::Provisioned { paths: paths.clone() };
        let (program, args) = super::command(&launcher, crate::agents::AgentKind::Codex, "a hook".into()).unwrap();
        if cfg!(windows) {
            assert_eq!(program, paths.codex_cli().to_string_lossy());
            assert_eq!(args[0], "exec");
        } else {
            assert_eq!(program, paths.node_bin().to_string_lossy());
            assert_eq!(args[0], paths.codex_cli().to_string_lossy());
            assert_eq!(args[1], "exec");
        }
        assert!(args.windows(2).any(|pair| pair == ["-s", "read-only"]));
        #[cfg(target_os = "macos")]
        assert!(args.windows(2).any(|pair| pair == ["--disable", "plugins"]));
        assert_eq!(args.last().unwrap(), "a hook");
    }

    #[test]
    fn only_a_short_answer_is_a_title() {
        assert_eq!(title_from("Banana AirPods Pro Holder\n").as_deref(), Some("Banana AirPods Pro Holder"));
        assert_eq!(title_from("  \"Door Wedge.\"  ").as_deref(), Some("Door Wedge"));
        assert_eq!(title_from("thinking...\n**Shelf Bracket**").as_deref(), Some("Shelf Bracket"));
        assert_eq!(title_from("Could you tell me more about what it holds?"), None);
        assert_eq!(title_from("I would call this part something like a holder for your earbuds case"), None);
        assert_eq!(title_from(""), None);
    }
}
