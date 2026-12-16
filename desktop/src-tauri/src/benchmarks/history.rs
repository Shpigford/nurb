//! The CLI and window share reports, never their running engine or chat state.
use super::*;
use std::{fs::File, io, path::Path};

pub(super) fn folder(app: &AppHandle) -> PathBuf {
    app.state::<AppData>().0.join("benchmarks").join("reports")
}

pub(super) fn acquire(dir: &Path) -> Result<File, String> {
    fs::create_dir_all(dir).map_err(|e| e.to_string())?;
    let file = File::options()
        .create(true)
        .read(true)
        .write(true)
        .truncate(false)
        .open(dir.join("runner.lock"))
        .map_err(|e| e.to_string())?;
    file.try_lock().map_err(|_| {
        "A benchmark is already running. Wait for it to finish or stop it first.".to_string()
    })?;
    Ok(file)
}

pub(super) fn save(dir: &Path, report: &Report) -> io::Result<()> {
    let temp = dir.join(format!("{}.tmp", report.id));
    fs::write(&temp, serde_json::to_vec(report)?)?;
    fs::rename(temp, dir.join(format!("{}.json", report.id)))
}

pub(super) fn interrupted(mut report: Report) -> Report {
    if report.running {
        report.running = false;
        if catalog::get().sets.contains_key(&report.suite)
            && report.cases.iter().any(Case::graded)
            && report.submission_error.is_none()
        {
            report.submission_error =
                Some("Run interrupted before submission was confirmed.".into());
        }
        for case in &mut report.cases {
            if matches!(case.state.as_str(), "running" | "grading") {
                case.state = "interrupted".into();
            }
        }
    }
    report
}

fn load(dir: &Path, id: &str) -> Result<Report, String> {
    if id.len() != 32 || !id.bytes().all(|c| c.is_ascii_hexdigit()) {
        return Err("Invalid benchmark ID.".into());
    }
    let bytes = fs::read(dir.join(format!("{id}.json"))).map_err(|e| e.to_string())?;
    let report: Report = serde_json::from_slice(&bytes).map_err(|e| e.to_string())?;
    if report.id != id {
        return Err("Benchmark IDs do not match.".into());
    }
    Ok(report)
}

fn read(dir: &Path, id: &str) -> Result<Report, String> {
    let report = load(dir, id)?;
    // A process may have quit without finishing its last checkpoint. A live
    // writer in the other interface still owns its run, so leave it alone.
    if report.running {
        let _lock = acquire(dir)?;
        // The writer may have finished between the initial read and the lock.
        let latest = load(dir, id)?;
        if !latest.running {
            return Ok(latest);
        }
        let recovered = interrupted(latest);
        save(dir, &recovered).map_err(|e| e.to_string())?;
        Ok(recovered)
    } else {
        Ok(report)
    }
}

#[derive(Serialize)]
pub(crate) struct Summary {
    id: String,
    suite: String,
    agent: String,
    started: u64,
    version: String,
    requested: Picks,
    actual: Vec<Picks>,
    ids: Vec<String>,
    passed: usize,
    total: usize,
    complete: bool,
}

pub(super) fn list(dir: &Path) -> Vec<Summary> {
    let mut saved = Vec::new();
    for entry in fs::read_dir(dir).into_iter().flatten().flatten() {
        let path = entry.path();
        if path.extension().is_none_or(|ext| ext != "json") {
            continue;
        }
        let Some(id) = path.file_stem().and_then(|s| s.to_str()) else {
            continue;
        };
        let Ok(report) = read(dir, id) else { continue };
        let mut actual = Vec::new();
        for case in &report.cases {
            if !case.actual.is_empty() && !actual.contains(&case.actual) {
                actual.push(case.actual.clone());
            }
        }
        saved.push(Summary {
            complete: report.complete(),
            id: report.id,
            suite: report.suite,
            agent: report.agent,
            version: report.version,
            started: report.cases.first().map_or(0, |c| c.started),
            requested: report.requested,
            ids: report.cases.iter().map(|c| c.id.clone()).collect(),
            passed: report.cases.iter().filter(|c| c.state == "passed").count(),
            total: report.cases.len(),
            actual,
        });
    }
    saved.sort_by_key(|r| std::cmp::Reverse(r.started));
    saved
}

#[tauri::command]
pub(crate) async fn benchmark_history(app: AppHandle) -> Result<Vec<Summary>, String> {
    tauri::async_runtime::spawn_blocking(move || list(&folder(&app)))
        .await
        .map_err(|e| e.to_string())
}

#[tauri::command]
pub(crate) fn benchmark_report(app: AppHandle, id: String) -> Result<Report, String> {
    read(&folder(&app), &id)
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn sessions_share_a_lock_and_recover_an_interrupted_writer() {
        let dir = std::env::temp_dir().join(Uuid::new_v4().to_string());
        let lock = acquire(&dir).unwrap();
        assert!(acquire(&dir).is_err());
        let mut a = fresh("1".into());
        a.cases.truncate(3);
        a.cases[0].state = "passed".into();
        a.cases[0].started = 1;
        save(&dir, &a).unwrap();
        let mut b = fresh("1".into());
        b.running = true;
        b.cases[0].state = "running".into();
        b.cases[0].started = 2;
        save(&dir, &b).unwrap();
        assert_eq!(list(&dir).len(), 1);
        lock.unlock().unwrap();
        let rows = list(&dir);
        assert_eq!(rows.len(), 2);
        assert_eq!(rows[0].total, 18);
        assert_eq!(rows[1].passed, 1);
        assert_eq!(read(&dir, &b.id).unwrap().cases[0].state, "interrupted");
        assert!(read(&dir, "../other").is_err());
        fs::remove_dir_all(dir).unwrap();
    }
}
