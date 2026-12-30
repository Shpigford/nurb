use super::*;
use crate::on_hand::tests::{connected, pretend, Pretend};

const SCREWS: &str = "41ac86c8-0000-4000-8000-000000000001";
const WIRES: &str = "77cb0a4f-0000-4000-8000-000000000002";

fn numbers(ticket: &str, count: u64) -> Value {
    json!({ "ticket": ticket, "parts": [
        { "part_id": SCREWS, "name": "M3x12 socket head screws", "count": count, "left": count - 4 },
        { "part_id": WIRES, "name": "Jumper wires", "amount": "plenty", "can_become": ["a_few", "out"] },
    ] })
}

fn taking(ticket_: &str) -> Taking {
    ticket(json!({ "project": "p", "list": "project" }), "one".into(), "design".into(), json!({ "name": "Plant sitter", "parts": [] }), &numbers(ticket_, 40)).unwrap()
}

async fn on(it: &Pretend) {
    connected(it, u64::MAX / 2).await;
    it.heard.lock().unwrap().clear();
}

/// What was asked for since, as "POST /tickets/t1 {…}".
fn asked_for(it: &Pretend) -> Vec<String> {
    it.heard.lock().unwrap().iter().map(|text| {
        let (head, body) = text.split_once("\r\n\r\n").unwrap();
        format!("{} {body}", head.split(" HTTP").next().unwrap().replace("/app/v1", ""))
    }).collect()
}

#[test]
fn the_question_shows_what_the_other_app_says_and_takes_only_what_is_ticked() {
    let one = taking("t1");
    let shows = screen(&one, None, &Value::Null);
    let row = &shows["fields"][0];
    assert_eq!((&row["label"], &row["note"], &row["from"], &row["to"], &row["value"]), (&json!("M3x12 socket head screws"), &json!("Used 4"), &json!(40), &json!(36), &json!("on")));
    assert_eq!(shows["fields"][1]["choices"], json!([["", "Plenty"], ["a_few", "A few left"], ["out", "None left"]]));
    assert_eq!(shows["buttons"][1]["label"], "Take them off");
    assert_eq!(chosen(&one, &json!({ SCREWS: "on", WIRES: "" })), json!({ "leave": [], "amounts": {} }));
    assert_eq!(chosen(&one, &json!({ WIRES: "a_few", "another-part": "on" })), json!({ "leave": [SCREWS], "amounts": { WIRES: "a_few" } }), "no other part and no other word");
    assert_eq!(chosen(&one, &json!({ SCREWS: "on", WIRES: "counted" }))["amounts"], json!({}));
    let nothing = ticket(json!({}), "one".into(), "design".into(), json!({}), &json!({ "ticket": "t", "parts": [] })).unwrap();
    assert_eq!(screen(&nothing, None, &Value::Null)["title"], "There’s nothing to take off");
    assert!(ticket(json!({}), "one".into(), "design".into(), json!({}), &json!({ "ticket": "../changes/x", "parts": [] })).is_none(), "an address is made of it");
    let twice = json!({ "ticket": "t", "parts": [{ "part_id": SCREWS, "count": 4, "left": 0 }, { "part_id": SCREWS, "count": 9, "left": 8 }] });
    let more = json!({ "ticket": "t", "parts": [{ "part_id": SCREWS, "count": 4, "left": 5 }] });
    assert!([twice, more].iter().all(|said| ticket(json!({}), "one".into(), "design".into(), json!({}), said).is_none()), "a row the screen can't show as it is");
}

#[tokio::test(flavor = "multi_thread")]
async fn one_yes_is_one_call_with_the_ticket() {
    let it = pretend(|_, _| (200, json!({ "change": "c1", "parts": [] })));
    on(&it).await;
    let (next, done) = yes(&it.parts, taking("t1"), &json!({ SCREWS: "on", WIRES: "out" })).await;
    assert!(next.is_none() && done == Some(json!("c1")));
    let heard = asked_for(&it);
    let (call, body) = heard[0].split_once(" {").unwrap();
    assert_eq!((heard.len(), call), (1, "POST /tickets/t1"));
    assert_eq!(serde_json::from_str::<Value>(&format!("{{{body}")).unwrap(), json!({ "leave": [], "amounts": { WIRES: "out" } }));
}

#[tokio::test(flavor = "multi_thread")]
async fn numbers_that_changed_are_shown_again_before_anything_goes() {
    let it = pretend(|_, _| (409, json!({ "error": "counts_changed", "ticket": "t2", "parts": [] })));
    on(&it).await;
    let (next, done) = yes(&it.parts, taking("t1"), &json!({ SCREWS: "on" })).await;
    let (shows, new) = next.unwrap();
    assert!(done.is_none() && new.unwrap().ticket == "t2" && shows["title"] == "There’s nothing to take off", "a new ticket can be empty");
    assert_eq!(shows["problem"], "These numbers have changed meanwhile. What you changed yourself is left out. Nothing was taken off yet.");

    let it = pretend(|first, _| if first.starts_with("POST /app/v1/tickets") { (410, json!({ "error": "expired" })) } else { (200, numbers("t3", 12)) });
    on(&it).await;
    let (shows, new) = yes(&it.parts, taking("t1"), &json!({ WIRES: "a_few" })).await.0.unwrap();
    assert!(new.unwrap().ticket == "t3" && shows["fields"][0]["to"] == 8 && !shows["problem"].as_str().unwrap().contains("left out"), "every part is still there");
    assert_eq!((&shows["fields"][0]["value"], &shows["fields"][1]["value"]), (&json!(""), &json!("a_few")), "what they unticked stays unticked");
    let mut before = taking("t1");
    before.rows.remove(0);
    let (shows, _) = yes(&it.parts, before, &json!({ WIRES: "" })).await.0.unwrap();
    assert_eq!(shows["fields"][0]["value"], "on", "a part they haven't seen is ticked like the others were");
    assert!(asked_for(&it)[1].starts_with("POST /projects/design/built {"));
}

