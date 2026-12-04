/* Vértice Docs v0.6.132 (0.7.3b): Inserir › Símbolo (galeria e Mais Símbolos), espaço e hífen não separáveis, hífen opcional,
   Data e Hora (texto ou campo que atualiza) e Linha de Assinatura, como no Word (W179, W180, W185 a W188). Falha na v0.6.131.
   Confere a tela, o Imprimir, o Word salvo, o LibreOffice e a volta do Word. Dados inventados. Uso: node scripts/testar-simbolos-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'simbolos-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const menuItem = async (m, sel) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await espera(200); await p.click(sel); await espera(500); };
const paragrafo = (k) => p.$eval(`.dc-texto > :nth-child(${k})`, (e) => e.textContent);
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `s${Date.now()}.docx`); await d.saveAs(arq); return arq;
}
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const hoje = new Date(), porExtenso = `${hoje.getDate()} de ${MESES[hoje.getMonth()]} de ${hoje.getFullYear()}`;
const curta = `${String(hoje.getDate()).padStart(2, '0')}/${String(hoje.getMonth() + 1).padStart(2, '0')}/${hoje.getFullYear()}`;

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');

await caso('a aba Inserir tem Texto (Linha de Assinatura, Data e Hora) e Símbolos (Símbolo)', async () => {
  await aba('Inserir');
  const r = { ass: !!(await p.$('.ribbon [data-cmd="inserir.assinatura"]')), data: !!(await p.$('.ribbon [data-cmd="inserir.dataHora"]')), sim: !!(await p.$('.ribbon [data-menu-faixa="simboloDoc"]')) };
  certo(r.ass && r.data && r.sim, JSON.stringify(r));
});

await caso('QUANDO escolhe ° na galeria do Símbolo, O APP DEVE pôr o grau onde está o cursor', async () => {
  await p.click('.dc-texto'); await p.keyboard.type('Temperatura: 25'); /* o clique volta o cursor ao texto (a aba Inserir ficou com o foco no caso de cima) */
  await aba('Inserir'); await menuItem('simboloDoc', '[data-simbolo="°"]');
  await p.keyboard.type('C');
  const t = await paragrafo(1);
  certo(t === 'Temperatura: 25°C', JSON.stringify(t));
});

await caso('Mais Símbolos: a seta da categoria Setas e o travessão dos Caracteres Especiais', async () => {
  await p.keyboard.press('Enter'); await p.keyboard.type('Entrada ');
  await aba('Inserir'); await menuItem('simboloDoc', '.rb-lista [data-cmd="inserir.maisSimbolos"]');
  await p.selectOption('[data-janela-simbolo] [data-campo="categoria"]', 'Setas');
  await p.click('[data-janela-simbolo] [data-simbolo="→"]'); await p.click('[data-janela-simbolo] [data-inserir]'); await espera(300);
  await p.click('[data-janela-simbolo] [data-aba="especiais"]'); await p.click('[data-janela-simbolo] [data-especial="—"]'); await p.click('[data-janela-simbolo] [data-inserir]'); await espera(300);
  const aberta = !!(await p.$('[data-janela-simbolo]'));
  await p.click('[data-janela-simbolo-fechar]'); await espera(300);
  await p.keyboard.type(' saída');
  const t = await paragrafo(2);
  certo(t === 'Entrada →— saída' && aberta, JSON.stringify({ t, aberta }));
});

await caso('Ctrl+Shift+Espaço põe espaço não separável e Ctrl+Shift+- o hífen não separável; o hífen opcional vem da janela', async () => {
  await p.keyboard.press('Enter'); await p.keyboard.type('POP'); await p.keyboard.press('Control+Shift+Minus'); await p.keyboard.type('007');
  await p.keyboard.press('Control+Shift+Space'); await p.keyboard.type('Rev. 3 ampli');
  await aba('Inserir'); await menuItem('simboloDoc', '.rb-lista [data-cmd="inserir.maisSimbolos"]');
  await p.click('[data-janela-simbolo] [data-aba="especiais"]'); await p.click('[data-janela-simbolo] [data-especial="­"]'); await p.click('[data-janela-simbolo] [data-inserir]'); await espera(200);
  await p.click('[data-janela-simbolo-fechar]'); await espera(300);
  await p.keyboard.type('ficação');
  const t = await paragrafo(3);
  certo(t === 'POP‑007 Rev. 3 ampli­ficação', JSON.stringify(t));
});

await caso('Data e Hora sem atualizar: o texto da data no formato escolhido', async () => {
  await p.keyboard.press('Enter'); await p.keyboard.type('Emitido em ');
  await aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.dataHora"]'); await espera(400);
  await p.click(`[data-janela-data] [data-formato="d 'de' MMMM 'de' yyyy"]`); await p.click('[data-janela-ok]'); await espera(400);
  const t = await paragrafo(4);
  certo(t === 'Emitido em ' + porExtenso, JSON.stringify({ t, porExtenso }));
});

await caso('Data e Hora com "Atualizar automaticamente": vira campo DATE (o Word atualiza ao abrir)', async () => {
  await p.keyboard.press('End'); await p.keyboard.press('Enter'); await p.keyboard.type('Impresso em ');
  await aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.dataHora"]'); await espera(400);
  await p.click('[data-janela-data] [data-formato="dd/MM/yyyy"]'); await p.check('[data-janela-data] [data-campo="atualizar"]'); await p.click('[data-janela-ok]'); await espera(400);
  const t = await paragrafo(5), campo = await p.$('.dc-texto > :nth-child(5) [data-ilha="w:fldSimple"]');
  certo(t === 'Impresso em ' + curta && !!campo, JSON.stringify({ t, campo: !!campo }));
});

