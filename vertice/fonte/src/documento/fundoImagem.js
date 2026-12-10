/* Vértice Docs · Documento (v0.6.171, 0.8.1c): Formato da Imagem › Remover Plano de Fundo, como no Word.
   Só as contas (sem tela): acha o fundo pela cor das bordas da figura (o Word também parte de um retângulo em volta do que
   importa), espalhando a partir das beiradas pelo que tem cor de fundo; as marcas da pessoa corrigem: "Manter" protege e traz de
   volta o que tem a cor marcada, "Remover" tira o que tem a cor marcada. Depois a máscara vai para a figura inteira, com a borda
   suavizada. A janela fica em removerFundoDoc.jsx. */

const dist2 = (a, b) => { const r = a[0] - b[0], g = a[1] - b[1], bb = a[2] - b[2]; return 2 * r * r + 4 * g * g + 3 * bb * bb; };
/** k-médias simples (poucas cores representantes) */
function agrupar(cores, k, voltas = 6) {
  if (!cores.length) return [];
  const passo = Math.max(1, Math.floor(cores.length / k));
  let cs = Array.from({ length: Math.min(k, cores.length) }, (_, i) => cores[Math.min(cores.length - 1, i * passo)].slice());
  for (let v = 0; v < voltas; v++) {
    const soma = cs.map(() => [0, 0, 0, 0]);
    for (const c of cores) { let mi = 0, md = Infinity; for (let j = 0; j < cs.length; j++) { const d = dist2(c, cs[j]); if (d < md) { md = d; mi = j; } } const s = soma[mi]; s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; s[3]++; }
    cs = soma.map((s, j) => (s[3] ? [s[0] / s[3], s[1] / s[3], s[2] / s[3]] : cs[j]));
  }
  return cs;
}
const menor = (c, cs) => { let md = Infinity; for (const x of cs) { const d = dist2(c, x); if (d < md) md = d; } return md; };
const corEm = (d, i) => [d[i * 4], d[i * 4 + 1], d[i * 4 + 2]];

/** Pinta as marcas (traços em coordenadas de 0 a 1) numa grade w x h: 1 = manter, 2 = remover. */
export function gradeDasMarcas(marcas, w, h) {
  const g = new Uint8Array(w * h);
  const raio = Math.max(1, Math.round(Math.min(w, h) * 0.012));
  for (const m of marcas || []) {
    const v = m.tipo === 'manter' ? 1 : 2, pts = m.pontos || [];
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k], b = pts[Math.min(pts.length - 1, k + 1)];
      const passos = Math.max(1, Math.ceil(Math.hypot((b[0] - a[0]) * w, (b[1] - a[1]) * h)));
      for (let s = 0; s <= passos; s++) {
        const x = Math.round((a[0] + ((b[0] - a[0]) * s) / passos) * (w - 1)), y = Math.round((a[1] + ((b[1] - a[1]) * s) / passos) * (h - 1));
        for (let dy = -raio; dy <= raio; dy++) for (let dx = -raio; dx <= raio; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < w && yy < h && dx * dx + dy * dy <= raio * raio) g[yy * w + xx] = v;
        }
      }
    }
  }
  return g;
}

