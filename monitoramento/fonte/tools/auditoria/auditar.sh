#!/bin/sh
# Roda as cinco auditorias do Método Sabiá na montagem atual (dist/) e aplica a trava contra a v0.7.34.
# A rapidez é medida lado a lado (v0.7.34 e a nova, alternando, 2 rodadas cada), porque o tempo da máquina muda de uma sessão para outra.
# Uso: PALAVRAS=<lista do dono, fora do projeto> sh tools/auditoria/auditar.sh <pasta de saída>
# A pasta de saída é apagada antes (resultado velho não aprova); auditoria que quebra deixa a medida faltando, e a trava barra.
set -e; RAIZ=$(cd "$(dirname "$0")/../.." && pwd); OUT=${1:-/tmp/auditoria}; rm -rf "$OUT"; mkdir -p "$OUT"
[ -n "$PALAVRAS" ] && [ -f "$PALAVRAS" ] || { echo "falta PALAVRAS (lista do dono, fora do projeto)"; exit 2; }
VER=$(sed -n "s/^const VERSAO = '\([0-9.]*\)';.*/\1/p" "$RAIZ/src/versao.js")
python3 -I "$RAIZ/tools/auditoria/alvo.py" "$RAIZ/dist" /tmp/mon-alvo
python3 -I "$RAIZ/tools/auditoria/alvo.py" "$RAIZ/dist" /tmp/mon-base && cp "$RAIZ/docs/linha-de-base/v0.7.34/index.html" /tmp/mon-base/index.html
python3 -I "$RAIZ/tools/auditoria/alvo.py" /tmp/mon-base /tmp/mon-base2 && rm -rf /tmp/mon-base && mv /tmp/mon-base2 /tmp/mon-base
for porta in 8761 8762; do if curl -s -o /dev/null "http://127.0.0.1:$porta/"; then echo "a porta $porta já está em uso: pare o outro servidor"; exit 2; fi; done
(cd /tmp/mon-alvo && python3 -m http.server 8761 --bind 127.0.0.1 >/dev/null 2>&1 & echo $! > /tmp/mon-alvo.pid)
(cd /tmp/mon-base && python3 -m http.server 8762 --bind 127.0.0.1 >/dev/null 2>&1 & echo $! > /tmp/mon-base.pid); sleep 1
curl -s http://127.0.0.1:8761/ | grep -q "const VERSAO = '$VER'" || { echo "o servidor da 8761 não serve a v$VER"; exit 2; }
curl -s http://127.0.0.1:8762/ | grep -q "const VERSAO = '0.7.34'" || { echo "o servidor da 8762 não serve a v0.7.34"; exit 2; }
cd "$RAIZ"; sed 's#8761#8762#' tools/auditoria/rapidez.config.json > /tmp/rapidez-base.json
node scripts/sabia/auditoria-visual.mjs tools/auditoria/visual.config.json "$OUT" >"$OUT/visual.log" 2>&1 || echo "a auditoria visual saiu com erro (ver visual.log)"
for i in 1 2; do
  node scripts/sabia/auditoria-rapidez.mjs /tmp/rapidez-base.json "$OUT/rapidez-base-$i" >"$OUT/rapidez-base-$i.log" 2>&1 || echo "rapidez da base, rodada $i, saiu com erro"
  node scripts/sabia/auditoria-rapidez.mjs tools/auditoria/rapidez.config.json "$OUT/rapidez-$i" >"$OUT/rapidez-$i.log" 2>&1 || echo "rapidez, rodada $i, saiu com erro"
done
kill $(cat /tmp/mon-alvo.pid) $(cat /tmp/mon-base.pid) 2>/dev/null || true
python3 -I scripts/sabia/varredura-sensivel.py dist --palavras "$PALAVRAS" > "$OUT/sensivel.txt" 2>&1 || true
python3 -I tools/auditoria/trava.py "$OUT" | tee "$OUT/trava.txt"
