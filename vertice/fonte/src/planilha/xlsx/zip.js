/* EFCdocs — ZIP (o .xlsx é um ZIP de arquivos XML) com o compactador do próprio navegador.
   Sem biblioteca de fora: DecompressionStream / CompressionStream('deflate-raw').
   Ler: só o índice no fim do arquivo é lido de uma vez; cada parte é aberta quando for pedida (e pode vir aos pedaços). */

const U16 = (b, i) => b[i] | (b[i + 1] << 8);
const U32 = (b, i) => (b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24)) >>> 0;
const U64 = (b, i) => U32(b, i) + U32(b, i + 4) * 4294967296;

export class ErroZip extends Error {}

/** Abre o ZIP: devolve as partes por nome (sem descompactar nada ainda). */
export function lerZip(bytes) {
  if (!(bytes instanceof Uint8Array)) bytes = new Uint8Array(bytes);
  let fim = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
    if (bytes[i] === 0x50 && bytes[i + 1] === 0x4b && bytes[i + 2] === 0x05 && bytes[i + 3] === 0x06) { fim = i; break; }
  }
  if (fim < 0) throw new ErroZip('Não é um arquivo do Excel (.xlsx): o arquivo não abre como pacote.');
  let total = U16(bytes, fim + 10);
  let ini = U32(bytes, fim + 16);
  /* ZIP64 (arquivos muito grandes) */
  if (ini === 0xffffffff || total === 0xffff) {
    const loc = fim - 20;
    if (loc >= 0 && U32(bytes, loc) === 0x07064b50) {
      const z = U64(bytes, loc + 8);
      if (U32(bytes, z) === 0x06064b50) { total = U64(bytes, z + 32); ini = U64(bytes, z + 48); }
    }
  }
  const partes = new Map();
  const dec = new TextDecoder();
  let p = ini;
  for (let n = 0; n < total; n++) {
    if (U32(bytes, p) !== 0x02014b50) throw new ErroZip('O índice do pacote está quebrado.');
    const metodo = U16(bytes, p + 10);
    let cTam = U32(bytes, p + 20), uTam = U32(bytes, p + 24);
    const nLen = U16(bytes, p + 28), xLen = U16(bytes, p + 30), cLen = U16(bytes, p + 32);
    let local = U32(bytes, p + 42);
    const nome = dec.decode(bytes.subarray(p + 46, p + 46 + nLen)).replace(/\\/g, '/'); /* v0.6.265: programas antigos em .NET gravam xl\workbook.xml */
    /* campo extra do ZIP64 */
    let x = p + 46 + nLen;
    const xFim = x + xLen;
    while (x + 4 <= xFim) {
      const id = U16(bytes, x), tam = U16(bytes, x + 2);
      if (id === 1) {
        let q = x + 4;
        if (uTam === 0xffffffff) { uTam = U64(bytes, q); q += 8; }
        if (cTam === 0xffffffff) { cTam = U64(bytes, q); q += 8; }
        if (local === 0xffffffff) { local = U64(bytes, q); q += 8; }
      }
      x += 4 + tam;
    }
    partes.set(nome, { nome, metodo, cTam, uTam, local });
    p += 46 + nLen + xLen + cLen;
  }
  const dados = (pt) => {
    if (U32(bytes, pt.local) !== 0x04034b50) throw new ErroZip('Parte quebrada no pacote: ' + pt.nome);
    const ini2 = pt.local + 30 + U16(bytes, pt.local + 26) + U16(bytes, pt.local + 28);
    return bytes.subarray(ini2, ini2 + pt.cTam);
  };
  const achar = (nome) => partes.get(nome) || partes.get(nome.replace(/^\//, '')) || [...partes.values()].find((x) => x.nome.toLowerCase() === nome.replace(/^\//, '').toLowerCase());
  const zip = {
    nomes: [...partes.keys()],
    tem: (nome) => !!achar(nome),
    tamanho: (nome) => { const pt = achar(nome); return pt ? pt.uTam : 0; },
    /** Fluxo de bytes já descompactados (para as partes grandes). */
    fluxo(nome) {
      const pt = achar(nome);
      if (!pt) return null;
      const s = new Blob([dados(pt)]).stream();
      if (pt.metodo === 0) return s;
      if (pt.metodo !== 8) throw new ErroZip('Compactação que o Vértice Docs não conhece em ' + nome);
      return s.pipeThrough(new DecompressionStream('deflate-raw'));
    },
    async bytes(nome) {
      const f = zip.fluxo(nome);
      return f ? new Uint8Array(await new Response(f).arrayBuffer()) : null;
    },
    async texto(nome) {
      const b = await zip.bytes(nome);
      return b ? new TextDecoder().decode(b) : null;
    },
    /** Lê o texto aos pedaços: cb(pedaço) para cada parte; devolve quando acabar. */
    async pedacos(nome, cb) {
      const f = zip.fluxo(nome);
      if (!f) return false;
      const leitor = f.pipeThrough(new TextDecoderStream()).getReader();
      for (;;) {
        const { value, done } = await leitor.read();
        if (done) break;
        if (value) await cb(value);
      }
      return true;
    },
  };
  return zip;
}

/* ---------- gravar ---------- */
let TABELA_CRC = null;
export const crc32 = (b) => (crcMais(0xffffffff, b) ^ 0xffffffff) >>> 0;
/** v0.6.261: a conta em pedaços: começa em 0xffffffff e, no fim, inverte */
function crcMais(c, b) {
  if (!TABELA_CRC) {
    TABELA_CRC = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; TABELA_CRC[n] = c >>> 0; }
  }
  for (let i = 0; i < b.length; i++) c = TABELA_CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return c;
}
const PEDACO = 1 << 20;
/** v0.6.261: texto muito grande (a aba gigante) vira bytes de 1 em 1 milhão de letras, cedendo a vez para a tela entre um e outro */
async function emPedacos(enc, t, ceder) { const partes = []; let c = 0xffffffff, n = 0; for (let i = 0; i < t.length;) { let f = Math.min(t.length, i + PEDACO); const u = t.charCodeAt(f - 1); if (f < t.length && u >= 0xd800 && u < 0xdc00) f--; const b = enc.encode(t.slice(i, f)); c = crcMais(c, b); n += b.length; partes.push(b); i = f; if (ceder) await ceder(); } return { partes, n, crc: (c ^ 0xffffffff) >>> 0 }; }

