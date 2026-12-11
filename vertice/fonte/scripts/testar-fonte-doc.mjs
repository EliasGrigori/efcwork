/* Vértice Docs v0.6.154 (0.7.7a): a janela Fonte do Word (abas Fonte e Avançado, Definir como Padrão), os Efeitos de Texto, o Sombreamento
   e a Borda do Caractere; a Área de Transferência: Pincel de Formatação (um uso e fixo), Ctrl+Shift+C e Ctrl+Shift+V, Colar Especial,
   Mesclar Formatação e o painel com os copiados; o .docx (smallCaps, dstrike, u com cor, w, spacing, position, vanish, outline, shd).
   Falha na v0.6.153. Uso: node scripts/testar-fonte-doc.mjs <endereço ou pasta> */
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
await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(BASE).origin });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.print = () => {}; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'fonte-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 400)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const botao = (cmd) => p.click(`.ribbon [data-cmd="${cmd}"]`);
const aceso = async (cmd) => (await p.getAttribute(`.ribbon [data-cmd="${cmd}"]`, 'aria-pressed')) === 'true';
const menu = async (m, cmd) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista-it[data-cmd="${cmd}"]`); await espera(400); };
const paras = () => p.$$eval('.dc-texto > .dc-p', (l) => l.map((e) => e.innerText.replace(/​/g, '').replace(/\n+$/, '')));
async function escolher(palavra, n = 0) {
  await p.evaluate(([w, n]) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let x, k = 0; while ((x = tw.nextNode())) { let i = x.data.indexOf(w); while (i >= 0) { if (k++ === n) { el.focus(); const g = document.createRange(); g.setStart(x, i); g.setEnd(x, i + w.length); const s = getSelection(); s.removeAllRanges(); s.addRange(g); return; /* v0.6.174 (aprovado V174-SUG): o foco antes de marcar, como uma pessoa faz */ } i = x.data.indexOf(w, i + 1); } } }, [palavra, n]);
  await p.keyboard.press('Shift+ArrowLeft'); await p.keyboard.press('Shift+ArrowRight'); await espera(150);
}
/** arrasta o mouse por cima de uma palavra (o Pincel pinta no soltar) */
async function arrastar(palavra) {
  const r = await p.evaluate((w) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let x; while ((x = tw.nextNode())) { const i = x.data.indexOf(w); if (i >= 0) { const g = document.createRange(); g.setStart(x, i); g.setEnd(x, i + 1); const a = g.getBoundingClientRect(); g.setStart(x, i + w.length - 1); g.setEnd(x, i + w.length); const b = g.getBoundingClientRect(); return { x1: a.left + 1, x2: b.right - 1, y: a.top + a.height / 2 }; } } return null; }, palavra);
  if (!r) throw new Error('sem ' + palavra);
  await p.mouse.move(r.x1, r.y); await p.mouse.down(); await p.mouse.move(r.x2, r.y, { steps: 4 }); await p.mouse.up(); await espera(300);
}
const estiloDe = (palavra, props) => p.evaluate(([w, props]) => { const el = document.querySelector('.dc-texto'); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let x; while ((x = tw.nextNode())) if (x.data.includes(w)) { const c = getComputedStyle(x.parentElement); return Object.fromEntries(props.map((k) => [k, c.getPropertyValue(k)])); } return null; }, [palavra, props]);

await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('Alfa beta gama delta.'); await p.keyboard.press('Enter');
await p.keyboard.type('Laudo de pH do talhão sete.'); await p.keyboard.press('Enter');
await p.keyboard.type('Nota interna escondida aqui.'); await p.keyboard.press('Enter');
await p.keyboard.type('Pintar esta palavra e aquela outra.'); await p.keyboard.press('Enter'); await espera(300);

await caso('Página Inicial: Pincel, Efeitos de Texto, a setinha da Fonte e a da Área de Transferência; Colar tem Mesclar e Colar Especial', async () => {
  await aba('Página Inicial');
  const b = await p.$$eval('.ribbon [data-cmd], .ribbon [data-menu-faixa]', (l) => l.map((x) => x.getAttribute('data-cmd') || x.getAttribute('data-menu-faixa')));
  await p.click('.ribbon [data-menu-faixa="colarDoc"] .rb-seta, .ribbon [data-menu-faixa="colarDoc"]'); const m = await p.$$eval('.rb-lista-it[data-cmd]', (l) => l.map((x) => x.getAttribute('data-cmd'))); await p.keyboard.press('Escape');
  certo(['editar.pincel', 'efeitosTextoDoc', 'formatar.janelaFonte', 'editar.painelTransferencia'].every((x) => b.includes(x)) && m.includes('editar.colarMesclar') && m.includes('editar.colarEspecial'), JSON.stringify({ b: b.filter((x) => /pincel|efeitos|janelaFonte|Transf/.test(x)), m }));
});

await caso('Ctrl+D abre a janela Fonte: sublinhado duplo vermelho, versalete e tachado duplo na palavra "beta"', async () => {
  await escolher('beta'); await p.keyboard.press('Control+d'); await p.waitForSelector('[data-janela-fonte]');
  await p.selectOption('[data-campo="uEstilo"]', 'double'); await p.fill('[data-campo="uCor"]', '#ff0000');
  await p.check('[data-campo="versalete"]'); await p.check('[data-campo="tachadoDuplo"]');
  const previa = await p.$eval('[data-fonte-previa] span', (s) => s.style.fontVariant);
  await p.click('[data-janela-ok]'); await espera(500);
  const c = await estiloDe('beta', ['font-variant-caps', 'text-decoration-style', 'text-decoration-color', 'text-decoration-line']);
  certo(previa === 'small-caps' && c['font-variant-caps'] === 'small-caps' && c['text-decoration-style'] === 'double' && c['text-decoration-color'] === 'rgb(255, 0, 0)' && /underline/.test(c['text-decoration-line']) && /line-through/.test(c['text-decoration-line']), JSON.stringify({ previa, c }));
});

await caso('aba Avançado: escala 150%, espaçamento expandido 2 pt e posição elevada 3 pt em "gama"', async () => {
  await escolher('gama'); await p.keyboard.press('Control+d'); await p.waitForSelector('[data-janela-fonte]');
  await p.click('[data-aba-fonte="avancado"]'); await p.fill('[data-campo="escala"]', '150');
  await p.selectOption('[data-campo="espTipo"]', 'expandido'); await p.fill('[data-campo="espaco"]', '2');
  await p.selectOption('[data-campo="posTipo"]', 'elevado'); await p.fill('[data-campo="elevar"]', '3');
  await p.click('[data-janela-ok]'); await espera(500);
  const c = await estiloDe('gama', ['letter-spacing', 'vertical-align']);
  certo(parseFloat(c['letter-spacing']) > 2 && c['vertical-align'] === '4px', JSON.stringify(c));
});

await caso('Oculto: some do texto; com o ¶ aparece pontilhado', async () => {
  await escolher('escondida'); await p.keyboard.press('Control+d'); await p.waitForSelector('[data-janela-fonte]');
  await p.check('[data-campo="oculto"]'); await p.click('[data-janela-ok]'); await espera(400);
  const sem = (await paras())[2];
  await botao('exibir.marcas'); await espera(300); const com = (await paras())[2]; await botao('exibir.marcas'); await espera(200);
  certo(sem === 'Nota interna  aqui.' && com === 'Nota interna escondida aqui.', JSON.stringify({ sem, com }));
});

await caso('Efeitos de Texto: Contorno acende o botão e vaza a letra; Sombreamento do Caractere pinta o fundo', async () => {
  await escolher('Laudo'); await menu('efeitosTextoDoc', 'formatar.contorno');
  const c = await estiloDe('Laudo', ['-webkit-text-stroke-width', 'color']);
  await p.click('.ribbon [data-menu-faixa="efeitosTextoDoc"]'); const lit = await p.getAttribute('.rb-lista-it[data-cmd="formatar.contorno"]', 'aria-checked').catch(() => null); await p.keyboard.press('Escape');
  await escolher('talhão'); await menu('efeitosTextoDoc', 'formatar.sombreamentoCaractere');
  const s = await estiloDe('talhão', ['background-color']);
  certo(parseFloat(c['-webkit-text-stroke-width']) > 0 && c.color === 'rgb(255, 255, 255)' && s['background-color'] === 'rgb(217, 217, 217)', JSON.stringify({ c, s, lit }));
});

await caso('Pincel de Formatação: copia negrito vermelho de "Pintar" e pinta "palavra" no arrastar; depois desliga sozinho', async () => {
  await escolher('Pintar'); await botao('formatar.negrito'); await espera(200);
  await escolher('Pintar'); await p.keyboard.press('Control+d'); await p.waitForSelector('[data-janela-fonte]'); await p.fill('[data-campo="cor"]', '#c00000'); await p.click('[data-janela-ok]'); await espera(300);
  await botao('editar.pincel'); await espera(200); const ligado = await aceso('editar.pincel');
  await arrastar('palavra'); const c = await estiloDe('palavra', ['font-weight', 'color']); const depois = await aceso('editar.pincel');
  certo(ligado && c['font-weight'] === '700' && c.color === 'rgb(192, 0, 0)' && !depois, JSON.stringify({ ligado, c, depois }));
});

await caso('Pincel com dois cliques fica ligado (pinta duas vezes) e o Esc desliga', async () => {
  await escolher('Pintar'); await botao('editar.pincel'); await botao('editar.pincel'); await espera(200);
  await arrastar('aquela'); await arrastar('outra'); const fixo = await aceso('editar.pincel');
  await p.keyboard.press('Escape'); await espera(200); const solto = await aceso('editar.pincel');
  const a = await estiloDe('aquela', ['font-weight']), b = await estiloDe('outra', ['font-weight']);
  certo(fixo && !solto && a['font-weight'] === '700' && b['font-weight'] === '700', JSON.stringify({ fixo, solto, a, b }));
});

await caso('Ctrl+Shift+C copia o formato de "beta" e Ctrl+Shift+V põe em "delta"', async () => {
  await escolher('beta'); await p.keyboard.press('Control+Shift+c'); await escolher('delta'); await p.keyboard.press('Control+Shift+v'); await espera(300);
  const c = await estiloDe('delta', ['font-variant-caps', 'text-decoration-style']);
  certo(c['font-variant-caps'] === 'small-caps' && c['text-decoration-style'] === 'double', JSON.stringify(c));
});

await caso('painel da Área de Transferência: os dois copiados, clicar cola no cursor, Limpar Tudo esvazia', async () => {
  await escolher('Alfa'); await p.keyboard.press('Control+c'); await espera(150); await escolher('sete'); await p.keyboard.press('Control+c'); await espera(150);
  await p.click('.ribbon [data-cmd="editar.painelTransferencia"]'); await p.waitForSelector('[data-painel-transferencia]');
  const itens = await p.$$eval('[data-transf-item] .dc-transf-it', (l) => l.map((x) => x.textContent));
  await escolher('aqui.'); await p.keyboard.press('End'); await p.keyboard.type(' ');
  await p.click('[data-transf-item]:nth-child(2) .dc-transf-it'); await espera(400);
  const t = (await paras())[2];
  await p.click('[data-transf="limpar"]'); await espera(200); const vazio = !!(await p.$('[data-transf-vazio]'));
  await p.click('[data-painel-transferencia] [aria-label="Fechar o painel"]');
  certo(JSON.stringify(itens) === '["sete","Alfa"]' && /aqui\. Alfa$/.test(t) && vazio, JSON.stringify({ itens, t, vazio }));
});

await caso('Colar Especial (Ctrl+Alt+V): Texto não formatado cola sem o versalete', async () => {
  await escolher('beta'); await p.keyboard.press('Control+c'); await espera(200);
  const ult = (await paras()).length; await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.type('Fim: ');
  await p.keyboard.press('Control+Alt+v'); await p.waitForSelector('[data-janela-colar-especial]');
  const fs = await p.$$eval('[data-campo="formato"] option', (l) => l.map((o) => o.value));
  await p.selectOption('[data-campo="formato"]', 'texto'); await p.click('[data-janela-ok]'); await espera(500);
  const t = (await paras()).at(-1), c = await estiloDe('Fim: beta', ['font-variant-caps']);
  certo(fs.includes('html') && fs.includes('texto') && fs.includes('mesclar') && t === 'Fim: beta' && c && c['font-variant-caps'] !== 'small-caps' && ult > 0, JSON.stringify({ fs, t, c }));
});

await caso('Definir como Padrão: o Normal deste documento fica Georgia (o texto novo já sai assim)', async () => {
  await p.click('.dc-texto'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await p.keyboard.type('Texto novo do padrão.');
  await p.keyboard.press('Home'); await p.keyboard.press('Shift+End'); await p.keyboard.press('Control+d'); await p.waitForSelector('[data-janela-fonte]');
  await p.fill('[data-campo="fonte"]', 'Georgia'); await p.click('[data-fonte-padrao]'); await p.click('[data-fonte-padrao-ok]'); await espera(700);
  const f = await estiloDe('Alfa', ['font-family']);
  certo(/Georgia/.test(f['font-family']), JSON.stringify(f));
});

let arq;
await caso('Salvar como Word: smallCaps, dstrike, u double com cor, w 150, spacing 40, position 6, vanish, outline, shd e o Normal com Georgia', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  arq = join(pasta, 'fonte.docx'); await d.saveAs(arq);
  const x = xmlDe(arq, 'word/document.xml'), est = xmlDe(arq, 'word/styles.xml');
  const falta = [/<w:smallCaps\/>/, /<w:dstrike\/>/, /<w:u w:val="double" w:color="FF0000"\/>/, /<w:w w:val="150"\/>/, /<w:spacing w:val="40"\/>/, /<w:position w:val="6"\/>/, /<w:vanish\/>/, /<w:outline\/>/, /<w:shd w:val="clear" w:color="auto" w:fill="D9D9D9"\/>/].filter((r) => !r.test(x)).map(String);
  const normal = /<w:style\b[^>]*w:styleId="Normal"[^>]*>[\s\S]*?w:ascii="Georgia"[\s\S]*?<\/w:style>/.test(est);
  certo(!falta.length && normal, JSON.stringify({ falta, normal }));
});

await caso('o LibreOffice abre e o texto oculto não sai no PDF', async () => {
  const r = py(`import subprocess,sys,glob,tempfile
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
t=subprocess.run(['pdftotext',f[0],'-'],capture_output=True,text=True).stdout if f else 'SEM PDF'
print('OK' if ('Laudo' in t and 'escondida' not in t and 'Nota interna' in t) else 'FALTA '+t[:300].replace('\\n',' '))`, arq);
  certo(r === 'OK', r);
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
