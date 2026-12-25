/* Vértice Docs v0.6.252 — as contas dos arquivos antigos com senha que o navegador não traz prontas: MD5, SHA-1, RC4, Blowfish e
   Argon2id (o LibreOffice novo). Só para ABRIR arquivos; o Vértice fecha sempre com AES-256 (cofre.js). Sem tela.
   Fontes: RFC 1321 (MD5), RFC 3174 (SHA-1), RFC 7693 (BLAKE2b) e RFC 9106 (Argon2). */
const enche = (b, grande) => { const n = ((b.length + 72) >> 6) << 6, o = new Uint8Array(n), v = new DataView(o.buffer); o.set(b); o[b.length] = 0x80; if (grande) { v.setUint32(n - 8, Math.floor(b.length / 0x20000000)); v.setUint32(n - 4, b.length << 3); } else { v.setUint32(n - 8, b.length << 3, true); v.setUint32(n - 4, Math.floor(b.length / 0x20000000), true); } return v; };
const KM = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) | 0), RM = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
export function md5(b) {
  const v = enche(b, false); let a0 = 0x67452301, b0 = 0xefcdab89 | 0, c0 = 0x98badcfe | 0, d0 = 0x10325476; const w = new Int32Array(16);
  for (let p = 0; p < v.byteLength; p += 64) {
    for (let i = 0; i < 16; i++) w[i] = v.getInt32(p + i * 4, true); let A = a0, B = b0, C = c0, D = d0;
    for (let i = 0; i < 64; i++) { let f, g; if (i < 16) { f = (B & C) | (~B & D); g = i; } else if (i < 32) { f = (D & B) | (~D & C); g = (5 * i + 1) & 15; } else if (i < 48) { f = B ^ C ^ D; g = (3 * i + 5) & 15; } else { f = C ^ (B | ~D); g = (7 * i) & 15; }
      f = (f + A + KM[i] + w[g]) | 0; A = D; D = C; C = B; const r = RM[(i >> 4) * 4 + (i & 3)]; B = (B + ((f << r) | (f >>> (32 - r)))) | 0; }
    a0 = (a0 + A) | 0; b0 = (b0 + B) | 0; c0 = (c0 + C) | 0; d0 = (d0 + D) | 0;
  }
  const o = new DataView(new ArrayBuffer(16)); [a0, b0, c0, d0].forEach((x, i) => o.setInt32(i * 4, x, true)); return new Uint8Array(o.buffer);
}
export function sha1(b) {
  const v = enche(b, true), h = [0x67452301, 0xefcdab89 | 0, 0x98badcfe | 0, 0x10325476, 0xc3d2e1f0 | 0], w = new Int32Array(80), r = (x, n) => (x << n) | (x >>> (32 - n));
  for (let p = 0; p < v.byteLength; p += 64) {
    for (let i = 0; i < 80; i++) w[i] = i < 16 ? v.getInt32(p + i * 4) : r(w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16], 1);
    let [A, B, C, D, F] = h; for (let i = 0; i < 80; i++) { const t = (r(A, 5) + F + w[i] + (i < 20 ? ((B & C) | (~B & D)) + 0x5a827999 : i < 40 ? (B ^ C ^ D) + 0x6ed9eba1 : i < 60 ? ((B & C) | (B & D) | (C & D)) + 0x8f1bbcdc : (B ^ C ^ D) + 0xca62c1d6)) | 0; F = D; D = C; C = r(B, 30); B = A; A = t; }
    [A, B, C, D, F].forEach((x, i) => { h[i] = (h[i] + x) | 0; });
  }
  const o = new DataView(new ArrayBuffer(20)); h.forEach((x, i) => o.setInt32(i * 4, x)); return new Uint8Array(o.buffer);
}
/** Um RC4 pronto para continuar de onde parou: rc4(chave)(bytes) → bytes */
export function rc4(k) { const s = new Uint8Array(256); for (let i = 0; i < 256; i++) s[i] = i; for (let i = 0, j = 0; i < 256; i++) { j = (j + s[i] + k[i % k.length]) & 255; const t = s[i]; s[i] = s[j]; s[j] = t; } let a = 0, c = 0; return (b) => { const o = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) { a = (a + 1) & 255; const x = s[a]; c = (c + x) & 255; s[a] = s[c]; s[c] = x; o[i] = b[i] ^ s[(s[a] + x) & 255]; } return o; }; }

