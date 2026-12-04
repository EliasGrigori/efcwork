/* Vértice Docs · Documento (v0.6.109): imagem e desenho do Word dentro da linha.
   Imagem "alinhada com o texto" (wp:inline) ocupa o tamanho dela na linha. Desenho "flutuante" (wp:anchor: na frente ou atrás
   do texto, sem quebra) NÃO ocupa lugar na linha: antes ele virava um bloco laranja do tamanho do desenho e empurrava a folha
   (a cadeia de custódia ia de 1 para 4 folhas). A imagem flutuante presa à coluna e ao parágrafo aparece no lugar dela;
   formas (linhas, retângulos) e o que é preso à página ainda não são desenhados. */
const EMU = 12700;

export const ehFlutuante = (bruto) => /<wp:anchor\b/.test(bruto) && !/<wp:inline\b/.test(bruto);
/* v0.6.131 (0.7.3a): a imagem "alinhada com o texto" (wp:inline com pic:pic) é a que se seleciona e muda de tamanho */
export const ehImagemEditavel = (bruto) => /<wp:inline\b/.test(bruto || '') && /<pic:pic\b/.test(bruto || '');
/** o tamanho em EMU (12700 por ponto, 360000 por cm) */
export const tamanhoEmu = (bruto) => { const m = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(bruto || ''); return m ? { cx: +m[1], cy: +m[2] } : null; };
/** troca o tamanho no wp:extent e no a:ext da figura */
export const comTamanhoEmu = (bruto, cx, cy) => bruto.replace(/(<wp:extent )cx="\d+" cy="\d+"/, `$1cx="${Math.round(cx)}" cy="${Math.round(cy)}"`).replace(/(<a:ext )cx="\d+" cy="\d+"/, `$1cx="${Math.round(cx)}" cy="${Math.round(cy)}"`);
const ENT = { '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>', '&amp;': '&' };
/** a descrição (Texto Alternativo) do wp:docPr */
export const altDe = (bruto) => ((/<wp:docPr\b[^>]*\sdescr="([^"]*)"/.exec(bruto || '') || [])[1] || '').replace(/&(quot|apos|lt|gt|amp);/g, (m) => ENT[m]);

/** o elemento do desenho; imagem(bruto) devolve o endereço da figura (ou null) */
export function elementoDoDesenho(doc, bruto, imagem, caixaDeTexto = null) {
  const ext = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(bruto);
  if (!ext) return null;
  const [w, h] = [ext[1] / EMU, ext[2] / EMU];
  if (!ehFlutuante(bruto)) {
    const src = imagem && imagem(bruto);
    const b = doc.createElement(src ? 'img' : 'span');
    b.className = 'dc-img';
    if (src) { b.src = src; b.alt = altDe(bruto); } /* v0.6.131: o Texto Alternativo */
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
  } else if (ph && pv && /<wps:wsp\b/.test(bruto) && ['column', 'margin', 'character'].includes(ph.de) && ['paragraph', 'line'].includes(pv.de)) {
    const f = formaDoWord(doc, bruto, w, h, caixaDeTexto);
    if (f) { f.style.left = ph.v + 'pt'; f.style.top = pv.v + 'pt'; ancora.appendChild(f); }
  }
  return ancora;
}

/* v0.6.120 (S1 da v0.6.120): caixa de texto e linha do Word (wps), presas à coluna e ao parágrafo. Só a 1ª escolha (mc:Choice). */
const CORES_TEMA = { lt1: '#ffffff', bg1: '#ffffff', dk1: '#000000', tx1: '#000000', lt2: '#e7e6e6', dk2: '#44546a' };
function corDe(xml) {
  if (!xml || /<a:noFill\/>/.test(xml)) return null;
  const s = /<a:srgbClr val="([0-9A-Fa-f]{6})"/.exec(xml); if (s) return '#' + s[1];
  const t = /<a:schemeClr val="(\w+)"/.exec(xml); if (t) return CORES_TEMA[t[1]] || '#000000';
  const p = /<a:prstClr val="(\w+)"/.exec(xml); if (p) return p[1] === 'white' ? '#ffffff' : '#000000';
  return null;
}
function formaDoWord(doc, bruto, w, h, caixaDeTexto) {
  const ch = (/<mc:Choice\b[\s\S]*?<\/mc:Choice>/.exec(bruto) || [bruto])[0];
  const spPr = (/<wps:spPr\b[\s\S]*?<\/wps:spPr>/.exec(ch) || [''])[0];
  const prst = (/<a:prstGeom prst="(\w+)"/.exec(spPr) || [])[1];
  const ln = (/<a:ln\b[^>]*?(?:\/>|>[\s\S]*?<\/a:ln>)/.exec(spPr) || [''])[0];
  const lnRef = /<a:lnRef idx="(\d+)"/.exec(ch);
  const espessura = (Number((/<a:ln w="(\d+)"/.exec(ln) || [])[1]) || 9525) / 12700;
  const corLinha = ln && /<a:noFill\/>/.test(ln) ? null : corDe(ln) || (lnRef && lnRef[1] !== '0' ? '#000000' : null);
  const d = doc.createElement('div');
  d.className = 'dc-forma';
  if (prst === 'line' || prst === 'straightConnector1') {
    if (!corLinha || (w > 0 && h > 0)) return null; /* linha inclinada ainda não */
    d.style.cssText = `position:absolute;pointer-events:none;width:${w || 0}pt;height:${h || 0}pt;${h ? 'border-left' : 'border-top'}:${espessura}pt solid ${corLinha}`;
    return d;
  }
  const tx = /<w:txbxContent>([\s\S]*?)<\/w:txbxContent>/.exec(ch);
  if (prst !== 'rect' && !tx) return null;
  const fundo = corDe((/<wps:spPr\b[^>]*>([\s\S]*?)(?:<a:ln\b|<\/wps:spPr>)/.exec(spPr) || [])[1] || '');
  const ins = (k, pad) => (Number((new RegExp(`${k}="(\\d+)"`).exec((/<wps:bodyPr\b[^>]*>/.exec(ch) || [''])[0]) || [])[1]) ?? pad) / 12700;
  const [l, t, r, b] = [ins('lIns', 91440), ins('tIns', 45720), ins('rIns', 91440), ins('bIns', 45720)];
  d.style.cssText = `position:absolute;pointer-events:none;box-sizing:border-box;width:${w}pt;height:${h}pt;padding:${t}pt ${r}pt ${b}pt ${l}pt;overflow:visible;`
    + (fundo ? `background:${fundo};` : '') + (corLinha ? `border:${espessura}pt solid ${corLinha};` : '');
  if (tx && caixaDeTexto) d.appendChild(caixaDeTexto(tx[1], Math.max(10, w - l - r - (corLinha ? 2 * espessura : 0))));
  return d;
}
