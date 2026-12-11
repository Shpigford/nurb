---
name: launch-video
description: Make the announcement video for a nurb release, about a minute of real parts, real screens and music, in the style settled for 1.25. Picks the features from the changelog, writes the release's scene list, builds its parts with the engine, exports its screens from Paper, generates and measures the music, renders, and checks the frames. Use when the user says "launch video", "announcement video", "video for this release", or at the end of /release for a minor version.
---

# The launch video

A release's video is one scene list in `video/releases/<version>/video.tsx`, drawn by the scenes in `video/src/scenes.tsx` and cut to its own music. `video/releases/1.25/` is the reference: copy it, change what it shows, render. Everything below is what was decided while making that one, so it does not have to be decided again.

## What is settled

- **It shows the product, not a drawing of it.** Parts are built by the engine from real part files, pages are the engine's own instruction pages, and screens are exported from Paper. If a feature cannot be shown with one of those, name it in the fast list instead of faking a screen.
- **No voiceover.** Most people watch muted, so the words on screen carry it and the music is there for the people with sound on.
- **No sound effects.** The music is the only audio: no pop on a swap, no whoosh on a cut, no thunk under the opening words. A pop between features was called distracting.
- **The music is laid-back lo-fi**: dusty drums, Rhodes chords, around 95 BPM. The prompt is in `video/bin/music.py`. Serious launch-track energy, funk, toybox pop and chiptune were all turned down, so change the tempo before the instruments.
- **Every scene starts on a bar.** A scene's length is in bars and its timings are in beats (`useB()`), so the same scenes fit whatever tempo the track comes back at.
- **About 50 seconds.** One bar for the opening claim, two bars a feature, a bar for every four names in the list of everything else plus half a bar, two and a half for the end card.
- **Grounds take turns**: white, stage blue, ink, accent orange. Never the same one twice in a row, and the accent only once or twice.
- **The words are for someone with a printer, not a programmer.** A tag (`New · Vents`), a headline of two short lines, one sentence. Say what the person gets. No Python, no file names, no internals, and never that nurb works offline.
- **You cannot hear it.** Check the picture yourself; say plainly that the music is the user's to judge, and report what `music.py` printed about quiet stretches.

## Step 1: Set up

```bash
sh video/bin/setup.sh
```

It installs the packages and copies the fonts and brand marks out of `packages/ui`. Everything under `video/public/` is ignored by git and made again for each release.

## Step 2: Choose what to show

Read the entries in `site/changelog.html` since the last video (the newest folder in `video/releases/`). Pick five to eight features someone would stop scrolling for, and lead with the one that moves. Up to a dozen more go in the list by name, one a beat: faster than that, nobody can read them. The opening claim is whatever is true and striking about the release: how many releases in how many days, or the version and one line.

## Step 3: Write the scene list

Copy `video/releases/1.25/video.tsx` to the new version and edit it. The scenes:

| Scene | Shows |
| --- | --- |
| `Hook` | Two huge lines and a version ticker |
| `Turntable` | One engine-built part beside the copy. Several `models` swap on the beat and their labels become a row of choices; `chips` pop in under the part |
| `Phone` | A phone whose screen and headline change, one bar a step |
| `Gears`, `Assembly` | The gearbox example turning, then pulled apart beside its instruction pages. Reuse them only when gears or assemblies are the news |
| `More` | Everything else, one name a beat |
| `End` | The lockup, one line, where to get it |

A feature that needs something else gets a new scene in `scenes.tsx`, built from `Copy`, `Stage3D`, `Part` and the helpers in `kit.tsx`. Then add the release to `RELEASES` in `video/src/Root.tsx`.

## Step 4: Build what it shows

Parts: list them in `video/releases/<version>/models.py` (name, part file, parameter overrides) and build them. A part that exists only for the video lives in that release's `parts/` folder.

```bash
cd engine && uv run python ../video/bin/models.py <version>
```

It prints each part's size in mm, which is what `zoom` and `position` in a `Turntable` are set from: the frame is `zoom` pixels to the millimeter, and a part reads well at 800 to 1000 pixels across.

Screens: export them from the nurb product design file in Paper with the Paper MCP, iPhone artboards at 3x as PNG. They land in `~/Downloads`; move them into `video/public/screens/`. Use finished screens, never a design review artboard with notes on it.

## Step 5: The music

```bash
cd engine && ELEVENLABS_API_KEY=... uv run python ../video/bin/music.py <version> 58
```

It writes the track and `releases/<version>/music.json` with the tempo it measured, and warns about near-silent stretches. Ask for a few seconds more than the video runs. `--keep` measures the track already there, for when the user brings their own.

## Step 6: Render and look

```bash
cd video && npm run typecheck && bin/render.sh <version>
```

Read `out/nurb-<version>-sheet.jpg`, a frame every three seconds. Look for a part running into the headline or off the frame, a clipped line, and a scene that is blank because a model or screen is missing. Fix and render again until the sheet is clean, then give the user the path to the `.mp4`. Posting it anywhere is theirs to do.
