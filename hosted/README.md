# Owner rebuild proof

Synthetic designs only. No public execution route. The normal share service still stores six static files. The local Share menu prepares the dependency list without running project Python. Only a sample explicitly pinned by a test operator offers a second size. The owner sees the inputs and must click Preview size before the engine sends that bundle over SSH. The output is three dimensions in millimetres. A valid reply checks shape and bounds, not the honesty of the submitted Python.

## Test host

Use a separate clean x86-64 Linux checkout with the frozen engine lock, managed Python, uv, static BusyBox, binutils, squashfs-tools, util-linux, QEMU system x86 and a readable kernel at `hosted/vmlinuz`. The kernel needs devtmpfs automount, virtio PCI and block, SquashFS with LZ4, and serial console built in. Use a dedicated unprivileged account with KVM access. Run `bash hosted/image.sh` in the disposable checkout. This syncs its engine environment without development packages. Keep the image, scripts and kernel read-only to the service account and allow private temporary directories under hosted. Record their SHA-256 hashes separately. The cross-platform engine digest in Share hashes the packaged Python sources and those of the compiled part, not the host kernel or other native libraries.

Install `python3 /path/to/hosted/preview.py` as a restricted SSH command named `nurb-preview` on that host, with no forwarding or PTY. The owner application reads `NURB_PREVIEW_HOST` (SSH alias) and `NURB_PREVIEW_SAMPLE` (a reviewed synthetic payload fingerprint). Derive the latter in a scratch library with `publication.fingerprint(publication.payload(share.bundle(conn, row, run, values)))`. Leave both unset for ordinary libraries. Unsetting either and restarting disables remote previews. A change to the sample stops matching. Never point this at a customer library.

Run `python3 hosted/proof.py ENGINE_DIGEST TIMEOUT_SECONDS` on the test host. Use the digest in Share. Allow time for a cold boot and imports before timing out the looping part. The timeout must occur after the probe prints its marker. The next boot must see no prior scratch and return 73.2 × 16 × 4 mm. A host without KVM may use `NURB_SYNTHETIC_TCG=1` solely for these trusted synthetic fixtures. Software emulation is outside QEMU's supported security boundary for hostile guests.

## Limits and release gates

One guest per image, one virtual CPU, 1536 MiB RAM, read-only image and input disk, 128 MiB disposable scratch, no network device. The job drops privileges, with 48 processes, 128 descriptors and 16 MiB per file. The host caps input at 8 MiB, serial output at 64 KiB and wall time at 295 seconds. A separate Python process with 64 MiB and one CPU second accepts one bounded measurement after a successful guest exit. No files from the guest are mounted or served. Normal completion and timeout remove the temporary input. Check for abandoned directories after host failure.

Before accepting anything beyond test fixtures, review hardware isolation, image provenance, redistribution rights, retention after interruption, abuse limits, queueing, cost and latency. The desktop, relay and public request handler must never execute a hosted job. This test transport is not a public job service.
