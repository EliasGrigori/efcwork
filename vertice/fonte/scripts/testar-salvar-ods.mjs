/* v0.6.243: Arquivo › Salvar como .ods, na tela: baixa, abre de novo no Vértice e, quando há LibreOffice na máquina, ele também abre. PC e, com CEL=1 (testar-salvar-ods-cel), celular. Dados inventados.
   Uso: node scripts/_rodar.mjs testar-salvar-ods   (FOTOS=<pasta> guarda as telas; GUARDAR=<pasta> guarda o .ods) */
import { chromium } from 'playwright';
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abrirSemeado } from './layout/semente.mjs';
const CEL = process.env.CEL === '1', BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, tmp = mkdtempSync(join(tmpdir(), 'ods-')), am = (n) => new URL('../testes/amostras/' + n, import.meta.url).pathname;
const nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
const { page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? { w: 390, h: 844, toque: true, escala: 2 } : {}) }); p.setDefaultTimeout(9000);
const foto = async (n) => { if (FOTOS) { await p.waitForTimeout(300); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } };
const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n').slice(0, process.env.TUDO ? 14 : 1).join(' ')); } };
const soltar = async (arq, nome) => { await p.evaluate(([b, n]) => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [readFileSync(arq).toString('base64'), nome]); await p.waitForTimeout(1500); if (!await p.locator('.pl-cv').count()) await p.locator('.janela .btn.primary').last().click(); await p.waitForSelector('.pl-cv'); await p.waitForTimeout(700); };
const abaArq = async () => { if (CEL && !await p.locator('.tabs .tab:has-text("Arquivo")').first().isVisible().catch(() => false)) { await p.locator('button:has-text("Abas")').first().click(); await p.waitForTimeout(250); } await p.locator('.tabs .tab:has-text("Arquivo")').first().click(); await p.waitForTimeout(200); };
const salvar = async (n) => { await abaArq(); const b = p.locator('.ribbon [data-cmd="arquivo.exportarOds"]').first(); await b.scrollIntoViewIfNeeded(); const [d] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), b.click()]); const arq = join(tmp, n); await d.saveAs(arq); await p.waitForTimeout(400); return { arq, nome: d.suggestedFilename() }; };
const cx = p.locator('.pl-nome'), barra = async (e) => { await cx.fill(e); await cx.press('Enter'); await p.waitForTimeout(150); return (await p.locator('.pl-fx-campo').innerText()).trim(); }, toast = () => p.locator('.toast').last().innerText().catch(() => ''), inicio = async () => { await p.goto(BASE + '#/'); await p.waitForTimeout(500); };
let um = null;
await passo('salvar', async () => {
  await soltar(am('amostra-v06176.xlsx'), 'Leituras.xlsx'); await foto('antes'); um = await salvar('um.ods'); diz('baixa com o nome da planilha', um.nome === 'Leituras.ods', um.nome); diz('avisa que ficou pronto', /Leituras\.ods/.test(await toast()), await toast()); await foto('salvo');
  const b = readFileSync(um.arq); diz('é um .ods de verdade', b.subarray(30, 84).toString() === 'mimetypeapplication/vnd.oasis.opendocument.spreadsheet'); if (process.env.GUARDAR) copyFileSync(um.arq, join(process.env.GUARDAR, 'Leituras.ods'));
});
await passo('abrir de novo', async () => {
  await inicio(); await soltar(um.arq, 'Volta.ods'); diz('as abas voltam', await p.locator('.pl-aba').count() >= 4); diz('a fórmula volta', await barra('I4') === '=CONT.SE(F3:F22;"Refazer")', await barra('I4')); diz('o nome definido volta', await barra('I7') === '=I2*Taxa', await barra('I7')); await barra('A1'); await foto('volta');
});
await passo('o que não cabe', async () => { await inicio(); await soltar(am('amostra-excel3.xlsx'), 'Minis.xlsx'); await salvar('dois.ods'); diz('conta o que não vai', /não leva igual: minigráfico/.test(await toast()), await toast()); await foto('aviso'); });
await passo('LibreOffice', async () => { const so = ['/usr/bin/soffice', '/usr/local/bin/soffice', '/usr/bin/libreoffice'].find(existsSync); if (!so) { console.log('     (sem LibreOffice nesta máquina)'); return; } execFileSync(so, ['--headless', '--convert-to', 'csv', '--outdir', tmp, um.arq], { stdio: 'ignore', timeout: 90000 }); const t = readFileSync(join(tmp, 'um.csv'), 'utf8'); diz('o LibreOffice abre e calcula', /Total de caixas,+480/.test(t) && !/#NAME|Err:/.test(t), t.slice(0, 200)); });
diz('console sem erros', !erros.length, erros.slice(0, 2).join(' | '));
await nav.close(); console.log(`testar-salvar-ods${CEL ? '-cel' : ''}: ${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0);