/* Blowfish: as tabelas são os dígitos de pi (1.042 números de 32 bits), calculados aqui em vez de copiados */
let PI = null;
function tabelasPi() {
  if (PI) return PI; const bits = 1042n * 32n, G = 64n, um = 1n << (bits + G), atan = (x) => { let t = um / x, s = t, n = 1n; const q = x * x; while (t) { t /= q; n += 2n; s += (n & 2n ? -1n : 1n) * (t / n); } return s; };
  const t = ((4n * (4n * atan(5n) - atan(239n)) - 3n * um) >> G).toString(16).padStart(1042 * 8, '0'); PI = Int32Array.from({ length: 1042 }, (_, i) => parseInt(t.slice(i * 8, i * 8 + 8), 16) | 0); return PI;
}
/** Abre Blowfish em CFB de 64 bits (LibreOffice 3.4 ou mais antigo e OpenOffice) */
export function abrirBlowfish(k, iv, b) {
  const t = tabelasPi(), p = t.slice(0, 18), s = t.slice(18), F = (x) => (((s[x >>> 24] + s[256 + ((x >>> 16) & 255)]) ^ s[512 + ((x >>> 8) & 255)]) + s[768 + (x & 255)]) | 0;
  let L = 0, R = 0; const bloco = () => { for (let i = 0; i < 16; i += 2) { L ^= p[i]; R ^= F(L); R ^= p[i + 1]; L ^= F(R); } const x = L ^ p[16]; L = R ^ p[17]; R = x; };
  for (let i = 0, j = 0; i < 18; i++) { let d = 0; for (let q = 0; q < 4; q++) { d = (d << 8) | k[j]; j = (j + 1) % k.length; } p[i] ^= d; }
  for (let i = 0; i < 18; i += 2) { bloco(); p[i] = L; p[i + 1] = R; } for (let i = 0; i < 1024; i += 2) { bloco(); s[i] = L; s[i + 1] = R; }
  const o = new Uint8Array(b.length), a = iv.slice(0, 8); for (let i = 0; i < b.length; i += 8) { L = (a[0] << 24) | (a[1] << 16) | (a[2] << 8) | a[3]; R = (a[4] << 24) | (a[5] << 16) | (a[6] << 8) | a[7]; bloco(); for (let q = 0; q < 8 && i + q < b.length; q++) { const c = b[i + q]; o[i + q] = c ^ ((q < 4 ? L >>> (24 - 8 * q) : R >>> (56 - 8 * q)) & 255); a[q] = c; } } return o;
}

