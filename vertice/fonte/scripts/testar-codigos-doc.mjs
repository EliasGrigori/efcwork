/* Vértice Docs v0.6.153 (0.7.6e): códigos de campo como no Word (Alt+F9, Shift+F9, F11 e Shift+F11, Editar Campo, Ctrl+F11 e Ctrl+Shift+F11,
   Ctrl+Shift+F9) e Referências › Índice de Autoridades (Marcar Citação, Marcar Todas, Inserir e Atualizar Tabela); o .docx (TA, TOA, w:fldLock).
   Falha na v0.6.152. Uso: node scripts/testar-codigos-doc.mjs <endereço ou pasta> */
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
const pasta = mkdtempSync(join(tmpdir(), 'codigos-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 400)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); await espera(500); };
const paras = () => p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => e.innerText.replace(/​/g, '').replace(/\n+$/, ''))); /* o que se vê (o escondido não conta) */
const visiveis = (sel) => p.$$eval(sel, (l) => l.filter((e) => e.offsetParent !== null || e.getClientRects().length).map((e) => e.textContent));
async function cursorNoFim(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto > .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, u = null; while ((n = tw.nextNode())) if (n.data.trim() && !n.parentElement.closest('.dc-cod,.dc-ilha-i')) u = n; const g = document.createRange(); g.setStart(u, u.data.length - 1); g.setEnd(u, u.data.length); const b = g.getBoundingClientRect(); return { x: b.right - 1, y: b.top + b.height / 2 }; }, t);
  if (!r) throw new Error('sem ' + t);
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150);
}
async function escolher(palavra) {
  await p.evaluate((w) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { const i = n.data.indexOf(w); if (i >= 0) { const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + w.length); const s = getSelection(); s.removeAllRanges(); s.addRange(g); el.focus(); return; } } }, palavra);
  await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); await espera(150);
}
const noInicio = async () => { await p.click('.dc-texto'); await p.keyboard.press('Control+Home'); await espera(150); };
const escolhido = () => p.evaluate(() => { const s = document.querySelector('.dc-texto .ProseMirror-selectednode'); return s ? s.textContent : getSelection().toString(); });
const ano = String(new Date().getFullYear());
const hoje = () => { const d = new Date(); return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear(); };
const campo = async (codigo) => { await aba('Inserir'); await menu('partesRapidasDoc', 'inserir.campoWord'); await p.waitForSelector('[data-janela-campo]'); if (codigo) await p.selectOption('[data-campo="codigo"]', codigo); await p.click('[data-janela-ok]'); await espera(500); };

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('A Lei 8.078/90 protege o consumidor.'); await p.keyboard.press('Enter');
await p.keyboard.type('Emitido em: '); await campo(); await p.keyboard.type(' de '); await campo('NUMPAGES');
await p.click('.dc-texto'); await cursorNoFim('Emitido em'); await p.keyboard.press('Enter');
await p.keyboard.type('Conforme a Lei 8.078/90, o prazo é de 30 dias.'); await p.keyboard.press('Enter');
await p.keyboard.type('A Súmula 297 do STJ se aplica aos bancos.'); await p.keyboard.press('Enter'); await espera(300);

await caso('Referências tem o grupo Índice de Autoridades; Partes Rápidas tem os comandos dos campos', async () => {
  await aba('Referências'); const r = await p.$$eval('.ribbon [data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd')));
  await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="partesRapidasDoc"]'); const m = await p.$$eval('.rb-lista-it[data-cmd]', (l) => l.map((b) => b.getAttribute('data-cmd'))); await p.keyboard.press('Escape');
  const precisa = ['campos.editar', 'campos.alternarTodos', 'campos.desvincular', 'campos.travar', 'campos.destravar', 'campos.proximo', 'campos.anterior'];
  certo(['referencias.marcarCitacao', 'referencias.indiceAutoridades', 'referencias.atualizarAutoridades'].every((x) => r.includes(x)) && precisa.every((x) => m.includes(x)), JSON.stringify({ r: r.filter((x) => /utorid|Citacao/.test(x)), m }));
});

await caso('Alt+F9 mostra o código de todos os campos no lugar do resultado; de novo, volta', async () => {
  await noInicio(); await p.keyboard.press('Alt+F9'); await espera(300);
  const cods = await visiveis('.dc-texto .dc-cod:not(.dc-cod-oculto)'), t = (await paras())[1];
  await p.keyboard.press('Alt+F9'); await espera(300);
  const depois = await visiveis('.dc-texto .dc-cod:not(.dc-cod-oculto)'), t2 = (await paras())[1];
  certo(JSON.stringify(cods) === JSON.stringify(['{ DATE \\@ "dd/MM/yyyy" }', '{ NUMPAGES }']) && !t.includes(hoje()) && !depois.length && t2 === `Emitido em: ${hoje()} de 1`, JSON.stringify({ cods, t, depois, t2 }));
});

