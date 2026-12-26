/* Vértice Docs v0.6.278 (0.8.74) — cópia de segurança de tudo o que está no aparelho, num arquivo só, e a volta dela.
   Dentro: vertice.json (a lista, com a ficha de cada arquivo), arquivos/<id>.gz (ou .json), originais/<id> (o Excel ou Word como veio) e ajustes.json.
   Restaurar NUNCA apaga nem troca o que está no aparelho: o que falta entra; o que é igual fica; o que é diferente entra com outro nome, ao lado. */
import { criarEscritor, abrirPacote, texto } from './formatoCopia.js';
import { paraB64, deB64 } from '../nucleo/pdf.js';
import { descompactar } from '../nucleo/compacta.js';
import { novoId, TIPOS } from '../nucleo/modelo.js';

export const EXT = '.vertice', FORMATO = 'vertice-copia', V = 1;
/* só o que é preferência ou material da pessoa. Nunca: filas da nuvem, pedidos do Cwork, área de transferência, diário de segurança */
const AJUSTES = /^(?:efcdocs:(?:prefs|planilha-prefs|quadro-prefs|planilha-modelos-grafico|cores-recentes|pastas)|efcdocs-(?:autocorrecao|ortografia|canetas|desenvolvedor|imprimir-marcacoes|eq-formato)|vertice-(?:faixa-docx|painel-estilos|voz-doc|conjuntos-docx|leitura-doc|leitura-avancada|padrao-docx|remetente|comentarios-vista|exibir-doc|acumulador|atalhos-docx|macros-docx|modelos-docx|partes-rapidas|fontes-mestra))$/;
const doisD = (n) => String(n).padStart(2, '0');
export const nomeDaCopia = (d = new Date()) => `Copia-Vertice-${d.getFullYear()}-${doisD(d.getMonth() + 1)}-${doisD(d.getDate())}${EXT}`;

export function lerAjustes(guarda) { const o = {}; try { for (let i = 0; i < guarda.length; i++) { const k = guarda.key(i); if (AJUSTES.test(k)) o[k] = guarda.getItem(k); } } catch { /* sem preferências */ } return o; }

/** Monta a cópia. ler(id) devolve o registro guardado; original(id) o arquivo como veio (ou null). Devolve { blob, quantos, faltou }. */
export async function montarCopia({ fichas, ler, original = async () => null, guarda = null, versao = '', agora = new Date(), aoAndar = () => {}, parou = () => false }) {
  const z = criarEscritor(agora), itens = [], faltou = [];
  for (let i = 0; i < fichas.length; i++) {
    if (parou()) return null; aoAndar(i, fichas.length); const f = fichas[i]; let r = null; try { r = await ler(f.id); } catch { r = null; }
    if (!r || !r.pacote || typeof r.pacote.dados !== 'string') { faltou.push(f.nome); continue; }
    const p = r.pacote, gz = p.fmt === 'gzip', it = { ficha: r.ficha, fmt: p.fmt, bytesOriginal: p.bytesOriginal, bytesFinal: p.bytesFinal, arq: `arquivos/${f.id}.${gz ? 'gz' : 'json'}` }; z.por(it.arq, gz ? deB64(p.dados) : p.dados);
    const o = await original(f.id); if (o && o.blob) { it.orig = { arq: 'originais/' + f.id, nome: o.nome || '', tipo: o.tipo || '' }; z.por(it.orig.arq, new Uint8Array(await o.blob.arrayBuffer())); }
    itens.push(it); await new Promise((ok) => setTimeout(ok, 0));
  }
  if (guarda) z.por('ajustes.json', JSON.stringify(lerAjustes(guarda)));
  z.por('vertice.json', JSON.stringify({ formato: FORMATO, v: V, app: versao, em: agora.toISOString(), itens })); aoAndar(fichas.length, fichas.length);
  return { blob: z.fechar(), quantos: itens.length, faltou };
}

/** Abre a cópia e lê a lista. */
export async function abrirCopia(blob) {
  const z = await abrirPacote(blob), b = await z.ler('vertice.json').catch(() => null); let m = null; try { m = b && JSON.parse(texto(b)); } catch { m = null; }
  if (!m || m.formato !== FORMATO || !Array.isArray(m.itens)) throw new Error('Este arquivo não é uma cópia de segurança do Vértice.');
  if (m.v > V) throw new Error('Esta cópia foi feita por uma versão mais nova do Vértice. Atualize o Vértice e tente de novo.');
  const itens = m.itens.filter((x) => x && x.ficha && typeof x.ficha.id === 'string' && TIPOS[x.ficha.tipo] && typeof x.arq === 'string');
  return { z, em: m.em, app: m.app, itens, temAjustes: z.nomes.includes('ajustes.json') };
}