/** A máscara do fundo (1 = sai) para os pixels px = { data, width, height } e as marcas da pessoa. */
export function mascaraFundo(px, marcas = []) {
  const { data: d, width: w, height: h } = px, n = w * h;
  const marca = gradeDasMarcas(marcas, w, h);
  const borda = Math.max(2, Math.round(Math.min(w, h) * 0.04));
  const naBorda = (x, y) => x < borda || y < borda || x >= w - borda || y >= h - borda;
  /* cores do fundo (beiradas) e da figura (miolo); tira da figura as cores que também são do fundo */
  const fundo = [], miolo = [], passo = Math.max(1, Math.floor(Math.sqrt(n / 6000)));
  for (let y = 0; y < h; y += passo) for (let x = 0; x < w; x += passo) {
    const i = y * w + x; if (d[i * 4 + 3] < 20) continue;
    if (naBorda(x, y)) fundo.push(corEm(d, i)); else if (x > w * 0.2 && x < w * 0.8 && y > h * 0.2 && y < h * 0.8) miolo.push(corEm(d, i));
  }
  const cf = agrupar(fundo, 6);
  let cm = agrupar(miolo, 8).filter((c) => menor(c, cf) > 2400);
  if (!cm.length) cm = [[-999, -999, -999]];
  const LIMITE = 5200; /* parecido com o fundo mesmo sem estar mais perto dele que da figura */
  const pareceFundo = new Uint8Array(n);
  for (let i = 0; i < n; i++) {
    if (d[i * 4 + 3] < 20) { pareceFundo[i] = 1; continue; }
    const c = corEm(d, i), df = menor(c, cf);
    pareceFundo[i] = df <= menor(c, cm) || df < LIMITE ? 1 : 0;
  }
  /* espalha das beiradas pelo que parece fundo (sem passar pelas marcas de manter) */
  const sai = new Uint8Array(n), fila = new Int32Array(n);
  let ini = 0, fim = 0;
  const pode = (i) => !sai[i] && marca[i] !== 1;
  for (let x = 0; x < w; x++) for (const y of [0, h - 1]) { const i = y * w + x; if (pareceFundo[i] && pode(i)) { sai[i] = 1; fila[fim++] = i; } }
  for (let y = 0; y < h; y++) for (const x of [0, w - 1]) { const i = y * w + x; if (pareceFundo[i] && pode(i)) { sai[i] = 1; fila[fim++] = i; } }
  const espalhar = (aceita) => {
    while (ini < fim) {
      const i = fila[ini++], x = i % w, y = (i - x) / w;
      const viz = [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1];
      for (const j of viz) if (j >= 0 && pode(j) && aceita(j)) { sai[j] = 1; fila[fim++] = j; }
    }
  };
  espalhar((j) => pareceFundo[j]);
  /* marcas de remover: saem, e levam junto o que tem a cor delas */
  const corRem = [], corMan = [];
  for (let i = 0; i < n; i++) { if (marca[i] === 2) corRem.push(corEm(d, i)); else if (marca[i] === 1) corMan.push(corEm(d, i)); }
  if (corRem.length) {
    const cr = agrupar(corRem, 3);
    ini = 0; fim = 0;
    for (let i = 0; i < n; i++) if (marca[i] === 2 && !sai[i]) { sai[i] = 1; fila[fim++] = i; }
    espalhar((j) => menor(corEm(d, j), cr) < 4000);
  }
  /* marcas de manter: voltam, e trazem junto o que tem a cor delas e está encostado */
  if (corMan.length) {
    const cmm = agrupar(corMan, 3), volta = new Uint8Array(n);
    ini = 0; fim = 0;
    for (let i = 0; i < n; i++) if (marca[i] === 1) { sai[i] = 0; volta[i] = 1; fila[fim++] = i; }
    while (ini < fim) {
      const i = fila[ini++], x = i % w, y = (i - x) / w;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) {
        if (j >= 0 && !volta[j] && sai[j] && marca[j] !== 2 && menor(corEm(d, j), cmm) < 4000) { volta[j] = 1; sai[j] = 0; fila[fim++] = j; }
      }
    }
  }
  /* pedacinhos soltos da figura (sujeira) também saem; o que tem marca de manter fica */
  const visto = new Uint8Array(n), pedacos = [];
  for (let s = 0; s < n; s++) {
    if (sai[s] || visto[s]) continue;
    const lista = [s]; visto[s] = 1; let k = 0, marcado = false;
    while (k < lista.length) {
      const i = lista[k++], x = i % w, y = (i - x) / w; if (marca[i] === 1) marcado = true;
      for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && !sai[j] && !visto[j]) { visto[j] = 1; lista.push(j); }
    }
    pedacos.push({ lista, marcado });
  }
  const maior = pedacos.reduce((a, p) => Math.max(a, p.lista.length), 0);
  for (const p of pedacos) if (!p.marcado && p.lista.length < Math.max(4, maior * 0.02)) for (const i of p.lista) sai[i] = 1;
  return sai;
}

/** Quanto da figura sai (0 a 1). */
export const parteQueSai = (m) => { let s = 0; for (let i = 0; i < m.length; i++) s += m[i]; return m.length ? s / m.length : 0; };

/** Põe a máscara (w x h) nos pixels da figura inteira (alvo = { data, width, height }), com a borda suave. */
export function aplicarMascara(alvo, mascara, w, h) {
  const { data: d, width: W, height: H } = alvo;
  for (let y = 0; y < H; y++) {
    const fy = Math.max(0, Math.min(h - 1, ((y + 0.5) * h) / H - 0.5)), y0 = Math.floor(fy), y1 = Math.min(h - 1, y0 + 1), ty = fy - y0;
    for (let x = 0; x < W; x++) {
      const fx = Math.max(0, Math.min(w - 1, ((x + 0.5) * w) / W - 0.5)), x0 = Math.floor(fx), x1 = Math.min(w - 1, x0 + 1), tx = fx - x0;
      const m = (mascara[y0 * w + x0] * (1 - tx) + mascara[y0 * w + x1] * tx) * (1 - ty) + (mascara[y1 * w + x0] * (1 - tx) + mascara[y1 * w + x1] * tx) * ty;
      const a = Math.max(0, Math.min(1, 1 - (m - 0.15) / 0.7)); /* borda suave */
      const k = (y * W + x) * 4 + 3; d[k] = Math.round(d[k] * a);
    }
  }
  return alvo;
}
