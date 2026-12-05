/* Vértice Docs v0.6.107 (4ª parte da v0.7.0): edição do Documento como no Word.
   Falha na v0.6.106 (Localizar e Link do Documento diziam "chega na v0.7.0"; não havia Substituir, Maiúsculas e minúsculas,
   Shift+Enter nem Mostrar tudo). Localizar e Substituir, Link (pôr, abrir com Ctrl+clique, tirar), Maiúsculas e minúsculas,
   teclado do Word, Mostrar tudo sem mexer nas folhas; depois "Salvar como Word" e a conferência de fora. Dados inventados.
   Uso: node scripts/testar-edicao-doc.mjs <endereço> */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const BASE = process.argv[2] || 'http://localhost:8731/';
const CHROME = process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome';
const nav = await chromium.launch({ executablePath: CHROME });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; globalThis.__abertos = []; window.open = (u) => { globalThis.__abertos.push(u); return null; }; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 300)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const textos = () => p.$$eval('.dc-texto .dc-p', (ps) => ps.map((x) => x.textContent.replace(/​/g, '')));
const selecionar = async (i, de, ate) => { await p.locator('.dc-texto').focus(); await p.evaluate(([k, a, b]) => { const el = document.querySelectorAll('.dc-texto .dc-p')[k]; const w = document.createTreeWalker(el, 4); let n, pos = 0, ini = null, fim = null; while ((n = w.nextNode())) { const L = n.data.length; if (ini == null && a <= pos + L) ini = [n, a - pos]; if (fim == null && b <= pos + L) fim = [n, b - pos]; pos += L; } const r = document.createRange(); r.setStart(...ini); r.setEnd(...fim); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }, [i, de, ate]); await espera(80); };

await p.goto(BASE + '#/docx');
await p.click('[data-novo=docx]');
await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
for (const t of ['A água tratada vem da estação.', 'A água do poço passa pelo filtro.', 'Água limpa fica no tanque de teste.']) { await p.keyboard.type(t); await p.keyboard.press('Enter'); }
await p.keyboard.type('Fim do texto de teste');
await espera(200);

