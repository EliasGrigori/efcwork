/* Vértice Docs · Documento (v0.6.133, 0.7.3c): o que o Formato da Imagem muda no XML do Word (só carrega ao usar).
   Quebra de Texto (wp:inline ou wp:anchor com wrapSquare, wrapTight, wrapThrough, wrapTopAndBottom ou wrapNone), Posição,
   Avançar e Recuar (relativeHeight e behindDoc), cores (a:lum, a:grayscl, a:biLevel, a:alphaModFix), borda (a:ln),
   estilos (forma, borda e sombra) e as distâncias do texto. */
import { lerFigura, xNaColuna, comPosicaoXY } from './figura.js';

const EMU = 12700;
const NS_WP = 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing';
const NS_A = 'http://schemas.openxmlformats.org/drawingml/2006/main';
const POLIGONO = '<wp:wrapPolygon edited="0"><wp:start x="0" y="0"/><wp:lineTo x="0" y="21600"/><wp:lineTo x="21600" y="21600"/><wp:lineTo x="21600" y="0"/><wp:lineTo x="0" y="0"/></wp:wrapPolygon>';
const ELEM_QUEBRA = {
  quadrado: '<wp:wrapSquare wrapText="bothSides"/>', comprimido: `<wp:wrapTight wrapText="bothSides">${POLIGONO}</wp:wrapTight>`,
  atraves: `<wp:wrapThrough wrapText="bothSides">${POLIGONO}</wp:wrapThrough>`, superior: '<wp:wrapTopAndBottom/>', frente: '<wp:wrapNone/>', atras: '<wp:wrapNone/>',
};
export const QUEBRAS = ['inline', 'quadrado', 'comprimido', 'atraves', 'superior', 'atras', 'frente'];
const DIST_PADRAO = { quadrado: [0, 0, 114300, 114300], comprimido: [0, 0, 114300, 114300], atraves: [0, 0, 114300, 114300], superior: [0, 0, 0, 0], frente: [0, 0, 114300, 114300], atras: [0, 0, 114300, 114300] };

const pedaco = (bruto, re) => (re.exec(bruto) || [''])[0];
const RE_QUEBRA = /<wp:wrap(?:Square|Tight|Through)\b[^>]*?(?:\/>|>[\s\S]*?<\/wp:wrap(?:Square|Tight|Through)>)|<wp:wrapTopAndBottom\b[^>]*\/>|<wp:wrapTopAndBottom\b[^>]*>[\s\S]*?<\/wp:wrapTopAndBottom>|<wp:wrapNone\b[^>]*\/>/;

/** a maior ordem (relativeHeight) entre as flutuantes do documento */
export const maiorZ = (brutos) => brutos.reduce((m, b) => Math.max(m, Number((/relativeHeight="(\d+)"/.exec(b) || [])[1] || 0)), 251658240);

/** de alinhada com o texto para flutuante: x e y em pt (da margem e do alto do parágrafo), na quebra pedida */
export function paraFlutuante(bruto, quebra, { x = 0, y = 0, z = 251659264 } = {}) {
  const inl = /<wp:inline\b[^>]*>([\s\S]*?)<\/wp:inline>/.exec(bruto);
  if (!inl) return comQuebra(bruto, quebra);
  const dentro = inl[1];
  const parte = (re) => pedaco(dentro, re);
  const [t, b, l, r] = DIST_PADRAO[quebra] || DIST_PADRAO.quadrado;
  const ext = parte(/<wp:extent\b[^>]*\/>/), efx = parte(/<wp:effectExtent\b[^>]*\/>/) || '<wp:effectExtent l="0" t="0" r="0" b="0"/>';
  const docPr = parte(/<wp:docPr\b[^>]*?(?:\/>|>[\s\S]*?<\/wp:docPr>)/), cnv = parte(/<wp:cNvGraphicFramePr\b[^>]*?(?:\/>|>[\s\S]*?<\/wp:cNvGraphicFramePr>)/);
  const graf = parte(/<a:graphic\b[\s\S]*<\/a:graphic>/);
  const anc = `<wp:anchor xmlns:wp="${NS_WP}" distT="${t}" distB="${b}" distL="${l}" distR="${r}" simplePos="0" relativeHeight="${z}" behindDoc="${quebra === 'atras' ? 1 : 0}" locked="0" layoutInCell="1" allowOverlap="1">`
    + '<wp:simplePos x="0" y="0"/>'
    + `<wp:positionH relativeFrom="column"><wp:posOffset>${Math.round(x * EMU)}</wp:posOffset></wp:positionH>`
    + `<wp:positionV relativeFrom="paragraph"><wp:posOffset>${Math.round(y * EMU)}</wp:posOffset></wp:positionV>`
    + ext + efx + ELEM_QUEBRA[quebra] + docPr + cnv + graf + '</wp:anchor>';
  return bruto.replace(inl[0], anc);
}

