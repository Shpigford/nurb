#!/usr/bin/env bash
# Cloudflare Workers Builds runs this from study/ on the production branch.
set -euo pipefail
cd "$(dirname "$0")"
: "${STUDY_CATALOG_BR:?Missing private Workers Builds catalog}"
node --input-type=module <<'JS'
import { brotliDecompressSync } from 'node:zlib'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'

const catalog = brotliDecompressSync(Buffer.from(process.env.STUDY_CATALOG_BR, 'base64'))
const digest = createHash('sha256').update(catalog).digest('hex')
if (!readFileSync('catalog.sha256', 'utf8').startsWith(digest + '  catalog.mjs\n')) {
  throw Error('The private catalog does not match this release.')
}
writeFileSync('catalog.mjs', catalog, { flag: 'wx', mode: 0o600 })
JS
unset STUDY_CATALOG_BR

# The rotation tests import Three from the root npm workspace.
npm ci --prefix .. --ignore-scripts --no-audit
export WRANGLER_SEND_METRICS=false
export STUDY_PORT=18944
scratch=$(mktemp -d)
wrangler=(npx --yes wrangler@4.170.0)
"${wrangler[@]}" d1 execute nurb-drawer-votes --local --persist-to "$scratch/db" --file=schema.sql
"${wrangler[@]}" dev --local --persist-to "$scratch/db" --port "$STUDY_PORT" > "$scratch/server.log" 2>&1 &
server=$!
trap 'kill "$server" 2>/dev/null || true' EXIT
curl -fsS --retry 15 --retry-connrefused --retry-delay 1 "http://localhost:$STUDY_PORT/" -o /dev/null

# Assertion details can reveal the blind answer key.
node --test *.test.mjs > "$scratch/tests.log" 2>&1 || {
  echo "Study tests failed. Run the suite locally with the private catalog."
  exit 1
}
python3 -m unittest test_backup