await caso('faixa: Edição (Localizar, Substituir, Selecionar tudo), Links, Maiúsculas e minúsculas e Mostrar tudo (¶)', async () => {
  await aba('Página Inicial');
  for (const s of ['[data-cmd="editar.localizar"]', '[data-cmd="editar.substituir"]', '[data-menu-faixa="selecionarDoc"]', /* v0.6.135 (V135-06, aprovado): Selecionar Tudo fica no menu Selecionar, como no Word */ '[data-menu-faixa="caixaDoc"]', '[data-cmd="exibir.marcas"]']) certo(await p.$('.ribbon ' + s), 'faltou ' + s);
  await aba('Inserir'); certo(await p.$('.ribbon [data-cmd="inserir.link"]'), 'faltou Link');
  certo(!(await p.$('.ribbon .futuro')), 'botão com bolinha no Inserir');
  await aba('Página Inicial');
});
await caso('Ctrl+L: o painel Localizar pinta os 3 achados de "água" e Enter anda (1 de 3, 2 de 3)', async () => {
  await p.locator('.dc-texto .dc-p').first().click(); await espera(250); await p.keyboard.press('Control+Home'); await espera(150); /* procura a partir do cursor, como no Word */
  await p.keyboard.press('Control+l');
  await p.waitForSelector('[data-busca-q]');
  await p.fill('[data-busca-q]', 'água'); await espera(150);
  const n = await p.$$eval('.dc-achado', (x) => x.length);
  const c1 = (await p.textContent('[data-busca-conta]')).trim();
  await p.press('[data-busca-q]', 'Enter'); await espera(100);
  const c2 = (await p.textContent('[data-busca-conta]')).trim();
  certo(n === 3 && c1 === '1 de 3' && c2 === '2 de 3', JSON.stringify({ n, c1, c2 }));
});
await caso('Maiúsc./minúsc.: com a caixa marcada, "água" acha só os 2 em minúscula', async () => {
  await p.check('[data-busca-caso]'); await espera(120);
  const c = (await p.textContent('[data-busca-conta]')).trim();
  await p.uncheck('[data-busca-caso]'); await espera(80);
  certo(/de 2$/.test(c), c);
});
await caso('Substituir tudo troca os 3 e Ctrl+Z desfaz tudo de uma vez', async () => {
  await p.click('[data-busca-abrir-troca]');
  await p.fill('[data-busca-novo]', 'ÁGUA');
  await p.click('[data-busca-trocar-tudo]'); await espera(150);
  const t1 = (await textos()).join('|');
  const msg = (await p.textContent('[data-busca-msg]')).trim();
  await p.click('[data-busca-fechar]'); await espera(100);
  certo(!(await p.$('.dc-achado')) && !(await p.$('[data-busca]')), 'o painel ou a pintura ficou');
  await p.keyboard.press('Control+z'); await espera(150);
  const t2 = (await textos()).join('|');
  certo((t1.match(/ÁGUA/g) || []).length === 3 && /3 trocas/.test(msg) && (t2.match(/ÁGUA/g) || []).length === 0 && /Água limpa/.test(t2), JSON.stringify({ t1, msg, t2 }));
});
await caso('Substituir um de cada vez: troca o achado e passa para o próximo', async () => {
  await p.keyboard.press('Control+u');
  await p.waitForSelector('[data-busca-novo]');
  await p.fill('[data-busca-q]', 'teste'); await espera(120);
  await p.fill('[data-busca-novo]', 'prova');
  await p.click('[data-busca-trocar]'); await espera(120);
  const t = (await textos()).join('|');
  await p.click('[data-busca-fechar]');
  certo((t.match(/prova/g) || []).length === 1 && (t.match(/teste/g) || []).length === 1, t);
});
await caso('Inserir › Link no texto escolhido: fica azul e sublinhado; Ctrl+clique abre o endereço', async () => {
  await selecionar(1, 10, 14); /* "poço" */
  await aba('Inserir'); await p.click('.ribbon [data-cmd="inserir.link"]');
  await p.waitForSelector('[data-link-endereco]');
  const txt = await p.inputValue('[data-link-texto]');
  await p.fill('[data-link-endereco]', 'exemplo.com.br/teste'); await p.click('[data-link-ok]'); await espera(200);
  const l = await p.$eval('.dc-texto .dc-link', (s) => ({ t: s.textContent, cor: getComputedStyle(s).color, deco: getComputedStyle(s).textDecorationLine, titulo: s.title }));
  await p.click('.dc-texto .dc-link', { modifiers: ['Control'] }); await espera(100);
  const abertos = await p.evaluate(() => globalThis.__abertos);
  certo(txt === 'poço' && l.t === 'poço' && l.cor === 'rgb(5, 99, 193)' && l.deco === 'underline' && abertos[0] === 'https://exemplo.com.br/teste', JSON.stringify({ txt, l, abertos }));
});
await caso('Link no cursor: a janela abre como "Editar link" e Remover link deixa o texto', async () => {
  await p.click('.dc-texto .dc-link'); await p.keyboard.press('End');
  await selecionar(1, 10, 10);
  await p.click('.ribbon [data-cmd="inserir.link"]');
  await p.waitForSelector('[data-link-remover]');
  await p.click('[data-link-remover]'); await espera(150);
  const t = (await textos())[1];
  certo(!(await p.$('.dc-texto .dc-link')) && t.includes('poço'), t);
  await p.keyboard.press('Control+z'); await espera(150);
  certo(await p.$('.dc-texto .dc-link'), 'Ctrl+Z não trouxe o link de volta');
});
await caso('Maiúsculas e minúsculas: MAIÚSCULAS pelo menu e Shift+F3 troca para Cada Palavra', async () => {
  await aba('Página Inicial');
  await selecionar(2, 0, 11); /* "Água limpa " */
  await p.click('.ribbon [data-menu-faixa="caixaDoc"]'); await p.click('.rb-lista [data-cmd="formatar.caixa|maiusculas"]'); await espera(100);
  const a = (await textos())[2];
  await selecionar(2, 0, 10);
  await p.keyboard.press('Shift+F3'); await espera(100);
  const b = (await textos())[2];
  certo(a.startsWith('ÁGUA LIMPA ') && b.startsWith('Água Limpa '), JSON.stringify([a, b]));
});
await caso('Shift+Enter: quebra de linha no mesmo parágrafo (o parágrafo fica com 2 linhas)', async () => {
  const n0 = (await textos()).length;
  const h0 = await p.locator('.dc-texto .dc-p').nth(0).evaluate((e) => e.getBoundingClientRect().height);
  await selecionar(0, 15, 15); await p.keyboard.press('Shift+Enter'); await espera(200);
  const n1 = (await textos()).length;
  const h1 = await p.locator('.dc-texto .dc-p').nth(0).evaluate((e) => e.getBoundingClientRect().height);
  certo(n1 === n0 && h1 > h0 * 1.6 && await p.$('.dc-texto .dc-br'), JSON.stringify({ n0, n1, h0, h1 }));
});
await caso('Alt+Shift+↓ desce o parágrafo; Ctrl+↓ vai para o começo do parágrafo de baixo', async () => {
  const antes = await textos();
  await selecionar(1, 2, 2); await p.keyboard.press('Alt+Shift+ArrowDown'); await espera(150);
  const depois = await textos();
  certo(depois[2] === antes[1] && depois[1] === antes[2], JSON.stringify(depois));
  await selecionar(0, 3, 3); await p.keyboard.press('Control+ArrowDown'); await p.keyboard.type('#'); await espera(100);
  certo((await textos())[1].startsWith('#'), (await textos())[1]);
  await p.keyboard.press('Backspace');
});
await caso('Mostrar tudo (¶): aparecem os sinais e as folhas e as linhas não mudam', async () => {
  const medir = () => p.$$eval('.dc-texto .dc-p', (ps) => ps.map((x) => Math.round(x.getBoundingClientRect().height)).join(','));
  const m0 = await medir(), f0 = await p.$$eval('.dc-folha', (f) => f.length);
  await p.click('.ribbon [data-cmd="exibir.marcas"]'); await espera(150);
  const sinal = await p.$eval('.dc-texto .dc-p', (x) => getComputedStyle(x, '::after').content);
  const m1 = await medir(), f1 = await p.$$eval('.dc-folha', (f) => f.length);
  const aceso = await p.getAttribute('.ribbon [data-cmd="exibir.marcas"]', 'aria-pressed');
  await p.click('.ribbon [data-cmd="exibir.marcas"]'); await espera(100);
  certo(sinal === '"¶"' && m0 === m1 && f0 === f1 && aceso === 'true' && !(await p.$('.dc-texto.dc-marcas')), JSON.stringify({ sinal, m0, m1, aceso }));
});
await caso('Selecionar tudo (botão) e teclas do navegador: Ctrl+Backspace apaga a palavra', async () => {
  await p.click('.ribbon [data-menu-faixa="selecionarDoc"]'); await espera(150); await p.click('.rb-lista [data-cmd="editar.selecionarTudo"]'); await espera(80); /* v0.6.135: pelo menu Selecionar */
  const sel = await p.evaluate(() => getSelection().toString().length);
  const total = (await textos()).join('').length;
  await p.locator('.dc-texto .dc-p').last().click(); await p.keyboard.press('End');
  await p.keyboard.press('Control+Backspace'); await espera(100);
  const ult = (await textos()).at(-1);
  certo(sel >= total - 4 && ult === 'Fim do texto de ', JSON.stringify({ sel, total, ult }));
});

