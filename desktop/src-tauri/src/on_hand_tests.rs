use super::*;
use std::io::{Read, Write};
use std::sync::Mutex;

pub(crate) type Heard = Arc<Mutex<Vec<String>>>;

pub(crate) struct Pretend {
    pub(crate) parts: Arc<Parts>,
    pub(crate) heard: Heard,
    told: Arc<Mutex<Vec<&'static str>>>,
    dir: PathBuf,
}

impl Drop for Pretend {
    fn drop(&mut self) {
        let _ = std::fs::remove_dir_all(&self.dir);
    }
}

/// The other app: `answers` says what it does with a request, by its first line and its body, and it remembers all of them.
pub(crate) fn pretend(answers: impl Fn(&str, &str) -> (u16, Value) + Send + 'static) -> Pretend {
    let listener = std::net::TcpListener::bind("127.0.0.1:0").unwrap();
    let host = format!("http://{}", listener.local_addr().unwrap());
    let (heard, told) = (Heard::default(), Arc::<Mutex<Vec<&'static str>>>::default());
    let (hears, at) = (heard.clone(), host.clone());
    std::thread::spawn(move || {
        for stream in listener.incoming() {
            let mut stream = stream.unwrap();
            let (mut text, mut bytes) = (String::new(), [0; 4096]);
            let (first, body) = loop {
                let read = stream.read(&mut bytes).unwrap_or(0);
                text.push_str(&String::from_utf8_lossy(&bytes[..read]));
                let Some((head, sent)) = text.split_once("\r\n\r\n") else {
                    if read == 0 { break (String::new(), String::new()) }
                    continue;
                };
                let long = head.lines().find_map(|line| line.to_lowercase().strip_prefix("content-length: ").and_then(|n| n.parse().ok())).unwrap_or(0);
                if sent.len() >= long {
                    break (head.lines().next().unwrap().trim_end_matches(" HTTP/1.1").to_string(), sent.to_string());
                }
            };
            hears.lock().unwrap().push(text.clone());
            let (status, said) = if first == "GET /.well-known/oauth-authorization-server" {
                (200, json!({ "issuer": at, "authorization_endpoint": format!("{at}/oauth/authorize"), "token_endpoint": format!("{at}/oauth/token"), "revocation_endpoint": format!("{at}/oauth/revoke") }))
            } else {
                answers(&first, &body)
            };
            let said = said.to_string();
            let _ = write!(stream, "HTTP/1.1 {status} X\r\ncontent-length: {}\r\nretry-after: 7\r\nconnection: close\r\n\r\n{said}", said.len());
        }
    });
    let dir = std::env::temp_dir().join(format!("nurb-parts-{}", uuid::Uuid::new_v4()));
    std::fs::create_dir_all(&dir).unwrap();
    let tells = told.clone();
    let tell: Tell = Box::new(move |state| {
        tells.lock().unwrap().push(state);
        true
    });
    Pretend { parts: Arc::new(Parts::new(host, Vault::File(dir.join("key.json")), dir.join("connected"), tell).unwrap()), heard, told, dir }
}

fn keys(n: u32) -> Value {
    json!({ "access_token": format!("key{n}"), "refresh_token": format!("renews{n}"), "expires_in": 3600 })
}

pub(crate) async fn connected(it: &Pretend, until: u64) {
    let server = it.parts.server().await.unwrap();
    let kept = Kept { host: it.parts.host.clone(), connection: "one".into(), account: Some("ann".into()), server, key: "key1".into(), renews: "renews1".into(), until };
    it.parts.write(&kept).unwrap();
}

/// What a browser does with the link: it asks for `/callback` with these words, and the state of the link.
fn browser(link: &str, words: impl Fn(&str) -> String) -> String {
    let link = Url::parse(link).unwrap();
    let of = |name: &str| link.query_pairs().find(|(key, _)| key == name).unwrap().1.into_owned();
    let back = Url::parse(&of("redirect_uri")).unwrap();
    let mut stream = std::net::TcpStream::connect(("127.0.0.1", back.port().unwrap())).unwrap();
    write!(stream, "GET /callback?{} HTTP/1.1\r\nHost: x\r\n\r\n", words(&of("state"))).unwrap();
    let mut said = String::new();
    let _ = stream.read_to_string(&mut said);
    said
}

#[test]
fn the_app_people_download_knows_one_server() {
    assert_eq!(says().site, "https://partstash.com");
}

#[tokio::test(flavor = "multi_thread")]
async fn somebody_signs_in_with_their_browser() {
    let it = pretend(|first, _| if first == "POST /oauth/token" { (200, keys(1)) } else { (200, json!({ "parts": [] })) });
    let (host, seen) = (it.parts.host.clone(), Arc::new(Mutex::new(String::new())));
    let sees = seen.clone();
    let done = it.parts.connect(move |link| {
        *sees.lock().unwrap() = link.to_string();
        let (link, host) = (link.to_string(), host.clone());
        std::thread::spawn(move || {
            // Somebody else on this computer who guesses ends nothing.
            assert!(browser(&link, |_| "code=evil&state=guess".into()).starts_with("HTTP/1.1 404"));
            assert!(browser(&link, |state| format!("code=c0de&state={state}&iss={host}")).contains("go back to nurb"));
        });
        Ok(())
    }).await;
    assert_eq!(done, Ok(true));
    let link = Url::parse(&seen.lock().unwrap()).unwrap();
    let of = |name: &str| link.query_pairs().find(|(key, _)| key == name).unwrap().1.into_owned();
    assert_eq!((of("client_id").as_str(), of("code_challenge_method").as_str(), of("resource")), (CLIENT, "S256", format!("{}/app/v1", it.parts.host)));
    let sent = it.heard.lock().unwrap().iter().find(|text| text.starts_with("POST /oauth/token")).unwrap().clone();
    let sent: std::collections::HashMap<String, String> = Url::parse(&format!("http://x/?{}", sent.split_once("\r\n\r\n").unwrap().1)).unwrap().query_pairs().into_owned().collect();
    assert_eq!((sent["code"].as_str(), &sent["redirect_uri"], &sent["resource"]), ("c0de", &of("redirect_uri"), &of("resource")));
    assert_eq!(URL_SAFE_NO_PAD.encode(Sha256::digest(&sent["code_verifier"])), of("code_challenge"));
    assert_eq!(*it.told.lock().unwrap(), ["on"]);
    assert_eq!(it.parts.call(&it.parts.connection().await.unwrap(), Method::GET, "/hardware", None).await, Ok((200, json!({ "parts": [] }))));
    assert!(it.heard.lock().unwrap().last().unwrap().to_lowercase().contains("authorization: bearer key1"));
}

#[tokio::test(flavor = "multi_thread")]
async fn a_no_and_a_wrong_server_connect_nothing() {
    let it = pretend(|_, _| panic!("nothing more is asked"));
    let says = |words: &'static str| move |link: &str| {
        let link = link.to_string();
        std::thread::spawn(move || browser(&link, |state| format!("{words}&state={state}")));
        Ok(())
    };
    assert_eq!(it.parts.connect(says("error=access_denied")).await, Ok(false));
    assert!(it.parts.connect(says("code=c0de&iss=https://example.com")).await.is_err(), "another server's answer");
    assert!(it.told.lock().unwrap().is_empty() && !it.dir.join("key.json").exists());
}

