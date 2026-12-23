# nurb for Android

A native Android companion to the nurb desktop app. Android runs the interface and OpenGL ES model viewer; the paired computer runs the CAD engine and your configured AI agent. Keep that computer awake with nurb running when designing from your phone. The included demo parts can be viewed without pairing.

## Build

Requirements: JDK 17 or 21, Android SDK platform 36, SDK Build Tools 35.0.0, and a network connection for the first dependency download. The Gradle wrapper pins Gradle 8.11.1 and its distribution SHA-256. Android Gradle Plugin 8.10.1 and Kotlin 2.1.21 are pinned in the project.

```sh
sdkmanager "platforms;android-36" "build-tools;35.0.0" "platform-tools"
export ANDROID_HOME=/path/to/android-sdk
cd android
./gradlew testDebugUnitTest lintDebug assembleDebug
```

The installable, debug-signed APK is `app/build/outputs/apk/debug/app-debug.apk`. It supports Android 9 (API 28) and newer with OpenGL ES 2.0. There is no native ABI restriction: the same APK runs on ARM64 phones and x86_64 emulators. The app targets API 36.

```sh
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb shell am start -n app.nurb.android/.MainActivity
```

You can also copy the APK to your phone and open it, allowing app installation for the browser or file manager you use. Debug APKs use the developer's local debug key. If an existing copy was signed by another build machine, uninstall that copy first; uninstalling removes its saved pairing. This project does not contain a release signing key. The debug APK is for direct installation and testing, not a Play Store release.

The GitHub Actions `android` workflow builds, tests and lints the same target and uploads an APK artifact. It needs no signing secrets. Build assets are copied from the existing iOS demo bundle and the shared Instrument Sans font, so they are not duplicated in Android source control.

## Connect

1. Open nurb on your computer and select **Settings > Devices**.
2. Choose **Connect a phone or computer** and copy its `https://nurb.app/pair#...` link to Android.
3. Open the link with the Android app or paste it into the connection screen.
4. Wait for the computer's name and library to appear on the phone.

Pairing links contain a temporary secret. The Android app validates the complete link and uses the same Noise IK protocol and relay contract as iOS. The relay carries encrypted messages; the paired computer retains the CAD files and AI credentials. Android stores the saved pairing encrypted with a key held by Android Keystore, and backup and device transfer are disabled for app data. Remove the phone in desktop Settings to revoke it.

Android opens a pairing link straight in the app only when `https://nurb.app/.well-known/assetlinks.json` lists the certificate that signed it. An APK you build yourself is signed with your own debug key, which isn't on that list. Pasting a pairing link still works, and supported Android versions can offer the app through the link chooser.

## Tests and device checks

```sh
./gradlew testDebugUnitTest lintDebug assembleDebug
# With an emulator or phone attached:
./gradlew connectedDebugAndroidTest
```

Protocol tests consume the same deterministic Noise fixture as iOS and verify encrypted framing, pairing validation and tamper rejection. Viewer tests cover the supported GLB mesh, camera behavior and allocation bounds. Outbox tests cover interrupted sends, acknowledged messages, lost messages and transcript reconciliation. The instrumented smoke test opens a bundled part, uses PixelCopy to verify that the native GL surface contains the model, and checks Activity recreation and navigation. A paired-desktop check additionally exercises live library loading, chat-driven changes, photos, measurement answers and 3MF export.

The supplied APK has passed compilation, signing/alignment verification, 36 JVM tests, independent protocol interoperability checks, and lint with 0 errors. The same production and test APKs subsequently installed on an API 28 emulator running in Colab, where all four unchanged instrumentation tests passed in two completed runs, each with 0 failures and 0 skips. These are four unique test cases. They exercised actual GL-surface pixels, Activity recreation/navigation, Android Keystore credential storage and tamper rejection, and the app's disabled backup setting. JUnit reported 67.247 seconds in the first run and 60.016 seconds in the cold-boot follow-up.

Both runs used Android Emulator 37.3.10 with a 2048 MB guest and software CPU emulation. A subsequent UI-only walkthrough also passed with operator-observed screenshots and actual screen input: seven app-control taps and one swipe exercised the welcome screen, library, hook rotation/reset, navigation back to the library, a loaded dog name tag with lettering, and tray geometry. It did not rerun instrumentation or add more unique test cases.

The final walkthrough required one recorded **Wait** action on an observed SystemUI startup ANR, followed by a new interval of responsive package/window services. It does not establish a clean first boot. Earlier full harness attempts remain recorded as failures, including the run that read stale Launcher XML. The default automatic UIAutomator smoke path has not completed successfully; the focused screen-input and screenshot pass is recorded separately. Physical-phone testing, live desktop/relay pairing, and desktop-driven CAD remain unverified. See [device verification evidence](verification/android-device-tests.md) for the complete chronology, exact scope, and reproduction commands.

## Use the app

Choose **Explore example parts** to view the three bundled designs and their recorded conversations. Drag the model to rotate it, pinch to zoom, and double tap or use **Reset view** to frame it. On a wider display, the model and conversation sit side by side. The viewer also exposes rotation and reset actions to TalkBack.

After pairing, **New part** starts a conversation with the AI selected on the computer. The first message asks for consent to send to that provider. **Add photo** opens Android's document picker without requesting broad storage or camera access. An interrupted send stays on the phone with its original message ID, and a message the computer returned requires an explicit **Send again**. Measurement questions accept millimetres or inches, including the same fractions the desktop understands.

**Save 3MF** opens Android's share sheet with the computer-generated print file. **Open in slicer** appears when the computer has a supported slicer. Downloaded models and conversations remain available while disconnected. This first version has no background push alerts, camera-based measurement or 3D scanning; it offers the capabilities advertised by the paired desktop.

## Scope and desktop integration

Android uses the existing phone relay operations with a native interface and renderer. The desktop remains responsible for Python, build123d, the OCCT kernel, running agents, exports and managing paired phones. The Android companion leaves the relay wire format and allowed phone operations unchanged. The Android renderer reads the same golden GLB and published Noise fixture as iOS, while its build and CI remain separate from the desktop workspace.

Desktop pass for the Colab verification follow-up: no desktop source change was required. This follow-up verified the unchanged Android APKs and added execution evidence; it did not exercise a native Windows desktop or live desktop pairing.

See [third-party notices](NOTICE.md) for the bundled dependencies and font license.
