---
name: release
description: Cut a full nurb release, one version across the engine and the desktop app. Bumps every version and workspace pin in a release PR and writes the changelog in a draft PR of its own, then after the release PR merges runs the desktop build, uploads the DMGs and the update feed to GitHub Releases, and merges the changelog. Use when the user says "release", "cut a release", "ship it as X.Y.Z", or "push a release".
---

# Releasing nurb

One release ships everything under one version: the signed DMGs, the in-app update feed, and the site changelog. The engine is not published on its own; the app bundles its wheel, so the `vX.Y.Z` GitHub release carries the DMGs, the updater archives, the Windows installer and the Linux AppImage and .deb, and the rolling `desktop-latest` prerelease carries the `latest.json` installed apps poll. This skill runs the whole ceremony. The one human act left in it is merging the bump PR, and that merge is the user approving the release.

## Step 0: Preflight

All of these must pass before touching anything. If one fails, say which and stop.

```bash
gh auth status
test -f desktop/.env
test -f ~/.tauri/nurb-desktop.key
security find-identity -v -p codesigning | grep -q "Developer ID Application"
command -v shlock
git fetch origin main --tags
```

The updater key check matters most: without `~/.tauri/nurb-desktop.key` shipped apps cannot update, and generating a fresh key would strand every existing install. If it is missing, stop and tell the user; never regenerate it. The `gh` login must be able to write to Shpigford/nurb; the script checks that before it builds.

Start from up-to-date origin/main. The release PR holds only the version bump, on a fresh branch, so work in flight merges before it. The changelog waits in a draft PR of its own, because nurb.app must not announce a version nobody can download yet.

## Step 1: Pick the version

If the user named a version, use it. Otherwise decide and propose one: read what's merged since the last `v*` tag (the `ios-v*` ones are the phone app's), recommend a minor bump for new capabilities and a patch for fixes-and-polish-only, and say why in one line. The PR is the proposal; merging it is the user's yes.

```bash
gh release list --limit 5
gh pr list --state merged --base main --limit 50 --json title,mergedAt
```

Versions are PEP 440 in `engine/pyproject.toml` and SemVer everywhere else: `1.0.0a1` there is `1.0.0-alpha.1` in the app. A prerelease such as `1.0.0b1` is `1.0.0-beta.1` in the app, and its git tag keeps the PEP 440 spelling (`v1.0.0b1`).

## Step 2: The release PR

Three shipped versions and the two exact workspace pins move together; tests enforce the whole set:

```bash
cd engine && uv version X.Y.Z
```

then, using the SemVer spelling:

- `version` in `desktop/src-tauri/tauri.conf.json`
- `version` in `packages/ui/package.json`
- `@nurb/ui` in `desktop/package.json`
- `@nurb/ui` in `packages/workbench/package.json`

Run `npm install --package-lock-only` at the repository root after those edits, so `package-lock.json` records the new package version and both pins. A stale exact pin makes a clean `npm ci` look for the unpublished package on npm instead of linking the workspace.

Then write the changelog on a second branch from main and open it as a draft PR: run /changelog for the pending version, and commit the entry there, not in the release PR. Pre-merge there is no tag yet, so it draws from the PRs merged since the last tag, dated today. Start its commit messages with `[CF-Pages-Skip]`, and leave that out of the merge commit, because the site has to update then. It merges in Step 4.

Check the pictures too. New ones, and any other website change for the release, go in a PR of their own that merges right after the changelog. `site/pictures/app-window*.webp` is the app on the home page (2624 wide, light and dark), `site/shots/` holds the app on `/3d-printing`, and `site/linux-app.jpg` and `site/windows-app.jpg` (2880 wide) are taken on those systems from CI's installers. Ship each at twice the widest size it shows at or more, cropped from a 2x capture and never enlarged. The other files in `site/pictures/`, `.github/readme/` and the link previews `site/og*.png` are drawings of real designs and don't change with a release. Every picture of the app is a capture of the real app, not a drawing. When the release changes how the workspace looks, recapture: a debug bundle (`npm run tauri -- build --debug --bundles app` in `desktop/`) run with `NURB_DESKTOP_DATA=<scratch dir>` and `NURB_TEST_HOOK_PORT=<free port>`, `size:1440x900` and `eval:document.documentElement.dataset.theme='light'` through the hook, parts built by real chat turns, then `screencapture -x -o -l <window id>` with the window in front, so its traffic lights are in color. Never store a theme choice in the debug app: it shares WebKit storage with the installed app.

Prove the agreement before pushing: `cd engine && uv run pytest tests/test_version.py -q`, then run `npm ci --ignore-scripts` at the repository root to prove a clean workspace install. Commit the bump and the lockfiles together with a plain-sentence message, push, and open the PR against main with `--label full-round` and the release summary as the body (what shipped, in user-visible terms). The label runs the complete round, on Windows and the Macs too, and all of it has to be green. Then stop and hand the merge to the user.

