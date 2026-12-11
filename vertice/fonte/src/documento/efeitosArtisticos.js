/* Vértice Docs · Documento (v0.6.158, 0.7.7e): Formato da Imagem › Efeitos Artísticos, os 22 do Word. O efeito é feito nos pixels
   (canvas) e a figura com o efeito vira a imagem do documento; a original fica guardada junto (a:extLst do a:blip, extensão do
   Vértice que o Word ignora) para trocar de efeito ou voltar com Redefinir Imagem. Carrega só no uso. */

export const ARTISTICOS = [
  ['nenhum', 'Nenhum'], ['marcador', 'Marcador'], ['lapisCinza', 'Esboço a Lápis em Tons de Cinza'], ['lapis', 'Esboço a Lápis'], ['linhas', 'Desenho de Linha'],
  ['giz', 'Esboço a Giz'], ['pinceladas', 'Pinceladas'], ['pincel', 'Pincel'], ['brilhoDifuso', 'Brilho Difuso'], ['desfoque', 'Desfoque'],
  ['telaClara', 'Tela Clara'], ['aquarela', 'Esponja de Aquarela'], ['granulado', 'Granulado do Filme'], ['mosaico', 'Mosaico de Bolhas'], ['vidro', 'Vidro'], ['cimento', 'Cimento'],
  ['textura', 'Texturizador'], ['gravura', 'Gravura Cruzada'], ['pasteis', 'Pastéis Suaves'], ['plastico', 'Plástico Filme'], ['recorte', 'Recorte'],
  ['fotocopia', 'Fotocópia'], ['bordasBrilhantes', 'Bordas Brilhantes'],
];
export const URI_ORIGINAL = '{6D2F6E1B-8C46-4E2B-9B7E-0E5C00158001}';
const NS_VTX = 'urn:vertice-docs:efeitos:2026';

/* ---------- o XML: a figura nova no r:embed e a original na extensão do Vértice ---------- */
const RE_BLIP = /<a:blip\b([^>]*?)(\/>|>([\s\S]*?)<\/a:blip>)/;
const RE_EXT = new RegExp(`<a:ext uri="${URI_ORIGINAL.replace(/[{}]/g, '\\$&')}">[\\s\\S]*?<\\/a:ext>`);
/** { rId, efeito } da original guardada, ou null */
export function originalDe(bruto) {
  const m = RE_EXT.exec(bruto || ''); if (!m) return null;
  return { rId: (/r:embed="([^"]+)"/.exec(m[0]) || [])[1] || '', efeito: (/efeito="(\w+)"/.exec(m[0]) || [])[1] || '', ...(/<vtx:fundo\b/.test(m[0]) ? { fundo: (/<vtx:fundo\b[^>]*r:embed="([^"]+)"/.exec(m[0]) || [])[1] || '' } : {}) };
}
export const efeitoAtual = (bruto) => (originalDe(bruto) || {}).efeito || 'nenhum';
/** o bruto com a figura rIdNovo e a original rIdOriginal (efeito 'nenhum': volta a original e tira a extensão).
    v0.6.178 (Grok 171.10): rIdFundo = a figura sem o fundo e sem o efeito (o Remover Plano de Fundo e o Efeito Artístico juntos,
    como no Word: trocar o efeito parte dela e o Nenhum volta a ela) */
export function comArtistico(bruto, efeito, rIdNovo, rIdOriginal, rIdFundo = '') {
  return bruto.replace(RE_BLIP, (m, at, fecha, dentro) => {
    let d = (dentro || '').replace(RE_EXT, '');
    const lst = (/<a:extLst>([\s\S]*?)<\/a:extLst>/.exec(d) || ['', ''])[1];
    d = d.replace(/<a:extLst>[\s\S]*?<\/a:extLst>/, '');
    const nosso = efeito === 'nenhum' ? '' : `<a:ext uri="${URI_ORIGINAL}"><vtx:original xmlns:vtx="${NS_VTX}" r:embed="${rIdOriginal}" efeito="${efeito}"/>${rIdFundo ? `<vtx:fundo xmlns:vtx="${NS_VTX}" r:embed="${rIdFundo}"/>` : ''}</a:ext>`;
    const ext = lst + nosso;
    const at2 = at.replace(/\br:embed="[^"]*"/, `r:embed="${efeito === 'nenhum' ? rIdOriginal : rIdNovo}"`);
    const corpo = d + (ext ? `<a:extLst>${ext}</a:extLst>` : '');
    return corpo ? `<a:blip${at2}>${corpo}</a:blip>` : `<a:blip${at2}/>`;
  });
}

