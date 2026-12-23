#!/bin/bash
# Vértice Docs (0.8.19): roda vários testes do navegador em sequência e mostra uma linha por teste (e as FALHAs).
# Uso (da pasta vertice/fonte, com o dist já construído): bash scripts/ferramentas/reg.sh testar-alvos testar-faixa ...
# Dois ao mesmo tempo só com portas diferentes: PORTA=8741 bash scripts/ferramentas/reg.sh ...
cd "$(dirname "$0")/../.."
LG=$(mktemp)
for s in "$@"; do timeout 240 node scripts/_rodar.mjs $s > $LG 2>&1; echo "== $s: $(grep -E 'passaram|ok, |falha\(s\)|falhas|ok\b|FIM' $LG | grep -v '^\s*ok ' | tail -1 | cut -c1-120)"; grep -E "FALHA" $LG | head -3 | cut -c1-260; done