/** O que acontece com cada arquivo da cópia neste aparelho. naNuvem(ficha): o arquivo chega sozinho pela nuvem do Cwork. */
export function situar(itens, fichas, naNuvem = () => false) {
  const aqui = new Map((fichas || []).map((f) => [f.id, f]));
  return itens.map((it) => {
    const f = it.ficha, a = aqui.get(f.id); let s;
    if (!a) s = naNuvem(f) ? 'nuvem' : 'novo';
    else if (a.alteradoEm === f.alteradoEm) s = a.status === 'lixeira' && f.status !== 'lixeira' ? 'lixeira' : 'igual';
    else s = f.lanc || a.lanc ? 'registro' : 'diferente';
    return { ...it, s, aqui: a || null };
  });
}
export const VOLTA = new Set(['novo', 'lixeira', 'diferente']);
const dia = (iso) => { const d = new Date(iso); return `${doisD(d.getDate())}-${doisD(d.getMonth() + 1)}`; };
/** o arquivo diferente entra ao lado, como documento comum: sem número, pasta nem ligação com a nuvem */
export function fichaAoLado(f, em) { const { nuvem: _n, lanc: _l, pastaNome: _p, codigo: _c, conflitoDe: _d, substituido: _s, ...r } = f; const fim = ` (cópia de ${dia(em)})`; return { ...r, id: novoId(), nome: f.nome.slice(0, 120 - fim.length) + fim, status: 'rascunho', lixeiraEm: null }; }

/** Traz de volta os escolhidos. por(registro) grava; porOriginal(id, dados). Devolve { voltaram, falharam: [{ nome, motivo }] }; para no primeiro erro de espaço. */
export async function restaurarCopia({ copia, escolhidos, por, porOriginal = async () => {}, aoAndar = () => {}, semEspaco = () => false }) {
  const voltaram = [], falharam = [];
  for (let i = 0; i < escolhidos.length; i++) {
    const it = escolhidos[i]; aoAndar(i, escolhidos.length); if (!VOLTA.has(it.s)) continue;
    try {
      const b = await copia.z.ler(it.arq); if (!b) throw new Error('não está na cópia'); const pacote = { fmt: it.fmt, dados: it.fmt === 'gzip' ? paraB64(b) : texto(b), bytesOriginal: it.bytesOriginal, bytesFinal: it.bytesFinal };
      const c = await descompactar(pacote); if (!c || typeof c !== 'object') throw new Error('conteúdo estragado'); /* só entra o que abre */
      const ficha = it.s === 'diferente' ? fichaAoLado(it.ficha, copia.em) : it.ficha; await por({ id: ficha.id, ficha, pacote, marca: Date.now().toString(36) + Math.random().toString(36).slice(2, 8) });
      if (it.orig) { const o = await copia.z.ler(it.orig.arq).catch(() => null); if (o) await porOriginal(ficha.id, { nome: it.orig.nome, tipo: it.orig.tipo, blob: new Blob([o], { type: it.orig.tipo }) }); }
      voltaram.push(ficha);
    } catch (e) { if (semEspaco(e)) { falharam.push(...escolhidos.slice(i).map((x) => ({ nome: x.ficha.nome, motivo: 'sem espaço no aparelho' }))); break; } falharam.push({ nome: it.ficha.nome, motivo: 'veio estragado na cópia' }); }
    await new Promise((ok) => setTimeout(ok, 0));
  }
  aoAndar(escolhidos.length, escolhidos.length); return { voltaram, falharam };
}

/** As pastas que a pessoa criou voltam sem mexer nas que já existem. */
export function juntarPastasDaCopia(atual, daCopia) { const tem = new Set(atual.pastas.map((p) => p.id)), nomes = new Set(atual.pastas.filter((p) => !p.excluida).map((p) => p.nome.toLowerCase())); const novas = daCopia.pastas.filter((p) => !tem.has(p.id) && !(!p.excluida && nomes.has(p.nome.toLowerCase()))); return novas.length ? { ...atual, pastas: [...atual.pastas, ...novas] } : atual; }
/** As preferências e os modelos da pessoa: valem os da cópia (as pastas entram à parte). Devolve quantas trocou. */
export async function restaurarAjustes(copia, guarda) { const b = await copia.z.ler('ajustes.json'); if (!b) return 0; let o = {}; try { o = JSON.parse(texto(b)); } catch { return 0; } let n = 0; for (const [k, v] of Object.entries(o)) if (AJUSTES.test(k) && k !== 'efcdocs:pastas' && typeof v === 'string') { try { guarda.setItem(k, v); n++; } catch { /* sem espaço */ } } return n; }
export async function pastasDaCopia(copia) { const b = await copia.z.ler('ajustes.json'); try { return b ? JSON.parse(JSON.parse(texto(b))['efcdocs:pastas'] || 'null') : null; } catch { return null; } }
