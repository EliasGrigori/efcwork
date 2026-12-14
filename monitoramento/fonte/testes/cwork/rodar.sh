#!/bin/sh
# Roda os testes do Cwork que carregam o Monitoramento (os que usam MON_DIR) contra a montagem atual (dist/).
# Uso: sh testes/cwork/rodar.sh <pasta projeto do Cwork (efcwork/projeto)> <arquivo de saída>
CW=$1; OUT=$2; RAIZ=$(cd "$(dirname "$0")/../.." && pwd); : > "$OUT"
(cd "$CW" && python3 -I tools/montar.py >/dev/null)
for f in $(grep -l "MON_DIR" "$CW"/tools/testes/*.js); do t=$(basename "$f" .js)
  o=$(cd "$CW" && MON_DIR="$RAIZ/dist" NODE_PATH=${NODE_PATH:-$(npm root -g)} timeout 300 node "$f" 2>&1); s=$?
  n=$(echo "$o" | grep -c "^  ok "); fl=$(echo "$o" | grep -c "FALHA"); u=$(echo "$o" | grep -i -E "falha|tudo ok" | tail -1)
  echo "$t | saída $s | $n ok marcados, $fl FALHA | $u" >> "$OUT"; done
echo "$(grep -c "" "$OUT") testes; $(grep -c "saída 0 | .* 0 FALHA" "$OUT") sem falha" >> "$OUT"
