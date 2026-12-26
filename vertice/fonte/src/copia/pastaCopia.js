/* Vértice Docs v0.6.278 — a pasta do computador onde a cópia de segurança fica sozinha, uma por dia (Chrome e Edge no computador).
   Escolhida a pasta do OneDrive (ou do Google Drive), a cópia sobe para lá pelo próprio programa dele. O navegador só deixa mexer na pasta que a pessoa escolheu. */
import { copiasQueSaem } from './quando.js';
const NOME = 'efcdocs-copia';
const banco = (modo, fazer) => new Promise((ok, erro) => { const r = indexedDB.open(NOME, 1); r.onupgradeneeded = () => r.result.createObjectStore('pasta'); r.onerror = () => erro(r.error); r.onsuccess = () => { const db = r.result, t = db.transaction('pasta', modo), q = fazer(t.objectStore('pasta')); t.oncomplete = () => { db.close(); ok(q && q.result); }; t.onerror = t.onabort = () => { db.close(); erro(t.error); }; }; });
export const daParaEscolher = () => typeof showDirectoryPicker === 'function';
export const pastaGuardada = () => banco('readonly', (s) => s.get('p')).then((x) => x || null).catch(() => null);
export const esquecerPasta = () => banco('readwrite', (s) => s.delete('p')).catch(() => {});
export async function escolherPasta() { const p = await showDirectoryPicker({ id: 'vertice-copia', mode: 'readwrite' }); await banco('readwrite', (s) => s.put(p, 'p')); return p; }
/** 'granted' | 'prompt' | 'denied' ; pedir = pergunta à pessoa (só dentro de um clique) */
export async function permissao(p, pedir = false) { try { const o = { mode: 'readwrite' }; let r = await p.queryPermission(o); if (r !== 'granted' && pedir) r = await p.requestPermission(o); return r; } catch { return 'denied'; } }
export async function guardarNaPasta(p, blob, nome) {
  const h = await p.getFileHandle(nome, { create: true }), w = await h.createWritable(); try { await w.write(blob); await w.close(); } catch (e) { try { await w.abort(); } catch { /* já fechou */ } throw e; }
  try { const nomes = []; for await (const [n, x] of p.entries()) if (x.kind === 'file') nomes.push(n); for (const n of copiasQueSaem(nomes)) await p.removeEntry(n); } catch { /* as antigas ficam */ }
}
