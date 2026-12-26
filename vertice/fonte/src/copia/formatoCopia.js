/* Vértice Docs v0.6.278 (0.8.74) — o arquivo da cópia de segurança (.vertice): um ZIP comum, com cada parte guardada sem compactar de novo (já vem compactada).
   Escreve e lê aos pedaços, por Blob: a cópia de um aparelho cheio não precisa caber na memória. Sem tela (testado no node). */
import { crc32 } from '../planilha/xlsx/zip.js';

const enc = new TextEncoder(), dec = new TextDecoder();
export const MAIOR = 3900000000; /* o ZIP comum vai até 4 GB */

export function criarEscritor(agora = new Date()) {
  const hora = ((agora.getHours() << 11) | (agora.getMinutes() << 5) | (agora.getSeconds() >> 1)) & 0xffff, data = (((agora.getFullYear() - 1980) << 9) | ((agora.getMonth() + 1) << 5) | agora.getDate()) & 0xffff;
  const partes = [], central = []; let pos = 0, n = 0;
  return {
    get tamanho() { return pos; },
    por(nome, dados) {
      const b = typeof dados === 'string' ? enc.encode(dados) : dados, q = enc.encode(nome), crc = crc32(b); if (pos + b.length > MAIOR) throw new Error('A cópia passou de 4 GB. Apague o que não usa e tente de novo.');
      const h = new Uint8Array(30 + q.length), v = new DataView(h.buffer); v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true); v.setUint16(10, hora, true); v.setUint16(12, data, true); v.setUint32(14, crc, true); v.setUint32(18, b.length, true); v.setUint32(22, b.length, true); v.setUint16(26, q.length, true); h.set(q, 30);
      const c = new Uint8Array(46 + q.length), w = new DataView(c.buffer); w.setUint32(0, 0x02014b50, true); w.setUint16(4, 20, true); w.setUint16(6, 20, true); w.setUint16(8, 0x0800, true); w.setUint16(12, hora, true); w.setUint16(14, data, true); w.setUint32(16, crc, true); w.setUint32(20, b.length, true); w.setUint32(24, b.length, true); w.setUint16(28, q.length, true); w.setUint32(42, pos, true); c.set(q, 46);
      partes.push(new Blob([h, b])); central.push(c); pos += h.length + b.length; n++;
    },
    fechar() {
      const t = central.reduce((s, c) => s + c.length, 0), f = new Uint8Array(22), v = new DataView(f.buffer); v.setUint32(0, 0x06054b50, true); v.setUint16(8, n, true); v.setUint16(10, n, true); v.setUint32(12, t, true); v.setUint32(16, pos, true);
      return new Blob([...partes, ...central, f], { type: 'application/octet-stream' });
    },
  };
}

const RUIM = 'Este arquivo não é uma cópia de segurança do Vértice, ou está incompleto.';
const bytesDe = async (blob, de, ate) => new Uint8Array(await blob.slice(de, ate).arrayBuffer());
/** Abre a cópia: { nomes, ler(nome) } ; ler confere a parte (CRC) e recusa a que estiver estragada. */
export async function abrirPacote(blob) {
  if (!blob || blob.size < 22) throw new Error(RUIM);
  const cauda = await bytesDe(blob, Math.max(0, blob.size - 66000), blob.size); let i = cauda.length - 22; while (i >= 0 && !(cauda[i] === 0x50 && cauda[i + 1] === 0x4b && cauda[i + 2] === 5 && cauda[i + 3] === 6)) i--; if (i < 0) throw new Error(RUIM);
  const f = new DataView(cauda.buffer, cauda.byteOffset + i), n = f.getUint16(10, true), tam = f.getUint32(12, true), ini = f.getUint32(16, true); if (ini + tam > blob.size) throw new Error(RUIM);
  const c = await bytesDe(blob, ini, ini + tam), v = new DataView(c.buffer), itens = new Map(); let p = 0;
  for (let k = 0; k < n; k++) { if (p + 46 > c.length || v.getUint32(p, true) !== 0x02014b50) throw new Error(RUIM); const nl = v.getUint16(p + 28, true); itens.set(dec.decode(c.subarray(p + 46, p + 46 + nl)), { metodo: v.getUint16(p + 10, true), crc: v.getUint32(p + 16, true), comp: v.getUint32(p + 20, true), pos: v.getUint32(p + 42, true) }); p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true); }
  return {
    nomes: [...itens.keys()],
    async ler(nome) {
      const x = itens.get(nome); if (!x) return null; const h = await bytesDe(blob, x.pos, x.pos + 30), w = new DataView(h.buffer); if (h.length < 30 || w.getUint32(0, true) !== 0x04034b50) throw new Error(RUIM); const ini2 = x.pos + 30 + w.getUint16(26, true) + w.getUint16(28, true); let b = await bytesDe(blob, ini2, ini2 + x.comp);
      if (x.metodo === 8) b = new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); /* quem refez o ZIP noutro programa */ else if (x.metodo) throw new Error(RUIM);
      if (crc32(b) !== x.crc) throw new Error('parte estragada'); return b;
    },
  };
}
export const texto = (b) => dec.decode(b);
