/* ===== seed.js ===== */
/* Monitoramento · seed.js — dados de demonstração (inventados) num lugar neutro (sem relação com a fazenda real). Prefixo: Seed.
   Só roda no modo local e só se as coleções estiverem vazias. Nada daqui vai para a conta real. */
const Seed = (function () {
  const BASE = [-5.2731, -38.1547];
  const rng = s => () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const dataAntes = (hoje, n) => { const d = new Date(hoje + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
  /* v0.5.0 · pragas no estilo Cropwise (tipos e limites INVENTADOS para a demonstração; os reais vêm do técnico):
     [id, nome, científico, categoria, [[id do indicador, nome, tipo, unidade, base, controle, dano]...]] */
  const PRAGAS = [
    ['mancha', 'Vírus-da-mancha-anelar', 'Mosaico-do-mamoeiro', 'Doença', [['mancha_fo', 'Folhas atacadas', 'media', 'folhas', 0, 1, 3], ['mancha_fr', 'Frutos atacados', 'media', 'frutos', 0, 0.5, 1.5]]],
    ['acaro', 'Ácaro-rajado', 'Tetranychus urticae', 'Ácaro', [['acaro_i', 'Folhas atacadas', 'porcentagem', 'folhas', 6, 20, 40]]],
    ['tripes', 'Tripes', 'Thysanoptera', 'Inseto', [['tripes_i', 'Ramos atacados', 'porcentagem', 'ramos', 6, 20, 40]]],
    ['pulgao', 'Pulgão', 'Aphis spp.', 'Inseto', [['pulgao_i', 'Ramos com colônia', 'porcentagem', 'ramos', 6, 20, 40]]],
    ['antrac', 'Antracnose', 'Colletotrichum sp.', 'Doença', [['antrac_i', 'Plantas com lesão', 'presenca', '', 0, 25, 50]]]
  ].map(p => ({ id: p[0], nome: p[1], cientifico: p[2], categoria: p[3], indicadores: p[4].map(q => Object.assign({ id: q[0], nome: q[1], tipo: q[2], mapa: true, limites: { padrao: { c: q[5], d: q[6] } } }, q[3] ? { unidade: q[3] } : {}, q[4] ? { base: q[4] } : {})) }));
  /* v0.6.0 · inimigo natural (C10): é contado, mas não pinta. Valores tirados de uma conta fixa, sem mexer no sorteio das outras pragas */
  const INIMIGO = { id: 'cris', nome: 'Crisopídeo', cientifico: 'Chrysoperla sp.', categoria: 'Inimigo natural', indicadores: [{ id: 'cris_i', nome: 'Larvas e adultos', tipo: 'media', unidade: 'insetos', mapa: false }] };
  /* uma área: pontos em serpentina dentro do polígono, com um foco de infestação */
  function pontosDe(area, hot, idade, semente) {
    const R = rng(semente), P = area.poly, cx = Geo.caixa(P), alt = Geo.dist(cx[0], [cx[1][0], cx[0][1]]), larg = Geo.dist(cx[0], [cx[0][0], cx[1][1]]);
    const esp = Math.max(18, Math.sqrt(area.ha * 10000 / 13)), linhas = [];
    const foco = [cx[0][0] + (cx[1][0] - cx[0][0]) * (.25 + R() * .5), cx[0][1] + (cx[1][1] - cx[0][1]) * (.25 + R() * .5)];
    for (let y = esp * .6, k = 0; y < alt; y += esp, k++) {
      const row = [];
      for (let x = esp * .6; x < larg; x += esp) { const p = Geo.destino(Geo.destino(cx[0], 0, y), 90, x); if (Geo.dentro(p, P)) row.push(p); }
      if (row.length) linhas.push(k % 2 ? row.reverse() : row);
    }
    return linhas.flat().map((p, i) => {
      const d = Geo.dist(p, foco) / esp, v = {};
      PRAGAS.forEach((g, j) => g.indicadores.forEach((ind, k) => { const pico = (hot * 2 + j % 2) * Math.exp(-d * d / 5) * (idade ? .7 : 1), x = Math.max(0, Math.round(pico + R() * 1.6 - .6 - j * .3 - k * .5)); v[ind.id] = ind.tipo === 'porcentagem' ? Math.min(ind.base, x) : ind.tipo === 'presenca' ? (x > 1 ? 1 : 0) : x; }));
      v.cris_i = (i * 7 + semente) % 5 === 0 ? 1 : 0;
      return { i: i + 1, lat: +p[0].toFixed(6), lng: +p[1].toFixed(6), hora: (7 + Math.floor(i / 6)) + ':' + String((i * 7) % 60).padStart(2, '0'), estadio: 2, foto: i % 3 === 0, v: v };
    });
  }
  function gerar(hoje) {
    const pivos = [], areas = [], visitas = [], notas = [], fixos = [];
    const novoPivo = (id, nome, centro, raio, n, cultura, setores) => {
      pivos.push({ id, nome, centro, raioM: raio, n, cultura, fazenda: 'Demonstração' });
      Geo.dividirPivo(centro, raio, n).forEach((s, k) => {
        const [nm, dias, hot] = setores[k]; areas.push({ id: nm, nome: nm, tipo: 'setor', pivoId: id, rumo0: s.rumo0, rumo1: s.rumo1, poly: s.poly, ha: +s.ha.toFixed(2), cultura, metodologia: 'padrao', prazoDias: 7, fazenda: 'Demonstração', _dias: dias, _hot: hot });
      });
    };
    const c1 = Geo.destino(BASE, 0, 0), c2 = Geo.destino(BASE, 90, 640);
    novoPivo('P4', 'Pivô A', c1, 260, 4, 'Acerola', [['TD01', 3, 0], ['TD02', 9, 3], ['TD03', 3, 1], ['TD04', 3, 0]]);
    novoPivo('P5', 'Pivô B', c2, 220, 2, 'Mamão', [['TD05', 7, 2], ['TD06', 2, 0]]);
    const sul = Geo.destino(BASE, 180, 420);
    [['TD07', 'Acerola', 0, 0, 21, 3], ['TD08', 'Goiaba', 1, 0, 15, 1], ['TD09', 'Mamão', 2, 0, 8, 0], ['TD10', 'Acerola', 0, 1, 6, 0], ['TD11', 'Goiaba', 1, 1, 4, 1], ['TD12', 'Acerola', 2, 1, 2, 0]].forEach((t, i) => {
      const o = Geo.destino(Geo.destino(sul, 90, t[2] * 230 - 230), 180, t[3] * 230), a = [o, Geo.destino(o, 0, 160 + (i % 2) * 20), Geo.destino(Geo.destino(o, 0, 170), 90, 190 - (i % 3) * 15), Geo.destino(o, 90, 180)];
      areas.push({ id: t[0], nome: t[0], tipo: 'talhao', pivoId: null, poly: a, ha: +Geo.areaHa(a).toFixed(2), cultura: t[1], metodologia: 'padrao', prazoDias: 7, fazenda: 'Demonstração', _dias: t[4], _hot: t[5] });
    });
    areas.forEach((a, i) => {
      [0, 7, 14].forEach((extra, k) => {
        const idade = k, data = dataAntes(hoje, a._dias + extra);
        visitas.push({ id: 'v_' + a.id + '_' + k, areaId: a.id, data, executor: 'Monitor da demonstração', distM: Math.round(Geo.caminho(a.poly) * 1.4), minutos: 60 + i * 3, pontos: pontosDe(a, a._hot, idade, i * 31 + k * 7 + 5) });
      });
    });
    /* v0.6.8 · no último monitoramento do TD10, duas pessoas (Ana e Bruno, nomes inventados) dividiram o talhão: cada uma tem a sua visita no mesmo dia */
    visitas.filter(v => v.id === 'v_TD10_0').forEach(v => { const m = Math.ceil(v.pontos.length / 2), b = v.pontos.slice(m).map((p, k) => Object.assign({}, p, { i: k + 1 })), d = v.distM;
      v.pontos = v.pontos.slice(0, m); v.distM = Math.round(d * .55); v.minutos = 34; v.executor = 'Ana';
      visitas.push({ id: 'v_TD10_0b', areaId: v.areaId, data: v.data, executor: 'Bruno', distM: Math.round(d * .5), minutos: 31, pontos: b }); });
    /* C11: na última visita do TD12 só o inimigo natural foi contado; a área fica 'Monitorado, sem situação' */
    visitas.filter(v => v.id === 'v_TD12_0').forEach(v => v.pontos.forEach(p => { p.v = { cris_i: p.v.cris_i }; }));
    areas.forEach(a => { delete a._dias; delete a._hot; });
    notas.push({ id: 'n1', assunto: 'Falha na irrigação do TD02', areaId: 'TD02', data: dataAntes(hoje, 2), avisar: true, texto: '' }, { id: 'n2', assunto: 'Folhas amareladas perto do canal', areaId: 'TD07', data: dataAntes(hoje, 7), avisar: false, texto: '' });
    fixos.push({ id: 'f1', tipo: 'Pluviômetro', nome: 'PL-01', pos: Geo.destino(BASE, 270, 330) }, { id: 'f2', tipo: 'Ponto genérico', nome: 'Formigueiro 3', pos: Geo.destino(sul, 90, 120) });
    /* C2: o cadastro é o talhão (formato do sv2_talhoes, com o desenho codificado) */
    const talhoes = areas.map(a => ({ id: a.id, codigo: a.nome, pivo: a.pivoId ? (pivos.find(p => p.id === a.pivoId) || {}).nome || '' : '', hectares: +a.ha.toFixed(1), cultura: a.cultura.toUpperCase(), variedade: '',
      ativo: true, geo: Geo.codifica(a.poly), geoHa: a.ha, geoFonte: a.tipo === 'setor' ? 'pivo' : 'cantos', pivoGeo: a.tipo === 'setor' ? { pivoId: a.pivoId, rumo0: a.rumo0, rumo1: a.rumo1 } : null,
      metodologia: 'padrao', prazoDias: 7, fazenda: 'Demonstração', inicio: '2026-01-01' }));
    /* C12: um talhão encerrado (safra fechada), que só aparece com "Mostrar encerrados" */
    { const o = Geo.destino(Geo.destino(sul, 90, 460), 180, 230), P = [o, Geo.destino(o, 0, 160), Geo.destino(Geo.destino(o, 0, 160), 90, 180), Geo.destino(o, 90, 180)];
      talhoes.push({ id: 'TD13', codigo: 'TD13', pivo: '', hectares: +Geo.areaHa(P).toFixed(1), cultura: 'GOIABA', variedade: '', ativo: false, fim: dataAntes(hoje, 40), geo: Geo.codifica(P), geoHa: +Geo.areaHa(P).toFixed(2), geoFonte: 'cantos', pivoGeo: null, metodologia: 'padrao', prazoDias: 7, fazenda: 'Demonstração', inicio: '2025-01-01' }); }
    /* v0.7.30 · ITENS 930 e 931: duas aplicações no TD02 e a chuva do PL-01 (inventadas; "Produto teste", nenhum produto de verdade) */
    const aplicacoes = [{ id: 'ap1', areaId: 'TD02', data: dataAntes(hoje, 12), produto: 'Produto teste A', alvo: 'Ácaro-rajado', obs: '', autor: 'Monitor da demonstração' },
      { id: 'ap2', areaId: 'TD02', data: dataAntes(hoje, 3), produto: 'Produto teste B', alvo: 'Outro', obs: 'Vetor do vírus', autor: 'Monitor da demonstração' }];
    const chuva = [[20, 12], [19, 4], [15, 22], [9, 8], [8, 15], [2, 6]].map(([d, mm], i) => ({ id: 'ch' + (i + 1), fixoId: 'f1', data: dataAntes(hoje, d), mm, autor: 'Monitor da demonstração' }));
    /* v0.7.34 · ITEM 952: três armadilhas inventadas (AR-01 e AR-02 no TD07, AR-03 no TD08) e as leituras de 7 em 7 dias */
    const cen = id => { const a = areas.find(x => x.id === id); return a ? Geo.centro(a.poly) : BASE; };
    [['f3', 'AR-01', 'TD07', 225, 60], ['f4', 'AR-02', 'TD07', 135, 60], ['f5', 'AR-03', 'TD08', 225, 60]].forEach(([id, nm, tl, rumo, m]) => fixos.push({ id, tipo: 'Armadilha', modelo: 'McPhail', nome: nm, pos: Geo.destino(cen(tl), rumo, m) }));
    const moscas = []; [['f3', [1, 2, 3]], ['f4', [0, 1, 2]], ['f5', [4, 6, 9]]].forEach(([fx, ns]) => ns.forEach((n, k) => { const d = 21 - 7 * k; moscas.push({ id: 'ms' + fx + k, fixoId: fx, data: dataAntes(hoje, d), moscas: n, dias: k ? 7 : null, mad: k ? Math.round(n / 7 * 100) / 100 : null, autor: 'Monitor da demonstração' }); }));
    return { pragas: PRAGAS.concat([INIMIGO]), pivos, areas, talhoes, visitas, notas, fixos, aplicacoes, chuva, moscas, centro: BASE };
  }
  /* grava no banco local se ainda estiver vazio */
  /* v0.6.7 · fazenda e estruturas de demonstração (inventadas): o contorno abraça os talhões, com folga de uns 260 m */
  function estruturas(areas) {
    const pts = areas.flatMap(a => a.poly), lat0 = Math.min(...pts.map(p => p[0])), lat1 = Math.max(...pts.map(p => p[0])), lng0 = Math.min(...pts.map(p => p[1])), lng1 = Math.max(...pts.map(p => p[1]));
    const m = 260 / 111320, ml = m / Math.cos(lat0 * Math.PI / 180), c = [(lat0 + lat1) / 2, (lng0 + lng1) / 2];
    const faz = [[lat1 + m, lng0 - ml * .3], [lat1 + m * .6, lng1 + ml], [c[0], lng1 + ml * 1.3], [lat0 - m, lng1 + ml * .5], [lat0 - m * .8, lng0 - ml], [c[0] + m * .3, lng0 - ml * 1.2]];
    const ret = (o, w, h) => { const a = Geo.destino(o, 0, h), b = Geo.destino(a, 90, w), d = Geo.destino(o, 90, w); return [o, a, b, d]; };
    const sede0 = Geo.destino(Geo.destino([lat0, lng0], 180, 150), 90, 20), galp0 = Geo.destino(sede0, 90, 60);
    const r6 = p => p.map(q => [+q[0].toFixed(6), +q[1].toFixed(6)]), poly = p => ({ geo: Geo.codifica(r6(p)), ha: +Geo.areaHa(p).toFixed(2), pos: null });
    return [
      Object.assign({ id: 'fazenda', cat: 'fazenda', nome: 'Fazenda Demonstração', fonte: 'cantos' }, poly(faz)),
      Object.assign({ id: 'est-sede', cat: 'sede', nome: 'Sede', fonte: 'cantos' }, poly(ret(sede0, 34, 22))),
      Object.assign({ id: 'est-galpao', cat: 'galpao', nome: 'Galpão de insumos', fonte: 'cantos' }, poly(ret(galp0, 40, 24))),
      { id: 'est-poco', cat: 'poco', nome: 'Poço 1', fonte: 'cantos', pos: r6([Geo.destino(sede0, 300, 190)])[0], geo: null, ha: null },
      { id: 'est-beb', cat: 'bebedouro', nome: 'Bebedouro', fonte: 'cantos', pos: r6([Geo.destino(galp0, 100, 75)])[0], geo: null, ha: null },
      { id: 'est-agua', cat: 'coleta_agua', nome: 'Coleta de água 1', fonte: 'cantos', pos: r6([Geo.destino(sede0, 120, 30)])[0], geo: null, ha: null }
    ];
  }
  async function aplicar(dados, hoje) {
    const novo = !(await dados.col('talhoes').all()).length; let g = null;
    if (novo) {
      g = gerar(hoje);
      for (const k of ['pragas', 'pivos', 'talhoes', 'visitas', 'notas', 'fixos', 'aplicacoes', 'chuva', 'moscas']) for (const x of g[k]) await dados.col(k).set(x.id, (({ id, ...r }) => r)(x));
      await dados.col('config').set('geral', { centro: g.centro, hoje: hoje, zoom: 15, limiteDias: 0, estruturasDemo: false });
    }
    /* v0.6.7: estruturas entram uma vez só (também numa demonstração que já existia); apagar não traz de volta */
    const cfg = await dados.col('config').get('geral');
    if (!(cfg && cfg.estruturasDemo) && !(await dados.col('estruturas').all()).length) {
      /* revisor 17: a marca vai antes das estruturas (se o app fechar no meio, não volta a semear) */
      if (cfg) await dados.col('config').update('geral', { estruturasDemo: true }); else await dados.col('config').set('geral', { estruturasDemo: true });
      g = g || gerar(hoje); for (const x of estruturas(g.areas)) await dados.col('estruturas').set(x.id, (({ id, ...r }) => r)(x)); }
    return novo;
  }
  return { gerar, aplicar, PRAGAS, BASE };
})();
if (typeof module !== 'undefined') module.exports = Seed;

