/* Vértice Docs v0.6.215 (0.8.15c): a Linha de Assinatura completa, como no Word. Configuração da Assinatura (Instruções, Permitir
   comentários, Mostrar a data), botão direito › Assinar… (nome e rubrica desenhada; a data e "Assinado por" na linha) e
   Configuração da Assinatura… (mudar tira a assinatura). Os dados ficam no título da figura e voltam ao abrir o Word salvo.
   Não é a assinatura digital com certificado. Dados inventados. Falha na v0.6.214.
   Uso: node scripts/testar-assinatura-word-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'assinatura-word-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 400)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"] .rb-seta, .ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); await espera(500); };
const paras = () => p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => e.innerText.replace(/​/g, '').replace(/\n+$/, '')));
const estiloP = (texto, props) => p.evaluate(([t, props]) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; const c = getComputedStyle(el); return Object.fromEntries(props.map((k) => [k, c.getPropertyValue(k)])); }, [texto, props]);
async function noParagrafo(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) if (n.data.trim()) u = n; const g = document.createRange(); g.setStart(u, Math.max(0, u.data.length - 1)); g.setEnd(u, u.data.length); const b = g.getBoundingClientRect(); return { x: b.right - 1, y: b.top + b.height / 2 }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150);
}
async function escolherParagrafos(a, b) {
  await p.evaluate(([a, b]) => { const ps = [...document.querySelectorAll('.dc-texto > .dc-p')]; const x = ps.find((e) => e.textContent.includes(a)), y = ps.find((e) => e.textContent.includes(b)); const g = document.createRange(); g.setStart(x.firstChild.nodeType === 3 ? x.firstChild : x, 0); const tw = document.createTreeWalker(y, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) u = n; g.setEnd(u, u.data.length); const s = getSelection(); s.removeAllRanges(); s.addRange(g); document.querySelector('.dc-texto').focus(); }, [a, b]);
  await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); await espera(200);
}

async function salvarWord() { await aba('Arquivo'); const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]); const arq = join(pasta, `d${Date.now()}.docx`); await d.saveAs(arq); return arq; }
async function abrirWord(arq) { await aba('Arquivo'); const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]); await fc.setFiles(arq); await espera(1500); await p.waitForSelector('.dc-texto[contenteditable=true]'); }
const docPr = (x) => (/<wp:docPr\b[^>]*>/.exec(x) || [''])[0];
const dados = (x) => { const m = /title="VerticeAssinatura:([^"]*)"/.exec(docPr(x)); return m ? JSON.parse(decodeURIComponent(m[1])) : null; };
const menuNaLinha = async () => { const b = await p.locator('.dc-texto img').first().boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await espera(200); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2, { button: 'right' }); await espera(400); return p.$$eval('[role=menu] [role=menuitem], [role=menu] button', (l) => l.map((x) => x.textContent.trim())); };
const itemMenu = (t) => p.click(`[role=menu] :is([role=menuitem], button):has-text("${t}")`);

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Laudo da análise de solo aprovado.'); await p.keyboard.press('Enter'); await espera(300);

await caso('a Configuração da Assinatura tem o que o Word tem: Instruções (com o texto do Word), Permitir comentários e Mostrar a data', async () => {
  await aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.assinatura"]'); await p.waitForSelector('[data-janela-assinatura]');
  const r = await p.evaluate(() => ({ tit: document.querySelector('.janela:has([data-janela-assinatura]) h2, .janela:has([data-janela-assinatura]) .janela-tit')?.textContent || '', instr: document.querySelector('[data-campo="instrucoes"]')?.value || '', com: document.querySelector('[data-campo="comentarios"]')?.checked, data: document.querySelector('[data-campo="mostrarData"]')?.checked }));
  certo(/Antes de assinar este documento/.test(r.instr) && r.com === false && r.data === true, JSON.stringify(r));
});
let x1;
await caso('OK põe a linha; no Word salvo a figura guarda os dados (signatário, cargo, instruções, comentários) no título', async () => {
  await p.fill('[data-campo="signatario"]', 'Ana Exemplo'); await p.fill('[data-campo="cargo"]', 'Analista de Qualidade'); await p.fill('[data-campo="instrucoes"]', 'Confira os valores de pH antes de assinar.'); await p.check('[data-campo="comentarios"]');
  await p.click('.janela:has([data-janela-assinatura]) [data-janela-ok]'); await espera(800);
  x1 = xmlDe(await salvarWord(), 'word/document.xml'); const d = dados(x1);
  certo(d && d.signatario === 'Ana Exemplo' && d.cargo === 'Analista de Qualidade' && /pH/.test(d.instrucoes) && d.comentarios === true && d.mostrarData === true && !d.assinado && /descr="Linha de assinatura: Ana Exemplo/.test(docPr(x1)), JSON.stringify({ d, pr: docPr(x1).slice(0, 200) }));
});
await caso('o botão direito na linha tem Assinar… e Configuração da Assinatura… (no texto, não)', async () => {
  await aba('Página Inicial'); const l = await menuNaLinha(); await p.keyboard.press('Escape'); await espera(200);
  await noParagrafo('Laudo da análise'); const pt = await p.$('.dc-texto .dc-p'); const b = await pt.boundingBox(); await p.mouse.click(b.x + 20, b.y + 8, { button: 'right' }); await espera(400);
  const t = await p.$$eval('[role=menu] :is([role=menuitem], button)', (q) => q.map((x) => x.textContent.trim())); await p.keyboard.press('Escape');
  certo(l.some((x) => x.startsWith('Assinar')) && l.some((x) => x.startsWith('Configuração da Assinatura')) && !t.some((x) => x.startsWith('Assinar')), JSON.stringify({ l: l.slice(0, 4), t: t.slice(0, 4) }));
});
let alt0;
await caso('Assinar… mostra as instruções e o Propósito (a linha permite comentários) e pede o nome', async () => {
  alt0 = Number((/<wp:extent cx="\d+" cy="(\d+)"/.exec(x1) || [])[1]);
  await menuNaLinha(); await itemMenu('Assinar'); await p.waitForSelector('[data-janela-assinar]'); await espera(300);
  const r = await p.evaluate(() => ({ instr: document.querySelector('[data-assinar-instrucoes]').textContent, prop: !!document.querySelector('[data-assinar-comentario]'), nome: document.querySelector('[data-asn="nome"]').value }));
  certo(/pH/.test(r.instr) && r.prop && r.nome === 'Ana Exemplo', JSON.stringify(r));
});
await caso('desenhar a rubrica e Assinar: a linha fica maior com a assinatura, a data e "Assinado por"', async () => {
  const c = await p.locator('.asn-corpo canvas').first().boundingBox();
  await p.mouse.move(c.x + 30, c.y + c.height * 0.6); await p.mouse.down(); for (let i = 0; i < 16; i++) await p.mouse.move(c.x + 30 + i * 12, c.y + c.height * 0.6 + Math.sin(i / 2) * 22, { steps: 2 }); await p.mouse.up(); await espera(300);
  await p.fill('[data-assinar-comentario]', 'Aprovo o laudo'); await p.click('[data-asn="pronto"]'); await espera(1200);
  const x = xmlDe(await salvarWord(), 'word/document.xml'), d = dados(x), alt1 = Number((/<wp:extent cx="\d+" cy="(\d+)"/.exec(x) || [])[1]);
  certo(alt1 > alt0 + 12700 * 10 && d && d.assinado && d.assinado.nome === 'Ana Exemplo' && d.assinado.comentario === 'Aprovo o laudo' && /^\d{4}-/.test(d.assinado.data) && /descr="Assinado por Ana Exemplo/.test(docPr(x)), JSON.stringify({ alt0, alt1, d: d && d.assinado, pr: docPr(x).slice(0, 160) }));
});
let arq;
await caso('a linha assinada volta ao abrir o Word salvo (o botão direito ainda tem Configuração da Assinatura)', async () => {
  arq = await salvarWord(); await abrirWord(arq); await aba('Página Inicial');
  const l = await menuNaLinha(); await p.keyboard.press('Escape');
  certo(l.some((x) => x.startsWith('Configuração da Assinatura')), l.slice(0, 4).join('|'));
});
await caso('Configuração da Assinatura… na linha assinada: mudar o cargo tira a assinatura, como no Word', async () => {
  await menuNaLinha(); await itemMenu('Configuração da Assinatura'); await p.waitForSelector('[data-janela-assinatura]');
  const ant = await p.$eval('[data-campo="cargo"]', (e) => e.value);
  await p.fill('[data-campo="cargo"]', 'Coordenadora de Qualidade'); await p.click('.janela:has([data-janela-assinatura]) [data-janela-ok]'); await espera(900);
  const x = xmlDe(await salvarWord(), 'word/document.xml'), d = dados(x), n = (x.match(/VerticeAssinatura:/g) || []).length;
  certo(ant === 'Analista de Qualidade' && d && d.cargo === 'Coordenadora de Qualidade' && !d.assinado && n === 1 && /descr="Linha de assinatura: Ana Exemplo, Coordenadora/.test(docPr(x)), JSON.stringify({ ant, d, n }));
});
await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await nav.close(); srv.fechar();
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
process.exit(falhas ? 1 : 0);
