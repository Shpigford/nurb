# Rotate a design on study.nurb.app

The voting page shows both WebPs as soon as they decode. It starts loading the current pair's geometry after 900 ms, or immediately for a design someone drags. With data saver enabled it waits for a drag. Each side creates a WebGL canvas on first use and draws only when the angle changes. Reset view restores the original images. Switching views replaces both scenes, including props and moving parts.

## Try it locally

From the repo root with the usual npm and engine dependencies installed, run these commands with Node 26.

```sh
node --test study/*.test.mjs
NURB_HOME="$PWD/.context/tmp/study-home" engine/.venv/bin/python study/preview.py
```

Open [the local preview](http://127.0.0.1:8847/). It builds two sample napkin rings, swaps sides on the second matchup and discards votes. Results and history require the study Worker.

1. Drag a design sideways and vertically. Drag back to the starting point. The design should turn without adding a vote.
2. Rotate the other design, reset both and switch to the other view.
3. Tap a rotated design. The count should advance once and the new matchup should start at its original angle.
4. Block requests to `/rotation/*` and reload. The original images, alternate views, clicks and arrow keys should still work.

## Build the study assets

The study runs on a separate Worker. The Worker supplies the voting API, shared site styles and branding, previews and community results. Its answer key, run archives and votes stay outside this repository. Merging the website code does not deploy the Worker.

For each preview the offline renderer calls `write_view(path, mesh, view, span, pad)` from `study/export.py` with the same assembled scene, camera direction, shared projected span and padding used to render the WebP. The first channel of the per-face paint is 242 for printed parts. The remaining faces are blue reference objects. Use the WebP basename with a `.raw` extension in a private scratch directory.

```sh
node study/build.mjs "$RAW_DIRECTORY" "$WORKER_PUBLIC_DIRECTORY"
```

The build matches the anonymous IDs in `models/*.webp`, simplifies each color separately and writes gzip-compressed geometry to `rotation/*.bin`. The client decodes these bytes itself. Serve them as binary assets without a gzip content-encoding header. The build copies the voting client into the same public directory. Deploy the staged directory with the existing study Worker.
