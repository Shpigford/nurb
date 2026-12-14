use super::*;

#[test]
fn a_typed_code_is_tidied_and_anything_else_is_refused() {
    let code = super::super::book::new_code().unwrap();
    assert_eq!(code.len(), 6);
    assert_eq!(tidy_code(&code).as_deref(), Some(code.as_str()));
    assert_eq!(tidy_code(" 7rk-m4q\n").as_deref(), Some("7RKM4Q"));
    assert_eq!(tidy_code("7RK M4Q").as_deref(), Some("7RKM4Q"));
    // O, 0, I, 1, L, U and V are never in a code, so a typo there is caught rather than looked up.
    assert!(tidy_code("7RK M4O").is_none());
    assert!(tidy_code("7RKM4").is_none());
    assert!(tidy_code("https://nurb.app/pair#1.a.b.c").is_none());
    // The same values the iPhone's tests and PROTOCOL.md give.
    assert_eq!(code_find("7RKM4Q"), "3dd92c9ffd819c66f99770dad7c5293d471ae5f51b2ae0a29f755940b64dc2df");
    assert_eq!(hex(&code_secret("7RKM4Q")), "86207b2822b89e50243ef7ed18251559a61c1841d1edb94edf9c2753b07ecf99");
}

#[test]
fn a_request_head_is_read_with_its_headers() {
    let request = head(b"POST /api/parts/x HTTP/1.1\r\nHost: 127.0.0.1:9\r\nContent-Type: application/json\r\nContent-Length: 2").unwrap();
    assert_eq!((request.method.as_str(), request.path.as_str()), ("POST", "/api/parts/x"));
    assert_eq!(request.header("content-type"), Some("application/json"));
    assert_eq!(request.header("content-length"), Some("2"));
}

fn test_remote() -> (Arc<Remote>, mpsc::UnboundedReceiver<Ask>) {
    let (asks, requests) = mpsc::unbounded_channel();
    let remote = Arc::new(Remote {
        library_key: "studio".into(),
        name: "Studio".into(), asks, link: watch::channel(Link::Online).0,
        bus: broadcast::channel(16).0, at_once: Semaphore::new(1),
        token: "test-local-token".into(), bus_ready: AtomicBool::new(false),
    });
    (remote, requests)
}

async fn local_proxy(remote: Arc<Remote>) -> (u16, tokio::task::JoinHandle<()>) {
    let listener = TcpListener::bind(("127.0.0.1", 0)).await.unwrap();
    let port = listener.local_addr().unwrap().port();
    (port, tokio::spawn(serve(remote, listener)))
}

#[tokio::test]
async fn local_mcp_requests_preserve_authentication_and_protocol() {
    let (remote, mut requests) = test_remote();
    let (port, serving) = local_proxy(remote).await;
    let client = reqwest::Client::builder().no_proxy().build().unwrap();
    let url = format!("http://127.0.0.1:{port}/mcp");
    let response = client.post(&url).body("{}").send().await.unwrap();
    assert_eq!(response.status(), 401);
    assert!(requests.try_recv().is_err());

    let response = tokio::spawn(async move {
        client.post(&url).bearer_auth("test-local-token")
            .header("mcp-protocol-version", "2026-07-28").header("mcp-method", "tools/list")
            .header("origin", format!("http://127.0.0.1:{port}"))
            .body("{}").send().await.unwrap()
    });
    let asked = requests.recv().await.unwrap();
    let headers: Vec<(String, String)> = serde_json::from_value(asked.request["args"]["headers"].clone()).unwrap();
    assert!(headers.contains(&("authorization".into(), "authenticated".into())));
    assert!(headers.contains(&("mcp-protocol-version".into(), "2026-07-28".into())));
    assert!(headers.contains(&("mcp-method".into(), "tools/list".into())));
    assert!(!headers.iter().any(|(name, value)| name == "origin" || value == "test-local-token"));
    asked.reply.send(Ok(Answered { ok: json!({"status": 200, "headers": [], "size": 2}), body: b"{}".to_vec() })).ok().unwrap();
    assert_eq!(response.await.unwrap().status(), 200);
    serving.abort();
}

