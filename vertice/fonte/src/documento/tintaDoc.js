/* Vértice Docs · Documento (v0.6.168, 0.8.0d): a tinta e a Tela de Desenho no .docx, como o Word grava.
   Tinta: um trecho com mc:AlternateContent; a escolha "wpi" tem o w14:contentPart (ligação customXml para word/ink/inkN.xml,
   application/inkml+xml) e a alternativa é uma figura PNG em VML, para quem não lê tinta (LibreOffice, Word antigo).
   Tela de Desenho: wpc:wpc alinhada com o texto; a tinta desenhada dentro dela vira um w14:contentPart filho, com xfrm próprio. */
export const NS = {
  wp: 'http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing', a: 'http://schemas.openxmlformats.org/drawingml/2006/main',
  w14: 'http://schemas.microsoft.com/office/word/2010/wordml', wpi: 'http://schemas.microsoft.com/office/word/2010/wordprocessingInk',
  wpc: 'http://schemas.microsoft.com/office/word/2010/wordprocessingCanvas', r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships',
  mc: 'http://schemas.openxmlformats.org/markup-compatibility/2006', v: 'urn:schemas-microsoft-com:vml', o: 'urn:schemas-microsoft-com:office:office',
};
const EMU = 12700, RELS = 'word/_rels/document.xml.rels', CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const T_INK = `${NS.r}/customXml`, T_IMG = `${NS.r}/image`;
const texto = (partes, nome) => (partes.find((p) => p.nome === nome) || {}).texto || '';
const comParte = (partes, nome, v) => (partes.some((p) => p.nome === nome) ? partes.map((p) => (p.nome === nome ? { ...v, nome } : p)) : [...partes, { ...v, nome }]);
const at = (tag, nome) => { const m = new RegExp(`\\s${nome}="([^"]*)"`).exec(tag || ''); return m ? m[1] : null; };

export const ehTinta = (bruto) => /<w14:contentPart\b/.test(bruto || '') && !/<wpc:wpc\b/.test(bruto || '');
export const ehTela = (bruto) => /<wpc:wpc\b/.test(bruto || '');
export const temTinta = (bruto) => /<w14:contentPart\b|<wpc:wpc\b/.test(bruto || '');

