/* v0.7.36 · ITEM 965 (regra do dono, 11/12: "o estádio fenológico não é por planta, é por área"): um estádio por visita.
   Pedido no primeiro ponto; nos outros, uma linha com Trocar; Trocar vale para a visita toda (resposta do dono, 13/12);
   gravado na visita, no aparelho; o rascunho guarda; o Resumo e o "Pintar por Estádio" usam o da visita; as visitas antigas
   (estádio em cada ponto) continuam abrindo com o seu. Escrito ANTES da mudança: na v0.7.35 tem de falhar. */
import { servir, navegador, contexto, abrir, noCentro, teste, confere } from '../_app.mjs'; import { clica, fazVisita } from './_visita.mjs';
const GEO = { permissions: ['geolocation'], geolocation: { latitude: -5.2731, longitude: -38.1547, accuracy: 5 } };
const texto = p => p.evaluate(() => (document.querySelector('#pf') || document.body).innerText.replace(/\s+/g, ' '));
const nBotoes = p => p.evaluate(() => [...document.querySelectorAll('#pf [data-act=est]')].filter(e => e.offsetParent).length);
async function marca(c, p, k, est) { await noCentro(c, p, 'TD03', k * 0.0002); await clica(p, 'marcar'); await p.waitForTimeout(600);
  if (est != null) await p.evaluate(v => { const e = [...document.querySelectorAll('#pf [data-act=est][data-v="' + v + '"]')].filter(e => e.offsetParent).pop(); if (e) e.click(); }, est);
  await p.waitForTimeout(200); }
