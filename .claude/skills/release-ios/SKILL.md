---
name: release-ios
description: Release the nurb iPhone and iPad app. One question, then it bumps the version, writes the release notes, merges the PR, sends a build to TestFlight, makes the version in App Store Connect, pushes the listing and submits it to App Review. Use when the user says "release the iOS app", "ship to TestFlight", "submit the phone app", "/release-ios", or asks what is left before the App Store.
---

# Releasing the phone app

The phone app versions on its own: `MARKETING_VERSION` in `ios/Configs/Base.xcconfig`, tagged `ios-vX.Y.Z`. It never gets a GitHub release, because a release marked Latest would take over the site's `/releases/latest/download/nurb.dmg`. The Mac app's `/release` is a separate ceremony.

Nothing goes to Apple without the word `--send`. Without it, `ios/bin/testflight` and every command of `ios/bin/appstore` only say what they would do, so look that way first when in doubt.

The person answers one question. Everything else is yours: the PR, its merge, the build, App Store Connect and the submission. Do not hand a step back unless it is in "What only a person can do" below, and do not stop to confirm between steps.

## 1. Look, then ask once

Do all the reading first, so the one question carries everything the person has to judge.

```bash
git status --porcelain            # clean, or only this release's own work
git fetch origin main --tags
test -f desktop/.env              # the App Store Connect key, the same one release.sh uses
ios/bin/appstore status           # "not in App Store Connect yet" is fine: submit makes the version
git tag -l 'ios-v*' | sort -V | tail -1
git log --oneline <that tag>..origin/main -- ios/
```

Pick the version: minor for something a person can newly do, patch for fixes. Draft `whats_new` in the site's voice (see the `/changelog` skill): what a person would notice, no internals, no em-dashes. If a feature needs a newer nurb on the Mac, say which.

Then ask with AskUserQuestion, one question, with the version and the drafted notes in it:

- **App Store, on sale when approved (Recommended)**: `--auto`
- **App Store, hold for me to release**: `--hold`
- **TestFlight only**

"Other" is how the person names a different version or changes the notes. The answer is the yes for all of it: merging the release PR, uploading the build, and sending it to App Review. Ask nothing else.

If nothing in `ios/` changed since the last tag, say so and stop without asking.

## 2. The release PR

One PR, riding the current branch when it has work in flight:

- `MARKETING_VERSION` in `ios/Configs/Base.xcconfig`.
- `whats_new` in `ios/AppStore/listing.toml`, plus the description, the review notes and the `[testflight]` words wherever the release makes them wrong. A new use of the camera or another permission always goes in the review notes.
- For an App Store release, the phone app's own entry in `site/changelog.html`: an `<article class="release" id="ios-vX.Y.Z">` at the top of `<main>`, whose `.meta` starts with `<span class="app">iPhone and iPad</span>`, dated today. Its lines follow the `/changelog` skill's voice and tags, and say the same things as `whats_new`. Copy the shape of the last `ios-v` entry. Skip it for TestFlight only. Look at the page before pushing, as the `/changelog` skill's Step 5 says.
- `docs/ios-app/PROGRESS.md`: the status line at the top.

Open the PR with `--label full-round`, because only that runs the Mac checks, wait for its checks (`gh pr checks <n> --watch`), squash-merge it, and move to the merged main. A red check is a stop: say which one.

## 3. The build

```bash
ios/bin/testflight --send
```

It archives, checks the archive, uploads, and prints the build number. It takes its turn in this computer's queue by itself, so don't put it in the queue as a whole. It refuses an archive that points at another relay, another bundle id, or has no Satoshi, no demo or no privacy manifest. Xcode has to be signed in to the team's Apple account on this Mac, because the App Store Connect key cannot sign for distribution. If it fails, report the error and stop: do not retry an upload blind.

