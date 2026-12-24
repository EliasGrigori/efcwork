/* v0.6.246 (V244-S1): a foto da função IMAGEM na grade, na impressão, sem internet e a segurança (só https; colar página com foto não chama site nenhum).
   As fotos são respondidas pelo próprio teste (endereço inventado). PC e, com CEL=1 (testar-imagem-internet-cel), celular.
   Uso: node scripts/_rodar.mjs testar-imagem-internet   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { abrirSemeado } from './layout/semente.mjs';
const CEL = process.env.CEL === '1', BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS;
const png = (cor, w, h) => execFileSync('python3', ['-c', `import sys,io
from PIL import Image, ImageDraw
im=Image.new('RGB',(${w},${h}),'${cor}'); d=ImageDraw.Draw(im); d.ellipse((${w}*.2,${h}*.15,${w}*.8,${h}*.85),fill='#ffffff'); b=io.BytesIO(); im.save(b,'PNG'); sys.stdout.buffer.write(b.getvalue())`]);
const IMG = { 'mamao.png': png('#f28c28', 200, 100), 'acerola.png': png('#d0202e', 120, 120), 'presa.png': png('#2e7d32', 160, 90) };
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? { w: 390, h: 844, toque: true, escala: 2 } : {}) }); p.setDefaultTimeout(8000);
const pedidos = []; await p.context().route('https://fotos.exemplo.test/**', async (r) => {
  const n = new URL(r.request().url()).pathname.slice(1), h = await r.request().allHeaders(); pedidos.push({ n, ref: h.referer || '', cors: h['sec-fetch-mode'] === 'cors' });
  if (!IMG[n]) return r.fulfill({ status: 404, body: '' }); await r.fulfill({ contentType: 'image/png', body: IMG[n], headers: n === 'presa.png' ? {} : { 'access-control-allow-origin': '*' } });
});
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(300); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
await p.goto(BASE + '#/inicio'); await p.click('[data-novo=planilha]'); await p.waitForSelector('.sup-planilha .pl-cv'); await p.waitForTimeout(600);
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(150); };
const por = async (c, t) => { await ir(c); await p.keyboard.press('Delete'); await p.locator('.pl-fx-campo').click(); await p.keyboard.type(t); await p.keyboard.press('Enter'); await p.waitForTimeout(250); };
/* quantos pontos da cor pedida a grade tem */
const pontos = (cor) => p.evaluate(([r, g, b]) => { const cv = document.querySelector('.pl-cv'), k = document.createElement('canvas'); k.width = cv.width; k.height = cv.height; const x = k.getContext('2d'); x.drawImage(cv, 0, 0); let d; try { d = x.getImageData(0, 0, k.width, k.height).data; } catch { return -1; } let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - r) < 12 && Math.abs(d[i + 1] - g) < 12 && Math.abs(d[i + 2] - b) < 12) n++; return n; }, cor);
const U = 'https://fotos.exemplo.test/', LARANJA = [242, 140, 40], VERM = [208, 32, 46];

await passo('grade', async () => {
  await por('A1', 'mamao'); await por('A2', 'acerola');
  await por('B1', `=IMAGEM("${U}"&A1&".png";"Foto do mamão")`); await p.waitForTimeout(700); const n1 = await pontos(LARANJA); diz('a foto da IMAGEM aparece na célula', n1 > 100, n1 + ' pontos');
  await por('B2', `=IMAGEM("${U}"&A2&".png";"Foto da acerola")`); await por('C1', '=PROCX("acerola";A1:A2;B1:B2)'); await p.waitForTimeout(700); const n2 = await pontos(VERM); await por('C1', '=B2'); await p.waitForTimeout(400); diz('quem busca a célula (PROCX e =B2) mostra a mesma foto', n2 > 100 && await pontos(VERM) >= n2 * 0.9, n2 + '');
  await ir('B1'); diz('para as contas e o leitor de tela, a célula é a descrição', /Foto do mamão/.test(await p.locator('.pl-cap').getAttribute('aria-label')), await p.locator('.pl-cap').getAttribute('aria-label'));
  await por('A1', 'acerola'); await p.waitForTimeout(500); diz('mudar a célula do endereço troca a foto', await pontos(LARANJA) < 20 && await pontos(VERM) > n2, String(await pontos(LARANJA))); await por('A1', 'mamao'); await p.waitForTimeout(500);
  if (!CEL) { await p.evaluate(() => 0); await ir('B1:C2'); } await foto('imagem-grade');
});
await passo('impressão', async () => {
  await ir('A1'); await p.keyboard.press('Escape'); await p.keyboard.press('Control+p'); await p.waitForSelector('.imp-svg svg'); await p.waitForTimeout(800);
  const h = await p.locator('.imp-svg').first().innerHTML(); diz('a foto sai na impressão', (h.match(/<image [^>]*href="data:image\/png/g) || []).length === 3 && !/Foto do mam/.test(h.replace(/aria-label="[^"]*"/g, '')), String((h.match(/<image /g) || []).length)); await foto('imagem-imprimir'); await p.keyboard.press('Escape'); await p.waitForTimeout(400);
});
await passo('não abre', async () => {
  await por('D1', `=IMAGEM("${U}nao-existe.png";"Sem foto")`); await p.waitForTimeout(700); await ir('D1'); diz('foto que não abre: fica a descrição', /Sem foto/.test(await p.locator('.pl-cap').getAttribute('aria-label')) && pedidos.some((x) => x.n === 'nao-existe.png'));
  await por('D2', `=IMAGEM("${U}presa.png";"Só para ver")`); await p.waitForTimeout(900); diz('site que não deixa copiar: a foto aparece assim mesmo', await pontos([46, 125, 50]) !== 0); await foto('imagem-descricao');
  diz('o pedido não diz de onde veio', pedidos.every((x) => !x.ref), JSON.stringify(pedidos.filter((x) => x.ref).slice(0, 2)));
});
await passo('segurança', async () => {
  const n = pedidos.length, colar = () => p.evaluate((u) => { const dt = new DataTransfer(); dt.setData('text/html', `<p>texto <img src="${u}espiao.png"></p><table><tr><td><img src="${u}espiao2.png">x</td></tr></table>`); dt.setData('text/plain', 'texto'); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt })); }, U);
  await ir('F1'); await colar(); await p.waitForTimeout(700); await p.keyboard.press('Escape');
  await p.goto(BASE + '#/inicio'); await p.waitForTimeout(500); await p.click('[data-novo=docx]'); await p.waitForSelector('.dc-texto[contenteditable=true]'); await p.waitForTimeout(900); await p.click('.dc-texto'); await colar(); await p.waitForTimeout(900);
  diz('colar uma página com fotos de um site não chama o site (Planilha e Documento)', !pedidos.slice(n).some((x) => /espiao/.test(x.n)), JSON.stringify(pedidos.slice(n)));
});
const feios = erros.filter((e) => !/404|Failed to load resource|CORS policy/.test(e)); diz('nenhum erro na tela', !feios.length, feios.slice(0, 2).join(' | '));
console.log(`testar-imagem-internet${CEL ? '-cel' : ''}: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
