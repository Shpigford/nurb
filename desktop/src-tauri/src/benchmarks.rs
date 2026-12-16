//! Each challenge gets an ordinary desktop turn and a disposable engine.
//! Only the report outlives the scratch libraries. No screen owns the queue.
use crate::{
    acp,
    agents::AgentKind,
    env::Launcher,
    prefs::{ConfigRow, PrefStore},
    sessions::SessionStore,
    turns::{AppHost, Message, Phase, Project, Turns, Update},
    AppData, ServeInfo, Supervisor,
};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use std::{
    collections::BTreeMap,
    fs,
    path::PathBuf,
    sync::{Arc, Mutex},
    time::{Duration, Instant, SystemTime, UNIX_EPOCH},
};
use tauri::{AppHandle, Emitter, Manager};
use tokio::sync::{mpsc, oneshot};
use uuid::Uuid;

#[cfg(debug_assertions)]
mod calibration;
mod catalog;
pub(crate) mod cli;
pub(crate) mod distribution;
pub(crate) mod history;
mod preview;
pub(crate) mod submission;

const CASES: &str = include_str!("../../benchmarks/parts/cases.json");
const BRACKET: &str = include_str!("../../benchmarks/parts/bracket.py");
const LIMIT: Duration = Duration::from_secs(600);
type Picks = Vec<(String, String)>;
type Checks = BTreeMap<String, bool>;

pub(crate) struct Trial {
    pub serve: ServeInfo,
    pub project: PathBuf,
    pub home: PathBuf,
    pub picks: Picks,
    pub sessions: SessionStore,
    pub actual: Mutex<Picks>,
}

impl Trial {
    pub fn confirm(&self, rows: &[ConfigRow]) -> Result<(), String> {
        let actual: Picks = rows
            .iter()
            .filter(|r| crate::prefs::SHOWN.contains(&r.category.as_str()))
            .map(|r| (r.category.clone(), r.value.clone()))
            .collect();
        if self.picks.iter().any(|pick| !actual.contains(pick)) {
            return Err("The agent could not use the selected settings. Choose a different model or thinking level.".into());
        }
        *self.actual.lock().unwrap() = actual;
        Ok(())
    }
}

#[derive(Clone, Serialize, Deserialize, Default)]
#[serde(default, rename_all = "camelCase")]
struct Preview {
    light: String,
    dark: String,
}

#[derive(Clone, Serialize, Deserialize, Default)]
#[serde(default, rename_all = "camelCase")]
pub(crate) struct Case {
    id: String,
    title: String,
    prompt: String,
    fixture: Option<String>,
    state: String,
    started: u64,
    elapsed: u64,
    preview: Option<Preview>,
    checks: Checks,
    error: Option<String>,
    actual: Picks,
}

#[derive(Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Report {
    id: String,
    suite: String,
    save_error: Option<String>,
    submission_error: Option<String>,
    version: String,
    agent: String,
    adapter: Option<String>,
    requested: Picks,
    cases: Vec<Case>,
    running: bool,
}

fn fresh(version: String) -> Report {
    let cases = catalog::cases();
    Report {
        id: Uuid::new_v4().simple().to_string(),
        save_error: None,
        submission_error: None,
        suite: catalog::get().current.clone(),
        version,
        agent: String::new(),
        adapter: None,
        requested: vec![],
        cases,
        running: false,
    }
}

#[derive(Default)]
pub(crate) struct Benchmarks(Mutex<Job>);

#[derive(Default)]
struct Job {
    report: Option<Report>,
    stop: Option<oneshot::Sender<()>>,
    scratch: Option<(Arc<Supervisor>, PathBuf)>,
}

impl Benchmarks {
    pub fn shutdown(&self) {
        let mut job = self.0.lock().unwrap();
        if let Some(stop) = job.stop.take() {
            let _ = stop.send(());
        }
        if let Some((serve, root)) = job.scratch.take() {
            serve.shutdown();
            let _ = fs::remove_dir_all(root);
        }
    }
}

