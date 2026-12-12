#!/usr/bin/env bash
# Builda, empacota e compila o exemplo mínimo do zero.
# Uso: bash examples/formulario-minimo/run-example.sh  (a partir da raiz do repo)
set -euo pipefail

SELF_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$SELF_DIR/../.." && pwd)"

cd "$ROOT"
npx nx run core:build-publishable

rm -f "$SELF_DIR"/israelclucena-core-*.tgz
(cd "$ROOT/dist/libs/core" && npm pack --pack-destination "$SELF_DIR")

cd "$SELF_DIR"
npm install
npm run build

echo "OK: exemplo compilado em $SELF_DIR/dist/formulario-minimo/browser"
