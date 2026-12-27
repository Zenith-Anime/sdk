#!/usr/bin/env bash
set -euo pipefail

repo_root="$(git rev-parse --show-toplevel)"
cd "$repo_root"

echo "==> Running CI verification (ZenithAnimeSDK)..."
npm run typecheck
npm test
npm run build
npm run docs:build

if [[ -d template/node_modules ]]; then
  npm --prefix template run typecheck
  npm --prefix template test
  npm --prefix template run package
  npm --prefix template run verify
else
  echo "NOTE: Skipping template verification (template/node_modules not installed)."
fi
