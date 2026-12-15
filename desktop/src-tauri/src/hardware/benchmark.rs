//! Opt-in live test. Only the image path reaches the scanner, never the answer key.
use super::*;
use std::io::{BufRead, Write};
use tokio::task::JoinSet;

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
#[ignore = "sends benchmark photos to the specified signed-in agent"]
async fn live() {
    let dir = std::path::PathBuf::from(std::env::var_os("NURB_BENCH_DIR").unwrap());
    let agent = AgentKind::parse(&std::env::var("NURB_BENCH_AGENT").unwrap()).unwrap();
    let launcher = Launcher::resolve(dir.clone());
    let cases = std::fs::File::open(dir.join("pending.jsonl")).unwrap();
    let mut output = std::fs::OpenOptions::new()
        .create(true)
        .append(true)
        .open(dir.join("predictions.jsonl"))
        .unwrap();
    let mut tasks = JoinSet::new();
    let mut queue = std::io::BufReader::new(cases).lines();
    let jobs = std::env::var("NURB_BENCH_JOBS")
        .unwrap()
        .parse::<usize>()
        .unwrap()
        .clamp(1, 4);
    loop {
        while tasks.len() < jobs {
            let Some(line) = queue.next() else { break };
            let case: Value = serde_json::from_str(&line.unwrap()).unwrap();
            let launcher = launcher.clone();
            tasks.spawn(async move {
                let paths = [case["path"].as_str().unwrap().to_owned()];
                let start = std::time::Instant::now();
                let result = recognize(&launcher, agent, &paths, case["chat"].as_str()).await;
                let mut row = json!({"id":case["id"], "seconds":start.elapsed().as_secs()});
                match result {
                    Ok(items) => row["items"] = json!(items),
                    Err(error) => row["error"] = json!(error),
                }
                row
            });
        }
        let Some(result) = tasks.join_next().await else {
            break;
        };
        let row = result.unwrap();
        eprintln!(
            "{} ({}s) {}",
            row["id"],
            row["seconds"],
            row["error"].as_str().unwrap_or("ok")
        );
        writeln!(output, "{row}").unwrap();
    }
}
