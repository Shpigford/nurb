"""Nothing of ios/bin/appstore and ios/bin/testflight reaches Apple without --send.

The real scripts run here. Apple is a stand-in that writes down every request, and xcodebuild is one that must never be started."""

import os
import pathlib
import shutil
import subprocess
import sys

import pytest

pytestmark = pytest.mark.skipif(sys.platform == "win32", reason="the release scripts are for a Mac")

ROOT = pathlib.Path(__file__).resolve().parents[2]
PHONE = "+1 555 0100"

# <script> <log> <newest version there> <arguments>: runs the script with Apple and the key library replaced.
RUN = r"""
import json, sys, types, urllib.request
script, log, newest, *said = sys.argv[1:]
sys.modules["jwt"] = types.SimpleNamespace(encode=lambda *_, **__: "token")
contact = {"contactFirstName": "A", "contactLastName": "B", "contactPhone": "+1 555 0100", "contactEmail": "a@example.com"}

def thing(kind, **attributes):
    return {"type": kind, "id": kind, "attributes": {"locale": "en-US", "state": "READY_FOR_DISTRIBUTION", **attributes}}

def answer(path):
    last = path.split("?")[0].split("/")[-1]
    if last == "appStoreVersions":
        return [thing(last, versionString=newest, appVersionState="PREPARE_FOR_SUBMISSION" if newest != "0.0.1" else "READY_FOR_DISTRIBUTION")]
    if last in ("build", "builds"):
        build = thing("builds", version="7", processingState="VALID")
        return build if last == "build" else [build]
    if last in ("appStoreReviewDetail", "betaAppReviewDetail"):
        return thing(last + "s", notes="", **(contact if last[0] == "a" else dict.fromkeys(contact, "")))
    if last == "buildBetaDetail":
        return thing(last + "s", externalBuildState="READY_FOR_BETA_SUBMISSION")
    if last == "ageRatingDeclaration":
        return thing(last + "s")
    if last == "betaGroups":
        return [thing(last, isInternalGroup=False, name="Beta", publicLink=None)]
    if last in ("appScreenshotSets", "appScreenshots", "reviewSubmissions", "items"):
        return []
    return [thing(last, description="old")]

def urlopen(request, timeout=None):
    with open(log, "a") as out:
        out.write(request.get_method() + "\n")
    if request.get_method() != "GET":
        raise SystemExit("WROTE TO APPLE")
    return types.SimpleNamespace(read=lambda: json.dumps({"data": answer(request.full_url)}).encode())

urllib.request.urlopen = urlopen
sys.argv = [script, *said]
exec(compile(open(script).read(), script, "exec"), {"__name__": "__main__", "__file__": script})
"""


@pytest.fixture
def phone(tmp_path):
    for name in ("ios/bin/appstore", "ios/bin/testflight", "ios/AppStore/listing.toml", "ios/Configs/Base.xcconfig"):
        (tmp_path / name).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(ROOT / name, tmp_path / name)
    (tmp_path / "desktop").mkdir()
    (tmp_path / "key").write_text("key")
    (tmp_path / "desktop/.env").write_text(f'APPLE_API_KEY=a\nAPPLE_API_ISSUER=b\nAPPLE_API_KEY_PATH="{tmp_path / "key"}"\n')
    (tmp_path / "run.py").write_text(RUN)
    return tmp_path


def appstore(phone, newest, *said):
    log = phone / "asked"
    log.unlink(missing_ok=True)
    ran = subprocess.run([sys.executable, phone / "run.py", phone / "ios/bin/appstore", log, newest, *said], capture_output=True, text=True, timeout=60, check=False)
    return ran, set(log.read_text().split()) if log.exists() else set()


@pytest.mark.parametrize("newest", ["0.0.1", "0.0.2"], ids=["no-version-yet", "a-version-to-change"])
@pytest.mark.parametrize("said", [["push"], ["beta"], ["submit", "--auto"], ["submit", "--hold", "--build", "7"]], ids=" ".join)
def test_without_send_apple_is_only_read(phone, newest, said):
    ran, asked = appstore(phone, newest, *said)
    assert ran.returncode == 0, ran.stdout + ran.stderr
    assert asked == {"GET"}
    assert "would" in ran.stdout and "Nothing was sent." in ran.stdout
    assert PHONE not in ran.stdout


@pytest.mark.parametrize("said", [["push"], ["beta"], ["submit", "--auto"]], ids=" ".join)
def test_send_sends(phone, said):
    ran, asked = appstore(phone, "0.0.2", *said, "--send")
    assert asked - {"GET"} and "WROTE TO APPLE" in ran.stderr


def test_a_word_it_does_not_know_does_nothing(phone):
    for said in (["--help"], ["--send"], ["beta", "--sned"]):
        ran, asked = appstore(phone, "0.0.2", *said)
        assert ran.returncode and not asked


@pytest.mark.parametrize("said, code", [([], 0), (["--help"], 2), (["--send", "now"], 2)])
def test_testflight_makes_and_sends_nothing(phone, said, code):
    tools = phone / "tools"
    tools.mkdir()
    (tools / "xcodebuild").write_text(f'#!/bin/bash\ntouch "{phone}/started"\n')
    (tools / "git").write_text("#!/bin/bash\necho abc1234\n")
    for tool in tools.iterdir():
        tool.chmod(0o755)
    ran = subprocess.run(["bash", phone / "ios/bin/testflight", *said], capture_output=True, text=True, timeout=60, check=False, env={**os.environ, "PATH": f"{tools}{os.pathsep}{os.environ['PATH']}"})
    assert ran.returncode == code, ran.stderr
    assert "--send" in ran.stdout + ran.stderr
    assert not (phone / "started").exists() and not (phone / "ios/build").exists()
