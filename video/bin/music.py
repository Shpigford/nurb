"""Generate the music for a release's video or a feature's clip with ElevenLabs, then measure its tempo.

    cd engine && ELEVENLABS_API_KEY=... uv run python ../video/bin/music.py 1.25 [seconds] [--keep]
    cd engine && ELEVENLABS_API_KEY=... uv run python ../video/bin/music.py fill-the-plate [--keep]

Writes video/public/music/<name>.mp3 and music.json in the folder of the release or clip. A
clip's sections.json says how many bars each part of its track runs, so that the music changes
where the picture does. The model keeps the tempo but brings things in on bars of its own, so the
bass is also taken out for the bar before each part, and comes back on the first beat of it. The
track as it was generated stays beside the one the clip plays. The
video is cut to the measured tempo, not the one asked for: the model treats the BPM
in a prompt as a suggestion, though it stays within a few beats of it. --keep measures the track already there instead of
making a new one. Run it under the engine's Python, which has numpy.
"""

import json
import os
import pathlib
import subprocess
import sys
import urllib.request
import wave

import numpy as np

# The sound that was picked for 1.25 after five others were turned down: laid back, not
# a tech ad. Change the tempo before the instruments.
ASKED = 96  # BPM
PROMPT = (
    f"Upbeat lo-fi hip hop beat at {ASKED} BPM, 4/4, starts instantly on beat one with no intro. "
    "Dusty boom-bap drums with a punchy soft kick and a crisp rimshot snare on 2 and 4, lightly swung hi-hats, "
    "warm Rhodes electric piano chords, mellow round bass, light vinyl crackle and tape wobble. "
    "Relaxed and cozy but with forward bounce and a steady head-nod, a little sunny. "
    "Keeps the same groove the whole way with small variations every 4 bars, a short drum fill before each new section, "
    "no breakdowns, no long pauses. Soft ending in the last 3 seconds. Instrumental, no vocals."
)

video = pathlib.Path(__file__).resolve().parent.parent
name = sys.argv[1]
home = video / ("releases" if name[0].isdigit() else "clips") / name
seconds = next((int(a) for a in sys.argv[2:] if a.isdigit()), 58)
track = video / "public" / "music" / f"{name}.mp3"
track.parent.mkdir(parents=True, exist_ok=True)

if "--keep" not in sys.argv:
    key = os.environ.get("ELEVENLABS_API_KEY") or sys.exit("music: set ELEVENLABS_API_KEY")
    body = {"prompt": PROMPT, "music_length_ms": seconds * 1000, "force_instrumental": True}
    if (home / "sections.json").exists():
        body = {"composition_plan": {
            "positive_global_styles": [*PROMPT.split(". ")[:3], "instrumental"],  # tempo, instruments, mood
            "negative_global_styles": ["vocals", "sound effects", "long pauses", "change of tempo"],
            "sections": [
                {"section_name": part["name"], "duration_ms": round(part["bars"] * 4 * 60000 / ASKED), "positive_local_styles": part["styles"], "negative_local_styles": [], "lines": []}
                for part in json.loads((home / "sections.json").read_text())
            ],
        }}
    request = urllib.request.Request(
        "https://api.elevenlabs.io/v1/music?output_format=mp3_44100_192",
        data=json.dumps(body).encode(),
        headers={"xi-api-key": key, "Content-Type": "application/json"},
    )
    track.write_bytes(urllib.request.urlopen(request, timeout=600).read())

raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(track), "-ac", "1", "-ar", "22050", "-f", "f32le", "-"])
samples = np.frombuffer(raw, dtype=np.float32)
hop = 110
rate = 22050 / hop
loud = np.array([np.sqrt(np.mean(samples[i : i + hop] ** 2)) for i in range(0, len(samples) - hop, hop)])
onsets = np.maximum(0, np.diff(loud))


def fit(bpm):
    """How much of the track's attack lands on a grid at this tempo, and where the grid starts."""
    period = 60 / bpm * rate
    best = (0.0, 0.0)
    for phase in np.arange(0, period, 1):
        at = (phase + np.arange(int((len(onsets) - phase) / period) - 1) * period).astype(int)
        hit = onsets[at].sum() + onsets[np.minimum(at + 1, len(onsets) - 1)].sum() + onsets[np.maximum(at - 1, 0)].sum()
        if hit > best[0]:
            best = (hit, phase / rate)
    return best


# Only near what was asked for: a swung beat fits a grid at 5/4 of its tempo better than its own.
score, bpm, offset = max((*fit(b)[:1], b, fit(b)[1]) for b in np.arange(ASKED * 0.88, ASKED * 1.12, 0.05))
result = {"file": track.name, "bpm": round(float(bpm), 2), "offset": round(float(offset), 3)}
if (home / "sections.json").exists():
    rate_out = 44100
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(track), "-ac", "2", "-ar", str(rate_out), "-f", "f32le", "-"])
    sound = np.frombuffer(raw, dtype=np.float32).reshape(-1, 2)
    spectrum = np.fft.rfft(sound, axis=0)
    pitch = np.fft.rfftfreq(len(sound), 1 / rate_out)[:, None]
    bass = np.fft.irfft(spectrum / (1 + (pitch / 250) ** 4), len(sound), axis=0)
    at = np.arange(len(sound)) / rate_out
    out = np.zeros(len(sound))
    for start in np.cumsum([part["bars"] for part in json.loads((home / "sections.json").read_text())])[:-1]:
        back = offset + start * 240 / bpm
        # Out over a beat, back within 10 ms, finished just ahead of the beat so its attack is whole.
        out = np.maximum(out, np.interp(at, [back - 240 / bpm, back - 180 / bpm, back - 0.02, back - 0.01], [0, 1, 1, 0]))
    result["file"] = f"{name}-cut.wav"
    with wave.open(str(track.with_name(result["file"])), "wb") as cut:
        cut.setnchannels(2)
        cut.setsampwidth(2)
        cut.setframerate(rate_out)
        cut.writeframes((np.clip(sound - bass * out[:, None], -1, 1) * 32767).astype("<i2").tobytes())
(home / "music.json").write_text(json.dumps(result) + "\n")
quiet = [f"{2 * i}s" for i in range(len(loud) // int(2 * rate) - 3) if loud[int(2 * i * rate) : int((2 * i + 2) * rate)].mean() < 0.25 * loud.mean()]
print(f"music: {result}, {len(samples) / 22050:.0f}s long")
if quiet:
    print(f"music: near silent around {', '.join(quiet)}; listen there, or generate again")