/* ---------- os pixels ---------- */
const lum = (d, i) => 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
const c255 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v);
function cinza(img) { const { data: d, width: w, height: h } = img, g = new Float32Array(w * h); for (let i = 0, j = 0; j < g.length; i += 4, j++) g[j] = lum(d, i); return g; }
/** desfoque de caixa (3 passadas, quase gaussiano) num canal */
function borrar1(a, w, h, r) {
  if (r < 1) return a;
  let s = a, t = new Float32Array(a.length);
  for (let n = 0; n < 3; n++) {
    for (let y = 0; y < h; y++) { let acc = 0; const o = y * w; for (let x = -r; x <= r; x++) acc += s[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { t[o + x] = acc / (2 * r + 1); acc += s[o + Math.min(w - 1, x + r + 1)] - s[o + Math.max(0, x - r)]; } }
    const u = new Float32Array(a.length);
    for (let x = 0; x < w; x++) { let acc = 0; for (let y = -r; y <= r; y++) acc += t[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { u[y * w + x] = acc / (2 * r + 1); acc += t[Math.min(h - 1, y + r + 1) * w + x] - t[Math.max(0, y - r) * w + x]; } }
    s = u;
  }
  return s;
}
function canais(img) { const { data: d } = img, n = d.length / 4, c = [new Float32Array(n), new Float32Array(n), new Float32Array(n)]; for (let i = 0, j = 0; j < n; i += 4, j++) { c[0][j] = d[i]; c[1][j] = d[i + 1]; c[2][j] = d[i + 2]; } return c; }
function devolver(img, c) { const d = img.data; for (let i = 0, j = 0; j < c[0].length; i += 4, j++) { d[i] = c255(c[0][j]); d[i + 1] = c255(c[1][j]); d[i + 2] = c255(c[2][j]); } return img; }
const borrar = (img, r) => { const { width: w, height: h } = img; return devolver(img, canais(img).map((c) => borrar1(c, w, h, r))); };
function bordas(g, w, h) {
  const m = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, gx = -g[i - w - 1] - 2 * g[i - 1] - g[i + w - 1] + g[i - w + 1] + 2 * g[i + 1] + g[i + w + 1], gy = -g[i - w - 1] - 2 * g[i - w] - g[i - w + 1] + g[i + w - 1] + 2 * g[i + w] + g[i + w + 1];
    m[i] = Math.min(255, Math.hypot(gx, gy) / 4);
  }
  return m;
}
const posterizar = (v, n) => Math.round((v / 255) * (n - 1)) * (255 / (n - 1));
let semente = 7;
const sorte = () => { semente = (semente * 16807) % 2147483647; return semente / 2147483647; };

/** aplica o efeito k na ImageData (no lugar). r: a escala (1 = figura grande; as miniaturas usam menos) */
export function aplicarArtistico(img, k, r = 1) {
  const { width: w, height: h, data: d } = img, n = w * h, R = (x) => Math.max(1, Math.round(x * r));
  semente = 7;
  const g = () => cinza(img), cada = (f) => { for (let i = 0, j = 0; j < n; i += 4, j++) f(i, j); };
  switch (k) {
    case 'desfoque': return borrar(img, R(6));
    case 'granulado': cada((i) => { const z = (sorte() - 0.5) * 70; d[i] = c255(d[i] + z); d[i + 1] = c255(d[i + 1] + z); d[i + 2] = c255(d[i + 2] + z); }); return img;
    case 'lapisCinza': case 'lapis': case 'giz': {
      const e = borrar1(bordas(borrar1(g(), w, h, R(1)), w, h), w, h, R(0.6));
      if (k === 'lapisCinza') cada((i, j) => { const v = c255(250 - e[j] * 2.4); d[i] = d[i + 1] = d[i + 2] = v; });
      else if (k === 'lapis') cada((i, j) => { const t = c255(1 - e[j] / 90) ; for (let c = 0; c < 3; c++) d[i + c] = c255((d[i + c] * 0.35 + 255 * 0.65) * (0.25 + 0.75 * t)); });
      else cada((i, j) => { const v = Math.min(1, e[j] / 60); for (let c = 0; c < 3; c++) d[i + c] = c255(70 + (d[i + c] * 0.3 + 230 * 0.7 - 70) * v); });
      return img;
    }
    case 'linhas': { const e = bordas(borrar1(g(), w, h, R(1)), w, h); cada((i, j) => { const v = e[j] > 28 ? 40 : 255; d[i] = d[i + 1] = d[i + 2] = v; }); return img; }
    case 'bordasBrilhantes': { const e = bordas(borrar1(g(), w, h, R(1)), w, h); cada((i, j) => { const t = Math.min(1, e[j] / 50); for (let c = 0; c < 3; c++) d[i + c] = c255(Math.max(d[i + c], 90) * t * 1.4); }); return img; }
    case 'fotocopia': { const a = g(), m = borrar1(a, w, h, R(8)); cada((i, j) => { const v = a[j] < m[j] - 6 ? 30 : 245; d[i] = d[i + 1] = d[i + 2] = v; }); return img; }
    case 'recorte': borrar(img, R(2)); cada((i) => { for (let c = 0; c < 3; c++) d[i + c] = posterizar(d[i + c], 4); }); return img;
    case 'marcador': { borrar(img, R(1.5)); const e = bordas(g(), w, h); cada((i, j) => { for (let c = 0; c < 3; c++) d[i + c] = c255(posterizar(d[i + c], 6) - e[j] * 0.8); }); return img; }
    case 'pincel': borrar(img, R(3)); cada((i) => { for (let c = 0; c < 3; c++) d[i + c] = posterizar(d[i + c], 7); }); return img;
    case 'pinceladas': {
      const c0 = canais(img).map((c) => borrar1(c, w, h, R(2)));
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x, s = (y * w + x + ((x + y) % R(5))) % n; for (let c = 0; c < 3; c++) d[j * 4 + c] = c255(posterizar(c0[c][s] + (sorte() - 0.5) * 18, 9)); }
      return img;
    }
    case 'aquarela': { borrar(img, R(2.5)); const e = bordas(g(), w, h); cada((i, j) => { for (let c = 0; c < 3; c++) d[i + c] = c255(posterizar(d[i + c], 6) * 0.85 + 38 - e[j] * 0.5 + (sorte() - 0.5) * 14); }); return img; }
    case 'pasteis': borrar(img, R(2)); cada((i) => { const m = (d[i] + d[i + 1] + d[i + 2]) / 3; for (let c = 0; c < 3; c++) d[i + c] = c255(posterizar((d[i + c] * 0.75 + m * 0.25) * 0.85 + 45, 10)); }); return img;
    case 'brilhoDifuso': { const b = canais(img).map((c) => borrar1(c, w, h, R(5))); cada((i, j) => { for (let c = 0; c < 3; c++) { const a = d[i + c] / 255, s = b[c][j] / 255; d[i + c] = c255((1 - (1 - a) * (1 - s)) * 255 * 1.05 + 10); } }); return img; }
    case 'telaClara': { const p = R(6); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, linha = x % p === 0 || y % p === 0; for (let c = 0; c < 3; c++) d[i + c] = c255(d[i + c] * 0.55 + 255 * 0.45 + (linha ? 25 : 0)); } return img; }
    case 'mosaico': {
      const p = Math.max(3, R(10)), out = new Uint8ClampedArray(d.length).fill(255);
      for (let cy = 0; cy < h; cy += p) for (let cx = 0; cx < w; cx += p) {
        const mx = Math.min(w - 1, cx + (p >> 1)), my = Math.min(h - 1, cy + (p >> 1)), k0 = (my * w + mx) * 4;
        for (let y = cy; y < Math.min(h, cy + p); y++) for (let x = cx; x < Math.min(w, cx + p); x++) { const dd = Math.hypot(x - mx, y - my) / (p / 2), i = (y * w + x) * 4, t = dd < 0.95 ? 1 - dd * 0.35 : 0.55; for (let c = 0; c < 3; c++) out[i + c] = d[k0 + c] * t + 255 * (1 - t) * 0.4; out[i + 3] = d[i + 3]; }
      }
      d.set(out); return img;
    }
    case 'vidro': {
      const src = new Uint8ClampedArray(d), a = R(3), f = R(7);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const sx = Math.min(w - 1, Math.max(0, Math.round(x + a * Math.sin(y / f)))), sy = Math.min(h - 1, Math.max(0, Math.round(y + a * Math.sin(x / f)))), i = (y * w + x) * 4, j = (sy * w + sx) * 4; for (let c = 0; c < 3; c++) d[i + c] = c255(src[j + c] * 0.92 + 20); }
      return img;
    }
    case 'cimento': case 'textura': {
      const a = g(), z = new Float32Array(n); for (let j = 0; j < n; j++) z[j] = sorte() * 255;
      const t = borrar1(z, w, h, R(k === 'cimento' ? 1 : 2));
      cada((i, j) => { const x = j % w, y = (j / w) | 0, rel = x > 0 && y > 0 ? (t[j] - t[j - w - 1]) * (k === 'cimento' ? 1.6 : 2.4) : 0; for (let c = 0; c < 3; c++) d[i + c] = c255((k === 'cimento' ? a[j] * 0.7 + d[i + c] * 0.3 : d[i + c]) + rel); });
      return img;
    }
    case 'gravura': {
      const a = g(), p = R(4);
      cada((i, j) => { const x = j % w, y = (j / w) | 0, v = a[j]; let tinta = 0; if (v < 200 && (x + y) % p === 0) tinta = 1; if (v < 130 && (x - y + 9999 * p) % p === 0) tinta = 1; if (v < 60) tinta = 1; const o = tinta ? 35 : 248; d[i] = d[i + 1] = d[i + 2] = o; });
      return img;
    }
    case 'plastico': {
      const a = borrar1(g(), w, h, R(3)), e = new Float32Array(n);
      for (let j = w + 1; j < n; j++) e[j] = a[j] - a[j - w - 1];
      cada((i, j) => { const brilho = Math.max(0, e[j] * 9 - 20); for (let c = 0; c < 3; c++) d[i + c] = c255(d[i + c] * 0.8 + brilho); });
      return img;
    }
    default: return img;
  }
}
