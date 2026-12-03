/* Vértice Docs · Documento (v0.6.109): imagem e desenho do Word dentro da linha.
   Imagem "alinhada com o texto" (wp:inline) ocupa o tamanho dela na linha. Desenho "flutuante" (wp:anchor: na frente ou atrás
   do texto, sem quebra) NÃO ocupa lugar na linha: antes ele virava um bloco laranja do tamanho do desenho e empurrava a folha
   (a cadeia de custódia ia de 1 para 4 folhas). A imagem flutuante presa à coluna e ao parágrafo aparece no lugar dela;
   formas (linhas, retângulos) e o que é preso à página ainda não são desenhados. */
const EMU = 12700;

export const ehFlutuante = (bruto) => /<wp:anchor\b/.test(bruto) && !/<wp:inline\b/.test(bruto);

/** o elemento do desenho; imagem(bruto) devolve o endereço da figura (ou null) */
export function elementoDoDesenho(doc, bruto, imagem) {
  const ext = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(bruto);
  if (!ext) return null;
  const [w, h] = [ext[1] / EMU, ext[2] / EMU];
  if (!ehFlutuante(bruto)) {
    const src = imagem && imagem(bruto);
    const b = doc.createElement(src ? 'img' : 'span');
    b.className = 'dc-img';
    if (src) b.src = src;
    b.style.cssText = `display:inline-block;vertical-align:baseline;width:${w}pt;height:${h}pt;${src ? '' : 'background:#e6e2d6'}`;
    return b;
  }
  const ancora = doc.createElement('span');
  ancora.className = 'dc-ancora';
  ancora.style.cssText = 'display:inline-block;position:relative;width:0;height:0;vertical-align:top;overflow:visible';
  const pos = (eixo) => { const m = new RegExp(`<wp:position${eixo} relativeFrom="(\\w+)">\\s*<wp:posOffset>(-?\\d+)</wp:posOffset>`).exec(bruto); return m ? { de: m[1], v: Number(m[2]) / EMU } : null; };
  const ph = pos('H'), pv = pos('V');
  const src = /<pic:pic\b/.test(bruto) && !/<wpg:wgp\b/.test(bruto) && imagem && imagem(bruto);
  if (src && ph && pv && ['column', 'margin', 'character'].includes(ph.de) && ['paragraph', 'line'].includes(pv.de)) {
    const im = doc.createElement('img');
    im.className = 'dc-img';
    im.src = src;
    im.style.cssText = `position:absolute;left:${ph.v}pt;top:${pv.v}pt;width:${w}pt;height:${h}pt;pointer-events:none;${/behindDoc="1"/.test(bruto) ? 'opacity:.9' : ''}`;
    ancora.appendChild(im);
  }
  return ancora;
}
