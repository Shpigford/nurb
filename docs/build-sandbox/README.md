# Fencing in the code of a design

A design is a Python program that an AI writes, or that arrives from a stranger's link. Building it runs it. This page says how a Mac fences it in, and what it would take on Windows and Linux.

## On a Mac

`engine/src/nurb/sandbox.py` holds the rules and says why each is there. Three things keep them true:

- **Closed by default.** A design reads nurb itself, its Python and packages, macOS's own libraries, the installed fonts and its own project. A new thing a build needs is a line in that file, or better, something the serve reads and hands over. The worker gets copies of nurb's settings (never the printers' logins) in `<project>.settings`, and asks the serve about the slicer.
- **One worker for each project.** What one design left in memory would be there for the next. Another project costs a new worker, about a second and a half.
- **The serve doesn't trust the worker.** The serve has the person's whole access, so `answers.py` takes only plain values from the worker, and no program, file name or slicer setting that nurb doesn't send itself.

A read nurb needs and macOS refuses is nurb's fault. The build says so, and one crash report names the function and never the file. To find such a read before a release, `desktop/scripts/first_part.py` watches the system log while it builds, and fails on any refused file it didn't plan. To watch it yourself: `log stream --style compact --predicate 'eventMessage CONTAINS "Sandbox: python"'`.

## Windows and Linux: nothing yet

Both start with what a Mac needed first: the worker takes its files and settings from the serve, and the serve doesn't trust its answers. That part is shared code and is done. What is left is the fence itself.

### Linux

| Option | What it closes | Effort | Risk |
| --- | --- | --- | --- |
| **Landlock and seccomp**, set by the worker itself through `ctypes` | Files by folder from kernel 5.13, TCP from 6.7 (ABI 4), signals and abstract sockets from 6.12 (ABI 6). seccomp closes the rest of the network and starting programs. | 1 to 2 weeks | Low. No root, no package and no setting to change. An old kernel gives less, so `capabilities` has to say what it got, and the approval question stays where files are still open. |
| bubblewrap | Everything, with its own view of the disk | 1 to 2 weeks | High. Ubuntu restricts the user namespaces it needs through AppArmor, it isn't installed everywhere, and it can't run inside some containers. |
| Flatpak or Snap as the only package | Everything, for the whole app | A month or more | High. The app starts agents and slicers outside itself, which is what these forbid. |

Landlock is the one to build. Checked on the Ubuntu 26.04 test machine: Landlock is on (ABI 8), and creating a user namespace without help is refused. Ubuntu 22.04, the oldest supported, starts at kernel 5.15, which has files only and no TCP rule, so seccomp has to close the network there.

### Windows

| Option | What it closes | Effort | Risk |
| --- | --- | --- | --- |
| **AppContainer** with no capabilities | Files, network and most system services. Windows refuses it every file that doesn't name it, so it is closed by default like the Mac. | 3 to 5 weeks | Medium. nurb's Python, its packages and the project's folders need an access rule for the container, on every install and update. Antivirus programs already dislike the bundled runtime. `multiprocessing` can't start a process this way, so the start and the pipe need their own code. |
| Restricted token at low integrity | Writing. Reading stays open. | 1 to 2 weeks | It repeats the promise this work had to correct. |
| Windows Sandbox or a virtual machine | Everything | A month or more | High. Home editions don't have it, and it is slow to start. |

AppContainer is the one to build. Starting programs needs the Job Object's process limit as well.

### Order

Linux first: it is the smaller job, it reuses the most, and it proves the shared half on a second system. Then Windows, which has more people but needs a trial on a machine with antivirus before anyone promises a date. Until then the app keeps asking before it builds someone else's part there. That question doesn't cover a part the person's own AI wrote, and the texts say so.

Sources: [Landlock](https://docs.kernel.org/userspace-api/landlock.html), [landlock(7)](https://man7.org/linux/man-pages/man7/landlock.7.html), [implementing an AppContainer](https://learn.microsoft.com/en-us/windows/win32/secauthz/implementing-an-appcontainer), [AppContainer isolation](https://learn.microsoft.com/windows/win32/secauthz/appcontainer-isolation). The efforts are estimates for one developer.
