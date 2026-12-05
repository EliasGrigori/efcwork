/* Vértice Docs v0.6.145 (0.7.5b): Revisão › Controle e Alterações, como no Word (W298 a W308): Controlar Alterações (o digitado
   fica inserido e o apagado fica excluído, com o nome), Exibir para Revisão (Marcação Simples com a barra; clicar na barra mostra
   tudo; Todas as Marcações; Original), Anterior e Próxima, Aceitar e Rejeitar (esta e todas), Painel de Revisão, Opções (o nome),
   o .docx do Word (w:ins, w:del, w:trackRevisions; o LibreOffice lê as alterações) e abrir um Word com alterações (texto,
   formatação e parágrafo). Falha na v0.6.144. Uso: node scripts/testar-alteracoes-doc.mjs <endereço ou pasta> */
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
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; try { localStorage.setItem('efcdocs.autor', 'Ana Lima'); } catch { /* */ } });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'alteracoes-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
async function salvarWord() {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  const arq = join(pasta, `a${Date.now()}.docx`); await d.saveAs(arq); await aba('Revisão'); return arq;
}
async function abrirWord(arq) {
  await aba('Arquivo');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(arq); await espera(1500); await p.waitForSelector('.dc-texto'); await aba('Revisão');
}
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const modo = async (m) => { await p.click('.ribbon [data-cx="exibirRevDoc"]'); await p.click(`[data-valor="revisao.exibir|${m}"]`); await espera(400); };
const visivel = () => p.$eval('.dc-texto', (e) => e.innerText.replace(/​/g, ''));
const revs = () => p.$$eval('.dc-texto .dc-rev', (l) => l.map((x) => [x.getAttribute('data-rev'), x.textContent, x.getAttribute('data-rev-autor'), getComputedStyle(x).display, getComputedStyle(x).textDecorationLine]));
async function posDe(w) {
  return p.evaluate((w) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + w.length); const q = g.getBoundingClientRect(); return { x: q.left, y: q.top + q.height / 2, x2: q.right }; } } return null; }, w);
}
const pressionado = (cmd) => p.$eval(`.ribbon [data-cmd="${cmd}"]`, (b) => b.getAttribute('aria-pressed') === 'true' || b.classList.contains('on'));

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto'); await p.keyboard.type('Cloro residual de 1,2 mg/L na saída.'); await p.keyboard.press('Enter');
await p.keyboard.type('Coleta feita pela equipe da manhã.'); await espera(500);
await aba('Revisão');

await caso('a aba Revisão tem Controle (Controlar Alterações, Exibir para Revisão, Mostrar Marcação, Painel de Revisão) e Alterações (Aceitar, Rejeitar, Anterior, Próxima)', async () => {
  const tem = await p.$$eval('.ribbon [data-cmd], .ribbon [data-menu-faixa], .ribbon [aria-label]', (l) => l.map((b) => b.getAttribute('data-cmd') || b.getAttribute('data-menu-faixa') || b.getAttribute('aria-label')));
  const quer = ['revisao.controlar', 'mostrarMarcacaoDoc', 'revisao.painel', 'revisao.aceitar', 'revisao.rejeitar', 'revisao.alteracaoAnterior', 'revisao.alteracaoProxima'];
  const combo = !!(await p.$('.ribbon [data-cx="exibirRevDoc"]'));
  certo(quer.every((q) => tem.includes(q)) && combo, JSON.stringify({ falta: quer.filter((q) => !tem.includes(q)), combo }));
});

await caso('Controlar Alterações liga (botão aceso); o texto digitado fica marcado como inserido, com o nome; em Todas as Marcações aparece sublinhado', async () => {
  await botao('revisao.controlar'); await espera(400);
  const aceso = await pressionado('revisao.controlar');
  const r = await posDe('saída'); await p.mouse.click(r.x2 + 1, r.y); await p.keyboard.type(' tratada'); await espera(500);
  await modo('todas');
  const l = await revs();
  certo(aceso && l.some((x) => x[0] === 'ins' && x[1] === ' tratada' && x[2] === 'Ana Lima' && x[4] === 'underline'), JSON.stringify({ aceso, l }));
});

await caso('apagar com o controle ligado não tira o texto: fica excluído (riscado em Todas as Marcações); o cursor anda para trás', async () => {
  const r = await posDe('1,2'); await p.mouse.click(r.x2, r.y); await espera(150);
  for (let i = 0; i < 3; i++) await p.keyboard.press('Backspace');
  await p.keyboard.type('0,8'); await espera(500);
  const l = await revs(), txt = await visivel();
  certo(l.some((x) => x[0] === 'del' && x[1] === '1,2' && x[4] === 'line-through') && l.some((x) => x[0] === 'ins' && x[1] === '0,8') && /de 0,81,2 mg\/L|de 1,20,8 mg\/L/.test(txt.replace(/\s+/g, ' ')), JSON.stringify({ l, txt: txt.slice(0, 80) }));
});

