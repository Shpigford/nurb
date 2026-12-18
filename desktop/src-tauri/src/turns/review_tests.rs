use super::*;

fn write(fake: &Fake, asked: Asked) {
    fake.say(tool("t", "write_part_source", "in_progress", Some("plate")));
    fake.say(ChatEvent::ToolCallUpdate {
        id: "t".into(), title: None, status: Some("completed".into()), part_write: None, input: None,
        output: Some("{\"review_key\":\"write1\"}\n[image]".into()), locations: vec![],
    });
    fake.say(text("My explanation."));
    if fake.started.lock().unwrap().last().unwrap().0 == "claude" {
        fake.say(ChatEvent::Prose { text: "My explanation.".into() });
    }
    asked.done.send(Ok("end_turn".into())).unwrap();
}

fn packet(fake: &Fake) {
    *fake.snapshot.lock().unwrap() = json!({"png":"render", "stamp":"run1", "evidence":{
        "brief":"Add a slot", "observations":["left"], "bbox_mm":[48,20,4]}});
}

#[tokio::test]
async fn reviewer_gets_only_evidence_and_one_reply_survives_closing_chat() {
    let (fake, turns) = bench();
    packet(&fake);
    let project = turns.project("p1");
    let watcher = project.watch(Box::new(|_| {}));
    fake.scans.lock().unwrap().push_back(Ok("missing_slot".into()));
    project.send(said("Add a slot", "claude"));
    let asked = fake.next().await;
    project.unwatch(watcher);
    write(&fake, asked);
    idle(&project).await;
    project.flush().await;
    let calls = fake.calls.lock().unwrap();
    assert_eq!(calls.len(), 1);
    let ask = &calls[0].2;
    assert!(ask.contains("Add a slot") && ask.contains("left") && ask.contains("48"));
    assert!(!ask.contains("explanation"));
    assert_eq!(fake.rows(), [pair("user", "Add a slot"), pair("assistant", "My explanation.\n\nmissing_slot")]);
}

#[tokio::test]
async fn exhausted_turns_never_dispatch_a_repair() {
    for photos in 0..=2 {
        let (fake, turns) = bench();
        packet(&fake);
        let project = turns.project("p1");
        *fake.answer.lock().unwrap() = json!({"drafted":true});
        let files: Vec<_> = (0..photos).map(|_| super::photo_tests::photo()).collect();
        for _ in &files { fake.scans.lock().unwrap().push_back(Ok("left".into())); }
        fake.scans.lock().unwrap().push_back(Ok("size".into()));
        project.send(Message { files: files.clone(), ..said("Make it 50 mm wide", "claude") });
        write(&fake, fake.next().await);
        idle(&project).await;
        project.flush().await;
        let posts = fake.posts.lock().unwrap();
        let repairs: Vec<_> = posts.iter().filter(|(_, b)| b["repair"] == true).collect();
        assert_eq!(repairs.len(), if photos == 0 { 2 } else { 0 });
        assert_eq!(fake.calls.lock().unwrap().len(), if photos == 0 { 1 } else { 2 });
        assert_eq!(posts.last().unwrap().1["content"].as_str().unwrap().contains("limit"), photos > 0);
        for path in files { std::fs::remove_file(path).unwrap(); }
    }
}

#[tokio::test]
async fn stop_drops_review_before_a_repair() {
    let (fake, turns) = bench();
    packet(&fake);
    let project = turns.project("p1");
    let (release, wait) = oneshot::channel();
    *fake.scan_wait.lock().unwrap() = Some(wait);
    project.send(said("Set width to 50 mm", "claude"));
    write(&fake, fake.next().await);
    until("review", || fake.scan_wait.lock().unwrap().is_none().then_some(())).await;
    project.stop();

    idle(&project).await;
    assert!(release.send(()).is_err());
    assert!(fake.cancelled.lock().unwrap().is_empty());
    assert!(!fake.posts.lock().unwrap().iter().any(|(_, b)| b["repair"] == true));
}

#[tokio::test]
async fn stop_drains_an_accepted_correction_before_idle() {
    let (fake, turns) = bench();
    packet(&fake);
    let project = turns.project("p1");
    let (release, wait) = oneshot::channel();
    *fake.committing.lock().unwrap() = Some(wait);
    fake.scans.lock().unwrap().push_back(Ok("size".into()));
    project.send(said("Set width to 50 mm", "claude"));
    write(&fake, fake.next().await);
    until("commit", || fake.committing.lock().unwrap().is_none().then_some(())).await;
    project.stop();
    assert!(project.busy());
    release.send(()).unwrap();
    idle(&project).await;
    project.flush().await;
    assert!(fake.rows().last().unwrap().1.ends_with("size"));
    assert!(fake.cancelled.lock().unwrap().is_empty());
}

