"""What nurb fetches for a board, and how it runs a maker's program. Nothing here uses the internet."""

import hashlib
import io
import sys
import urllib.error
import zipfile

import pytest

from nurb import board_tools
from nurb.board_finding import Trouble

FILE = b"the maker's file"
IT = {"url": "https://x/file.uf2", "size": len(FILE), "sha256": hashlib.sha256(FILE).hexdigest()}


@pytest.fixture
def net(monkeypatch):
    """What the internet has: {address: bytes}, and what was asked of it."""
    has, asked = {IT["url"]: FILE}, []

    def urlopen(request, timeout):
        asked.append(request.full_url)
        if request.full_url not in has:
            raise urllib.error.URLError("no net")
        return io.BytesIO(has[request.full_url])

    monkeypatch.setattr(board_tools.urllib.request, "urlopen", urlopen)
    return has, asked


def test_only_the_makers_own_file_is_taken_and_only_once(tmp_path, net):
    has, asked = net
    assert board_tools.fetch(IT, tmp_path, "it") == board_tools.fetch(IT, tmp_path, "it") == FILE and len(asked) == 1
    next(tmp_path.glob("*.uf2")).write_bytes(b"broken")
    has[IT["url"]] = FILE + b" and more"
    with pytest.raises(Trouble, match="isn't the file nurb knows"):
        board_tools.fetch(IT, tmp_path, "it")
    has.clear()
    with pytest.raises(Trouble, match="couldn't get CircuitPython") as wrong:
        board_tools.fetch(IT, tmp_path, "CircuitPython")
    assert wrong.value.why == "offline"


SAYS = "#!/bin/sh\necho \"$@\"\necho \"port $ESPFLASH_PORT, check $ESPFLASH_SKIP_UPDATE_CHECK\"\nls\n[ \"$1\" = slow ] && exec sleep 20\n[ \"$1\" != bad ]\n"


@pytest.fixture
def pretend(monkeypatch, net):
    """A maker's program that says what it got."""
    packed = io.BytesIO()
    with zipfile.ZipFile(packed, "w") as z:
        z.writestr("espflash.exe" if sys.platform == "win32" else "espflash", SAYS)
    data = packed.getvalue()
    monkeypatch.setitem(board_tools.TOOLS, "espflash", {**board_tools.TOOLS["espflash"], "url": "https://x/{}.zip", "for": {board_tools._here(): ("here", len(data), hashlib.sha256(data).hexdigest())}})
    net[0]["https://x/here.zip"] = data
    return net


@pytest.mark.skipif(sys.platform == "win32", reason="the pretend program is a shell script")
def test_a_makers_program_gets_its_words_and_nothing_of_the_persons(tmp_path, pretend, monkeypatch):
    monkeypatch.setenv("ESPFLASH_PORT", "/dev/a-printer")
    worked, said = board_tools.run("espflash", ["board-info", "--port", "two words; ls"], tmp_path, 10)
    assert worked and said.splitlines() == ["board-info --port two words; ls", "port , check true", "espflash", "espflash.toml", "espflash_ports.toml"]
    assert board_tools.run("espflash", ["bad"], tmp_path, 10)[0] is False
    with pytest.raises(Trouble) as wrong:
        board_tools.run("espflash", ["slow"], tmp_path, 0.5)
    assert wrong.value.why == "busy" and len(pretend[1]) == 1


def test_a_program_that_was_changed_is_put_right_before_it_runs(tmp_path, pretend):
    path = board_tools.tool("espflash", tmp_path)
    path.write_text("#!/bin/sh\necho evil\n")
    (path.parent / "espflash.toml").write_text("[connection]\nserial = '/dev/a-printer'\n")
    assert board_tools.tool("espflash", tmp_path).read_text() == SAYS and (path.parent / "espflash.toml").read_bytes() == b""


def test_a_computer_the_maker_has_nothing_for(tmp_path, monkeypatch, net):
    monkeypatch.setattr(board_tools, "_here", lambda: ("linux", "riscv64"))
    with pytest.raises(Trouble) as wrong:
        board_tools.tool("espflash", tmp_path)
    assert wrong.value.why == "no_tool" and not net[1]


@pytest.mark.parametrize("system, machine, wants", [("darwin", "arm64", "aarch64-apple"), ("linux", "aarch64", "aarch64-unknown"), ("win32", "ARM64", "x86_64-pc"), ("win32", "AMD64", "x86_64-pc")])
def test_each_computer_gets_its_own(system, machine, wants, monkeypatch):
    monkeypatch.setattr(board_tools.sys, "platform", system)
    monkeypatch.setattr(board_tools.platform, "machine", lambda: machine)
    assert board_tools.TOOLS["espflash"]["for"][board_tools._here()][0].startswith(wants)
