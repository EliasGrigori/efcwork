/* v0.7.42 (escolha do dono, 13/12; G08 da Cropwise): no Ponto, "Buscar praga" e a estrela das favoritas.
   - a busca acha em todas as pragas da área, também nas de "Mais pragas", sem acento; limpar volta ao normal;
   - a estrela é da pessoa (guardada no celular) e põe a praga no alto da lista aberta, mesmo se estava em "Mais pragas".
   Escrito ANTES: na v0.7.41 tem de falhar. */
import { servir, navegador, contexto, abrir, noCentro, teste, confere } from '../_app.mjs'; import { clica } from './_visita.mjs';
const GEO = { permissions: ['geolocation'], geolocation: { latitude: -5.2731, longitude: -38.1547, accuracy: 5 } };
const grupos = p => p.evaluate(() => [...document.querySelectorAll('#pf .pr-g')].filter(e => e.offsetParent).map(e => e.querySelector('.pr-gn').textContent.trim()));
async function abrePonto(c, p) {
  /* pragas do dia da acerola: só a primeira; as outras vão para "Mais pragas" */
  await p.evaluate(() => { const gs = pragasDe(area('TD03')).filter(g => (g.indicadores || []).length); D.cfg = D.cfg || {}; D.cfg.doDia = Object.assign({}, D.cfg.doDia, { [Catalogo.canon(area('TD03').cultura)]: [gs[0].id] }); layers.length = 0; go('monitorar', { id: 'TD03' }); });
  await noCentro(c, p, 'TD03'); await clica(p, 'marcar'); await p.waitForTimeout(700);
}
export default [
  teste('"Buscar praga" acha também as de Mais pragas, sem acento; limpar volta ao normal', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, GEO), p = await abrePonto(c, await abrir(c, s.url)) || null; const pg = (await c.pages())[0];
      confere(await pg.locator('#pf-b').count() === 1, 'o Ponto não tem "Buscar praga"');
      const antes = await grupos(pg); confere(antes.length === 1, 'o teste precisa de 1 praga do dia aberta (veio ' + antes.length + ')');
      await pg.fill('#pf-b', 'acaro'); await pg.waitForTimeout(400);
      const achou = await grupos(pg); confere(achou.length >= 1 && achou.every(n => /Ácaro/.test(n)), 'a busca "acaro" mostrou: ' + JSON.stringify(achou));
      confere(await pg.evaluate(() => document.activeElement && document.activeElement.id === 'pf-b'), 'o campo perdeu o foco ao digitar');
      await pg.evaluate(() => { const b = [...document.querySelectorAll('#pf .pr-g')].find(e => /Ácaro/.test(e.textContent)).querySelector('[data-act=mv][data-d="1"]'); b.click(); }); await pg.waitForTimeout(300);
      confere(await pg.evaluate(() => Object.keys(M.cur.v).some(k => /acaro/.test(k) && M.cur.v[k] === 1)), 'contar pela busca não anotou no ponto');
      await pg.fill('#pf-b', ''); await pg.waitForTimeout(400);
      confere(JSON.stringify(await grupos(pg)) === JSON.stringify(antes) && await pg.locator('#pf [data-act=maisPragas]').count() === 1, 'limpar a busca não voltou ao normal');
      confere(!pg.erros.length, pg.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('a estrela põe a praga no alto da lista aberta e fica guardada no celular', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, GEO); let p = await abrir(c, s.url); await abrePonto(c, p);
      await clica(p, 'maisPragas'); await p.waitForTimeout(300);
      const alvo = await p.evaluate(() => { const g = [...document.querySelectorAll('#pf .pr-g')].pop(); g.querySelector('[data-act=favPr]').click(); return g.querySelector('.pr-gn').textContent.trim(); }); await p.waitForTimeout(400);
      await clica(p, 'maisPragas'); await p.waitForTimeout(300); /* fecha as outras: a favorita continua aberta, no alto */
      const g1 = await grupos(p); confere(g1[0] === alvo, 'a favorita não subiu: ' + JSON.stringify(g1) + ' (alvo ' + alvo + ')');
      await p.close(); p = await abrir(c, s.url); await abrePonto(c, p);
      const g2 = await grupos(p); confere(g2[0] === alvo, 'a favorita não ficou guardada: ' + JSON.stringify(g2));
      confere(await p.evaluate(() => document.querySelector('#pf .pr-g [data-act=favPr]').getAttribute('aria-pressed')) === 'true', 'a estrela não diz que está ligada');
      confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
];
