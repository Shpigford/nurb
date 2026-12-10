# Android APK build verification

## Artifact

| Field | Verified value |
| --- | --- |
| Application ID | `app.nurb.android` |
| Version | `0.1.0` (code 1) |
| Minimum Android version | API 28, Android 9 |
| Target and compile SDK | API 36, Android 16 |
| APK size | 13,378,016 bytes |
| APK SHA-256 | `16d66dd46dfa5b9f9a6ca5941fc6eabc09453c5b216688616a5156e8c7df0420` |
| Signing | Android debug key, RSA 2048; APK Signature Scheme v3 verified |
| Signing certificate SHA-256 | `32a54043be955a93d0906e2f15fc686e93d9f59095ef17f7c8fb2074071b89ac` |
| ZIP alignment | SDK `zipalign -c -v 4` passed |
| Native libraries | None; no ABI-specific split |

`apksigner verify --verbose --print-certs` returned `Verifies`. APK Signature Scheme v3 is supported starting at the declared minimum API 28. This is a debug-signed APK for direct installation, with no Play Store release signing key.

## Compiler and packaging evidence

The normal reproducible project is Gradle 8.11.1, Android Gradle Plugin 8.10.1, Kotlin 2.1.21, JDK 17 or 21, Android SDK 36 and Build Tools 35.0.0. The produced APK used Temurin JDK 21.0.13.1+2 and the AGP-bundled D8 8.10.24.

The shared build host repeatedly killed a Gradle process when compiler or D8 memory was combined with Gradle's own resident state. The resulting APK was built with the same compiler and resolved dependency inputs in separate processes:

1. Gradle resolved the exact compile and runtime dependency graphs, linked the Android manifest/resources with AAPT2 and prepared bundled assets.
2. Kotlin 2.1.21 compiled all application Kotlin sources against the 23-entry Gradle compile classpath with JVM target 17. The compiler completed with exit 0.
3. Gradle's `compileDebugJavaWithJavac` compiled all production Java sources, including the final isolated Android Keystore storage constructor. The task completed successfully.
4. D8 compiled each of the 30 project and runtime JAR inputs into an intermediate DEX archive with a 256 MB heap, one worker and minimum API 28. D8 then merged those archives successfully into the application DEX file.
5. Gradle's Java-resource merger completed successfully. Its main Kotlin task restored the independently compiled, SHA-256-checked Kotlin archive to mark that task's outputs complete, without invoking a second Kotlin compiler.
6. The linked Android resources, merged Java resources, offline demo assets, font/license assets and merged DEX were assembled, aligned and signed with the official Android SDK tools.

No successful end-to-end Gradle `assembleDebug` or Gradle `testDebugUnitTest` result is claimed for this host. The normal Gradle workflow remains in the repository for hosts with sufficient memory. Source classes and every dependency in the APK were compiled; the isolated compiler steps did not replace application behavior with stubs.

The subsequent platform-neutral wording refresh changed three labels in `MainActivity`. All Kotlin application sources compiled again, the changed Kotlin DEX input and final DEX merge succeeded, and the APK was repackaged and verified. Comparing the old and new Kotlin archives found only `MainActivity.class` changed. Model, viewer, and transport class bytecode remained unchanged.

## Automated checks

All 36 JVM tests passed through the standalone Kotlin/Java/JUnit harness. The protocol also passed independent Python Noise-responder interoperability checks. Separate receipts record those checks.

Standalone Android lint completed with 0 errors and 10 warnings; its output is recorded in `android-lint.txt` and `android-lint-report.txt`.

The unchanged production APK and instrumentation APK subsequently installed on a Colab-hosted API 28 x86 emulator. All four unchanged device tests passed in two completed runs, each with 0 failures and 0 skips; JUnit reported 67.247 seconds and 60.016 seconds. These are four unique test cases, covering actual GL-surface pixels, Activity recreation/navigation, an Android Keystore credential round trip, rejection of modified encrypted credentials, and verification that app backup is disabled. The production APK SHA-256 remains `16d66dd46dfa5b9f9a6ca5941fc6eabc09453c5b216688616a5156e8c7df0420`; the instrumentation APK remains `5b580a81cb83c4a1589b9838eada9bcb761bcf988de8e0a0f17dafa475951e18`.

