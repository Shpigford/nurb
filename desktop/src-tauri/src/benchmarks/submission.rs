// Only this projection crosses the network. The report, previews and
// withdrawal key never appear in public responses or CLI history.
use super::*;
use distribution::{client, endpoint, local_port};
use std::path::Path;

fn field<'a>(picks: &'a Picks, key: &str) -> Option<&'a str> {
    picks
        .iter()
        .find(|(k, _)| k == key)
        .map(|(_, v)| v.as_str())
}

pub(super) fn public_name(s: &str) -> bool {
    s.starts_with(|c: char| c.is_ascii_alphanumeric())
        && s.len() <= 96
        && s.bytes()
            .all(|b| b.is_ascii_alphanumeric() || b"._:+/-".contains(&b))
        && !s.contains("//")
        && !s.contains("..")
        && !matches!(
            s.to_ascii_lowercase().as_str(),
            "unknown" | "auto" | "default"
        )
}

fn summary(report: &Report) -> Result<Value, String> {
    let catalog = catalog::get();
    let set = catalog
        .sets
        .get(&report.suite)
        .ok_or("Unknown challenge set.")?;
    let graded = report.cases.iter().take_while(|c| c.graded()).count();
    if report.running
        || graded == 0
        || report.cases[graded..].iter().any(Case::graded)
        || (!set.incremental && graded != set.parts.len())
    {
        return Err("Only finished parts can join the leaderboard.".into());
    }
    let current = catalog::cases();
    let mut results = BTreeMap::new();
    let mut elapsed = 0;
    let first = &report.cases[0].actual;
    let model = field(first, "model")
        .filter(|s| public_name(s))
        .ok_or("The agent did not report a specific model ID for the leaderboard.")?;
    let settings =
        |p: &Picks| ["model", "thought_level", "fast"].map(|k| field(p, k).map(str::to_owned));
    let effort = field(first, "thought_level")
        .or_else(|| field(&report.requested, "thought_level"))
        .filter(|v| *v != "default");
    if effort.is_some_and(|s| !public_name(s) || s.len() > 24) {
        return Err("The agent reported an unsupported effort setting.".into());
    }
    let fast = match field(first, "fast").or_else(|| field(&report.requested, "fast")) {
        Some("on") => Some(true),
        Some("off") => Some(false),
        _ => None,
    };
    for case in &report.cases[..graded] {
        let revision = set.parts.get(&case.id).ok_or("Unknown challenge.")?;
        if catalog.sets[&catalog.current].parts.get(&case.id) == Some(revision)
            && !current
                .iter()
                .any(|c| c.id == case.id && c.prompt == case.prompt && c.fixture == case.fixture)
        {
            return Err("This report doesn't match the challenge.".into());
        }
        if settings(&case.actual) != settings(first) {
            return Err(
                "The agent did not report the same model and settings for every part.".into(),
            );
        }
        let passed = case.state == "passed";
        if results.contains_key(&case.id)
            || case.checks.is_empty()
            || passed != case.checks.values().all(|ok| *ok)
            || case.elapsed > LIMIT.as_millis() as u64
            || case.elapsed == 0
        {
            return Err("This report doesn't match the current challenges.".into());
        }
        elapsed += case.elapsed;
        results.insert(&case.id, passed);
    }
    Ok(json!({
        "suite": report.suite, "version": report.version, "agent": report.agent,
        "model": model, "effort": effort, "fast": fast, "seconds": (elapsed / 1000).max(1), "results": results,
    }))
}

#[derive(Serialize, Deserialize)]
struct Receipt {
    key: String,
    published: bool,
    #[serde(default)]
    rejected: bool,
    #[serde(default)]
    proof: Option<String>,
}

fn receipt(path: &Path) -> Result<Option<Receipt>, String> {
    match fs::read(path) {
        Ok(data) => serde_json::from_slice(&data)
            .map(Some)
            .map_err(|e| e.to_string()),
        Err(e) if e.kind() == std::io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e.to_string()),
    }
}

fn save(path: &Path, value: &Receipt) -> Result<(), String> {
    let tmp = path.with_extension("tmp");
    fs::write(&tmp, json!(value).to_string())
        .and_then(|_| fs::rename(tmp, path))
        .map_err(|e| format!("Could not save the withdrawal key. {e}"))
}

#[derive(Deserialize, Serialize)]
#[serde(rename_all = "camelCase")]
pub(crate) struct Coverage {
    agent: String,
    model: String,
    effort: Option<String>,
    attempts: u64,
    time_seconds: Option<u64>,
    fast: Option<bool>,
}

#[derive(Deserialize)]
struct Board {
    suite: String,
    rows: Vec<Coverage>,
}

#[tauri::command]
pub(crate) async fn benchmark_coverage() -> Result<Vec<Coverage>, String> {
    let error = "Published attempt counts unavailable.";
    let board = client()
        .build()
        .map_err(|_| error)?
        .get(endpoint())
        .timeout(Duration::from_secs(5))
        .send()
        .await
        .and_then(|r| r.error_for_status())
        .map_err(|_| error)?
        .json::<Board>()
        .await
        .map_err(|_| error)?;
    if board.suite != catalog::get().current {
        return Err(error.into());
    }
    Ok(board.rows)
}

