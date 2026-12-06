# Android APK build verification

## Artifact

| Field | Verified value |
| --- | --- |
| Application ID | `app.nurb.android` |
| Version | `0.1.0` (code 1) |
| Minimum Android version | API 28, Android 9 |
| Target and compile SDK | API 36, Android 16 |
| APK size | 13,378,016 bytes |
| APK SHA-256 | `205fe1526dc4a896143e4eb06a5bc2b74547a9aaf66e66407cf0b83dd99504d1` |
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

## Automated checks

All 36 JVM tests passed through the standalone Kotlin/Java/JUnit harness. The protocol also passed independent Python Noise-responder interoperability checks. Separate receipts record those checks.

Standalone Android lint completed with 0 errors and 10 warnings; its output is recorded in `android-lint.txt` and `android-lint-report.txt`.

Device testing remains incomplete. A real API 28 software emulator reached Android init, then its process was externally killed with signal 9 before boot completed. The four device tests compiled into a verified, separately signed test APK, but did not execute. The complete attempt and reproduction commands are recorded in [Android device verification status](android-device-tests.md). No successful app launch, renderer screenshot, hardware-phone pairing, or desktop-driven CAD build is claimed for this host.
