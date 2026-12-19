#!/usr/bin/env bash
# Instala ng-m3 do registro npm e compila o exemplo mínimo do zero.
# Uso: bash examples/formulario-minimo/run-example.sh  (de qualquer diretório)
set -euo pipefail

SELF_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$SELF_DIR"
npm install
npm run build

echo "OK: exemplo compilado em $SELF_DIR/dist/formulario-minimo/browser"
