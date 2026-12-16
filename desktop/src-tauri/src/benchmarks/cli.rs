//! Direct invocation of the installed executable. No webview, app library,
//! updater, pairing, or single-instance handoff to a running window.
use super::*;

const HELP: &str = "nurb bench list
nurb bench run <agent> --model ID [--effort LEVEL] [--minutes 5|15|30]
nurb bench history
nurb bench show <id>
nurb bench summary <id>
nurb bench retry <id>
nurb bench withdraw <id>

Completed scores, model IDs and settings automatically join the selected leaderboard.
Runs require a connection to the leaderboard, use your signed-in agent and can consume quota. Limits are 5 min or 3 turns (default), 15 min or 6 turns, 30 min or 18 turns.
Agents: claude, codex, cursor, grok, opencode, antigravity, own.";

fn target(agent: &str, options: &[String]) -> Result<(Target, u64), String> {
    AgentKind::parse(agent)?;
    let mut model = None;
    let mut minutes = None;
    let mut effort = None;
    for pair in options.chunks(2) {
        let [flag, value] = pair else {
            return Err(HELP.into());
        };
        match flag.as_str() {
            "--minutes" if minutes.is_none() => minutes = Some(value.parse().map_err(|_| HELP)?),
            "--model" if model.is_none() => model = Some(value.clone()),
            "--effort" if effort.is_none() => effort = Some(value.clone()),
            _ => return Err(HELP.into()),
        }
    }
    let minutes = minutes.unwrap_or(5);
    catalog::limit(minutes)?;
    Ok((
        Target {
            agent: agent.into(),
            model: model.ok_or(HELP)?,
            effort,
        },
        minutes,
    ))
}

pub(crate) fn main(
    mut context: tauri::Context<tauri::Wry>,
    args: &[String],
) -> Result<i32, String> {
    if args.is_empty() || matches!(args, [arg] if arg == "--help" || arg == "help") {
        println!("{HELP}\nLeaderboard: {}", distribution::benchmark_board());
        #[cfg(debug_assertions)]
        println!("Local calibration only: nurb bench calibrate <case> <agent> --model ID [--effort LEVEL]");
        return Ok(0);
    }
    if matches!(args, [cmd] if cmd == "list") {
        let cases = catalog::cases();
        let items: Vec<_> = cases
            .iter()
            .map(|c| json!({"id":c.id,"title":c.title,"prompt":c.prompt}))
            .collect();
        println!("{}", json!(items));
        return Ok(0);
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
        [cmd, id] if cmd == "summary" => {
            println!(
                "{}",
                submission::benchmark_submission(handle.clone(), id.clone())?
            );
        }
        [cmd, id] if cmd == "retry" => change(handle, id, true)?,
        [cmd, id] if cmd == "withdraw" => change(handle, id, false)?,
        [cmd, args @ ..] if cmd == "run" || (cfg!(debug_assertions) && cmd == "calibrate") => {
            let (pilot, args) = if cmd == "calibrate" {
                let (id, rest) = args.split_first().ok_or(HELP)?;
                (Some(id.as_str()), rest)
            } else {
                (None, args)
            };
            let [agent, options @ ..] = args else {
                return Err(HELP.into());
            };
            let (choice, minutes) = target(agent, options)?;
            if pilot.is_some() && options.iter().any(|arg| arg == "--minutes") {
                return Err("Calibration runs one challenge with a ten-minute limit.".into());
            }
            let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
            app.manage(Launcher::resolve(dir.clone()));
            app.manage(PrefStore::load(&dir));
            app.manage(SessionStore::load(&dir));
            app.manage(Benchmarks::default());
            app.manage(acp::Chats::new());
            app.manage(crate::claude::Drivers::new());
            let result = tauri::async_runtime::block_on(execute(handle, minutes, choice, pilot));
            app.state::<Benchmarks>().shutdown();
            app.state::<acp::Chats>().shutdown();
            app.state::<crate::claude::Drivers>().shutdown();
            let report = result?;
            println!("{}", json!(report));
            if let Some(error) = report.submission_error {
                return Err(format!("{error} Retry with nurb bench retry {}", report.id));
            }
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

fn change(app: &AppHandle, id: &str, publish: bool) -> Result<(), String> {
    let _ = rustls::crypto::aws_lc_rs::default_provider().install_default();
    tauri::async_runtime::block_on(submission::benchmark_share(app.clone(), id.into(), publish))?;
    println!("{}", json!({"published":publish}));
    Ok(())
}

async fn execute(
    app: &AppHandle,
    minutes: u64,
    choice: Target,
    pilot: Option<&str>,
) -> Result<Report, String> {
    if !crate::provision::provision_status(app.clone()).await? {
        return Err("Open nurb once to finish installing the engine and agents.".into());
    }
    let _lock = history::acquire(&history::folder(app))?;
    let (report, minutes) = match pilot {
        #[cfg(debug_assertions)]
        Some(id) => {
            let version = app.package_info().version.to_string();
            let report = calibration::prepare(configured(version, choice)?, id)?;
            diagnostic!("Testing {} locally. This uses one agent turn.", id);
            (report, 10)
        }
        #[cfg(not(debug_assertions))]
        Some(_) => return Err(HELP.into()),
        None => {
            let report = prepare(app, choice, minutes).await?;
            diagnostic!(
                "Running {} cases with {}. Completed scores, model IDs and settings go to {}.",
                report.cases.len(),
                report.agent,
                distribution::benchmark_board()
            );
            (report, minutes)
        }
    };
    let (stop, mut cancel) = oneshot::channel();
    let work = run(app, report, &mut cancel, minutes);
    tokio::pin!(work);
    let report = tokio::select! {
        finished = &mut work => finished,
        _ = tokio::signal::ctrl_c() => {
            let _ = stop.send(());
            work.await
        }
    };
    Ok(report)
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn malformed_cli_options_never_start_a_run() {
        assert!(target(
            "codex",
            &[
                "--model".into(),
                "a".into(),
                "--minutes".into(),
                "90".into()
            ]
        )
        .is_err());
        assert!(target("codex", &[]).is_err());
        assert!(target("unknown", &[]).is_err());
        assert!(target("codex", &["--model".into()]).is_err());
        assert!(target(
            "codex",
            &["--model".into(), "a".into(), "--model".into(), "b".into()]
        )
        .is_err());
    }
}
