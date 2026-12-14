/* ===== saida.js ===== */
/* Monitoramento · saida.js — caixa de saída das visitas (v0.4.0, 22/11/2026). Prefixo: Saida.
   A visita salva entra aqui ANTES de ir para a nuvem e só sai quando a nuvem confirma. Sem sinal, com o app fechado
   no meio do envio ou com a nuvem recusando, ela continua no aparelho e é enviada de novo ao abrir o app, quando o
   sinal volta e pelo botão da tela Sincronização, sempre com o MESMO número (o id nasce quando a visita começa):
   salvar de novo ou reenviar sobrescreve, não duplica.
   Cada visita é um registro próprio no aparelho (gravar e apagar um por um, sem lista em memória): duas abas ou uma
   leitura que falhou não apagam o que a outra guardou (achado 1 do revisor, 22/11).
   Documento acima do limite do Firestore (1 MB, por fotos demais) não é mandado: fica marcado como "grande" e aparece
   na Sincronização. v0.7.5: dentro do Cwork, cada foto vai num registro próprio (fotonv.js), então a visita não chega a 1 MB.
   Uso: const s = Saida.criar({ db, guarda }); s.guardar(id, col, doc, rotulo) → { id, enviada }; s.reenviar(); s.lista().
   `guarda` = { pegar(id), por(id, v), tirar(id), todos() }, que REJEITAM quando não conseguem (Saida.guardaIDB ou Saida.memoria). */