## Step 3: After the merge

Check out the merged main, then run the desktop half:

```bash
RELEASE_ROOT="${CONDUCTOR_ROOT_PATH:-$(git rev-parse --show-toplevel)}"
git -C "$RELEASE_ROOT" checkout main
git -C "$RELEASE_ROOT" pull --ff-only origin main
(cd "$RELEASE_ROOT/desktop" && scripts/release.sh)
```

In Conductor, `CONDUCTOR_ROOT_PATH` selects the repository's main checkout; do not try to check out `main` inside the workspace worktree because Git already has that branch checked out there.

A fresh worktree has no `desktop/node_modules`, and the script dies immediately with `tauri: command not found`. Run `npm ci` at the repo root first if it is missing.

It can take more than an hour, most of it waiting in Apple's notarization queue, so give a background run the longest timeout available (two hours). If it is killed anyway, rerun it in the same checkout: a build already finished for this version and commit is reused, and a DMG Apple already accepted is stapled rather than submitted again. The work: signed builds for Apple silicon and Intel, notarization, stapling, chain verification, then the `v<engine version>` git tag pushed to origin, a draft `vX.Y.Z` release with `nurb.dmg`, `nurb-intel.dmg`, both updater archives and their signatures, the release published as Latest, and `latest.json` uploaded to `desktop-latest`. The draft keeps the site's download links on the previous release until every file is up. Re-running resumes an unpublished draft; once the release is published or the version is in the feed, it refuses to upload twice, a version that is published but missing from the feed may have been paused, so it goes back only with `NURB_FINISH_FEED=X.Y.Z`, which you never set without asking the user, and a missing artifact under a live version is a hard stop rather than an in-place repair. A machine-local lock serializes releases on this Mac, and the feed is rechecked after the build before anything uploads. It needs this Mac; the signing cert and updater key live here by design. The Windows installer is the one file not built here: the `windows` workflow builds and Authenticode-signs it on the push of the merge commit, because that version has no tag yet (`gh workflow run windows.yml --ref main` does it by hand), and the script finds that run before the Mac build, waits for it after, downloads `nurb-windows-x64-setup.exe`, signs it with the updater key and adds `windows-x86_64` to the feed. A failed or missing Windows run stops the release before anything uploads; fix it and rerun. The Intel app is tried out on GitHub's Intel Mac, not here, where macOS would translate it and warn whoever uses this Mac: the script puts `nurb-intel.dmg` on the draft release, starts the `intel-app` workflow for it, and a failed check stops the release before anything is published. Linux works the same way: the `linux` workflow builds the AppImage and .deb on Ubuntu 22.04 on the push of the merge commit, and the script downloads both as `nurb-linux-x86_64.AppImage` and `nurb-linux-amd64.deb`, signs the AppImage with the updater key and adds `linux-x86_64` to the feed. The .deb cannot replace itself, so it has no feed entry. A failed or missing Linux run stops the release the same way.

## Step 4: Verify, then report

Six probes. The five downloads must return a redirect, and the feed must say X.Y.Z:

```bash
curl -sI https://github.com/Shpigford/nurb/releases/latest/download/nurb.dmg | head -1
curl -sI https://github.com/Shpigford/nurb/releases/latest/download/nurb-intel.dmg | head -1
curl -sI https://github.com/Shpigford/nurb/releases/latest/download/nurb-windows-x64-setup.exe | head -1
curl -sI https://github.com/Shpigford/nurb/releases/latest/download/nurb-linux-x86_64.AppImage | head -1
curl -sI https://github.com/Shpigford/nurb/releases/latest/download/nurb-linux-amd64.deb | head -1
curl -sL https://github.com/Shpigford/nurb/releases/download/desktop-latest/latest.json | python3 -c "import json,sys; print(json.load(sys.stdin)['version'])"
```

Then check the pin for Windows' signed files. In the release commit's `windows` run, the "Assemble the portable CAD runtime" step says how many files it had to sign. If that is not 0, run `node desktop/scripts/signed-runtime.mjs pin X.Y.Z` and open a small PR with the changed JSON file, so the next release ships the same signed files. `desktop/WINDOWS.md` says why.

Once the script said "Done" and all six probes pass, mark the changelog PR ready and merge it, then merge the website changes for the release. Check that the entry is live on nurb.app/changelog.

Report with the release URL and what is now true: desktop users see the one-click update at next launch, new downloads from the site carry the new version, and the site's changelog names what changed. If any probe disagrees, say which channel is not live yet instead of calling the release done.

## Step 5: The launch video, for a minor release

When the version's minor number went up, run the `launch-video` skill for it once the release is live. It makes the announcement video from the changelog this release just wrote, and hands the user the file to post. A patch release does not get one.