await caso('F11 escolhe o próximo campo e Shift+F11 o anterior; Shift+F9 mostra o código só do escolhido', async () => {
  await noInicio(); await p.keyboard.press('F11'); await espera(200); const a = await escolhido();
  await p.keyboard.press('F11'); await espera(200); const b = await escolhido();
  await p.keyboard.press('Shift+F11'); await espera(200); const c = await escolhido();
  await p.keyboard.press('Shift+F9'); await espera(300); const cods = await visiveis('.dc-texto .dc-cod:not(.dc-cod-oculto)');
  await p.keyboard.press('Shift+F9'); await espera(300); const depois = await visiveis('.dc-texto .dc-cod:not(.dc-cod-oculto)');
  certo(a === hoje() && b === '1' && c === hoje() && JSON.stringify(cods) === JSON.stringify(['{ DATE \\@ "dd/MM/yyyy" }']) && !depois.length, JSON.stringify({ a, b, c, cods, depois }));
});

await caso('Editar Campo: o código troca e o resultado se refaz (só o ano)', async () => {
  await noInicio(); await p.keyboard.press('F11'); await espera(200);
  await aba('Inserir'); await menu('partesRapidasDoc', 'campos.editar'); await p.waitForSelector('[data-janela-editar-campo]');
  const antes = await p.inputValue('[data-campo="codigo"]');
  await p.fill('[data-campo="codigo"]', 'DATE \\@ "yyyy"'); await p.click('[data-janela-ok]'); await espera(700);
  const t = (await paras())[1];
  certo(antes === 'DATE \\@ "dd/MM/yyyy"' && t === `Emitido em: ${ano} de 1`, JSON.stringify({ antes, t }));
});

await caso('Ctrl+F11 trava: o F9 não muda o resultado; Ctrl+Shift+F11 destrava e o F9 volta a mudar', async () => {
  await noInicio(); await p.keyboard.press('F11'); await espera(200); await p.keyboard.press('Control+F11'); await espera(300);
  await aba('Inserir'); await menu('partesRapidasDoc', 'campos.editar'); await p.waitForSelector('[data-janela-editar-campo]');
  await p.fill('[data-campo="codigo"]', 'DATE \\@ "dd/MM/yyyy"'); await p.click('[data-janela-ok]'); await espera(500);
  await p.keyboard.press('F9'); await espera(500); const travado = (await paras())[1];
  await noInicio(); await p.keyboard.press('F11'); await espera(200); await p.keyboard.press('Control+Shift+F11'); await espera(300);
  await p.keyboard.press('F9'); await espera(600); const solto = (await paras())[1];
  certo(travado === `Emitido em: ${ano} de 1` && solto === `Emitido em: ${hoje()} de 1`, JSON.stringify({ travado, solto }));
});

await caso('Ctrl+Shift+F9 desvincula: o campo vira texto comum e o Alt+F9 não mostra mais ele', async () => {
  await noInicio(); await p.keyboard.press('F11'); await p.keyboard.press('F11'); await espera(200);
  await p.keyboard.press('Control+Shift+F9'); await espera(400);
  await p.keyboard.press('Alt+F9'); await espera(300); const cods = await visiveis('.dc-texto .dc-cod:not(.dc-cod-oculto)'); const t = (await paras())[1];
  await p.keyboard.press('Alt+F9'); await espera(300);
  certo(JSON.stringify(cods) === JSON.stringify(['{ DATE \\@ "dd/MM/yyyy" }']) && t.endsWith(' de 1'), JSON.stringify({ cods, t }));
});

await caso('Marcar Citação: a longa e a abreviada, categoria Estatutos, Marcar Todas pega as 2 vezes; a Súmula em Casos', async () => {
  await aba('Referências'); await escolher('Lei 8.078/90'); await botao('referencias.marcarCitacao'); await p.waitForSelector('[data-janela-marcar-citacao]');
  const pre = await p.inputValue('[data-campo="longa"]');
  await p.fill('[data-campo="longa"]', 'Lei n. 8.078, de 11 de setembro de 1990 (Código de Defesa do Consumidor)'); await p.fill('[data-campo="curta"]', 'Lei 8.078/90'); await p.selectOption('[data-campo="categoria"]', '2');
  await p.click('[data-citacao-todas]'); await espera(500);
  await escolher('Súmula 297 do STJ'); await botao('referencias.marcarCitacao'); await p.waitForSelector('[data-janela-marcar-citacao]');
  const ja = await p.$$eval('[data-campo="marcadas"] option', (l) => l.map((o) => o.textContent));
  await p.click('[data-janela-ok]'); await espera(500);
  const t = await paras();
  certo(pre === 'Lei 8.078/90' && JSON.stringify(ja) === '["Lei 8.078/90"]' && !t.some((x) => /TA\b/.test(x)), JSON.stringify({ pre, ja, t }));
});

