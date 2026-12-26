/* v0.6.258: o começo comum dos roteiros de tela: abre o app semeado (PC ou CEL=1), solta arquivos, tira fotos e conta os acertos. */
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import { basename } from 'node:path';
import { abrirSemeado } from '../layout/semente.mjs';
export async function comecar({ w = 1366, h = 860, toque = false } = {}) {
  const CEL = process.env.CEL === '1', BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  let ok = 0, ruim = 0; const diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
  const { ctx, page: p, erros } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(CEL ? { w: 390, h: 844, toque: true, escala: 2 } : { w, h, toque }) }); p.setDefaultTimeout(9000);
  await ctx.addInitScript((c) => { if (c) globalThis.EFC_CEL_ABAS = true; }, CEL); await p.goto(BASE + '#/inicio'); await p.reload(); await p.waitForTimeout(800);
  const foto = async (n, op = {}) => { if (FOTOS) { await p.waitForTimeout(500); await p.screenshot({ path: `${FOTOS}/${n}.png`, ...op }); } };
  const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n')[0]); await foto('falha-' + n.replace(/\W+/g, '-').slice(0, 40)); await p.keyboard.press('Escape').catch(() => {}); } };
  const soltar = (arq, nome = basename(arq)) => p.evaluate(([b2, n2]) => { const s = atob(b2), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); const dt = new DataTransfer(); dt.items.add(new File([u], n2)); for (const e of ['dragenter', 'dragover', 'drop']) document.body.dispatchEvent(new DragEvent(e, { bubbles: true, cancelable: true, dataTransfer: dt })); }, [readFileSync(arq).toString('base64'), nome]);
  /** abre um arquivo do Office pela tela de Início e espera aparecer o seletor */
  const abrir = async (arq, sel, espera = 1500) => { await p.goto(BASE + '#/inicio'); await p.waitForTimeout(600); await soltar(arq); const b = p.locator('[data-excel-abrir]'); await Promise.race([p.waitForSelector(sel, { timeout: 40000 }), b.waitFor({ timeout: 40000 })]).catch(() => {}); if (await b.count()) await b.click(); await p.waitForSelector(sel, { timeout: 40000 }); await p.waitForTimeout(espera); };
  /** Planilha: vai para a célula (Caixa de Nome) e lê ou escreve */
  const ir = async (ref) => { const i = p.locator('.pl-nome input, input.pl-nome').first(); await i.click(); await i.fill(ref); await i.press('Enter'); await p.waitForTimeout(150); };
  /** a busca de comandos (Alt+Q ou a lupa): escolhe pelo nome */
  const comando = async (nome) => { if (CEL) await p.locator('.topbar [aria-label="O que você quer fazer?"]').first().click(); else await p.keyboard.press('Alt+q'); const i = p.locator('.paleta input').first(); await i.waitFor(); await i.fill(nome); await p.waitForTimeout(350); await i.press('Enter'); await p.waitForTimeout(300); };
  /** Planilha: o valor mostrado da célula */
  const valor = async (ref) => { await ir(ref); const alvo = ref.toUpperCase(); await p.waitForFunction((x) => ((document.querySelector('.pl-cap') || {}).getAttribute?.('aria-label') || '').startsWith('Célula ' + x + ':'), alvo, { timeout: 3000 }).catch(() => {}); return ((await p.locator('.pl-cap').getAttribute('aria-label')) || '').replace(/^Célula [A-Z]+\d+: /, ''); };
  /** v0.6.275: o dedo de verdade (eventos de toque do navegador): tocar, arrastar (seg = segurar antes) e segurar */
  let cdp = null; const T = async (type, pts) => { cdp = cdp || await ctx.newCDPSession(p); return cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts }); };
  const dedo = {
    tocar: async (x, y, n = 1) => { for (let i = 0; i < n; i++) { await T('touchStart', [{ x, y, id: 1 }]); await p.waitForTimeout(40); await T('touchEnd', []); await p.waitForTimeout(n > 1 ? 90 : 300); } await p.waitForTimeout(300); },
    arrastar: async (x, y, dx, dy, { seg = 0, meio = null } = {}) => { await T('touchStart', [{ x, y, id: 1 }]); if (seg) await p.waitForTimeout(seg); for (let i = 1; i <= 12; i++) { await T('touchMove', [{ x: x + dx * i / 12, y: y + dy * i / 12, id: 1 }]); await p.waitForTimeout(16); } if (meio) await meio(); await T('touchEnd', []); await p.waitForTimeout(500); },
    segurar: async (x, y) => { await T('touchStart', [{ x, y, id: 1 }]); await p.waitForTimeout(800); await T('touchEnd', []); await p.waitForTimeout(400); },
  };
  const fim = async () => { const e = erros.filter((x) => !/ERR_|Failed to load|net::/.test(String(x))); diz('nenhum erro no console', !e.length, e.slice(0, 2).join(' | ')); await nav.close(); console.log(`${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0); };
  return { CEL, BASE, FOTOS, ctx, p, erros, diz, passo, foto, soltar, abrir, ir, comando, valor, dedo, fim };
}