const salvaPt = async p => { await clica(p, 'nadaEnc'); await p.waitForTimeout(250); await clica(p, 'salvarPt'); await p.waitForTimeout(600); };
export default [
  teste('o primeiro ponto pede o "Estádio da área"; os outros mostram uma linha com Trocar; a visita grava o estádio', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, GEO), p = await abrir(c, s.url);
      await p.evaluate(() => { layers.length = 0; go('monitorar', { id: 'TD03' }); }); await noCentro(c, p, 'TD03');
      await marca(c, p, 0, null); const t1 = await texto(p);
      confere(/Estádio da área/.test(t1) && !/Estádio da planta/.test(t1), 'o primeiro ponto não diz "Estádio da área"');
      confere(await nBotoes(p) === 4, 'o primeiro ponto não mostra os 4 estádios');
      await p.evaluate(() => { const e = [...document.querySelectorAll('#pf [data-act=est][data-v="2"]')].pop(); e.click(); }); await salvaPt(p);
      await marca(c, p, 1, null); confere(await nBotoes(p) === 0, 'o segundo ponto mostra os 4 botões de novo');
      confere(/Frutificação/.test(await texto(p)) && await p.locator('#pf [data-act=estTroca]').count() === 1, 'o segundo ponto não tem a linha com Trocar');
      await salvaPt(p); confere(await p.evaluate(() => M.pontos.length) === 2, 'o segundo ponto não salvou sem tocar no estádio');
      await clica(p, 'fim'); await p.waitForTimeout(800); await clica(p, 'salvaVisita'); await p.waitForTimeout(1500);
      const v = await p.evaluate(async () => (await DB.col('visitas').all()).filter(x => x.areaId === 'TD03').sort((a, b) => String(b.fim || '').localeCompare(String(a.fim || '')))[0]);
      confere(v.estadio === 2, 'a visita não gravou o estádio da área (veio ' + v.estadio + ')');
      confere(v.pontos.every(q => q.estadio == null), 'os pontos novos ainda gravam estádio próprio');
      confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('Trocar no meio da visita vale para a visita toda e o rascunho guarda o estádio', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, GEO); let p = await abrir(c, s.url);
      await p.evaluate(() => { layers.length = 0; go('monitorar', { id: 'TD03' }); }); await noCentro(c, p, 'TD03');
      await marca(c, p, 0, 0); await salvaPt(p); await marca(c, p, 1, null); await salvaPt(p);
      await marca(c, p, 2, null); await clica(p, 'estTroca'); await p.waitForTimeout(300);
      confere(await nBotoes(p) === 4, 'Trocar não abriu os 4 estádios');
      await p.evaluate(() => { const e = [...document.querySelectorAll('#pf [data-act=est][data-v="1"]')].pop(); e.click(); }); await p.waitForTimeout(300);
      const tt = await p.evaluate(() => document.body.innerText); confere(/Vale também para os 2 pontos já marcados/.test(tt), 'não avisou que vale para os pontos já marcados');
      await salvaPt(p);
      confere(await p.evaluate(() => M.estadio) === 1, 'o estádio da visita não trocou');
      await p.close(); p = await abrir(c, s.url); /* fecha e abre: a visita em aberto volta */
      await p.evaluate(() => { layers.length = 0; go('monitorar', { id: 'TD03', retomar: true }); }); await p.waitForTimeout(1200); /* como o botão Retomar */
      confere(await p.evaluate(() => M.estadio) === 1, 'o rascunho perdeu o estádio da área (veio ' + await p.evaluate(() => M.estadio) + ')');
      confere(await p.evaluate(() => M.pontos.length) === 3, 'o rascunho perdeu pontos');
      confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('duas visitas novas no mesmo dia: o Resumo e o Pintar por Estádio mostram o estádio da área (revisor da v0.7.36, achado 1)', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, GEO), p = await abrir(c, s.url);
      for (let k = 0; k < 2; k++) await fazVisita(c, p, 2); /* fazVisita escolhe o último estádio (Colheita) */
      const r = await p.evaluate(() => { const v = Sev.ultimaVisita(D.visitas, 'TD03'); S.camPor = 'est'; return { n: (v._visitas || [v]).length, est: estVisita(v, null), grupo: camGrupo(area('TD03')), leg: camLegenda().tit }; });
      confere(r.n === 2, 'o dia não tem as 2 visitas (' + r.n + ')'); confere(r.est === 3 && r.grupo === 3, 'o dia com 2 visitas perdeu o estádio: ' + JSON.stringify(r));
      confere(r.leg === 'Estádio da área na última visita', 'legenda: ' + r.leg);
      await p.evaluate(() => { layers.length = 0; go('area', { id: 'TD03' }); }); await p.waitForTimeout(1500); await clica(p, 'resumoA'); await p.waitForTimeout(1000);
      confere(/Média de cada indicador · visita [^·]+· Colheita/.test(await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))), 'o Resumo do dia com 2 visitas não mostra o estádio');
      confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('visita em aberto de antes da versão: o estádio passa para a visita só se todos os pontos tiverem o mesmo', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b), p = await abrir(c, s.url);
      const r = await p.evaluate(() => [estDoRascunho({ estPadrao: 1, pontos: [{ estadio: 1 }, { estadio: 1 }] }), estDoRascunho({ estPadrao: 1, pontos: [{ estadio: 0 }, { estadio: 1 }] }),
        estDoRascunho({ pontos: [{ estadio: 2 }, { estadio: 2 }] }), estDoRascunho({ pontos: [] }), estDoRascunho({ estadio: 3, pontos: [{ estadio: 1 }] })]);
      confere(JSON.stringify(r) === '[1,null,2,null,3]', 'estDoRascunho: ' + JSON.stringify(r));
    } finally { await b.close(); s.fechar(); }
  }),
  teste('visita antiga abre com o estádio de cada ponto; Resumo e Pintar por Estádio usam o da visita', async () => {
    const s = await servir(), b = await navegador(); try { const c = await contexto(b, GEO), p = await abrir(c, s.url);
      /* visita antiga (da demonstração): estádio em cada ponto, nenhum na visita */
      const r = await p.evaluate(() => { const v = D.visitas.filter(x => x.areaId === 'TD03').sort((a, b) => String(b.data).localeCompare(String(a.data)))[0];
        return { temNaVisita: v.estadio != null, est: estVisita(v, null), doPonto: estVisita(v, v.pontos[0]) }; });
      confere(!r.temNaVisita && r.est === 2 && r.doPonto === 2, 'a visita antiga não abre com o estádio dos pontos: ' + JSON.stringify(r));
      /* visita nova com estádio só na visita */
      const r2 = await p.evaluate(() => { const v = { estadio: 0, pontos: [{ v: {} }, { v: {} }] }; return [estVisita(v, null), estVisita(v, v.pontos[0])]; });
      confere(r2[0] === 0 && r2[1] === 0, 'a visita nova não usa o estádio da visita');
      await p.evaluate(() => { layers.length = 0; go('area', { id: 'TD03' }); }); await p.waitForTimeout(1500); await clica(p, 'resumoA'); await p.waitForTimeout(1000);
      confere(/Média de cada indicador · visita [^·]+· Frutificação/.test(await p.evaluate(() => document.body.innerText.replace(/\s+/g, ' '))), 'o Resumo não mostra o estádio da área');
      const leg = await p.evaluate(() => { S.camPor = 'est'; return { tit: camLegenda().tit, g: camGrupo(area('TD03')) }; });
      confere(leg.tit === 'Estádio da área na última visita' && leg.g === 2, 'Pintar por Estádio na visita antiga: ' + JSON.stringify(leg));
      confere(!p.erros.length, p.erros.join(' | '));
    } finally { await b.close(); s.fechar(); }
  }),
];
