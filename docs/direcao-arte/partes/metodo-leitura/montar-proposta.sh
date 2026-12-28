#!/bin/bash
# Junta a proposta num .js para medir. Uso: montar-proposta.sh saida.js "{bando:'fusao'}"   (bando: nenhum, fusao ou tinta)
D="$(cd "$(dirname "$0")/../.." && pwd)"; B=$D/comparacao-fonte; S=$D/propostas-fonte
( cat $B/{fontes,cores,motor,pecas-base,estilo-3,estilo-4,combinada}.js $S/{entalhe,rostos,figuras,visagens,cena,chao-perigo,enxame}.js
echo ";(()=>{const d=VERSOES.A.desenha;window.desenharLeitura=(c,q,e,o)=>d(c,{...q,arte:{...$2,...(window.ARTE_X??{})}},e,o);})();" ) > "$1"
