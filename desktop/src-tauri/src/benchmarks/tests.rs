use super::*;

#[test]
fn an_interrupted_run_recovers_results_but_does_not_resume() {
    let mut report = fresh("1".into(), Suite::Quick);
    assert_eq!(
        report
            .cases
            .iter()
            .map(|c| c.id.as_str())
            .collect::<Vec<_>>(),
        ["plate", "bracket", "tray"]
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
    assert_eq!(recovered.cases[0].state, "passed");
    let preview = recovered.cases[0].preview.as_ref().unwrap();
    assert_eq!(preview.light, "day");
    assert_eq!(preview.dark, "night");
    assert_eq!(recovered.cases[1].state, "interrupted");
    assert_eq!(recovered.cases[2].state, "");
}

#[test]
fn a_missing_model_cannot_silently_benchmark_the_default() {
    let project = std::env::temp_dir().join(Uuid::new_v4().simple().to_string());
    let trial = Trial {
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
    trial.confirm(&[row]).unwrap();
    assert_eq!(*trial.actual.lock().unwrap(), trial.picks);
}

#[test]
fn a_default_alias_or_effort_change_does_not_make_a_second_model() {
    let mut run = fresh("1".into(), Suite::Quick);
    assert_eq!(run.model(), "default");
    run.requested = vec![
        ("model".into(), "default".into()),
        ("thought_level".into(), "high".into()),
    ];
    assert_eq!(run.model(), "default");
    run.requested[0].1 = "sonnet".into();
    assert_eq!(run.model(), "sonnet");
}