#[tauri::command]
pub(crate) fn benchmark_status(app: AppHandle) -> Option<Report> {
    app.state::<Benchmarks>().0.lock().unwrap().report.clone()
}

#[tauri::command]
pub(crate) fn benchmark_cases() -> Vec<Case> {
    catalog::cases()
}

fn checkpoint(app: &AppHandle, report: &mut Report) {
    report.save_error = None;
    report.save_error = history::save(&history::folder(app), report)
        .err()
        .map(|e| format!("Could not save this report. {e}"));
    let service = app.state::<Benchmarks>();
    let mut job = service.0.lock().unwrap();
    job.report = Some(report.clone());
    if !report.running {
        job.stop = None;
    }
    drop(job);
    let _ = app.emit("benchmark", &*report);
}

#[tauri::command]
pub(crate) fn benchmark_stop(app: AppHandle) {
    if let Some(stop) = app.state::<Benchmarks>().0.lock().unwrap().stop.take() {
        let _ = stop.send(());
    }
}

#[derive(Deserialize)]
pub(crate) struct Target {
    agent: String,
    model: String,
    effort: Option<String>,
}

async fn prepare(app: &AppHandle, target: Target, minutes: u64) -> Result<Report, String> {
    catalog::limit(minutes)?;
    let mut report = configured(app.package_info().version.to_string(), target)?;
    submission::assign(app, &mut report, minutes).await?;
    Ok(report)
}

fn configured(version: String, target: Target) -> Result<Report, String> {
    let kind = AgentKind::parse(&target.agent)?;
    let mut report = fresh(version);
    report.agent = target.agent;
    report.adapter = kind.adapter().map(String::from);
    if kind == AgentKind::Own {
        let configured = crate::own_model::load().ok_or("Set up your model first.")?;
        if target.model != configured.reference() || target.effort.is_some() {
            return Err("Choose the model configured in Settings.".into());
        }
    }
    if !submission::public_name(&target.model)
        || target
            .effort
            .as_ref()
            .is_some_and(|v| !submission::public_name(v) || v.len() > 24)
    {
        return Err(
            "Choose a specific model and thinking level that the leaderboard accepts.".into(),
        );
    }
    report.requested = vec![("model".into(), target.model)];
    if let Some(effort) = target.effort {
        report.requested.push(("thought_level".into(), effort));
    }
    report.running = true;
    Ok(report)
}

#[tauri::command]
pub(crate) async fn benchmark_start(
    app: AppHandle,
    target: Target,
    minutes: u64,
) -> Result<(), String> {
    if crate::phone::using_remote(&app) {
        return Err("Switch to this computer’s engine before running a benchmark.".into());
    }
    let lock = history::acquire(&history::folder(&app))?;
    let pending = prepare(&app, target, minutes).await?;
    let (tx, mut rx) = oneshot::channel();
    {
        let service = app.state::<Benchmarks>();
        let mut job = service.0.lock().unwrap();
        job.stop = Some(tx);
        job.report = Some(pending.clone());
    }
    tauri::async_runtime::spawn(async move {
        run(&app, pending, &mut rx, minutes).await;
        drop(lock);
    });
    Ok(())
}

impl Case {
    fn graded(&self) -> bool {
        matches!(self.state.as_str(), "passed" | "failed")
    }
}

impl Report {
    fn complete(&self) -> bool {
        self.cases.iter().all(Case::graded)
    }
}

