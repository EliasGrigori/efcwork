/* EFCdocs — compactação do conteúdo com o compactador do próprio navegador (gzip).
   Arquivo minúsculo, que ficaria maior compactado, fica em texto. */
import { aosPoucos } from './aosPoucos.js';
import { desde, vigiar } from './diario.js';

function paraBase64(bytes) {
  let s = '';
  for (let i = 0; i < bytes.length; i += 32768) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
  return btoa(s);
}

function deBase64(texto) {
  const s = atob(texto);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

async function passar(bytes, transformador) {
  const resp = new Response(new Blob([bytes]).stream().pipeThrough(transformador));
  return new Uint8Array(await resp.arrayBuffer());
}

/* v0.6.45 (D-70): linhas/colunas escondidas da planilha (aba.ocL, ocC, ocF) com milhares de chaves (escondidas até o fim)
   vão guardadas como faixas ("130-1048575") e voltam inteiras ao abrir. Antes, cada salvamento automático levava 14 MB. */
const MAPAS_OC = ['ocL', 'ocC', 'ocF'];
const FAIXAS = '~faixas';
export function emFaixas(mapa) {
  const ks = Object.keys(mapa).map(Number).filter((n) => Number.isInteger(n) && n >= 0 && mapa[n]);
  for (let i = 1; i < ks.length; i++) if (ks[i] <= ks[i - 1]) { ks.sort((x, y) => x - y); break; }
  const out = []; let a = null, b = null;
  for (const n of ks) { if (a != null && n === b + 1) b = n; else { if (a != null) out.push(a === b ? String(a) : `${a}-${b}`); a = b = n; } }
  if (a != null) out.push(a === b ? String(a) : `${a}-${b}`);
  return { [FAIXAS]: out.join(',') };
}
export function deFaixas(v) {
  const m = {};
  for (const k of Object.keys(v)) if (k !== FAIXAS && v[k]) m[k] = v[k]; /* chave solta (gravada por uma versão antiga em cima das faixas) fica */
  for (const p of String(v[FAIXAS] || '').split(',')) { if (!p) continue; const [a, b] = p.split('-').map(Number); for (let n = a; n <= (b ?? a); n++) m[n] = 1; }
  return m;
}
const JA = new WeakMap(); /* o mesmo mapa (sem mudar) não é refeito a cada salvamento */
const grandeMapa = (m) => { let n = 0; for (const k in m) if (++n > 2000) return true; return false; };
function paraGuardar(valor) {
  if (!valor || typeof valor !== 'object' || !valor.abas || typeof valor.abas !== 'object') return valor;
  let abas = null;
  for (const [id, aba] of Object.entries(valor.abas)) {
    if (!aba || typeof aba !== 'object') continue;
    let nova = null;
    for (const k of MAPAS_OC) { const m = aba[k]; if (m && typeof m === 'object' && !m[FAIXAS] && grandeMapa(m)) { nova = nova || { ...aba }; let f = JA.get(m); if (!f) { f = emFaixas(m); JA.set(m, f); } nova[k] = f; } }
    if (nova) { abas = abas || { ...valor.abas }; abas[id] = nova; }
  }
  return abas ? { ...valor, abas } : valor;
}
function deGuardado(valor) {
  if (!valor || typeof valor !== 'object' || !valor.abas || typeof valor.abas !== 'object') return valor;
  for (const aba of Object.values(valor.abas)) if (aba && typeof aba === 'object') for (const k of MAPAS_OC) if (aba[k] && aba[k][FAIXAS] != null) aba[k] = deFaixas(aba[k]);
  return valor;
}

export const temCompactador = () =>
  typeof CompressionStream === 'function' && typeof DecompressionStream === 'function';

/* ---------- planilha gigante (v0.6.241): guardada aos poucos, com a tela livre ---------- */
const GRANDES = new WeakSet(); /* células que já se sabe que são muitas (contar 360 mil também custa) */
const muitas = (cel) => { if (GRANDES.has(cel)) return true; let n = 0; for (const k in cel) if (++n > 40000) { GRANDES.add(cel); return true; } return false; };
const gigante = (v) => !!v && !!v.abas && typeof v.abas === 'object' && Object.values(v.abas).some((a) => a && a.cel && muitas(a.cel));
/** O mesmo texto de JSON.stringify(conteudo), em pedaços: as células de cada aba saem de 1.500 em 1.500. As células mudam no lugar enquanto a
    pessoa digita: o diário diz como cada uma estava no começo, então o texto é sempre o do instante em que o salvamento começou. */
export function* pedacosDoTexto(valor) {
  const fotos = new Map(); for (const a of Object.values(valor.abas || {})) if (a && a.cel && muitas(a.cel)) fotos.set(a.cel, { ks: Object.keys(a.cel), rev: vigiar(a.cel).rev });
  let t = '{', p = true; const chaveJ = (k) => { const s = (p ? '' : ',') + JSON.stringify(k) + ':'; p = false; return s; };
  for (const k of Object.keys(valor)) {
    const v = valor[k]; if (v === undefined) continue; if (k !== 'abas') { t += chaveJ(k) + JSON.stringify(v); continue; }
    t += chaveJ(k) + '{'; p = true;
    for (const id of Object.keys(v)) {
      const a = v[id]; if (a === undefined) continue; if (!a || typeof a !== 'object' || Array.isArray(a)) { t += chaveJ(id) + JSON.stringify(a); continue; }
      t += chaveJ(id) + '{'; p = true;
      for (const q of Object.keys(a)) {
        const x = a[q], foto = q === 'cel' && fotos.get(x); if (x === undefined) continue; if (!foto) { t += chaveJ(q) + JSON.stringify(x); continue; }
        t += chaveJ(q) + '{'; let n = 0, mud = null, i = 0;
        for (const c of foto.ks) {
          if (i++ % 1500 === 0) { if (i > 1) { yield t; t = ''; } if (vigiar(x).rev !== foto.rev) { mud = desde(x, foto.rev); if (!mud) throw new Error('mudou demais'); } }
          const m = mud && mud.get(c), y = m ? m.a : x[c]; if (y !== undefined) t += (n++ ? ',"' : '"') + c + '":' + JSON.stringify(y);
        }
        t += '}';
      }
      t += '}'; p = false;
    }
    t += '}'; p = false;
  }
  yield t + '}';
}
/* o trabalhador: recebe os pedaços de texto, compacta e devolve em base64 (o que mais pesa fica fora da tela) */
const CODIGO = `let w, r, n; const e = new TextEncoder(); onmessage = async (m) => { try { const d = m.data; if (d.i) { const g = new CompressionStream('gzip'); w = g.writable.getWriter(); r = new Response(g.readable).arrayBuffer(); n = 0; return; } if (d.t != null) { const b = e.encode(d.t); n += b.length; w.write(b); return; } await w.close(); const u = new Uint8Array(await r); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); postMessage({ dados: btoa(s), n, f: u.length }); } catch (x) { postMessage({ erro: String(x) }); } };`;
function abrirTrabalhador() {
  if (typeof Worker !== 'function' || typeof URL === 'undefined' || !URL.createObjectURL) return null;
  try { const u = URL.createObjectURL(new Blob([CODIGO], { type: 'text/javascript' })), w = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 10000); return w; } catch { return null; }
}
async function compactarAosPoucos(valor) {
  const ceder = aosPoucos(16), w = abrirTrabalhador();
  if (w) {
    try {
      const fim = new Promise((ok, falha) => { w.onmessage = (m) => (m.data.erro ? falha(new Error(m.data.erro)) : ok(m.data)); w.onerror = () => falha(new Error('trabalhador')); }); fim.catch(() => {});
      w.postMessage({ i: 1 }); for (const t of pedacosDoTexto(valor)) { w.postMessage({ t }); await ceder(); } w.postMessage({}); const r = await fim; return { fmt: 'gzip', dados: r.dados, bytesOriginal: r.n, bytesFinal: r.f };
    } finally { w.terminate(); }
  }
  const enc = new TextEncoder(), gz = new CompressionStream('gzip'), s = gz.writable.getWriter(), lido = new Response(gz.readable).arrayBuffer(); let n = 0;
  for (const t of pedacosDoTexto(valor)) { const b = enc.encode(t); n += b.length; await s.write(b); await ceder(); }
  await s.close(); const r = new Uint8Array(await lido); return { fmt: 'gzip', dados: paraBase64(r), bytesOriginal: n, bytesFinal: r.length };
}
export async function compactar(valor, { forcarSem = false } = {}) {
  if (!forcarSem && temCompactador() && gigante(valor)) { try { return await compactarAosPoucos(paraGuardar(valor)); } catch { /* de uma vez, como sempre */ } }
  const json = JSON.stringify(paraGuardar(valor));
  const bytes = new TextEncoder().encode(json);
  const emTexto = { fmt: 'json', dados: json, bytesOriginal: bytes.length, bytesFinal: bytes.length };
  if (forcarSem || !temCompactador()) return emTexto;
  const gz = await passar(bytes, new CompressionStream('gzip'));
  if (gz.length >= bytes.length) return emTexto;
  return { fmt: 'gzip', dados: paraBase64(gz), bytesOriginal: bytes.length, bytesFinal: gz.length };
}

export async function descompactar(pacote) {
  if (!pacote) return null;
  if (pacote.fmt === 'json') return deGuardado(JSON.parse(pacote.dados));
  if (pacote.fmt !== 'gzip') throw new Error('formato desconhecido: ' + pacote.fmt);
  const bytes = await passar(deBase64(pacote.dados), new DecompressionStream('gzip'));
  return deGuardado(JSON.parse(new TextDecoder().decode(bytes)));
}

export function tamanhoLegivel(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1).replace('.', ',') + ' KB';
  return (bytes / 1024 / 1024).toFixed(1).replace('.', ',') + ' MB';
}
