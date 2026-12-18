#!/bin/bash
# Run from a clean test checkout on x86_64 Ubuntu. Only runtime files enter the guest.
set -euo pipefail
cd "$(dirname "$0")"
root=$(mktemp -d)
trap 'rm -rf "$root"' EXIT
chmod 755 "$root"
mkdir -p "$root"/{dev,proc,tmp,lib64,bin,lib}
cd ../engine
uv sync --frozen --no-dev --no-install-project --managed-python
python=.venv/bin/python
cp -r "$("$python" -c 'import sys; print(sys.base_prefix)')" "$root/python"
cp -r .venv/lib/python*/site-packages "$root/packages"
cp -r src/nurb "$root/packages/"
cp /usr/bin/busybox "$root/bin/"
cp -L /lib64/ld-linux-x86-64.so.2 "$root/lib64/"
# Copy the shared libraries actually used by the pinned native stack.
PYTHONPATH=src "$python" - <<'PY' | while read -r lib; do cp -L "$lib" "$root/lib/$(objdump -p "$lib" | awk '/SONAME/ {print $2}')"; done
from nurb import builder, db, share, materialize
import sqlite3, ssl
print(*sorted({r.split()[-1] for r in open('/proc/self/maps') if '/usr/lib/' in r and '.so' in r}), sep='\n')
PY
cd ../hosted
cp guest.py "$root/"
cat > "$root/init" <<'SH'
#!/bin/busybox sh
/bin/busybox mount -t proc proc /proc
/bin/busybox mount -t tmpfs -o size=128m,nosuid,nodev,mode=1777 tmpfs /tmp
export PYTHONPATH=/packages HOME=/tmp NURB_HOME=/tmp/db OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=1
if /python/bin/python3 -B /guest.py; then
    echo NURB_SUCCESS
else
    echo NURB_FAILED
fi
/bin/busybox poweroff -f
SH
chmod +x "$root/init"
mksquashfs "$root" "$root.sqfs" -noappend -all-root -no-progress -processors 2 -comp lz4 -e __pycache__
mv "$root.sqfs" engine.sqfs
