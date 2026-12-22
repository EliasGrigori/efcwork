#!/bin/bash
# Vértice Docs (0.8.19): roda vários testes do navegador em sequência e mostra uma linha por teste (e as FALHAs).
# Uso (da pasta vertice/fonte, com o dist já construído): bash scripts/ferramentas/reg.sh testar-alvos testar-faixa ...
# Nunca rode dois ao mesmo tempo: todos usam a porta 8731.
cd "$(dirname "$0")/../.."
for s in "$@"; do timeout 240 node scripts/_rodar.mjs $s > /tmp/r1.log 2>&1; echo "== $s: $(grep -E 'passaram|ok, |falha\(s\)|falhas|ok\b|FIM' /tmp/r1.log | grep -v '^\s*ok ' | tail -1 | cut -c1-120)"; grep -E "FALHA" /tmp/r1.log | head -3 | cut -c1-260; done
