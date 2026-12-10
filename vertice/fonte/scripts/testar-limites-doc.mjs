/* Vértice Docs v0.6.174 (0.8.2c): limites fechados. L-105: as duas janelas editam (clicar no texto da janela só para ver passa a
   edição para ela, sem perder o que a outra escreveu e sem cópia em conflito). L-44 b: colar (Ctrl+V) e arrastar imagem.
   L-83: o Shift+F5 lembra os lugares depois de fechar e abrir. L-26 a: Localizar acha o texto dos links e campos.
   Falha na v0.6.173. Uso: node scripts/testar-limites-doc.mjs <endereço ou pasta> */
import { chromium } from 'playwright';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { servir } from './servirPasta.mjs';
const AQUI = dirname(fileURLToPath(import.meta.url));
const ARG = process.argv[2] || 'dist';
const srv = /^https?:/.test(ARG) ? { url: ARG, fechar: () => {} } : await servir(ARG);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
const ctx = await nav.newContext({ viewport: { width: 1366, height: 900 }, acceptDownloads: true });
await ctx.addInitScript(() => { globalThis.EFC_MENU_FIXO = true; });
const p = await ctx.newPage(); p.setDefaultTimeout(20000);
const erros = [];
const ouvir = (pg) => { pg.on('pageerror', (e) => erros.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error') erros.push(m.text()); }); };
ouvir(p);
let ok = 0, falhas = 0;
const pasta = mkdtempSync(join(tmpdir(), 'limites-'));
const caso = async (nome, f) => { try { const i = await f(); ok++; console.log(`  ok    ${nome}${i ? ' — ' + i : ''}`); } catch (e) { falhas++; await p.screenshot({ path: join(pasta, 'falha-' + falhas + '.png') }).catch(() => {}); console.log(`  FALHA ${nome}\n        ${String(e.message || e).slice(0, 600)}`); } };
const certo = (c, m) => { if (!c) throw new Error(m); };
const espera = (ms) => p.waitForTimeout(ms);
const editavel = (pg) => pg.$eval('.dc-texto', (e) => e.getAttribute('contenteditable') === 'true');
const comCursor = (pg) => pg.evaluate(() => !!document.activeElement && !!document.activeElement.closest && !!document.activeElement.closest('.dc-texto') && document.activeElement.getAttribute('contenteditable') === 'true');
const texto = (pg) => pg.$eval('.dc-texto', (e) => e.textContent);
const esperarQue = async (f, ms = 6000) => { const fim = Date.now() + ms; while (Date.now() < fim) { if (await f()) return true; await espera(150); } return false; };

await p.goto(srv.url + '#/docx'); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.click('.dc-texto');
await p.keyboard.type('Primeira linha do relatório.'); await p.keyboard.press('Enter'); await p.keyboard.type('Segunda linha.'); await espera(1500);
const ID = await p.evaluate(() => location.hash.replace('#/arq/', ''));

let p2 = null;
await caso('L-105: clicar no texto da janela da Nova Janela passa a edição para ela; a primeira fica só para ver', async () => {
  await p.click('.tab:has-text("Exibir")');
  const [nova] = await Promise.all([ctx.waitForEvent('page'), p.click('.ribbon [data-cmd="exibir.novaJanela"]')]);
  p2 = nova; ouvir(p2); await p2.waitForSelector('.dc-texto'); await p2.waitForTimeout(1500);
  const antes = [await editavel(p), await editavel(p2)];
  const alvo = await p2.$eval('.dc-texto .dc-p', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + 40, y: r.top + 6 }; });
  const t0 = Date.now(); await p2.mouse.click(alvo.x, alvo.y);
  /* passou quando a janela clicada edita, com o cursor piscando no texto, e a outra ficou só para ver */
  const virou = await esperarQue(async () => (await editavel(p2)) && (await comCursor(p2)) && !(await editavel(p)));
  const ms = Date.now() - t0, faixa = await p.$eval('.faixa-aviso.trava', (e) => e.textContent).catch(() => '');
  certo(antes[0] && !antes[1] && virou && faixa.includes('Clique no texto para editar aqui'), JSON.stringify({ antes, virou, faixa }));
  return `a edição passou em ${ms} ms`;
});

