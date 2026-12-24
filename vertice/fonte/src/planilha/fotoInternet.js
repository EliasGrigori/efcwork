/* Vértice Docs v0.6.246 (V244-S1) — Planilha: a foto da função IMAGEM. A célula vale o texto da descrição (é o que as contas leem) e o
   motor anota ao lado qual foto aquele texto representa; quem só repassa a célula (=B2, SE, PROCX) mostra a mesma foto, como no Excel.
   Só https, sem mandar de onde veio o pedido. Enquanto não abre, sem internet ou se o site não deixar: fica o texto. */
const porEspera = new Map(); /* url → { img, estado: 'abrindo' | 'ok' | 'nao', dados, quando } */
const DE_NOVO = 60000;

/* ---- no motor ---- */
/** A IMAGEM acabou de ser calculada: txt é o que a célula vale. */
export const anotarFoto = (m, txt, info) => { if (m) (m.anota || (m.anota = [])).push([txt, info]); return txt; };
/** A célula já calculada foi lida por outra: leva as fotos junto. */
export const lerFotos = (m, fm) => { if (m.pilha.size) for (const x of fm.fotos) (m.anota || (m.anota = [])).push(x); };
/** A célula tem estas fotos (texto → foto). */
export const porFotos = (m, fm, f) => { fm.fotos = f; (m.comFoto || (m.comFoto = new Set())).add(fm); };
/** Uma faixa já montada foi lida de novo sem passar por cada célula: leva as fotos dela. */
export function lerFotosDaFaixa(m, x) { if (m.pilha.size) for (const fm of m.comFoto) if (fm.abaId === x.abaId && fm.l <= x.l2 && fm.c <= x.c2 && (fm.fotos.size > 1 || (fm.l >= x.l1 && fm.c >= x.c1)) && m.formula(fm.abaId, fm.l, fm.c) === fm) lerFotos(m, fm); }
/** Fim da conta de uma célula: fica com as fotos dos textos que ela mostra (uma, ou uma por célula quando se espalha). */
export function guardarFotos(m, fm, r, ini) {
  const novas = m.anota.splice(ini), s = m.spillDe[fm.abaId].get(fm.k), textos = s ? new Set(s.m.d.flat()) : new Set([r]);
  const f = new Map(); for (const [t, i] of novas) if (textos.has(t)) f.set(t, i);
  if (!f.size) { delete fm.fotos; if (m.comFoto) m.comFoto.delete(fm); return; } porFotos(m, fm, f);
  if (m.pilha.size) for (const x of f) m.anota.push(x);
}
/** A foto que a célula mostra, ou null. */
export function fotoDaCelula(m, abaId, l, c) {
  if (!m.comFoto || !m.comFoto.size) return null; let fm = m.formula(abaId, l, c);
  if (!fm) { const a = m.areaDerramada(abaId, l, c); fm = a && m.formula(abaId, a.l1, a.c1); } if (!fm || !fm.fotos) return null;
  return fm.fotos.get(m.valor(abaId, l, c)) || null;
}

/* ---- abrir ---- */
function abrir(url) {
  const e = porEspera.get(url); if (e && (e.estado !== 'nao' || Date.now() - e.quando < DE_NOVO)) return e;
  const q = { estado: 'abrindo', img: null, dados: null, livre: false }; if (porEspera.size > 300) porEspera.clear(); porEspera.set(url, q); if (typeof Image === 'undefined') return q;
  /* primeiro pede com licença para copiar (serve na impressão e no PDF); se o site não der, abre só para ver */
  const tentar = (livre) => {
    const img = new Image(); img.referrerPolicy = 'no-referrer'; img.decoding = 'async'; if (livre) img.crossOrigin = 'anonymous';
    img.onload = () => { q.img = img; q.livre = livre; q.estado = 'ok'; dispatchEvent(new Event('vt-foto-pronta')); };
    img.onerror = () => { if (livre) tentar(false); else { q.estado = 'nao'; q.quando = Date.now(); } }; img.src = url;
  };
  tentar(true); return q;
}
/** Onde a foto fica: 0 cabe na célula, 1 enche, 2 tamanho da foto, 3 altura e largura pedidas (em pontos da tela). */
export function lugarDaFoto(f, W0, H0, x, y, w, h, z = 1) {
  const lw0 = W0 || 1, lh0 = H0 || 1; let lw, lh;
  if (f.modo === 1) { lw = w; lh = h; } else if (f.modo === 2) { lw = lw0 * z; lh = lh0 * z; }
  else if (f.modo === 3) { lh = f.alt ? f.alt * z : (f.larg * z * lh0) / lw0; lw = f.larg ? f.larg * z : (f.alt * z * lw0) / lh0; }
  else { const k = Math.min(w / lw0, h / lh0); lw = lw0 * k; lh = lh0 * k; }
  return { x: x + (w - lw) / 2, y: y + (h - lh) / 2, w: lw, h: lh };
}
/** Na grade: true se desenhou; false deixa a célula mostrar o texto. */
export function desenharFotoWeb(ctx, f, x, y, w, h, z = 1) {
  const q = abrir(f.url); if (q.estado !== 'ok') return false;
  const r = lugarDaFoto(f, q.img.naturalWidth, q.img.naturalHeight, x, y, w, h, z);
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(q.img, r.x, r.y, r.w, r.h); ctx.restore(); return true;
}
/** Impressão e PDF: a foto como imagem guardada { src, w, h, a, web }, se o site deixou copiar; senão null (sai o texto). */
export function fotoParaPapel(f, texto) {
  const q = abrir(f.url); if (q.estado !== 'ok' || !q.livre) return null;
  if (!q.dados) {
    const W = q.img.naturalWidth || 300, H = q.img.naturalHeight || 150, k = Math.min(1, 1000 / Math.max(W, H)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(W * k)); cv.height = Math.max(1, Math.round(H * k));
    try { cv.getContext('2d').drawImage(q.img, 0, 0, cv.width, cv.height); q.dados = { src: cv.toDataURL('image/png'), w: W, h: H }; } catch { q.livre = false; return null; }
  }
  return { ...q.dados, a: texto, web: f };
}
