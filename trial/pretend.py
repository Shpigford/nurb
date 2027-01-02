"""A made-up ChatGPT login, an old model in the Codex setting, and the pretend server. No real account is asked."""
import base64, json, os, pathlib, subprocess, time
HERE = pathlib.Path(__file__).parent.resolve(); PORT = 21900
def b64(x): return base64.urlsafe_b64encode(json.dumps(x).encode()).decode().rstrip("=")
def login():
    home = pathlib.Path.home() / ".codex"; home.mkdir(exist_ok=True)
    who = {"email": "fake@example.com", "exp": int(time.time()) + 10**7, "https://api.openai.com/auth": {"chatgpt_plan_type": "plus", "chatgpt_account_id": "acct_fake", "chatgpt_user_id": "u"}}
    token = f"{b64({'alg': 'none', 'typ': 'JWT'})}.{b64(who)}.x"
    (home / "auth.json").write_text(json.dumps({"auth_mode": "chatgpt", "OPENAI_API_KEY": None, "tokens": {"id_token": token, "access_token": token, "refresh_token": "fake", "account_id": "acct_fake"}, "last_refresh": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}))
    (home / "config.toml").write_text(f'model = "gpt-5.5"\nchatgpt_base_url = "http://127.0.0.1:{PORT}/backend-api"\nopenai_base_url = "http://127.0.0.1:{PORT}/backend-api/codex"\n')
def server(log):
    (HERE / "ext").write_text("subjectAltName=DNS:localhost,IP:127.0.0.1\nbasicConstraints=CA:FALSE\n")
    ssl = lambda *a: subprocess.run(["openssl", *a], cwd=HERE, check=True, capture_output=True, env={**os.environ, "MSYS_NO_PATHCONV": "1"})
    ssl("req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", "ca.key", "-out", "ca.pem", "-days", "30", "-subj", "/CN=pretend")
    ssl("req", "-newkey", "rsa:2048", "-nodes", "-keyout", "tls.key", "-out", "tls.csr", "-subj", "/CN=localhost")
    ssl("x509", "-req", "-in", "tls.csr", "-CA", "ca.pem", "-CAkey", "ca.key", "-CAcreateserial", "-out", "tls.pem", "-days", "30", "-extfile", "ext")
    subprocess.Popen(["node", str(HERE / "server.mjs")], env={**os.environ, "P": str(PORT), "CATALOG": str(HERE / "without.json"), "OV": '"NO_CONSTRAINT"'}, stdout=open(log, "w"), stderr=subprocess.STDOUT)
ENV = {"CODEX_CA_CERTIFICATE": str(HERE / "ca.pem")}

def engine(zip_, log):
    """The app fetches its CAD engine from the published release, which isn't there yet. This stands in for GitHub, for curl alone, and the app checks the file against the checksum in its signed program."""
    import http.server, shutil, ssl, threading
    class Hand(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            ok = self.path.endswith("/nurb-windows-x64-runtime.zip"); open(log, "a").write(f"{self.path} {'given' if ok else 'not here'}\n"); self.send_response(200 if ok else 404)
            if ok: self.send_header("Content-Length", str(pathlib.Path(zip_).stat().st_size))
            self.end_headers()
            if ok:
                with open(zip_, "rb") as f: shutil.copyfileobj(f, self.wfile)
        def log_message(self, *a): pass
    here = http.server.ThreadingHTTPServer(("127.0.0.1", 21943), Hand); how = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER); how.load_cert_chain(HERE / "tls.pem", HERE / "tls.key"); here.socket = how.wrap_socket(here.socket, server_side=True)
    threading.Thread(target=here.serve_forever, daemon=True).start()
    for name in (".curlrc", "_curlrc"): (pathlib.Path.home() / name).write_text('connect-to = "github.com:443:127.0.0.1:21943"\ninsecure\n')