await caso('com o ¶ ligado as marcas TA aparecem entre chaves; desligado somem', async () => {
  await aba('Página Inicial'); await botao('exibir.marcas'); await espera(300);
  const com = await visiveis('.dc-texto .dc-cod-oculto');
  await botao('exibir.marcas'); await espera(300);
  const sem = await visiveis('.dc-texto .dc-cod-oculto');
  certo(com.length === 3 && /TA \\l "Lei n\. 8\.078/.test(com[0]) && /TA \\s "Lei 8\.078\/90"/.test(com[1]) && /\\c 1/.test(com[2]) && !sem.length, JSON.stringify({ com, sem: sem.length }));
});

await caso('Inserir Índice de Autoridades (Todas): Casos e Estatutos em ordem, com pontinhos e a página', async () => {
  await cursorNoFim('aos bancos.'); await p.keyboard.press('Enter');
  await aba('Referências'); await botao('referencias.indiceAutoridades'); await p.waitForSelector('[data-janela-indice-autoridades]');
  await p.click('[data-janela-ok]'); await espera(1000);
  const l = await p.$$eval('.dc-sumario .dc-p', (x) => x.map((e) => e.textContent.replace(/​/g, '')));
  const pontos = await p.$$eval('.dc-sumario [data-lider="dot"]', (x) => x.length);
  certo(JSON.stringify(l) === JSON.stringify(['Casos', 'Súmula 297 do STJ1', 'Estatutos', 'Lei n. 8.078, de 11 de setembro de 1990 (Código de Defesa do Consumidor)1']) && pontos === 2, JSON.stringify({ l, pontos }));
});

await caso('Atualizar Tabela: a lei citada de novo na folha 2 entra como "1, 2"', async () => {
  await cursorNoFim('aos bancos.'); await p.keyboard.press('Enter'); await p.keyboard.press('Control+Enter');
  await p.keyboard.type('Ver de novo a Lei 8.078/90 neste anexo.'); await espera(400);
  await escolher('Lei 8.078/90 neste'); await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowLeft');
  await botao('referencias.marcarCitacao'); await p.waitForSelector('[data-janela-marcar-citacao]');
  await p.selectOption('[data-campo="marcadas"]', '0'); await p.click('[data-janela-ok]'); await espera(800);
  await botao('referencias.atualizarAutoridades'); await espera(1000);
  const l = await p.$$eval('.dc-sumario .dc-p', (x) => x.map((e) => e.textContent.replace(/​/g, '')));
  certo(l[3] === 'Lei n. 8.078, de 11 de setembro de 1990 (Código de Defesa do Consumidor)1, 2', JSON.stringify(l));
});

let arq;
await caso('Salvar como Word: TA \\l e TA \\s, os campos TOA por categoria (\\h \\c \\p) e o campo desvinculado virou texto', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  arq = join(pasta, 'codigos.docx'); await d.saveAs(arq);
  const x = xmlDe(arq, 'word/document.xml'), est = xmlDe(arq, 'word/styles.xml');
  const ta = (x.match(/TA \\l/g) || []).length, tas = (x.match(/TA \\s "Lei 8\.078\/90" </g) || []).length;
  certo(ta === 2 && tas === 2 && /TOA \\h \\c "1" \\p/.test(x) && /TOA \\h \\c "2" \\p/.test(x) && !/NUMPAGES/.test(x) && /DATE \\@/.test(x) && !/fldLock/.test(x) && /w:val="table of authorities"/.test(est) && /w:val="toa heading"/.test(est), JSON.stringify({ ta, tas }));
});

await caso('o LibreOffice abre: o índice de autoridades está no PDF', async () => {
  const r = py(`import subprocess,sys,glob,tempfile
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
t=subprocess.run(['pdftotext',f[0],'-'],capture_output=True,text=True).stdout if f else 'SEM PDF'
print('OK' if ('Estatutos' in t and 'Súmula 297 do STJ' in t and 'Casos' in t) else 'FALTA '+t[:300].replace('\\n',' '))`, arq);
  certo(r === 'OK', r);
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
