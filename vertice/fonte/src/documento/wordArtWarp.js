/* Vértice Docs · Documento (v0.6.167, 0.8.0c): o texto do WordArt com Efeitos de Texto › Transformar (Arco, Círculo, Onda, Divisa,
   Inclinação, Inflar, Desinflar), como o Word desenha: cada letra no caminho, virada na direção dele, e o texto esticado para
   ocupar a caixa. Usa a cor, o contorno, a sombra e o brilho do 1.º trecho. Desenha em SVG (tela, medida e impressão). */
const W14 = (xml, re) => (re.exec(xml || '') || [])[1];
const TEMA = { accent1: '4472C4', accent2: 'ED7D31', accent3: 'A5A5A5', accent4: 'FFC000', accent5: '5B9BD5', accent6: '70AD47', tx1: '000000', bg1: 'FFFFFF' };
const corDe = (x) => { const m = /<w14:(srgbClr|schemeClr) w14:val="(\w+)"/.exec(x || ''); return m ? '#' + (m[1] === 'srgbClr' ? m[2] : TEMA[m[2]] || '000000') : null; };
/** o jeito do texto (do 1.º w:rPr do texto da caixa) */
export function jeitoDoTexto(txbx) {
  const rPr = (/<w:rPr>([\s\S]*?)<\/w:rPr>/.exec(txbx || '') || ['', ''])[1];
  const fill = (/<w14:textFill\b[\s\S]*?<\/w14:textFill>/.exec(rPr) || [''])[0], ln = (/<w14:textOutline\b[\s\S]*?<\/w14:textOutline>/.exec(rPr) || [''])[0], gl = (/<w14:glow\b[\s\S]*?<\/w14:glow>/.exec(rPr) || [''])[0];
  const sz = Number(W14(rPr, /<w:sz w:val="(\d+)"/) || 72) / 2;
  return {
    pt: sz, negrito: /<w:b\/>|<w:b w:val="(1|true|on)"/.test(rPr), italico: /<w:i\/>|<w:i w:val="(1|true|on)"/.test(rPr),
    fonte: W14(rPr, /<w:rFonts\b[^>]*w:ascii="([^"]+)"/) || 'Calibri',
    fundo: /<w14:noFill\/>/.test(fill) ? 'none' : corDe(fill) || ('#' + (W14(rPr, /<w:color w:val="([0-9A-Fa-f]{6})"/) || '000000')),
    linha: ln && !/<w14:noFill\/>/.test(ln) ? { cor: corDe(ln) || '#000000', w: Number(W14(ln, /w14:w="(\d+)"/) || 9525) / 12700 } : null,
    sombra: /<w14:shadow\b/.test(rPr), brilho: gl ? corDe(gl) : null,
  };
}
export const textoDaCaixa = (txbx) => [...(txbx || '').matchAll(/<w:p\b[\s\S]*?<\/w:p>|<w:p\/>/g)].map((p) => [...p[0].matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((t) => t[1].replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')).join('')).filter(Boolean).join(' ');

/* o caminho (y em função de x, de 0 a w) de cada transformação; fs = a altura da letra */
function caminho(prst, w, h, fs) {
  const base = h - fs * 0.22, alto = fs * 0.95, faixa = Math.max(0, base - alto);
  switch (prst) {
    case 'textArchUp': return (x) => base - faixa * Math.sin((Math.PI * x) / w);
    case 'textArchDown': return (x) => alto + faixa * Math.sin((Math.PI * x) / w);
    case 'textWave1': return (x) => (alto + base) / 2 + (faixa / 2) * Math.sin((2 * Math.PI * x) / w);
    case 'textWave2': return (x) => (alto + base) / 2 - (faixa / 2) * Math.sin((2 * Math.PI * x) / w);
    case 'textChevron': return (x) => base - faixa * (1 - Math.abs((2 * x) / w - 1));
    case 'textChevronInverted': return (x) => alto + faixa * (1 - Math.abs((2 * x) / w - 1));
    case 'textSlantUp': return (x) => base - (faixa * x) / w;
    case 'textSlantDown': return (x) => alto + (faixa * x) / w;
    default: return () => base;
  }
}
let canvas = null;
function larguras(doc, texto, j, fs) {
  try {
    canvas = canvas || doc.createElement('canvas');
    const c = canvas.getContext('2d');
    c.font = `${j.italico ? 'italic ' : ''}${j.negrito ? '700 ' : ''}${fs}pt ${j.fonte}, Calibri, Carlito, sans-serif`;
    return [...texto].map((ch) => c.measureText(ch).width * 0.75);
  } catch { return [...texto].map(() => fs * 0.55); }
}
/** o SVG do texto transformado (w × h pt) */
export function svgWarp(doc, txbx, prst, w, h) {
  const texto = textoDaCaixa(txbx), j = jeitoDoTexto(txbx);
  const ns = 'http://www.w3.org/2000/svg', svg = doc.createElementNS(ns, 'svg');
  svg.setAttribute('class', 'dc-wa-warp');
  svg.setAttribute('viewBox', `0 0 ${Math.max(1, w)} ${Math.max(1, h)}`);
  svg.setAttribute('aria-label', texto);
  svg.style.cssText = `position:absolute;left:0;top:0;width:${w}pt;height:${h}pt;overflow:visible;pointer-events:none`;
  if (!texto) return svg;
  const filtros = [j.sombra && 'drop-shadow(1.5px 1.5px 1.2px rgba(0,0,0,.45))', j.brilho && `drop-shadow(0 0 3px ${j.brilho}) drop-shadow(0 0 2px ${j.brilho})`].filter(Boolean).join(' ');
  if (filtros) svg.style.filter = filtros;
  /* a letra cresce até o texto ocupar o caminho (como o Word estica o WordArt transformado) */
  const ws0 = larguras(doc, texto, j, 10), soma0 = ws0.reduce((a, b) => a + b, 0) || 1;
  let fs, pos = [];
  if (prst === 'textCircle') {
    const r0 = Math.min(w, h) / 2;
    fs = Math.min(r0 * 0.4, ((2 * Math.PI * r0 * 0.78) / soma0) * 10);
    const r = r0 - fs * 0.75, ws = ws0.map((x) => (x * fs) / 10), total = ws.reduce((a, b) => a + b, 0), cx = w / 2, cy = h / 2;
    let a = -Math.PI - (total / r) / 2 + Math.PI / 2;
    for (let i = 0; i < ws.length; i++) { const meio = a + ws[i] / 2 / r; pos.push({ x: cx + r * Math.cos(meio), y: cy + r * Math.sin(meio), rot: (meio * 180) / Math.PI + 90, s: 1 }); a += ws[i] / r; }
  } else {
    fs = Math.min(h * (prst === 'textNoShape' || prst === 'textInflate' || prst === 'textDeflate' ? 0.72 : 0.42), (w / soma0) * 10 * 0.98);
    const ws = ws0.map((x) => (x * fs) / 10), total = ws.reduce((a, b) => a + b, 0), x0 = (w - total) / 2, yt = caminho(prst, total || w, h, fs), y = (x) => yt(Math.max(0, Math.min(total, x - x0))); /* a curva acompanha o texto, de ponta a ponta */
    let x = x0;
    for (let i = 0; i < ws.length; i++) {
      const m = x + ws[i] / 2, d = 0.5, ang = (Math.atan2(y(m + d) - y(m - d), 2 * d) * 180) / Math.PI;
      const s = prst === 'textInflate' ? 0.6 + 0.6 * Math.sin((Math.PI * (m - x0)) / (total || w)) : prst === 'textDeflate' ? 1.1 - 0.5 * Math.sin((Math.PI * (m - x0)) / (total || w)) : 1;
      pos.push({ x: m, y: prst === 'textInflate' || prst === 'textDeflate' ? h / 2 + (fs * 0.35) * s : y(m), rot: ang, s });
      x += ws[i];
    }
  }
  const est = `font-family:${j.fonte},Calibri,Carlito,sans-serif;font-size:${fs.toFixed(2)}px;${j.negrito ? 'font-weight:700;' : ''}${j.italico ? 'font-style:italic;' : ''}`;
  const cor = j.fundo === 'none' ? 'none' : j.fundo, linha = j.linha ? `stroke="${j.linha.cor}" stroke-width="${Math.max(0.3, j.linha.w).toFixed(2)}" paint-order="stroke"` : '';
  if (prst === 'textPlain') { /* v0.6.273: o WordArt simples: o texto estica até encher a caixa, como no Word */
    const soma = larguras(doc, texto, j, 10).reduce((a, b) => a + b, 0) || 1, k = h / 7.6; /* a altura das letras maiúsculas com o espaço da perna, em 10 pt */
    svg.innerHTML = `<text style="${est.replace(/font-size:[^;]+/, 'font-size:10px')}" fill="${cor}" ${linha ? linha.replace(/stroke-width="[^"]+"/, `stroke-width="${(Math.max(0.3, j.linha.w) / k).toFixed(3)}"`) : ''} transform="translate(0 ${(h * 0.9).toFixed(2)}) scale(${(w / soma).toFixed(4)} ${k.toFixed(4)})">${texto.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`; return svg;
  }
  svg.innerHTML = [...texto].map((ch, i) => { const p = pos[i]; return `<text text-anchor="middle" style="${est}" fill="${cor}" ${linha} transform="translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.rot.toFixed(1)})${p.s !== 1 ? ` scale(1 ${p.s.toFixed(2)})` : ''}">${ch.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</text>`; }).join('');
  return svg;
}
