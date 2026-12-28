#!/bin/bash
# Prepara uma versao do mapa para ser medida: poe o interruptor de pecas e junta tudo num .js so.
# Uso: bash montar.sh <copia-do-jogo-com-node_modules> <saida.js>   (nunca no repositorio: ele altera a copia)
set -e
case "$(realpath "$1")" in /home/claude/idle*) echo 'Use uma copia, e nao o repositorio.'; exit 1;; esac
AQUI="$(cd "$(dirname "$0")" && pwd)"; COPIA="$(realpath "$1")"; SAIDA="$(realpath -m "$2")"
python3 "$AQUI/ocultar.py" "$COPIA"
sed "s#'./hoje/#'$COPIA/#" "$AQUI/adaptador-hoje.ts" > "$COPIA/adaptador-leitura.ts"
"$COPIA/node_modules/.bin/esbuild" "$COPIA/adaptador-leitura.ts" --bundle --format=iife --outfile="$SAIDA" \
  --log-level=warning --define:import.meta.env.DEV=false '--define:import.meta.env.BASE_URL="/"'
echo "pronto: $SAIDA"
