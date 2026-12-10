# Android device verification status

## Current result

The unchanged production and test APKs installed successfully on an API 28 emulator hosted in Colab. All four unchanged instrumentation tests passed in two completed runs, each with 0 failures and 0 skips. These are four unique test cases. JUnit reported `OK (4 tests)` in 67.247 seconds for `run-20261206T014154Z` and 60.016 seconds for its cold-boot follow-up, `run-20261206T020720Z`. Each run's `instrumentation.txt`, `supervisor.log` and `result.json` preserve the individual results and elapsed milestones.

The tests exercised actual OpenGL surface pixels, Activity recreation and navigation, credential storage through Android Keystore, rejection of modified encrypted credentials, and the disabled app-backup flag. A subsequent focused UI-only run, `run-20261206T023338Z`, also passed using operator-observed screenshots and actual screen input. It exercised seven app-control taps and one swipe across welcome, library, hook rotation/reset, return navigation, a loaded dog name tag with lettering, and tray geometry. Instrumentation was not executed in that run; its result references the preserved four-test pass using exact evidence hashes.

The final UI walkthrough required one recorded **Wait** action on an observed SystemUI startup ANR, followed by a fresh service-readiness interval. It does not establish a clean first boot. The earlier overall harness failures remain unchanged, and the default automatic UIAutomator smoke path has not completed successfully. Physical-phone execution, live desktop/relay pairing, desktop-driven CAD, and native Windows execution remain unverified. Desktop pass for this Colab-only follow-up: no desktop source change was required.

The machine-readable [Colab receipt](colab-emulator.json) preserves each attempt's original result fields, artifact hashes, screen identities, and verification scope.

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

## Initial runtime attempt

**The device tests did not execute during this local attempt. It produced no successful app launch, rendered screenshot, or Android Keystore runtime result.**

The host has no KVM accelerator. Android Emulator 37.3.10 (build 16970787) was launched with the official AOSP Android 9/API 28 x86 revision 4 system image, TCG software CPU emulation, SwiftShader graphics, one CPU, and a 480 by 960 display. Both emulator and image downloads were checked against the SDK repository's published SHA-1 values. The system image archive's SHA-1 was `ce03c42d80c0fc6dc47f6455dbee7aa275d02780`.

The emulator's default fresh data image requires 6 GB, which exceeds the available temporary filesystem. Its supported `-data` option was therefore pointed at a 512 MB sparse ext4 disk created by the SDK's bundled `mkfs.ext4`. Its supported `-lowram` option kept the final guest at 512 MB. Emulator and adb were run together in one bounded process session to keep their local network context shared.

The final attempt reached the real Android kernel and init process. The guest log recorded a successful `/data` mount and startup of Android system services, including the keymaster service. At 8.0 seconds, the emulator process exited with signal 9 before Android boot completed. The controlling harness remained alive, recorded the failure, and stopped. It had not issued a cleanup signal. The available evidence establishes an external process kill; it does not identify its precise cause. A preceding 768 MB guest also ended before boot completed.

At this point, on-device UI rendering, lifecycle behavior, and Android Keystore checks remained an uncompleted gate. The later Colab instrumentation run completed those scoped checks, as recorded below. The signed APK, all 36 JVM tests, independent protocol interoperability checks, and lint result are recorded separately.

## Requested emulator retry

Two further configurations were tried with measured process memory. Neither reached the app-installation step, and no device test executed.

The retry used the official stable Android Emulator 32.1.15 archive, build 10696886. Its published SHA-256, `284954ab33259e0125757623132e7e36982d968fb6c22495145bb1b37861e6ef`, was checked before extraction. Keeping only its headless x86 runtime reduced its files from the previous runtime's 394 MB to 240 MB. The API 28 system image was unchanged. Both configurations used one guest CPU, a 360 by 720 display, a 16 MB TCG translation cache, one SwiftShader worker, and emulator/adb in the same process session. The supervisor sampled resident memory and the host-wide OOM-kill counter every 200 ms.