The first instrumentation run in Colab used Android Emulator 37.3.10, a 2048 MB guest, a 480 by 960 display, one TCG guest CPU, and no KVM. Android reported boot completion at 276.6 seconds. After a slow first boot with SystemUI and media ANRs, the package/window service gate passed at 521.1 seconds following 97.4 seconds of observed responsiveness. Both APKs were installed by 570.8 seconds, and all four passing results were recorded at 665.8 seconds. The subsequent manual UI capture failed at 816.1 seconds because a SystemUI ANR dialog covered the app; the harness saved evidence and stopped its own emulator and adb by 825.57 seconds. Instrumentation passed, but that overall run did not pass.

A preflight retry then stopped before emulator startup because of whitespace handling in the harness's AVD guard. After correcting that guard, the cold-boot follow-up reused the prior task-owned AVD without loading a snapshot. Android booted at 187.0 seconds. The harness selected **Wait** once on an observed SystemUI startup ANR dialog at 329.8 seconds, then required a new 93.7-second interval of responsive services; the readiness gate passed at 466.4 seconds. The unchanged APKs installed again, and all four tests passed by 600.5 seconds with JUnit reporting 60.016 seconds. Unobstructed welcome and full hook screenshots were inspected. The later screen-tap harness consumed stale Launcher XML even though nurb was focused and resumed, so the overall result remained false. This run ended at 741.0 seconds with its emulator and adb stopped.

A subsequent focused UI-only run completed successfully with operator-observed screenshots and actual screen input. Android booted at 172.85 seconds. One observed SystemUI **Wait** action at 312.0 seconds was followed by a new 103.3-second interval of responsive services, with the gate passing at 448.22 seconds. The same APKs installed by 494.3 seconds. The walkthrough used seven app-control taps and one swipe to inspect welcome, library, hook rotation/reset, return navigation, the loaded dog name tag and tray geometry. It finished at 1001.5 seconds, and owned emulator/adb cleanup completed by 1017.58 seconds. This run did not execute instrumentation: its `passed` result is scoped to the operator-observed UI walkthrough and references the preserved four-test pass with exact evidence hashes.

An optional UIAutomator hierarchy capture after the SystemUI recovery returned exit 0 but reported a null root node in stderr. That diagnostic was retained as a failed fresh capture; stale XML was not reused. The default automatic UIAutomator smoke path still has no completed pass, and the earlier overall failures remain unchanged. These results do not establish a clean first boot. Physical-phone execution, live desktop/relay pairing, and desktop-driven CAD have not been verified. Desktop pass for this Colab-only follow-up: no desktop source change was required, and native Windows validation remains unchanged.

The earlier local failures remain part of the record. An initial API 28 software-emulator process ended with signal 9 before boot completed. The measured 512 MB retry ended with an OOM-correlated signal-9 exit after 184.1 seconds at about 631 MiB peak child RSS; the 384 MB retry survived the 600-second window at about 480 MiB peak child RSS but recorded Android ANR activity and did not complete boot. The supervisor then stopped that guest and adb. No APK was installed in those local attempts. Colab's first attempt lacked the genuine SDK platform directory, which was then installed; its second attempt with Emulator 32.1.15 booted but failed during unlock; watchdog diagnostics preceded a framework restart. Neither installed the APKs. The full chronology and reproduction commands are recorded in [Android device verification status](android-device-tests.md).

## Publication source identity

The independent Android branch was prepared from the verified combined source tree `afdcf5de3bf32f95a176b55eb0f827b69cb71012` and rebased onto upstream `e7456d8c67a8862b87628f758960d646ea70713d`. All Android application and test sources, resources, dependency declarations, build scripts, and shared build assets are unchanged from the inputs used for the recorded APKs. Documentation-only edits remove a link to the separate Windows change. Original implementation commit identifiers in the historical verification records are retained as provenance; they are not claims that the new branch commit was executed in Colab.
