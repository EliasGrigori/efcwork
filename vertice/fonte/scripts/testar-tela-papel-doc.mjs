/* v0.6.322 (D-252 a D-254): o que sai no papel e no PDF está no mesmo lugar da tela. Cada palavra de cada amostra é procurada na mesma folha, a até 4 pontos de tela.
   AMOSTRAS=a.docx,b.docx confere outras. CEL=1 no celular. */
import { comecar } from './ferramentas/base.mjs'; import { compararTelaPapel } from './ferramentas/telaPapel.mjs'; import { readFileSync } from 'node:fs';
const { p, diz, passo, abrir, comando, fim, erros } = await comecar(process.env.CEL ? {} : { w: 1500, h: 1000 });
const lista = process.env.AMOSTRAS ? process.env.AMOSTRAS.split(',') : readFileSync(new URL('./ferramentas/listas/amostras-tela-papel.txt', import.meta.url), 'utf8').trim().split('\n');
for (const f of lista) await passo(f, async () => { await abrir(`testes/amostras/${f}`, '.dc-texto', 1500); const r = await compararTelaPapel(p, comando); diz(f + ': papel igual à tela', /^ok/.test(r), r); });
diz('sem erro na página', !erros.length, erros.join(' | ').slice(0, 300)); await fim();