/* v0.6.261: compactar muito de uma vez também para a tela: vai para um trabalhador, se o navegador deixar */
const CODIGO = `onmessage = async (m) => { try { const r = new Uint8Array(await new Response(new Blob(m.data).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()); postMessage(r, [r.buffer]); } catch (e) { postMessage(null); } };`;
function deflateLonge(partes) {
  if (typeof Worker !== 'function' || typeof document === 'undefined') return null;
  return new Promise((ok) => { let w, u; const fim = (r) => { if (w) w.terminate(); if (u) URL.revokeObjectURL(u); ok(r); }; try { u = URL.createObjectURL(new Blob([CODIGO], { type: 'text/javascript' })); w = new Worker(u); w.onmessage = (m) => fim(m.data); w.onerror = () => fim(null); w.postMessage(partes); } catch { fim(null); } });
}
async function deflate(b) {
  if (Array.isArray(b)) { const r = await deflateLonge(b); if (r) return r; }
  const s = new Blob(Array.isArray(b) ? b : [b]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

function dataDos(d) {
  const t = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xffff;
  const dt = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xffff;
  return [t, dt];
}

/** Monta o ZIP. arquivos = [{ nome, dados: Uint8Array | string }]. */
export async function criarZip(arquivos, agora = new Date(), ceder = null) {
  const enc = new TextEncoder();
  const [hora, data] = dataDos(agora);
  const blocos = [];
  const central = [];
  let pos = 0;
  for (const a of arquivos) {
    const g = typeof a.dados === 'string' && a.dados.length > 2 * PEDACO && !a.cru ? await emPedacos(enc, a.dados, ceder) : null;
    let cru = g ? { length: g.n } : typeof a.dados === 'string' ? enc.encode(a.dados) : a.dados;
    const comp = a.cru ? cru : await deflate(g ? g.partes : cru); /* v0.6.243: o mimetype do .ods vai sem compressão */
    const usar = comp.length < cru.length; if (g && !usar) { cru = new Uint8Array(g.n); let q = 0; for (const b of g.partes) { cru.set(b, q); q += b.length; } }
    const corpo = usar ? comp : cru;
    const nome = enc.encode(a.nome);
    const crc = g ? g.crc : crc32(cru);
    const h = new Uint8Array(30 + nome.length);
    const v = new DataView(h.buffer);
    v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true); v.setUint16(8, usar ? 8 : 0, true);
    v.setUint16(10, hora, true); v.setUint16(12, data, true); v.setUint32(14, crc, true);
    v.setUint32(18, corpo.length, true); v.setUint32(22, cru.length, true); v.setUint16(26, nome.length, true); v.setUint16(28, 0, true);
    h.set(nome, 30);
    blocos.push(h, corpo);
    const c = new Uint8Array(46 + nome.length);
    const w = new DataView(c.buffer);
    w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true); w.setUint16(8, 0x0800, true); w.setUint16(10, usar ? 8 : 0, true);
    w.setUint16(12, hora, true); w.setUint16(14, data, true); w.setUint32(16, crc, true);
    w.setUint32(20, corpo.length, true); w.setUint32(24, cru.length, true); w.setUint16(28, nome.length, true);
    w.setUint32(42, pos, true);
    c.set(nome, 46);
    central.push(c);
    pos += h.length + corpo.length;
  }
  const tamCentral = central.reduce((s, c) => s + c.length, 0);
  const fim = new Uint8Array(22);
  const f = new DataView(fim.buffer);
  f.setUint32(0, 0x06054b50, true); f.setUint16(8, arquivos.length, true); f.setUint16(10, arquivos.length, true);
  f.setUint32(12, tamCentral, true); f.setUint32(16, pos, true);
  const tudo = new Uint8Array(pos + tamCentral + 22);
  let o = 0;
  for (const b of [...blocos, ...central, fim]) { tudo.set(b, o); o += b.length; }
  return tudo;
}
