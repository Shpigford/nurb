# nurb Android app: progress

The Android companion does what the iPhone app does: pair with nurb on a computer, see the parts, turn one around, and talk to the AI that makes it. The CAD and the AI run on the computer; the phone speaks the relay protocol in `relay/PROTOCOL.md`, the same one `ios/` speaks. It starts from PR #505, which built the protocol, the Noise pairing, the outbox and a GL viewer in Kotlin.

## Building and running it

The toolchain is JDK 17 and the Android SDK (platform 36). With a phone plugged in and USB debugging on:

```
cd android
./gradlew installDebug                     the app, on the phone
./gradlew testDebugUnitTest                the unit tests
./gradlew connectedDebugAndroidTest -Pfresh  the on-device smoke test
```

`bin/release` builds the signed bundle for Google Play (see Phase 3).

`-Pfresh` builds a second copy with its own app id (`app.nurb.android.fresh`) and empty storage, beside the paired one. Use it to see the welcome and pairing screens without forgetting a computer, and for the smoke test, which starts from the welcome screen.

### Phase 1: Native screens that feel like they belong
**Status:** Completed
**Verified:** Yes, on a Galaxy A54 (Android 17) paired with a real Mac over the production relay, in light and dark. Every screen was driven by hand and captured; the smoke test passes on the phone

#### Tasks completed
- Pairing by QR code with Google's code scanner, which runs in Play services and needs no camera permission. A pasted link still works.
- Agent replies render their Markdown (`model/Prose.kt`, a port of the iPhone's reader), and a speaker sent as JSON null no longer reads "null".
- The View-based screens are replaced with Jetpack Compose and Material 3 (`ui/`): welcome, the pairing sheet, the library as a two-column grid with projects as stacked tiles, the computer sheet, and the part screen with the model on top and the conversation in a sheet that drags between three heights.
- The theme carries the nurb tokens in light and dark, Instrument Sans for type, sizes in tabular figures, and the computer's dark picture of each part in dark mode.
- Edge-to-edge with predictive back. The part screen shrinks above the keyboard so the composer and the newest message stay in view.
- Save 3MF shows a spinner in place of the menu button until the share sheet opens, since a large part's file takes half a minute.

#### Evidence
- 40 unit tests pass. `CompanionSmokeTest` passes on the A54: the demo hook renders real geometry (by `PixelCopy` of the GL surface), survives recreation, and the menu, back and a second part work.
- By hand against a real Mac: the library with its real pictures, a part with its conversation, the menu with "Open in Bambu Studio", Save 3MF to the share sheet with `mini_pc_rack.3mf`, the computer sheet, typing with the keyboard up. On the fresh copy: welcome, the scanner, cancel to the pairing sheet, a bad link's error, the demo library and a demo conversation.

#### Decisions
- Compose and Material 3 rather than hand-built Views. The look is nurb's, not the wallpaper's: dynamic color is off, because parts are judged by their real colors.
- The conversation is a sheet over the model, like the iPhone, and not a second screen. The model stays in view while the agent talks about it.
- `NurbModel` stays plain Kotlin. The screens read one counter (`Ui.tick`) that every model change bumps, rather than a rewrite into snapshot state.
- Every composable that reads the model calls `observe()`, which reads the counter as snapshot state. Compose skips a composable whose inputs are the same objects, and the model is always the same object, so without it a status dot, a waiting message or a part's checks never redraw.
- One adversarial review found five bugs, all fixed: those stale redraws, a Save 3MF spinner that never cleared when the export failed, a number keypad that could not type a fraction like 5/16, the share sheet opened from an activity a rotation had destroyed, and an open project lost on rotation. Landscape now keeps clear of the navigation buttons.
- Sending a message was not tried against the real Mac, because it would change a real part. The send path is the same `NurbModel.send` the View UI used.

#### Blockers

### Phase 2: What the iPhone app has that this one does not
**Status:** Not started

- Push notifications when a part is ready.
- Scanning an object and measuring with the camera.
- Editing and deleting a waiting message.
- A tablet layout with the conversation beside the model.

### Phase 3: Release
**Status:** In progress. Version 0.1.4 (5) went to the closed testing track on 2026-12-23, with its notes and pictures, and is in Google's review. Testers have 0.1.3 (4) until it passes

#### Tasks completed
- `android/bin/release` builds the signed bundle for Play and an APK from the same build. The upload key is `~/.android/nurb-upload.jks` on the release machine, never in the repo, and its password is the Keychain item `nurb-android-upload`. Play App Signing holds the key that signs what people install.
- `site/.well-known/assetlinks.json` lets Android open nurb.app/pair links in the app without asking. It lists Play's app signing key, which signs every copy installed from Play, and the upload key, which signs builds installed over USB.
- The privacy page covers Android: the phone's model as its name, the open-source libraries, and Google's code scanner, which reads on the phone and sends Google usage numbers.

#### Evidence
- A release build, shrunk by R8, installed on the A54 as a second copy (`bin/release -Pfresh`, never uploaded): welcome, the demo, the 3D view of two parts, Markdown, the scanner and the pairing sheet work, with no crash in the log. Pairing with a real computer was not tried in a release build.

- The Play Developer API works with a service account, so builds, tracks and the listing are managed from here (`~/.google-play/nurb.json`, outside the repo). The first bundle went up through the API too.
- A release build paired with a real Mac, loaded the library and drew a part.

#### Left
- A feature graphic (1024 x 500).
- A `/release-android` skill, like `/release-ios`, once there is a Play account to upload to.

#### Releasing a version
0.1.4 (5) needs nurb 1.43 on the computer for most of what is new. It signs replies nurb instead of the model, as the computer does (`SPEAKER` in `PartScreen.kt`); the model keeps its name in the question before the first send and in its own errors. Tapping the line under a part's model also shows its hardware, or what to cut, order and buy. Its release notes are `android/Play/whats_new.txt` and its pictures are in `android/Play`. The next version starts by raising `versionCode` by one and `versionName` there, because Play refuses a code it has seen.

1. On the merged main, with nothing uncommitted: `cd android && ./gradlew testDebugUnitTest lintDebug`, then `ANDROID_SERIAL=<device> ./gradlew connectedDebugAndroidTest -Pfresh`.
2. To try the release build on a phone first: `bin/release -Pfresh`, then `adb install -r app/build/outputs/apk/release/app-release.apk`. It installs beside the copy from Play.
3. `bin/release`, always after any `-Pfresh` build, which writes to the same file. It needs the upload key and its Keychain password, and writes `app/build/outputs/bundle/release/app-release.aab`.
4. Check that the bundle is the real one: `unzip -p app/build/outputs/bundle/release/app-release.aab base/manifest/AndroidManifest.xml | strings | grep app.nurb.android` must not say `app.nurb.android.fresh`.
5. In Play Console, open nurb, then Test and release, Testing, Closed testing, Manage track on the current track, Create new release. Upload the bundle. It has to read 5 (0.1.4).
6. Paste `android/Play/whats_new.txt` between the `<en-US>` tags, then Next, and Save and publish. Google reviews it before testers get it.
7. For new pictures, open Grow users, Store presence, Main store listing, and replace the phone screenshots with the four in `android/Play`, in the order of their names. The title and both descriptions on that page are kept in `android/Play/listing.toml`.
