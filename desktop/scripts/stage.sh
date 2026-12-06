#!/bin/sh
# Preserve the existing manual entry point while npm also works natively on Windows.
set -eu
exec node "$(dirname "$0")/stage.mjs" "$@"
