/* ===== sev.js ===== */
/* Monitoramento · sev.js — regra de severidade (pura, sem tela). Prefixo: Sev.
   Regra observada no Cropwise (Etapa 1, 19/11/2026):
   - só conta indicador marcado para o mapa (mapa:true) e com limite para a metodologia da área;
   - cada ponto de amostra vira Equilíbrio (E), Controle (C) ou Dano (D) pelo valor do indicador;
   - (até a v0.4.1: a praga ficava no pior ponto; desde a v0.5.0, no resultado da visita, ver abaixo);
   - o talhão fica com o PIOR nível entre as pragas;
   - a cor vem do ÚLTIMO dia monitorado (v0.6.8: as visitas do mesmo dia entram juntas) e não envelhece (a idade aparece em dias, ao lado);
   - os limites mudam por metodologia (ex.: a mesma praga com limites diferentes em duas fazendas).
   SUPOSIÇÃO (não observada no Cropwise): valor IGUAL ao limite já conta como o nível do limite.
   Está concentrada em IGUAL_AO_LIMITE_CONTA para ser trocada num lugar só. */
const Sev = (function () {
  const ORDEM = { E: 0, C: 1, D: 2 };
  /* v0.6.0 · 'S' = monitorado, mas sem situação (nenhuma praga com limite foi avaliada): na Cropwise a célula fica cinza (C11) */
  const NOMES = { E: 'Equilíbrio', C: 'Controle', D: 'Dano', X: 'Sem visita', S: 'Sem situação', V: 'Vencida', F: 'Encerrado' };
  /* v0.6.0 · C12 · "Limite de dias" da Cropwise: passou de N dias da última visita, a cor deixa de valer (0 = sempre vale) */
  const vencida = (dias, limite) => +limite > 0 && dias != null && dias > +limite;
  /* v0.6.0 · inimigos naturais (ex.: crisopídeo) são anotados, mas nunca pintam a área (na Cropwise ficam sem cor: C10) */
  const naoPinta = praga => /inimigo/i.test(String((praga && praga.categoria) || ''));
  const IGUAL_AO_LIMITE_CONTA = true; /* suposição */
  const PRAZO_PADRAO_DIAS = 7;

  /* limites {c, d} do indicador para a metodologia (cai em 'padrao'); null se não há limite */
  function limitesDe(ind, metodologia, data) {
    if (data) ind = naData(ind, data);
    const L = ind && ind.limites; if (!L) return null;
    const x = (metodologia && L[metodologia]) || L.padrao;
    if (!x || typeof x.c !== 'number' || typeof x.d !== 'number') return null;
    return x;
  }
  /* nível de um valor; null se não for número */
  function nivel(valor, lim) {
    if (!lim || typeof valor !== 'number' || isNaN(valor)) return null;
    const ge = IGUAL_AO_LIMITE_CONTA ? (a, b) => a >= b : (a, b) => a > b;
    return ge(valor, lim.d) ? 'D' : ge(valor, lim.c) ? 'C' : 'E';
  }

  /* v0.6.14 · ITEM 382: o indicador como ele era numa data (histórico com vigência, nada se perde).
     O histórico (registros de mon_historico) é ligado ao indicador pelo Hist.liga, num campo que não vai para o banco (_hist).
     Cada registro diz: a partir de `desde`, os parâmetros passam a ser `depois` (e antes eram `antes`); `em` é a ordem de gravação.
     Por grupo de campos, contando só os registros que mudaram algum campo do grupo: a conta (tipo, base, Controle e Dano,
     sempre juntos, para nunca misturar um par que não existiu), o nome, a unidade e o "pinta o mapa".
     Na data D vale o gravado por último entre os que já valiam (desde <= D); antes de todos, o `antes` do primeiro;
     grupo que nunca mudou no histórico vem do cadastro de hoje. Sem histórico (ou sem data): o cadastro de hoje.
     Uma mudança com data para trás vale para o grupo inteiro que estava no formulário (revisor N1). */
  const GRUPOS_H = [['tipo', 'base', 'c', 'd'], ['nome'], ['unidade'], ['mapa']];
  const txt = v => (v == null ? '' : String(v));
  function naData(ind, data) {
    const h = ind && ind._hist; if (!data || !h || !h.length) return ind;
    const cache = ind._hc; if (cache && cache.has(data)) return cache.get(data);
    const cad = ind.limites && ind.limites.padrao, atual = { nome: ind.nome, tipo: ind.tipo || 'media', base: ind.base, unidade: ind.unidade, c: cad ? cad.c : null, d: cad ? cad.d : null, mapa: ind.mapa !== false };
    const P = Object.assign({}, atual), doHist = {};
    GRUPOS_H.forEach(g => {
      let ult = null, prim = null;
      h.forEach(x => { if (!x.depois || !g.some(k => k in x.depois)) return; if (x.antes && g.every(k => txt(x.antes[k]) === txt(x.depois[k]))) return; if (!prim) prim = x; if (x.desde <= data) ult = x; });
      const src = ult ? ult.depois : prim && prim.antes ? prim.antes : null;
      if (src) g.forEach(k => { if (k in src) { P[k] = src[k]; doHist[k] = true; } });
    });
    const mudou = ['tipo', 'base', 'c', 'd', 'mapa'].some(k => txt(P[k]) !== txt(atual[k])) || txt(P.nome) !== txt(atual.nome) || txt(P.unidade) !== txt(atual.unidade);
    let r = ind;
    if (mudou) {
      r = Object.assign({}, ind, { nome: P.nome || ind.nome, tipo: P.tipo || 'media', mapa: P.mapa !== false });
      if (P.unidade) r.unidade = P.unidade; else delete r.unidade;
      if (P.base != null && P.base !== '') r.base = P.base; else delete r.base;
      const L = Object.assign({}, ind.limites || {}); delete L.padrao;
      if (typeof P.c === 'number' && typeof P.d === 'number') L.padrao = { c: P.c, d: P.d };
      if (Object.keys(L).length) r.limites = L; else delete r.limites;
      const conta = ['tipo', 'base', 'c', 'd', 'mapa'].some(k => txt(P[k]) !== txt(atual[k]));
      Object.defineProperty(r, '_epoca', { value: conta ? { data: data } : null, enumerable: false });
      Object.defineProperty(r, '_mapaHist', { value: !!doHist.mapa, enumerable: false });
    }
    if (cache) cache.set(data, r); return r;
  }
  /* v0.6.14 · ITEM 384: porcentagem sem "avaliados por planta" (veio em branco da planilha): conta os atacados, sem porcentagem e sem cor */
  const semBase = ind => tipoDe(ind) === 'porcentagem' && !(Math.round(+String((ind && ind.base) || '').replace(',', '.')) >= 1);
  const pior = (a, b) => (a == null ? b : b == null ? a : ORDEM[b] > ORDEM[a] ? b : a);
  /* indicadores que entram no mapa: marcados e com limite */
  function contam(praga, metodologia, data) {
    if (naoPinta(praga) && !data) return [];
    /* revisor I2: indicador tirado do cadastro continua contando nas visitas de antes da data em que foi tirado */
    const l = (praga.indicadores || []).concat(data ? (praga._tirados || []).filter(t => data < t._ate) : []).map(i => naData(i, data));
    /* revisor I2: praga que virou Inimigo natural continua pintando nas visitas de antes da mudança (o histórico guarda o "mapa") */
    return l.filter(i => i.mapa && (!naoPinta(praga) || i._mapaHist) && !semBase(i) && limitesDe(i, metodologia));
  }
  /* v0.5.0 · contagem no estilo Cropwise (aprovado no ITEM 250, 22/11/2026), visto no Cropwise Protector:
     - cada amostra é UMA PLANTA; o monitor anota o número de cada indicador nela;
     - três tipos de indicador:
       'media'       → quantas unidades atacadas na planta (folhas, frutos...); resultado = média das plantas;
       'porcentagem' → quantas atacadas entre `base` avaliadas na planta (ex.: 6 ramos); resultado = soma ÷ (plantas × base) × 100;
       'presenca'    → tem ou não tem (1 ou 0); resultado = % das plantas com a praga;
     - o NÍVEL do indicador sai do RESULTADO DA VISITA (a média), comparado com os limites; a praga fica no pior
       indicador e o talhão na pior praga (a cor do talhão vermelho na Cropwise = alguma praga com média em Dano).
     Indicador antigo, sem tipo, conta como 'media'. */
  const tipoDe = ind => { const t = String((ind && ind.tipo) || '').toLowerCase().replace('ç', 'c'); return t === 'porcentagem' || t === 'presenca' ? t : 'media'; };
  const baseDe = ind => { const b = Math.round(+String((ind && ind.base) || '').replace(',', '.')); return b >= 1 ? b : 1; };
  /* valor de uma planta, limpo: texto vira número, negativo vira 0, porcentagem não passa da base, presença é 0 ou 1 */
  function limpa(x, ind) { const n = typeof x === 'string' ? +x.replace(',', '.') : x; if (typeof n !== 'number' || !isFinite(n)) return null; const t = tipoDe(ind), v = Math.max(0, n); return t === 'presenca' ? (v > 0 ? 1 : 0) : t === 'porcentagem' && !semBase(ind) ? Math.min(baseDe(ind), v) : v; }
  /* arredonda como o texto mostra (média 2 casas, % 1 casa): o nível sai do mesmo número que a pessoa lê */
  const arred = (v, ind) => { const k = tipoDe(ind) === 'media' ? 100 : 10; return Math.round(v * k) / k; };
  /* valor de UMA amostra na escala do limite (contagem, % da planta ou 0/100) */
  function escalaAmostra(x, ind) {
    x = limpa(x, ind); if (x == null || semBase(ind)) return null;
    const t = tipoDe(ind); return t === 'porcentagem' ? x / baseDe(ind) * 100 : t === 'presenca' ? x * 100 : x;
  }
  /* resultado do indicador na visita: { v, n, amostras, total, dist } (v na escala do limite; dist = quantas amostras com cada valor, para o histograma) */
  function resultado(visita, ind, metodologia) {
    ind = naData(ind, visita && visita.data); const xs = []; ((visita && visita.pontos) || []).forEach(p => { const x = limpa(p && p.v ? p.v[ind.id] : undefined, ind); if (x != null) xs.push(x); });
    if (!xs.length) return { v: null, n: null, amostras: 0, total: 0, dist: {}, ind: ind };
    const t = tipoDe(ind), soma = xs.reduce((a, b) => a + b, 0), dist = {}; xs.forEach(x => { dist[x] = (dist[x] || 0) + 1; });
    if (semBase(ind)) return { v: null, n: null, amostras: xs.length, total: soma, dist: dist, ind: ind, semBase: true, media: Math.round(soma / xs.length * 100) / 100 };
    const v = t === 'porcentagem' ? soma / (xs.length * baseDe(ind)) * 100 : t === 'presenca' ? xs.filter(x => x > 0).length / xs.length * 100 : soma / xs.length;
    const va = arred(v, ind); return { v: va, n: nivel(va, limitesDe(ind, metodologia)), amostras: xs.length, total: soma, dist: dist, ind: ind };
  }
  /* nível de UMA amostra (cor do pino): o valor dela na escala do limite */
  function nivelPonto(ponto, ind, metodologia) {
    ind = naData(ind, ponto && ponto._v && ponto._v.data);
    return nivel(escalaAmostra(ponto && ponto.v ? ponto.v[ind.id] : undefined, ind), limitesDe(ind, metodologia));
  }
  /* nível de um indicador na visita = o nível do RESULTADO (média), não o pior ponto (mudou na v0.5.0) */
  function nivelIndicador(visita, ind, metodologia) { return resultado(visita, ind, metodologia).n; }
  /* nível da praga = o pior entre os indicadores que contam */
  function nivelPraga(visita, praga, metodologia) {
    let r = null; contam(praga, metodologia, visita && visita.data).forEach(i => { r = pior(r, nivelIndicador(visita, i, metodologia)); }); return r;
  }
  /* nível de uma categoria (Doença, Inseto...) = a pior praga dela (a linha da categoria na tabela da Cropwise: C9) */
  function nivelCategoria(visita, pragas, categoria, metodologia) {
    let r = null; (pragas || []).filter(p => (p.categoria || 'Sem categoria') === categoria).forEach(p => { r = pior(r, nivelPraga(visita, p, metodologia)); }); return r;
  }
  /* nível da área = o pior entre as pragas; 'X' se não há visita; 'S' se houve visita mas nada com limite foi avaliado */
  function nivelArea(visita, pragas, metodologia) {
    if (!visita) return 'X';
    let r = null; (pragas || []).forEach(p => { r = pior(r, nivelPraga(visita, p, metodologia)); });
    return r == null ? 'S' : r;
  }
  /* pior amostra de um indicador: { v, n } (v na escala do limite); fica para mostrar ao lado da média */
  function piorLeitura(visita, ind, metodologia) {
    ind = naData(ind, visita && visita.data); let v = null; ((visita && visita.pontos) || []).forEach(p => { const x = escalaAmostra(p && p.v ? p.v[ind.id] : undefined, ind); if (x != null && (v == null || x > v)) v = x; });
    return { v: v, n: v == null ? null : nivel(v, limitesDe(ind, metodologia)) };
  }
  /* texto do resultado: "1,97 folhas por planta", "8,9 % de folhas atacadas", "5,1 % das plantas" */
  function texto(r, ind) {
    /* o tipo, a unidade e a base são os do dia da visita (o nome continua o que a tela pediu) */
    if (r && r.ind && ind && r.ind !== ind) ind = Object.assign({}, ind, { tipo: r.ind.tipo, unidade: r.ind.unidade, base: r.ind.base });
    if (r && r.semBase) return String(r.media.toFixed(2)).replace('.', ',') + ' ' + ((ind && ind.unidade) || 'atacados') + ' por planta (falta a base)';
    if (!r || r.v == null) return '—'; const t = tipoDe(ind), un = (ind && ind.unidade) || '';
    const num = (x, c) => x.toFixed(c).replace('.', ',');
    const nm = String((ind && ind.nome) || '').toLowerCase();
    return t === 'porcentagem' ? num(r.v, 1) + ' %' + (nm ? ' de ' + nm : '') : t === 'presenca' ? num(r.v, 1) + ' % das plantas' : num(r.v, 2) + (un ? ' ' + un + ' por planta' : ' por planta');
  }
  /* último monitoramento de uma área (o dia mais recente; v0.6.8: as visitas desse dia juntas) */
  /* v0.6.8: duas ou mais pessoas no mesmo dia e na mesma área contam como UM monitoramento (como na Cropwise):
     as amostras de todas entram juntas. Com uma visita só no dia, devolve a própria visita. */
  /* revisor 6: a mesma ordem em todo lugar (início da visita, depois o número) */
  const ordemDia = vs => vs.slice().sort((x, y) => String(x.inicio || '\uffff').localeCompare(String(y.inicio || '\uffff')) || String(x.id).localeCompare(String(y.id)));
  /* "Ana", "Ana e Bruno", "Ana, Bruno e Carla" */
  const listaNomes = ns => (ns.length < 2 ? ns.join('') : ns.slice(0, -1).join(', ') + ' e ' + ns[ns.length - 1]);
  function juntaDia(vs) {
    if (vs.length === 1) return vs[0]; vs = ordemDia(vs);
    /* revisor 5: soma só quando todas as visitas têm o campo (um campo ausente não vira zero) */
    const soma = k => vs.every(v => v[k] != null) ? vs.reduce((t, v) => t + (+v[k] || 0), 0) : undefined, nomes = [];
    vs.forEach(v => { const n = v.executor || ''; if (n && nomes.indexOf(n) < 0) nomes.push(n); });
    /* v0.7.36 · ITEM 965 (revisor da v0.7.36, achado 1): o estádio da área vem da última visita do dia que tem estádio */
    const comE = vs.filter(v => v.estadio != null);
    return { id: vs[0].id, areaId: vs[0].areaId, data: vs[0].data, executor: listaNomes(nomes), pontos: [].concat(...vs.map(v => v.pontos || [])), distM: soma('distM'), minutos: soma('minutos'), minDentro: soma('minDentro'), estadio: comE.length ? comE[comE.length - 1].estadio : undefined, _visitas: vs };
  }
  function ultimaVisita(visitas, areaId) {
    let d = null; (visitas || []).forEach(v => { if (v.areaId === areaId && (d == null || v.data > d)) d = v.data; });
    if (d == null) return null; return juntaDia((visitas || []).filter(v => v.areaId === areaId && v.data === d));
  }
  /* dias inteiros entre duas datas 'AAAA-MM-DD' (hoje - data) */
  function diasDesde(data, hoje) {
    const a = Date.UTC(+data.slice(0, 4), +data.slice(5, 7) - 1, +data.slice(8, 10));
    const b = Date.UTC(+hoje.slice(0, 4), +hoje.slice(5, 7) - 1, +hoje.slice(8, 10));
    return Math.round((b - a) / 86400000);
  }
  /* vencimento: dias que faltam para a próxima visita (negativo = atrasado) */
  function vencimento(dias, prazo) { return (prazo || PRAZO_PADRAO_DIAS) - dias; }
  /* estado completo da área para o mapa */
  function estadoArea(area, visitas, pragas, hoje, limiteDias) {
    const v = ultimaVisita(visitas, area.id);
    if (!v) return { nivel: 'X', dias: null, venc: null, visita: null };
    const dias = diasDesde(v.data, hoje);
    const n = nivelArea(v, pragas, area.metodologia);
    return { nivel: vencida(dias, limiteDias) ? 'V' : n, nivelVisita: n, dias: dias, venc: vencimento(dias, area.prazoDias), visita: v };
  }
  return { naData, semBase, vencida, naoPinta, nivelCategoria, ORDEM, NOMES, IGUAL_AO_LIMITE_CONTA, PRAZO_PADRAO_DIAS, limitesDe, nivel, pior, contam, tipoDe, baseDe, escalaAmostra, resultado, texto, nivelPonto, nivelIndicador, nivelPraga, nivelArea, piorLeitura, ultimaVisita, juntaDia, ordemDia, listaNomes, diasDesde, vencimento, estadoArea };
})();
if (typeof module !== 'undefined') module.exports = Sev;