#[derive(Deserialize)]
struct Assignment {
    token: String,
    parts: Vec<String>,
}

// Get a one-use assignment before spending a turn. A retry uses this same
// credential, stored outside the report and outside every agent workspace.
pub(super) async fn assign(
    app: &AppHandle,
    report: &mut Report,
    minutes: u64,
) -> Result<(), String> {
    let error = if local_port().is_some() {
        "Run npm run bench:local in the repository or use the official nurb download."
    } else {
        "Couldn’t get benchmark parts. Check your connection and try again."
    };
    let request = client()
        .timeout(Duration::from_secs(12))
        .build()
        .map_err(|e| e.to_string())?
        .post(endpoint());
    let body = json!({
        "suite": report.suite, "agent": report.agent,
        "model": field(&report.requested, "model"),
        "effort": field(&report.requested, "thought_level"), "minutes": minutes,
    })
    .to_string();
    let response = distribution::admission(request, &report.version, body)
        .await?
        .send()
        .await
        .map_err(|_| error)?;
    match response.status() {
        reqwest::StatusCode::TOO_MANY_REQUESTS => {
            return Err("Too many benchmark starts on this network. Try again in an hour.".into())
        }
        reqwest::StatusCode::FORBIDDEN => {
            return Err(if local_port().is_some() {
                "Start the local leaderboard with local submissions enabled."
            } else {
                "Couldn’t verify this build. Check your clock or download nurb again."
            }
            .into());
        }
        reqwest::StatusCode::BAD_REQUEST => {
            return Err("This benchmark is unavailable. Check for a nurb update.".into())
        }
        _ => {}
    }
    let assignment = response
        .error_for_status()
        .map_err(|_| error)?
        .json::<Assignment>()
        .await
        .map_err(|_| error)?;
    if assignment.token.len() != 64 || !assignment.token.bytes().all(|b| b.is_ascii_hexdigit()) {
        return Err(error.into());
    }
    report.cases = catalog::select(std::mem::take(&mut report.cases), assignment.parts, minutes)?;
    let dir = receipts(app);
    fs::create_dir_all(&dir).map_err(|e| e.to_string())?;
    save(
        &dir.join(&report.id),
        &Receipt {
            key: assignment.token,
            published: false,
            rejected: false,
            proof: None,
        },
    )
}

fn receipts(app: &AppHandle) -> PathBuf {
    let dir = app.state::<AppData>().0.join("benchmarks");
    match local_port() {
        Some(port) => dir.join(format!("local-receipts-{port}")),
        None => dir.join("receipts"),
    }
}

#[tauri::command]
pub(crate) fn benchmark_submission(app: AppHandle, id: String) -> Result<Value, String> {
    let report = history::benchmark_report(app.clone(), id.clone())?;
    let state = match receipt(&receipts(&app).join(id))? {
        None => "local",
        Some(r) if r.published => "published",
        Some(r) if r.rejected || (local_port().is_none() && r.proof.is_none()) => "rejected",
        Some(_) => "pending",
    };
    // Withdrawal stays available if a future suite can no longer score this run.
    let data = match summary(&report) {
        Ok(data) => data,
        Err(_) if state == "published" => Value::Null,
        Err(e) => return Err(e),
    };
    let timings: BTreeMap<_, _> = report
        .cases
        .iter()
        .filter(|c| c.graded())
        .map(|c| (&c.id, c.elapsed))
        .collect();
    Ok(json!({"state":state, "summary":data, "timings":timings}))
}

#[tauri::command]
pub(crate) async fn benchmark_share(
    app: AppHandle,
    id: String,
    publish: bool,
) -> Result<(), String> {
    let mut report = history::benchmark_report(app.clone(), id)?;
    send(
        &app,
        &report,
        if publish {
            Action::Retry
        } else {
            Action::Withdraw
        },
    )
    .await?;
    if report.submission_error.take().is_some() {
        history::save(&history::folder(&app), &report).map_err(|e| e.to_string())?;
        let Some(service) = app.try_state::<Benchmarks>() else {
            return Ok(());
        };
        let mut job = service.0.lock().unwrap();
        if job
            .report
            .as_ref()
            .is_some_and(|latest| latest.id == report.id)
        {
            job.report = Some(report.clone());
            drop(job);
            let _ = app.emit("benchmark", report);
        }
    }
    Ok(())
}

pub(super) enum Action {
    Finish,
    Retry,
    Withdraw,
}