/** de flutuante para alinhada com o texto (mantém tamanho, figura e Texto Alternativo) */
export function paraInline(bruto) {
  const anc = /<wp:anchor\b[^>]*>([\s\S]*?)<\/wp:anchor>/.exec(bruto);
  if (!anc) return bruto;
  const d = anc[1], parte = (re) => pedaco(d, re);
  const inl = `<wp:inline xmlns:wp="${NS_WP}" distT="0" distB="0" distL="0" distR="0">` + parte(/<wp:extent\b[^>]*\/>/) + (parte(/<wp:effectExtent\b[^>]*\/>/) || '<wp:effectExtent l="0" t="0" r="0" b="0"/>')
    + parte(/<wp:docPr\b[^>]*?(?:\/>|>[\s\S]*?<\/wp:docPr>)/) + parte(/<wp:cNvGraphicFramePr\b[^>]*?(?:\/>|>[\s\S]*?<\/wp:cNvGraphicFramePr>)/) + parte(/<a:graphic\b[\s\S]*<\/a:graphic>/) + '</wp:inline>';
  return bruto.replace(anc[0], inl);
}

/** troca a quebra de uma flutuante (Atrás e Na Frente mudam o behindDoc) */
export function comQuebra(bruto, quebra) {
  if (quebra === 'inline') return paraInline(bruto);
  if (!/<wp:anchor\b/.test(bruto)) return paraFlutuante(bruto, quebra);
  let s = bruto.replace(RE_QUEBRA, ELEM_QUEBRA[quebra]);
  s = s.replace(/(<wp:anchor\b[^>]*?)behindDoc="[01]"/, `$1behindDoc="${quebra === 'atras' ? 1 : 0}"`);
  return s;
}

/** Posição (a galeria de 9 lugares do Word): presa à margem, com o texto em volta (Quadrado). lugar: 'tl', 'tc', ..., 'br' */
export function comPosicaoGaleria(bruto, lugar) {
  let s = /<wp:anchor\b/.test(bruto) ? bruto : paraFlutuante(bruto, 'quadrado');
  if (!/<wp:wrap(Square|Tight|Through)\b/.test(s)) s = comQuebra(s, 'quadrado');
  const v = { t: 'top', c: 'center', b: 'bottom' }[lugar[0]], h = { l: 'left', c: 'center', r: 'right' }[lugar[1]];
  return s.replace(/<wp:positionH\b[\s\S]*?<\/wp:positionH>/, `<wp:positionH relativeFrom="margin"><wp:align>${h}</wp:align></wp:positionH>`)
    .replace(/<wp:positionV\b[\s\S]*?<\/wp:positionV>/, `<wp:positionV relativeFrom="margin"><wp:align>${v}</wp:align></wp:positionV>`);
}

/** Mais Opções de Layout › Posição: { h: { de, alin | off(pt) }, v: { de, alin | off(pt) } } */
export function comPosicao(bruto, { h, v }) {
  const el = (eixo, p) => `<wp:position${eixo} relativeFrom="${p.de}">${p.alin ? `<wp:align>${p.alin}</wp:align>` : `<wp:posOffset>${Math.round((p.off || 0) * EMU)}</wp:posOffset>`}</wp:position${eixo}>`;
  return bruto.replace(/<wp:positionH\b[\s\S]*?<\/wp:positionH>/, el('H', h)).replace(/<wp:positionV\b[\s\S]*?<\/wp:positionV>/, el('V', v));
}

/** distâncias do texto (pt) */
export const comDistancias = (bruto, { t, b, l, r }) => bruto.replace(/<wp:anchor\b[^>]*>/, (a) => a.replace(/distT="\d+"/, `distT="${Math.round(t * EMU)}"`).replace(/distB="\d+"/, `distB="${Math.round(b * EMU)}"`).replace(/distL="\d+"/, `distL="${Math.round(l * EMU)}"`).replace(/distR="\d+"/, `distR="${Math.round(r * EMU)}"`));

/** a ordem (relativeHeight) */
export const comZ = (bruto, z) => bruto.replace(/(<wp:anchor\b[^>]*?)relativeHeight="\d+"/, `$1relativeHeight="${Math.max(0, Math.round(z))}"`);