#[tokio::test(flavor = "multi_thread")]
async fn one_renewal_runs_at_a_time_and_the_new_key_is_kept_first() {
    let it = pretend(|first, body| match first {
        "POST /oauth/token" if body.contains("renews1") => (200, keys(2)),
        "POST /oauth/token" => (400, json!({ "error": "invalid_grant" })),
        _ => (200, json!({})),
    });
    connected(&it, now()).await;
    let ask = || it.parts.call("one", Method::GET, "/hardware", None);
    let (a, b, c) = tokio::join!(ask(), ask(), ask());
    assert!([a, b, c].iter().all(|said| said.as_ref().is_ok_and(|said| said.0 == 200)));
    assert_eq!(it.heard.lock().unwrap().iter().filter(|text| text.starts_with("POST /oauth/token")).count(), 1);
    assert!(std::fs::read_to_string(it.dir.join("key.json")).unwrap().contains("renews2"));
}

#[tokio::test(flavor = "multi_thread")]
async fn a_connection_that_was_ended_there_is_forgotten_and_a_lost_line_is_not() {
    let it = pretend(|first, _| if first == "POST /oauth/token" { (400, json!({ "error": "invalid_grant" })) } else { (401, json!({ "error": "invalid_token" })) });
    connected(&it, now() + 3600).await;
    assert_eq!(it.parts.call("one", Method::GET, "/hardware", None).await, Err(Trouble::Lost));
    assert!(*it.told.lock().unwrap() == ["lost"] && !it.dir.join("key.json").exists());

    let it = pretend(|_, _| (503, json!({})));
    connected(&it, now()).await;
    assert_eq!(it.parts.call("one", Method::GET, "/hardware", None).await, Err(Trouble::Nobody));
    assert!(it.told.lock().unwrap().is_empty() && it.dir.join("key.json").exists());
    assert!(it.parts.disconnect().await && *it.told.lock().unwrap() == ["off"]);
    assert!(!it.dir.join("key.json").exists() && it.heard.lock().unwrap().last().unwrap().starts_with("POST /oauth/revoke"));
}