/* BLAKE2b, com BigInt (só poucos blocos) */
const M64 = (1n << 64n) - 1n, IVB = [0x6a09e667f3bcc908n, 0xbb67ae8584caa73bn, 0x3c6ef372fe94f82bn, 0xa54ff53a5f1d36f1n, 0x510e527fade682d1n, 0x9b05688c2b3e6c1fn, 0x1f83d9abfb41bd6bn, 0x5be0cd19137e2179n];
const SIG = ['0123456789abcdef', 'ea489fd61c02b753', 'b8c052fdae367194', '7931dcbe265a40f8', '905724afe1bc683d', '2c6a0b834d75fe19', 'c51fed4a0763928b', 'db7ec13950f4862a', '6fe9b308c2d714a5', 'a2847615fb9e3cd0'].map((x) => [...x].map((c) => parseInt(c, 16)));
export function blake2b(b, n) {
  const h = IVB.slice(); h[0] ^= 0x01010000n ^ BigInt(n); const r = (x, k) => ((x >> k) | (x << (64n - k))) & M64, q = Math.max(1, Math.ceil(b.length / 128));
  for (let i = 0; i < q; i++) {
    const c = new Uint8Array(128); c.set(b.subarray(i * 128, i * 128 + 128)); const d = new DataView(c.buffer), m = Array.from({ length: 16 }, (_, j) => d.getBigUint64(j * 8, true)), v = [...h, ...IVB]; v[12] ^= BigInt(i === q - 1 ? b.length : (i + 1) * 128); if (i === q - 1) v[14] ^= M64;
    const g = (a, x, y, z, e, f) => { v[a] = (v[a] + v[x] + e) & M64; v[z] = r(v[z] ^ v[a], 32n); v[y] = (v[y] + v[z]) & M64; v[x] = r(v[x] ^ v[y], 24n); v[a] = (v[a] + v[x] + f) & M64; v[z] = r(v[z] ^ v[a], 16n); v[y] = (v[y] + v[z]) & M64; v[x] = r(v[x] ^ v[y], 63n); };
    for (let k = 0; k < 12; k++) { const s = SIG[k % 10]; [[0, 4, 8, 12], [1, 5, 9, 13], [2, 6, 10, 14], [3, 7, 11, 15], [0, 5, 10, 15], [1, 6, 11, 12], [2, 7, 8, 13], [3, 4, 9, 14]].forEach(([a, x, y, z], j) => g(a, x, y, z, m[s[2 * j]], m[s[2 * j + 1]])); }
    for (let j = 0; j < 8; j++) h[j] ^= v[j] ^ v[j + 8];
  }
  const o = new DataView(new ArrayBuffer(64)); h.forEach((x, i) => o.setBigUint64(i * 8, x, true)); return new Uint8Array(o.buffer).slice(0, n);
}
const L32 = (n) => new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]), soma = (...l) => { const o = new Uint8Array(l.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; };
const longo = (b, n) => { if (n <= 64) return blake2b(soma(L32(n), b), n); const o = new Uint8Array(n); let v = blake2b(soma(L32(n), b), 64), p = 0; for (; n - p > 64; p += 32) { o.set(v.subarray(0, 32), p); v = blake2b(v, n - p - 32 > 64 ? 64 : n - p - 32); } o.set(v, p); return o; };

/** Argon2id. Gerador: para de tempos em tempos (64 MB de memória, 3 voltas: 1 a 4 segundos), para a tela não prender. */
export function* argon2id(senha, sal, { voltas, memoria, faixas, tam }) {
  const h0 = blake2b(soma(L32(faixas), L32(tam), L32(memoria), L32(voltas), L32(0x13), L32(2), L32(senha.length), senha, L32(sal.length), sal, L32(0), L32(0)), 64), seg = Math.floor(memoria / (4 * faixas)), Q = seg * 4, T = Q * faixas;
  const M = new Uint32Array(T * 256), Z = new Uint32Array(256), R = new Uint32Array(256), end = new Uint32Array(256), ent = new Uint32Array(256), zero = new Uint32Array(256);
  const de = (b, p) => { const d = new DataView(b.buffer, b.byteOffset); for (let i = 0; i < 256; i++) M[p + i] = d.getUint32(i * 4, true); };
  for (let f = 0; f < faixas; f++) for (let j = 0; j < 2; j++) de(longo(soma(h0, L32(j), L32(f)), 1024), (f * Q + j) * 256);
  /* a = a + b + 2·a·b (só as metades de baixo multiplicam), com números de 32 bits */
  const g = (a, b, c, d) => {
    let al = Z[a], ah = Z[a + 1], bl = Z[b], bh = Z[b + 1], cl = Z[c], ch = Z[c + 1], dl = Z[d], dh = Z[d + 1], x, y, u, w, t, m, lo, hi, s;
    x = al & 65535; y = al >>> 16; u = bl & 65535; w = bl >>> 16; t = x * u; m = y * u + (t >>> 16); s = (m & 65535) + x * w; hi = (y * w + Math.floor(m / 65536) + (s / 65536 | 0)) >>> 0; lo = ((s << 16) | (t & 65535)) >>> 0; hi = ((hi << 1) | (lo >>> 31)) >>> 0; lo = (lo << 1) >>> 0; s = al + bl + lo; al = s >>> 0; ah = (ah + bh + hi + (s / 4294967296 | 0)) >>> 0;
    x = dl ^ al; dl = (dh ^ ah) >>> 0; dh = x >>> 0;
    x = cl & 65535; y = cl >>> 16; u = dl & 65535; w = dl >>> 16; t = x * u; m = y * u + (t >>> 16); s = (m & 65535) + x * w; hi = (y * w + Math.floor(m / 65536) + (s / 65536 | 0)) >>> 0; lo = ((s << 16) | (t & 65535)) >>> 0; hi = ((hi << 1) | (lo >>> 31)) >>> 0; lo = (lo << 1) >>> 0; s = cl + dl + lo; cl = s >>> 0; ch = (ch + dh + hi + (s / 4294967296 | 0)) >>> 0;
    x = bl ^ cl; y = bh ^ ch; bl = ((x >>> 24) | (y << 8)) >>> 0; bh = ((y >>> 24) | (x << 8)) >>> 0;
    x = al & 65535; y = al >>> 16; u = bl & 65535; w = bl >>> 16; t = x * u; m = y * u + (t >>> 16); s = (m & 65535) + x * w; hi = (y * w + Math.floor(m / 65536) + (s / 65536 | 0)) >>> 0; lo = ((s << 16) | (t & 65535)) >>> 0; hi = ((hi << 1) | (lo >>> 31)) >>> 0; lo = (lo << 1) >>> 0; s = al + bl + lo; al = s >>> 0; ah = (ah + bh + hi + (s / 4294967296 | 0)) >>> 0;
    x = dl ^ al; y = dh ^ ah; dl = ((x >>> 16) | (y << 16)) >>> 0; dh = ((y >>> 16) | (x << 16)) >>> 0;
    x = cl & 65535; y = cl >>> 16; u = dl & 65535; w = dl >>> 16; t = x * u; m = y * u + (t >>> 16); s = (m & 65535) + x * w; hi = (y * w + Math.floor(m / 65536) + (s / 65536 | 0)) >>> 0; lo = ((s << 16) | (t & 65535)) >>> 0; hi = ((hi << 1) | (lo >>> 31)) >>> 0; lo = (lo << 1) >>> 0; s = cl + dl + lo; cl = s >>> 0; ch = (ch + dh + hi + (s / 4294967296 | 0)) >>> 0;
    x = bl ^ cl; y = bh ^ ch; bl = ((y >>> 31) | (x << 1)) >>> 0; bh = ((x >>> 31) | (y << 1)) >>> 0;
    Z[a] = al; Z[a + 1] = ah; Z[b] = bl; Z[b + 1] = bh; Z[c] = cl; Z[c + 1] = ch; Z[d] = dl; Z[d + 1] = dh;
  };
  const P = (i) => { g(i[0], i[4], i[8], i[12]); g(i[1], i[5], i[9], i[13]); g(i[2], i[6], i[10], i[14]); g(i[3], i[7], i[11], i[15]); g(i[0], i[5], i[10], i[15]); g(i[1], i[6], i[11], i[12]); g(i[2], i[7], i[8], i[13]); g(i[3], i[4], i[9], i[14]); };
  const LIN = Array.from({ length: 8 }, (_, r) => Array.from({ length: 16 }, (_x, c) => (r * 16 + c) * 2)), COL = Array.from({ length: 8 }, (_, r) => Array.from({ length: 16 }, (_x, c) => ((c >> 1) * 16 + r * 2 + (c & 1)) * 2));
  const G = (X, x, Y, y, O, o, junto) => { for (let i = 0; i < 256; i++) Z[i] = R[i] = X[x + i] ^ Y[y + i]; for (let i = 0; i < 8; i++) P(LIN[i]); for (let i = 0; i < 8; i++) P(COL[i]); if (junto) for (let i = 0; i < 256; i++) O[o + i] ^= Z[i] ^ R[i]; else for (let i = 0; i < 256; i++) O[o + i] = Z[i] ^ R[i]; };
  for (let v = 0; v < voltas; v++) for (let q = 0; q < 4; q++) for (let f = 0; f < faixas; f++) {
    const livre = v === 0 && q < 2; /* aqui o endereço não depende da senha */ if (livre) { ent.fill(0); ent[0] = v; ent[2] = f; ent[4] = q; ent[6] = T; ent[8] = voltas; ent[10] = 2; }
    const novos = () => { ent[12]++; G(zero, 0, ent, 0, end, 0, false); G(zero, 0, end, 0, end, 0, false); }; let ini = 0; if (v === 0 && q === 0) { ini = 2; if (livre) novos(); }
    for (let i = ini; i < seg; i++) {
      if (i % 64 === 0) yield; const col = q * seg + i, cur = f * Q + col, ant = col === 0 ? cur + Q - 1 : cur - 1; let j1, j2;
      if (livre) { if (i % 128 === 0) novos(); j1 = end[(i % 128) * 2]; j2 = end[(i % 128) * 2 + 1]; } else { j1 = M[ant * 256]; j2 = M[ant * 256 + 1]; }
      const rf = v === 0 && q === 0 ? f : j2 % faixas, mesma = rf === f, area = v === 0 ? (q === 0 ? i - 1 : mesma ? q * seg + i - 1 : q * seg - (i === 0 ? 1 : 0)) : mesma ? Q - seg + i - 1 : Q - seg - (i === 0 ? 1 : 0);
      const x = Number((BigInt(j1) * BigInt(j1)) >> 32n), rel = area - 1 - Number((BigInt(area) * BigInt(x)) >> 32n), base = v === 0 || q === 3 ? 0 : (q + 1) * seg;
      G(M, ant * 256, M, (rf * Q + ((base + rel) % Q)) * 256, M, cur * 256, v > 0);
    }
  }
  const fim = new Uint32Array(256); for (let f = 0; f < faixas; f++) for (let i = 0; i < 256; i++) fim[i] ^= M[((f + 1) * Q - 1) * 256 + i];
  const o = new DataView(new ArrayBuffer(1024)); fim.forEach((x, i) => o.setUint32(i * 4, x, true)); return longo(new Uint8Array(o.buffer), tam);
}
