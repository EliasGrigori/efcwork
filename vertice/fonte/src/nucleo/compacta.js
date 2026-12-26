/* EFCdocs — compactação do conteúdo com o compactador do próprio navegador (gzip).
   Arquivo minúsculo, que ficaria maior compactado, fica em texto. */
import { aosPoucos } from './aosPoucos.js';
import { GRANDES, desde, vigiar, chavesDe, guardarChaves } from './diario.js';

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
const muitas = (cel) => { if (GRANDES.has(cel)) return true; let n = 0; for (const k in cel) if (++n > 40000) { GRANDES.add(cel); return true; } return false; };
const gigante = (v) => !!v && !!v.abas && typeof v.abas === 'object' && Object.values(v.abas).some((a) => a && a.cel && muitas(a.cel));
/** O mesmo texto de JSON.stringify(conteudo), em pedaços: as células de cada aba saem de 1.500 em 1.500. As células mudam no lugar enquanto a
    pessoa digita: o diário diz como cada uma estava no começo, então o texto é sempre o do instante em que o salvamento começou. */
export function* pedacosDoTexto(valor) {
  const fotos = new Map(); for (const a of Object.values(valor.abas || {})) if (a && a.cel && muitas(a.cel)) fotos.set(a.cel, { ks: chavesDe(a.cel), rev: vigiar(a.cel).rev });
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
function abrirTrabalhador(codigo = CODIGO) {
  if (typeof Worker !== 'function' || typeof URL === 'undefined' || !URL.createObjectURL) return null;
  try { const u = URL.createObjectURL(new Blob([codigo], { type: 'text/javascript' })), w = new Worker(u); setTimeout(() => URL.revokeObjectURL(u), 10000); return w; } catch { return null; }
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

/* v0.6.261: ler do aparelho: abrir o pacote e entender o texto fica fora da tela, e as células voltam em pedaços */
/** o texto guardado → { casca: o texto sem as células das abas grandes, partes: [[idDaAba, '"A1":{...},"B1":{...}'], ...] } (só procura onde cortar; não usa nada de fora: vai também dentro do trabalhador) */
export function cortarTexto(t, tam = 4000) {
  const partes = [], chaves = [], obj = []; let d = 0, i = 0, espera = false, casca = '', de = 0, n = 0, ini = -1, id = '';
  const N = t.length;
  while (i < N) {
    const c = t.charCodeAt(i);
    if (c === 34) { let f = i + 1; for (;;) { f = t.indexOf('"', f); if (f < 0) return null; let b = f - 1; while (t.charCodeAt(b) === 92) b--; if ((f - b) % 2) break; f++; } if (espera && ini < 0) chaves[d] = t.slice(i + 1, f); espera = false; i = f + 1; continue; }
    if (c === 123 || c === 91) { d++; obj[d] = c === 123; espera = c === 123; if (ini < 0 && d === 4 && c === 123 && chaves[1] === 'abas' && chaves[3] === 'cel') { ini = i + 1; id = chaves[2]; n = 0; casca += t.slice(de, ini); } }
    else if (c === 125 || c === 93) { if (ini >= 0 && d === 4) { if (i > ini) partes.push([id, t.slice(ini, i)]); de = i; ini = -1; } d--; espera = false; }
    else if (c === 44) { espera = !!obj[d]; if (ini >= 0 && d === 4 && ++n >= tam) { partes.push([id, t.slice(ini, i)]); ini = i + 1; n = 0; } }
    i++;
  }
  return { casca: casca + t.slice(de), partes };
}
const CODIGO_LER = `const cortar = ${cortarTexto.toString()}; onmessage = async (m) => { try { const s = m.data; let u; if (Uint8Array.fromBase64) u = Uint8Array.fromBase64(s); else { const b = atob(s); u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); }
const r = cortar(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text()); if (!r) throw new Error('texto'); for (const [id, tx] of r.partes) postMessage({ id, tx }); postMessage({ v: r.casca }); } catch (e) { postMessage({ erro: String(e && e.message || e) }); } };`;
export function juntarPedaco(partes, { id, ks, vs }) { const o = partes[id] || (partes[id] = { cel: {}, ks: [] }), { cel } = o; for (let i = 0; i < ks.length; i++) { cel[ks[i]] = vs[i]; o.ks.push(ks[i]); } }
export function porPedacos(conteudo, partes) { for (const id of Object.keys(partes)) { const { cel, ks } = partes[id]; conteudo.abas[id].cel = cel; if (ks.length > 40000) { GRANDES.add(cel); guardarChaves(cel, ks); } } return conteudo; }
function lerLonge(dados) {
  const w = abrirTrabalhador(CODIGO_LER); if (!w) return null; const partes = {};
  return new Promise((ok, falha) => { w.onmessage = ({ data: d }) => { try { if (d.tx) { const o = JSON.parse('{' + d.tx + '}'), ks = Object.keys(o); juntarPedaco(partes, { id: d.id, ks, vs: ks.map((k) => o[k]) }); } else { w.terminate(); if (d.erro) falha(new Error(d.erro)); else ok(porPedacos(JSON.parse(d.v), partes)); } } catch (e) { w.terminate(); falha(e); } }; w.onerror = () => { w.terminate(); falha(new Error('trabalhador')); }; w.postMessage(dados); });
}
export const guardaMuito = (valor) => gigante(valor);
export async function descompactar(pacote) {
  if (!pacote) return null;
  if (pacote.fmt === 'gzip' && pacote.bytesOriginal > 3000000 && temCompactador()) { try { const v = await lerLonge(pacote.dados); if (v) return deGuardado(v); } catch { /* aqui mesmo, como sempre */ } }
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