| Configuration | Elapsed time | Maximum child RSS | Observed outcome |
| --- | --- | --- | --- |
| 512 MB guest, default 264 MB contiguous-memory reservation | 184.1 seconds | 645,732 KiB, about 631 MiB | Android reached framework startup, then the emulator exited with signal 9. |
| 384 MB guest, 64 MB contiguous-memory reservation | 600.2 seconds | 491,560 KiB, about 480 MiB | The emulator remained alive, but Android did not report boot completion within the 600-second deadline. The supervisor stopped the guest through the emulator console and stopped adb. |

During the 512 MB attempt, the host OOM-kill counter rose from 162 to 164. Its second increment coincided with the emulator disappearing between the 181.88- and 182.09-second samples. That is stronger evidence of memory pressure than the original unmeasured signal-9 exit. The host does not expose usable cgroup limits here, so this does not establish a particular per-process memory limit.

The 384 MB configuration reduced the guest kernel's contiguous-memory reservation using QEMU's supported kernel-command-line option. The kernel reported 301,956 KiB of usable memory at startup, compared with 226,184 KiB for the preceding configuration. The run reached Android framework, graphics, network, and app-storage startup. Its kernel log subsequently recorded Android ANR trace activity. Android's `sys.boot_completed` property stayed unset, and some adb property queries timed out. The host-wide OOM counter increased from 164 to 169 during this interval, but the emulator survived and was still running at the deadline. The evidence does not identify the processes behind every host-wide OOM event or establish the exact cause of the Android boot delay.

The final log explicitly records `Emulator killed by console kill command.` This second retry ended through deliberate cleanup, not an external emulator SIGKILL. Both emulator/adb sessions have ended. The obsolete emulator runtimes, system image, AVD disks, JDK, and build caches were removed afterward, releasing 4,022,157,312 allocated bytes, about 3.75 GiB. Both APKs, signing receipts, source files, and verification evidence were retained.

The Windows-neutral wording refresh was built before the 384 MB attempt. Its production APK SHA-256 is `16d66dd46dfa5b9f9a6ca5941fc6eabc09453c5b216688616a5156e8c7df0420`. No version of the APK was installed during either retry. The three wording changes recompiled successfully; comparing the old and new Kotlin archives found only `MainActivity.class` changed.

`android-emulator-retry.json` preserves the supervisor outcomes and memory peaks. `android-emulator-memory.csv` preserves sampled memory trends plus OOM transitions. `android-emulator-retry-evidence.zip` contains sanitized full emulator logs, supervisor logs, and the complete memory samples for both attempts.

## Colab execution

The emulator was moved to an official Colab CPU Standard runtime with two host CPUs and 13,286,932 KiB of RAM. KVM was unavailable. Each attempt used the same official AOSP Android 9/API 28 default x86 revision 4 image, with a 2048 MB guest, one TCG guest CPU and a 480 by 960 display. APK contents and instrumentation tests were not changed for this execution.

| Colab attempt | Observed outcome |
| --- | --- |
| Initial runtime setup | Emulator startup rejected the SDK root because the genuine SDK platform directory was missing. The official Android 28 platform revision 6 package was then installed, including `platforms/android-28/android.jar`. No APK was installed. |
| Emulator 32.1.15 | Android reported boot completion at 320.04 seconds, but unlock timed out; watchdog diagnostics preceded a framework restart, and installation did not occur. No APK was installed. |
| Emulator 37.3.10, build 16970787 | The service-readiness gate completed, both verified APKs installed, and all four instrumentation tests passed. The later manual UI capture was blocked by a SystemUI ANR dialog, so the overall run did not pass. |
| Cold-boot preflight | A whitespace-handling defect in the harness's AVD guard rejected the existing task-owned AVD before emulator startup. No new runtime test executed. |
| Emulator 37.3.10 cold-boot follow-up | The same AVD booted without a snapshot. One observed SystemUI **Wait** action was followed by a fresh stability interval and four passing tests. Welcome and hook screenshots were unobstructed, but stale Launcher XML blocked the screen-tap harness, leaving the overall result false. |
| Focused operator-observed UI walkthrough | Passed after one recorded SystemUI **Wait** action and a fresh stability interval. Actual app-control taps, a swipe and inspected screenshots covered the five named app views plus hook rotation/reset and return navigation. Instrumentation was not rerun. |

