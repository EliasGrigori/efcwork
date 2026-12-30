/* Vértice Docs · Documento (v0.6.301): a cópia grande (com muitas fotos) de um documento para outro em outra aba. O localStorage só aguenta
   1,5 MB com folga; acima disso ela fica num banco só dela (não mexe no banco dos arquivos), e só a última cópia existe. */
const BANCO = 'efcdocs-copia', LIMITE = 60e6;
let usou = false;
const abrir = () => new Promise((ok, nao) => { const r = indexedDB.open(BANCO, 1); r.onupgradeneeded = () => r.result.createObjectStore('copia'); r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => nao(r.error); });
const usar = async (modo, f) => { const db = await abrir(); try { return await new Promise((ok, nao) => { const t = db.transaction('copia', modo), r = f(t.objectStore('copia')); t.oncomplete = () => ok(r.result); t.onerror = t.onabort = () => nao(t.error); }); } finally { db.close(); } };
/** guarda a cópia (id, { corpo, partes }) no lugar da anterior; id nulo só apaga a que houver */
export async function guardarGrande(id, g) {
  try {
    if (id && g.partes.reduce((n, p) => n + (p.b64 || p.texto || '').length, g.corpo.length) > LIMITE) return false;
    if (!id && !usou && indexedDB.databases && !(await indexedDB.databases()).some((d) => d.name === BANCO)) return false;
    usou = true; await usar('readwrite', (s) => (id ? s.put({ id, ...g }, 1) : s.clear())); return true;
  } catch { return false; }
}
export async function lerGrande(id) { for (let i = 0; i < 6; i++) { try { const g = await usar('readonly', (s) => s.get(1)); if (g && g.id === id) return g; } catch { return null; } await new Promise((r) => setTimeout(r, 150)); } return null; } /* a outra aba pode ainda estar gravando */
