/* Roda a suíte do Monitoramento: testes/unidade (node) e testes/app (navegador). Uso: node testes/rodar.mjs [filtro]
   Sai com código 1 se algum teste falhar. DIST=<pasta> testa outra montagem. */
import fs from 'node:fs'; import path from 'node:path';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..'), filtro = process.argv[2] || '';
let ok = 0, falhas = 0; const lin = [];
for (const pasta of ['unidade', 'app']) for (const f of fs.readdirSync(path.join(RAIZ, 'testes', pasta)).filter(f => /^[ua]_.*\.mjs$/.test(f) && f.includes(filtro)).sort()) {
  const lista = (await import(path.join(RAIZ, 'testes', pasta, f))).default;
  for (const t of lista) { const t0 = Date.now(); try { await t.f(); ok++; lin.push('  ok     ' + pasta + '/' + f + ' · ' + t.nome + ' (' + ((Date.now() - t0) / 1000).toFixed(1) + ' s)'); }
    catch (e) { falhas++; lin.push('  FALHA  ' + pasta + '/' + f + ' · ' + t.nome + ': ' + String(e.message || e).split('\n')[0]); } console.log(lin[lin.length - 1]); }
}
console.log((falhas ? 'COM FALHA' : 'TUDO OK') + ' · ' + ok + ' ok, ' + falhas + ' falha(s)'); process.exit(falhas ? 1 : 0);
