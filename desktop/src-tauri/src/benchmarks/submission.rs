// Only this projection crosses the network. The report, previews and
// withdrawal key never appear in public responses or CLI history.
use super::*;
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
    let suite = if report.suite.starts_with("advanced-") {
        Suite::Advanced
    } else {
        Suite::Standard
    };
    let current = fresh(String::new(), suite);
    if report.running
        || !report.complete()
        || report.suite != current.suite
        || report.cases.len() != current.cases.len()
    {
        return Err("Only finished Standard or Advanced runs can join the leaderboard.".into());
    }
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
    for (case, expected) in report.cases.iter().zip(current.cases) {
        if settings(&case.actual) != settings(first) {
            return Err(
                "The agent did not report the same model and settings for every part.".into(),
            );
        }
        let passed = case.state == "passed";
        if case.id != expected.id
            || case.prompt != expected.prompt
            || case.fixture != expected.fixture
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

fn endpoint() -> String {
    #[cfg(debug_assertions)]
    if let Ok(port) = std::env::var("NURB_BENCHMARK_PORT") {
        return format!(
            "http://127.0.0.1:{port}/api/benchmarks",
            port = port.parse::<u16>().unwrap_or(0)
        );
    }
    "https://nurb.app/api/benchmarks".into()
}

#[derive(Deserialize, Serialize)]
pub(crate) struct Coverage {
    agent: String,
    model: String,
    effort: Option<String>,
    runs: u64,
}

#[derive(Deserialize)]
struct Board {
    suite: String,
    source: String,
    rows: Vec<Coverage>,
}

// Fetch public counts only. The signed-in agents and their catalogs stay local.
#[tauri::command]
pub(crate) async fn benchmark_coverage(suite: Suite) -> Result<Vec<Coverage>, String> {
    let http = reqwest::Client::builder()
        .timeout(Duration::from_secs(5))
        .build()
        .map_err(|e| e.to_string())?;
    let read = |source: &'static str| {
        let request = http.get(format!(
            "{}?suite={}&source={source}",
            endpoint(),
            suite.id()
        ));
        async move {
            let board = request
                .send()
                .await
                .ok()?
                .error_for_status()
                .ok()?
                .json::<Board>()
                .await
                .ok()?;
            (board.suite == suite.id() && board.source == source).then_some(board.rows)
        }
    };
    let (community, verified) = tokio::join!(read("community"), read("verified"));
    match (community, verified) {
        (Some(mut rows), Some(reviewed)) => {
            rows.extend(reviewed);
            Ok(rows)
        }
        _ => Err("Published run counts unavailable.".into()),
    }
}

fn receipts(app: &AppHandle) -> PathBuf {
    app.state::<AppData>().0.join("benchmarks").join("receipts")
}

#[tauri::command]
pub(crate) fn benchmark_submission(app: AppHandle, id: String) -> Result<Value, String> {
    let report = history::benchmark_report(app.clone(), id.clone())?;
    let state = match receipt(&receipts(&app).join(id))? {
        // A busy receipt store can fail before the first request gets a key.
        None if report.submission_error.is_some() => "pending",
        None => "local",
        Some(r) if r.published => "published",
        Some(_) => "pending",
    };
    // Withdrawal stays available if a future suite can no longer score this run.
    let data = match summary(&report) {
        Ok(data) => data,
        Err(_) if state == "published" => Value::Null,
        Err(e) => return Err(e),
    };
    Ok(json!({"state":state, "summary":data}))
}

#[tauri::command]
pub(crate) async fn benchmark_share(
    app: AppHandle,
    id: String,
    publish: bool,
) -> Result<(), String> {
    let mut report = history::benchmark_report(app.clone(), id)?;
    send(&app, &report, publish).await?;
    if report.submission_error.take().is_some() {
        history::save(&history::folder(&app), &report).map_err(|e| e.to_string())?;
    }
    Ok(())
}

pub(super) async fn send(app: &AppHandle, report: &Report, publish: bool) -> Result<(), String> {
    let dir = receipts(app);
    let _lock = history::acquire(&dir)
        .map_err(|_| "Could not access submissions. Try again in a moment.")?;
    let path = dir.join(&report.id);
    let mut stored = receipt(&path)?;
    let http = reqwest::Client::builder()
        .redirect(reqwest::redirect::Policy::none())
        .timeout(Duration::from_secs(20))
        .build()
        .map_err(|e| e.to_string())?;
    let request = if publish {
        let data = summary(report)?;
        if stored.is_none() {
            // A lost response must leave us able to retry or withdraw with the same key.
            let initial = Receipt {
                key: Uuid::new_v4().simple().to_string(),
                published: false,
            };
            save(&path, &initial)?;
            stored = Some(initial);
        }
        http.put(endpoint()).json(&data)
    } else {
        http.delete(endpoint())
    };
    let Some(mut local) = stored else {
        return Ok(());
    };
    let error = "Couldn’t reach the community leaderboard.";
    let response = request
        .bearer_auth(&local.key)
        .send()
        .await
        .map_err(|_| error)?;
    if response.status() == reqwest::StatusCode::TOO_MANY_REQUESTS {
        return Err("Too many submissions from this network. Try again in an hour.".into());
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
        finished(Suite::Standard)
    }

    fn finished(suite: Suite) -> Report {
        let mut r = fresh("1.36.0".into(), suite);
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
    fn advanced_requires_the_three_advanced_challenges() {
        let mut r = finished(Suite::Advanced);
        let data = summary(&r).unwrap();
        assert_eq!(data["suite"], "advanced-1");
        assert_eq!(data["results"]["enclosure"], true);
        r.cases = report().cases.into_iter().take(3).collect();
        assert!(summary(&r).is_err());
    }

    #[test]
    fn use_the_selected_thinking_level_when_the_agent_only_reports_its_model() {
        let mut r = finished(Suite::Advanced);
        r.requested = vec![("thought_level".into(), "low".into())];
        assert_eq!(summary(&r).unwrap()["effort"], "low");
        r.cases[0].actual.push(("thought_level".into(), "high".into()));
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
        assert_eq!(data["results"].as_object().unwrap().len(), 15);
        assert_eq!(data["results"]["bracket"], false);
        assert_eq!(data["seconds"], 15);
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
        r.cases.swap(1, 2);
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