await caso('Linha de Assinatura: a janela pede o signatário e o cargo e põe a linha (imagem com X, linha, nome e cargo)', async () => {
  await p.keyboard.press('End'); await p.keyboard.press('Enter');
  await aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.assinatura"]'); await espera(400);
  await p.fill('[data-janela-assinatura] [data-campo="signatario"]', 'Ana Exemplo');
  await p.fill('[data-janela-assinatura] [data-campo="cargo"]', 'Analista de Qualidade');
  await p.click('[data-janela-ok]'); await espera(900);
  const im = await p.$eval('.dc-texto img.dc-img', (i) => ({ alt: i.alt, w: Math.round(parseFloat(i.style.width)), h: Math.round(parseFloat(i.style.height)) })).catch(() => null);
  certo(im && /Ana Exemplo/.test(im.alt) && /Analista de Qualidade/.test(im.alt) && im.w > 150 && im.w < 260 && im.h > 40, JSON.stringify(im));
  return JSON.stringify(im);
});

await caso('Imprimir: o grau, a seta, a data e a assinatura vão juntos', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.imprimir"]'); await espera(500);
  const r = await p.evaluate(() => { const g = document.querySelector('.dc-imprimir'); return { t: g.textContent, img: g.querySelectorAll('img').length }; });
  await p.evaluate(() => dispatchEvent(new Event('afterprint')));
  certo(/25°C/.test(r.t) && /→—/.test(r.t) && r.t.includes(porExtenso) && r.img === 1, JSON.stringify({ img: r.img, t: r.t.slice(0, 200) }));
});

await caso('SE salvo como Word: noBreakHyphen, softHyphen e o espaço não separável; o campo DATE; a imagem da assinatura; o LibreOffice mostra a data', async () => {
  const arq = await salvarWord();
  const r = py(`import sys,zipfile,re,docx
z=zipfile.ZipFile(sys.argv[1]); x=z.read('word/document.xml').decode()
d=docx.Document(sys.argv[1])
print('<w:noBreakHyphen/>' in x, '<w:softHyphen/>' in x, '\\u00a0Rev.' in x, bool(re.search(r'w:instr=" DATE \\\\@ &quot;dd/MM/yyyy&quot; "',x)), len(d.inline_shapes), 'Ana Exemplo' in x)`, arq);
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const pdf = execFileSync('pdftotext', [arq.replace(/\.docx$/, '.pdf'), '-']).toString();
  certo(r === 'True True True True 1 True' && pdf.includes(porExtenso) && pdf.includes('25°C'), r + ' | ' + pdf.slice(0, 200).replace(/\s+/g, ' '));
  return r;
});

await caso('o Word salvo volta para o Vértice com os mesmos caracteres (hífen não separável e opcional, espaço não separável)', async () => {
  const arq = await salvarWord();
  const q = await ctx.newPage(); q.setDefaultTimeout(20000);
  await q.goto(BASE + '#/docx'); await q.waitForSelector('[data-abrir-word]');
  await q.setInputFiles('[data-word-arquivo]', arq);
  await q.waitForSelector('.dc-texto .dc-p'); await q.waitForTimeout(1500);
  const t = await q.$eval('.dc-texto > :nth-child(3)', (e) => e.textContent);
  await q.close();
  certo(t === 'POP‑007 Rev. 3 ampli­ficação', JSON.stringify(t));
});

await caso('[Segurança] o mesmo documento aberto em outra aba fica só para ler: o Símbolo não muda o texto', async () => {
  await espera(800);
  const q = await ctx.newPage(); q.setDefaultTimeout(15000);
  await q.goto(p.url()); await q.waitForSelector('.dc-texto');
  await q.waitForFunction(() => document.querySelector('.dc-texto').getAttribute('contenteditable') === 'false', null, { timeout: 10000 });
  const antes = await q.$eval('.dc-texto', (e) => e.textContent);
  await q.click('.tab:has-text("Inserir")'); await q.click('.ribbon [data-menu-faixa="simboloDoc"]').catch(() => {}); await q.click('[data-simbolo="±"]').catch(() => {}); await q.waitForTimeout(400);
  const depois = await q.$eval('.dc-texto', (e) => e.textContent);
  await q.close();
  certo(antes === depois, 'mudou');
});

await caso('celular 390 px: a janela Símbolo cabe na tela e os símbolos têm 44 px', async () => {
  const c = await nav.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
  await c.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
  const q = await c.newPage(); q.setDefaultTimeout(15000);
  await q.goto(BASE + '#/docx'); await q.click('[data-novo=docx]'); await q.waitForSelector('.dc-texto'); await q.click('.dc-texto');
  await q.click('button:has-text("Abas")'); await q.click('.tab:has-text("Inserir")');
  await q.evaluate(() => { const r = document.querySelector('.ribbon'); if (r) r.scrollLeft = r.scrollWidth; });
  await q.click('.ribbon [data-menu-faixa="simboloDoc"]'); await q.click('.rb-lista [data-cmd="inserir.maisSimbolos"]'); await q.waitForTimeout(500);
  const r = await q.evaluate(() => { const j = document.querySelector('[data-janela-simbolo]').closest('.janela, [role=dialog]') || document.querySelector('[data-janela-simbolo]'); const b = j.getBoundingClientRect(), s = document.querySelector('[data-janela-simbolo] [data-simbolo]').getBoundingClientRect(); return { esq: Math.round(b.left), dir: Math.round(b.right), s: Math.round(Math.min(s.width, s.height)) }; });
  await c.close();
  certo(r.esq >= 0 && r.dir <= 390 && r.s >= 44, JSON.stringify(r));
});

await caso('sem erro na página', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });

await nav.close();
console.log(`\n${ok} de ${ok + falhas} conferências dos Símbolos, da Data e da Assinatura passaram.`);
process.exit(falhas ? 1 : 0);
