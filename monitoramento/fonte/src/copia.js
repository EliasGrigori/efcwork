/* ===== copia.js ===== */
/* Monitoramento · copia.js — cópia de segurança do que ainda não foi para a nuvem (v0.6.4, 23/11/2026). Prefixo: Copia.
   A cópia é um arquivo .json que vai para a pasta Downloads do celular (fora do navegador): se alguém limpar os dados do
   navegador, o celular quebrar ou for trocado, "Abrir uma cópia" devolve tudo ao app, sem duplicar (cada coisa tem o seu número).
   Entra na cópia: as visitas da caixa de saída (esperando a nuvem), a visita em aberto (rascunho e fotos) e o que está
   na fila de envio com conteúdo (anotações, talhões, pragas...).
   v0.6.24 · ITEM 452 (formato 2): sem login nada vai para a nuvem, então a cópia leva também `tudo` = { coleção: [documentos] },
   tudo o que está no celular (cadastros, visitas, anotações, pragas, ajustes). O formato 1 (só o que esperava a nuvem) ainda abre.
   Uso: Copia.montar({ versao, modo, banco, visitas, aberta, fila, tudo, em }) → objeto; Copia.texto(c) → texto do arquivo;
        Copia.ler(texto) → { ok, c } ou { ok: false, erro }; Copia.resumo(c) → contagens; Copia.nome(ms) → nome do arquivo. */