/** Avançar e Recuar: o z novo da imagem entre as flutuantes do documento (zs = os das outras) */
export function novoZ(z, zs, acao) {
  const outros = [...new Set(zs.filter((x) => x !== z))].sort((a, b) => a - b);
  if (acao === 'frente') return (outros.length ? outros[outros.length - 1] : z) + 1024;
  if (acao === 'tras') return Math.max(0, (outros.length ? outros[0] : z) - 1024);
  if (acao === 'avancar') { const p = outros.find((x) => x > z); return p == null ? z : p + 1; }
  const p = [...outros].reverse().find((x) => x < z); return p == null ? z : Math.max(0, p - 1);
}

/* ---- cores e transparência: os efeitos dentro do a:blip ---- */
function comBlip(bruto, f) {
  return bruto.replace(/<a:blip\b([^>]*?)\/>|<a:blip\b([^>]*)>([\s\S]*?)<\/a:blip>/, (m, a1, a2, dentro) => {
    const at = a1 != null ? a1 : a2, d = f(dentro || '');
    return d ? `<a:blip${at}>${d}</a:blip>` : `<a:blip${at}/>`;
  });
}
const tirar = (d, nomes) => nomes.reduce((s, n) => s.replace(new RegExp(`<a:${n}\\b[^>]*?(?:\\/>|>[\\s\\S]*?<\\/a:${n}>)`, 'g'), ''), d);
const antesDoExt = (d, el) => (/<a:extLst\b/.test(d) ? d.replace(/<a:extLst\b/, el + '<a:extLst') : d + el);

/** Correções: brilho e contraste de -1 a 1 (o Word usa de -0,4 a 0,4 na galeria) */
export const comCorrecao = (bruto, brilho, contraste) => comBlip(bruto, (d) => {
  const s = tirar(d, ['lum']), b = Math.round(brilho * 100000), c = Math.round(contraste * 100000);
  return b || c ? antesDoExt(s, `<a:lum${b ? ` bright="${b}"` : ''}${c ? ` contrast="${c}"` : ''}/>`) : s;
});
/** Cor › Recolorir: 'nenhum', 'cinza' (tons de cinza), 'pb' (preto e branco 50%), 'desbotado' */
export const comRecolorir = (bruto, k) => comBlip(bruto, (d) => {
  let s = tirar(d, ['grayscl', 'biLevel', 'duotone', 'clrChange']);
  const f = lerFigura(bruto);
  if (f && f.desbotado || k === 'desbotado') s = tirar(s, ['lum']);
  if (k === 'cinza') s = antesDoExt(s, '<a:grayscl/>');
  if (k === 'pb') s = antesDoExt(s, '<a:biLevel thresh="50000"/>');
  if (k === 'desbotado') s = antesDoExt(s, '<a:lum bright="70000" contrast="-70000"/>');
  return s;
});
/** Transparência: 0 a 1 (o a:alphaModFix guarda a opacidade) */
export const comTransparencia = (bruto, t) => comBlip(bruto, (d) => { const s = tirar(d, ['alphaModFix']), amt = Math.round((1 - t) * 100000); return t > 0 ? `<a:alphaModFix amt="${amt}"/>` + s : s; });

/* ---- borda e estilos (pic:spPr) ---- */
function comSpPr(bruto, f) {
  return bruto.replace(/<pic:spPr\b([^>]*?)\/>|<pic:spPr\b([^>]*)>([\s\S]*?)<\/pic:spPr>/, (m, a1, a2, d) => `<pic:spPr${a1 != null ? a1 : a2}>${f(d || '')}</pic:spPr>`);
}
const RE_LN = /<a:ln\b[^>]*?(?:\/>|>[\s\S]*?<\/a:ln>)/;
const RE_EFX = /<a:effectLst\b[^>]*?(?:\/>|>[\s\S]*?<\/a:effectLst>)/;
/** põe um elemento na ordem do spPr: xfrm, geometria, preenchimento, ln, effectLst, o resto */
function ordenar(d, el, depoisDe) {
  const marcas = { ln: /<a:effectLst\b|<a:scene3d\b|<a:sp3d\b|<a:extLst\b/, efx: /<a:scene3d\b|<a:sp3d\b|<a:extLst\b/ }[depoisDe];
  const m = marcas.exec(d);
  return m ? d.slice(0, m.index) + el + d.slice(m.index) : d + el;
}
const lnXml = ({ w = 0.75, cor = '000000', traco = 'solid', dupla = false } = {}) => `<a:ln w="${Math.round(w * EMU)}"${dupla ? ' cmpd="dbl"' : ''}><a:solidFill><a:srgbClr val="${cor.replace('#', '').toUpperCase()}"/></a:solidFill>${traco !== 'solid' ? `<a:prstDash val="${traco}"/>` : ''}</a:ln>`;

