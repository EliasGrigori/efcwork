/* Vértice Docs — fotos da página de aprovação da etapa 0.8.22 (v0.6.225: soltar arquivos e CSV). Dados inventados.
   Uso: node scripts/prints-aprovacao-v06225.mjs <depois> <antes> <pasta> */
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';
import { abrirSemeado } from './layout/semente.mjs';
const [DEPOIS, ANTES, PASTA] = process.argv.slice(2);
mkdirSync(PASTA + '/fotos', { recursive: true });
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const PDF = Buffer.from('%PDF-1.4\n3 0 obj<</Type/Page/MediaBox[0 0 595 842]>>endobj\n%%EOF\n'), WORD = readFileSync(new URL('../testes/amostras/pop-teste-documento.docx', import.meta.url));
const CSV = Buffer.from('Código;Produto;Peso (kg);Colhido em;Lote\r\n001;Mamão formosa;1.234,50;22/12/2026;10-2\r\n002;"Acerola; orgânica";87,2;23/12/2026;2E10\r\n003;Mamão papaia;540;23/12/2026;11-2\r\n', 'latin1');
let feitas = 0;
async function cenas(BASE, q) {
  const { page: p, ctx } = await abrirSemeado(nav, BASE, { reduzido: true, escala: 1.5, tema: 'claro' }); p.setDefaultTimeout(5000);
  const foto = async (n, h = 800) => { await p.waitForTimeout(500); const v = p.viewportSize(); await p.screenshot({ path: `${PASTA}/fotos/${n}-${q}.png`, clip: { x: 0, y: 0, width: v.width, height: Math.min(h, v.height) } }); feitas++; };
  const soltar = (arqs, so) => p.evaluate(async ({ arqs, so }) => { const dt = new DataTransfer(); for (const [n, t, b] of arqs) { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); dt.items.add(new File([u], n, { type: t })); } const a = document.querySelector('.wk-main'); for (const e of ['dragenter', 'dragover', ...(so ? [] : ['drop'])]) a.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, { arqs: arqs.map(([n, t, b]) => [n, t, b.toString('base64')]), so });
  const ir = async (r) => { await p.goto(BASE + '#/' + r); await p.reload(); await p.waitForSelector('.wk-main'); await p.waitForTimeout(500); };
  const MW = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  await ir(''); await soltar([['x.pdf', '', PDF]], true); await foto('sobre'); await ir('');
  await soltar([['Procedimento de coleta.docx', MW, WORD]]); await p.waitForTimeout(2500); await foto('word');
  await ir(''); await soltar([['Laudo da água.pdf', 'application/pdf', PDF]]); await foto('pdf');
  await ir(''); await soltar([['Coletas de dezembro.csv', 'text/csv', CSV]]); await p.waitForTimeout(600); await foto('csv'); if (q === 'depois') { await p.click('[data-csv-abrir]'); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700); await foto('csv-aberto', 480); }
  await ir('externos'); await p.click('[data-ext-importar]'); await foto('area');
  if (q === 'depois') { await ir(''); await soltar([['Laudo da água.pdf', 'application/pdf', PDF], ['Certificado da balança.pdf', 'application/pdf', PDF], ['Coletas.csv', 'text/csv', CSV]]); await foto('fila'); }
  await ctx.close();
  const c = await abrirSemeado(nav, BASE, { w: 390, h: 844, toque: true, reduzido: true, escala: 1.5 }); await c.page.goto(BASE + '#/externos'); await c.page.waitForTimeout(500); await c.page.click('[data-ext-importar]'); await c.page.waitForTimeout(500); await c.page.screenshot({ path: `${PASTA}/fotos/cel-area-${q}.png` }); feitas++; await c.ctx.close();
}
await cenas(DEPOIS, 'depois'); await cenas(ANTES, 'antes');
await nav.close(); console.log('fotos: ' + feitas);