pub(super) async fn send(app: &AppHandle, report: &Report, action: Action) -> Result<(), String> {
    let publish = !matches!(action, Action::Withdraw);
    let dir = receipts(app);
    let _lock = history::acquire(&dir)
        .map_err(|_| "Could not access submissions. Try again in a moment.")?;
    let path = dir.join(&report.id);
    let Some(mut local) = receipt(&path)? else {
        return if publish {
            Err("This run has no assignment. Start a new benchmark.".into())
        } else {
            Ok(())
        };
    };
    let http = client()
        .timeout(Duration::from_secs(20))
        .build()
        .map_err(|e| e.to_string())?;
    let request = if publish {
        let data = summary(report)?;
        let milliseconds: Vec<_> = report
            .cases
            .iter()
            .filter(|c| c.graded())
            .map(|c| c.elapsed)
            .collect();
        let body = json!({"summary":data,"milliseconds":milliseconds}).to_string();
        let mut request = http
            .put(endpoint())
            .header("Content-Type", "application/json");
        if local_port().is_none() {
            // Sign only in the live runner. History can retry the exact result,
            // even after an app update, without signing an edited report.
            if matches!(action, Action::Finish) {
                local.proof = Some(distribution::result(&local.key, &body).await?);
                save(&path, &local)?;
            }
            request = request.header(
                "X-Nurb-Proof",
                local
                    .proof
                    .as_deref()
                    .ok_or("This run stopped before signing. Start a new benchmark.")?,
            );
        }
        request.body(body)
    } else {
        http.delete(endpoint())
    };
    let error = "Couldn’t reach the leaderboard.";
    let response = request
        .bearer_auth(&local.key)
        .send()
        .await
        .map_err(|_| error)?;
    if response.status() == reqwest::StatusCode::TOO_MANY_REQUESTS {
        return Err("Too many submissions from this network. Try again in an hour.".into());
    }
    if publish && matches!(response.status().as_u16(), 403 | 409 | 422) {
        local.rejected = true;
        save(&path, &local)?;
        return Err("The leaderboard could not confirm this run. Start a new benchmark.".into());
    }
    if !response.status().is_success()
        || response.json::<Value>().await.map_err(|_| error)?["published"] != publish
    {
        return Err(error.into());
    }
    if publish {
        local.published = true;
        save(&path, &local)
    } else {
        fs::remove_file(path).map_err(|e| e.to_string())
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    fn report() -> Report {
        let mut r = fresh("1.36.0".into());
        r.agent = "codex".into();
        for c in &mut r.cases {
            c.state = "passed".into();
            c.actual = vec![("model".into(), "example-model".into())];
            c.elapsed = 1000;
            c.checks.insert("private details".into(), true);
        }
        r
    }

    #[test]
    fn stopped_run_counts_only_graded_parts_including_failures() {
        let mut r = report();
        r.cases.truncate(4);
        r.cases.swap(1, 2);
        r.cases[0].state = "failed".into();
        r.cases[0].checks.clear();
        r.cases[0].checks.insert("shape".into(), false);
        r.cases[2].state = "stopped".into();
        r.cases[3].state.clear();
        let data = summary(&r).unwrap();
        assert_eq!(data["results"], json!({"tray": true, "plate": false}));
        assert_eq!(data["seconds"], 2);
        r.cases.drain(..2);
        assert!(summary(&r).is_err());
    }

    #[test]
    fn advanced_requires_the_three_advanced_challenges() {
        let mut r = report();
        r.suite = "advanced-1".into();
        r.cases.drain(..15);
        let data = summary(&r).unwrap();
        assert_eq!(data["suite"], "advanced-1");
        assert_eq!(data["results"]["enclosure"], true);
        r.cases = report().cases.into_iter().take(3).collect();
        assert!(summary(&r).is_err());
    }

    #[test]
    fn use_the_selected_thinking_level_when_the_agent_only_reports_its_model() {
        let mut r = report();
        r.requested = vec![("thought_level".into(), "low".into())];
        assert_eq!(summary(&r).unwrap()["effort"], "low");
        r.cases[0]
            .actual
            .push(("thought_level".into(), "high".into()));
        assert!(summary(&r).is_err());
    }

    #[test]
    fn only_score_fields_leave_the_computer() {
        let mut r = report();
        r.cases[1].state = "failed".into();
        r.cases[1].checks.insert("bad shape".into(), false);
        r.cases[1].preview = Some(Preview {
            light: "private".into(),
            dark: "private".into(),
        });
        let data = summary(&r).unwrap();
        assert_eq!(data.as_object().unwrap().len(), 8);
        assert_eq!(data["results"].as_object().unwrap().len(), 18);
        assert_eq!(data["results"]["bracket"], false);
        assert_eq!(data["seconds"], 18);
        assert!(!data.to_string().contains("private"));
        assert!(!data.to_string().contains(&r.id));
    }

    #[test]
    fn reject_unfinished_mislabeled_and_inconsistent_reports() {
        let mut r = report();
        r.cases[2].state = "timeout".into();
        assert!(summary(&r).is_err());
        r.cases[2].state = "failed".into();
        assert!(summary(&r).is_err());
        let mut r = report();
        r.cases[1].actual.clear();
        assert!(summary(&r).is_err());
        let mut r = report();
        r.cases[1] = r.cases[2].clone();
        assert!(summary(&r).is_err());
        let mut r = report();
        r.suite = "quick-1".into();
        assert!(summary(&r).is_err());
        for name in [
            "unknown",
            "default",
            "Auto",
            "https://example.com",
            "a@b",
            "/private/path",
        ] {
            assert!(!public_name(name));
        }
    }
}