One failure has a known fix. "Provisioning profile ... doesn't match the entitlements file's value for the com.apple.security.application-groups entitlement" means an App ID has the App Groups capability with no group in it: `-allowProvisioningUpdates` switches the capability on but never registers or assigns a group, and the App Store Connect API cannot either. In a browser signed in to developer.apple.com, register the group under Identifiers, App Groups (the identifier field already starts with `group.`), then open each App ID that carries it (`app.nurb.ios` and `app.nurb.ios.share` today, and `app.nurb.ios.notify` once `NURB_THINGS` is on), click Configure next to App Groups, tick it and save. Then run `ios/bin/testflight --send` again. This comes up only when a release adds an app group or a new extension.

## 4. TestFlight

The internal group "Team" gets every build with no step from you. For the people who join through the public link of the group "Beta":

```bash
ios/bin/appstore beta --build <N> --send
```

Run it once the build has processed (about ten minutes; the command says when no build is ready). It writes what testers read from `[testflight]` in the listing and asks Apple's beta review, which is not the App Store review.

For TestFlight only, stop here, tag nothing, and report.

## 5. The App Store

```bash
ios/bin/appstore submit --auto --build <N> --send     # or --hold
git tag ios-vX.Y.Z origin/main && git push origin ios-vX.Y.Z
```

`submit` waits for Apple to process the build (up to 45 minutes, so run it in the background with a long timeout), makes the version if App Store Connect has none, writes `ios/AppStore/listing.toml` and the pictures in `ios/AppStore/iphone` and `ipad`, carries the App Review contact over from the last version, attaches the build, sets when it goes on sale, and sends it to App Review. It sends nothing if anything it can see is missing, and says what. After a rejection, the same command resubmits the open submission with the new build.

Change the words in the listing file, never in App Store Connect, or the next push undoes it. New pictures come from `ios/bin/e2e --pair` with `NURB_TEST_COMPUTER` set for the computer's name; leave the simulator's clock at 9:41 with `xcrun simctl status_bar <sim> override --time 9:41`. Put the captures in one folder as `iphone/<name>.png` and `ipad/<name>.png` and run `ios/bin/panels <folder>`, which adds the headlines and writes both picture folders at the sizes Apple takes. Capture an iPhone 17 Pro Max and an iPad Pro 13-inch in landscape. The parts in a picture are ones GPT-6.3 Astra designed at Medium. Retake them only when the release changes what the existing ones show.

## 6. Report

The version and build, the tag, whether it is with App Review and when it goes on sale, and the App Store Connect link `submit` printed. Name anything that did not happen.

## What only a person can do

These have no API. They were all answered for 1.0.0 and carry over, so they come up only if Apple asks again or the app starts collecting something new:

- **App Privacy.** Data collected: Other User Content, not linked to the person, not used for tracking, for App Functionality. That is a part somebody makes a public link for. **Messages from things** add a second type in the first version that has them, which is when `NURB_THINGS = THINGS` is in `ios/Configs/Base.xcconfig`: Identifiers, Device ID, linked to the person, not used for tracking, for App Functionality. That is the address Apple gives the phone for alerts, which the relay keeps for each thing the person said yes to. It is answered under App Privacy, Edit, and goes live with Publish, without a new version, so publish it before that version is submitted, and put it in `PrivacyInfo.xcprivacy` and `site/privacy.html` too. That version also needs `app.nurb.ios.notify` with its App Group (step 3). While the switch is empty, none of this is in the app and none of it applies. Nothing else: the relay keeps no messages, and the app has no analytics. It must match `ios/nurb/PrivacyInfo.xcprivacy` and `site/privacy.html`.
- **Pricing and availability.** Free. Every country but mainland China, which asks new apps that use AI for a filing first. Apple silicon Macs and Vision Pro are off.
- **App Review contact.** A person's name, phone and email, which stay out of this repository. `submit` copies them from the last version.
- **With `--hold`**, pressing Release in App Store Connect after approval.

Encryption needs nothing: the app declares `ITSAppUsesNonExemptEncryption` NO, because it only uses Apple's CryptoKit.
