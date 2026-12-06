# Android device verification status

## Instrumentation APK

The four device tests compiled successfully into a separate signed test APK. The Android test Kotlin compiler completed with exit 0, and Gradle's isolated Java compilation and Android test Java-resource merge completed successfully. D8 compiled the 12 test-only program inputs and merged them successfully. A class inventory found 867 test-only classes and no class-name overlap with the production program inputs. Production application classes were used only on the compiler/D8 classpath, so this APK does not substitute another copy of the app under test.

| Field | Verified value |
| --- | --- |
| APK | `app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk` |
| Package | `app.nurb.android.test` |
| Target package | `app.nurb.android` |
| Runner | `androidx.test.runner.AndroidJUnitRunner` |
| Minimum / target SDK | 28 / 36 |
| Size | 811,613 bytes |
| SHA-256 | `5b580a81cb83c4a1589b9838eada9bcb761bcf988de8e0a0f17dafa475951e18` |
| Signature and alignment | SDK `apksigner verify` and `zipalign -c -v 4` passed |
| Signing certificate SHA-256 | `32a54043be955a93d0906e2f15fc686e93d9f59095ef17f7c8fb2074071b89ac`, matching the production APK |

The test suite covers actual GL-surface pixels for an example model, Activity recreation/navigation, credential round trips through Android Keystore, rejection of modified encrypted credentials, and the application's backup setting. These checks require a running Android device.

## Runtime attempt

**The device tests did not execute. No successful app launch, rendered screenshot, or Android Keystore runtime result is claimed.**

The host has no KVM accelerator. Android Emulator 37.3.10 (build 16970787) was launched with the official AOSP Android 9/API 28 x86 revision 4 system image, TCG software CPU emulation, SwiftShader graphics, one CPU, and a 480 by 960 display. Both emulator and image downloads were checked against the SDK repository's published SHA-1 values. The system image archive's SHA-1 was `ce03c42d80c0fc6dc47f6455dbee7aa275d02780`.

The emulator's default fresh data image requires 6 GB, which exceeds the available temporary filesystem. Its supported `-data` option was therefore pointed at a 512 MB sparse ext4 disk created by the SDK's bundled `mkfs.ext4`. Its supported `-lowram` option kept the final guest at 512 MB. Emulator and adb were run together in one bounded process session to keep their local network context shared.

The final attempt reached the real Android kernel and init process. The guest log recorded a successful `/data` mount and startup of Android system services, including the keymaster service. At 8.0 seconds, the emulator process exited with signal 9 before Android boot completed. The controlling harness remained alive, recorded the failure, and stopped. It had not issued a cleanup signal. The available evidence establishes an external process kill; it does not identify its precise cause. A preceding 768 MB guest also ended before boot completed.

This leaves on-device UI rendering, lifecycle behavior, and Android Keystore checks as an explicit uncompleted gate. The signed APK, all 36 JVM tests, independent protocol interoperability checks, and lint result are recorded separately.

## Run on a development machine

With a phone or emulator running:

```sh
cd android
./gradlew connectedDebugAndroidTest
```

To run the already-built pair of APKs:

```sh
adb install -r app/build/outputs/apk/debug/app-debug.apk
adb install -t -r app/build/outputs/apk/androidTest/debug/app-debug-androidTest.apk
adb shell am instrument -w app.nurb.android.test/androidx.test.runner.AndroidJUnitRunner
```

Successful UI instrumentation writes `hook-render.png` and `part-screen.png` under the target application's external `files/screenshots` directory. Android Keystore instrumentation is limited to an emulator by an explicit test assumption so that it uses isolated test aliases and data directories.
