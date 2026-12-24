/* v0.6.245: colar fórmula em texto (D-110), digitar logo depois do Enter na Caixa de Nome (D-112) e, no Kanban com mil cartões,
   só o cartão movido é refeito (PC). PC e, com CEL=1 (testar-estabilidade-2-cel), celular. Dados inventados.
   Uso: node scripts/_rodar.mjs testar-estabilidade-2   (FOTOS=<pasta> guarda as telas) */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado } from './layout/semente.mjs';
import { abrirQuadroGrande } from './medir-quadro-grande.mjs';
const CEL = process.env.CEL === '1', BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, tmp = mkdtempSync(join(tmpdir(), 'est2-'));
const arq = join(tmp, 'Caixas.xlsx'); execFileSync('python3', ['-c', `import openpyxl,sys
w=openpyxl.Workbook(); s=w.active; s.title='Caixas'
for r in [['Dia','Manhã','Tarde'],['Seg',10,20],['Ter',12,18],['Qua',9,25]]: s.append(r)
w.save(sys.argv[1])`, arq]);
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? { w: 390, h: 844, toque: true, escala: 2 } : {}) }); p.setDefaultTimeout(8000);
const foto = async (q, n) => { if (FOTOS) { await q.waitForTimeout(300); await q.screenshot({ path: `${FOTOS}/${n}.png` }); } };
await p.evaluate(([b, n]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [readFileSync(arq).toString('base64'), 'Caixas.xlsx']);
await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(600);
const cx = p.locator('.pl-nome'), ir = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(200); }, barra = async (e) => { await ir(e); return (await p.locator('.pl-fx-campo').innerText()).trim().replace(/‹[^›]*›/g, ''); };

await passo('colar', async () => {
  await ir('E2'); await p.evaluate(() => { const dt = new DataTransfer(); dt.setData('text/plain', 'Total\t=B2+C2\t=SOMA(B2:C4)'); document.activeElement.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, cancelable: true, clipboardData: dt })); }); await p.waitForTimeout(500);
  diz('D-110: o texto copiado de fora com fórmulas entra (E2)', await barra('E2') === 'Total', await barra('E2'));
  diz('D-110: a primeira fórmula entra como fórmula (F2)', await barra('F2') === '=B2+C2', await barra('F2'));
  diz('D-110: a segunda também (G2)', await barra('G2') === '=SOMA(B2:C4)', await barra('G2')); await foto(p, 'colar-formula');
});
await passo('caixa de nome', async () => {
  const lidos = []; for (const e of ['B8', 'C9', 'B40', 'C10']) { await cx.fill(e); await cx.press('Enter'); await p.keyboard.type('123'); await p.keyboard.press('Enter'); await p.waitForTimeout(250); lidos.push(e + '=' + await barra(e)); }
  diz('D-112: digitar logo depois do Enter na Caixa de Nome escreve tudo', lidos.join(' ') === 'B8=123 C9=123 B40=123 C10=123', lidos.join(' '));
  const foco = await p.evaluate(() => { const n = document.querySelector('.pl-nome'); n.focus(); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(n, 'C12'); n.dispatchEvent(new Event('input', { bubbles: true })); n.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true })); return new Promise((r) => setTimeout(() => r(document.activeElement.className), 80)); });
  diz('Enter muito rápido na Caixa de Nome: o teclado fica na grade', /pl-cap/.test(foco), foco);
  await ir('B2:C4'); diz('a Caixa de Nome continua marcando faixas (B2:C4)', /B2/.test(await cx.inputValue()) || /B2/.test(await p.locator('.pl-cap').getAttribute('aria-label')));
  await ir('Turno_1'); await ir('A1'); await ir('Turno_1'); diz('e dando nome à seleção (volta para B2)', /Célula B2/.test(await p.locator('.pl-cap').getAttribute('aria-label')), await p.locator('.pl-cap').getAttribute('aria-label')); await foto(p, 'caixa-de-nome');
});
diz('nenhum erro na tela', !erros.length, erros.slice(0, 2).join(' | '));