await caso('Marcação Simples: o excluído some, o inserido fica como texto comum e a barra vermelha aparece na margem; clicar na barra mostra todas', async () => {
  await modo('simples');
  const txt = (await visivel()).replace(/\s+/g, ' '), barras = await p.$$eval('.dc-texto .dc-rev-barra', (l) => l.length);
  const ins = (await revs()).find((x) => x[0] === 'ins');
  await p.click('.dc-texto .dc-rev-barra'); await espera(400);
  const depois = await p.$eval('.ribbon [data-cx="exibirRevDoc"]', (b) => b.textContent);
  certo(/de 0,8 mg\/L na saída tratada\./.test(txt) && barras >= 1 && ins && ins[4] === 'none' && /Todas as Marcações/.test(depois), JSON.stringify({ txt: txt.slice(0, 80), barras, ins, depois }));
});

await caso('Original: mostra o texto de antes (o inserido some, o excluído volta normal)', async () => {
  await modo('original');
  const txt = (await visivel()).replace(/\s+/g, ' ');
  await modo('todas');
  certo(/Cloro residual de 1,2 mg\/L na saída\./.test(txt), txt.slice(0, 80));
});

let arq;
await caso('Salvar como Word: w:trackRevisions no settings.xml, w:ins e w:del (w:delText) com o autor', async () => {
  arq = await salvarWord();
  const d = xmlDe(arq, 'word/document.xml'), s = xmlDe(arq, 'word/settings.xml');
  certo(/<w:trackRevisions\/>/.test(s) && /<w:ins w:id="\d+" w:author="Ana Lima" w:date="[^"]+"><w:r><w:t xml:space="preserve">0,8<\/w:t><\/w:r><\/w:ins>/.test(d) && /<w:del w:id="\d+" w:author="Ana Lima"[^>]*><w:r><w:delText xml:space="preserve">1,2<\/w:delText><\/w:r><\/w:del>/.test(d), d.slice(d.indexOf('<w:body>'), d.indexOf('<w:body>') + 500));
});

await caso('o LibreOffice abre o Word salvo e acha as alterações controladas (3 regiões: duas inserções e uma exclusão)', async () => {
  execFileSync('soffice', ['--headless', '--convert-to', 'odt', '--outdir', pasta, arq], { stdio: 'ignore', timeout: 120000 });
  const cont = py(`import sys,zipfile
print(zipfile.ZipFile(sys.argv[1]).read('content.xml').decode('utf8'))`, arq.replace(/\.docx$/, '.odt'));
  const reg = (cont.match(/<text:changed-region\b/g) || []).length, ins = (cont.match(/<text:insertion\b/g) || []).length, del = (cont.match(/<text:deletion\b/g) || []).length;
  certo(reg === 3 && ins === 2 && del === 1 && /Ana Lima/.test(cont), JSON.stringify({ reg, ins, del }));
});

await caso('Próxima e Anterior escolhem as alterações em ordem', async () => {
  const r = await posDe('Cloro'); await p.mouse.click(r.x, r.y); await espera(150);
  await botao('revisao.alteracaoProxima'); await espera(200);
  const a = await p.evaluate(() => String(getSelection()));
  await botao('revisao.alteracaoProxima'); await espera(200);
  const b = await p.evaluate(() => String(getSelection()));
  await botao('revisao.alteracaoAnterior'); await espera(200);
  const c = await p.evaluate(() => String(getSelection()));
  certo(['1,2', '0,8'].includes(a) && a !== b && c === a, JSON.stringify({ a, b, c }));
});

await caso('Aceitar (e avançar) o excluído tira o texto; Rejeitar o inserido tira o inserido', async () => {
  await p.click('.dc-texto'); const r = await posDe('Cloro'); await p.mouse.click(r.x, r.y); await espera(150);
  await botao('revisao.alteracaoProxima'); await espera(200);
  if (await p.evaluate(() => String(getSelection())) !== '1,2') { await botao('revisao.alteracaoProxima'); await espera(200); }
  const qual = await p.evaluate(() => String(getSelection()));
  await botao('revisao.aceitar'); await espera(400);
  const l1 = await revs();
  certo(qual === '1,2' && !l1.some((x) => x[1] === '1,2'), JSON.stringify({ qual, l1 }));
  const r2 = await posDe('tratada'); await p.mouse.click(r2.x + 4, r2.y); await espera(150);
  await p.click('.ribbon [data-menu-faixa="rejeitarDoc"]'); await p.click('.rb-lista-it[data-cmd="revisao.rejeitarEsta"]'); await espera(400);
  const txt = (await visivel()).replace(/\s+/g, ' '), l2 = await revs();
  certo(/de 0,8 mg\/L na saída\./.test(txt) && !l2.some((x) => /tratada/.test(x[1])) && l2.length === 1, JSON.stringify({ txt: txt.slice(0, 60), l2 }));
});