const Copia = (function () {
  const TIPO = 'monitoramento-copia', V = 2, V_MIN = 1; /* lê do formato 1 ao 2 */
  const limpa = o => JSON.parse(JSON.stringify(o == null ? null : o));
  const doisD = n => (n < 10 ? '0' : '') + n;
  /* horário local do aparelho, para o nome do arquivo bater com o relógio da pessoa */
  function nome(ms) { const d = new Date(ms); return TIPO + '-' + d.getFullYear() + '-' + doisD(d.getMonth() + 1) + '-' + doisD(d.getDate()) + '-' + doisD(d.getHours()) + 'h' + doisD(d.getMinutes()) + '.json'; }
  function montar(o) {
    o = o || {};
    const visitas = (o.visitas || []).filter(x => x && x.id && x.col && x.doc).map(x => ({ id: x.id, col: x.col, doc: limpa(x.doc), rot: x.rot || x.col, em: x.em || null }));
    /* a visita da caixa também passa pela fila ao ser enviada: fica só uma vez (na caixa) */
    const naCaixa = {}; visitas.forEach(x => { naCaixa[x.col + '/' + x.id] = 1; });
    const fila = (o.fila || []).filter(x => x && x.carga && x.carga.id && x.carga.col && !naCaixa[x.carga.col + '/' + x.carga.id]).map(x => ({ t: x.t, d: x.d, op: x.carga.op === 'update' ? 'update' : 'set', col: x.carga.col, id: x.carga.id, doc: limpa(x.carga.doc) }));
    const ab = o.aberta && o.aberta.rascunho ? { rascunho: limpa(o.aberta.rascunho), fotos: limpa(o.aberta.fotos || {}) } : null;
    const c = { tipo: TIPO, v: V, versao: o.versao || '', modo: o.modo || '', banco: o.banco || '', em: new Date(o.em || Date.now()).toISOString(), visitas: visitas, aberta: ab, fila: fila };
    /* tudo: a visita que ainda está na caixa fica só em `visitas` (é ela que espera a nuvem) */
    if (o.tudo) { c.tudo = {}; Object.keys(o.tudo).forEach(k => { c.tudo[k] = (o.tudo[k] || []).filter(x => x && x.id && !naCaixa[k + '/' + x.id]).map(limpa); }); }
    return c;
  }
  const texto = c => JSON.stringify(c);
  function ler(t) {
    let c; try { c = JSON.parse(String(t || '').replace(/^﻿/, '')); } catch (e) { return { ok: false, erro: 'Este arquivo não é uma cópia do Monitoramento (não deu para ler).' }; }
    if (!c || c.tipo !== TIPO) return { ok: false, erro: 'Este arquivo não é uma cópia do Monitoramento.' };
    /* v0.6.24 · ITEM 453: formato antigo e formato novo têm mensagens diferentes */
    if (!Number.isInteger(c.v) || c.v < V_MIN) return { ok: false, erro: 'Esta cópia é de um formato antigo, que este app não lê mais.' };
    if (c.v > V) return { ok: false, erro: 'Esta cópia é de uma versão mais nova do app. Atualize o app e abra de novo.' };
    if (!Array.isArray(c.visitas) || !Array.isArray(c.fila)) return { ok: false, erro: 'A cópia está incompleta (o arquivo pode ter sido cortado).' };
    if (c.tudo != null && (typeof c.tudo !== 'object' || Object.keys(c.tudo).some(k => !Array.isArray(c.tudo[k]) || c.tudo[k].some(x => !x || !x.id)))) return { ok: false, erro: 'A cópia está incompleta (o arquivo pode ter sido cortado).' };
    if (c.visitas.some(x => !x || !x.id || !x.col || !x.doc) || c.fila.some(x => !x || !x.id || !x.col)) return { ok: false, erro: 'A cópia está incompleta (o arquivo pode ter sido cortado).' };
    return { ok: true, c: c };
  }
  function resumo(c) {
    const ab = c && c.aberta && c.aberta.rascunho, nf = ab ? Object.keys(c.aberta.fotos || {}).reduce((s, k) => s + ((c.aberta.fotos[k] || []).length), 0) : 0;
    const td = {}; let nt = 0; if (c && c.tudo) Object.keys(c.tudo).forEach(k => { td[k] = c.tudo[k].length; nt += td[k]; });
    /* v0.7.5: as fotos que esperam a nuvem em registro próprio (Cwork) contam à parte, não como visitas */
    const fts = c ? c.visitas.filter(x => x.col === 'fotos').length : 0;
    return { visitas: c ? c.visitas.length - fts : 0, fotos: fts, aberta: !!ab, abertaArea: ab ? ab.areaId : null, abertaPontos: ab ? (ab.pontos || []).length : 0, abertaFotos: nf, fila: c ? c.fila.length : 0,
      tudo: c && c.tudo ? nt : null, tudoCols: td, total: c ? c.visitas.length + (ab ? 1 : 0) + c.fila.length + nt : 0 };
  }
  /* "17 talhões, 2 pivôs, 41 visitas, 2 anotações e 25 outros cadastros" */
  const NOMES = { talhoes: ['talhão', 'talhões'], pivos: ['pivô', 'pivôs'], visitas: ['visita', 'visitas'], notas: ['anotação', 'anotações'] };
  function fraseTudo(td) {
    const p = []; let out = 0; Object.keys(td || {}).forEach(k => { if (!NOMES[k]) out += td[k]; });
    ['talhoes', 'pivos', 'visitas', 'notas'].forEach(k => { const n = (td || {})[k]; if (n) p.push(n + ' ' + NOMES[k][n === 1 ? 0 : 1]); });
    if (out) p.push(out + (out === 1 ? ' outro cadastro' : ' outros cadastros'));
    return junta(p);
  }
  /* frase do que há para guardar: "2 visitas, a visita em aberto do TD03 e 1 anotação ou cadastro" */
  function frase(r, nomeArea) {
    const p = []; if (r.tudo) p.push('tudo o que está só neste celular (' + fraseTudo(r.tudoCols) + ')');
    if (r.visitas) p.push(r.visitas + (r.visitas === 1 ? ' visita guardada' : ' visitas guardadas'));
    if (r.fotos) p.push(r.fotos + (r.fotos === 1 ? ' foto' : ' fotos'));
    if (r.aberta) p.push('a visita em aberto' + (nomeArea ? ' do ' + nomeArea : ''));
    if (r.fila) p.push(r.fila + (r.fila === 1 ? ' anotação ou cadastro na fila' : ' anotações ou cadastros na fila'));
    return junta(p);
  }
  const junta = p => (p.length > 1 ? p.slice(0, -1).join(', ') + ' e ' + p[p.length - 1] : (p[0] || ''));
  return { TIPO, V, V_MIN, nome, montar, texto, ler, resumo, frase, fraseTudo, junta };
})();
if (typeof module !== 'undefined') module.exports = Copia;

