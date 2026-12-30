# When something’s wrong

**The first build takes about 45 seconds.** The CAD engine is loading. It stays loaded, and changes after that are much faster.

**There’s no print time.** Install a slicer that has a profile for your printer and nozzle. If you have several, choose one in Settings. For a Flashforge Creator 5 Pro, choose Flash Studio. On Linux, put the unpacked app’s `bin` folder on your `PATH` so nurb can find `flash studio`. You can download the 3MF either way.

**You’re coming from nurb 0.x.** Your projects come across the first time the new version opens, and **Import › Folder** in the library brings over any that don’t. Old chats stay behind. The `nurb` command line and the PyPI package are gone.

**Windows says it protected your PC.** Click **More info**, check that the publisher is Josh Pigford, then **Run anyway**. There’s more help at [nurb.app/windows](https://nurb.app/windows).

**nurb stays on an old version on Linux.** The AppImage updates itself, but the `.deb` doesn’t. Install each [new .deb](https://github.com/Shpigford/nurb/releases/latest/download/nurb-linux-amd64.deb) by hand.

**Your phone doesn’t find your computer.** The phone apps ask for parts, show them in 3D and send them to the slicer on your computer. The computer does the designing. Connect a phone in **Settings > Devices**.

**You’re looking for the Android app.** There’s no public download yet. You can [build it from this repository](../android/README.md). It needs Android 9, and nurb on a computer.

Still stuck? [Open an issue](https://github.com/Shpigford/nurb/issues).
