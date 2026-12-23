/* Vértice Docs v0.6.225 (0.8.22; V224-S1): soltar Word, PDF, foto, CSV e vários arquivos em cima do app; CSV pelo botão Abrir do Excel;
   área de soltar na janela Importar PDF. PC e celular (CEL=1: só as janelas, pelo botão). Dados inventados. Falha na v0.6.224.
   Uso: node scripts/testar-soltar-arquivos.mjs <endereço> [pasta das fotos] */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { abrirSemeado } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', CEL = process.env.CEL === '1', MIN = CEL ? 44 : 34, FOTOS = process.env.FOTOS;
const am = (n) => readFileSync(new URL('../testes/amostras/' + n, import.meta.url));
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF\n');
const CSV = Buffer.from('Código;Produto;Peso (kg);Colhido em;Lote\r\n001;Mamão formosa;1.234,50;22/12/2026;10-2\r\n002;"Acerola; orgânica";87,2;23/12/2026;2E10\r\n', 'latin1');
const MW = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', MX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const { page: p, erros } = await abrirSemeado(nav, BASE, CEL ? { w: 390, h: 844, toque: true, reduzido: true } : { reduzido: true });
p.setDefaultTimeout(6000);
let ok = 0, falhas = 0; const espera = (ms) => p.waitForTimeout(ms), certo = (c, m) => { if (!c) throw new Error(m); };
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ': ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome}\n        ${String(e.message).split('\n')[0].slice(0, 240)}`); } for (let i = 0; i < 4 && await p.locator('.fundo .janela').count(); i++) { await p.keyboard.press('Escape'); await espera(300); } };
const ir = async (r) => { await p.goto(BASE + '#/' + r); await p.waitForSelector('.wk-main'); await espera(400); };
const foto = async (n) => { if (FOTOS) await p.screenshot({ path: `${FOTOS}/${CEL ? 'cel-' : ''}${n}.png` }); };
const soltar = (arqs, sel = '.wk-main', soSobre = false) => p.evaluate(async ({ arqs, sel, soSobre }) => {
  const dt = new DataTransfer(); for (const [nome, tipo, b64] of arqs) { const bin = atob(b64), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); dt.items.add(new File([u], nome, { type: tipo })); }
  const alvo = document.querySelector(sel); for (const t of ['dragenter', 'dragover']) alvo.dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: dt }));
  if (soSobre) return true; const d = new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: dt }); alvo.dispatchEvent(d); return d.defaultPrevented;
}, { arqs: arqs.map(([n, t, b]) => [n, t, b.toString('base64')]), sel, soSobre });
const cabe = async (sel) => { const r = await p.evaluate((sel) => { const j = document.querySelector(sel), b = j.getBoundingClientRect(), c = j.querySelector('.janela-c'); return { t: b.top, e: b.left, b: innerHeight - b.bottom, d: innerWidth - b.right, rola: c.scrollHeight - c.clientHeight, lado: c.scrollWidth - c.clientWidth }; }, sel); certo(r.t >= 0 && r.e >= 0 && r.b >= 0 && r.d >= 0 && r.lado <= 2 && (CEL || r.rola <= 4), 'janela não cabe: ' + JSON.stringify(r)); };
const alvos = async (sel) => { const l = await p.evaluate((sel) => [...document.querySelectorAll(sel)].filter((x) => x.offsetParent).map((x) => { const b = x.getBoundingClientRect(); return [x.textContent.trim().slice(0, 18) || x.tagName, Math.round(b.height)]; }), sel); const r = l.filter((x) => x[1] < MIN); certo(l.length && !r.length, `abaixo de ${MIN}: ` + JSON.stringify(r)); };
const conferirCsv = async () => {
  await p.waitForSelector('[data-csv-previa]'); await espera(300); await cabe('.csv-janela'); await alvos('.csv-janela .janela-r button, .csv-janela select'); await foto('csv');
  const t = await p.locator('[data-csv-previa]').innerText(); certo(/001/.test(t) && /Mamão formosa/.test(t) && /Acerola; orgânica/.test(t) && /10-2/.test(t) && /2E10/.test(t), 'prévia: ' + t.replace(/\s+/g, ' '));
  await p.click('[data-csv-abrir]'); await p.waitForSelector('.pl-cv'); await espera(900); await foto('csv-aberto');
  const ver = async (ref) => { await p.locator('.pl-nome').fill(ref); await p.locator('.pl-nome').press('Enter'); await espera(200); return p.locator('.pl-fx-campo').innerText(); };
  if (!CEL) { const v = [await ver('A2'), await ver('C2'), await ver('D2'), await ver('E3')]; certo(JSON.stringify(v) === JSON.stringify(['001', '1234,5', '22/12/2026', '2E10']), JSON.stringify(v)); }
};