#[tokio::test(flavor = "multi_thread")]
async fn a_lost_answer_keeps_the_ticket_and_a_built_project_is_no_error() {
    let it = pretend(|_, _| (503, json!({})));
    on(&it).await;
    let (shows, same) = yes(&it.parts, taking("t1"), &json!({ WIRES: "a_few" })).await.0.unwrap();
    assert_eq!(same.unwrap().ticket, "t1");
    assert_eq!((&shows["fields"][0]["value"], &shows["fields"][1]["value"]), (&json!(""), &json!("a_few")), "what they picked is still picked");

    let it = pretend(|_, _| (409, json!({ "error": "built" })));
    on(&it).await;
    let (next, done) = yes(&it.parts, taking("t1"), &json!({})).await;
    assert!(done == Some(Value::Null) && next.unwrap().1.is_none(), "nothing left to press");
    let none = asked(&it.parts, json!({}), "one".into(), "design".into(), json!({})).await.unwrap();
    assert!(none.is_none());

    let it = pretend(|_, _| (403, json!({ "error": "not_allowed" })));
    on(&it).await;
    let (shows, _) = yes(&it.parts, taking("t1"), &json!({})).await.0.unwrap();
    assert_eq!(shows["buttons"][1]["act"], "allow");
    assert_eq!(asked(&it.parts, json!({}), "one".into(), "design".into(), json!({})).await.err().unwrap()["code"], "not_allowed");
}

#[tokio::test(flavor = "multi_thread")]
async fn a_yes_for_one_account_never_goes_to_another() {
    let mut one = taking("t1");
    one.connection = "the account before".into();
    let it = pretend(|_, _| (200, json!({ "change": "c1" })));
    on(&it).await;
    let (next, done) = yes(&it.parts, one, &json!({ SCREWS: "on" })).await;
    assert!(done.is_none() && next.unwrap().1.is_none(), "it says so, with nothing left to press");
    assert!(it.heard.lock().unwrap().is_empty());
}

#[test]
fn only_what_the_app_held_itself_is_ever_let_go() {
    let file = std::env::temp_dir().join(format!("nurb-held-{}.json", uuid::Uuid::new_v4()));
    let held = Held::at(file.clone());
    held.keep("a", "one");
    held.keep("b", "one");
    held.keep("c", "another account");
    held.drop("a", "one");
    held.drop("b", "another account");
    assert_eq!(Held::at(file.clone()).of("one"), ["b"]);
    std::fs::remove_file(file).unwrap();
}

/// The two calls that change counts have one way each: a press in nurb's modal, and Undo. Whoever adds another one has to come by here.
#[test]
fn nothing_but_the_modal_and_undo_reaches_the_calls_that_change_counts() {
    let src = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join("src");
    let mut all = Vec::new();
    let mut folders = vec![src.clone()];
    while let Some(folder) = folders.pop() {
        for entry in std::fs::read_dir(folder).unwrap().flatten() {
            let path = entry.path();
            if path.is_dir() {
                folders.push(path);
            } else if path.extension().is_some_and(|kind| kind == "rs") && !path.to_string_lossy().contains("tests") {
                all.push((path.strip_prefix(&src).unwrap().to_string_lossy().into_owned(), std::fs::read_to_string(&path).unwrap()));
            }
        }
    }
    let has = |what: &str| -> Vec<(&str, usize)> { all.iter().map(|(name, text)| (name.as_str(), text.matches(what).count())).filter(|(_, n)| *n > 0).collect() };
    assert_eq!(has("\"/tickets/"), [("parts_off.rs", 1)]);
    assert_eq!(has("\"/changes/"), [("parts_off.rs", 1)]);
    assert_eq!(has("parts_off::press("), [("private_window.rs", 1)]);
    assert_eq!(has("yes(&parts"), [("parts_off.rs", 1)]);
    // The modal's press looks at which window it comes from before anything else, and `press` is no command of the app's page.
    let window = &all.iter().find(|(name, _)| name == "private_window.rs").unwrap().1;
    let body = window.split_once("pub async fn private_press(").unwrap().1.split_once("{\n").unwrap().1;
    assert!(body.trim_start().starts_with("own(&window)?;"));
    let off = &all.iter().find(|(name, _)| name == "parts_off.rs").unwrap().1;
    for (command, _) in off.match_indices("#[tauri::command]") {
        assert!(!off[command..].lines().nth(1).unwrap().contains("fn press"));
    }
}
