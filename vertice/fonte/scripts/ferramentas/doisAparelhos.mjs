/* v0.6.266: dois aparelhos (dois navegadores separados) na mesma nuvem do Cwork. CEL=1: o segundo é um celular. */
import { chromium } from 'playwright'; import { abrirSemeado } from '../layout/semente.mjs'; import { criarLoja, moldura } from './nuvemCwork.mjs';
export const ANA = { uid: 'uAna1', nome: 'Ana Teste', perfil: 'principal', salvar: true }, BIA = { uid: 'uBia2', nome: 'Bia Teste', perfil: 'secundario', estrela: true, salvar: true };
export async function comecarNuvem() {
  const BASE = process.argv[2] || 'http://localhost:8731/', FOTOS = process.env.FOTOS, CEL = process.env.CEL === '1', nav = await chromium.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }), loja = criarLoja();
  let ok = 0, ruim = 0; const abertos = [], diz = (n, v, x = '') => { if (v) ok++; else ruim++; console.log((v ? 'ok   ' : 'FALHA ') + n + (v ? '' : ' · ' + x)); };
  const aparelho = async (u, { cel = false, antes = null } = {}) => {
    const { ctx, page } = await abrirSemeado(nav, BASE, { reduzido: true, tema: process.env.TEMA || 'claro', ...(cel ? { w: 390, h: 844, toque: true, escala: 2 } : { w: 1366, h: 768 }) }); if (antes) { await page.evaluate(antes); await page.reload(); await page.waitForTimeout(500); }
    await page.goto('about:blank'); const m = await moldura(ctx, BASE, u, loja, cel ? { w: 390, h: 844 } : {}); const f = m.f, p = m.p; await page.close();
    const a = { ...m, ctx, u, cel, ir: async (r) => { await f.evaluate((x) => { location.hash = '#/' + x; }, r); await p.waitForTimeout(700); },
      sincronizar: async () => { await f.evaluate(() => dispatchEvent(new Event('online'))); await p.waitForTimeout(1600); }, semInternet: async (v = true) => { await ctx.setOffline(v); await p.waitForTimeout(v ? 200 : 2500); },
      texto: () => f.evaluate(() => document.body.innerText), foto: async (n) => { if (FOTOS) { await f.evaluate(() => document.querySelectorAll('.toast').forEach((t) => { if (/cópia em conflito/.test(t.innerText)) t.style.visibility = 'hidden'; })).catch(() => {}); /* os modelos de exemplo têm o mesmo id nos dois aparelhos: só no teste */ await p.waitForTimeout(500); await p.screenshot({ path: `${FOTOS}/${n}.png` }); } },
      comando: async (n) => { if (cel) await f.locator('.topbar [aria-label="O que você quer fazer?"]').first().click(); else await f.locator('body').press('Alt+q'); const i = f.locator('.paleta input').first(); await i.waitFor(); await i.fill(n); await p.waitForTimeout(350); await i.press('Enter'); await p.waitForTimeout(400); },
      async janelaLancar(id, pasta) { await a.ir('arq/' + id); await f.waitForSelector('.wk-main'); await p.waitForTimeout(1000); await a.comando('Lançar na pasta'); await f.waitForSelector('[data-lc-pasta]'); if (pasta) await f.selectOption('[data-lc-pasta]', pasta); await p.waitForTimeout(700); return (await f.locator('[data-lc-numero]').innerText()).replace(/\s+/g, ' '); },
      async lancar(id, pasta) { const n = await a.janelaLancar(id, pasta); await f.click('[data-lc-confirmar]'); await f.waitForSelector('[data-lc-faixa]', { timeout: 20000 }); await p.waitForTimeout(500); return { previsto: n, selo: (await f.locator('[data-lc-faixa]').innerText()).replace(/\s+/g, ' ') }; } };
    abertos.push(a); return a;
  };
  const passo = async (n, f) => { try { await f(); } catch (e) { diz(n, false, String(e.message).split('\n')[0].slice(0, 260)); for (const [i, a] of abertos.entries()) await a.foto(`falha-${i}-` + n.replace(/\W+/g, '-').slice(0, 30)).catch(() => {}); } };
  /* a sequência negada é o empate de dois aparelhos: a regra deixa passar um só, e o outro pega o número seguinte */
  const fim = async () => { const e = abertos.flatMap((a) => a.erros); diz('nenhum erro solto', !e.length, e.slice(0, 2).join(' | ')); diz('nada foi negado pelas regras do Firebase', !loja.negados.filter((x) => !/não existe|sem leitura|ficha fora da regra seq-/.test(x)).length, loja.negados.slice(0, 2).join(' | ')); await nav.close(); console.log(`${ok} ok, ${ruim} falha(s)`); process.exit(ruim ? 1 : 0); };
  return { BASE, CEL, loja, aparelho, diz, passo, fim, ANO: new Date().getFullYear() };
}
