//! A final snapshot before the Windows Job is terminated. This small client
//! has one total deadline, including a server that dribbles its response.

use std::io::{Read, Write};
use std::net::{SocketAddr, TcpStream};
use std::time::{Duration, Instant};

pub(crate) fn push(port: u16, token: &str, timeout: Duration) -> Result<(), String> {
    if token.is_empty() || token.contains(['\r', '\n']) {
        return Err("invalid engine credential".into());
    }
    let deadline = Instant::now() + timeout;
    let address = SocketAddr::from(([127, 0, 0, 1], port));
    let mut stream = TcpStream::connect_timeout(&address, remaining(deadline)?)
        .map_err(|error| format!("connect to the engine: {error}"))?;
    let request = format!(
        "POST /api/sync/push HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nAuthorization: Bearer {token}\r\nContent-Type: application/json\r\nContent-Length: 2\r\nConnection: close\r\n\r\n{{}}"
    );
    let mut unsent = request.as_bytes();
    while !unsent.is_empty() {
        stream
            .set_write_timeout(Some(remaining(deadline)?))
            .map_err(|error| error.to_string())?;
        let written = stream
            .write(unsent)
            .map_err(|error| format!("request final sync: {error}"))?;
        if written == 0 {
            return Err("engine closed before the sync request".into());
        }
        unsent = &unsent[written..];
    }
    let mut response = Vec::new();
    let mut chunk = [0; 1024];
    loop {
        stream
            .set_read_timeout(Some(remaining(deadline)?))
            .map_err(|error| error.to_string())?;
        let read = stream
            .read(&mut chunk)
            .map_err(|error| format!("wait for final sync: {error}"))?;
        if read == 0 {
            break;
        }
        response.extend_from_slice(&chunk[..read]);
        if response.len() > 16 * 1024 {
            return Err("unexpectedly large final sync response".into());
        }
    }
    let response = std::str::from_utf8(&response).map_err(|_| "unreadable final sync response")?;
    let (head, body) = response
        .split_once("\r\n\r\n")
        .ok_or("incomplete final sync response")?;
    let status = head.lines().next().unwrap_or_default();
    if status.split_whitespace().nth(1) != Some("200") {
        return Err(format!("final sync answered {status}"));
    }
    let length = head
        .lines()
        .find_map(|line| {
            let (name, value) = line.split_once(':')?;
            name.eq_ignore_ascii_case("content-length")
                .then(|| value.trim().parse::<usize>().ok())
                .flatten()
        })
        .ok_or("final sync response has no length")?;
    if body.len() != length {
        return Err("incomplete final sync response".into());
    }
    Ok(())
}

fn remaining(deadline: Instant) -> Result<Duration, String> {
    deadline
        .checked_duration_since(Instant::now())
        .filter(|time| !time.is_zero())
        .ok_or_else(|| "final sync exceeded its shutdown deadline".into())
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::net::TcpListener;

    fn serve(
        reply: impl FnOnce(TcpStream) + Send + 'static,
    ) -> (u16, std::thread::JoinHandle<String>) {
        let listener = TcpListener::bind(("127.0.0.1", 0)).unwrap();
        let port = listener.local_addr().unwrap().port();
        let task = std::thread::spawn(move || {
            let (mut stream, _) = listener.accept().unwrap();
            stream
                .set_read_timeout(Some(Duration::from_secs(2)))
                .unwrap();
            let mut request = Vec::new();
            let mut byte = [0];
            while !request.ends_with(b"\r\n\r\n{}") {
                stream.read_exact(&mut byte).unwrap();
                request.push(byte[0]);
            }
            reply(stream);
            String::from_utf8(request).unwrap()
        });
        (port, task)
    }

    #[test]
    fn final_push_waits_for_success_and_authenticates_without_putting_the_token_in_the_url() {
        let (port, server) = serve(|mut stream| {
            stream.write_all(b"HTTP/1.1 200 OK\r\nContent-Length: 11\r\nConnection: close\r\n\r\n{\"ok\":true}").unwrap();
        });
        push(port, "test-only-credential", Duration::from_secs(2)).unwrap();
        let request = server.join().unwrap();
        assert!(request.starts_with("POST /api/sync/push HTTP/1.1\r\n"));
        assert!(request.contains("\r\nAuthorization: Bearer test-only-credential\r\n"));
    }

    #[test]
    fn failed_or_truncated_sync_is_not_reported_as_complete() {
        for reply in [
            "HTTP/1.1 401 Unauthorized\r\nContent-Length: 0\r\n\r\n",
            "HTTP/1.1 200 OK\r\nContent-Length: 11\r\n\r\n{",
        ] {
            let (port, server) = serve(move |mut stream| {
                stream.write_all(reply.as_bytes()).unwrap();
            });
            assert!(push(port, "test-only", Duration::from_secs(2)).is_err());
            server.join().unwrap();
        }
    }

    #[test]
    fn a_partial_response_cannot_extend_the_total_shutdown_deadline() {
        let (port, server) = serve(|mut stream| {
            for _ in 0..50 {
                if stream.write_all(b"x").is_err() {
                    break;
                }
                std::thread::sleep(Duration::from_millis(20));
            }
        });
        let start = Instant::now();
        assert!(push(port, "test-only", Duration::from_millis(100)).is_err());
        assert!(start.elapsed() < Duration::from_secs(1));
        server.join().unwrap();
    }

    #[test]
    fn a_credential_cannot_inject_an_http_header() {
        assert!(push(0, "bad\r\nheader: value", Duration::from_secs(1)).is_err());
    }
}
