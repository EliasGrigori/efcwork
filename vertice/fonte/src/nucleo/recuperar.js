/* Vértice Docs v0.6.170 (0.8.1b): Arquivo › Informações › Gerenciar Documento › Recuperar Documentos Não Salvos, como no Word.
   No Vértice tudo é gravado sozinho, então o que se perde não é a mudança nova: é como o documento estava antes dela.
   Por isso, na primeira mudança de cada vez que um documento é aberto, fica no aparelho uma cópia de como ele estava ao abrir.
   As cópias ficam 4 dias (como os não salvos do Word) num banco separado (efcdocs-recuperar). Nada vai para a internet. */
import { ehDemo } from './armazem.js';

export const PRAZO_DIAS = 4;
export const MAX_COPIAS = 30;
const DIA = 24 * 60 * 60 * 1000;
const NOME = () => (ehDemo() ? 'efcdocs-demo-recuperar' : 'efcdocs-recuperar');

/** Separa as cópias que ficam (as dos últimos 4 dias, no máximo 30, a mais nova primeiro) das que saem. */
export function podar(lista, agora = Date.now()) {
  const ordem = [...(lista || [])].sort((a, b) => String(b.em).localeCompare(String(a.em)));
  const ficar = [], apagar = [];
  for (const c of ordem) {
    const t = Date.parse(c.em);
    if (!Number.isFinite(t) || agora - t > PRAZO_DIAS * DIA || ficar.length >= MAX_COPIAS) apagar.push(c); else ficar.push(c);
  }
  return { ficar, apagar };
}

/** Se o documento tinha alguma coisa (texto, tabela, figura): documento novo, vazio, não precisa de cópia. */
export function corpoTemConteudo(corpo) {
  if (!corpo) return false;
  if (typeof corpo === 'string') return !!corpo.replace(/<[^>]+>/g, '').trim();
  const SO_MARCA = /^w:(sectPr|bookmarkStart|bookmarkEnd|proofErr|permStart|permEnd)$/, FIGURA = /<(w:drawing|w:pict|w:object|m:oMath)\b/;
  const temItem = (i) => String(i.texto || '').trim() || FIGURA.test(i.bruto || '');
  return (corpo.blocos || []).some((b) => (b.tipo === 'p' ? (b.itens || []).some(temItem) : !SO_MARCA.test(b.nome || '') && (b.nome || b.texto || b.bruto)));
}

/** Quanto tempo falta para a cópia sair, em palavras ("sai em 3 dias", "sai hoje"). */
export function prazoDe(em, agora = Date.now()) {
  const resta = Math.ceil((Date.parse(em) + PRAZO_DIAS * DIA - agora) / DIA);
  return resta <= 1 ? 'sai hoje' : `sai em ${resta} dias`;
}

/** Nome do documento recuperado (como o Word, que abre a cópia com outro nome). */
export const nomeRecuperado = (nome, em) => {
  const d = new Date(em), z = (n) => String(n).padStart(2, '0');
  return `${String(nome || 'Documento').slice(0, 90)} (recuperado ${z(d.getDate())}-${z(d.getMonth() + 1)} ${z(d.getHours())}h${z(d.getMinutes())})`;
};

function abrir() {
  return new Promise((ok, erro) => {
    if (typeof indexedDB === 'undefined') { erro(new Error('sem banco')); return; }
    const req = indexedDB.open(NOME(), 1);
    req.onupgradeneeded = () => { if (!req.result.objectStoreNames.contains('copias')) req.result.createObjectStore('copias', { keyPath: 'id' }); };
    req.onsuccess = () => ok(req.result);
    req.onerror = () => erro(req.error);
  });
}
async function fazer(modo, fn) {
  const db = await abrir();
  try {
    return await new Promise((ok, erro) => {
      const t = db.transaction('copias', modo);
      const r = fn(t.objectStore('copias'));
      t.oncomplete = () => ok(r && 'result' in r ? r.result : undefined);
      t.onerror = () => erro(t.error);
      t.onabort = () => erro(t.error);
    });
  } finally { db.close(); }
}

/** Lista as cópias (sem o conteúdo) e já apaga as vencidas. */
export async function listarCopias(agora = Date.now()) {
  try {
    const todas = (await fazer('readonly', (s) => s.getAll())) || [];
    const { ficar, apagar } = podar(todas, agora);
    if (apagar.length) await fazer('readwrite', (s) => { apagar.forEach((c) => s.delete(c.id)); });
    return ficar.map(({ conteudo, ...resto }) => resto); // eslint-disable-line no-unused-vars
  } catch { return []; }
}

/** Guarda a cópia de como o documento estava ao abrir. dados = { arq, nome, conteudo: { v, corpo, partes } } */
export async function guardarCopia(dados, agora = Date.now()) {
  try {
    const em = new Date(agora).toISOString();
    const texto = JSON.stringify(dados.conteudo || {}), tamanho = texto.length;
    /* a mesma cópia duas vezes seguidas (o documento foi aberto de novo sem ter mudado) não entra de novo */
    const doArq = ((await fazer('readonly', (s) => s.getAll())) || []).filter((c) => c.arq === dados.arq).sort((a, b) => String(b.em).localeCompare(String(a.em)));
    if (doArq[0] && doArq[0].tamanho === tamanho && JSON.stringify(doArq[0].conteudo || {}) === texto) return true;
    await fazer('readwrite', (s) => s.put({ id: dados.arq + '@' + agora, arq: dados.arq, nome: dados.nome || 'Documento', em, tamanho, conteudo: dados.conteudo }));
    await listarCopias(agora);
    return true;
  } catch { return false; }
}

export async function lerCopia(id) { try { return (await fazer('readonly', (s) => s.get(id))) || null; } catch { return null; } }
export async function apagarCopia(id) { try { await fazer('readwrite', (s) => s.delete(id)); return true; } catch { return false; } }
