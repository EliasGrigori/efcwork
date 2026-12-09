/* Vértice Docs · Documento (v0.6.167, 0.8.0c): os 20 layouts de SmartArt (os do Word, com o mesmo uniqueId para o Word reconhecer)
   e a conta de onde fica cada forma. nos = [{ texto, filhos: [...] }] (o 1.º nível e os de baixo). Devolve formas em pt:
   { id, prst, x, y, w, h, rot, fundo, linha, lw, alfa, texto: [{ t, nivel }], pt, corTexto, algn, ancora, cam? } (cam = linha
   de ligação, em pontos relativos à caixa). As cores vêm do esquema escolhido (Alterar Cores) sobre as cores do tema. Sem DOM. */

const U = (n) => 'urn:microsoft.com/office/officeart/2005/8/layout/' + n;
export const LAYOUTS = [
  { id: 'default', cat: 'list', grupo: 'Lista', nome: 'Lista de Blocos Básica', desc: 'Mostra blocos de informação sem ordem. Bom para itens do mesmo peso.' },
  { id: 'vList2', cat: 'list', grupo: 'Lista', nome: 'Lista de Marcadores Vertical', desc: 'Títulos em barras com os detalhes em tópicos embaixo de cada um.' },
  { id: 'hList1', cat: 'list', grupo: 'Lista', nome: 'Lista de Marcadores Horizontal', desc: 'Colunas com um título em cima e os detalhes em tópicos embaixo.' },
  { id: 'process1', cat: 'process', grupo: 'Processo', nome: 'Processo Básico', desc: 'Etapas em sequência, da esquerda para a direita, com setas.' },
  { id: 'chevron1', cat: 'process', grupo: 'Processo', nome: 'Processo em Divisa Básico', desc: 'Etapas encaixadas em divisas: mostra progresso e sequência.' },
  { id: 'process2', cat: 'process', grupo: 'Processo', nome: 'Processo Vertical', desc: 'Etapas de cima para baixo, com setas entre elas.' },
  { id: 'hProcess9', cat: 'process', grupo: 'Processo', nome: 'Processo em Blocos Contínuo', desc: 'Etapas sobre uma seta larga: mostra o avanço até o fim.' },
  { id: 'cycle2', cat: 'cycle', grupo: 'Ciclo', nome: 'Ciclo Básico', desc: 'Etapas que se repetem em círculo (como o PDCA), com setas.' },
  { id: 'cycle1', cat: 'cycle', grupo: 'Ciclo', nome: 'Ciclo de Texto', desc: 'Ciclo só com o texto e as setas, mais leve.' },
  { id: 'radial1', cat: 'cycle', grupo: 'Ciclo', nome: 'Radial Básico', desc: 'Uma ideia no centro e as partes em volta, ligadas a ela.' },
  { id: 'orgChart1', cat: 'hierarchy', grupo: 'Hierarquia', nome: 'Organograma', desc: 'Quem responde a quem: o chefe em cima e a equipe embaixo.' },
  { id: 'hierarchy1', cat: 'hierarchy', grupo: 'Hierarquia', nome: 'Hierarquia', desc: 'Níveis de cima para baixo, com linhas ligando cada um ao de cima.' },
  { id: 'hierarchy2', cat: 'hierarchy', grupo: 'Hierarquia', nome: 'Hierarquia Horizontal', desc: 'Níveis da esquerda para a direita.' },
  { id: 'venn1', cat: 'relationship', grupo: 'Relação', nome: 'Venn Básico', desc: 'Círculos que se cruzam: o que as partes têm em comum.' },
  { id: 'target1', cat: 'relationship', grupo: 'Relação', nome: 'Alvo Básico', desc: 'Círculos um dentro do outro: do geral para o principal.' },
  { id: 'funnel1', cat: 'relationship', grupo: 'Relação', nome: 'Funil', desc: 'Partes que se juntam até um resultado.' },
  { id: 'matrix3', cat: 'matrix', grupo: 'Matriz', nome: 'Matriz Básica', desc: 'Quatro quadrantes (os quatro primeiros itens).' },
  { id: 'matrix1', cat: 'matrix', grupo: 'Matriz', nome: 'Matriz com Título', desc: 'Um título no centro e quatro quadrantes em volta.' },
  { id: 'pyramid1', cat: 'pyramid', grupo: 'Pirâmide', nome: 'Pirâmide Básica', desc: 'Faixas de uma pirâmide: da base (a maior) ao topo.' },
  { id: 'pyramid2', cat: 'pyramid', grupo: 'Pirâmide', nome: 'Lista em Pirâmide', desc: 'Itens em caixas ao lado de uma pirâmide.' },
].map((l) => ({ ...l, uniqueId: U(l.id) }));
export const layoutPorUnique = (u) => LAYOUTS.find((l) => l.uniqueId === u) || null;
/** os nós de exemplo de cada layout (como os do Word: "[Texto]") */
export function nosIniciais(id) {
  const T = (n, filhos = []) => Array.from({ length: n }, () => ({ texto: '', filhos: filhos.map((f) => ({ texto: '', filhos: f })) }));
  if (id === 'vList2' || id === 'hList1') return T(3, [[], []]);
  if (id === 'radial1' || id === 'matrix1') return [{ texto: '', filhos: T(4) }];
  if (id === 'orgChart1') return [{ texto: '', filhos: [{ texto: '', filhos: [] }, { texto: '', filhos: [] }, { texto: '', filhos: [] }] }];
  if (id === 'hierarchy1' || id === 'hierarchy2') return [{ texto: '', filhos: [{ texto: '', filhos: T(2) }, { texto: '', filhos: T(1) }] }];
  if (id === 'matrix3' || id === 'cycle2' || id === 'cycle1') return T(id === 'matrix3' ? 4 : 5);
  if (id === 'venn1' || id === 'target1' || id === 'funnel1' || id === 'pyramid1' || id === 'pyramid2' || id === 'process2') return T(3);
  return T(id === 'default' ? 5 : 3);
}