/// Turning a permission on is another sign-in. What was kept for a project goes on when it's still the same person.
#[tokio::test(flavor = "multi_thread")]
async fn the_same_person_goes_on_with_their_connection_and_another_does_not() {
    for (account, says) in [(json!("ann"), "same"), (json!("ben"), "on"), (Value::Null, "on")] {
        let it = pretend(move |first, _| if first == "POST /oauth/token" { (200, keys(2)) } else { (200, json!({ "parts": [], "account": account })) });
        connected(&it, now() + 3600).await;
        let host = it.parts.host.clone();
        let done = it.parts.connect(move |link| {
            let (link, host) = (link.to_string(), host.clone());
            std::thread::spawn(move || browser(&link, |state| format!("code=c0de&state={state}&iss={host}")));
            Ok(())
        }).await;
        assert_eq!((done, &*it.told.lock().unwrap()), (Ok(true), &vec![says]));
        assert_eq!(it.parts.connection().await.unwrap() == "one", says == "same");
        assert_eq!(it.parts.key(&it.parts.connection().await.unwrap(), None).await, Ok("key2".into()));
    }
}

/// The other app gives a new key with each sign-in, and somebody changes accounts while something is on its way.
#[tokio::test(flavor = "multi_thread")]
async fn nothing_that_began_under_one_connection_goes_on_under_the_next() {
    let slow = Arc::new((Mutex::new(false), std::sync::Condvar::new()));
    let waits = slow.clone();
    let it = pretend(move |first, _| {
        if first == "POST /oauth/token" {
            // The answer to the code comes only after they disconnected.
            let _open = waits.1.wait_timeout_while(waits.0.lock().unwrap(), Duration::from_secs(5), |open| !*open).unwrap();
            return (200, keys(9));
        }
        (401, json!({ "error": "invalid_token" }))
    });
    let (host, parts) = (it.parts.host.clone(), it.parts.clone());
    let signs_in = tokio::spawn(async move {
        parts.connect(move |link| {
            let (link, host) = (link.to_string(), host.clone());
            std::thread::spawn(move || browser(&link, |state| format!("code=c0de&state={state}&iss={host}")));
            Ok(())
        }).await
    });
    while !it.heard.lock().unwrap().iter().any(|text| text.starts_with("POST /oauth/token")) {
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
    it.parts.disconnect().await;
    *slow.0.lock().unwrap() = true;
    slow.1.notify_all();
    assert_eq!(signs_in.await.unwrap(), Ok(false));
    assert!(*it.told.lock().unwrap() == ["off"] && !it.dir.join("key.json").exists());
    assert!(it.heard.lock().unwrap().last().unwrap().contains("renews9"), "its key is given back");
    it.told.lock().unwrap().clear();

    // Another account is there now. What the first one began finds no key, and its end isn't the end of this one.
    let server = it.parts.server().await.unwrap();
    *it.parts.kept.lock().await = Some(Some(Kept { host: it.parts.host.clone(), connection: "two".into(), account: None, server, key: "key2".into(), renews: "renews2".into(), until: now() + 3600 }));
    it.heard.lock().unwrap().clear();
    assert_eq!(it.parts.call("one", Method::POST, "/tickets/t1", None).await, Err(Trouble::Lost));
    assert_eq!(it.parts.ended("key1").await, Trouble::Lost);
    assert!(it.heard.lock().unwrap().is_empty() && it.told.lock().unwrap().is_empty());
    assert_eq!(it.parts.connection().await, Ok("two".into()));
}

#[tokio::test(flavor = "multi_thread")]
async fn somebody_who_says_nothing_holds_up_no_sign_in() {
    let it = pretend(|_, _| (200, keys(1)));
    let host = it.parts.host.clone();
    let began = std::time::Instant::now();
    let done = it.parts.connect(move |link| {
        let (link, host) = (link.to_string(), host.clone());
        std::thread::spawn(move || {
            let port = Url::parse(&Url::parse(&link).unwrap().query_pairs().find(|(key, _)| key == "redirect_uri").unwrap().1).unwrap().port().unwrap();
            let _silent: Vec<_> = (0..5).map(|_| std::net::TcpStream::connect(("127.0.0.1", port)).unwrap()).collect();
            browser(&link, |state| format!("code=c0de&state={state}&iss={host}"))
        });
        Ok(())
    }).await;
    assert!(done == Ok(true) && began.elapsed() < Duration::from_secs(2));
}

#[tokio::test(flavor = "multi_thread")]
async fn a_server_in_trouble_is_heard_also_when_its_answer_is_a_page() {
    let it = pretend(|first, _| (if first.contains("/match") { 429 } else { 503 }, json!("<html>Busy</html>")));
    connected(&it, now() + 3600).await;
    assert_eq!(it.parts.relay(&json!({ "method": "GET", "path": "/hardware" })).await, Some((503, json!({}))));
    assert_eq!(it.parts.relay(&json!({ "method": "POST", "path": "/match", "json": {} })).await, Some((429, json!({ "retry_after": 7 }))));
}

/// The engine runs an agent's tools, a page's requests and code of other people's designs. Whatever it asks for, only the
/// two calls that read leave this computer, and it never sees the key.
#[tokio::test(flavor = "multi_thread")]
async fn the_engine_reads_and_can_never_change_a_list() {
    let it = pretend(|_, _| (429, json!({ "error": "too_many" })));
    connected(&it, now() + 3600).await;
    it.heard.lock().unwrap().clear();
    let (line, mut child, log) = crate::private_line::tests::engine(
        "asks = private_line.Line({})\nasks.listen(line)\n\
         def ask(*what):\n    try: return asks.parts(*what)\n    except OSError: return None\n\
         said = [ask('GET', '/hardware'), ask('POST', '/match', {'look_for': ['pump']})]\n\
         no = [ask(*what) for what in [('PUT', '/projects/a', {}), ('DELETE', '/projects/a'), ('POST', '/projects/a/built', {}), ('POST', '/tickets/t', {}), ('POST', '/changes/c/undo', {}), ('POST', '/hardware_list', {}),\n\
             ('GET', '/hardware/../tickets/t'), ('POST', '/match/../tickets/t'), ('post', '/match'), ('POST', '/match?x=/tickets/t'), ('DELETE', '/hardware'), ('GET', '//example.com/hardware')]]\n\
         print('READS', said); print('NEVER', no, flush=True)",
    );
    let parts = it.parts.clone();
    *line.parts.lock().unwrap() = Some(Arc::new(move |asks: &Value| tauri::async_runtime::block_on(parts.relay(asks))));
    tokio::time::sleep(Duration::from_secs(4)).await;
    child.kill().unwrap();
    child.wait().unwrap();
    let log = String::from_utf8(log.join().unwrap()).unwrap();
    assert!(log.contains("READS [(429, {'error': 'too_many', 'retry_after': 7}), (429"), "{log}");
    assert!(log.contains(&format!("NEVER [{}]", ["None"; 12].join(", "))), "{log}");
    assert!(!log.contains("key1") && !log.contains("renews1"));
    let heard = it.heard.lock().unwrap();
    let asked: Vec<&str> = heard.iter().map(|text| text.split(" HTTP").next().unwrap()).collect();
    assert_eq!(asked, ["GET /app/v1/hardware", "POST /app/v1/match"]);
}