await caso('L-105: o que se escreve na segunda aparece na primeira; clicar na primeira volta a edição para ela, com tudo', async () => {
  await p2.keyboard.press('End'); await p2.keyboard.type(' Escrito na segunda janela.'); await p2.waitForTimeout(300);
  /* logo depois de escrever (ainda esperando gravar), clica na primeira */
  await p.bringToFront();
  const alvo = await p.$eval('.dc-texto .dc-p', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + 40, y: r.top + 6 }; });
  await p.mouse.click(alvo.x, alvo.y);
  const t0 = Date.now(), virou = await esperarQue(async () => (await editavel(p)) && (await comCursor(p)) && !(await editavel(p2))), ms = Date.now() - t0;
  const tem = (await texto(p)).includes('Escrito na segunda janela.');
  await p.keyboard.press('End'); await p.keyboard.type(' E de volta na primeira.'); await espera(1500);
  const segue = await esperarQue(async () => (await texto(p2)).includes('E de volta na primeira.'));
  certo(virou && tem && segue, JSON.stringify({ virou, tem, segue }));
  return `voltou em ${ms} ms, com o que a segunda escreveu`;
});

await caso('L-105: nenhuma "cópia em conflito" e o arquivo guardado tem as duas frases', async () => {
  await p2.close(); await espera(600);
  await p.evaluate(() => { location.hash = '#/docx'; }); await espera(1000);
  const lista = await p.evaluate(() => document.body.innerText);
  await p.evaluate((id) => { location.hash = '#/arq/' + id; }, ID); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(800);
  const t = await texto(p);
  certo(!/conflito/i.test(lista) && t.includes('Escrito na segunda janela.') && t.includes('E de volta na primeira.'), JSON.stringify({ conflito: /conflito/i.test(lista), t: t.slice(0, 160) }));
});

await caso('L-105: outra aba aberta por si (sem o Nova Janela) continua só para ler ao clicar no texto (só o "Editar aqui" passa a edição)', async () => {
  const p3 = await ctx.newPage(); ouvir(p3); await p3.goto(srv.url + '#/arq/' + ID); await p3.waitForSelector('.dc-texto'); await p3.waitForTimeout(1500);
  const alvo = await p3.$eval('.dc-texto .dc-p', (e) => { const r = e.getBoundingClientRect(); return { x: r.left + 40, y: r.top + 6 }; });
  await p3.mouse.click(alvo.x, alvo.y); await p3.waitForTimeout(3000);
  const r = [await editavel(p3), await editavel(p)], faixa = await p3.$eval('.faixa-aviso.trava', (e) => e.textContent).catch(() => ''); await p3.close(); await espera(500);
  certo(!r[0] && r[1] && faixa.includes('Aberto em outra aba'), JSON.stringify({ aba: r[0], primeira: r[1], faixa }));
});

const PNG = execFileSync('python3', ['-c', "import io,base64\nfrom PIL import Image,ImageDraw\nim=Image.new('RGB',(240,160),(200,230,250)); d=ImageDraw.Draw(im); d.ellipse((40,30,200,130),fill=(40,120,60))\nb=io.BytesIO(); im.save(b,'PNG'); print(base64.b64encode(b.getvalue()).decode())"], { encoding: 'utf8' }).trim();
const transferir = (tipo, comTexto) => p.evaluate(([b64, tipo, comTexto]) => {
  const bin = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)), dt = new DataTransfer();
  dt.items.add(new File([bin], 'print.png', { type: 'image/png' }));
  if (comTexto) dt.setData('text/plain', 'Texto que veio junto');
  const alvo = document.querySelector('.dc-texto'), r = alvo.querySelector('.dc-p').getBoundingClientRect();
  const ev = tipo === 'paste' ? new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }) : new DragEvent('drop', { dataTransfer: dt, bubbles: true, cancelable: true, clientX: r.left + 10, clientY: r.top + 5 });
  alvo.dispatchEvent(ev);
}, [PNG, tipo, comTexto]);
await caso('L-44 b: Ctrl+V de um print (só a imagem) põe a imagem no cursor; com texto junto, cola o texto', async () => {
  await p.click('.dc-texto .dc-p'); await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  const antes = await p.$$eval('.dc-texto img.dc-img', (l) => l.length);
  await transferir('paste', false); await espera(1500);
  const depois = await p.$$eval('.dc-texto img.dc-img', (l) => l.length);
  await p.keyboard.press('Control+End'); await p.keyboard.press('Enter');
  await transferir('paste', true); await espera(1200);
  const depois2 = await p.$$eval('.dc-texto img.dc-img', (l) => l.length), colouTexto = (await texto(p)).includes('Texto que veio junto');
  certo(depois === antes + 1 && depois2 === depois && colouTexto, JSON.stringify({ antes, depois, depois2, colouTexto }));
});
await caso('L-44 b: arrastar um arquivo de imagem para o documento põe a imagem onde ela foi solta', async () => {
  const antes = await p.$$eval('.dc-texto img.dc-img', (l) => l.length);
  await transferir('drop', false); await espera(1500);
  const depois = await p.$$eval('.dc-texto img.dc-img', (l) => l.length);
  certo(depois === antes + 1, JSON.stringify({ antes, depois }));
});

