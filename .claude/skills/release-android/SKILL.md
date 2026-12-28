---
name: release-android
description: Release the nurb Android app on Google Play. One question, then it bumps the version, writes the release notes, merges the PR, builds the signed bundle, tries it on an emulator and sends it to the testers or to everybody. Use when the user says "release the Android app", "send it to the testers", "ship to Google Play", "/release-android", or asks what is left before Google Play.
---

# Releasing the Android app

The Android app versions on its own: `versionName` and `versionCode` in `android/app/build.gradle.kts`, tagged `android-vX.Y.Z`. It never gets a GitHub release, because a release marked Latest would take over the site's `/releases/latest/download/nurb.dmg`. `/release` and `/release-ios` are separate ceremonies.

The person answers one question. Everything else is yours, except what is under "What only a person can do".

## 1. Look, then ask once

```bash
git status --porcelain            # clean, or only this release's own work
git fetch origin main --tags
android/bin/play status           # what testers and everybody have, and whether the store page matches the repo
git tag -l 'android-v*' | sort -V | tail -1
git log --oneline <that tag>..origin/main -- android/ ios/nurb/Demo.bundle packages/ui/fonts
```

No `android-v` tag yet means 0.1.4 (5) was the last one, at `31becc86`. If nothing changed, say so and stop.

Pick the version: minor for something a person can newly do, patch for fixes. `versionCode` always goes up by one, because Google refuses one it has seen, also after a refused review. Draft `android/Play/whats_new.txt` in the site's voice (see `/changelog`), at most 500 characters. If something needs a newer nurb on the computer, say which.

Ask with AskUserQuestion, one question, with the version and the notes in it:

- **Testers first (Recommended)**: closed testing now, everybody later with one more yes
- **Everybody**: closed testing, and the same build on production once Google passed it. Offer this only when `status` shows that production had a version before
- **Not now**

The answer is the yes for the upload it names and for nothing beyond it. Going to everybody is always its own yes.

## 2. The release PR

- `versionCode` and `versionName`, and `android/Play/whats_new.txt`.
- `android/Play/listing.toml` and the pictures, only where the release makes them wrong.
- For a version everybody gets: an entry at the top of `site/changelog.html`, `<article class="release" id="android-vX.Y.Z">`, whose `.meta` starts with `<span class="app">Android</span>`. Copy the shape of the last `ios-v` entry and its voice.
- The status line of Phase 3 in `docs/android-app/PROGRESS.md`.

Wait for its checks, squash-merge, and move to the merged main. A red check is a stop.

## 3. Check it on an emulator

Set `ANDROID_SERIAL` to the emulator first, for every command here. Without it Gradle and adb can reach a phone that is plugged in, and that phone is the person's own.

```bash
cd android
./gradlew testDebugUnitTest lintDebug
./gradlew connectedDebugAndroidTest -Pfresh
bin/release                                    # needs the upload key and its Keychain password
adb install app/build/outputs/apk/release/app-release.apk
```

Install the version testers have first and then this one over it, so an update is what you try. Pair it with a debug build of the desktop app on a scratch library, as "Testing it without a phone" in `PROGRESS.md` says. Open the largest part you have, send a message with the connection off and turn it on again. Only the shrunk release build shows what R8 broke.

## 4. Send it

```bash
android/bin/play upload           # Google checks everything, and nothing is sent
android/bin/play upload --send    # with new pictures or words: upload pictures texts --send, in one go
git tag android-vX.Y.Z origin/main && git push origin android-vX.Y.Z
```

It refuses a `-Pfresh` build, a bundle that isn't the version in the repo and notes that are too long. While another release is in review it stops, because sending would call that one back. Wait for that review, or ask.

For the store page alone, with the person's yes: `android/bin/play pictures texts`, then `--send`. Change the words in `listing.toml`, never in Play Console, or the next push undoes it. Pictures come from `ios/bin/panels <folder>`, which says how.

For everybody, with a yes of its own, and only when `status` says the testers' version is published: `android/bin/play promote`, then `--send`. The service account may not have the right to production, because it was left out on purpose. Then Google says no, and the person does it: Closed testing, Promote release, Production.

## 5. Report

The version and code, the tag, what `status` says now, and whether Google is still reviewing (days, usually, and nothing tells us when it is through except `status`). Name anything that did not happen.

## What only a person can do

The API has none of these:

- **The application for production**, once per app, and what Google answers.
- **App content**: data safety, content rating, target audience, app access. Data safety changes when the app sends something new off the phone that isn't encrypted for the person's own computer. It has to match `site/privacy.html`.
- **The testers' list** and the countries.
- **The key.** `~/.google-play/nurb.json` lets the tool in, and `~/.android/nurb-upload.jks` signs. Never print, copy or commit either.
