# video

The announcement video for a release. Each one is a scene list in `releases/<version>/video.tsx`, drawn by the scenes in `src/scenes.tsx` with [Remotion](https://www.remotion.dev) and cut to that release's music. The parts in it are built by the engine and the screens come from the Paper designs.

The `/launch-video` skill makes one end to end, and `.claude/skills/launch-video/SKILL.md` is the full guide. By hand:

```
sh bin/setup.sh                                                    packages, fonts and brand marks
cd ../engine && uv run python ../video/bin/models.py 1.25         the release's parts, as GLB, and its instruction pages
cd ../engine && uv run python ../video/bin/music.py 1.25 --keep   measure the tempo of public/music/1.25.mp3
bin/render.sh 1.25                                                 out/nurb-1-25.mp4 and a sheet of its frames
npm run studio                                                     scrub through it in a browser
```

Everything in `public/` except the three sound effects is ignored by git: it is fetched, built or generated again for each release. Satoshi in particular must never be committed, and `bin/setup.sh` fetches it the same way the app's build does. This folder has its own lockfile and stays out of the root npm workspace, like `relay/`.
