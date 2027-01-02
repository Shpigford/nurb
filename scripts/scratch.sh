
# Sourced by the scripts that start nurb from a checkout, with the folder in $scratch. nurb then never sees the person's settings,
# printers, library or accounts. With $own set, from --own-settings, only the library is a scratch one.
export NURB_HOME="${NURB_HOME:-$scratch/home}"
if [ -n "${own:-}" ]; then
  echo "nurb: YOUR OWN settings, printers and accounts, with the library in $NURB_HOME"
else
  # uv, npm and Rust keep what they downloaded before.
  export UV_CACHE_DIR="${UV_CACHE_DIR:-$HOME/.cache/uv}" npm_config_cache="${npm_config_cache:-$HOME/.npm}"
  export CARGO_HOME="${CARGO_HOME:-$HOME/.cargo}" RUSTUP_HOME="${RUSTUP_HOME:-$HOME/.rustup}"
  export UV_PYTHON_INSTALL_DIR="${UV_PYTHON_INSTALL_DIR:-${XDG_DATA_HOME:-$HOME/.local/share}/uv/python}"
  export HOME="$scratch/user" XDG_CONFIG_HOME="$scratch/config"
  mkdir -p "$HOME" "$XDG_CONFIG_HOME"
  echo "nurb: scratch settings and home folder in $scratch, library in $NURB_HOME (--own-settings takes your own settings)"
fi