/* ---------- cores (Alterar Cores) ---------- */
const C = (n) => 'urn:microsoft.com/office/officeart/2005/8/colors/' + n;
export const CORES = [
  { id: 'accent1_2', nome: 'Preenchimento Colorido - Ênfase 1', grupo: 'Principal' },
  { id: 'accent1_1', nome: 'Contorno Colorido - Ênfase 1', grupo: 'Principal' },
  { id: 'colorful1', nome: 'Cores de Ênfase Coloridas', grupo: 'Colorido' },
  { id: 'colorful2', nome: 'Intervalo Colorido - Ênfases 2 a 3', grupo: 'Colorido' },
  { id: 'accent2_2', nome: 'Preenchimento Colorido - Ênfase 2', grupo: 'Ênfase' },
  { id: 'accent3_2', nome: 'Preenchimento Colorido - Ênfase 3', grupo: 'Ênfase' },
  { id: 'accent4_2', nome: 'Preenchimento Colorido - Ênfase 4', grupo: 'Ênfase' },
  { id: 'accent5_2', nome: 'Preenchimento Colorido - Ênfase 5', grupo: 'Ênfase' },
  { id: 'accent6_2', nome: 'Preenchimento Colorido - Ênfase 6', grupo: 'Ênfase' },
].map((c) => ({ ...c, uniqueId: C(c.id) }));
export const coresPorUnique = (u) => CORES.find((c) => c.uniqueId === u) || null;
export const TEMA_OFFICE = { accent1: '4472C4', accent2: 'ED7D31', accent3: 'A5A5A5', accent4: 'FFC000', accent5: '5B9BD5', accent6: '70AD47', dk1: '000000', lt1: 'FFFFFF' };
/** clareia (t > 0, rumo ao branco) ou escurece (t < 0) uma cor hex */
export function tom(hex, t) {
  const n = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return n.map((x) => Math.round(t >= 0 ? x + (255 - x) * t : x * (1 + t)).toString(16).padStart(2, '0')).join('').toUpperCase();
}
/** a paleta do esquema: cor(i, n) do i-ésimo nó entre n; claro (dos detalhes e das setas), texto */
export function paleta(esquemaId, tema = TEMA_OFFICE) {
  const t = { ...TEMA_OFFICE, ...tema }, base = (/^accent(\d)/.exec(esquemaId) || [])[1];
  if (esquemaId === 'colorful1') return { cor: (i) => t['accent' + (2 + (i % 5))], linha: 'FFFFFF', texto: 'FFFFFF', claro: (i) => tom(t['accent' + (2 + (i % 5))], 0.6), contorno: false };
  if (esquemaId === 'colorful2') return { cor: (i, n) => (n > 1 && i >= n / 2 ? t.accent3 : t.accent2), linha: 'FFFFFF', texto: 'FFFFFF', claro: () => tom(t.accent2, 0.6), contorno: false };
  const a = t['accent' + (base || 1)];
  if (esquemaId === 'accent1_1') return { cor: () => 'FFFFFF', linha: a, texto: '262626', claro: () => tom(a, 0.8), contorno: true };
  return { cor: () => a, linha: 'FFFFFF', texto: 'FFFFFF', claro: () => tom(a, 0.6), contorno: false };
}

