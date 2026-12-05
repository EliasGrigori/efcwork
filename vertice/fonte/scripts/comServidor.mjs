/* Vértice Docs (v0.6.138): roda scripts de teste com o servidor da pasta aberto só durante eles (tudo em primeiro plano).
   Uso: node scripts/comServidor.mjs <pasta> <porta> <script1> [script2 ...]   (cada script recebe http://localhost:<porta>/) */
import { spawn } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const [pasta, porta, ...scripts] = process.argv.slice(2);
const srv = await servir(pasta, Number(porta));
let falhou = 0;
for (const s of scripts) {
  const t0 = Date.now();
  /* spawn (não spawnSync): o servidor mora neste processo e precisa responder enquanto o teste roda */
  const r = await new Promise((ok) => { let out = ''; const c = spawn('node', [`scripts/${s}.mjs`, `http://localhost:${porta}/`]); const t = setTimeout(() => c.kill(), 560000); c.stdout.on('data', (d) => { out += d; }); c.stderr.on('data', (d) => { out += d; }); c.on('close', (status) => { clearTimeout(t); ok({ status, out }); }); });
  const linhas = r.out.split('\n').filter((l) => /FALHA|passaram|^\d+ de \d+|ok:|falh| ok, /.test(l));
  console.log(`=== ${s} (${Math.round((Date.now() - t0) / 1000)} s)\n` + linhas.slice(-4).join('\n'));
  if (r.status) falhou++;
}
srv.fechar();
process.exit(falhou ? 1 : 0);