async fn run(
    app: &AppHandle,
    mut report: Report,
    stop: &mut oneshot::Receiver<()>,
    minutes: u64,
) -> Report {
    let deadline = tokio::time::Instant::now() + Duration::from_secs(minutes * 60);
    let launcher = app.state::<Launcher>().inner().clone();
    for index in 0..report.cases.len() {
        diagnostic!(
            "[benchmark] {}/{} {}",
            index + 1,
            report.cases.len(),
            report.cases[index].title
        );
        let root = app
            .state::<AppData>()
            .0
            .join("benchmarks")
            .join(Uuid::new_v4().simple().to_string());
        let engine = Arc::new(Supervisor::scratch(
            launcher.clone(),
            root.join("home"),
            report.version.clone(),
        ));
        app.state::<Benchmarks>().0.lock().unwrap().scratch = Some((engine.clone(), root.clone()));
        let started = Instant::now();
        report.cases[index].started = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default()
            .as_millis() as u64;
        report.cases[index].state = "running".into();
        checkpoint(app, &mut report);
        let result = tokio::select! {
            biased;
            _ = &mut *stop => None,
            _ = tokio::time::sleep_until(deadline) => None,
            _ = tokio::time::sleep(LIMIT) => Some(Err("Time limit reached after 10 minutes.".into())),
            result = attempt(app, &mut report, index, root.clone(), engine.clone()) => Some(result),
        };
        let case = &mut report.cases[index];
        case.elapsed = started.elapsed().as_millis() as u64;
        match result {
            None => case.state = "stopped".into(),
            Some(Err(message)) => {
                case.state = if started.elapsed() >= LIMIT {
                    "timeout"
                } else {
                    "error"
                }
                .into();
                case.error = Some(message);
            }
            Some(Ok(checks)) => {
                case.state = if !checks.is_empty() && checks.values().all(|&ok| ok) {
                    "passed"
                } else {
                    "failed"
                }
                .into();
                case.checks = checks;
            }
        }
        let done = !case.graded();
        checkpoint(app, &mut report);
        let _ = tauri::async_runtime::spawn_blocking(move || {
            engine.shutdown();
            let _ = fs::remove_dir_all(root);
        })
        .await;
        app.state::<Benchmarks>().0.lock().unwrap().scratch = None;
        if done {
            break;
        }
    }
    report.running = false;
    // The last checkpoint already holds the graded cases if the app quits during upload.
    if catalog::get().sets.contains_key(&report.suite) && report.cases.iter().any(Case::graded) {
        report.submission_error = submission::send(app, &report, submission::Action::Finish)
            .await
            .err();
    }
    checkpoint(app, &mut report);
    report
}

pub(crate) struct Active(pub Arc<Project>);
impl Drop for Active {
    fn drop(&mut self) {
        self.0.stop();
        self.0.end();
    }
}

// A tool completion may have changed the preview. Only the idle transition
// resolves the turn. The initial idle snapshot never counts as completion.
pub(crate) fn watch(project: &Arc<Project>) -> mpsc::UnboundedReceiver<Option<Result<(), String>>> {
    let (tx, rx) = mpsc::unbounded_channel();
    project.watch(Box::new(move |event| match event {
        Update::Status { status } if !status.permissions.is_empty() => {
            let _ = tx.send(Some(Err(
                "The agent requested permission. This check only uses nurb tools.".into(),
            )));
        }
        Update::Status { status } if status.phase == Phase::Idle => {
            let _ = tx.send(Some(status.trouble.map_or(Ok(()), Err)));
        }
        Update::Event { entry } => {
            let completed = match entry.event {
                acp::ChatEvent::ToolCall { status, .. } => status == "completed",
                acp::ChatEvent::ToolCallUpdate { status, .. } => {
                    status.as_deref() == Some("completed")
                }
                _ => false,
            };
            if completed {
                let _ = tx.send(None);
            }
        }
        _ => {}
    }));
    rx
}

