/* v0.6.246 (limpeza de defeitos antigos): o contorno e a alça da imagem girada acompanham o giro (L-124 a), o aviso de quem abre .ods e a
   conferência do D-90 (os títulos da seleção acendem inteiros, de cinco jeitos). PC. Dados inventados. Uso: node scripts/_rodar.mjs testar-limpeza-v06246 */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { abrirSemeado, espera } from './layout/semente.mjs';
const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro' }); p.setDefaultTimeout(8000);
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await espera(150); }, foto = async (n) => { if (FOTOS) { await espera(300); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
await p.goto(BASE + '#/inicio'); await p.click('[data-novo=planilha]'); await p.waitForSelector('.sup-planilha .pl-cv'); await espera(700);

await passo('girada', async () => {
  const png = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 240; c.height = 120; const x = c.getContext('2d'); x.fillStyle = '#2e7d32'; x.fillRect(0, 0, 240, 120); x.fillStyle = '#ffd54f'; x.fillRect(20, 20, 80, 80); return c.toDataURL('image/png').split(',')[1]; });
  await ir('D6'); await p.locator('.tabs .tab:has-text("Inserir")').first().click(); await p.locator('[data-arq-imagem]').setInputFiles({ name: 'placa.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }); await p.waitForSelector('[data-obj-tipo=imagem]'); await espera(400);
  const img = p.locator('[data-obj-tipo=imagem]').first(); await img.dblclick(); await p.waitForSelector('.pl-jimg'); await p.locator('[data-im-girar="90"]').click(); await p.locator('[data-im-ok]').click(); await espera(400); await img.click(); await espera(300);
  const m = await img.evaluate((e) => { const r = (x) => { const b = x.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom].map(Math.round); }; const a = e.querySelector('.pl-obj-alca'), al = r(a), g = r(e.querySelector('.pl-obj-giro') || e); return { q: r(e.querySelector('.pl-img-quadro')), g, sombra: getComputedStyle(e).boxShadow, contorno: getComputedStyle(e).outlineStyle, al }; });
  diz('imagem girada: o contorno fica em cima da imagem, não reto', JSON.stringify(m.q) === JSON.stringify(m.g) && m.sombra === 'none' && m.contorno === 'none', JSON.stringify(m));
  diz('imagem girada: a alça de tamanho fica no canto da imagem', m.al[0] >= m.q[0] - 12 && m.al[2] <= m.q[2] + 12 && m.al[1] >= m.q[1] - 12 && m.al[3] <= m.q[3] + 12, JSON.stringify(m)); await foto('imagem-girada');
  const mx = (m.al[0] + m.al[2]) / 2, my = (m.al[1] + m.al[3]) / 2; await p.mouse.move(mx, my); await p.mouse.down(); await p.mouse.move(mx, my + 60, { steps: 6 }); await p.mouse.up(); await espera(300);
  const q2 = await img.evaluate((e) => { const b = e.querySelector('.pl-img-quadro').getBoundingClientRect(); return b.bottom - b.top; }); diz('puxar a alça para baixo aumenta a imagem girada para baixo', q2 > m.q[3] - m.q[1] + 40, q2 + ' de ' + (m.q[3] - m.q[1]));
});
await passo('títulos', async () => {
  await p.keyboard.press('Escape'); const k = () => p.evaluate(() => { const cv = document.querySelector('.pl-cv'), c = document.createElement('canvas'), f = cv.width / cv.getBoundingClientRect().width; c.width = cv.width; c.height = cv.height; const x = c.getContext('2d'); x.drawImage(cv, 0, 0); const cor = (a, b) => [...x.getImageData(Math.round(a * f), Math.round(b * f), 1, 1).data].join(), faixa = (l) => { const n = new Map(); l.forEach((v) => n.set(v, (n.get(v) || 0) + 1)); const base = [...n].sort((a, b) => b[1] - a[1])[0][0], o = []; let i0 = -1; [...l, base].forEach((v, i) => { if (v !== base && i0 < 0) i0 = i; if (v === base && i0 >= 0) { if (i - i0 > 6) o.push([i0, i]); i0 = -1; } }); return o; }; return { c: faixa(Array.from({ length: 460 }, (_, i) => cor(31 + i, 4)))[0], l: faixa(Array.from({ length: 440 }, (_, i) => cor(3, 26 + i)))[0] }; });
  const g = await p.locator('.pl-cv').boundingBox(); await ir('A10'); const a = await k(); await ir('B11'); const b = await k(), quer = JSON.stringify({ c: [a.c[0], b.c[1]], l: [a.l[0], b.l[1]] });
  const A = [g.x + 31 + (a.c[0] + a.c[1]) / 2, g.y + 26 + (a.l[0] + a.l[1]) / 2], B = [g.x + 31 + (b.c[0] + b.c[1]) / 2, g.y + 26 + (b.l[0] + b.l[1]) / 2], ruins = [];
  const conf = async (n) => { await espera(150); const v = JSON.stringify(await k()); if (v !== quer) ruins.push(n + ' ' + v); };
  await ir('A10:B11'); await conf('caixa de nome'); for (const [n, de, ate] of [['arrastando', A, B], ['de trás para a frente', B, A]]) { await p.mouse.move(...de); await p.mouse.down(); await p.mouse.move(...ate, { steps: 6 }); await p.mouse.up(); await conf(n); }
  await p.mouse.click(...A); await p.keyboard.press('Shift+ArrowRight'); await p.keyboard.press('Shift+ArrowDown'); await conf('Shift + setas'); await p.mouse.click(...A); await p.keyboard.down('Shift'); await p.mouse.click(...B); await p.keyboard.up('Shift'); await conf('Shift + clique');
  diz('D-90: A10:B11 acende as letras A e B e os números 10 e 11 inteiros, de cinco jeitos', !ruins.length, quer + ' · ' + ruins.join(' | '));
});
await passo('ods', async () => {
  await p.evaluate(([b, n]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [readFileSync(new URL('../testes/amostras/amostra-antigos.ods', import.meta.url)).toString('base64'), 'Contas.ods']);
  await p.locator('[data-excel-abrir]').click(); await p.waitForFunction(() => /veio do/.test(document.body.innerText)); const t = await p.evaluate(() => document.body.innerText.match(/.*veio do.*/)[0]); diz('abrir .ods diz que veio do .ods', /veio do arquivo \.ods/.test(t), t);
});
diz('nenhum erro na tela', !erros.length, erros.slice(0, 2).join(' | ')); console.log(`testar-limpeza-v06246: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