/* ---------- o tamanho da letra que cabe (o Word usa o mesmo para as formas do mesmo tipo) ---------- */
function letraQueCabe(textos, w, h, max = 28, min = 7) {
  let pt = max;
  for (const linhas of textos) {
    if (!linhas.length) continue;
    const palavra = Math.max(...linhas.map((l) => Math.max(0, ...(l.t || '').split(/\s+/).map((x) => x.length)))); /* a palavra mais comprida tem de caber inteira */
    while (pt > min && palavra * pt * 0.56 > w - 6) pt -= 1;
    for (; pt > min; pt -= 1) {
      const porLinha = Math.max(1, Math.floor((w - 8) / (pt * 0.52)));
      const n = linhas.reduce((s, l) => s + Math.max(1, Math.ceil((l.t.length || 6) / porLinha)), 0);
      if (n * pt * 1.2 <= h - 6) break;
    }
  }
  return pt;
}
const textoDe = (no, comFilhos = true) => [{ t: no.texto || '', nivel: 0 }, ...(comFilhos ? no.filhos.map((f) => ({ t: f.texto || '', nivel: 1 })) : [])];

/* ---------- o layout ---------- */
/** as formas do layout (pt), dentro de W × H */
export function formasDoLayout(id, nos, W, H, esquemaId = 'accent1_2', tema) {
  const P = paleta(esquemaId, tema), out = [];
  let seq = 0;
  const forma = (o) => { const f = { id: o.id || 'f' + ++seq, rot: 0, lw: 1, alfa: 1, algn: 'ctr', ancora: 'ctr', corTexto: P.texto, linha: P.linha, ...o }; out.push(f); return f; };
  const no = (n, i, total, x, y, w, h, prst = 'roundRect', extra = {}) => { const { filhosJuntos, ...resto } = extra; return forma({ id: n.id, prst, x, y, w, h, fundo: P.cor(i, total), texto: textoDe(n, filhosJuntos !== false), linha: P.contorno ? P.linha : 'FFFFFF', lw: P.contorno ? 1.5 : 1, ...resto }); };
  const seta = (prst, x, y, w, h, i, rot = 0) => forma({ id: 'seta' + i, prst, x, y, w, h, rot, fundo: P.claro(i), linha: null, texto: null, tipo: 'trans' });
  const n = Math.max(1, nos.length);
  /* a mesma letra para as formas do mesmo tipo: a que cabe na menor parte de dentro (a do círculo e a do triângulo são menores) */
  const DENTRO = { ellipse: 0.7, triangle: 0.5, trapezoid: 0.78, chevron: 0.68 };
  const ajustarLetra = (lista, max) => { const pt = Math.min(...lista.map((f) => { const k = DENTRO[f.prst] || 0.9; return letraQueCabe([f.texto || []], f.w * k, f.h * k, max); })); lista.forEach((f) => { f.pt = pt; }); };
  switch (id) {
    case 'default': {
      let melhor = null;
      for (let c = 1; c <= n; c++) { const r = Math.ceil(n / c), w = Math.min(W / (c + 0.1 * (c - 1)), H / (0.6 * r + 0.1 * (r - 1))); if (!melhor || w > melhor.w) melhor = { c, r, w }; }
      const { c, r, w } = melhor, h = w * 0.6, gap = w * 0.1, totH = r * h + (r - 1) * gap, y0 = (H - totH) / 2;
      const lista = nos.map((x, i) => { const lin = Math.floor(i / c), col = i % c, naLinha = Math.min(c, n - lin * c), x0 = (W - (naLinha * w + (naLinha - 1) * gap)) / 2; return no(x, i, n, x0 + col * (w + gap), y0 + lin * (h + gap), w, h, 'rect'); });
      ajustarLetra(lista, 32);
      break;
    }
    case 'vList2': case 'hList1': {
      const vert = id === 'vList2', lista = [], filhos = [];
      nos.forEach((x, i) => {
        const tem = x.filhos.length > 0;
        if (vert) {
          const slot = H / n, th = tem ? slot * 0.42 : slot * 0.8, y = i * slot + (tem ? 0 : slot * 0.1);
          lista.push(no(x, i, n, 0, y, W, th, 'roundRect', { filhosJuntos: false, algn: 'l' }));
          if (tem) filhos.push(forma({ id: 'det' + i, prst: 'rect', x: W * 0.03, y: y + th, w: W * 0.97, h: slot - th - slot * 0.06, fundo: null, linha: null, corTexto: '262626', texto: x.filhos.map((f) => ({ t: f.texto || '', nivel: 1 })), algn: 'l', ancora: 't', tipo: 'filhos', dono: x.id }));
        } else {
          const gap = W * 0.03, cw = (W - gap * (n - 1)) / n, x0 = i * (cw + gap);
          lista.push(no(x, i, n, x0, 0, cw, H * 0.24, 'rect', { filhosJuntos: false }));
          filhos.push(forma({ id: 'det' + i, prst: 'rect', x: x0, y: H * 0.24, w: cw, h: H * 0.76, fundo: P.claro(i), alfa: 0.9, linha: P.contorno ? P.linha : null, corTexto: '262626', texto: x.filhos.map((f) => ({ t: f.texto || '', nivel: 1 })), algn: 'l', ancora: 't', tipo: 'filhos', dono: x.id }));
        }
      });
      ajustarLetra(lista, 26); if (filhos.length) ajustarLetra(filhos, 20);
      break;
    }
    case 'process1': case 'chevron1': case 'hProcess9': {
      if (id === 'hProcess9') forma({ id: 'fundo', prst: 'rightArrow', x: 0, y: H * 0.05, w: W, h: H * 0.9, fundo: P.claro(0), linha: null, texto: null, tipo: 'trans' });
      const k = id === 'process1' ? 0.42 : id === 'chevron1' ? -0.1 : 0.16, w = (id === 'hProcess9' ? W * 0.92 : W) / (n + k * (n - 1)), h = Math.min(H * (id === 'hProcess9' ? 0.4 : 0.9), w * (id === 'chevron1' ? 0.4 : 0.6));
      const x0 = id === 'hProcess9' ? W * 0.04 : 0, y = (H - h) / 2;
      const lista = nos.map((x, i) => no(x, i, n, x0 + i * w * (1 + k), y, w, h, id === 'chevron1' ? 'chevron' : 'roundRect'));
      if (id === 'process1') for (let i = 0; i < n - 1; i++) seta('rightArrow', x0 + (i + 1) * w + i * w * k + w * k * 0.2, y + h / 2 - w * 0.12, w * k * 0.6, w * 0.24, i);
      ajustarLetra(lista, 28);
      break;
    }
    case 'process2': {
      const h = H / (n + 0.55 * (n - 1)), w = Math.min(W, h * 3.2), x = (W - w) / 2;
      const lista = nos.map((x2, i) => no(x2, i, n, x, i * h * 1.55, w, h, 'roundRect'));
      for (let i = 0; i < n - 1; i++) seta('downArrow', W / 2 - h * 0.2, (i + 1) * h + i * h * 0.55 + h * 0.08, h * 0.4, h * 0.4, i);
      ajustarLetra(lista, 26);
      break;
    }
    case 'cycle2': case 'cycle1': {
      const M = Math.min(W, H), d = n <= 3 ? M * 0.36 : n <= 5 ? M * 0.3 : M * 0.24, R = M / 2 - d / 2, cx = W / 2, cy = H / 2;
      const lista = nos.map((x, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / n; return no(x, i, n, cx + R * Math.cos(a) - d / 2, cy + R * Math.sin(a) - d / 2, d, d, 'ellipse', id === 'cycle1' ? { fundo: null, linha: null, corTexto: '262626' } : {}); });
      if (n > 1) for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (2 * Math.PI * (i + 0.5)) / n, sw = d * 0.34, sh = d * 0.24; seta('rightArrow', cx + R * Math.cos(a) - sw / 2, cy + R * Math.sin(a) - sh / 2, sw, sh, i, (a * 180) / Math.PI + 90); }
      ajustarLetra(lista, 24);
      break;
    }
    case 'radial1': {
      const c = nos[0] || { texto: '', filhos: [] }, m = Math.max(1, c.filhos.length), M = Math.min(W, H), dc = M * 0.34, d = M * 0.26, R = M / 2 - d / 2, cx = W / 2, cy = H / 2;
      const filhos = c.filhos.map((f, i) => { const a = -Math.PI / 2 + (2 * Math.PI * i) / m, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a); return { f, i, x, y }; });
      filhos.forEach(({ x, y, i }) => forma({ id: 'lig' + i, prst: 'line', x: Math.min(cx, x), y: Math.min(cy, y), w: Math.abs(x - cx) || 0.1, h: Math.abs(y - cy) || 0.1, cam: [[cx - Math.min(cx, x), cy - Math.min(cy, y)], [x - Math.min(cx, x), y - Math.min(cy, y)]], fundo: null, linha: P.contorno ? P.linha : P.cor(0, 1), lw: 1.5, texto: null, tipo: 'trans' }));
      const centro = no(c, 0, 1, cx - dc / 2, cy - dc / 2, dc, dc, 'ellipse', { filhosJuntos: false });
      const lista = filhos.map(({ f, i, x, y }) => no(f, i + 1, m + 1, x - d / 2, y - d / 2, d, d, 'ellipse', { filhosJuntos: false }));
      ajustarLetra([centro], 26); if (lista.length) ajustarLetra(lista, 20);
      break;
    }
    case 'orgChart1': case 'hierarchy1': case 'hierarchy2': arvore(id, nos, W, H, forma, no, P, ajustarLetra); break;
    case 'venn1': {
      const M = Math.min(W, H), d = n === 1 ? M * 0.9 : n === 2 ? Math.min(W / 1.6, H * 0.95) : M * 0.6, R = n === 1 ? 0 : n === 2 ? d * 0.3 : d * 0.38, cx = W / 2, cy = H / 2;
      const lista = nos.map((x, i) => { const a = n === 2 ? Math.PI * i : -Math.PI / 2 + (2 * Math.PI * i) / n; return no(x, i, n, cx + R * Math.cos(a) - d / 2, cy + R * Math.sin(a) - d / 2, d, d, 'ellipse', { alfa: 0.5, corTexto: '262626', linha: null }); });
      ajustarLetra(lista.map((f) => ({ ...f, w: f.w * 0.55, h: f.h * 0.4 })), 22); const pt = letraQueCabe(lista.map((f) => f.texto), lista[0].w * 0.55, lista[0].h * 0.4, 22); lista.forEach((f) => { f.pt = pt; });
      break;
    }
    case 'target1': {
      const M = H, x0 = (W - M) / 2;
      const lista = nos.map((x, i) => { const s = M * (1 - i / (n + 0.6)); return no(x, i, n, x0 + (M - s) / 2, (M - s) / 2 + i * M * 0.02, s, s, 'ellipse', { ancora: 't', insT: M * 0.03 }); });
      lista.forEach((f, i) => { f.textoH = (lista[i + 1] ? lista[i + 1].y - f.y : f.h * 0.6); });
      ajustarLetra(lista.map((f) => ({ ...f, w: f.w * 0.5, h: Math.max(14, f.textoH) })), 20); const pt = letraQueCabe(lista.map((f) => f.texto), lista[lista.length - 1].w * 0.6, Math.max(14, M / (n + 1)), 20); lista.forEach((f) => { f.pt = pt; });
      break;
    }
    case 'funnel1': {
      const corpo = nos.slice(0, Math.max(1, n - 1)), fim = n > 1 ? nos[n - 1] : null, hh = H * (fim ? 0.72 : 1) / corpo.length;
      const lista = corpo.map((x, i) => { const w1 = W * 0.86 * (1 - i / (corpo.length + 1)), w2 = W * 0.86 * (1 - (i + 1) / (corpo.length + 1)); return no(x, i, n, (W - w1) / 2, i * hh, w1, hh * 0.94, 'trapezoid', { flipV: true, adj: ajTrap((w1 - w2) / 2, w1, hh * 0.94) }); });
      if (fim) { seta('downArrow', W / 2 - H * 0.05, H * 0.72, H * 0.1, H * 0.09, 0); lista.push(no(fim, n - 1, n, W / 2 - W * 0.2, H * 0.82, W * 0.4, H * 0.18, 'roundRect')); }
      ajustarLetra(lista, 22);
      break;
    }
    case 'matrix3': case 'matrix1': {
      const titulo = id === 'matrix1' ? nos[0] || { texto: '', filhos: [] } : null, q = (titulo ? titulo.filhos : nos).slice(0, 4);
      const M = Math.min(W, H), s = M / 2 - M * 0.015, x0 = (W - M) / 2;
      const lista = q.map((x, i) => no(x, i, 4, x0 + (i % 2) * (s + M * 0.03), Math.floor(i / 2) * (s + M * 0.03), s, s, 'roundRect', { ancora: titulo ? (i < 2 ? 't' : 'b') : 'ctr', algn: titulo ? (i % 2 ? 'r' : 'l') : 'ctr', filhosJuntos: !titulo }));
      ajustarLetra(lista, 24);
      if (titulo) { const t = no(titulo, 0, 1, W / 2 - M * 0.22, H / 2 - M * 0.12, M * 0.44, M * 0.24, 'roundRect', { fundo: 'FFFFFF', corTexto: '262626', linha: P.cor(0, 1), lw: 1.5, filhosJuntos: false }); ajustarLetra([t], 22); }
      break;
    }
    case 'pyramid1': {
      const lista = nos.map((x, i) => { const y = (i * H) / n, h = H / n, w1 = (W * i) / n, w2 = (W * (i + 1)) / n; return no(x, i, n, (W - w2) / 2, y, w2, h, i === 0 ? 'triangle' : 'trapezoid', i === 0 ? {} : { adj: ajTrap((w2 - w1) / 2, w2, h) }); });
      ajustarLetra(lista.map((f, i) => ({ ...f, w: Math.max(30, (f.w * (i + 0.5)) / (i + 1)) })), 24); const pt = letraQueCabe(lista.map((f) => f.texto), W / n * 0.9, H / n, 24); lista.forEach((f) => { f.pt = pt; });
      break;
    }
    case 'pyramid2': {
      const tw = Math.min(W * 0.62, H * 1.15);
      forma({ id: 'piramide', prst: 'triangle', x: 0, y: 0, w: tw, h: H, fundo: P.claro(0), linha: null, texto: null, tipo: 'trans' });
      const bh = (H * 0.9) / (n + 0.2 * (n - 1)), bw = W - tw * 0.5;
      const lista = nos.map((x, i) => no(x, i, n, tw * 0.5, H * 0.05 + i * bh * 1.2, bw, bh, 'roundRect', { fundo: 'FFFFFF', corTexto: '262626', linha: P.cor(i, n), lw: 1.5, alfa: 0.92 }));
      ajustarLetra(lista, 22);
      break;
    }
    default: return formasDoLayout('default', nos, W, H, esquemaId, tema);
  }
  return caber(out, W, H);
}
/* tudo dentro da área (o que passou encolhe e centraliza, como o Word faz) */
function caber(fs, W, H) {
  if (!fs.length) return fs;
  const x0 = Math.min(...fs.map((f) => f.x)), y0 = Math.min(...fs.map((f) => f.y)), x1 = Math.max(...fs.map((f) => f.x + f.w)), y1 = Math.max(...fs.map((f) => f.y + f.h));
  if (x0 >= -0.5 && y0 >= -0.5 && x1 <= W + 0.5 && y1 <= H + 0.5) return fs;
  const k = Math.min(1, W / (x1 - x0), H / (y1 - y0)), dx = (W - (x1 - x0) * k) / 2, dy = (H - (y1 - y0) * k) / 2;
  return fs.map((f) => ({ ...f, x: (f.x - x0) * k + dx, y: (f.y - y0) * k + dy, w: f.w * k, h: f.h * k, pt: f.pt ? Math.max(7, Math.round(f.pt * k)) : f.pt, cam: f.cam && f.cam.map(([a, b]) => [a * k, b * k]) }));
}