#[tokio::test]
#[ignore = "requires engine Python, NURB_BENCH_AGENT and NURB_BENCH_MODEL, uses real provider quota"]
async fn blinded_slot_reviews_on_photo_turns() {
    let agent = crate::agents::AgentKind::parse(&std::env::var("NURB_BENCH_AGENT").unwrap()).unwrap();
    let model = std::env::var("NURB_BENCH_MODEL").unwrap();
    assert!(!model.trim().is_empty());
    let output = std::process::Command::new(std::env::var_os("NURB_TEST_PYTHON").unwrap())
        .arg("tests/review_fixture.py").output().unwrap();
    assert!(output.status.success(), "{}", String::from_utf8_lossy(&output.stderr));
    let samples: Vec<(Value, String)> = serde_json::from_slice(&output.stdout).unwrap();
    let reference = samples.iter().find(|(_, answer)| answer == "match").unwrap().0["png"].as_str().unwrap().to_owned();
    for (sample, expected) in samples {
        let fake = Arc::new(Fake { live_model: Some(model.clone()), ..Default::default() });
        let turns = Turns::new(Arc::new(FakeHost(fake.clone())));
        let project = turns.project("p1");
        let brief = sample["evidence"]["brief"].as_str().unwrap().to_owned();
        *fake.snapshot.lock().unwrap() = sample;
        let path = std::env::temp_dir().join(format!("{}.png", new_id()));
        use base64::Engine;
        std::fs::write(&path, base64::engine::general_purpose::STANDARD.decode(&reference).unwrap()).unwrap();
        project.send(Message { files: vec![path.to_string_lossy().into()], ..said(&brief, agent.id()) });
        let asked = loop {
            if let Some(prompt) = fake.asked.lock().unwrap().pop_front() { break prompt; }
            tokio::time::sleep(Duration::from_millis(100)).await;
        };
        write(&fake, asked);
        while project.live().status.phase != Phase::Idle {
            tokio::time::sleep(Duration::from_millis(100)).await;
        }
        std::fs::remove_file(path).unwrap();
        project.flush().await;
        let rows = fake.rows();
        eprintln!("Expected {expected}, got {rows:?}");
        assert!(rows.last().unwrap().1.ends_with(&expected));
        assert_eq!(fake.calls.lock().unwrap().len(), 2);
    }
}

#[tokio::test]
async fn every_agent_keeps_its_model_for_both_reads_and_one_closing_reply() {
    for kind in crate::agents::ALL {
        let agent = kind.id();
        let (fake, turns) = bench();
        packet(&fake);
        let project = turns.project("p1");
        let path = super::photo_tests::photo();
        fake.scans.lock().unwrap().extend([Ok("left".into()), Ok("missing_slot".into())]);
        project.send(Message { files: vec![path.clone()], ..said("Copy this slot", agent) });
        let asked = fake.next().await;
        assert!(asked.text.contains("opening left"));
        assert!(turns.provider_change(agent, false).is_err());
        let mut event = tool("t", "write_part_source", "completed", Some("plate"));
        if let ChatEvent::ToolCall { output, .. } = &mut event {
            *output = Some(json!({"review_key":"write1"}).to_string());
        }
        fake.say(event);
        fake.say(text("I made "));
        fake.say(text("a plate."));
        if agent == "claude" {
            fake.say(ChatEvent::Prose { text:"I made a plate.".into() });
        }
        asked.done.send(Ok("end_turn".into())).unwrap();
        idle(&project).await;
        project.flush().await;
        assert_eq!(fake.rows(), [pair("user", "Copy this slot"), pair("assistant", "I made a plate.\n\nmissing_slot")]);
        let calls = fake.calls.lock().unwrap();
        assert_eq!(calls.len(), 2);
        assert!(calls.iter().all(|(id, _, _)| id == agent));
        let posts = fake.posts.lock().unwrap();
        let (_, body) = posts.iter().find(|(route, _)| route.ends_with("photo-readings")).unwrap();
        assert_eq!(body["readings"][0]["reader"], format!("{agent}-v1"));
        assert!(posts.iter().any(|(route, body)| route.ends_with("/review") && body["agent"] == agent));
        std::fs::remove_file(path).unwrap();
    }
}

#[tokio::test]
async fn review_evidence_pins_a_provider_even_on_a_text_only_turn() {
    let (fake, turns) = bench();
    let project = turns.project("p1");
    project.send(said("Add a hole", "opencode"));
    let asked = fake.next().await;
    assert!(turns.provider_change("opencode", false).is_err());
    asked.done.send(Err("auth_required".into())).unwrap();
    idle(&project).await;
    assert!(turns.provider_change("opencode", false).is_err());
}

#[tokio::test]
async fn a_working_copy_gets_a_review_but_cannot_be_silently_overwritten() {
    let (fake, turns) = bench();
    packet(&fake);
    let project = turns.project("p1");
    fake.scans.lock().unwrap().push_back(Ok("size".into()));
    project.send(said("Set width to 50 mm", "cursor"));
    let asked = fake.next().await;
    fake.say(ChatEvent::PartWritten {
        part_write: PartWrite { project_id: "p1".into(), part_name: "plate".into() },
        review_key: Some("captured".into()),
    });
    asked.done.send(Ok("end_turn".into())).unwrap();
    idle(&project).await;
    let posts = fake.posts.lock().unwrap();
    assert!(posts.iter().any(|(_, b)| b["review_key"] == "captured" && b["repair"] == false));
    assert!(!posts.iter().any(|(_, b)| b["repair"] == true));
}
