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

Where several checkouts share a computer, put `../scripts/queue.sh build` before the first, and `../scripts/queue.sh test` before the other two. `bin/release` builds the signed bundle for Google Play (see Phase 3) and does that by itself.

`-Pfresh` builds a second copy with its own app id (`app.nurb.android.fresh`) and empty storage, beside the paired one. Use it to see the welcome and pairing screens without forgetting a computer, and for the smoke test, which starts from the welcome screen.

### In main and in no released app yet: the building steps

The same as on the iPhone (`docs/ios-app/PROGRESS.md`), in `ui/StepScreen.kt` and `model/Bench.kt`. The steps and their pictures lie in the app's own files (`noBackupFilesDir`), because Android may empty the cache, where the shapes of parts are, whenever it needs room.

The way to them is always in one place and always called "Assemble": first under the name and size of a part, and under its card in the library. Its second line says how things stand or what has to happen first. `model/Assembling.kt` has the rules, the same as `Assemble.swift`. Two things differ from the iPhone: opening the slicer stays in the menu here, and there is no line for a phone the computer removed, because its saved parts go with it.

### As on the computer since 1.59

The same as on the iPhone (`docs/ios-app/PROGRESS.md`): a project's card shows its main thing and a system's card all of it in place (`Face` in `model/Part.kt`), a part stands the way it is used with what it holds (`standing` in `viewer/Geometry.kt`), and a part of a system says what it can't be used without. All of it needs the nurb after 1.59.0 on the computer. With an older one the cards and the parts are as before.

### What both phone apps do

One row for each thing the iPhone app does. Keep it right with every change to either app: a pull request that changes `ios/` or `android/` changes its row. A number is the version that has it, or the draft that brings it, and "main" means built and in no released app yet.

