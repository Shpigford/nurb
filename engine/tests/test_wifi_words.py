"""The Wi-Fi window says only what a board can know, in few words, and never keeps or shows what was typed."""

import json

import pytest

from nurb import electronics, private_line
from nurb import wifi_words as words

T = "Freezer Alarm"
SCREENS = {
    "ask": words.ask(T, ["nurb.app"], "Birkenweg", ["Birkenweg"], messages=True), "stranger": words.ask(T, ["nurb.app", "api.open-meteo.com"], stranger=True, messages=True),
    "asks": words.ask(T, ["api.open-meteo.com"], asks={"PLACE": "Which town is the weather for?", "SERVICE_KEY": "What is your key for it?"}),
    "refused": words.refused(T, "Birkenweg"), "refused_esp": words.refused(T, "Birkenweg", other_reason=True), "missing": words.not_heard(T, "Birkenwek"),
    "fast": words.not_heard(T, "Birkenweg 5G", ["Birkenweg"]), "no_reason": words.no_reason(T), "no_answer": words.no_answer(T),
    "online": words.online(T, messages=True), "again": words.again(T, ["nurb.app"], messages=True), "again_stranger": words.again(T, ["nurb.app"], messages=True, stranger=True), "take_off": words.take_off(T, messages=True), "is_off": words.is_off(T),
    "sent": words.tested(T, "sent", 1), "nobody": words.tested(T, "nobody"), "quiet": words.tested(T, "quiet"), "failed": words.tested(T, "?"),
}


def said(screen):
    line = lambda lines: " ".join("".join(part for part, _ in one) for one in lines)  # noqa: E731
    return f"{screen['title']} {line(screen.get('before', []))} {line(screen.get('after', []))}"


@pytest.mark.parametrize("title, whole, short", [
    ("Freezer Alarm", "freezer alarm", "alarm"), ("self-watering basil planter", "self-watering basil planter", "planter"), ("Lamp for Anna", "lamp for anna", "lamp"),
    ("CO2 light", "CO2 light", "light"), ("desk_buddy", "desk buddy", "buddy"), ("", "thing", "thing"), ("42", "thing", "thing"), ("<b>Alarm</b>", "b alarm b", "b"), ("x" * 90, "thing", "thing"),
])
def test_a_thing_is_called_by_its_own_name(title, whole, short):
    assert words.called(title) == (whole, short)


@pytest.mark.parametrize("name", SCREENS)
def test_every_screen_has_a_way_on_and_can_be_sent(name):
    screen = json.loads(json.dumps(SCREENS[name]))
    acts = [button["act"] for button in screen["buttons"]]
    assert 1 <= len(acts) <= 2 and len(set(acts)) == len(acts) and screen["picture"]["name"] == "Your freezer alarm"
    assert all(button["act"] == "leave" for button in screen["buttons"]) or acts == ["leave", "test"] or "working" in screen
    assert not any(field.get("secret") and "value" in field for field in screen.get("fields", []))
    assert "—" not in said(screen) and "'" not in said(screen) and "safety device" not in said(screen)


def test_only_what_a_board_knows_is_said_as_known():
    assert "seem" in SCREENS["refused"]["title"] and "security" not in said(SCREENS["refused"]) and "security" in said(SCREENS["refused_esp"])
    assert "Is it a 5\u00a0GHz network?" in said(SCREENS["missing"]) and "Is it a 5\u00a0GHz network?" in said(SCREENS["fast"])
    assert "doesn’t say why" in said(SCREENS["no_reason"]) and "router" in said(SCREENS["no_reason"])
    assert [name for name, screen in SCREENS.items() if "is online" in screen["title"]] == ["online"] and "nurb.app" in said(SCREENS["no_answer"])
    # Nobody types it again when it wasn't the password.
    assert "fields" not in SCREENS["no_reason"] and "fields" not in SCREENS["no_answer"]


def test_another_name_is_offered_only_when_it_was_heard():
    assert "Use “Birkenweg”" in [button["label"] for button in SCREENS["fast"]["buttons"]]
    for network, heard in (("Birkenweg 5G", []), ("Birkenweg", ["Birkenweg 5G"]), ("Birkenweg 5G", ["Other"]), ("5G", [""])):
        assert words.sibling(network, heard) is None
    assert words.sibling("Home_5GHz", ["Home"]) == "Home" and words.sibling("Home-5G", ["Home", "Home-5G"]) == "Home"


def test_what_is_promised_is_only_for_ones_own_program():
    assert "only goes online to message you" in said(SCREENS["ask"]) and "stays on the alarm" in said(SCREENS["ask"])
    theirs = said(SCREENS["stranger"])
    assert "Somebody else wrote its program." in theirs and "to nurb.app and api.open-meteo.com" in theirs and "only goes" not in theirs and "stays on" not in theirs
    for screen in ("ask", "stranger"):
        assert len(SCREENS[screen]["after"]) == 3 and "other programs on this computer could read the password" in said(SCREENS[screen])


def test_the_board_is_shown_as_it_looks():
    board = words.pictured(electronics.known("pico").record)
    assert board.startswith("data:image/png;base64,") and words.pictured({"name": "Some board"}) is None
    assert words.online(T, board=board)["picture"]["board"] == board and len(board) < private_line.LONGEST * 4


def test_a_test_message_is_on_its_way_and_never_said_to_have_arrived():
    assert "your phone" in said(SCREENS["sent"]) and "2 phones" in said(words.tested(T, "sent", 2)) and "arrived" not in said(SCREENS["sent"])
    assert [SCREENS[n]["buttons"][-1]["label"] for n in ("sent", "nobody", "quiet", "failed")] == ["Close", "Try again", "Try again", "Try again"]


def test_a_word_that_opens_something_is_hidden_as_it_is_typed():
    place, key = SCREENS["asks"]["fields"][2:]
    assert "secret" not in place and key["secret"] is True and "The password stays on the alarm" in said(SCREENS["asks"]) and "It can send your answers there" in said(SCREENS["asks"]) and "answer" not in said(SCREENS["ask"])
