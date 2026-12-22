/* Vértice Docs (0.8.19): serve o dist de agora (porta 8731) e o de antes (porta 8732, env ANTES = pasta dist da versão no ar)
   e roda um script de fotos das páginas de aprovação (scripts/prints-aprovacao-*.mjs) com os dois endereços.
   Uso (da pasta vertice/fonte): ANTES=<dist de antes> node scripts/ferramentas/rodar-prints.mjs scripts/prints-aprovacao-vX.mjs <pasta de saída> */
import { spawn } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { servir } from '../servirPasta.mjs';
const FONTE = join(dirname(fileURLToPath(import.meta.url)), '../..');
const a = await servir(join(FONTE, 'dist'), 8731);
const b = await servir(process.env.ANTES, 8732);
const c = spawn('node', [process.argv[2], 'http://localhost:8731/', 'http://localhost:8732/', ...process.argv.slice(3)], { stdio: ['ignore', 'pipe', 'pipe'], cwd: FONTE });
c.stdout.on('data', (d) => process.stdout.write(d)); c.stderr.on('data', (d) => process.stdout.write(String(d).split('\n').filter((l) => !/proxy|google|gvt1|host|Allowed|Read tool/.test(l)).join('\n')));
c.on('close', (s) => { a.fechar(); b.fechar(); process.exit(s); });
