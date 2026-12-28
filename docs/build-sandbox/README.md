# Fencing in the code of a design

A design is a Python program that an AI writes, or that arrives from a stranger's link. Building it runs it. This page says how a Mac and Linux fence it in, and what it would take on Windows.

## On a Mac

`engine/src/nurb/sandbox.py` holds the rules and says why each is there. Three things keep them true:

- **Closed by default.** A design reads nurb itself, its Python and packages, macOS's own libraries, the installed fonts and its own project. A new thing a build needs is a line in that file, or better, something the serve reads and hands over. The worker gets copies of nurb's settings (never the printers' logins) in `<project>.settings`, and asks the serve about the slicer.
- **One worker for each project.** What one design left in memory would be there for the next. Another project costs a new worker, about a second and a half.
- **The serve doesn't trust the worker.** The serve has the person's whole access, so `answers.py` takes only plain values from the worker, and no program, file name or slicer setting that nurb doesn't send itself.

A read nurb needs and macOS refuses is nurb's fault. The build says so, and one crash report names the function and never the file. To find such a read before a release, `desktop/scripts/first_part.py` watches the system log while it builds, and fails on any refused file it didn't plan. To watch it yourself: `log stream --style compact --predicate 'eventMessage CONTAINS "Sandbox: python"'`.

## On Linux

The same three things hold, with the same folders, in the same file. Landlock closes the files and seccomp the network, other programs and the calls that go around both. The worker puts them up itself, without root, a package or a setting.

- **Which kernels.** Landlock came with 5.13. Ubuntu 22.04 starts at 5.15. Its first versions leave some things about files open, and seccomp closes those, so every version holds the same. Where a kernel has no Landlock, or it is switched off, a design builds as it did before, and `sandbox.walled()` says so to everything that asks.
- **One thread.** Landlock holds the thread that asks for it and every one that starts later, but none that is there already. numpy starts some as it loads, so the worker loads it with one (`ONE_THREAD` in `engine_run.py`). `confine` refuses when there are more, and then nothing builds.
- **Folders, not names.** Landlock opens a folder that exists. So all of a project's folders are made before the worker settles in, and the serve empties the project's folder and never replaces it.
- **Calls by number.** `CALLS` has the number of each call on x86_64 and aarch64, and a test compares them with the system's own headers. A call newer than the list is answered as an older kernel would.
- **Copying a file** also copies its rights and its times. Those calls do nothing and say it went well, because Python would fail the whole copy otherwise.

**The second kind** is for the programs that build code for an Uno or a Nano (`sandbox.behind`, `walled("program")`). They have to start each other, so they may start what is in their kit and nothing else. A small Python with one thread puts these walls up and then becomes the program, so whatever that starts is inside them too.

The pretend week and the reader for makers' pages use the same file. The week has everything loaded before it starts, so it gets a short list of calls and no file at all.

What was compared before building it:

| Option | What it closes | Effort | Risk |
| --- | --- | --- | --- |
| **Landlock and seccomp**, set by the worker itself through `ctypes` | Files by folder from kernel 5.13, TCP from 6.7 (ABI 4), signals and abstract sockets from 6.12 (ABI 6). seccomp closes the rest of the network and starting programs. | 1 to 2 weeks | Low. No root, no package and no setting to change. An old kernel gives less, so `capabilities` has to say what it got, and the approval question stays where files are still open. |
| bubblewrap | Everything, with its own view of the disk | 1 to 2 weeks | High. Ubuntu restricts the user namespaces it needs through AppArmor, it isn't installed everywhere, and it can't run inside some containers. |
| Flatpak or Snap as the only package | Everything, for the whole app | A month or more | High. The app starts agents and slicers outside itself, which is what these forbid. |

## Windows: nothing yet

It starts with what a Mac needed first: the worker takes its files and settings from the serve, and the serve doesn't trust its answers. That part is shared code and is done. What is left is the fence itself.

| Option | What it closes | Effort | Risk |
| --- | --- | --- | --- |
| **AppContainer** with no capabilities | Files, network and most system services. Windows refuses it every file that doesn't name it, so it is closed by default like the Mac. | 3 to 5 weeks | Medium. nurb's Python, its packages and the project's folders need an access rule for the container, on every install and update. Antivirus programs already dislike the bundled runtime. `multiprocessing` can't start a process this way, so the start and the pipe need their own code. |
| Restricted token at low integrity | Writing. Reading stays open. | 1 to 2 weeks | It repeats the promise this work had to correct. |
| Windows Sandbox or a virtual machine | Everything | A month or more | High. Home editions don't have it, and it is slow to start. |

AppContainer is the one to build. Starting programs needs the Job Object's process limit as well.

It needs a trial on a machine with antivirus before anyone promises a date. Until then the app keeps asking before it builds someone else's part there. That question doesn't cover a part the person's own AI wrote, and the texts say so.

Sources: [Landlock](https://docs.kernel.org/userspace-api/landlock.html), [landlock(7)](https://man7.org/linux/man-pages/man7/landlock.7.html), [implementing an AppContainer](https://learn.microsoft.com/en-us/windows/win32/secauthz/implementing-an-appcontainer), [AppContainer isolation](https://learn.microsoft.com/windows/win32/secauthz/appcontainer-isolation). The efforts are estimates for one developer.
