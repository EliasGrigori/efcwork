/* Vértice Docs v0.6.149: Campos do Cwork no Word e o pedido do Cwork preenchendo o Word (pedido do Cwork de 05/12, seção 0).
   Marca os campos no Documento (Arquivo › Campos do Cwork), salva como Word (Controles de Conteúdo com efc_), põe na caixa de troca
   um pedido como o do Cwork (uma ficha por análise e tudo numa só), confere a cópia preenchida, Imprimir e a resposta ao Cwork, Baixar
   Word (abre no LibreOffice), o erro de campo não marcado, o aviso do pedido (uma vez só, com X) e o Esc que solta o Pincel.
   Modelo de teste com a marca d'água "MODELO NÃO OFICIAL · SÓ PARA TESTE"; dados inventados.
   Falha na v0.6.148. Uso: node scripts/testar-campos-word-doc.mjs <endereço ou pasta> [pasta para guardar os exemplos] */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { servir } from './servirPasta.mjs';
const ARG = process.argv[2] || 'dist', GUARDAR = process.argv[3] || '';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const BASE = srv.url;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true, reducedMotion: 'reduce' });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; window.__impressoes = 0; window.print = () => { window.__impressoes++; }; });
const p = await ctx.newPage(); p.setDefaultTimeout(15000);
const erros = [];
p.on('pageerror', (e) => erros.push(String(e))); p.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); });
let ok = 0, falhas = 0;
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; console.log(`  FALHA ${nome} — ${String(e.message || e).split('\n')[0].slice(0, 400)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const aba = (nome) => p.click(`.tab:has-text("${nome}")`);
const pasta = mkdtempSync(join(tmpdir(), 'campos-word-'));
const py = (codigo, ...args) => execFileSync('python3', ['-c', codigo, ...args], { encoding: 'utf8' }).trim();
const xmlDe = (arq, nome) => py(`import sys,zipfile
z=zipfile.ZipFile(sys.argv[1]); n=sys.argv[2]
print(z.read(n).decode('utf8') if n in z.namelist() else '')`, arq, nome);
const textoPdf = (arq) => py(`import subprocess,sys,glob,tempfile
d=tempfile.mkdtemp(); subprocess.run(['soffice','--headless','--convert-to','pdf','--outdir',d,sys.argv[1]],capture_output=True,timeout=120)
f=glob.glob(d+'/*.pdf')
print(subprocess.run(['pdftotext','-layout',f[0],'-'],capture_output=True,text=True).stdout if f else 'SEM PDF')`, arq);
const menuItem = async (m, id) => { await p.click(`.ribbon [data-menu-faixa="${m}"]`); await p.click(`.rb-lista [data-cmd="${id}"]`); await espera(500); };
/* a caixa de troca com o Cwork (a mesma do contrato: efd-ponte) */
const caixa = () => p.evaluate(() => new Promise((ok) => { const r = indexedDB.open('efd-ponte', 1); r.onupgradeneeded = () => { r.result.createObjectStore('caixa', { keyPath: 'pid' }).createIndex('para', 'para'); }; r.onsuccess = () => { const q = r.result.transaction('caixa').objectStore('caixa').getAll(); q.onsuccess = () => { r.result.close(); ok(q.result.map((i) => ({ pid: i.pid, tipo: i.tipo, para: i.para, ok: i.ok, erro: i.erro, como: i.como, paginas: i.paginas, de: i.de }))); }; }; }));
const porPedido = (item) => p.evaluate((item) => new Promise((ok, no) => { const r = indexedDB.open('efd-ponte', 1); r.onupgradeneeded = () => { r.result.createObjectStore('caixa', { keyPath: 'pid' }).createIndex('para', 'para'); };
  r.onsuccess = () => { const pid = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); const t = r.result.transaction('caixa', 'readwrite'); t.objectStore('caixa').put({ v: 1, pid, de: 'efcwork', para: 'docs', tipo: 'pedido', criadoEm: new Date().toISOString(), copias: 1, ...item }); t.oncomplete = () => { r.result.close(); try { new BroadcastChannel('efd').postMessage({ v: 1, tipo: 'chegou', para: 'docs', de: 'efcwork', oQue: 'pedido', pid }); } catch { /* sem canal */ } ok(pid); }; t.onerror = () => no(t.error); }; }), item);
/* põe o cursor no fim do parágrafo que tem o texto t (clique de verdade na última letra) */
async function cursorNoFim(t) {
  const r = await p.evaluate((t) => { const el = [...document.querySelectorAll('.dc-texto .dc-p, .dc-texto td p, .dc-texto td .dc-p')].find((e) => e.textContent.includes(t)); if (!el) return null; el.scrollIntoView({ block: 'center' }); const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, ult = null; while ((n = tw.nextNode())) if (n.data.trim()) ult = n; const g = document.createRange(); g.setStart(ult, ult.data.length - 1); g.setEnd(ult, ult.data.length); const b = g.getBoundingClientRect(); return { x: b.right - 1, y: b.top + b.height / 2 }; }, t);
  if (!r) throw new Error('sem o texto ' + t);
  await p.mouse.click(r.x, r.y); await p.keyboard.press('End'); await espera(150);
}
const celula = async (l, c) => { const r = await p.evaluate(([l, c]) => { const td = document.querySelectorAll('.dc-texto table')[0].rows[l].cells[c]; td.scrollIntoView({ block: 'center' }); const b = td.getBoundingClientRect(); return { x: b.left + 12, y: b.top + b.height / 2 }; }, [l, c]); await p.mouse.click(r.x, r.y); await espera(150); };
const marcar = async (ch) => { await p.click(`[data-campos-word] [data-campo-marcar="${ch}"]`); await espera(350); };
const marcados = () => p.$$eval('[data-campos-word] .dc-cw-linha.on', (l) => l.map((e) => e.getAttribute('data-campo')));

/* ---------- o modelo de teste ---------- */
await p.goto(BASE + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]');
await p.click('.dc-texto');
await p.keyboard.type('FICHA DE ENVIO DE AMOSTRAS (MODELO DE TESTE)'); await p.keyboard.press('Enter');
await p.keyboard.type('OS: '); await p.keyboard.press('Enter');
await p.keyboard.type('Data da coleta: '); await p.keyboard.press('Enter');
await p.keyboard.type('Material: '); await p.keyboard.press('Enter');
await aba('Inserir'); await p.click('.ribbon [data-menu-faixa="tabelaDoc"]'); await p.waitForSelector('[data-grade-tabela]'); await p.click('[data-q="2x2"]'); await espera(500);
await celula(0, 0); await p.keyboard.type('Nº'); await celula(0, 1); await p.keyboard.type('Identificação'); await espera(300);
await aba('Design'); await menuItem('marcaDaguaDoc', 'design.marcaPersonalizada');
await p.click('[data-janela-marca] [data-op="texto"]'); await p.fill('[data-janela-marca] [data-campo="texto"]', 'MODELO NÃO OFICIAL · SÓ PARA TESTE'); await p.click('[data-janela-ok]'); await espera(600);
const docId = await p.evaluate(() => (/#\/arq\/([^/?]+)/.exec(location.hash) || [])[1] || '');

await caso('Arquivo › Campos do Cwork existe no Documento e abre o painel com o dicionário (o mesmo da planilha)', async () => {
  await aba('Arquivo'); await p.click('.ribbon [data-cmd="arquivo.camposCwork"]'); await p.waitForSelector('[data-campos-word]');
  const n = await p.$$eval('[data-campos-word] [data-campo]', (l) => l.length);
  certo(docId && n > 30, JSON.stringify({ docId, n }));
});

await caso('Marcar: cada campo vira um Controle de Conteúdo com o rótulo cinza no lugar do cursor', async () => {
  await cursorNoFim('OS:'); await marcar('coleta.os');
  await cursorNoFim('Data da coleta:'); await marcar('coleta.data');
  await cursorNoFim('Material:'); await marcar('grupo.material');
  const m = await marcados();
  const vis = await p.evaluate(() => [...document.querySelectorAll('.dc-texto .dc-cc')].map((e) => e.textContent));
  certo(m.length === 3 && vis.includes('[OS]') && vis.includes('[Data da coleta]'), JSON.stringify({ m, vis }));
});

await caso('Lista de amostras: as colunas marcadas na linha da tabela', async () => {
  await celula(1, 0); await marcar('amostras[].n'); await celula(1, 1); await marcar('amostras[].identificacao');
  const m = await marcados();
  certo(m.includes('amostras[].n') && m.includes('amostras[].identificacao'), JSON.stringify(m));
});

await caso('Ir leva ao campo; Tirar apaga o campo; "+" marca o mesmo campo em outro lugar', async () => {
  await p.click('[data-campos-word] [data-campo-ir="coleta.os"]'); await espera(300);
  const sel = await p.evaluate(() => { const e = document.querySelector('.dc-texto .ProseMirror-selectednode'); return e ? e.textContent : ''; });
  await cursorNoFim('FICHA DE ENVIO'); await marcar('coleta.os');
  const dois = await p.$eval('[data-campos-word] [data-campo="coleta.os"] .dc-cw-rot', (e) => e.textContent);
  await p.click('[data-campos-word] [data-campo-tirar="coleta.os"]'); await espera(400);
  const depois = (await marcados()).includes('coleta.os');
  await cursorNoFim('OS:'); await marcar('coleta.os');
  certo(sel === '[OS]' && /2 lugares/.test(dois) && !depois, JSON.stringify({ sel, dois, depois }));
});

let modelo;
await caso('Salvar como Word: os campos vão como Controles de Conteúdo do Word (w:sdt com título e marca efc_)', async () => {
  await aba('Arquivo');
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('.ribbon [data-cmd="arquivo.exportarWord"]')]);
  modelo = join(pasta, 'modelo-campos.docx'); await d.saveAs(modelo);
  const x = xmlDe(modelo, 'word/document.xml');
  const tags = [...x.matchAll(/<w:tag w:val="(efc_[^"]+)"\/>/g)].map((m) => m[1]).sort();
  certo(JSON.stringify(tags) === JSON.stringify(['efc_amostras_identificacao', 'efc_amostras_n', 'efc_coleta_data', 'efc_coleta_os', 'efc_grupo_material']) && /<w:alias w:val="Data da coleta"\/>/.test(x) && /<w:showingPlcHdr\/><w:text\/>/.test(x), JSON.stringify(tags));
});

const DADOS = { 'coleta.os': 'OS-2026-0458', 'coleta.data': '2026-12-04', 'grupo.material': 'Solo', 'amostras[]': [{ n: 1, identificacao: 'T01 0-20 cm' }, { n: 2, identificacao: 'T02 0-20 cm' }, { n: 3, identificacao: 'T03 20-40 cm' }] };
await caso('pedido do Cwork (tudo numa só): a cópia preenchida aparece com os dados e uma linha por amostra', async () => {
  await p.goto(BASE + '#/'); await p.waitForSelector('.rail');
  const pid = await porPedido({ docId, soMarcados: true, dados: { ...DADOS, 'coleta.talhao': 'não marcado: o Vértice ignora' } });
  await p.goto(BASE + '#/pedido/' + pid); await p.waitForSelector('[data-pedido="pronto"]'); await p.waitForSelector('[data-pedido-word] .dc-texto');
  await espera(1200);
  const r = await p.evaluate(() => ({ t: document.querySelector('[data-pedido-word] .dc-texto').textContent, linhas: document.querySelector('[data-pedido-word] .dc-texto table').rows.length, sub: document.querySelector('.pd-sub').textContent }));
  certo(/OS-2026-0458/.test(r.t) && /04\/12\/2026/.test(r.t) && /Solo/.test(r.t) && /T03 20-40 cm/.test(r.t) && r.linhas === 4 && !/\[OS\]/.test(r.t), JSON.stringify(r).slice(0, 300));
  globalThis.pid1 = pid;
});

await caso('a cópia preenchida aceita escrever à mão (fica só na cópia)', async () => {
  await p.click('[data-pedido-word] .dc-texto .dc-p:has-text("FICHA DE ENVIO")'); await p.keyboard.press('End'); await p.keyboard.type(' (à mão)'); await espera(400);
  const t = await p.$eval('[data-pedido-word] .dc-texto', (e) => e.textContent);
  certo(/\(à mão\)/.test(t), t.slice(0, 120));
});

let preenchido;
await caso('Baixar Word: o .docx preenchido abre no LibreOffice com os dados e a marca d\'água; os campos continuam campos', async () => {
  const [d] = await Promise.all([p.waitForEvent('download'), p.click('[data-pedido-word-baixar]')]);
  preenchido = join(pasta, 'preenchido.docx'); await d.saveAs(preenchido);
  const x = xmlDe(preenchido, 'word/document.xml'), t = textoPdf(preenchido);
  certo(/<w:tag w:val="efc_coleta_os"\/>/.test(x) && !/showingPlcHdr/.test(x) && /OS-2026-0458/.test(t) && /T02 0-20 cm/.test(t) && /\(à mão\)/.test(t), t.slice(0, 300).replace(/\s+/g, ' '));
});

await caso('Imprimir: sai pela janela de imprimir e o Cwork recebe a resposta (ok, como: imprimir); o pedido sai da caixa', async () => {
  const antes = await p.evaluate(() => window.__impressoes);
  await p.click('[data-pedido-imprimir]'); await espera(1500);
  const depois = await p.evaluate(() => window.__impressoes);
  const cx = await caixa();
  const resp = cx.find((i) => i.tipo === 'resposta' && i.para === 'efcwork');
  certo(depois > antes && resp && resp.ok === true && resp.como === 'imprimir' && resp.paginas >= 1 && !cx.some((i) => i.pid === globalThis.pid1), JSON.stringify({ antes, depois, cx }));
});

await caso('uma ficha por análise: duas folhas no mesmo documento, cada uma começando numa página nova', async () => {
  const pid = await porPedido({ docId, soMarcados: true, dados: DADOS, folhas: [{ 'grupo.material': 'Solo', 'amostras[]': [{ n: 1, identificacao: 'S1' }] }, { 'grupo.material': 'Folha', 'amostras[]': [{ n: 1, identificacao: 'F1' }, { n: 2, identificacao: 'F2' }] }] });
  await p.goto(BASE + '#/pedido/' + pid); await p.waitForSelector('[data-pedido="pronto"]'); await p.waitForSelector('[data-pedido-word] .dc-texto'); await espera(1500);
  const r = await p.evaluate(() => ({ folhas: document.querySelectorAll('[data-pedido-word] .dc-folha').length, tabelas: [...document.querySelectorAll('[data-pedido-word] .dc-texto table')].map((t) => t.rows.length), sub: document.querySelector('.pd-sub').textContent, t: document.querySelector('[data-pedido-word] .dc-texto').textContent }));
  certo(r.folhas === 2 && JSON.stringify(r.tabelas) === '[2,3]' && /2 folhas/.test(r.sub) && /Solo[\s\S]*Folha/.test(r.t), JSON.stringify(r).slice(0, 300));
  await p.click('[data-pedido-sair]'); await espera(400);
});

await caso('campo que o Word não tem (sem soMarcados): o Vértice recusa e o Cwork recebe o erro campo-desconhecido', async () => {
  const pid = await porPedido({ docId, dados: { 'coleta.talhao': 'T9' } });
  await p.goto(BASE + '#/pedido/' + pid); await p.waitForSelector('[data-pedido="erro"]');
  const txt = await p.$eval('[data-pedido-erro]', (e) => e.textContent);
  const resp = (await caixa()).find((i) => i.tipo === 'resposta' && i.ok === false);
  certo(/Talhão/.test(txt) && resp && resp.erro === 'campo-desconhecido', JSON.stringify({ txt, resp }));
});

await caso('o aviso "O Cwork pediu para imprimir" aparece uma vez só e fecha no X (não volta ao trocar de tela)', async () => {
  await p.goto(BASE + '#/'); await p.waitForSelector('.rail'); await espera(400);
  await porPedido({ docId, soMarcados: true, dados: DADOS }); await espera(900);
  const a = await p.$$eval('.toast', (l) => l.map((e) => e.textContent));
  const temX = !!(await p.$('.toast [data-aviso-fechar]'));
  await p.click('.toast [data-aviso-fechar]'); await espera(300);
  const fechou = (await p.$$('.toast')).length === 0;
  await p.goto(BASE + '#/docx'); await espera(500); await p.goto(BASE + '#/'); await espera(1200);
  const voltou = await p.$$eval('.toast', (l) => l.some((e) => /pediu para imprimir/.test(e.textContent)));
  certo(a.some((x) => /pediu para imprimir/.test(x)) && temX && fechou && !voltou, JSON.stringify({ a, temX, fechou, voltou }));
});

await caso('pedido aberto direto pelo Cwork (o Cwork troca a tela logo depois de avisar): o aviso não aparece por cima do pedido', async () => {
  await p.goto(BASE + '#/'); await p.waitForSelector('.rail'); await espera(300);
  const pid = await porPedido({ docId, soMarcados: true, dados: DADOS });
  await p.evaluate((pid) => { location.hash = '#/pedido/' + pid; }, pid);
  await p.waitForSelector('[data-pedido="pronto"]'); await espera(1500);
  const a = await p.$$eval('.toast', (l) => l.map((e) => e.textContent));
  certo(!a.some((x) => /pediu para imprimir/.test(x)), JSON.stringify(a));
});

await caso('Esc solta o Pincel de Bordas logo depois de ligar (com o foco ainda no botão da faixa)', async () => {
  await p.goto(BASE + '#/arq/' + docId); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(600);
  await celula(0, 0); await aba('Design da Tabela').catch(() => {}); await espera(300);
  await p.click('.ribbon [data-cmd="tabelaDoc.pincel"]'); await espera(200);
  const ligado = await p.evaluate(() => document.querySelector('.dc-texto').classList.contains('dc-pincel'));
  await p.keyboard.press('Escape'); await espera(200);
  const solto = await p.evaluate(() => !document.querySelector('.dc-texto').classList.contains('dc-pincel'));
  certo(ligado && solto, JSON.stringify({ ligado, solto }));
});

await caso('o Cwork manda um Word para abrir (#/abrir): entra como documento e abre no Documento, com os campos', async () => {
  const b64 = readFileSync(modelo).toString('base64');
  await p.goto(BASE + '#/'); await p.waitForSelector('.rail');
  const pid = await p.evaluate((b64) => new Promise((ok, no) => { const r = indexedDB.open('efd-ponte', 1);
    r.onsuccess = () => { const pid = 'p' + Date.now().toString(36) + 'w', b = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)).buffer, t = r.result.transaction('caixa', 'readwrite');
      t.objectStore('caixa').put({ v: 1, pid, de: 'efcwork', para: 'docs', tipo: 'abrir', criadoEm: new Date().toISOString(), docId: 'dword' + Date.now().toString(36), nomeArquivo: 'Ficha do Cwork.docx', original: b }); t.oncomplete = () => { r.result.close(); ok(pid); }; t.onerror = () => no(t.error); }; }), b64);
  await p.goto(BASE + '#/abrir/' + pid); await p.waitForSelector('.dc-texto', { timeout: 20000 }); await espera(800);
  const r = await p.evaluate(() => ({ h: location.hash, t: document.querySelector('.dc-texto').textContent, cc: document.querySelectorAll('.dc-texto .dc-cc').length }));
  certo(/^#\/arq\/dword/.test(r.h) && /FICHA DE ENVIO/.test(r.t) && r.cc === 5, JSON.stringify(r).slice(0, 200));
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 3).join(' | ')); });
if (GUARDAR && modelo && preenchido) { mkdirSync(GUARDAR, { recursive: true }); copyFileSync(modelo, join(GUARDAR, 'MODELO-TESTE-campos-do-cwork.docx')); copyFileSync(preenchido, join(GUARDAR, 'MODELO-TESTE-preenchido-pelo-pedido.docx')); }
console.log(`\n${ok} ok, ${falhas} falhas (pasta ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