const Saida = (function () {
  const LIMITE = 1000000; /* bytes; o Firestore recusa documento acima de 1 MiB (folga para o srv e os nomes dos campos) */
  const PRAZO = 5000;     /* gravação no aparelho que não responde em 5 s conta como falha */
  const copia = o => JSON.parse(JSON.stringify(o));
  const tamanho = o => { const s = JSON.stringify(o); return typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(s).length : Buffer.byteLength(s); };
  const comPrazo = p => new Promise((ok, no) => { const t = setTimeout(() => no(new Error('o aparelho não respondeu')), PRAZO); p.then(v => { clearTimeout(t); ok(v); }, e => { clearTimeout(t); no(e); }); });
  function memoria() {
    const m = {};
    return { pegar: id => Promise.resolve(m[id] ? copia(m[id]) : null), por: (id, v) => { m[id] = copia(v); return Promise.resolve(); },
      tirar: id => { delete m[id]; return Promise.resolve(); }, todos: () => Promise.resolve(Object.keys(m).map(k => copia(m[k]))) };
  }
  /* um banco só para a caixa, com uma conexão reaproveitada; toda falha rejeita */
  function guardaIDB(nome) {
    if (typeof indexedDB === 'undefined') return null;
    let con = null;
    const abre = () => con || (con = new Promise((ok, no) => { const r = indexedDB.open(nome, 1); r.onupgradeneeded = () => r.result.createObjectStore('v'); r.onsuccess = () => { const db = r.result; db.onclose = () => { con = null; }; db.onversionchange = () => { db.close(); con = null; }; ok(db); }; r.onerror = () => { con = null; no(r.error); }; r.onblocked = () => { con = null; no(new Error('banco bloqueado')); }; }));
    const tx = (modo, f) => comPrazo(abre().then(db => new Promise((ok, no) => { const t = db.transaction('v', modo), q = f(t.objectStore('v')); t.oncomplete = () => ok(q && q.result); t.onerror = () => no(t.error); t.onabort = () => no(t.error || new Error('gravação cancelada')); }))).catch(e => { con = null; throw e; });
    return { pegar: id => tx('readonly', s => s.get(id)).then(v => v || null), por: (id, v) => tx('readwrite', s => s.put(v, id)), tirar: id => tx('readwrite', s => s.delete(id)), todos: () => tx('readonly', s => s.getAll()) };
  }
  function criar(op) {
    const g = op.guarda || memoria(), db = op.db, enviando = {};
    const avisa = id => { try { if (op.saiu) op.saiu(id); } catch (e) {} }; /* v0.6.28: a lista se refaz DEPOIS que a visita sai da caixa */
    /* marca o erro no próprio registro (se ele ainda estiver lá) */
    const marca = (id, erro) => g.pegar(id).then(x => (x ? g.por(id, Object.assign(x, { erro: erro, tent: (x.tent || 0) + 1, quando: new Date().toISOString() })) : null)).catch(() => null);
    function envia(it) {
      if (enviando[it.id]) return enviando[it.id];
      const fim = r => { delete enviando[it.id]; return r; };
      if (tamanho(it.doc) > LIMITE) return Promise.resolve(fim({ ok: false, erro: 'grande' }));
      const p = Promise.resolve().then(() => db.col(it.col).set(it.id, it.doc, it.rot))
        .then(() => g.tirar(it.id).then(() => { const r = fim({ ok: true }); avisa(it.id); return r; }, () => fim({ ok: true })),
          e => { const c = String((e && (e.code || e.message)) || e); return marca(it.id, c).then(() => fim({ ok: false, erro: c })); });
      enviando[it.id] = p; return p;
    }
    /* v0.7.6 · revisor A: a visita (ou anotação) só vai depois das fotos dela: se alguma foto ainda está na caixa, espera */
    const idsFotos = d => [].concat(...(((d && d.pontos) || []).map(q => (q && q.fotoIds) || [])), (d && d.fotoIds) || []);
    const naCaixa = () => g.todos().then(l => { const m = {}; l.forEach(x => { m[x.id] = 1; }); return m; }, () => ({}));
    const depoisDasFotos = (it, na) => idsFotos(it.doc).some(id => na[id]) ? Promise.resolve({ ok: false, erro: 'esperando-fotos' }) : envia(it);
    return {
      LIMITE: LIMITE,
      /* guarda no aparelho e só então manda; se não conseguir guardar, rejeita (quem chamou mantém a visita aberta) */
      guardar(id, col, doc, rot, fotos) {
        const it = { id: id, col: col, doc: copia(doc), rot: rot || col, em: new Date().toISOString(), bytes: tamanho(doc) };
        if (it.bytes > LIMITE) it.erro = 'grande';
        /* fotos: a promessa do envio das fotos desta visita (v0.7.6); a visita sai só depois e só se nenhuma ficou na caixa */
        return comPrazo(g.por(id, it)).then(() => ({ id: id, grande: it.bytes > LIMITE, enviada: fotos ? Promise.resolve(fotos).catch(() => null).then(naCaixa).then(na => depoisDasFotos(it, na)) : envia(it) }));
      },
      /* manda de novo tudo o que está guardado (menos o que é grande demais: esse nunca passaria) */
      /* v0.7.6: primeiro as fotos; depois o resto, menos a visita que ainda tem foto na caixa */
      reenviar() { return g.todos().then(l => { const ok = l.filter(x => x.erro !== 'grande'), f = ok.filter(x => x.col === 'fotos'), r = ok.filter(x => x.col !== 'fotos');
        return Promise.all(f.map(envia)).then(rf => naCaixa().then(na => Promise.all(r.map(x => depoisDasFotos(x, na))).then(rr => rf.concat(rr)))); }).catch(() => []); },
      /* v0.7.6: a visita só vai sem foto na caixa; a foto que passou puxa o resto (as outras fotos e depois a visita) */
      tentar(id) { const api = this; return g.pegar(id).then(x => !x ? { ok: true } : x.col === 'fotos' ? envia(x).then(r => (r.ok ? api.reenviar().then(() => r) : r)) : naCaixa().then(na => depoisDasFotos(x, na))); },
      lista() { return g.todos(); },
      /* v0.7.5: um registro guardado (a foto que ainda não subiu abre daqui) */
      pegar(id) { return g.pegar(id); },
      enviando(id) { return !!enviando[id]; }
    };
  }
  return { criar, memoria, guardaIDB, LIMITE };
})();
if (typeof module !== 'undefined') module.exports = Saida;

