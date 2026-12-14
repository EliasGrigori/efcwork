/* O app abre no modo de demonstração, na versão certa, sem erro, e cada tela principal abre sem erro. */
import fs from 'node:fs'; import path from 'node:path'; import { servir, navegador, contexto, abrir, teste, confere } from '../_app.mjs';
const RAIZ = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..');
const VERSAO = fs.readFileSync(path.join(RAIZ, 'src/versao.js'), 'utf8').match(/const VERSAO = '([0-9.]+)'/)[1];
export default [
  teste('abre na versão ' + VERSAO + ', com áreas no mapa e sem erro', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b), p = await abrir(c, s.url);
      confere(await p.evaluate(() => VERSAO) === VERSAO, 'versão errada'); confere(await p.locator('.mon-area').count() > 5, 'mapa sem áreas'); confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('as telas principais abrem sem erro (celular e PC)', async () => {
    const s = await servir(), b = await navegador(); try {
      for (const vp of [{ width: 390, height: 800 }, { width: 1366, height: 800 }]) {
        const c = await contexto(b, { viewport: vp }), p = await abrir(c, s.url);
        const telas = [['root', 'semana'], ['root', 'notas'], ['root', 'mais'], ['go', 'tals'], ['go', 'prg'], ['go', 'pfx'], ['go', 'sync'], ['go', 'ativ'], ['area', 'TD03']];
        for (const [f, v] of telas) {
          await p.evaluate(([f, v]) => { layers.length = 0; if (f === 'root') root(v); else if (f === 'area') go('area', { id: v }); else go(v); }, [f, v]); await p.waitForTimeout(500);
          confere(await p.locator('[data-s=' + (f === 'area' ? 'area' : v) + ']').count() > 0, 'a tela ' + v + ' não abriu (' + vp.width + ' px)');
        }
        await p.evaluate(() => resumoArea && 0).catch(() => {});
        confere(!p.erros.length, vp.width + ' px: ' + p.erros.join(' | ')); await c.close();
      }
    } finally { await b.close(); s.fechar(); }
  }),
];
