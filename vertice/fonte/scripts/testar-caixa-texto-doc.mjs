/* Vértice Docs v0.6.121 (S1, S2 e S3 aprovadas na v0.6.120). S1: as caixas de texto e as linhas flutuantes do Word aparecem
   (na Cadeia de Custódia, a caixa "Certificado de Acreditação" no pé da folha), na tela e no Imprimir, sem mudar o número de folhas.
   S2: no celular, quando as abas da tabela somem, a aba ativa fica à vista. S3: o aviso de abrir do Word é curto e some antes.
   Falha na v0.6.120. Dados inventados (cópia anonimizada). Uso: node scripts/testar-caixa-texto-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const ARQ = new URL('../testes/amostras/doc-cadeia-texto-em-pe-teste.docx', import.meta.url).pathname;
const saida = mkdtempSync(tmpdir() + '/caixa-doc-');
const nav = await chromium.launch({ executablePath: CHROME });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const erros = [];
async function abrir(op = { viewport: { width: 1366, height: 1000 } }) {
  const ctx = await nav.newContext({ reducedMotion: 'reduce', acceptDownloads: true, ...op });
  await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
  const p = await ctx.newPage(); p.setDefaultTimeout(20000);
  p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
  return { p, ctx };
}
const { p, ctx } = await abrir();
await p.goto(BASE + '#/docx'); await p.waitForSelector('[data-abrir-word]');
const t0 = Date.now();
await p.setInputFiles('[data-word-arquivo]', ARQ);
await p.waitForSelector('.dc-texto .dc-p');
const aviso = await p.waitForSelector('.toast', { timeout: 5000 }).then((t) => t.textContent()).catch(() => '');

await caso('S3: o aviso de abrir do Word é curto (uma linha) e some em menos de 4,5 s', async () => {
  await p.waitForFunction(() => !document.querySelector('.toast:not([data-fz-fant])') || ![...document.querySelectorAll('.toast')].some((t) => /aberto do Word/.test(t.textContent)), null, { timeout: 6500 }).catch(() => {});
  const dt = Date.now() - t0;
  certo(/aberto do Word\./.test(aviso) && aviso.length < 80 && dt < 4500, JSON.stringify({ aviso, dt }));
  return `${dt} ms`;
});

await caso('S1: a caixa "Certificado de Acreditação" aparece no pé da folha, com borda, e o documento continua em 1 folha', async () => {
  await p.waitForTimeout(800);
  const r = await p.evaluate(() => {
    const cx = [...document.querySelectorAll('.dc-texto .dc-forma')].find((d) => /Certificado de Acreditação/.test(d.textContent));
    const f = document.querySelector('.dc-folha').getBoundingClientRect();
    const b = cx && cx.getBoundingClientRect();
    return { tem: !!cx, borda: cx && getComputedStyle(cx).borderTopStyle, dentro: !!b && b.top > f.top + f.height * 0.7 && b.top < f.bottom - 20, /* no pé da folha (como no Word, pode passar um pouco para a área do rodapé) */ folhas: document.querySelectorAll('.dc-folha').length, linhas: [...document.querySelectorAll('.dc-texto .dc-forma')].filter((d) => !d.textContent.trim()).length };
  });
  certo(r.tem && r.borda === 'solid' && r.dentro && r.folhas === 1 && r.linhas >= 4, JSON.stringify(r));
  return `${r.linhas} linhas`;
});

await caso('S1: o texto da caixa não conta como linha do parágrafo (a medida da folha não muda)', async () => {
  const st = await p.textContent('[data-dc-status]');
  certo(/Página 1 de 1/.test(st), st.slice(0, 60));
});

await caso('S1: Imprimir (PDF do Chrome): 1 página, com o texto da caixa', async () => {
  await p.click('.tab:has-text("Arquivo")'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await p.waitForTimeout(500);
  const arq = saida + '/i.pdf'; writeFileSync(arq, await p.pdf({ preferCSSPageSize: true, printBackground: true }));
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
  const n = Number(/Pages:\s+(\d+)/.exec(execFileSync('pdfinfo', [arq]).toString())[1]), t = execFileSync('pdftotext', [arq, '-']).toString();
  certo(n === 1 && /Certificado de Acreditação/.test(t), JSON.stringify({ n, tem: /Certificado/.test(t) }));
});

await caso('S1: Salvar como Word devolve a caixa igual (o LibreOffice mostra o texto dela)', async () => {
  await p.click('.tab:has-text("Arquivo")');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = saida + '/s.docx'; await d.saveAs(arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', saida, arq], { stdio: 'ignore', timeout: 120000 });
  const t = execFileSync('pdftotext', [saida + '/s.pdf', '-']).toString();
  certo(/Certificado de Acreditação/.test(t) && /FEPAM/.test(t), t.slice(-200));
});

await caso('S2: no celular, ao sair da tabela as abas dela somem e a aba ativa fica à vista (a barra não fica rolada para o lado)', async () => {
  const c = await abrir({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  const q = c.p;
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto');
  await q.click('.dc-texto'); await q.keyboard.type('Texto antes'); await q.keyboard.press('Enter');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await q.click('[data-q="2x2"]'); await q.waitForTimeout(500);
  if (!(await q.$('.tab:has-text("Layout da Tabela")'))) await q.click('button:has-text("Abas")').catch(() => {});
  await q.click('.tab:has-text("Layout da Tabela")'); await q.waitForTimeout(300);
  const antes = await q.$eval('nav.tabs', (n) => n.scrollLeft);
  await q.click('.dc-texto > p:first-of-type'); await q.waitForTimeout(600);
  const r = await q.evaluate(() => { const n = document.querySelector('nav.tabs'); const t = n.querySelector('.tab.active') || n.querySelector('.tab'); const a = n.getBoundingClientRect(), b = t.getBoundingClientRect(); return { aba: t.textContent, visivel: b.left >= a.left - 1 && b.right <= a.right + 1, ctx: !!n.querySelector('[data-aba-ctx]'), scroll: n.scrollLeft, largura: n.scrollWidth - n.clientWidth }; });
  await c.ctx.close();
  certo(antes > 0 && !r.ctx && r.visivel && r.scroll <= r.largura, JSON.stringify({ antes, ...r }));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
await ctx.close();
console.log(`\n${ok} de ${ok + falhas} conferências das caixas de texto, das abas e do aviso passaram.`);
await nav.close();
process.exit(falhas ? 1 : 0);
