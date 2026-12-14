/* ===== hist.js ===== */
/* Monitoramento · hist.js — histórico dos parâmetros das pragas (v0.6.14, ITEM 382). Lógica pura, sem tela. Prefixo: Hist.
   Modelo: um registro por mudança salva, na coleção mon_historico, que só recebe registros novos (nada é alterado nem apagado).
   Cada registro: { praga, nomePraga, ev, origem, desde, em, por, motivo, itens: [{ ind, nome, ev, antes, depois }] }
     ev do registro: 'criada' | 'editada' | 'importada' | 'conferida' | 'semLimite'
     ev do item:     'novo' | 'mudou' | 'tirado' | 'semLimite'
     antes/depois:   { nome, tipo, base, unidade, c, d } (c e d null = sem limite)
     desde: data 'AAAA-MM-DD' a partir da qual os parâmetros novos valem (vigência); em: quando foi gravado (ISO).
   É o mesmo desenho de "dimensão que muda devagar, tipo 2" e das tabelas bitemporais: o valor de cada época continua
   guardado, com a data em que passou a valer e a data em que foi registrado. O motor (Sev.naData) usa isso para avaliar
   cada visita com os limites que valiam no dia dela. */
const Hist = (function () {
  const n = v => (v === '' || v == null || isNaN(+v) ? null : +v);
  /* parâmetros de um indicador, no formato do registro */
  function paramsDe(ind) {
    const L = ind && ind.limites && ind.limites.padrao, t = String((ind && ind.tipo) || 'media');
    return { nome: (ind && ind.nome) || '', tipo: t, base: t === 'porcentagem' ? n(ind.base) : null, unidade: (ind && ind.unidade) || '', c: L ? n(L.c) : null, d: L ? n(L.d) : null, mapa: !ind || ind.mapa !== false };
  }
  const CAMPOS = ['nome', 'tipo', 'base', 'unidade', 'c', 'd', 'mapa'];
  const igual = (a, b) => CAMPOS.every(k => (a[k] == null ? '' : String(a[k])) === (b[k] == null ? '' : String(b[k])));
  /* só o que muda a conta (o nome e a unidade não mudam a cor) */
  /* itens de uma edição: compara os indicadores de antes e de depois (pelo id, que não muda ao editar) */
  function itensEdicao(antesInds, depoisInds) {
    const it = [], a = antesInds || [], d = depoisInds || [];
    d.forEach(x => { const y = a.find(z => z.id === x.id), pd = paramsDe(x);
      if (!y) it.push({ ind: x.id, nome: x.nome, ev: 'novo', antes: null, depois: pd });
      else { const pa = paramsDe(y); if (!igual(pa, pd)) it.push({ ind: x.id, nome: x.nome, ev: 'mudou', antes: pa, depois: pd }); } });
    a.forEach(y => { if (!d.some(x => x.id === y.id)) it.push({ ind: y.id, nome: y.nome, ev: 'tirado', antes: paramsDe(y), depois: null }); });
    return it;
  }
  /* ordem de gravação: a hora do aparelho em que foi salvo (`em`), a mesma no motor e na lista (revisor N4: a hora do servidor só chega
     depois da sincronização e trocaria a ordem). Limite anotado: um aparelho com o relógio errado grava fora de ordem. */
  const ms = r => Date.parse(r.em || '') || 0;
  const diaLocal = iso => { const d = new Date(iso); return isNaN(d) ? '' : d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  const def = (o, k, v) => Object.defineProperty(o, k, { value: v, enumerable: false, configurable: true, writable: true });
  /* liga o histórico às pragas: cada indicador ganha _hist (em ordem de gravação) e um cache; a praga ganha _tirados
     (os indicadores tirados do cadastro, para as visitas de antes da data em que saíram). Nada disso vai para o banco. */
  function liga(pragas, registros) {
    const m = new Map(), tir = new Map();
    (registros || []).slice().sort((x, y) => ms(x) - ms(y) || String(x.em || '').localeCompare(String(y.em || '')) || String(x.id || '').localeCompare(String(y.id || '')))
      .forEach(r => (r.itens || []).forEach(i => { if (!i || !i.ind) return; const desde = r.desde || diaLocal(r.em); if (!m.has(i.ind)) m.set(i.ind, []); m.get(i.ind).push({ desde: desde, em: r.em, antes: i.antes || null, depois: i.depois || null, reg: r });
        if (i.ev === 'tirado' && i.antes) tir.set(i.ind, { praga: r.praga, ate: desde, P: i.antes }); else if (i.depois) tir.delete(i.ind); }));
    (pragas || []).forEach(p => {
      (p.indicadores || []).forEach(i => { def(i, '_hist', m.get(i.id) || []); def(i, '_hc', new Map()); });
      const tirados = [];
      tir.forEach((t, id) => { if (t.praga !== p.id || (p.indicadores || []).some(i => i.id === id)) return; const P = t.P, o = { id: id, nome: P.nome, tipo: P.tipo || 'media', mapa: P.mapa !== false };
        if (P.unidade) o.unidade = P.unidade; if (P.base != null) o.base = P.base; if (typeof P.c === 'number' && typeof P.d === 'number') o.limites = { padrao: { c: P.c, d: P.d } };
        def(o, '_hist', m.get(id) || []); def(o, '_hc', new Map()); def(o, '_ate', t.ate); tirados.push(o); });
      def(p, '_tirados', tirados);
    });
    return m;
  }
  /* registros de uma praga, do mais novo para o mais antigo */
  const daPraga = (registros, id) => (registros || []).filter(r => r.praga === id).sort((x, y) => String(y.em || '').localeCompare(String(x.em || '')));
  /* texto das diferenças de um item: ["Controle: 3 → 4", "Dano: sem limite → 6"] */
  const NOMES = { nome: 'Nome', tipo: 'Tipo', base: 'Avaliados por planta', unidade: 'Unidade', c: 'Controle', d: 'Dano', mapa: 'Pinta o mapa' };
  const TIPOS = { media: 'Média por planta', porcentagem: 'Porcentagem', presenca: 'Presença' };
  function valTxt(k, v, P) {
    if (k === 'tipo') return TIPOS[v] || v || '—';
    if (k === 'c' || k === 'd') return v == null ? 'sem limite' : String(v).replace('.', ',') + (P && P.tipo !== 'media' ? ' %' : '');
    if (k === 'base') return v == null ? 'em branco' : String(v);
    if (k === 'mapa') return v === false ? 'não' : 'sim';
    return v ? String(v) : 'em branco';
  }
  function difs(item) {
    const a = item.antes, d = item.depois;
    if (!a && d) return [(TIPOS[d.tipo] || d.tipo) + (d.tipo === 'porcentagem' ? (d.base == null ? ' (avaliados por planta em branco)' : ' (' + d.base + ' por planta)') : '') + ' · ' + (d.c == null ? 'sem limite' : 'Controle ' + valTxt('c', d.c, d) + ' · Dano ' + valTxt('d', d.d, d))];
    if (a && !d) return ['Indicador tirado do cadastro'];
    if (!a || !d) return [];
    return CAMPOS.filter(k => (a[k] == null ? '' : String(a[k])) !== (d[k] == null ? '' : String(d[k]))).map(k => NOMES[k] + ': ' + valTxt(k, a[k], a) + ' → ' + valTxt(k, d[k], d));
  }
  const EV = { criada: 'Praga cadastrada', editada: 'Parâmetros alterados', importada: 'Importada da planilha', conferida: 'Conferida', semLimite: 'Sem limite, por decisão' };
  return { paramsDe, igual, itensEdicao, liga, daPraga, difs, EV, TIPOS, diaLocal };
})();
if (typeof module !== 'undefined') module.exports = Hist;

