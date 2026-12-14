/* v0.7.40 (escolha do dono, 13/12): a planilha das tabelas (Atividades e Semana no PC) e o contorno do talhão em GeoJSON e KML levam
   o estádio da área da última visita. Escrito ANTES: na v0.7.39 tem de falhar. */
import { servir, navegador, contexto, abrir, teste, confere } from '../_app.mjs';
export default [
  teste('a planilha de Atividades tem a coluna Estádio; na Semana (PC) ela vem escondida e entra na planilha quando ligada em Colunas', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, { viewport: { width: 1366, height: 800 }, hasTouch: false }), p = await abrir(c, s.url);
      await p.evaluate(() => { layers.length = 0; go('ativ'); }); await p.waitForTimeout(1200);
      await p.evaluate(() => { const t = [...document.querySelectorAll('[data-act=atAba][data-v=tab]')].filter(e => e.offsetParent).pop(); if (t) t.click(); }); await p.waitForTimeout(900);
      const r = await p.evaluate(() => { const out = {}; for (const id of ['ativ']) { const cfg = TB[id]; if (!cfg) { out[id] = 'sem tabela'; continue; } const d = tbLinhasTexto(cfg), i = d.cab.indexOf('Estádio'), j = d.cab.indexOf('Talhão'); out[id] = i < 0 ? 'sem coluna' : (d.linhas.find(l => l[j] === 'TD03') || [])[i]; } return out; });
      confere(r.ativ === 'Frutificação', 'Atividades: ' + JSON.stringify(r));
      await p.evaluate(() => { layers.length = 0; root('semana'); }); await p.waitForTimeout(1200);
      const r2 = await p.evaluate(() => { const cfg = TB.semana; if (!cfg) return 'sem tabela'; if (!(S.tb.semana.ocultas || []).includes('est')) return 'o Estádio devia vir escondido na Semana'; S.tb.semana.ocultas = S.tb.semana.ocultas.filter(k => k !== 'est'); /* a pessoa liga em Colunas */ const d = tbLinhasTexto(cfg), i = d.cab.indexOf('Estádio'), j = d.cab.indexOf('Talhão'); return i < 0 ? 'sem coluna' : (d.linhas.find(l => l[j] === 'TD03') || [])[i]; });
      confere(r2 === 'Frutificação', 'Semana: ' + r2); confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('o contorno do TD03 em GeoJSON e KML leva o estádio da área e a data da visita', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b), p = await abrir(c, s.url);
      const r = await p.evaluate(() => { const t = D.talhoes.find(x => x.codigo === 'TD03'), f = feicoesTalhao(t), g = JSON.parse(Exporta.geojson(f)).features[0].properties, k = Exporta.kml(f, 'TD03'); return { g, k: /Estádio da área: Frutificação/.test(k) }; });
      confere(r.g.estadio === 'Frutificação' && /^\d{4}-\d\d-\d\d$/.test(r.g.estadio_visita || ''), 'GeoJSON: ' + JSON.stringify(r.g)); confere(r.k, 'o KML não diz o estádio');
      confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
];