async fn attempt(
    app: &AppHandle,
    report: &mut Report,
    index: usize,
    root: PathBuf,
    engine: Arc<Supervisor>,
) -> Result<Checks, String> {
    let serve = tauri::async_runtime::spawn_blocking(move || engine.ensure())
        .await
        .map_err(|e| e.to_string())??;
    if report.agent == "own"
        && crate::own_model::load().map(|c| c.reference()).as_ref()
            != report.requested.first().map(|(_, model)| model)
    {
        return Err("Your model changed. Start a new check with your current settings.".into());
    }
    let case = &report.cases[index];
    let id = Uuid::new_v4().simple().to_string();
    #[cfg(debug_assertions)]
    let assembly = calibration::assembly(&case.id);
    #[cfg(not(debug_assertions))]
    let assembly = false;
    acp::mcp::post(
        &serve,
        "/api/projects".into(),
        json!({"id":id,"name":case.title,"folder":assembly}),
    )
    .await?;
    if let Some(name) = &case.fixture {
        let source = match name.as_str() {
            "bracket" => BRACKET,
            "pocket" => include_str!("../../benchmarks/parts/pocket.py"),
            #[cfg(debug_assertions)]
            "dock" | "rack" => calibration::starter(name),
            _ => return Err("Missing benchmark fixture.".into()),
        };
        // Saving a starter part includes its first build. Give it the same
        // budget as project creation, still inside the overall case deadline.
        acp::mcp::post(
            &serve,
            format!("/api/projects/{id}/parts/{name}/source"),
            json!({"source": source}),
        )
        .await?;
    }
    let project = root.join("projects").join(&id);
    fs::create_dir_all(&project).map_err(|e| e.to_string())?;
    let trial = Arc::new(Trial {
        project,
        serve,
        home: root.join("home"),
        sessions: SessionStore::load(&root),
        picks: report.requested.clone(),
        actual: Mutex::default(),
    });
    let turns = Turns::new(Arc::new(AppHost(app.clone(), Some(trial.clone()))));
    let active = Active(turns.project(&id));
    let mut rx = watch(&active.0);
    active.0.send(Message {
        id: Uuid::new_v4().simple().to_string(),
        text: case.prompt.clone(),
        files: vec![],
        agent: report.agent.clone(),
        new_part: false,
        chat_id: None,
        whole_project: assembly,
        on_stage: None,
        from: None,
    });
    let mut last = String::new();
    let client = reqwest::Client::builder()
        .no_proxy()
        .timeout(Duration::from_secs(4))
        .build()
        .map_err(|e| e.to_string())?;
    loop {
        let end = rx.recv().await.ok_or("The agent disconnected.")?;
        if let Some(ref outcome) = end {
            outcome.clone()?;
        }
        if end.is_none() && !rx.is_empty() {
            continue;
        }
        let case = &mut report.cases[index];
        if let Some((url, png)) = preview::preview(&client, trial.serve.port, &id, &last).await {
            case.preview = png;
            last = url;
            checkpoint(app, report);
        }
        if end.is_some() {
            break;
        }
    }
    drop(active);
    let case = &mut report.cases[index];
    case.actual = trial.actual.lock().unwrap().clone();
    case.state = "grading".into();
    checkpoint(app, report);
    let launcher = app.state::<Launcher>();
    let mut command = launcher.module("nurb.benchmark");
    #[cfg(debug_assertions)]
    if report.suite == calibration::SUITE {
        command = calibration::grader(&launcher);
    }
    command
        .env("NURB_HOME", &trial.home)
        .env("XDG_CONFIG_HOME", trial.home.join("config"))
        .args([&trial.serve.port.to_string(), &id, &report.cases[index].id]);
    let output = tokio::process::Command::from(command)
        .kill_on_drop(true)
        .output()
        .await
        .map_err(|e| e.to_string())?;
    if !output.status.success() {
        diagnostic!("[benchmark] {}", String::from_utf8_lossy(&output.stderr));
        return Err("Could not measure the exported solid. Check the engine and run again.".into());
    }
    serde_json::from_slice(&output.stdout).map_err(|_| "Could not read the geometry checks.".into())
}

#[cfg(test)]
mod tests;
