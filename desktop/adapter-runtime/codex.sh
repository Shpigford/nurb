#!/bin/sh
# codex-acp applies session settings after the app server has already checked
# Git marketplaces. Disable plugins at startup so chat never asks for SSH keys.
exec "$NURB_CODEX_CLI" --disable plugins "$@"
