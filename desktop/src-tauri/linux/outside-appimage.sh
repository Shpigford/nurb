#!/bin/sh
# In the AppImage under the names of the tools a plugin starts by itself: links in the
# browser, and nurb:// links. A plugin can't be told what to hand them, so nurb starts the
# system's own tool for it, the way it starts everything else (src/process.rs).
exec "$APPDIR/usr/bin/nurb" --nurb-outside-appimage "${0##*/}" "$@"