/** Borda da Imagem: { cor?, w?, traco? } muda só o que vier; null = Sem Contorno */
export function comBorda(bruto, b) {
  const f = lerFigura(bruto) || {};
  return comSpPr(bruto, (d) => {
    const s = d.replace(RE_LN, '');
    if (b === null) return ordenar(s, '<a:ln><a:noFill/></a:ln>', 'ln');
    const atual = f.borda || { w: 0.75, cor: '#000000', traco: 'solid', dupla: false };
    return ordenar(s, lnXml({ ...atual, ...b, cor: (b.cor || atual.cor).replace('#', '') }), 'ln');
  });
}

/** os 6 estilos simples (forma, borda e sombra), mais 'nenhum' */
const SOMBRA = '<a:effectLst><a:outerShdw blurRad="76200" dist="38100" dir="2700000" algn="tl" rotWithShape="0"><a:srgbClr val="000000"><a:alpha val="40000"/></a:srgbClr></a:outerShdw></a:effectLst>';
export const ESTILOS_IMAGEM = {
  nenhum: { nome: 'Sem estilo', forma: 'rect' },
  molduraBranca: { nome: 'Moldura Simples, Branca', forma: 'rect', ln: { w: 6, cor: 'FFFFFF' }, sombra: true },
  sombra: { nome: 'Retângulo com Sombra Suave', forma: 'rect', sombra: true },
  arredondado: { nome: 'Retângulo Arredondado', forma: 'roundRect' },
  fina: { nome: 'Moldura Simples, Preta', forma: 'rect', ln: { w: 1, cor: '000000' } },
  oval: { nome: 'Oval Suave', forma: 'ellipse' },
  dupla: { nome: 'Moldura Dupla, Preta', forma: 'rect', ln: { w: 4.5, cor: '000000', dupla: true } },
};
export function comEstilo(bruto, k) {
  const e = ESTILOS_IMAGEM[k] || ESTILOS_IMAGEM.nenhum;
  return comSpPr(bruto, (d) => {
    let s = (e.ln ? d.replace(RE_LN, '') : d).replace(RE_EFX, '') /* v0.6.143 (Grok 9): estilo sem moldura própria não apaga a borda que a pessoa pôs */.replace(/<a:prstGeom\b[^>]*?(?:\/>|>[\s\S]*?<\/a:prstGeom>)|<a:custGeom\b[\s\S]*?<\/a:custGeom>/, '');
    const geo = `<a:prstGeom prst="${e.forma}"><a:avLst/></a:prstGeom>`;
    s = /<\/a:xfrm>|<a:xfrm\b[^>]*\/>/.test(s) ? s.replace(/(<\/a:xfrm>|<a:xfrm\b[^>]*\/>)/, `$1${geo}`) : geo + s;
    if (e.ln) s = ordenar(s, lnXml(e.ln), 'ln');
    if (e.sombra) s = ordenar(s, SOMBRA, 'efx');
    return s;
  });
}
/** qual dos estilos a imagem tem (ou '') */
export function estiloAtual(bruto) {
  const f = lerFigura(bruto);
  if (!f) return '';
  const igual = (b, ln) => b && Math.abs(b.w - ln.w) < 0.1 && b.cor.replace('#', '').toUpperCase() === ln.cor && !!ln.dupla === b.dupla;
  const todos = Object.entries(ESTILOS_IMAGEM), comMoldura = todos.filter(([, e]) => e.ln);
  for (const [k, e] of comMoldura) if (f.forma === e.forma && !!e.sombra === f.sombra && igual(f.borda, e.ln)) return k;
  if (comMoldura.some(([, e]) => igual(f.borda, e.ln))) return ''; /* a moldura de um estilo sem a forma ou a sombra dele */
  for (const [k, e] of todos) if (!e.ln && f.forma === e.forma && !!e.sombra === f.sombra) return k; /* v0.6.143: a borda da pessoa fica junto */
  return '';
}

/** x atual da flutuante (pt, da margem) e a posição presa à coluna: usado ao trocar de Quebra de Texto sem sair do lugar */
export const xAtual = (bruto) => { const f = lerFigura(bruto); return f && f.flut ? xNaColuna(f) : 0; };
export { comPosicaoXY, NS_A };