if (!CEL) await passo('kanban', async () => {
  const { p: q } = await abrirQuadroGrande(nav, BASE), er = []; q.on('pageerror', (e) => er.push(String(e)));
  await q.reload(); await q.waitForFunction(() => document.querySelectorAll('.qi-postit').length >= 1000, null, { timeout: 120000 }); await q.waitForTimeout(1200);
  await q.click('button[role=tab]:has-text("Kanban")'); await q.waitForSelector('.kb-col .kb-card'); await q.waitForTimeout(1500);
  /* o React guarda em cada elemento as propriedades da última vez que ele foi refeito: se o objeto mudou, o cartão foi refeito */
  const guardar = () => q.evaluate(() => { window.__p = new Map([...document.querySelectorAll('.kb-card')].map((e) => [e.dataset.item, e[Object.keys(e).find((k) => k.startsWith('__reactProps'))]])); return window.__p.size; });
  const refeitos = () => q.evaluate(() => [...document.querySelectorAll('.kb-card')].filter((e) => window.__p.get(e.dataset.item) !== e[Object.keys(e).find((k) => k.startsWith('__reactProps'))]).length);
  const total = await guardar();
  const c = await q.evaluate(() => { const e = document.querySelector('.kb-col .kb-card[data-item]'), r = e.getBoundingClientRect(), d = document.querySelectorAll('.kb-col')[2].getBoundingClientRect(); return { id: e.dataset.item, x: r.left + 20, y: r.top + 14, dx: d.left + 80, dy: r.top + 150 }; });
  await q.mouse.click(c.x, c.y); await q.waitForTimeout(400); const nSel = await refeitos(); diz(`marcar um cartão refaz só ele (${total} cartões)`, nSel <= 2, nSel + ' refeitos'); await foto(q, 'kanban-antes');
  const colDe = () => q.evaluate((id) => [...document.querySelectorAll('.kb-col')].findIndex((k) => k.querySelector(`[data-item="${id}"]`)), c.id);
  await q.mouse.move(c.x, c.y); await q.mouse.down(); for (let i = 1; i <= 20; i++) { await q.mouse.move(c.x + ((c.dx - c.x) * i) / 20, c.y + ((c.dy - c.y) * i) / 20); await q.waitForTimeout(16); } const azul = await q.evaluate(() => String(getSelection()).length); await foto(q, 'kanban-arrastando'); await q.mouse.up(); await q.waitForTimeout(1500);
  diz('D-113: arrastar não marca de azul o texto dos outros cartões', !azul, azul + ' letras marcadas');
  diz('o cartão foi para a terceira coluna', await colDe() === 2, String(await colDe())); await foto(q, 'kanban-solto');
  await q.keyboard.press('Control+z'); await q.waitForTimeout(1200); diz('desfazer leva de volta para a primeira', await colDe() === 0, String(await colDe()));
  await q.locator(`.kb-card[data-item="${c.id}"]`).dblclick({ position: { x: 60, y: 40 } }); await q.waitForTimeout(600); const abriu = await q.locator('.kb-edita').count(); diz('D-114: logo depois de desfazer, o toque duplo abre a escrita (os cartões não deslizam de novo)', abriu === 1); if (!abriu) return; await q.locator('.kb-edita').fill('Texto novo do cartão'); await q.keyboard.press('Control+Enter'); await q.waitForTimeout(600);
  diz('escrever no cartão continua certo', /Texto novo do cartão/.test(await q.locator(`.kb-card[data-item="${c.id}"]`).innerText()));
  diz('nenhum erro no quadro', !er.length, er.slice(0, 2).join(' | '));
});
console.log(`testar-estabilidade-2${CEL ? '-cel' : ''}: ${ok} ok, ${ruim} falha(s)`); await nav.close(); process.exit(ruim ? 1 : 0);