await caso('Painel de Revisão: lista a alteração com o nome; Aceitar no painel deixa o texto comum', async () => {
  await botao('revisao.painel'); await p.waitForSelector('[data-painel-revisao]');
  const itens = await p.$$eval('[data-pr-item]', (l) => l.map((x) => x.getAttribute('data-pr-item') + ':' + x.textContent));
  await p.click('[data-pr-item="ins"] [data-pr-aceitar]'); await espera(400);
  const depois = await revs(), total = await p.$eval('[data-pr-total]', (e) => e.textContent);
  await botao('revisao.painel');
  certo(itens.length === 1 && /Ana Lima/.test(itens[0]) && /0,8/.test(itens[0]) && depois.length === 0 && total === '0', JSON.stringify({ itens, depois, total }));
});

await caso('Opções de Controle de Alterações: o nome novo vai nas próximas alterações', async () => {
  await p.click('.ribbon [aria-label="Controle: mais opções"]'); await p.waitForSelector('[data-janela-opcoes-rev]');
  await p.fill('[data-janela-opcoes-rev] [data-campo="nome"]', 'Rui Melo'); await p.click('[data-janela-ok]'); await espera(300);
  const r = await posDe('manhã'); await p.mouse.click(r.x2 + 1, r.y); await p.keyboard.type(' cedo'); await espera(500);
  const l = await revs();
  certo(l.some((x) => x[0] === 'ins' && x[1] === ' cedo' && x[2] === 'Rui Melo'), JSON.stringify(l));
});

await caso('desligar o Controlar Alterações: o que se digita não fica marcado', async () => {
  await botao('revisao.controlar'); await espera(300);
  const r = await posDe('Coleta'); await p.mouse.click(r.x, r.y); await p.keyboard.type('Nova '); await espera(400);
  const l = await revs();
  certo(!(await pressionado('revisao.controlar')) && !l.some((x) => /Nova/.test(x[1])), JSON.stringify(l));
});

await caso('abrir um Word com alterações de texto, formatação e parágrafo: aparecem; Aceitar Todas deixa o texto final e a formatação nova', async () => {
  const fonte = await salvarWord();
  const arq2 = join(pasta, 'com-alteracoes.docx');
  py(`import sys,zipfile,re
src,dst=sys.argv[1],sys.argv[2]
zi=zipfile.ZipFile(src); zo=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED)
for n in zi.namelist():
  d=zi.read(n)
  if n=='word/document.xml':
    t=d.decode('utf8')
    extra='<w:p><w:pPr><w:jc w:val="center"/><w:pPrChange w:id="51" w:author="Bia"><w:pPr/></w:pPrChange></w:pPr><w:r><w:t xml:space="preserve">Lote </w:t></w:r><w:ins w:id="52" w:author="Bia" w:date="2026-12-05T09:00:00Z"><w:r><w:t>A12</w:t></w:r></w:ins><w:del w:id="53" w:author="Bia" w:date="2026-12-05T09:00:00Z"><w:r><w:delText>A11</w:delText></w:r></w:del><w:r><w:rPr><w:b/><w:rPrChange w:id="54" w:author="Bia"><w:rPr/></w:rPrChange></w:rPr><w:t xml:space="preserve"> conforme</w:t></w:r></w:p>'
    t=t.replace('<w:body>','<w:body>'+extra,1); d=t.encode('utf8')
  zo.writestr(n,d)
zo.close()`, fonte, arq2);
  await abrirWord(arq2); await modo('todas');
  const antes = await revs();
  await p.click('.ribbon [data-menu-faixa="aceitarDoc"]'); await p.click('.rb-lista-it[data-cmd="revisao.aceitarTodas"]'); await espera(500);
  const arq3 = await salvarWord(), d = xmlDe(arq3, 'word/document.xml');
  const p1 = d.slice(d.indexOf('<w:body>'), d.indexOf('</w:p>') + 6);
  certo(antes.some((x) => x[0] === 'ins' && x[1] === 'A12') && antes.some((x) => x[0] === 'del' && x[1] === 'A11') && /Lote A12/.test(p1) && !/A11|w:ins|w:del|rPrChange|pPrChange/.test(p1) && /<w:b\/>/.test(p1) && /<w:jc w:val="center"\/>/.test(p1), p1.slice(0, 400));
});

await caso('Rejeitar Todas num Word com alterações volta o texto e a formatação de antes', async () => {
  await abrirWord(join(pasta, 'com-alteracoes.docx'));
  await p.click('.ribbon [data-menu-faixa="rejeitarDoc"]'); await p.click('.rb-lista-it[data-cmd="revisao.rejeitarTodas"]'); await espera(500);
  const arq4 = await salvarWord(), d = xmlDe(arq4, 'word/document.xml');
  const p1 = d.slice(d.indexOf('<w:body>'), d.indexOf('</w:p>') + 6);
  certo(/A11/.test(p1) && !/A12|w:ins|w:del|rPrChange|pPrChange|<w:b\/>|<w:jc/.test(p1), p1.slice(0, 400));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
