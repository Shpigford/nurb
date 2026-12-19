---
name: feature-clip
description: Make a short social video of one nurb feature in real use, under 30 seconds, from a recording of the real desktop app. Builds the debug app, records a scripted take of its window with demo parts only, and cuts it into a captioned 4:5 clip with music. Use when the user says "feature clip", "feature video", "short video of this feature", "social video", or wants to show one new feature in action. For the minute-long video of a whole release, use launch-video.
---

# A feature clip

One clip is one folder in `video/clips/<feature>/`: a demo project, the steps that drive the app, and the cuts. `video/clips/fill-the-plate/` is the reference. Copy it and change what it shows.

## What is settled

- **The footage is the real app.** `video/bin/capture.py` runs the debug bundle and records its window. Nothing in the app is redrawn. The one addition is the pointer, drawn into the page during the take, because the real one belongs to whoever is using the Mac. Every click and drag it makes is real.
- **1080 x 1350.** 4:5 fills the most of a phone screen that X, LinkedIn and Instagram all show in the feed without cropping, and it leaves room for the words above the app.
- **The captions carry it.** Most people watch muted, so the clip has to make sense with no sound.
- **The same music as the release videos**: the lo-fi sound in `video/bin/music.py`, made by ElevenLabs, and no sound effects. The `launch-video` skill says what was turned down.
- **The music changes where the picture does.** Every shot lasts whole bars, and the moments that matter (here 44, 65 and 73) start a new section of the track. The last chord rings out under the end card.
- **Show the result first.** The first words are on screen from the first frame, over the best-looking two seconds of the feature. Then one part, the button, what it does, and a second thing it does.
- **A sped-up wait says so** on the picture, with the real time it took. Numbers in a caption come from the app itself: `count` reads the control's value at that moment of the take.
- **Two short lines per shot.** The words are for someone with a printer, not a programmer. State what the person sees. Take the feature's name from `site/changelog.html`.
- **Demo parts only**, in a project inside the clip's folder. Pick a part people recognize that makes the feature look good, and check it builds with no findings.

## Make one

```bash
sh video/bin/setup.sh
cd video
python3 bin/capture.py <feature>   # builds the app the first time, then the take, and marks.json with the time of each step
(cd ../engine && ELEVENLABS_API_KEY=... uv run python ../video/bin/music.py <feature>)   # the track, and music.json with its tempo
npm run studio                     # scrub through the cuts
bin/render.sh <feature>            # out/<feature>.mp4 and a sheet of its frames
```

`capture.py` in the clip's folder has one function, `run(app)`. `app.click` and `app.drag` take the name a control has on screen, `app.wait` waits for something to be true on the page, `app.watch` logs a control's value as it changes, and `app.mark` names a moment for the cuts. Leave the app's window uncovered during the take, because macOS stops painting a covered window. The capture brings it forward again when that happens and prints when it was covered, so look at those seconds or take it again.

`sections.json` lists the parts of the track: how many bars each one runs, and what happens in it. A bar is 2.5 seconds at 96 BPM. Start a section on the bar where its moment starts, keep each at two bars or more (the shortest ElevenLabs takes is 3 seconds), and let the last one run half a bar or so past the video. ElevenLabs keeps the tempo and the ending, but it brings instruments in on bars of its own. So `music.py` also takes the bass out for the bar before each section, and it drops back in on the first beat. Each run spends credits, so write the sections first and make two or three at most. Pick the one with a steady beat through the middle and a last chord on the end card. Keep a copy of each, because the next one replaces it; `--keep` measures the one that is there. A clip with `"file": null` in `music.json` renders silent, at the tempo given there.

`clip.tsx` lists the shots, and gets the length of a bar as the track was measured. `time` maps the shot's seconds to the take's, so a wait can be squeezed or a moment held. `view` is where to look, in the window's own points: a view 560 points wide is about as tight as a 2x recording goes before it softens. Add the clip to `CLIPS` in `video/src/Root.tsx`.

## Check it

Read `out/<feature>-sheet.jpg` and then a full-size frame from every shot. Look for a clipped caption, an empty stage, a count that disagrees with the app's own number, the recording badge macOS puts at the window's top left, and anything that is not the demo. `ffprobe` the length, which stays under 30 seconds, and check there is an audio stream as long as the picture. `ffmpeg -i <video> -vn -af ebur128=peak=true -f null -` gives the loudness: the release videos sit between -13 and -15 LUFS. You cannot hear it, so say that the music is the user's to judge. Give the user the path to the `.mp4`. Posting it is theirs to do. Takes and renders are ignored by git and stay that way.
