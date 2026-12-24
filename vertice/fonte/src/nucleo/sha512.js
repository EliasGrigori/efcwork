/* Vértice Docs v0.6.248 — SHA-512 direto, sem esperar o navegador a cada conta: a senha do Office pede 100 mil voltas seguidas.
   Conferido contra o do navegador nos testes. Números de 64 bits em duas metades de 32. */
const K = new Int32Array(160);
{ /* as constantes: as casas depois da vírgula da raiz cúbica dos 80 primeiros primos */
  const cub = (p) => { const alvo = BigInt(p) << 192n; let a = 0n, b = 1n << 68n; while (a < b) { const m = (a + b + 1n) >> 1n; if (m * m * m <= alvo) a = m; else b = m - 1n; } return a & 0xffffffffffffffffn; };
  let n = 0; for (let p = 2; n < 80; p++) { let pr = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) { pr = false; break; } if (!pr) continue; const v = cub(p); K[n * 2] = Number(v >> 32n) | 0; K[n * 2 + 1] = Number(v & 0xffffffffn) | 0; n++; }
}
const H0 = [0x6a09e667, 0xf3bcc908, 0xbb67ae85, 0x84caa73b, 0x3c6ef372, 0xfe94f82b, 0xa54ff53a, 0x5f1d36f1, 0x510e527f, 0xade682d1, 0x9b05688c, 0x2b3e6c1f, 0x1f83d9ab, 0xfb41bd6b, 0x5be0cd19, 0x137e2179], W = new Int32Array(160);
function bloco(H, b, p) {
  for (let i = 0; i < 32; i++, p += 4) W[i] = (b[p] << 24) | (b[p + 1] << 16) | (b[p + 2] << 8) | b[p + 3];
  for (let i = 32; i < 160; i += 2) {
    const h15 = W[i - 30], l15 = W[i - 29], h2 = W[i - 4], l2 = W[i - 3];
    const s0h = ((h15 >>> 1) | (l15 << 31)) ^ ((h15 >>> 8) | (l15 << 24)) ^ (h15 >>> 7), s0l = ((l15 >>> 1) | (h15 << 31)) ^ ((l15 >>> 8) | (h15 << 24)) ^ ((l15 >>> 7) | (h15 << 25));
    const s1h = ((h2 >>> 19) | (l2 << 13)) ^ ((l2 >>> 29) | (h2 << 3)) ^ (h2 >>> 6), s1l = ((l2 >>> 19) | (h2 << 13)) ^ ((h2 >>> 29) | (l2 << 3)) ^ ((l2 >>> 6) | (h2 << 26));
    const l = (W[i - 31] >>> 0) + (s0l >>> 0) + (W[i - 13] >>> 0) + (s1l >>> 0); W[i + 1] = l | 0; W[i] = (W[i - 32] + s0h + W[i - 14] + s1h + ((l / 4294967296) | 0)) | 0;
  }
  let ah = H[0], al = H[1], bh = H[2], bl = H[3], ch = H[4], cl = H[5], dh = H[6], dl = H[7], eh = H[8], el = H[9], fh = H[10], fl = H[11], gh = H[12], gl = H[13], hh = H[14], hl = H[15];
  for (let i = 0; i < 160; i += 2) {
    const S1h = ((eh >>> 14) | (el << 18)) ^ ((eh >>> 18) | (el << 14)) ^ ((el >>> 9) | (eh << 23)), S1l = ((el >>> 14) | (eh << 18)) ^ ((el >>> 18) | (eh << 14)) ^ ((eh >>> 9) | (el << 23));
    const t1l = (hl >>> 0) + (S1l >>> 0) + (((el & fl) ^ (~el & gl)) >>> 0) + (K[i + 1] >>> 0) + (W[i + 1] >>> 0), t1h = (hh + S1h + ((eh & fh) ^ (~eh & gh)) + K[i] + W[i] + ((t1l / 4294967296) | 0)) | 0;
    const S0h = ((ah >>> 28) | (al << 4)) ^ ((al >>> 2) | (ah << 30)) ^ ((al >>> 7) | (ah << 25)), S0l = ((al >>> 28) | (ah << 4)) ^ ((ah >>> 2) | (al << 30)) ^ ((ah >>> 7) | (al << 25));
    const t2l = (S0l >>> 0) + (((al & bl) ^ (al & cl) ^ (bl & cl)) >>> 0), t2h = (S0h + ((ah & bh) ^ (ah & ch) ^ (bh & ch)) + ((t2l / 4294967296) | 0)) | 0;
    hh = gh; hl = gl; gh = fh; gl = fl; fh = eh; fl = el; const x = (dl >>> 0) + (t1l >>> 0); el = x | 0; eh = (dh + t1h + ((x / 4294967296) | 0)) | 0;
    dh = ch; dl = cl; ch = bh; cl = bl; bh = ah; bl = al; const y = (t1l >>> 0) + (t2l >>> 0); al = y | 0; ah = (t1h + t2h + ((y / 4294967296) | 0)) | 0;
  }
  const s = [ah, al, bh, bl, ch, cl, dh, dl, eh, el, fh, fl, gh, gl, hh, hl]; for (let i = 0; i < 16; i += 2) { const l = (H[i + 1] >>> 0) + (s[i + 1] >>> 0); H[i + 1] = l | 0; H[i] = (H[i] + s[i] + ((l / 4294967296) | 0)) | 0; }
}
export function sha512(m) {
  const n = Math.ceil((m.length + 17) / 128) * 128, b = new Uint8Array(n); b.set(m); b[m.length] = 128; const v = new DataView(b.buffer); v.setUint32(n - 4, (m.length * 8) >>> 0); v.setUint32(n - 8, Math.floor(m.length / 536870912));
  const H = Int32Array.from(H0); for (let p = 0; p < n; p += 128) bloco(H, b, p); const o = new Uint8Array(64), q = new DataView(o.buffer); for (let i = 0; i < 16; i++) q.setInt32(i * 4, H[i]); return o;
}
/** As voltas da senha: h = SHA-512(número da volta + h). Devolve o controle à tela de tempos em tempos. */
export async function voltas512(h, vezes, ceder = () => new Promise((r) => setTimeout(r, 0))) {
  const b = new Uint8Array(128), H = new Int32Array(16), q = new DataView(b.buffer); b.set(h, 4); b[68] = 128; q.setUint32(124, 68 * 8); let t = Date.now();
  for (let i = 0; i < vezes; i++) { q.setUint32(0, i, true); for (let j = 0; j < 16; j++) H[j] = H0[j]; bloco(H, b, 0); for (let j = 0; j < 16; j++) q.setInt32(4 + j * 4, H[j]); if (i % 2000 === 1999 && Date.now() - t > 40) { await ceder(); t = Date.now(); } }
  return b.slice(4, 68);
}