Colab attempt 3 used Emulator 37.3.10 from Google's SDK repository. Its Linux archive size was 350,068,887 bytes and its published SHA-1 was `5f7314368fc6c05c937f6991bb4106214dc389e7`. The platform archive was `platform-28_r06.zip`, 75,565,084 bytes, with published SHA-1 `9a4e52b1d55bd2e24216b150aafae2503d3efba6`. Both archives were checksum-verified. Replacing the emulator removed only the previous task-owned emulator directory to avoid mixing native libraries from different versions; the system image and platform remained the same.

| Run milestone | Elapsed time from supervisor start |
| --- | ---: |
| Android boot-completed property observed | 276.6 seconds |
| Package and window services responsive for 97.4 seconds | 521.1 seconds |
| Both verified APKs installed | 570.8 seconds |
| Four passed, zero failed, zero skipped recorded | 665.8 seconds |
| Manual UI capture could not find the covered example-parts control | 816.1 seconds |
| Evidence saved and this run's emulator and adb stopped | 825.57 seconds |

Initial startup recorded SystemUI and media ANRs. The readiness probe briefly returned an extra process ID alongside the main `system_server` PID 1722; PID 1722 remained present, so those PID-list changes do not establish a framework restart in this attempt. The harness restarted its readiness interval and waited for a stable response before installation. The passing device tests do not imply that first boot was clean or fast.

| Test | Observed result |
| --- | --- |
| `examplesRenderRealGeometryAndSurviveRecreation` | Passed: actual GL-surface pixels contained the example geometry; Activity recreation and example navigation assertions completed. |
| `modifiedCiphertextIsRejected` | Passed: modified encrypted credentials were rejected with recovery guidance. |
| `appDisablesAndroidBackup` | Passed: the Android application backup flag was disabled. |
| `credentialsRoundTripWithANonExportableDeviceKey` | Passed: isolated credentials round-tripped through Android Keystore; the wrapping key was not exportable through the tested API, and test entries were removed. |

The instrumentation produced a native GL-surface screenshot showing the orange hook model. A full-screen capture showed the app behind a SystemUI ANR dialog. During the later manual UI phase, that dialog prevented the harness from locating the visible **Explore example parts** control. The final record therefore retains the instrumentation pass and the separate visual failure. The harness confirmed that only its own emulator and adb processes were stopped.

These are emulator runtime results. The Keystore result does not establish hardware-backed key protection on a physical phone. The instrumentation duration of 67.247 seconds is JUnit's reported test time; the supervisor milestones also include Android and adb overhead.

### Cold-boot follow-up

After the preflight guard was corrected, attempt 5 reused the AVD from attempt 3 with snapshots disabled. It retained the same APKs and all four instrumentation tests. The run identifier is `run-20261206T020720Z`. Its raw evidence archive, `attempt-5-results.zip`, has SHA-256 `e27b1f17f8110d629c81cda72ed97159286d433a66d5b388112928d1a71c51b5`.

| Attempt 5 milestone | Elapsed time from supervisor start |
| --- | ---: |
| Android boot-completed property observed | 187.0 seconds |
| Observed SystemUI ANR **Wait** button selected once | 329.8 seconds |
| New 93.7-second responsive-services interval completed | 466.4 seconds |
| Both verified APKs installed | 519.3 seconds |
| Four passed, zero failed, zero skipped recorded | 600.5 seconds |
| Run ended; evidence saved and owned processes stopped | 741.0 seconds |