/* as hierarquias: cada folha ocupa uma vaga; o pai fica no meio dos filhos. Organograma com linhas em cotovelo; Hierarquia com linhas retas */
function arvore(id, nos, W, H, forma, no, P, ajustarLetra) {
  const horiz = id === 'hierarchy2';
  let folhas = 0, prof = 0;
  const marcar = (x, d) => { prof = Math.max(prof, d + 1); if (!x.filhos.length) { x._v = folhas++; return x._v; } const vs = x.filhos.map((f) => marcar(f, d + 1)); x._v = (vs[0] + vs[vs.length - 1]) / 2; return x._v; };
  nos.forEach((x) => marcar(x, 0));
  folhas = Math.max(1, folhas);
  const largo = horiz ? H : W, fundo = horiz ? W : H;
  const passo = largo / folhas, bw = passo * 0.82, nivel = fundo / prof, bh = nivel * (horiz ? 0.78 : 0.6);
  const caixas = [], ligas = [];
  let k = 0;
  const pos = (x, d) => (horiz ? { x: d * nivel, y: x._v * passo + (passo - bw) / 2, w: bh * 1, h: bw } : { x: x._v * passo + (passo - bw) / 2, y: d * nivel, w: bw, h: bh });
  const andar = (x, d, i) => {
    const p = pos(x, d), box = no(x, k, 0, p.x, p.y, horiz ? Math.min(bh, nivel * 0.78) : p.w, horiz ? p.h : p.h, id === 'orgChart1' ? 'rect' : 'roundRect', { filhosJuntos: false });
    box.fundo = P.cor(k++, 4);
    caixas.push(box);
    for (const [j, f] of x.filhos.entries()) {
      const q = pos(f, d + 1);
      const a = horiz ? [box.x + box.w, box.y + box.h / 2] : [box.x + box.w / 2, box.y + box.h], b = horiz ? [q.x, q.y + q.h / 2] : [q.x + q.w / 2, q.y];
      const pts = id === 'orgChart1' && !horiz ? [a, [a[0], (a[1] + b[1]) / 2], [b[0], (a[1] + b[1]) / 2], b] : [a, b];
      const x0 = Math.min(...pts.map((t) => t[0])), y0 = Math.min(...pts.map((t) => t[1]));
      ligas.push(forma({ id: 'lig' + ligas.length, prst: 'line', x: x0, y: y0, w: Math.max(0.1, Math.max(...pts.map((t) => t[0])) - x0), h: Math.max(0.1, Math.max(...pts.map((t) => t[1])) - y0), cam: pts.map((t) => [t[0] - x0, t[1] - y0]), fundo: null, linha: P.contorno ? P.linha : tomLinha(P), lw: 1.25, texto: null, tipo: 'trans' }));
      andar(f, d + 1, j);
    }
  };
  nos.forEach((x, i) => andar(x, 0, i));
  ajustarLetra(caixas, 22);
}
const tomLinha = (P) => tom(P.cor(0, 1), -0.25);
/* o ajuste do trapézio do Word: o recuo de cada lado em relação ao menor lado da forma (×100000) */
const ajTrap = (recuo, w, h) => Math.max(0, Math.min(Math.round((50000 * w) / Math.min(w, h)), Math.round((recuo / Math.min(w, h)) * 100000)));