#[tokio::test]
async fn pages_connect_only_after_the_upstream_bus_is_ready() {
    let (remote, _requests) = test_remote();
    let (port, serving) = local_proxy(remote.clone()).await;
    let url = format!("ws://127.0.0.1:{port}/ws");
    let refused = connect_async(&url).await.unwrap_err();
    assert!(matches!(refused, Error::Http(ref response) if response.status() == 502));
    remote.bus_ready.store(true, Ordering::Release);
    let (mut socket, _) = connect_async(&url).await.unwrap();
    remote.bus.send(Some("changed".into())).unwrap();
    assert_eq!(socket.next().await.unwrap().unwrap().into_text().unwrap(), "changed");
    remote.bus_ready.store(false, Ordering::Release);
    remote.bus.send(None).unwrap();
    assert!(matches!(socket.next().await, Some(Ok(Message::Close(_)))));
    serving.abort();
}

#[test]
fn absent_and_unreadable_pairings_are_distinct() {
    let dir = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
    std::fs::create_dir(&dir).unwrap();
    assert!(saved(&dir).unwrap().is_none());
    vault(&dir).write(b"not a pairing").unwrap();
    assert!(saved(&dir).unwrap().is_none());
    std::fs::write(mode_file(&dir), b"remote").unwrap();
    assert!(saved(&dir).is_err());
    vault(&dir).write(b"").unwrap();
    assert!(saved(&dir).is_err());
    std::fs::remove_file(mode_file(&dir)).unwrap();
    assert!(saved(&dir).unwrap().is_none());
    std::fs::remove_dir_all(dir).unwrap();
}


#[test]
fn proxy_reuses_the_remembered_port() {
    let reserved = std::net::TcpListener::bind(("127.0.0.1", 0)).unwrap();
    let port = reserved.local_addr().unwrap().port();
    drop(reserved);
    let listener = bind_listener(&json!({"port": port})).unwrap();
    assert_eq!(listener.local_addr().unwrap().port(), port);
}

#[tokio::test]
async fn an_old_host_does_not_leave_a_pairing_or_switch_libraries() {
    use super::super::channel::Greeting;
    let (private, public) = new_identity().unwrap();
    let room = [1; 32];
    let listener = TcpListener::bind(("127.0.0.1", 0)).await.unwrap();
    let port = listener.local_addr().unwrap().port();
    let host = tokio::spawn(async move {
        // The relay finds the computer by its code first.
        let (mut stream, _) = listener.accept().await.unwrap();
        let mut asked = [0; 2048];
        let read = stream.read(&mut asked).await.unwrap();
        let asked = String::from_utf8_lossy(&asked[..read]).to_lowercase();
        assert!(asked.starts_with("get /v1/code") && asked.contains(&code_find("7RKM4Q")));
        let found = json!({"room": hex(&room), "key": b64(&public)}).to_string();
        stream.write_all(format!("HTTP/1.1 200 OK\r\ncontent-type: application/json\r\ncontent-length: {}\r\nconnection: close\r\n\r\n{found}", found.len()).as_bytes()).await.unwrap();
        drop(stream);
        let (stream, _) = listener.accept().await.unwrap();
        let mut socket = tokio_tungstenite::accept_async(stream).await.unwrap();
        let frame = socket.next().await.unwrap().unwrap().into_data();
        let (_, response, mut channel) = Greeting::new(&private, &room).unwrap().answer(&frame).unwrap();
        socket.send(Message::binary(response)).await.unwrap();
        for (op, response) in [("pair", json!({"name": "Older computer"})), ("unpair", json!({}))] {
            let frame = socket.next().await.unwrap().unwrap().into_data();
            let Some(Heard::Json(request)) = channel.open(&frame).unwrap() else { panic!("expected request") };
            assert_eq!(request["op"], op);
            for frame in channel.seal(&Say::Json(json!({"id": request["id"], "ok": response}))).unwrap() {
                socket.send(Message::binary(frame)).await.unwrap();
            }
        }
    });
    let dir = std::env::temp_dir().join(uuid::Uuid::new_v4().to_string());
    std::fs::create_dir(&dir).unwrap();
    assert!(pair(&dir, &format!("ws://127.0.0.1:{port}"), "7rk m4q", None).await.is_err());
    host.await.unwrap();
    assert!(saved(&dir).unwrap().is_none());
    assert!(vault(&dir).read().unwrap().is_none());
    std::fs::remove_dir_all(dir).unwrap();
}
