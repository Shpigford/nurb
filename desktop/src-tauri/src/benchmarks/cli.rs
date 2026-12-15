//! Direct invocation of the installed executable. No webview, app library,
//! updater, pairing, or single-instance handoff to a running window.
use super::*;

const HELP: &str = "nurb bench list [quick|standard|advanced]
nurb bench run <quick|standard|advanced> <agent> [--model ID] [--effort LEVEL]
nurb bench history
nurb bench show <id>
nurb bench share <id>             Review the public fields locally
nurb bench share <id> --publish   Publish a Standard or Advanced result on nurb.app
nurb bench withdraw <id>

Runs use your signed-in agent and can consume quota. Each case allows ten minutes.
Agents: claude, codex, cursor, grok, opencode, antigravity, own.";

fn suite(name: &str) -> Result<Suite, String> {
    match name {
        "quick" => Ok(Suite::Quick),
        "standard" => Ok(Suite::Standard),
        "advanced" => Ok(Suite::Advanced),
        _ => Err(HELP.into()),
    }
}

fn target(agent: &str, options: &[String]) -> Result<Target, String> {
    AgentKind::parse(agent)?;
    let mut target = Target {
        agent: agent.into(),
        model: None,
        effort: None,
    };
    for pair in options.chunks(2) {
        let [flag, value] = pair else {
            return Err(HELP.into());
        };
        match flag.as_str() {
            "--model" if target.model.is_none() => target.model = Some(value.clone()),
            "--effort" if target.effort.is_none() => target.effort = Some(value.clone()),
            _ => return Err(HELP.into()),
        }
    }
    Ok(target)
}

pub(crate) fn main(
    mut context: tauri::Context<tauri::Wry>,
    args: &[String],
) -> Result<i32, String> {
    match args {
        [] => {
            println!("{HELP}");
            return Ok(0);
        }
        [arg] if arg == "--help" || arg == "help" => {
            println!("{HELP}");
            return Ok(0);
        }
        [cmd, rest @ ..] if cmd == "list" && rest.len() <= 1 => {
            let cases = benchmark_cases(suite(rest.first().map_or("standard", String::as_str))?);
            let items: Vec<_> = cases
                .iter()
                .map(|c| json!({"id":c.id,"title":c.title,"prompt":c.prompt}))
                .collect();
            println!("{}", json!(items));
            return Ok(0);
        }
        _ => {}
    }
    context.config_mut().app.windows.clear();
    let app = tauri::Builder::default()
        .build(context)
        .map_err(|e| e.to_string())?;
    let handle = app.handle();
    let dir = crate::desktop_data(handle).map_err(|e| e.to_string())?;
    app.manage(AppData(dir.clone()));
    match args {
        [cmd] if cmd == "history" => println!("{}", json!(history::list(&history::folder(handle)))),
        [cmd, id] if cmd == "show" => println!(
            "{}",
            json!(history::benchmark_report(handle.clone(), id.clone())?)
        ),
        [cmd, id] if cmd == "share" => {
            println!(
                "{}",
                submission::benchmark_submission(handle.clone(), id.clone())?
            );
        }
        [cmd, id, flag] if cmd == "share" && flag == "--publish" => {
            let preview = submission::benchmark_submission(handle.clone(), id.clone())?;
            change(handle, id, Some(preview["summary"].clone()))?;
        }
        [cmd, id] if cmd == "withdraw" => change(handle, id, None)?,
        [cmd, name, agent, options @ ..] if cmd == "run" => {
            let choice = target(agent, options)?;
            let suite = suite(name)?;
            let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
            app.manage(Launcher::resolve(dir.clone()));
            app.manage(PrefStore::load(&dir));
            app.manage(SessionStore::load(&dir));
            app.manage(Benchmarks::default());
            app.manage(acp::Chats::new());
            app.manage(crate::claude::Drivers::new());
            let result = tauri::async_runtime::block_on(execute(handle, suite, choice));
            app.state::<Benchmarks>().shutdown();
            app.state::<acp::Chats>().shutdown();
            app.state::<crate::claude::Drivers>().shutdown();
            let report = result?;
            println!("{}", json!(report));
            return Ok(if !report.complete() || report.save_error.is_some() {
                2
            } else if report.cases.iter().any(|c| c.state == "failed") {
                1
            } else {
                0
            });
        }
        _ => return Err(HELP.into()),
    }
    Ok(0)
}

fn change(app: &AppHandle, id: &str, confirmed: Option<Value>) -> Result<(), String> {
    let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
    let publish = confirmed.is_some();
    tauri::async_runtime::block_on(submission::benchmark_share(
        app.clone(),
        id.into(),
        confirmed,
    ))?;
    println!("{}", json!({"published":publish}));
    Ok(())
}

async fn execute(app: &AppHandle, suite: Suite, choice: Target) -> Result<Report, String> {
    if !crate::provision::provision_status(app.clone()).await? {
        return Err("Open nurb once to finish installing the engine and agents.".into());
    }
    let mut report = prepare(app, suite, choice)?;
    let _lock = history::acquire(&history::folder(app))?;
    diagnostic!(
        "Running {} cases with {}. This uses your configured account.",
        report.cases.len(),
        report.agent
    );
    let (stop, mut cancel) = oneshot::channel();
    let work = run(app, report, &mut cancel);
    tokio::pin!(work);
    report = tokio::select! {
        finished = &mut work => finished,
        _ = tokio::signal::ctrl_c() => {
            let _ = stop.send(());
            work.await
        }
    };
    report.running = false;
    publish(app, &mut report);
    Ok(report)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn malformed_cli_options_never_start_a_run() {
        assert!(suite("all").is_err());
        assert!(target("unknown", &[]).is_err());
        assert!(target("codex", &["--model".into()]).is_err());
        assert!(target(
            "codex",
            &["--model".into(), "a".into(), "--model".into(), "b".into()]
        )
        .is_err());
    }
}