await caso('L-83: o Shift+F5 volta ao último lugar mexido mesmo depois de fechar e abrir o documento', async () => {
  for (let i = 0; i < 12; i++) { await p.keyboard.press('Control+End'); await p.keyboard.press('Enter'); await p.keyboard.type(`Linha extra ${i + 1} para afastar.`); }
  await p.keyboard.press('Control+Home'); await p.keyboard.press('End'); await p.keyboard.type(' (mexido aqui)'); await espera(1500);
  await p.keyboard.press('Control+End'); await espera(300);
  await p.evaluate(() => { location.hash = '#/docx'; }); await espera(1000);
  await p.evaluate((id) => { location.hash = '#/arq/' + id; }, ID); await p.waitForSelector('.dc-texto[contenteditable=true]'); await espera(900);
  await p.click('.dc-texto .dc-p'); await p.keyboard.press('Control+End'); await espera(200);
  await p.keyboard.press('Shift+F5'); await espera(600);
  const onde = await p.evaluate(() => { const s = getSelection(); const n = s.anchorNode && (s.anchorNode.nodeType === 3 ? s.anchorNode.parentElement : s.anchorNode); const par = n && n.closest('.dc-p'); return par ? par.textContent : ''; });
  certo(onde.includes('(mexido aqui)'), JSON.stringify({ onde }));
});

await caso('L-26 a: Localizar acha o texto de dentro do link e do campo', async () => {
  const ARQ = join(pasta, 'tudo.docx'); execFileSync('python3', [join(AQUI, 'gerar-doc-tudo.py'), ARQ], { stdio: 'ignore' });
  await p.click('.tab:has-text("Arquivo")');
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.click('.ribbon [data-cmd="arquivo.abrirWord"]')]);
  await fc.setFiles(ARQ); await espera(3000);
  await p.click('.dc-texto .dc-p'); await p.keyboard.press('Control+f'); await p.waitForSelector('[data-busca-q]');
  const n = async (q) => { await p.fill('[data-busca-q]', q); await espera(900); const t = await p.$eval('[data-busca-conta]', (e) => e.textContent); const m = / de (\d+)/.exec(t); return m ? Number(m[1]) : 0; };
  const total = await n('procedimento de exemplo');
  /* o achado (o link, na 2.ª folha) vem para a tela: antes, com o cursor na caixa, a folha não rolava até ele */
  await p.keyboard.press('Enter'); await espera(700);
  const topo = await p.evaluate(() => { const e = document.querySelector('.dc-achado-atual'); return e ? Math.round(e.getBoundingClientRect().top) : -1; });
  const data = await n('10/12/2026');
  certo(total === 1 && data >= 1 && topo > 150 && topo < 860, JSON.stringify({ total, data, topo }));
  return `link: ${total}; campo de data: ${data}`;
});

await caso('sem erros no console', async () => { certo(!erros.length, erros.slice(0, 5).join(' | ')); });
console.log(`\n${ok} ok, ${falhas} falhas  (fotos de falha em ${pasta})`);
await nav.close(); srv.fechar();
process.exit(falhas ? 1 : 0);