/** os w14:contentPart do trecho (só da escolha, não da alternativa): [{ k, rId, off: { x, y } pt | null, ext: { w, h } pt }] */
export function pedacos(bruto) {
  const out = [];
  let k = 0;
  for (const m of (bruto || '').matchAll(/<w14:contentPart\b[^>]*>[\s\S]*?<\/w14:contentPart>/g)) {
    const off = /<a:off x="(-?\d+)" y="(-?\d+)"/.exec(m[0]), ext = /<a:ext cx="(\d+)" cy="(\d+)"/.exec(m[0]);
    out.push({ k: k++, rId: at(m[0], 'r:id'), off: off ? { x: off[1] / EMU, y: off[2] / EMU } : null, ext: ext ? { w: ext[1] / EMU, h: ext[2] / EMU } : null });
  }
  return out;
}
/** o caminho da parte de um rId (nos rels do documento) */
export function alvo(partes, rId) {
  const rel = new RegExp(`<Relationship\\b[^>]*\\bId="${rId}"[^>]*>`).exec(texto(partes, RELS));
  const t = rel && at(rel[0], 'Target');
  return t ? (t.startsWith('/') ? t.slice(1) : 'word/' + t.replace(/^\.\//, '')) : null;
}
export const inkDe = (partes, rId) => { const a = rId && alvo(partes, rId); return a ? texto(partes, a) : ''; };

function novoRel(rels, prefixo) { const ids = new Set([...rels.matchAll(/\bId="([^"]+)"/g)].map((m) => m[1])); let k = 1; while (ids.has(prefixo + k)) k++; return prefixo + k; }
/** a figura PNG (b64) da alternativa numa parte nova (word/media/tintaN.png): { partes, rImg } */
export function comPng(partes, png) {
  if (!png) return { partes, rImg: null };
  let novas = partes, rels = texto(novas, RELS) || CAB + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;
  const nomes = new Set(novas.map((p) => p.nome));
  let m = 1; while (nomes.has(`word/media/tinta${m}.png`)) m++;
  const rImg = novoRel(rels, 'rIdTnImg');
  rels = rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${rImg}" Type="${T_IMG}" Target="media/tinta${m}.png"/></Relationships>`);
  novas = comParte(comParte(novas, `word/media/tinta${m}.png`, { b64: png }), RELS, { texto: rels });
  const ct = texto(novas, '[Content_Types].xml');
  if (ct && !/Extension="png"/i.test(ct)) novas = comParte(novas, '[Content_Types].xml', { texto: ct.replace(/<\/Types>\s*$/, '<Default Extension="png" ContentType="image/png"/></Types>') });
  return { partes: novas, rImg };
}
/** grava a tinta numa parte nova (word/ink/inkN.xml) e, se houver, a figura PNG (b64) da alternativa: { partes, rId, rImg } */
export function comInkParte(partes, xml, png = null) {
  let novas = partes, rels = texto(novas, RELS) || CAB + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>`;
  const nomes = new Set(novas.map((p) => p.nome));
  let n = 1; while (nomes.has(`word/ink/ink${n}.xml`)) n++;
  const rId = novoRel(rels, 'rIdTn');
  rels = rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${rId}" Type="${T_INK}" Target="ink/ink${n}.xml"/></Relationships>`);
  novas = comParte(comParte(novas, `word/ink/ink${n}.xml`, { texto: xml }), RELS, { texto: rels });
  const ct = texto(novas, '[Content_Types].xml');
  if (ct && !ct.includes(`/word/ink/ink${n}.xml"`)) novas = comParte(novas, '[Content_Types].xml', { texto: ct.replace(/<\/Types>\s*$/, `<Override PartName="/word/ink/ink${n}.xml" ContentType="application/inkml+xml"/></Types>`) });
  const f = comPng(novas, png);
  return { partes: f.partes, rId, rImg: f.rImg };
}

const contentPart = ({ rId, id, nome, off, w, h }) => `<w14:contentPart xmlns:w14="${NS.w14}" xmlns:r="${NS.r}" bwMode="auto" r:id="${rId}"><w14:nvContentPartPr>${id != null ? `<w14:cNvPr id="${id}" name="${nome}"/>` : ''}<w14:cNvContentPartPr/></w14:nvContentPartPr>`
  + `<w14:xfrm xmlns:a="${NS.a}"><a:off x="${Math.round((off ? off.x : 0) * EMU)}" y="${Math.round((off ? off.y : 0) * EMU)}"/><a:ext cx="${Math.max(1, Math.round(w * EMU))}" cy="${Math.max(1, Math.round(h * EMU))}"/></w14:xfrm></w14:contentPart>`;
const vml = ({ rImg, x = 0, y = 0, w, h, z, id, inline }) => (rImg
  ? `<mc:Fallback><w:pict><v:shape xmlns:v="${NS.v}" xmlns:o="${NS.o}" xmlns:r="${NS.r}" id="Tinta_x0020_${id}" o:spid="_x0000_s${1024 + id}" style="${inline ? '' : `position:absolute;margin-left:${x.toFixed(2)}pt;margin-top:${y.toFixed(2)}pt;z-index:${z || 1};mso-position-horizontal-relative:text;mso-position-vertical-relative:text;`}width:${w.toFixed(2)}pt;height:${h.toFixed(2)}pt" stroked="f" filled="f"><v:imagedata r:id="${rImg}" o:title=""/></v:shape></w:pict></mc:Fallback>`
  : '');

/** o trecho da tinta solta na folha: na frente do texto, preso à coluna e ao parágrafo (x, y, w, h em pt) */
export function trechoTinta({ rId, rImg = null, x, y, w, h, z = 251659264, id = 1 }) {
  const cx = Math.max(1, Math.round(w * EMU)), cy = Math.max(1, Math.round(h * EMU));
  return `<w:r><mc:AlternateContent xmlns:mc="${NS.mc}"><mc:Choice xmlns:wpi="${NS.wpi}" Requires="wpi"><w:drawing><wp:anchor xmlns:wp="${NS.wp}" distT="0" distB="0" distL="114300" distR="114300" simplePos="0" relativeHeight="${z}" behindDoc="0" locked="0" layoutInCell="1" allowOverlap="1">`
    + `<wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:posOffset>${Math.round(x * EMU)}</wp:posOffset></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>${Math.round(y * EMU)}</wp:posOffset></wp:positionV>`
    + `<wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:wrapNone/><wp:docPr id="${id}" name="Tinta ${id}"/><wp:cNvGraphicFramePr/>`
    + `<a:graphic xmlns:a="${NS.a}"><a:graphicData uri="${NS.wpi}">${contentPart({ rId, w, h })}</a:graphicData></a:graphic></wp:anchor></w:drawing></mc:Choice>${vml({ rImg, x, y, w, h, z, id })}</mc:AlternateContent></w:r>`;
}
/** a Tela de Desenho vazia, alinhada com o texto (w × h pt) */
export function trechoTela({ id = 1, w = 432, h = 216, rImg = null }) {
  const cx = Math.round(w * EMU), cy = Math.round(h * EMU);
  return `<w:r><mc:AlternateContent xmlns:mc="${NS.mc}"><mc:Choice xmlns:wpc="${NS.wpc}" Requires="wpc"><w:drawing><wp:inline xmlns:wp="${NS.wp}" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${id}" name="Tela ${id}"/><wp:cNvGraphicFramePr/>`
    + `<a:graphic xmlns:a="${NS.a}"><a:graphicData uri="${NS.wpc}"><wpc:wpc><wpc:bg/><wpc:whole/></wpc:wpc></a:graphicData></a:graphic></wp:inline></w:drawing></mc:Choice>${vml({ rImg, w, h, id, inline: true })}</mc:AlternateContent></w:r>`;
}
/** põe mais uma tinta dentro da Tela (off e w × h em pt, a partir do canto da Tela) */
export function comTintaNaTela(bruto, { rId, off, w, h, id }) {
  /* com tinta dentro, a escolha pede também "wpi": quem lê a Tela mas não lê tinta (o LibreOffice) usa a figura de reserva */
  const b = bruto.replace(/<mc:Choice xmlns:wpc="([^"]+)" Requires="wpc">/, `<mc:Choice xmlns:wpc="$1" xmlns:wpi="${NS.wpi}" Requires="wpc wpi">`);
  return b.replace(/<\/wpc:wpc>/, contentPart({ rId, id, nome: `Tinta ${id}`, off, w, h }) + '</wpc:wpc>');
}
/** troca a k-ésima tinta do trecho: a ligação nova e, se vier, o lugar (off) e o tamanho (w × h); na tinta solta, o tamanho e o lugar
    da figura também (dx, dy = quanto o canto andou, em pt) */
export function comPedacoTrocado(bruto, k, { rId, off = null, w = null, h = null, dx = 0, dy = 0 }) {
  let i = -1;
  let novo = bruto.replace(/<w14:contentPart\b[^>]*>[\s\S]*?<\/w14:contentPart>/g, (m) => {
    if (++i !== k) return m;
    let x = m.replace(/r:id="[^"]*"/, `r:id="${rId}"`);
    if (off) x = x.replace(/<a:off x="-?\d+" y="-?\d+"/, `<a:off x="${Math.round(off.x * EMU)}" y="${Math.round(off.y * EMU)}"`);
    if (w != null) x = x.replace(/<a:ext cx="\d+" cy="\d+"/, `<a:ext cx="${Math.max(1, Math.round(w * EMU))}" cy="${Math.max(1, Math.round(h * EMU))}"`);
    return x;
  });
  if (ehTinta(novo) && w != null) {
    novo = novo.replace(/(<wp:extent )cx="\d+" cy="\d+"/, `$1cx="${Math.max(1, Math.round(w * EMU))}" cy="${Math.max(1, Math.round(h * EMU))}"`);
    const mover = (eixo, d) => { novo = novo.replace(new RegExp(`(<wp:position${eixo} relativeFrom="\\w+">\\s*<wp:posOffset>)(-?\\d+)`), (m, a, v) => a + Math.round(Number(v) + d * EMU)); };
    if (dx) mover('H', dx); if (dy) mover('V', dy);
    novo = novo.replace(/(<v:shape\b[^>]*style=")([^"]*)/, (m, a, s) => a + s.replace(/margin-left:(-?[\d.]+)pt/, (q, v) => `margin-left:${(Number(v) + dx).toFixed(2)}pt`).replace(/margin-top:(-?[\d.]+)pt/, (q, v) => `margin-top:${(Number(v) + dy).toFixed(2)}pt`).replace(/width:[\d.]+pt/, `width:${w.toFixed(2)}pt`).replace(/height:[\d.]+pt/, `height:${h.toFixed(2)}pt`));
  }
  return novo;
}
/** a figura da alternativa (VML) aponta para outra imagem (ou some, se não houver) */
export const comFiguraAlternativa = (bruto, rImg) => (rImg ? bruto.replace(/(<v:imagedata\b[^>]*r:id=")[^"]*/, `$1${rImg}`) : bruto);
/** tira a k-ésima tinta da Tela */
export const semPedaco = (bruto, k) => { let i = -1; return bruto.replace(/<w14:contentPart\b[^>]*>[\s\S]*?<\/w14:contentPart>/g, (m) => (++i === k ? '' : m)); };
/** a alternativa PNG do trecho: troca a figura, ou põe uma (a Tela vazia nasce sem) */
export function comAlternativa(bruto, { rImg, w, h, id = 1, inline = false, x = 0, y = 0, z = 1 }) {
  if (!rImg) return bruto;
  if (/<v:imagedata\b/.test(bruto)) return comFiguraAlternativa(bruto, rImg);
  return bruto.replace(/<\/mc:AlternateContent>/, vml({ rImg, w, h, id, inline, x, y, z }) + '</mc:AlternateContent>');
}