The startup recovery identified the Android-owned SystemUI ANR modal and its **Wait** button at screen coordinates `(239, 542)`. It sent one tap, verified that the dialog had cleared, and restarted the readiness interval before installing or testing the app. The main `system_server` PID remained 1683. The four unchanged tests then passed in 60.016 seconds. This result follows an explicitly recorded startup recovery and does not establish a clean first boot.

The unobstructed welcome screen and full hook screenshot were inspected. The subsequent screen-tap phase nevertheless read stale Launcher XML despite the focused and resumed activity being nurb. The captures named `systemui-anr-after.xml`, `welcome.xml`, `ui-000.xml` and `ui-005.xml` shared the XML SHA-256 `134884535156fdeee46aa38796a13cd0f36f8a4daeb1ea5fcb1da2405bebf32a`. The harness could not locate the app control in that stale hierarchy, so its final `passed` field remains false. The focused operator-observed follow-up below records its own separate result.

### Focused operator-observed UI walkthrough

Attempt 6, `run-20261206T023338Z`, reused the task-owned AVD without a snapshot and completed the focused UI walkthrough. Its result records `ui_only: true`, `manual_control: true`, `manual_ui_captured: true`, and `passed: true`, with `passed_scope` set to `UI-only operator-observed capture`. It records `instrumentation_executed: false` and `instrumentation_passed: false`, because the suite was not executed again. The reference to attempt 3 retains the prior four-test success: result SHA-256 `206d7ffa9b89ad6a01cffcff312899b499b85128ec4821e9b5eead26139a37fc` and instrumentation-output SHA-256 `cda53f7c68935cdad2fef48ec140bb572dae19751d70c195e14955c884e4c294`.

| Attempt 6 milestone | Elapsed time from supervisor start |
| --- | ---: |
| Android boot-completed property observed | 172.85 seconds |
| Observed SystemUI ANR **Wait** button selected once | 312.0 seconds |
| New 103.3-second responsive-services interval completed | 448.22 seconds |
| Same verified APKs installed; instrumentation not rerun | 494.3 seconds |
| Operator UI control ready | 525.7 seconds |
| Walkthrough finished and selected screenshots recorded | 1001.5 seconds |
| Evidence saved and owned emulator/adb stopped | 1017.58 seconds |

The startup recovery selected the observed Android-owned **Wait** button once at `(239, 542)`, then verified that the SystemUI ANR window was gone. An optional after-action hierarchy capture returned process exit 0 but stderr reported `ERROR: null root node returned by UiTestAutomationBridge.` This was recorded as a failed fresh hierarchy capture at 342.4 seconds, without reusing stale XML. The main `system_server` PID stayed 1680 while package/window services passed a new stability interval. The earlier attempt discarded the corresponding command output, so this later diagnostic does not establish the exact cause of that earlier stale capture.

The operator inspected the welcome screen, library, full hook, rotated hook, reset hook, returned library, loaded dog name tag including lettering, another return to the library, and tray geometry. The app walkthrough used seven taps and one swipe in addition to the startup **Wait** action. The first dog capture still showed **Opening the part…**, so an additional screenshot was taken after the model finished loading; the selected dog frame is `manual-0007-after-dog-name-tag-loaded.png`.

| Recorded view | Selected screenshot |
| --- | --- |
| Welcome | `manual-ready.png` |
| Example parts library | `manual-0001-after-example-parts.png` |
| Desk headphone hook | `manual-0002-after-desk-headphone-hook.png` |
| Loaded dog name tag | `manual-0007-after-dog-name-tag-loaded.png` |
| Desk tray | `manual-0009-after-desk-tray.png` |

These five filenames are distinct and are recorded in `result.json`, alongside real input-action receipts. The raw archive `attempt-6-ui-results.zip` contains 97 entries and 2,089,650 bytes, with SHA-256 `e1fc5663225192e25f91b8d3535c9e7f63ec26dbf26a2690c2c06adbe9d3cfbc`. This closes the focused screen-input and screenshot check separately from the twice-passing four unique instrumentation tests. It does not turn attempts 3 or 5 into overall passes, and it does not establish a successful complete default automatic UIAutomator smoke run.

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