if (!CEL) {
  await caso('Passar com arquivos por cima mostra o que abre', async () => { await ir(''); await soltar([['a.pdf', 'application/pdf', PDF]], '.wk-main', true); await espera(300); const t = await p.locator('.solta-tela').innerText(); await foto('sobre'); certo(/CSV/.test(t) && /Word/.test(t) && /PDF/.test(t), t); await p.evaluate(() => dispatchEvent(new DragEvent('drop'))); });
  await caso('Soltar um Word abre como documento novo', async () => { await ir(''); certo(await soltar([['Procedimento de coleta.docx', MW, am('pop-teste-documento.docx')]]), 'não aceitou'); await p.waitForSelector('.dc-texto .dc-p', { timeout: 20000 }); await espera(500); certo(/Procedimento de coleta/.test(await p.locator('.topbar').innerText()), await p.locator('.topbar').innerText()); });
  await caso('Soltar um Word com um documento aberto também vira documento novo', async () => { const antes = p.url(); await soltar([['Outro.docx', MW, am('pop-teste-documento.docx')]], '.dc-texto'); await espera(1500); await p.waitForSelector('.dc-texto .dc-p'); certo(p.url() !== antes && /Outro/.test(await p.locator('.topbar').innerText()), 'não abriu outro'); });
  await caso('Soltar um PDF abre Importar PDF já com o arquivo e guarda em Documentos externos', async () => {
    await ir(''); await soltar([['Laudo da água.pdf', 'application/pdf', PDF]]); await p.waitForSelector('.ext-janela'); await espera(300); await cabe('.ext-janela'); await foto('pdf');
    certo(await p.locator('[data-ext-nome]').inputValue() === 'Laudo da água' && /Laudo da água\.pdf/.test(await p.locator('[data-ext-solta]').innerText()), 'sem o arquivo');
    await p.check('[data-ext-nao-vence]'); await p.click('[data-ext-ok]'); await p.waitForSelector('.ext-janela', { state: 'detached' }); await espera(500); certo(/externos/.test(p.url()) && await p.locator('tr.arq:has-text("Laudo da água")').count() === 1, 'não está na lista');
  });
  await caso('Soltar a foto de um papel vira PDF', async () => {
    const png = Buffer.from(await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 60; c.height = 80; const g = c.getContext('2d'); g.fillStyle = '#dde'; g.fillRect(0, 0, 60, 80); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
    await ir(''); await soltar([['Certificado.png', 'image/png', png]]); await p.waitForSelector('.ext-janela'); await espera(200); certo(/vira um PDF/.test(await p.locator('[data-ext-solta]').innerText()), 'não diz que vira PDF');
    await p.check('[data-ext-nao-vence]'); await p.click('[data-ext-ok]'); await p.waitForSelector('.ext-janela', { state: 'detached' }); await espera(500); certo(await p.locator('tr.arq:has-text("Certificado")').count() === 1, 'não guardou');
  });
  await caso('Importar PDF: soltar na área marcada troca o arquivo; fora dela, avisa', async () => {
    await ir('externos'); await p.click('[data-ext-importar]'); await espera(300); await foto('area'); await soltar([['Primeiro.pdf', 'application/pdf', PDF]], '[data-ext-solta]'); await espera(200); certo(/Primeiro\.pdf/.test(await p.locator('[data-ext-solta]').innerText()), 'não leu');
    await soltar([['Fora.pdf', 'application/pdf', PDF]], '.wk-main'); await p.waitForSelector('.toast:has-text("Feche a janela aberta")'); certo(await p.locator('.ext-janela').count() === 1 && /Primeiro/.test(await p.locator('[data-ext-solta]').innerText()), 'mexeu na janela');
  });
  await caso('Soltar um CSV: prévia certa, códigos e acentos inteiros, planilha nova', async () => { await ir(''); await soltar([['Coletas de dezembro.csv', 'application/vnd.ms-excel', CSV]]); await conferirCsv(); });
  await caso('Vários de uma vez: fila com "1 de 3", um por vez, e o que não abre fica de fora com aviso', async () => {
    await ir(''); await soltar([['A.pdf', 'application/pdf', PDF], ['x.zip', '', PDF], ['B.pdf', 'application/pdf', PDF], ['C.csv', 'text/csv', CSV]]); await p.waitForSelector('[data-solta-fila]'); await espera(300); await foto('fila');
    certo(/1 de 3/.test(await p.locator('[data-solta-fila]').innerText()) && await p.locator('.toast:has-text("x.zip")').count() === 1, 'fila ou aviso'); await alvos('[data-solta-fila] button'); await cabe('.ext-janela'); const y = await p.evaluate(() => document.querySelector('.ext-janela').getBoundingClientRect().top - document.querySelector('[data-solta-fila]').getBoundingClientRect().bottom); certo(y >= 4, 'a fila cobre a janela: ' + y);
    await p.check('[data-ext-nao-vence]'); await p.click('[data-ext-ok]'); await espera(700); certo(/2 de 3/.test(await p.locator('[data-solta-fila]').innerText()) && await p.locator('[data-ext-nome]').inputValue() === 'B', 'segundo'); await p.click('.ext-janela .janela-r button:has-text("Cancelar")'); await p.waitForSelector('[data-csv-previa]'); certo(/3 de 3/.test(await p.locator('[data-solta-fila]').innerText()), 'terceiro');
    await p.click('[data-csv-abrir]'); await p.waitForSelector('.pl-cv'); await espera(300); certo(await p.locator('[data-solta-fila]').count() === 0, 'a fila ficou'); await ir('externos'); certo(await p.locator('tr.arq .c-nome b', { hasText: /^A$/ }).count() === 1 && await p.locator('tr.arq .c-nome b', { hasText: /^B$/ }).count() === 0, 'A guardado, B não');
  });
  await caso('Vários: dois Word e um Excel; "Parar aqui" encerra a fila', async () => {
    await ir(''); await soltar([['W1.docx', MW, am('pop-teste-documento.docx')], ['W2.docx', MW, am('pop-teste-documento.docx')], ['E.xlsx', MX, am('amostra-qualidade.xlsx')], ['F.pdf', 'application/pdf', PDF]]);
    await p.waitForSelector('[data-excel-abrir]', { timeout: 30000 }); certo(/3 de 4/.test(await p.locator('[data-solta-fila]').innerText()), await p.locator('[data-solta-fila]').innerText()); await p.click('[data-solta-parar]'); await espera(300); certo(await p.locator('.fundo .janela').count() === 0, 'não parou');
    await ir('docx'); const n = await p.locator('tr.arq .c-nome b').allInnerTexts(); certo(n.includes('W1') && n.includes('W2'), String(n));
  });
  await caso('Arquivo ruim: Word falso e CSV vazio avisam; .doc antigo diz o que fazer', async () => {
    await ir(''); await soltar([['falso.docx', MW, Buffer.from('nada')]]); await p.waitForSelector('.toast:has-text("Não deu para abrir")'); await soltar([['velho.doc', 'application/msword', PDF]]); await p.waitForSelector('.toast:has-text("Salvar como")');
    await soltar([['vazio.csv', 'text/csv', Buffer.from('\n')]]); await p.waitForSelector('[data-csv-erro]'); certo(await p.locator('[data-csv-abrir]').isDisabled(), 'deixou abrir vazio');
  });
} else {
  await caso('Importar PDF no celular: área e botão com 44 px, cabe na tela', async () => { await ir('externos'); await p.click('[data-ext-importar]'); await espera(400); await cabe('.ext-janela'); await alvos('[data-ext-escolher], .ext-janela .janela-r button'); await p.setInputFiles('[data-ext-arq]', { name: 'Um laudo de nome bem comprido da água do poço número três.pdf', mimeType: 'application/pdf', buffer: PDF }); await espera(300); await cabe('.ext-janela'); await foto('pdf'); });
}
await caso('CSV pelo botão Abrir do Excel', async () => { await ir(''); await p.click('[data-abrir-excel]'); await p.waitForSelector('.solta-excel'); await foto('excel'); await p.setInputFiles('[data-excel-arquivo]', { name: 'Pelo botão.csv', mimeType: 'text/csv', buffer: CSV }); await conferirCsv(); });
await caso('sem erros no console', async () => { const l = erros.filter((x) => !/serviceWorker/.test(x)); certo(!l.length, l.slice(0, 2).join(' | ')); });
await nav.close(); console.log(`\n${ok} ok, ${falhas} falhas`); process.exit(falhas ? 1 : 0);
