@echo on
set HOME=
set USERPROFILE=C:\Users\ordinary
set LOCALAPPDATA=C:\Users\ordinary\AppData\Local
set APPDATA=C:\Users\ordinary\AppData\Roaming
set TEMP=C:\Users\ordinary\AppData\Local\Temp
set TMP=%TEMP%
set UV_CACHE_DIR=%LOCALAPPDATA%\uv-cache
set UV_PYTHON_INSTALL_DIR=%LOCALAPPDATA%\uv-python
set UV_TOOL_DIR=
set UV_LINK_MODE=%2
mkdir %TEMP%
robocopy %1\engine C:\Users\ordinary\nurb-%2\engine /E /XD .venv .git /NFL /NDL /NJH /NJS
copy %1\README.md C:\Users\ordinary\nurb-%2\ 
cd /d C:\Users\ordinary\nurb-%2\engine
whoami
%3 sync --locked --managed-python --python cpython-3.13-windows-x86_64 2>&1
.venv\Scripts\python.exe tests\trial\warm.py 2>&1
