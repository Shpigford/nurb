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

1. Open nurb on your computer and select **Settings > Phones**.
2. Create a phone pairing code and copy its `https://nurb.app/pair#...` link to Android.
3. Open the link with the Android app or paste it into the connection screen.
4. Approve the phone if the desktop asks.

Pairing links contain a temporary secret. The Android app validates the complete link and uses the same Noise IK protocol and relay contract as iOS. The relay carries encrypted messages; the paired computer retains the CAD files and AI credentials. Android stores the saved pairing encrypted with a key held by Android Keystore, and backup and device transfer are disabled for app data. Remove the phone in desktop Settings to revoke it.

Android HTTPS app-link verification requires the domain owner to publish the signing certificate in `https://nurb.app/.well-known/assetlinks.json`. This community build does not claim domain verification. Pasting a pairing link works without that association, and supported Android versions can offer the app through the link chooser.

## Tests and device checks

```sh
./gradlew testDebugUnitTest lintDebug assembleDebug
# With an emulator or phone attached:
./gradlew connectedDebugAndroidTest
```

Protocol tests consume the same deterministic Noise fixture as iOS and verify encrypted framing, pairing validation and tamper rejection. Viewer tests cover the supported GLB mesh and camera behavior. A device check should open a demo part, orbit and zoom the model, reopen the library, follow a pairing link, and verify that system bars and the keyboard leave controls usable. A paired-desktop check additionally exercises library loading, chat, parameter changes, model updates and export.

## Scope and desktop integration

This is the Android companion, not an Android port of Python, build123d or the OCCT kernel. It uses the existing phone relay operations; no desktop or relay protocol change is required. It has its own native interface and renderer and does not load remote website content in a WebView. The desktop remains responsible for building geometry, running agents, exports and managing paired phones. Android-specific features such as background push notifications are not included in this initial build.

See [third-party notices](NOTICE.md) for the bundled dependencies and font license.
