/* Vértice Docs · Documento (v0.6.168, 0.8.0d): as canetas da aba Desenhar (guardadas neste aparelho, como o Word guarda as
   dele) e a ferramenta ligada. A faixa (canetasFaixa.jsx) e o editor da tinta (tintaEditar.js) leem e mudam por aqui. */
const CHAVE = 'efcdocs-canetas';
export const TIPOS_CANETA = { caneta: 'Caneta', lapis: 'Lápis', marca: 'Marca-texto' };
export const ESPESSURAS = { caneta: [0.25, 0.35, 0.5, 0.7, 1, 2, 3.5], lapis: [0.5, 1, 2, 3.5, 5], marca: [2, 4, 6, 8, 10] };
export const PADRAO = [{ tipo: 'caneta', cor: '#000000', mm: 0.5 }, { tipo: 'caneta', cor: '#C00000', mm: 1 }, { tipo: 'caneta', cor: '#0070C0', mm: 1 }, { tipo: 'marca', cor: '#FFFF00', mm: 6 }, { tipo: 'lapis', cor: '#595959', mm: 1 }];
const ler = () => { try { const v = JSON.parse(localStorage.getItem(CHAVE) || 'null'); return Array.isArray(v) && v.length ? v.filter((c) => TIPOS_CANETA[c.tipo] && /^#[0-9A-F]{6}$/i.test(c.cor) && c.mm > 0).slice(0, 12) : null; } catch { return null; } };
const E = { canetas: null, ferramenta: null, borracha: 'traco', tintaParaForma: false, oculta: false };
const ouvintes = new Set();
const avisar = () => { for (const f of ouvintes) { try { f(); } catch { /* um ouvinte com erro não para os outros */ } } };
const guardar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(E.canetas)); } catch { /* sem armazenamento: fica só nesta sessão */ } };

export const canetas = () => (E.canetas || (E.canetas = ler() || PADRAO.map((c) => ({ ...c }))));
export const estado = () => E;
export function ouvir(f) { ouvintes.add(f); return () => ouvintes.delete(f); }
/** ferramenta: null (Selecionar), { caneta: i }, 'borracha' ou 'laco' */
export function usar(f) { E.ferramenta = f; avisar(); }
export function mudarCaneta(i, mudar) { const l = canetas(); if (!l[i]) return false; l[i] = { ...l[i], ...mudar }; guardar(); avisar(); return true; }
export function adicionarCaneta(tipo) {
  const l = canetas(), base = PADRAO.find((c) => c.tipo === tipo) || PADRAO[0];
  if (l.length >= 12) l.shift();
  l.push({ ...base }); guardar(); E.ferramenta = { caneta: l.length - 1 }; avisar();
  return l.length - 1;
}
export function excluirCaneta(i) {
  const l = canetas();
  if (l.length <= 1 || !l[i]) return false;
  l.splice(i, 1); guardar();
  if (E.ferramenta && E.ferramenta.caneta != null) E.ferramenta = E.ferramenta.caneta === i ? null : { caneta: E.ferramenta.caneta > i ? E.ferramenta.caneta - 1 : E.ferramenta.caneta };
  avisar(); return true;
}
export function alternar(k) { E[k] = !E[k]; avisar(); return E[k]; }
export function definir(k, v) { E[k] = v; avisar(); }
export const canetaAtual = () => (E.ferramenta && E.ferramenta.caneta != null ? canetas()[E.ferramenta.caneta] || null : null);
/** para a faixa: o botão está ligado? */
export function ligadoTinta(id) {
  const f = E.ferramenta;
  if (id === 'desenhar.selecionar') return !f;
  if (id === 'desenhar.laco') return f === 'laco';
  if (id === 'desenhar.borracha') return f === 'borracha';
  if (id === 'desenhar.tintaParaForma') return E.tintaParaForma;
  if (id === 'revisao.ocultarTinta') return E.oculta;
  return false;
}
