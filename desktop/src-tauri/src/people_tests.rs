use super::*;
use std::io::{Read, Write};
use std::net::TcpListener;

type Heard = Arc<Mutex<Vec<String>>>;

/// A site that gives these answers in turn, a text as it is, and remembers what it was asked.
fn site(answers: Vec<(u16, Value)>) -> (Arc<People>, Heard, std::path::PathBuf) {
    let listener = TcpListener::bind("127.0.0.1:0").unwrap();
    let host = format!("http://{}", listener.local_addr().unwrap());
    let heard = Heard::default();
    let hears = heard.clone();
    std::thread::spawn(move || {
        for (status, body) in answers {
            let (mut stream, _) = listener.accept().unwrap();
            let (mut text, mut bytes) = (String::new(), [0; 4096]);
            loop {
                let read = stream.read(&mut bytes).unwrap();
                text.push_str(&String::from_utf8_lossy(&bytes[..read]));
                let Some((head, sent)) = text.split_once("\r\n\r\n") else { continue };
                let long = head.lines().find_map(|line| line.to_lowercase().strip_prefix("content-length: ").and_then(|n| n.parse().ok())).unwrap_or(0);
                if sent.len() >= long {
                    break;
                }
            }
            hears.lock().unwrap().push(text);
            let body = body.as_str().map_or_else(|| body.to_string(), str::to_string);
            write!(stream, "HTTP/1.1 {status} X\r\ncontent-length: {}\r\nlocation: https://example.com/\r\nconnection: close\r\n\r\n{body}", body.len()).unwrap();
        }
    });
    let dir = std::env::temp_dir().join(format!("nurb-people-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    (Arc::new(People::new(host, Vault::File(dir.join("key.json")), dir.join("signed-in"), "1.49.0").unwrap()), heard, dir)
}

fn signed_in(people: &People, name: Option<&str>) {
    people.keep(Kept { host: people.host.clone(), session: "s3ss10n".into(), email: "maya@example.com".into(), name: name.map(str::to_string), shown: String::new() }).unwrap();
}

async fn press(people: &People, step: Step, act: &str, words: Value) -> Next {
    people.press(step, act, &words, || true).await.unwrap()
}

#[test]
fn only_a_safe_address_is_a_site_and_people_get_the_real_one() {
    assert_eq!(secure("https://people-preview.nurb.app/"), Some("https://people-preview.nurb.app".into()));
    assert_eq!(secure("http://127.0.0.1:7000"), Some("http://127.0.0.1:7000".into()));
    for bad in ["http://nurb.app", "http://127.0.0.1.example.com", "ftp://127.0.0.1", "nurb.app"] {
        assert_eq!(secure(bad), None, "{bad}");
    }
    assert!(OPEN && HOST == "https://nurb.app");
}

#[tokio::test]
async fn the_keychain_is_asked_only_where_somebody_signed_in() {
    let (people, _, dir) = site(vec![(200, json!({ "open": false }))]);
    std::fs::create_dir(dir.join("key.json")).unwrap(); // reading it fails, as a locked keychain does
    assert!(people.told().await.unwrap().is_none());
    std::fs::remove_dir(dir.join("key.json")).unwrap();
    signed_in(&people, Some("maya"));
    let again = || People::new(people.host.clone(), Vault::File(dir.join("key.json")), dir.join("signed-in"), "1.49.0").unwrap();
    assert!(again().kept().unwrap().is_some());
    people.forget("s3ss10n").unwrap();
    assert!(again().kept().unwrap().is_none() && !dir.join("signed-in").exists());
}

#[tokio::test]
async fn somebody_new_goes_from_an_address_to_a_name() {
    let (people, heard, dir) = site(vec![
        (200, json!({ "ok": true })),
        (403, json!({ "code": "wrong_code", "error": "No.", "tries": 3 })),
        (200, json!({ "session": "s3ss10n", "name": null })),
        (409, json!({ "code": "name_taken", "error": "Taken.", "free": ["maya-okafor", "../x"] })),
        (200, json!({ "email": "maya@example.com", "name": "maya-okafor", "shown": "Maya Okafor" })),
    ]);
    let (screen, step) = people.start(Why::Publish(json!({ "title": "Hall bench", "picture": "data:" }))).unwrap().unwrap();
    assert_eq!((&screen["title"], &screen["about"]["title"]), (&json!("First, create your profile"), &json!("Hall bench")));
    let (screen, step) = press(&people, step, "send", json!({ "email": " maya@example.com " })).await.unwrap();
    assert!(screen["before"].to_string().contains("It went to maya@example.com"));
    let (screen, step) = press(&people, step, "go", json!({ "code": "407122" })).await.unwrap();
    assert!(screen["before"].to_string().contains("three more tries"));
    assert_eq!(screen["fields"][0]["value"], "407122");
    assert!(people.kept().unwrap().is_none());
    let (screen, step) = press(&people, step, "go", json!({ "code": "407112" })).await.unwrap();
    assert!(screen["after"].to_string().contains("you agree to the") && people.link(&step, "terms").unwrap().ends_with("/terms"));
    let words = |name: &str| json!({ "shown": "Maya Okafor", "name": name });
    let (screen, step) = press(&people, step, "create", words("maya")).await.unwrap();
    assert_eq!(screen["fields"][1]["seen"]["ideas"], json!(["maya-okafor"]), "only what can be a name");
    assert_eq!((&screen["fields"][0]["value"], &screen["fields"][1]["value"]), (&json!("Maya Okafor"), &json!("maya")), "nothing typed is lost");
    assert!(press(&people, step, "create", words("maya-okafor")).await.is_none(), "the modal closes");
    let told = people.told().await.unwrap().unwrap();
    assert_eq!((&told["address"], &told["shown"]), (&json!("nurb.app/@maya-okafor"), &json!("Maya Okafor")));
    assert!(!told.to_string().contains("s3ss10n"), "the page never gets the session");
    assert!(people.start(Why::Create).unwrap().is_none());
    let heard = heard.lock().unwrap();
    assert!(heard[0].starts_with("POST /api/v1/sign-in/code ") && !heard[0].to_lowercase().contains("authorization"));
    assert!(heard[4].starts_with("PATCH /api/v1/me ") && heard[4].contains("Bearer s3ss10n") && heard[4].contains("\"agree\":true") && !heard[4].contains("is_16"));
    std::fs::remove_dir_all(dir).unwrap();
}

#[tokio::test]
async fn a_name_kept_for_its_owner_leads_to_a_letter_and_back() {
    let (people, _, dir) = site(vec![(422, json!({ "code": "name", "state": "held", "write_to": "hello@nurb.app" }))]);
    signed_in(&people, None);
    let (screen, step) = press(&people, Step::Name, "create", json!({ "shown": "Buzz", "name": "NASA" })).await.unwrap();
    assert_eq!(screen["title"], "“nasa” is kept for its owner");
    assert_eq!(people.link(&step, "write").unwrap(), "mailto:hello@nurb.app?subject=The%20name%20nasa");
    assert!(people.link(&step, "https://example.com").is_none());
    let (screen, _) = press(&people, step, "pick", json!({})).await.unwrap();
    assert_eq!((&screen["fields"][0]["value"], &screen["fields"][1]["value"]), (&json!("Buzz"), &Value::Null));
    let odd = Step::Held { shown: String::new(), name: "nasa".into(), write_to: "a@b.c?bcc=d@e.f".into() };
    assert!(people.link(&odd, "write").is_none(), "nothing else hides in the address");
    std::fs::remove_dir_all(dir).unwrap();
}

#[tokio::test]
async fn a_window_that_was_closed_keeps_nobody_signed_in() {
    let (people, heard, _dir) = site(vec![(200, json!({ "session": "s3ss10n", "name": "maya" })), (200, json!({}))]);
    let step = Step::Code { why: Why::Create, email: "maya@example.com".into() };
    assert!(people.press(step, "go", &json!({ "code": "407112" }), || false).await.is_err());
    assert!(people.kept().unwrap().is_none());
    assert!(heard.lock().unwrap()[1].starts_with("POST /api/v1/sign-out "));
}

#[tokio::test]
async fn offline_is_said_where_they_are_and_signing_out_still_works_here() {
    let (people, _, _dir) = site(vec![]);
    std::thread::sleep(Duration::from_millis(50)); // its listener is gone
    let (screen, step) = press(&people, Step::Email(Why::Create), "send", json!({ "email": "maya@example.com" })).await.unwrap();
    assert_eq!(screen["title"], "You’re offline");
    let (_, step) = press(&people, step, "retry", json!({})).await.unwrap();
    assert!(matches!(step, Step::Offline { step, act, words } if matches!(*step, Step::Email(_)) && act == "send" && words["email"] == "maya@example.com"), "what was typed goes along again");
    assert!(people.told().await.unwrap().is_none(), "no answer counts as not open");
    signed_in(&people, Some("maya"));
    assert!(people.sign_out(true).await.is_err());
    assert!(people.kept().unwrap().is_some(), "elsewhere it is still signed in");
    people.sign_out(false).await.unwrap();
    assert!(people.kept().unwrap().is_none());
}

/// nurb.app answers every address it doesn't know with 200 and its home page, also this one
/// until the hosted part is behind it.
#[tokio::test]
async fn only_a_clear_yes_counts_as_open() {
    for closed in [json!("<!doctype html><title>nurb</title>"), json!("true"), json!([{ "open": true }]), json!({}), json!({ "open": "true" }), json!({ "open": false })] {
        let (people, _, _dir) = site(vec![(200, closed.clone())]);
        assert!(people.told().await.unwrap().is_none(), "{closed}");
    }
    let (people, _, _dir) = site(vec![(200, json!({ "open": true }))]);
    assert_eq!(people.told().await.unwrap(), Some(json!({ "email": null, "offers": true, "systems": false })));
    let (people, _, _dir) = site(vec![(200, json!("<!doctype html>"))]);
    let (screen, _) = press(&people, Step::Email(Why::Create), "send", json!({ "email": "maya@example.com" })).await.unwrap();
    assert_eq!(screen["title"], "You’re offline", "no code is on its way");
}

/// An app that is too old opens projects and takes them down, and doesn't offer Publish.
#[tokio::test]
async fn somebody_signed_in_is_offered_it_only_while_the_site_takes_this_app() {
    for (hello, offers) in [
        (json!({ "open": true, "min_app": "1.49.0" }), json!(true)),
        (json!({ "open": true, "min_app": "1.9.12" }), json!(true)),
        (json!({ "open": true, "min_app": "1.50.0" }), json!(false)),
        (json!({ "open": false, "min_app": "1.0.0" }), json!(false)),
        // Not the site's answer, so it isn't known yet.
        (json!("<!doctype html>"), Value::Null),
    ] {
        let (people, _, _dir) = site(vec![(200, hello.clone())]);
        signed_in(&people, Some("maya"));
        assert_eq!(people.told().await.unwrap().unwrap()["offers"], Value::Null, "not before the site said so");
        people.is_open().await;
        assert_eq!(people.told().await.unwrap().unwrap()["offers"], offers, "{hello}");
        // The site is gone now, and what it said last holds.
        assert!(!people.is_open().await);
        assert_eq!(people.told().await.unwrap().unwrap()["offers"], offers, "{hello}");
    }
    assert!(older("1.48.0", "1.49.0") && older("1.49.0-beta.1", "1.50") && !older("1.49.1", "1.49.0") && !older("1.49.0", "") && !older("1.49.0", "soon"));
}

/// What the site says about a code that it doesn't send stands on the screen as it came.
#[tokio::test]
async fn a_code_that_is_not_sent_says_why() {
    let sentences = [
        (403, "not_listed", "This is a test site. It only knows a few addresses."),
        (503, "not_sent", "The email couldn't be sent. Please try again in a few minutes."),
        (429, "too_many", "That's a lot of codes over one connection. It works again at 3:40 PM."),
    ];
    for (status, code, says) in sentences {
        let no = || (status, json!({ "code": code, "error": says }));
        let (people, _, _dir) = site(vec![no(), no()]);
        let (screen, step) = press(&people, Step::Email(Why::Create), "send", json!({ "email": "maya@example.com" })).await.unwrap();
        assert!(matches!(step, Step::Email(_)) && screen["problem"] == says && screen["fields"][0]["value"] == "maya@example.com", "{code}");
        let (screen, _) = press(&people, Step::Code { why: Why::Create, email: "maya@example.com".into() }, "again", json!({})).await.unwrap();
        assert_eq!(screen["problem"], says);
    }
}

#[tokio::test]
async fn a_session_goes_to_its_own_site_only_and_ends_when_the_site_says_so() {
    let (people, heard, dir) = site(vec![(302, json!({})), (401, json!({ "code": "signed_out" }))]);
    signed_in(&people, Some("maya"));
    let elsewhere = People::new("https://people-preview.nurb.app".into(), Vault::File(dir.join("key.json")), dir.join("signed-in"), "1.49.0").unwrap();
    assert!(elsewhere.kept().unwrap().is_none());
    assert!(!people.look().await.unwrap(), "a forward is no answer, and isn't followed");
    assert!(people.look().await.unwrap());
    assert!(people.kept().unwrap().is_none());
    assert_eq!(heard.lock().unwrap().len(), 2);
}

#[tokio::test]
async fn the_engine_reads_what_a_page_shows_and_never_reaches_the_account() {
    assert!(may_ask("GET", "/me/builds?next=a%2Fb") && may_ask("GET", "/me/projects") && may_ask("GET", "/me/made") && may_ask("DELETE", "/projects/abcdefghij") && may_ask("GET", "/systems/abcdefghij") && may_ask("DELETE", "/systems/abcdefghij"));
    for (method, path) in [("DELETE", "/me"), ("PATCH", "/me"), ("GET", "/me/everything"), ("DELETE", "/me/picture"), ("GET", "/me/builds/x"), ("GET", "/projects/../me")] {
        assert!(!may_ask(method, path), "{method} {path}");
    }
    let (people, _, _) = site(vec![(200, json!({ "email": "maya@example.com", "name": "maya", "about": "Benches.", "picture": null, "email_change": null, "follows": ["theo"] }))]);
    signed_in(&people, Some("maya"));
    assert_eq!(people.relay(&json!({ "method": "GET", "path": "/me" })).await, Some((200, json!({ "about": "Benches.", "picture": null, "picture_waiting": null, "words_waiting": null, "follows": ["theo"], "one_press": null, "who": who_is("maya@example.com") }))));
    assert_ne!(who_is("maya@example.com"), who_is("theo@example.com"));
}

#[tokio::test]
async fn closing_the_modal_ends_its_own_files_and_not_those_after_the_yes() {
    for (far, goes_on) in [(json!({ "modal": false }), true), (json!({ "round": "a", "before": 0, "all": 3 }), false), (Value::Null, false)] {
        let listener = TcpListener::bind("127.0.0.1:0").unwrap();
        let dir = std::env::temp_dir().join(format!("nurb-people-{}", uuid::Uuid::new_v4()));
        std::fs::create_dir_all(&dir).unwrap();
        let people = Arc::new(People::new(format!("http://{}", listener.local_addr().unwrap()), Vault::File(dir.join("key.json")), dir.join("signed-in"), "1.62.0").unwrap());
        signed_in(&people, Some("maya"));
        std::fs::write(dir.join("body"), "abc").unwrap();
        let closes = people.clone();
        std::thread::spawn(move || {
            let (mut stream, _) = listener.accept().unwrap();
            let _ = stream.read(&mut [0; 4096]);
            closes.closed.notify_waiters(); // the file is on its way now
            std::thread::sleep(Duration::from_millis(200));
            let _ = write!(stream, "HTTP/1.1 200 X\r\ncontent-length: 2\r\nconnection: close\r\n\r\n{{}}");
        });
        let said = people.relay(&json!({ "method": "PUT", "path": "/projects/abcdefghij/files/b", "file": dir.join("body"), "far": far })).await;
        assert_eq!(said.is_some(), goes_on, "{far}");
        std::fs::remove_dir_all(dir).unwrap();
    }
}
