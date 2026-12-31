/* Vértice Docs v0.6.304 (L-203 e): as fichas dos arquivos à parte, para a lista não precisar ler os arquivos inteiros.
   Ficam num banco só delas (o "efcdocs" não muda de versão: uma aba antiga aberta continua funcionando). É só uma cópia: quem manda é o arquivo.
   - antes de gravar um arquivo a cópia da ficha dele sai, e volta depois de gravado: se faltar luz no meio, falta a cópia (e o arquivo é lido), nunca fica uma velha;
   - o que uma aba da versão antiga mudou aparece pelo histórico (e, uma vez por dia, tudo é conferido devagar, com a tela livre);
   - se este banco der problema, ele é jogado fora e a lista volta a ler os arquivos. */
const UM_DIA = 20 * 3600e3, LOTE = 16, POUCOS = 450, LEVE = 30e6; /* até 450 arquivos que somam até 30 MB, ler direto é tão rápido quanto e não depende de cópia */
const guarda = { ler: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, por: (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* sem guarda */ } } };

/** db: função que devolve o banco dos arquivos (com "arquivos" e "hist"); nome: o deste */
export function criarFichario(nome, comBanco, agora = () => Date.now()) {
  const RUIM = nome + ':refazer', VISTO = nome + ':conferido', HIST = nome + ':hist'; let aberto = null, parado = typeof indexedDB === 'undefined', conferindo = false, avisar = null, pede = null;
  const abrir = () => aberto || (aberto = new Promise((ok, erro) => {
    const q = indexedDB.open(nome, 1); q.onupgradeneeded = () => q.result.createObjectStore('fichas', { keyPath: 'id' });
    q.onsuccess = () => { const db = q.result; db.onclose = () => { aberto = null; }; db.onversionchange = () => { db.close(); aberto = null; }; ok(db); }; q.onerror = () => erro(q.error); q.onblocked = () => erro(new Error('ocupado'));
  }).then(async (db) => { if (guarda.ler(RUIM)) { await new Promise((ok, erro) => { const t = db.transaction('fichas', 'readwrite'); t.objectStore('fichas').clear(); t.oncomplete = ok; t.onerror = t.onabort = () => erro(t.error); }); guarda.por(RUIM, null); } return db; }));
  const quebrou = () => { parado = true; aberto = null; guarda.por(RUIM, '1'); }; /* na próxima abertura começa do zero */
  const usar = async (modo, f) => { const db = await abrir(); return new Promise((ok, erro) => { const t = db.transaction('fichas', modo, modo === 'readwrite' ? { durability: 'relaxed' } : undefined); let r; const q = f(t.objectStore('fichas')); if (q) q.onsuccess = () => { r = q.result; }; t.oncomplete = () => ok(r); t.onerror = t.onabort = () => erro(t.error); }); };
  const copia = (r) => ({ id: r.id, marca: r.marca || null, ficha: r.ficha, b: (r.pacote && r.pacote.bytesFinal) || 0 });
  /** põe a cópia só se ninguém mexeu nela desde que foi vista (vista: a marca, ou undefined se não havia) */
  const porSe = (l) => usar('readwrite', (s) => { for (const [r, vista] of l) { const g = s.get(r.id); g.onsuccess = () => { const c = g.result; if (vista === undefined ? !c : c && c.marca === vista) s.put(r.b === undefined ? copia(r) : r); }; } });
  /** os registros inteiros desses ids, um lote por vez, na mesma transação; f(registro) */
  const lerArquivos = (ids, f) => comBanco((db) => new Promise((ok, erro) => { const t = db.transaction('arquivos', 'readonly'), s = t.objectStore('arquivos'); let i = 0; const mais = () => { if (i >= ids.length) return; const g = s.get(ids[i++]); g.onsuccess = () => { if (g.result) f(g.result); mais(); }; }; for (let k = 0; k < 4; k++) mais(); t.oncomplete = () => ok(); t.onerror = t.onabort = () => erro(t.error); }));
  /** quem mudou no histórico desde a última vez (também o que uma aba da versão antiga fez) */
  const mexidos = () => comBanco((db) => new Promise((ok, erro) => {
    const t = db.transaction('hist', 'readonly'), s = t.objectStore('hist'), de = +guarda.ler(HIST) || 0, ids = new Set(); let fim = de; const c = s.openKeyCursor(null, 'prev'); c.onsuccess = () => { if (c.result) fim = Math.max(+c.result.key || 0, 0); if (fim > de) { const g = s.getAll(IDBKeyRange.lowerBound(de, true)); g.onsuccess = () => { for (const e of g.result) if (e && e.id) ids.add(e.id); }; } };
    t.oncomplete = () => ok({ ids, fim }); t.onerror = t.onabort = () => erro(t.error);
  }));

  /** uma vez por dia: confere cada cópia com o arquivo, de poucos em poucos, com pausas */
  async function conferir() {
    if (conferindo || parado || agora() - (+guarda.ler(VISTO) || 0) < UM_DIA) return 0; conferindo = true; let n = 0;
    try {
      const ids = await comBanco((db) => new Promise((ok, erro) => { const q = db.transaction('arquivos').objectStore('arquivos').getAllKeys(); q.onsuccess = () => ok(q.result); q.onerror = () => erro(q.error); }));
      for (let i = 0; i < ids.length; i += 8) {
        const l = [], cs = new Map(); for (const id of ids.slice(i, i + 8)) { const c = await usar('readonly', (s) => s.get(id)); if (c) cs.set(id, c); } await lerArquivos([...cs.keys()], (r) => { const c = cs.get(r.id); if ((r.marca || null) !== c.marca || JSON.stringify(r.ficha) !== JSON.stringify(c.ficha)) l.push([copia(r), c.marca]); });
        if (l.length) { await porSe(l); n += l.length; } await new Promise((r) => setTimeout(r, 40));
      }
      guarda.por(VISTO, String(agora())); if (n && avisar) avisar();
    } catch { /* tenta de novo amanhã ou na próxima abertura */ } finally { conferindo = false; }
    return n;
  }
  return {
    /** todas as fichas, na ordem dos ids; null = use o caminho de sempre (poucos arquivos, ou banco com problema) */
    async todas() {
      if (parado) return null;
      try {
        const ids = await comBanco((db) => new Promise((ok, erro) => { const q = db.transaction('arquivos').objectStore('arquivos').getAllKeys(); q.onsuccess = () => ok(q.result); q.onerror = () => erro(q.error); }));
        const m0 = await usar('readonly', (s) => s.getAll()); pede = null;
        if (ids.length <= POUCOS && m0.reduce((n, x) => n + (x.b || 0), 0) < LEVE) { const ja = new Set(m0.map((x) => x.id)); pede = new Set(ids.filter((id) => !ja.has(id))); return null; } /* as que faltam são guardadas na leitura direta */
        const h = await mexidos();
        const m = new Map(m0.map((x) => [x.id, x])), tem = new Set(ids), faltam = ids.filter((id) => !m.has(id) || h.ids.has(id)), sobra = m0.filter((x) => !tem.has(x.id)).map((x) => x.id), novas = new Map(), gravar = [];
        for (let i = 0; i < faltam.length; i += LOTE) await lerArquivos(faltam.slice(i, i + LOTE), (r) => { const v = m.get(r.id); novas.set(r.id, r.ficha); if (!v || v.marca !== (r.marca || null)) gravar.push([copia(r), v ? v.marca : undefined]); });
        if (gravar.length || sobra.length) porSe(gravar).then(() => (sobra.length ? usar('readwrite', (s) => { for (const id of sobra) s.delete(id); }) : null)).then(() => guarda.por(HIST, String(h.fim)), quebrou); else if (h.fim !== +guarda.ler(HIST)) guarda.por(HIST, String(h.fim));
        if (guarda.ler(VISTO) == null) guarda.por(VISTO, String(agora())); /* a primeira leitura já foi completa */
        else setTimeout(() => conferir(), 8000);
        const l = []; for (const id of ids) { const f = novas.get(id) || (m.get(id) || {}).ficha; if (f) l.push(f); } return l;
      } catch { quebrou(); return null; }
    },
    /** da leitura direta: falta a cópia deste? */
    quer: (id) => !!pede && pede.has(id), copia,
    encher(l) { pede = null; if (l.length && !parado) porSe(l.map((r) => [r, undefined])).catch(quebrou); },
    /** antes de gravar (ou de excluir) */
    async sujar(id) { if (parado) { guarda.por(RUIM, '1'); return; } try { await usar('readwrite', (s) => { s.delete(id); }); } catch { quebrou(); } },
    /** depois de gravado */
    guardar(r) { if (!parado) usar('readwrite', (s) => { s.put(copia(r)); }).catch(quebrou); },
    /** o arquivo foi lido por outro motivo: se a cópia é de outra gravação, acerta */
    visto(r) { if (!parado && r) usar('readonly', (s) => s.get(r.id)).then((c) => (c && c.marca !== (r.marca || null) ? porSe([[r, c.marca]]) : null)).catch(() => {}); },
    conferir, aoCorrigir(f) { avisar = f; },
  };
}
