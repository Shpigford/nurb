---
name: release-ios
description: Release the nurb iPhone and iPad app. Bumps its version, sends a build to TestFlight, writes the App Store listing and pictures from ios/AppStore, walks the person through what has no API, and after Apple approves it, makes nurb.app and the README say the app exists. Use when the user says "release the iOS app", "ship to TestFlight", "submit the phone app", "/release-ios", or asks what is left before the App Store.
---

# Releasing the phone app

The phone app versions on its own: `MARKETING_VERSION` in `ios/Configs/Base.xcconfig`, tagged `ios-vX.Y.Z`. It never gets a GitHub release, because a release marked Latest would take over the site's `/releases/latest/download/nurb.dmg`. The Mac app's `/release` is a separate ceremony.

Ask first which way this goes, with AskUserQuestion: **TestFlight only**, or **the App Store**. Never press Submit for Review yourself, and never call anything that would: `ios/bin/appstore` cannot.

## 1. Preflight

```bash
git status --porcelain            # clean
git fetch origin main && git log -1 origin/main
test -f desktop/.env              # the App Store Connect key, the same one release.sh uses
ios/bin/appstore status
```

Xcode has to be signed in to the team's Apple account on this Mac, because the archive is signed through it. The App Store Connect key cannot sign for distribution.

## 2. The version

Read the last tag (`git tag -l 'ios-v*' | sort -V | tail -1`) and what changed in `ios/` since. Propose a version with one line of why. For every version after the first, write `whats_new` in `ios/AppStore/listing.toml` in the site's voice (see the `/changelog` skill): what a person would notice, no internals, no em-dashes. Change `MARKETING_VERSION`, and land both in a PR the person merges.

## 3. TestFlight

From the merged main:

```bash
ios/bin/testflight          # archives, checks the archive, uploads
ios/bin/appstore status     # the build shows up about ten minutes later
```

The script refuses an archive that points at another relay, another bundle id, or has no Satoshi, no demo or no privacy manifest. The internal group "Team" gets every build. Tell the person to install it from TestFlight and pair it with the Mac app they use, which needs a Mac release that has Settings, Phones.

For people outside the team, who join through the public link of the group "Beta":

```bash
ios/bin/appstore beta
```

It writes what testers read from `[testflight]` in `ios/AppStore/listing.toml`, puts the newest build in the group and asks Apple's beta review for it, which is not the App Store review. The first build of a version waits for a person at Apple, often a day. The link lets nobody in until then.

Stop here for TestFlight only, and tag nothing.

## 4. The listing

```bash
ios/bin/appstore push
```

It writes `ios/AppStore/listing.toml` and the pictures in `ios/AppStore/iphone` and `ipad` (the 6.9 inch iPhone and the 13 inch iPad), and attaches the newest build of this version. Change the words in that file, never in App Store Connect, or the next push undoes it. New pictures come from `ios/bin/e2e --pair` with `NURB_TEST_COMPUTER` set for the computer's name; leave the simulator's clock at 9:41 with `xcrun simctl status_bar <sim> override --time 9:41`.

## 5. What has no API

The first time only, and `ios/bin/appstore status` cannot see these, so walk the person through each:

- **App Privacy.** Data collected: Other User Content, not linked to the person, not used for tracking, for App Functionality. That is a part somebody makes a public link for. Nothing else: the relay keeps no messages, keeps no push token, and the app has no analytics. It must match `ios/nurb/PrivacyInfo.xcprivacy` and `site/privacy.html`.
- **Pricing and availability.** Free. Every country but mainland China, which asks new apps that use AI for a filing first.
- **App Review contact.** A name, phone and email the person picks. They stay out of this repository.
- **Demo mode.** Guideline 2.1(a) asks for Apple's approval to review with a demo in place of a working account. The review notes explain it and how to pair a Mac. Offer to write to App Review ahead of the first submission.

Apple turns on two more places by itself under Pricing and Availability: Apple silicon Macs and Vision Pro. Both are off, because the Mac has the real nurb and nobody tried the phone app on a Vision Pro.

Encryption needs nothing: the app declares `ITSAppUsesNonExemptEncryption` NO, because it only uses Apple's CryptoKit.

## 6. Submit

Show `ios/bin/appstore status`, and get an explicit yes. The person presses Add for Review in App Store Connect. Then:

```bash
git tag ios-vX.Y.Z origin/main && git push origin ios-vX.Y.Z
```

## 7. Once it can be downloaded

After Apple's approval and release, one PR makes the site and the README say so:

- `site/ios.html`: put `hidden` on `#before-store` and take it off `#in-store`.
- `site/index.html` and `site/changelog.html`: add "iPhone and iPad" and "Privacy" to the footer, as `site/ios.html` has them.
- `site/changelog.html`: one entry for the phone app, under the Mac release that has Settings, Phones. Until now the `/changelog` skill leaves the phone out.
- `README.md`: a short section that links nurb.app/ios.

Check the store link in `site/ios.html` opens the app's page, then report what is live and what is not.
