use super::*;

#[test]
fn an_interrupted_run_recovers_results_but_does_not_resume() {
    let mut report = fresh("1".into());
    report.cases.drain(..15);
    assert_eq!(
        report
            .cases
            .iter()
            .map(|c| c.id.as_str())
            .collect::<Vec<_>>(),
        ["enclosure", "clevis", "elbow"]
    );
    report.running = true;
    report.cases[0].state = "passed".into();
    report.cases[0].preview = Some(Preview {
        light: "day".into(),
        dark: "night".into(),
    });
    report.cases[1].state = "grading".into();
    let saved = serde_json::to_vec(&report).unwrap();
    let recovered = history::interrupted(serde_json::from_slice(&saved).unwrap());
    assert!(!recovered.running);
    assert!(recovered.submission_error.is_some());
    assert_eq!(recovered.cases[0].state, "passed");
    let preview = recovered.cases[0].preview.as_ref().unwrap();
    assert_eq!(preview.light, "day");
    assert_eq!(preview.dark, "night");
    assert_eq!(recovered.cases[1].state, "interrupted");
    assert_eq!(recovered.cases[2].state, "");
}

#[test]
fn a_missing_model_or_thinking_level_cannot_silently_benchmark_the_default() {
    let project = std::env::temp_dir().join(Uuid::new_v4().simple().to_string());
    let mut trial = Trial {
        home: project.clone(),
        sessions: SessionStore::load(&project),
        project,
        picks: vec![("model".into(), "requested".into())],
        actual: Mutex::default(),
        serve: ServeInfo {
            url: String::new(),
            port: 0,
            token: String::new(),
            pid: 0,
            remote: false,
        },
    };
    assert!(trial.confirm(&[]).is_err());
    let mut row = ConfigRow {
        category: "model".into(),
        id: "model".into(),
        name: "Model".into(),
        value: "default".into(),
        options: vec![],
    };
    assert!(trial.confirm(&[row.clone()]).is_err());
    row.value = "requested".into();
    trial.confirm(&[row.clone()]).unwrap();
    trial.picks.push(("thought_level".into(), "low".into()));
    assert!(trial.confirm(&[row.clone()]).is_err());
    let mut effort = ConfigRow {
        category: "thought_level".into(),
        id: "effort".into(),
        name: "Thinking".into(),
        value: "high".into(),
        options: vec![],
    };
    assert!(trial.confirm(&[row.clone(), effort.clone()]).is_err());
    effort.value = "low".into();
    trial.confirm(&[row, effort]).unwrap();
    assert_eq!(*trial.actual.lock().unwrap(), trial.picks);
}