let arquivo = null;
await caso('Salvar como Word e o conferente de fora: link com endereço e estilo Hyperlink, quebra de linha e letras trocadas', async () => {
  await espera(700);
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-cmd="arquivo.exportarWord"]')]);
  arquivo = join(mkdtempSync(join(tmpdir(), 'vt-ed-')), 'edicao.docx'); await d.saveAs(arquivo);
  const py = `
import sys, docx
d = docx.Document(sys.argv[1])
rels = {r.rId: r for r in d.part.rels.values()}
out = []
links = d.element.body.findall('.//{http://schemas.openxmlformats.org/wordprocessingml/2006/main}hyperlink')
rid = links[0].get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id') if links else None
out.append('link ' + (rels[rid].target_ref if rid in rels else 'SEM'))
out.append('externo' if rid in rels and rels[rid].is_external else 'SEM externo')
st = links[0].find('.//{http://schemas.openxmlformats.org/wordprocessingml/2006/main}rStyle') if links else None
sid = st.get('{http://schemas.openxmlformats.org/wordprocessingml/2006/main}val') if st is not None else ''
out.append('estilo ' + (d.styles[sid].name if sid and sid in [s.style_id for s in d.styles] else 'SEM'))
xml = d.element.body.xml
out.append('quebra-linha' if '<w:br/>' in xml else 'SEM quebra')
out.append('palavras' if any(p.text.startswith('Água Limpa') for p in d.paragraphs) else 'SEM palavras')
print(' '.join(out))
`;
  const f = join(tmpdir(), 'vt-ed-confere.py'); writeFileSync(f, py);
  const r = execFileSync('python3', ['-I', f, arquivo]).toString().trim();
  certo(r === 'link https://exemplo.com.br/teste externo estilo Hyperlink quebra-linha palavras', r);
  return r;
});
await caso('LibreOffice abre o .docx com o link', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vt-ed-pdf-'));
  execFileSync('soffice', ['--headless', '--convert-to', 'pdf', '--outdir', dir, arquivo], { stdio: 'ignore', timeout: 120000 });
  const t = execFileSync('pdftotext', [join(dir, 'edicao.pdf'), '-']).toString();
  certo(/poço/.test(t) && /Fim do texto de/.test(t), t.slice(0, 200));
});
await caso('Word com quebra de linha e link: abre com a linha quebrada e o link azul', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'vt-ed-in-'));
  const arq = join(dir, 'quebra.docx');
  const py = `
import sys, docx
from docx.oxml.ns import qn
from docx.oxml import OxmlElement
d = docx.Document()
p = d.add_paragraph('Linha um MODELO NÃO OFICIAL')
p.add_run().add_break()
p.add_run('linha dois do mesmo parágrafo')
q = d.add_paragraph('Veja ')
rid = q.part.relate_to('https://exemplo.com.br/', 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink', is_external=True)
h = OxmlElement('w:hyperlink'); h.set(qn('r:id'), rid)
r = OxmlElement('w:r'); t = OxmlElement('w:t'); t.text = 'o site de teste'; r.append(t); h.append(r); q._p.append(h)
d.save(sys.argv[1])
`;
  const f = join(tmpdir(), 'vt-ed-gera.py'); writeFileSync(f, py); execFileSync('python3', ['-I', f, arq]);
  await p.goto(BASE + '#/docx'); await p.waitForSelector('[data-abrir-word]');
  await p.setInputFiles('[data-word-arquivo]', arq);
  await p.waitForSelector('.dc-texto .dc-p'); await espera(800);
  const r = await p.evaluate(() => {
    const ps = [...document.querySelectorAll('.dc-texto .dc-p')];
    const linha = parseFloat(getComputedStyle(ps[0]).lineHeight) || 18;
    const l = document.querySelector('.dc-texto .dc-link');
    return { h: ps[0].getBoundingClientRect().height, linha, link: l ? [l.textContent, getComputedStyle(l).color] : null };
  });
  certo(r.h > r.linha * 1.6 && r.link && r.link[0] === 'o site de teste' && r.link[1] === 'rgb(5, 99, 193)', JSON.stringify(r));
});
await caso('nenhum erro no console', async () => certo(!erros.length, erros.slice(0, 3).join(' | ')));

console.log(`\nedição do Documento: ${ok} ok, ${falhas} falhas`);
await nav.close();
process.exit(falhas ? 1 : 0);