|  | iPhone | Android 1.0.0 | Android next | Note |
|---|---|---|---|---|
| **Connecting** |  |  |  |  |
| Scan the code, or type the six letters; the demo | Yes | Yes | Yes |  |
| Keep saved parts when a connection drops; a new code at once after removal | Yes (1.9.0) | No | Yes (main) |  |
| The way to the privacy page on the first screen and with the computer | Yes | No | No |  |
| Connect a different computer without disconnecting first | Yes | No | No |  |
| **Library** |  |  |  |  |
| Parts and projects, also offline; printers with live status | Yes | Yes | Yes |  |
| A system in place on its card, a project's main thing | Yes (1.11.0) | No | Yes ([#1652](https://github.com/Shpigford/nurb/pull/1652)) |  |
| A card says “Needs a fix” or “Did not build” | Yes | No | No |  |
| A card says “nurb is working” | Yes | No | Yes ([#1771](https://github.com/Shpigford/nurb/pull/1771)) |  |
| A card for a new part until the computer has made it | Yes | Partly | Yes ([#1771](https://github.com/Shpigford/nurb/pull/1771)) |  |
| Last time the computer was there; pull to read again | Yes | No | No |  |
| Start a part from a photo in another app (share) | Yes (1.2.0) | No | No | Visual Intelligence itself is Apple's only |
| **A part** |  |  |  |  |
| Turn it in 3D, rough sketch, save the 3MF, public link, open in the slicer | Yes | Yes | Yes | In the menu on Android, a button on iPhone |
| Stands the way it's used; “Needs 2 pins …” | Yes (1.11.0) | No | Yes ([#1652](https://github.com/Shpigford/nurb/pull/1652)) |  |
| Open the pieces of an assembly | Yes | No | No | On Android nothing leads to them |
| Slicer settings, “Nothing to fix”, when it was built | Yes (1.3.0) | No | No |  |
| “nurb needs a size”, “nurb is designing this” at the top of a part | Yes | No | Yes ([#1771](https://github.com/Shpigford/nurb/pull/1771)) |  |
| How far a new part is, before it has a shape | Yes | No | No |  |
| Point at a spot | Yes | No | No |  |
| **Conversation** |  |  |  |  |
| Send, wait offline, edit, stop, files, next steps, changes by hand | Yes | Yes | Yes |  |
| Take a photo in the app | Yes | No | No | Android only picks one that exists |
| See the photos themselves, not the word “Photo” | Yes | No | No |  |
| The plan with its sizes and “Done when” | Yes | Partly | Partly | Android shows only the summary |
| What waits in line on the computer, and cards of other parts | Yes | No | No |  |
| Answer a size in mm or inches, don't know, skip | Yes | Yes | Yes |  |
| The size card's picture, count, the guess itself, “Send a photo”, measured with | Yes | No | No |  |
| Measure with the camera | Yes | No | No |  |
| Scan an object | Yes (1.1.0) | No | No |  |
| Report a reply | – | Yes | Yes | Google asks for it |
| **Inside a project** |  |  |  |  |
| Start a part there | Yes (main) | No | Yes ([#1771](https://github.com/Shpigford/nurb/pull/1771)) | Needs nurb 1.62 on the computer |
| Each part its own conversation | Yes (main) | No | Yes ([#1771](https://github.com/Shpigford/nurb/pull/1771)) |  |
| The project's own chat | Yes (main) | No | Yes ([#1771](https://github.com/Shpigford/nurb/pull/1771)) |  |
| **Building steps** |  |  |  |  |
| Follow the steps, kept on the phone, same place as the computer | Yes (1.9.0) | No | Yes (main) |  |
| One “Assemble” button, always there | Yes (1.11.0) | No | Yes ([#1325](https://github.com/Shpigford/nurb/pull/1325)) |  |
| **Alerts and the relay** |  |  |  |  |
| Part ready, question, reply, print finished or stopped | Yes | No | Yes (main) | Google's key and the relay's side are in place; the computer since 1.48.0 |
| Messages from things, also with the computer off | Yes (1.10.0) | No | Yes (main) | A row in Parts: [#1325](https://github.com/Shpigford/nurb/pull/1325) |
| An alert opens the new part in a project, or the project's chat | Yes (main) | No | Yes ([#1771](https://github.com/Shpigford/nurb/pull/1771)) |  |
| Requests in PROTOCOL.md a phone may make | Yes (all 32) | Partly (25 of 32) | Partly (30 of 32) | Left on Android: `scan.begin` and `scan.put` |
| Fields of those requests | Yes | Partly | Partly | Left on Android: `how` in `chat.size` |

### A part inside a project

The same as on the iPhone (`docs/ios-app/PROGRESS.md`), with its words. It needs nurb 1.62 on the computer. With an older one every part shows the whole project, as before, and a sentence in the place of the bar says to update.

- `model/Talk.kt` says which conversation is which: a part's own, an assembly's for its pieces, and the project's own by the project's id. What is saved, what waits and what an alert is about all go by it.
- A part that is asked for gets its id here (`begun` in `NurbModel`), so its card, its conversation and an alert find it before the computer has it. `PendingMessage.begins` is the message that starts it.
- Which conversation is open can turn out while it is open: a system gets its name, or the part goes into an assembly. Then `turnTo` shows the other one, and what somebody is writing stays.
- Two things differ from the iPhone. Somebody writes the first words on the new part's own screen, as from the library, and not in a box under the grid. And the library still lists what waits for parts that are already there.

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
**Status:** Partly done in 1.0.0

Done: editing and deleting a waiting message, messages that wait for the computer, the six-letter code, and a tablet layout with the conversation beside the model.

Alerts are built and wait for their release, see Phase 4. What is left is in the table above.

### Phase 4: Alerts
**Status:** Built and tried through Google itself, not released. It waits for the versions of the computer and the relay that go with it, the privacy page and Google's answer to the application

The phone hears when a part is ready or needs an answer, when a print finished or stopped, and what something a person made has to say. `relay/PROTOCOL.md` has the contract, under Alerts and Things somebody made.

- **Google hears of a phone only after its person asked for alerts.** Firebase's own start is off in the manifest, there is no Analytics, and `Alerts.refresh` registers after the yes. What Google carries is a kind and scrambled numbers. The words are written on the phone, in `alerts/Alerts.kt` and `alerts/Things.kt`.
- **`res/values/firebase.xml` holds the four public numbers of the Firebase project.** They are in every copy of the app anyway, and can't send anything. Without that file the app offers no alerts. Google's Gradle plugin isn't used. The API key among them opens two services, Firebase Installations and FCM Registration, and only for `app.nurb.android` signed with one of three keys: Google Play's, the upload key and the release Mac's debug key. **A build signed with any other key gets no alerts, and says so nowhere.** Another debug key goes into the key's Android apps in Google's console, as its SHA-1. The same package name with `.fresh` isn't among them.
- **What may send** is the service account `nurb-relay-alerts`. Its own role, "Send alerts only", has the single permission `cloudmessaging.messages.create`. Its key exists only as the relay's secret `FCM_KEY`: the pair was made in memory and Google got the public half. A new one is made the same way, never with Google's download.
- **Google takes alerts for a deleted id for a while**, so a phone that left its computer drops what still comes, until it is paired again.
- **A yes to a thing goes from the phone to the relay itself**, with a key only the phone has, and taking it back works without the computer. Without internet it counts on the phone at once, and the relay hears of it when nurb is opened again.

#### Evidence
- On an Android 15 emulator, against the real relay code on this computer, with small programs in place of the computer, the board and Google: all of it in light and dark, with the largest text, with the app closed, and without a connection. 66 unit tests pass.
- With the real desktop app in place of that small program, and a pretend printer: pairing, a print that finished and one that stopped, a thing asked about, tested, heard, changed and taken off, all of it also with the phone's app closed, then a restart of the desktop app and of the relay, disconnecting on either side and pairing again. The board and Google were still small programs.
- A phone its computer took off says so and offers Scan a new code, and a new code works at once. It also ends each yes to messages, since the relay dropped them with the phone, so the phone asks again after pairing. Only that ending deletes the saved parts: 4003, or a bare 403 at the door. A connection that dropped, a request too big, an app too old, a firewall's page and a computer the relay forgot keep them. `SavedPartsTest` holds each of them against the whole app, and runs on an emulator with `-Pfresh`.
- On 2026-12-28 through Google itself, from a local relay with the real key to the same emulator: a finished print, a stopped one, a thing's sentence and a test, each within about 2 seconds, also with the app closed and in the shrunk release build.
- Not tried: a real phone, a real board, a real print.

#### Testing it without Google
A debug build takes `--es relay ws://127.0.0.1:<port> --es stand_in <22 letters>` with `am start`, after `adb reverse`, and keeps both. Then `adb shell am broadcast -f 32 -n app.nurb.android/.TestAlerts --es kind print_finished --es ref <32 hex>` is a message from Google. The relay takes `FCM_URL` for a stand-in on its side.

### Phase 3: Release
**Status:** In progress. Testers have 1.0.0 (6) since 2026-12-27, and the application for production went to Google on 2026-12-28. Google granted it on 2026-12-29. The same build is meant to become the public version

#### Tasks completed
- `android/bin/release` builds the signed bundle for Play and an APK from the same build. The upload key is `~/.android/nurb-upload.jks` on the release machine, never in the repo, and its password is the Keychain item `nurb-android-upload`. Play App Signing holds the key that signs what people install.
- `site/.well-known/assetlinks.json` lets Android open nurb.app/pair links in the app without asking. It lists Play's app signing key, which signs every copy installed from Play, and the upload key, which signs builds installed over USB.
- The privacy page covers Android: the phone's model as its name, the open-source libraries, and Google's code scanner, which reads on the phone and sends Google usage numbers.

#### Evidence
- A release build, shrunk by R8, installed on the A54 as a second copy (`bin/release -Pfresh`, never uploaded): welcome, the demo, the 3D view of two parts, Markdown, the scanner and the pairing sheet work, with no crash in the log. Pairing with a real computer was not tried in a release build.

- The Play Developer API works with a service account, so builds, tracks and the listing are managed from here (`~/.google-play/nurb.json`, outside the repo). The first bundle went up through the API too.
- A release build paired with a real Mac, loaded the library and drew a part.

#### Left
- Done on 2026-12-28: the service that takes reports about a reply (#1008) runs, and 1.0.0 shows Report under each reply by itself. `relay/README.md` says how to read them and how to turn them off.
- The owner's OK for the public version. Production has no countries yet (Play Console, Production, Countries / regions), and a first release goes to everybody at once: Google has staged rollouts only for updates. The new texts for the public store page (`android/Play/listing.toml`) go up with it. `android/bin/play status` shows that they differ until then.
- Data safety names public links, Google's code scanner and, since 2026-12-28, reports as "Messages: Other in-app messages". Google published that on the same day.

#### What 1.0.0 fixed
- A part came one 65 KB piece at a time with 95 seconds in all, so a 5 MB project never opened. Eight pieces are on the way at once now, as the protocol allows. On a busy Mac the same project took 4 to 17 seconds.
- The app asked for a pairing link that the computer no longer shows. It takes the six-letter code.
- Without a connection Send was gray and nothing said why. A message waits on the phone, survives a restart and goes out by itself, with its photos and files.
- Before Android 10 a `SurfaceView` erases everything it may draw on, so the 3D view is clipped. Without that, a black bar covers the part's name.
- The colors are those of the library's pictures (`raster.py`), not the desktop's old light. The iPhone app still has the old light.

#### Testing it without a phone
An emulator without a window (`-no-window -gpu host`) runs everything but the code scanner. Pair it with a debug build of the desktop app that has its own `HOME`, `XDG_CONFIG_HOME` and `NURB_DESKTOP_DATA`: `phones_offer` and `phones_state` through the test hook give the code and the link, and `ios/bin/stub-claude` stands in for the AI. Set `ANDROID_SERIAL` to the emulator, or Gradle may install on a phone that is plugged in.

#### Releasing a version
1.1.0 (7) is prepared and not uploaded: it is (6) with the building steps, with what the phone keeps and how it pairs again put right, and with alerts, which show only once the relay has them. A thing that may write to the phone has a row at the top of Parts with its last message. It goes to Google only after the first public version is through, because sending it earlier calls that one back. Tried on 2026-12-29 with the signed build and nurb 1.51.2 on Android 9, 15 and 17: the update from (6) while paired, and the building steps, also without a signal. 1.0.0 (6) needs nurb 1.43 on the computer for most things, and works with 1.46.0 and with the electronics projects on main. Its release notes are `android/Play/whats_new.txt` and its pictures are in `android/Play`. The next version starts by raising `versionCode` by one and `versionName` there, because Play refuses a code it has seen.

The `/release-android` skill has the steps, and `android/bin/play` talks to Google: `status` changes nothing, and the others send only with `--send`.
