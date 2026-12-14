/* sev.js: juntar as visitas do mesmo dia guarda o estádio da área (v0.7.36, revisor da v0.7.36, achado 1). */
import { createRequire } from 'node:module'; import { teste, confere } from '../_app.mjs';
const require = createRequire(import.meta.url); const Sev = require('../../src/sev.js');
export default [
  teste('o dia com 2 visitas leva o estádio da última que tem estádio', () => {
    const vs = [{ id: 'a', areaId: 'T', data: '2026-11-19', inicio: '2026-11-19T08:00', estadio: 1, pontos: [{}] }, { id: 'b', areaId: 'T', data: '2026-11-19', inicio: '2026-11-19T10:00', estadio: 2, pontos: [{}] }];
    confere(Sev.juntaDia(vs).estadio === 2, 'veio ' + Sev.juntaDia(vs).estadio); confere(Sev.juntaDia(vs.slice().reverse()).estadio === 2, 'a ordem da lista mudou o resultado');
    confere(Sev.juntaDia([vs[0], { id: 'c', areaId: 'T', data: '2026-11-19', inicio: '2026-11-19T11:00', pontos: [] }]).estadio === 1, 'a visita sem estádio apagou o estádio do dia');
    confere(Sev.juntaDia([{ id: 'x', pontos: [] }, { id: 'y', pontos: [] }]).estadio === undefined, 'inventou estádio');
  }),
];
