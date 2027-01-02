---
name: changelog
description: Write nurb.app changelog entries from the releases since the last published one. Filters the release's merged PRs to what a user would actually notice, drafts each in the site's voice, and inserts the release into site/changelog.html. Use when the user says "changelog", "update the changelog", "announce this", or after cutting a release.
---

# nurb changelog

One surface: `site/changelog.html`, the static page behind nurb.app/changelog. One `<article class="release">` per released version, newest first. There is no build step and no data file; the HTML is the data.

Releases are the unit. A nurb release is a version bump merged to main; `desktop/scripts/release.sh` tags it and publishes it as a GitHub release. Final releases use the same spelling everywhere (`v1.0.0`); prerelease git tags use PEP 440 (`v1.0.0a1`) while the app and changelog use SemVer (`v1.0.0-alpha.1`). The changelog entry for a version is written from the commits merged between one git tag and the next, filtered hard.

## Step 1: Find the gap

The newest `id="vX.Y.Z"` in `site/changelog.html` is the high-water mark in SemVer spelling. Map prereleases to PEP 440 before looking for their git tag: `v1.0.0-alpha.1` maps to `v1.0.0a1`, `beta` to `b`, and `rc` loses only the hyphen and dot (`v1.0.0-rc.1` to `v1.0.0rc1`).

```bash
grep -m1 'id="v' site/changelog.html
git fetch --tags && git tag --list 'v*' --sort=-v:refname | head -20   # ios-v* tags are the phone app's
```

Every tagged release newer than the high-water mark needs an entry. If the user describes a feature in free text instead, write that one entry into the version it shipped in (or the pending version if it hasn't shipped yet) and skip the sweep.

When /release invokes this before the bump PR merges, the newest version has no tag or GitHub release yet. Write its entry anyway: source it from the PRs merged since the last release (`gh pr list --state merged --base main --json title,number,mergedAt`) plus whatever the release branch itself ships, date it today, and write the version as plain text, like every entry already on the page. The entry lands as part of the release PR, so commit it there instead of leaving it uncommitted.

For each missing version:

```bash
git for-each-ref --format='%(creatordate:iso-strict)' refs/tags/vPEP440
git log --format='%h %s' vPREVIOUS_PEP440..vPEP440
```

The tag date is the publish date and the commits between tags are the release contents. Read a PR (`gh pr view N`) whenever a commit or PR title alone doesn't tell you what a user would notice.

## Step 2: Filter to what earns a line

Most PRs are not changelog lines. A PR earns one only if **someone using nurb could notice the difference without reading the code.**

Yes: a new capability in the viewer or the modeling vocabulary, a new check, a behavior change they'd feel, a fix for something that visibly broke, a change to how their AI works with them (asks for measurements, names sliders in their words).

No: CI, tests, refactors, repo docs, CLAUDE.md, release plumbing, skill-file mechanics with no visible effect, marketing site tweaks.

The page holds two apps' releases, and every entry's `.meta` starts with which: `<span class="app">Mac</span>` here. What only the phone app does stays out of a Mac release's entry: the `/release-ios` skill writes the phone's own entries, with `id="ios-vX.Y.Z"` and `<span class="app">iPhone and iPad</span>`. Leave those alone, and insert a Mac entry above them when it is newer.

Group by capability, not by PR. Several PRs polishing one feature collapse into one line. A version whose every PR is internal gets no entry at all; say so in the report rather than padding.

## Step 3: Draft the copy

The audience is a hobbyist with a printer, not a programmer. They talk to their AI and judge parts in a browser.

- Never mention Python, module names, function names, build123d, OCCT, or agent-harness jargon. `stand()` is "diagonal printing"; `nurb inspect` is "your AI can inspect a part".
- "Your AI" is the actor for agent-side changes, matching the landing page.
- Sentence case, second person, plain English. Say what changed and what they can now do, then stop. No rationale, no design defense.
- No em-dashes, no exclamation points, no emoji, no marketing fluff.
- Each line gets a tag: `new`, `improved`, or `fixed`. Only `new` also carries the class (`<b class="tag new">`); the other two are `<b class="tag">improved</b>` and `<b class="tag">fixed</b>`.
- Sort the lines of a version by tag: `new`, then `improved`, then `fixed`. Within a tag, what people care about most comes first. The GitHub release's notes list them in the same order.
- A headline capability may lead its line with a bold two-or-three-word name: `<b>Assemblies.</b>`.

## Step 4: Write the page

Insert the new `<article class="release" id="vX.Y.Z">` at the **top** of `<main>`, right after the `.lede` paragraph. Copy the markup shape of the entry below it exactly:

```html
<article class="release" id="v0.9.0">
  <div class="meta"><span class="app">Mac</span><span class="ver">v0.9.0</span><time datetime="2026-07-31">July 31, 2026</time></div>
  <ul>
    <li><b class="tag new">new</b><span><b>Diagonal printing.</b> A part that prints better tilted...</span></li>
    <li><b class="tag">fixed</b><span>...</span></li>
  </ul>
</article>
```

The date is the annotated tag's creator date, not today (a pre-merge entry uses today, which becomes the release date when the PR merges). Never reword or delete an already-published entry; its `id` is a live anchor.

## Step 5: Verify

Look at the page, don't just lint it: serve `site/` (`python3 -m http.server 7878 -d site`), open `http://localhost:7878/changelog.html` with whatever browser tooling is available, and screenshot it. Check the new entry renders like its neighbors, then kill the server. Also, silence is pass on both of these:

```bash
git diff -U0 site/changelog.html | grep '^+.*—'   # em-dashes in what you added
grep -o 'id="v[^"]*"' site/changelog.html | uniq -d  # duplicate versions
```

And confirm by eye that versions still descend down the page.

## Step 6: Report

List each version with its lines and tags, plus one line for what was skipped and why. Leave the change uncommitted unless asked.
