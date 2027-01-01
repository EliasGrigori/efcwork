/* Vértice Docs · Documento (v0.6.167, 0.8.0c): o SmartArt do Word no arquivo. São 5 partes por SmartArt, como o Word grava:
   word/diagrams/dataN.xml (os textos e quem é filho de quem), layoutN.xml, quickStyleN.xml, colorsN.xml (o Word reconhece
   pelo uniqueId) e drawingN.xml (o desenho pronto, com cada forma no lugar: é dele que a tela desenha, e o que faz o SmartArt
   abrir igual mesmo onde não é reconhecido). Também lê o SmartArt que veio do Word (dados e desenho). Sem DOM. */
import { vistaDaImagem } from '../nucleo/figuras.js';
import { caixaDoXfrm, comDesvio, lugarDoTexto, parteDe } from '../nucleo/corDrawing.js';
import { LAYOUTS, CORES, layoutPorUnique, coresPorUnique, formasDoLayout, TEMA_OFFICE } from './smartArtLayouts.js';

export const NS = { dgm: 'http://schemas.openxmlformats.org/drawingml/2006/diagram', a: 'http://schemas.openxmlformats.org/drawingml/2006/main', r: 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', dsp: 'http://schemas.microsoft.com/office/drawing/2008/diagram' };
const R_DOC = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const RELS = 'word/_rels/document.xml.rels';
const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const EMU = 12700;
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const desc = (s) => String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const at = (x, n) => { const m = new RegExp(`\\s${n}="([^"]*)"`).exec(x || ''); return m ? desc(m[1]) : null; };
export function guid() {
  const h = [];
  for (let i = 0; i < 32; i++) h.push(Math.floor(Math.random() * 16).toString(16));
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) { const b = crypto.getRandomValues(new Uint8Array(16)); for (let i = 0; i < 16; i++) { h[2 * i] = (b[i] >> 4).toString(16); h[2 * i + 1] = (b[i] & 15).toString(16); } }
  const s = h.join('').toUpperCase();
  return `{${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}}`;
}
export const ehSmartArt = (bruto) => /<dgm:relIds\b/.test(bruto || '');
const texto = (partes, nome) => (partes.find((p) => p.nome === nome) || {}).texto || '';
const comParte = (partes, nome, v) => (partes.some((p) => p.nome === nome) ? partes.map((p) => (p.nome === nome ? { nome, texto: v } : p)) : [...partes, { nome, texto: v }]);
/** o alvo de uma ligação do documento (word/...) */
export function alvo(partes, rId) {
  const rels = texto(partes, RELS);
  const m = new RegExp(`<Relationship\\b[^>]*\\bId="${rId}"[^>]*>`).exec(rels);
  const t = m && at(m[0], 'Target');
  return t ? 'word/' + t.replace(/^\.\//, '').replace(/^\/word\//, '') : null;
}
export const relIdsDe = (bruto) => { const m = /<dgm:relIds\b[^>]*>/.exec(bruto || ''); return m ? { dm: at(m[0], 'r:dm'), lo: at(m[0], 'r:lo'), qs: at(m[0], 'r:qs'), cs: at(m[0], 'r:cs') } : null; };
/** as cores do tema do documento (accent1 a 6) */
export function temaDe(partes) {
  const t = texto(partes, 'word/theme/theme1.xml'), out = { ...TEMA_OFFICE };
  for (const k of ['accent1', 'accent2', 'accent3', 'accent4', 'accent5', 'accent6', 'dk1', 'lt1']) { const m = new RegExp(`<a:${k}>\\s*<a:(?:srgbClr val|sysClr[^>]*lastClr)="([0-9A-Fa-f]{6})"`).exec(t); if (m) out[k] = m[1].toUpperCase(); }
  return out;
}

/* ---------- os dados (dataN.xml) ---------- */
/** lê os dados: { docId, docPr (o pt do documento), layout, cores, nos: [{ id, texto, filhos }] } */
export function lerDados(xml) {
  const pts = new Map(), ordem = [];
  for (const m of (xml || '').matchAll(/<dgm:pt\b([^>]*?)(?:\/>|>([\s\S]*?)<\/dgm:pt>)/g)) {
    const a = m[1], tipo = at(a, 'type') || 'node', id = at(a, 'modelId');
    const corpo = m[2] || '', t = (/<dgm:t>([\s\S]*?)<\/dgm:t>/.exec(corpo) || ['', ''])[1];
    const linhas = [...t.matchAll(/<a:p\b[\s\S]*?<\/a:p>|<a:p\/>/g)].map((p) => [...p[0].matchAll(/<a:t>([^<]*)<\/a:t>/g)].map((x) => desc(x[1])).join(''));
    pts.set(id, { id, tipo, texto: linhas.join('\n'), raw: m[0], prSet: (/<dgm:prSet\b[^>]*\/?>/.exec(corpo) || [''])[0] });
    ordem.push(id);
  }
  const doc = [...pts.values()].find((p) => p.tipo === 'doc');
  const filhosDe = new Map();
  for (const m of (xml || '').matchAll(/<dgm:cxn\b([^>]*?)\/?>/g)) {
    const a = m[1], tipo = at(a, 'type') || 'parOf';
    if (tipo !== 'parOf') continue;
    const s = at(a, 'srcId'), d = at(a, 'destId');
    if (!filhosDe.has(s)) filhosDe.set(s, []);
    filhosDe.get(s).push({ d, ord: Number(at(a, 'srcOrd') || 0) });
  }
  const montar = (id, visto = new Set()) => (filhosDe.get(id) || []).sort((x, y) => x.ord - y.ord).map((c) => pts.get(c.d)).filter((p) => p && (p.tipo === 'node' || p.tipo === 'asst') && !visto.has(p.id)).map((p) => { visto.add(p.id); return { id: p.id, texto: p.texto, filhos: montar(p.id, visto) }; });
  const lo = doc ? at(doc.prSet, 'loTypeId') : null, cs = doc ? at(doc.prSet, 'csTypeId') : null;
  const L = layoutPorUnique(lo), Cr = coresPorUnique(cs);
  return { docId: doc ? doc.id : guid(), docPrSet: doc ? doc.prSet : '', loTypeId: lo, layout: L ? L.id : 'default', cores: Cr ? Cr.id : 'accent1_2', nos: doc ? montar(doc.id) : [] };
}
const tPara = (t, ph) => `<dgm:t><a:bodyPr/><a:lstStyle/>${t ? String(t).split('\n').map((l) => `<a:p><a:r><a:rPr lang="pt-BR"/><a:t>${esc(l)}</a:t></a:r></a:p>`).join('') : '<a:p><a:endParaRPr lang="pt-BR"/></a:p>'}</dgm:t>`;
/** os dados do SmartArt: os nós (com os parTrans e sibTrans que o Word espera) e as ligações pai-filho. relDesenho = a ligação do desenho */
export function dadosXml({ docId, layout, cores, nos, relDesenho }) {
  const L = LAYOUTS.find((x) => x.id === layout) || LAYOUTS[0], Cr = CORES.find((x) => x.id === cores) || CORES[0];
  const pts = [`<dgm:pt modelId="${docId}" type="doc"><dgm:prSet loTypeId="${L.uniqueId}" loCatId="${L.cat}" qsTypeId="urn:microsoft.com/office/officeart/2005/8/quickstyle/simple1" qsCatId="simple" csTypeId="${Cr.uniqueId}" csCatId="${Cr.id.startsWith('colorful') ? 'colorful' : Cr.id.replace(/_\d$/, '')}" phldr="1"/><dgm:spPr/>${tPara('')}</dgm:pt>`], cxns = [];
  const andar = (pai, lista) => lista.forEach((n, i) => {
    const c = guid(), pt = guid(), st = guid();
    pts.push(`<dgm:pt modelId="${n.id}"><dgm:prSet phldrT="[Texto]"/><dgm:spPr/>${tPara(n.texto)}</dgm:pt>`);
    pts.push(`<dgm:pt modelId="${pt}" type="parTrans" cxnId="${c}"><dgm:prSet/><dgm:spPr/>${tPara('')}</dgm:pt>`, `<dgm:pt modelId="${st}" type="sibTrans" cxnId="${c}"><dgm:prSet/><dgm:spPr/>${tPara('')}</dgm:pt>`);
    cxns.push(`<dgm:cxn modelId="${c}" srcId="${pai}" destId="${n.id}" srcOrd="${i}" destOrd="0" parTransId="${pt}" sibTransId="${st}"/>`);
    andar(n.id, n.filhos || []);
  });
  andar(docId, nos);
  return CAB + `<dgm:dataModel xmlns:dgm="${NS.dgm}" xmlns:a="${NS.a}"><dgm:ptLst>${pts.join('')}</dgm:ptLst><dgm:cxnLst>${cxns.join('')}</dgm:cxnLst><dgm:bg/><dgm:whole/>`
    + (relDesenho ? `<dgm:extLst><a:ext uri="http://schemas.microsoft.com/office/drawing/2008/diagram"><dsp:dataModelExt xmlns:dsp="${NS.dsp}" relId="${relDesenho}" minVer="http://schemas.openxmlformats.org/drawingml/2006/diagram"/></a:ext></dgm:extLst>` : '') + '</dgm:dataModel>';
}

/* ---------- layout, estilo e cores (o Word usa os dele pelo uniqueId; estes são o mínimo válido) ---------- */
const ALG = { default: 'snake', vList2: 'lin', hList1: 'lin', process1: 'lin', chevron1: 'lin', process2: 'lin', hProcess9: 'lin', cycle2: 'cycle', cycle1: 'cycle', radial1: 'cycle', orgChart1: 'hierRoot', hierarchy1: 'hierRoot', hierarchy2: 'hierRoot', venn1: 'cycle', target1: 'conn', funnel1: 'lin', matrix3: 'snake', matrix1: 'snake', pyramid1: 'pyra', pyramid2: 'pyra' };
export function layoutXml(layout) {
  const L = LAYOUTS.find((x) => x.id === layout) || LAYOUTS[0];
  return CAB + `<dgm:layoutDef xmlns:dgm="${NS.dgm}" xmlns:a="${NS.a}" uniqueId="${L.uniqueId}"><dgm:title val=""/><dgm:desc val=""/><dgm:catLst><dgm:cat type="${L.cat}" pri="1000"/></dgm:catLst>`
    + `<dgm:layoutNode name="diagram"><dgm:alg type="${ALG[L.id] || 'snake'}"/><dgm:shape xmlns:r="${R_DOC}" r:blip=""><dgm:adjLst/></dgm:shape><dgm:presOf/><dgm:constrLst/><dgm:ruleLst/>`
    + `<dgm:forEach name="Name0" axis="ch" ptType="node"><dgm:layoutNode name="node"><dgm:alg type="tx"/><dgm:shape xmlns:r="${R_DOC}" type="roundRect" r:blip=""><dgm:adjLst/></dgm:shape><dgm:presOf axis="desOrSelf" ptType="node"/><dgm:constrLst/><dgm:ruleLst/></dgm:layoutNode></dgm:forEach></dgm:layoutNode></dgm:layoutDef>`;
}
export const estiloXml = () => CAB + `<dgm:styleDef xmlns:dgm="${NS.dgm}" xmlns:a="${NS.a}" uniqueId="urn:microsoft.com/office/officeart/2005/8/quickstyle/simple1"><dgm:title val=""/><dgm:desc val=""/><dgm:catLst><dgm:cat type="simple" pri="10100"/></dgm:catLst><dgm:scene3d><a:camera prst="orthographicFront"/><a:lightRig rig="threePt" dir="t"/></dgm:scene3d><dgm:styleLbl name="node1"><dgm:scene3d><a:camera prst="orthographicFront"/><a:lightRig rig="threePt" dir="t"/></dgm:scene3d><dgm:sp3d/><dgm:txPr/><dgm:style><a:lnRef idx="2"><a:scrgbClr r="0" g="0" b="0"/></a:lnRef><a:fillRef idx="1"><a:scrgbClr r="0" g="0" b="0"/></a:fillRef><a:effectRef idx="0"><a:scrgbClr r="0" g="0" b="0"/></a:effectRef><a:fontRef idx="minor"><a:schemeClr val="lt1"/></a:fontRef></dgm:style></dgm:styleLbl></dgm:styleDef>`;
export function coresXml(cores) {
  const Cr = CORES.find((x) => x.id === cores) || CORES[0], ac = (/^accent(\d)/.exec(Cr.id) || [])[1] || '1';
  const fill = Cr.id === 'accent1_1' ? '<a:schemeClr val="lt1"/>' : Cr.id.startsWith('colorful') ? '<a:schemeClr val="accent2"/><a:schemeClr val="accent3"/><a:schemeClr val="accent4"/><a:schemeClr val="accent5"/><a:schemeClr val="accent6"/>' : `<a:schemeClr val="accent${ac}"/>`;
  return CAB + `<dgm:colorsDef xmlns:dgm="${NS.dgm}" xmlns:a="${NS.a}" uniqueId="${Cr.uniqueId}"><dgm:title val=""/><dgm:desc val=""/><dgm:catLst><dgm:cat type="${Cr.id.startsWith('colorful') ? 'colorful' : 'accent' + ac}" pri="11200"/></dgm:catLst><dgm:styleLbl name="node1"><dgm:fillClrLst meth="${Cr.id.startsWith('colorful') ? 'cycle' : 'repeat'}">${fill}</dgm:fillClrLst><dgm:linClrLst meth="repeat"><a:schemeClr val="${Cr.id === 'accent1_1' ? 'accent1' : 'lt1'}"/></dgm:linClrLst><dgm:effectClrLst/><dgm:txLinClrLst/><dgm:txFillClrLst meth="repeat"><a:schemeClr val="${Cr.id === 'accent1_1' ? 'tx1' : 'lt1'}"/></dgm:txFillClrLst><dgm:txEffectClrLst/></dgm:styleLbl></dgm:colorsDef>`;
}

/* ---------- o desenho (drawingN.xml) ---------- */
const E = (pt) => Math.round(pt * EMU);
const corXml = (hex, alfa = 1) => (hex ? `<a:solidFill><a:srgbClr val="${hex}">${alfa < 1 ? `<a:alpha val="${Math.round(alfa * 100000)}"/>` : ''}</a:srgbClr></a:solidFill>` : '<a:noFill/>');
function paragrafos(f) {
  if (!f.texto) return '';
  const algn = { ctr: 'ctr', l: 'l', r: 'r' }[f.algn] || 'ctr', sz = Math.round((f.pt || 18) * 100);
  return f.texto.map((l) => (l.nivel
    ? `<a:p><a:pPr marL="171450" lvl="1" indent="-171450" algn="l" defTabSz="${Math.round(sz * 3.5)}"><a:lnSpc><a:spcPct val="90000"/></a:lnSpc><a:spcBef><a:spcPct val="0"/></a:spcBef><a:spcAft><a:spcPct val="15000"/></a:spcAft><a:buChar char="•"/></a:pPr>${l.t ? `<a:r><a:rPr lang="pt-BR" sz="${Math.round(sz * 0.78)}" kern="1200"><a:solidFill><a:srgbClr val="${f.corTexto}"/></a:solidFill></a:rPr><a:t>${esc(l.t)}</a:t></a:r>` : `<a:endParaRPr lang="pt-BR" sz="${Math.round(sz * 0.78)}" kern="1200"/>`}</a:p>`
    : `<a:p><a:pPr marL="0" lvl="0" indent="0" algn="${algn}" defTabSz="${Math.round(sz * 3.5)}"><a:lnSpc><a:spcPct val="90000"/></a:lnSpc><a:spcBef><a:spcPct val="0"/></a:spcBef><a:spcAft><a:spcPct val="35000"/></a:spcAft><a:buNone/></a:pPr>${l.t ? `<a:r><a:rPr lang="pt-BR" sz="${sz}" kern="1200"><a:solidFill><a:srgbClr val="${f.corTexto}"/></a:solidFill></a:rPr><a:t>${esc(l.t)}</a:t></a:r>` : `<a:endParaRPr lang="pt-BR" sz="${sz}" kern="1200"/>`}</a:p>`)).join('');
}
/** o desenho pronto com as formas do layout (pt) numa área W × H (pt). ids = { idDaForma: modelId } */
export function desenhoXml(formas, W, H) {
  const sps = formas.map((f) => {
    const geo = f.cam
      ? `<a:custGeom><a:avLst/><a:gdLst/><a:ahLst/><a:cxnLst/><a:rect l="0" t="0" r="0" b="0"/><a:pathLst><a:path w="${E(f.w)}" h="${E(f.h)}" fill="none">${f.cam.map(([x, y], i) => `<a:${i ? 'lnTo' : 'moveTo'}><a:pt x="${E(x)}" y="${E(y)}"/></a:${i ? 'lnTo' : 'moveTo'}>`).join('')}</a:path></a:pathLst></a:custGeom>`
      : `<a:prstGeom prst="${f.prst}"><a:avLst>${f.adj != null ? `<a:gd name="adj" fmla="val ${f.adj}"/>` : ''}</a:avLst></a:prstGeom>`;
    const ln = f.linha ? `<a:ln w="${E(f.lw || 1)}" cap="flat" cmpd="sng" algn="ctr"><a:solidFill><a:srgbClr val="${f.linha}"/></a:solidFill><a:prstDash val="solid"/><a:miter lim="800000"/></a:ln>` : '<a:ln><a:noFill/></a:ln>';
    const xf = `<a:xfrm${f.rot ? ` rot="${Math.round(f.rot * 60000)}"` : ''}${f.flipV ? ' flipV="1"' : ''}><a:off x="${E(f.x)}" y="${E(f.y)}"/><a:ext cx="${E(f.w)}" cy="${E(f.h)}"/></a:xfrm>`;
    const ins = Math.round(Math.min(f.w, f.h) * 0.06 * EMU);
    const corpo = f.texto ? `<dsp:txBody><a:bodyPr spcFirstLastPara="0" vert="horz" wrap="square" lIns="${ins}" tIns="${ins}" rIns="${ins}" bIns="${ins}" numCol="1" spcCol="1270" anchor="${{ t: 't', b: 'b' }[f.ancora] || 'ctr'}" anchorCtr="0"><a:noAutofit/></a:bodyPr><a:lstStyle/>${paragrafos(f)}</dsp:txBody><dsp:txXfrm><a:off x="${E(f.x)}" y="${E(f.y)}"/><a:ext cx="${E(f.w)}" cy="${E(f.h)}"/></dsp:txXfrm>` : '';
    return `<dsp:sp modelId="${f.modelId || guid()}"><dsp:nvSpPr><dsp:cNvPr id="0" name=""/><dsp:cNvSpPr/></dsp:nvSpPr><dsp:spPr>${xf}${geo}${f.fundo ? corXml(f.fundo, f.alfa) : '<a:noFill/>'}${ln}</dsp:spPr>${corpo}</dsp:sp>`;
  }).join('');
  return CAB + `<dsp:drawing xmlns:dgm="${NS.dgm}" xmlns:dsp="${NS.dsp}" xmlns:a="${NS.a}"><dsp:spTree><dsp:nvGrpSpPr><dsp:cNvPr id="0" name=""/><dsp:cNvGrpSpPr/></dsp:nvGrpSpPr><dsp:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${E(W)}" cy="${E(H)}"/><a:chOff x="0" y="0"/><a:chExt cx="${E(W)}" cy="${E(H)}"/></a:xfrm></dsp:grpSpPr>${sps}</dsp:spTree></dsp:drawing>`;
}
/** as formas do layout, com o id de cada uma no desenho (os nós levam o modelId deles; o resto ganha um novo) */
export function formasPara(estado, W, H, tema) {
  const fs = formasDoLayout(estado.layout, estado.nos, W, H, estado.cores, tema);
  return fs.map((f) => ({ ...f, modelId: f.id && /^\{/.test(f.id) ? f.id : guid() }));
}

/* ---------- ler o desenho (o do Word e o nosso) para a tela ---------- */
const COR_TEMA = (val, tema) => ({ tx1: tema.dk1, dk1: tema.dk1, bg1: tema.lt1, lt1: tema.lt1, tx2: '44546A', bg2: 'E7E6E6', dk2: '44546A', lt2: 'E7E6E6' }[val] || tema[val] || '000000');
function cor(xml, tema) {
  const m = /<a:(srgbClr|schemeClr|prstClr|sysClr)\b([^>]*?)(\/>|>([\s\S]*?)<\/a:\1>)/.exec(xml || '');
  if (!m) return null;
  const v = at(m[2], 'val') || '', mods = m[4] || '';
  let hex = m[1] === 'srgbClr' ? v : m[1] === 'schemeClr' ? COR_TEMA(v, tema) : m[1] === 'sysClr' ? at(m[2], 'lastClr') || '000000' : { white: 'FFFFFF', black: '000000' }[v] || '000000';
  let rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const n = (k) => { const x = new RegExp(`<a:${k} val="(-?[\\d.]+%?)"`).exec(mods); return x ? parteDe(x[1]) : null; };
  const ti = n('tint'), sh = n('shade'), lm = n('lumMod'), lo = n('lumOff'), al = n('alpha');
  if (ti != null) rgb = rgb.map((x) => Math.round(255 - (255 - x) * ti));
  if (sh != null) rgb = rgb.map((x) => Math.round(x * sh));
  { const h = Number((/<a:hueOff val="(-?\d+)"/.exec(mods) || [])[1] || 0), s = n('satOff'); if (h || s) rgb = comDesvio(rgb, h, s).map((x) => Math.round(x)); } /* v0.6.318: as cores que mudam aos poucos */
  if (lm != null || lo != null) rgb = rgb.map((x) => Math.max(0, Math.min(255, Math.round(x * (lm == null ? 1 : lm) + 255 * (lo || 0)))));
  return { hex: rgb.map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase(), alfa: al == null ? 1 : al };
}
/** a foto de fundo de uma forma: { id, corte: [e, c, d, b], folga: [e, c, d, b] } (frações; folga negativa = a foto passa da forma) */
function fotoDe(xml) {
  const id = (/r:embed="([^"]+)"/.exec(xml) || [])[1]; if (!id) return null; const quatro = (re) => { const m = (re.exec(xml) || [''])[0]; return ['l', 't', 'r', 'b'].map((k) => { const v = at(m, k); return v == null ? 0 : parteDe(v); }); };
  return { id, corte: quatro(/<a:srcRect\b[^>]*>/), folga: quatro(/<a:fillRect\b[^>]*>/), lado: /<a:tile\b/.test(xml) };
}
/** o endereço (data:) de cada foto do desenho do SmartArt: rId das ligações do drawingN.xml */
export function fotosDoDesenho(partes, bruto) {
  const rd = relDesenho(partes, bruto), d = rd && alvo(partes, rd); if (!d) return () => null; const rels = texto(partes, d.replace(/([^/]+)$/, '_rels/$1.rels')) || '';
  return (id) => {
    const m = [...rels.matchAll(/<Relationship\b[^>]*>/g)].find((x) => at(x[0], 'Id') === id), t = m && at(m[0], 'Target'); if (!t) return null;
    const nome = t.startsWith('/') ? t.slice(1) : d.replace(/[^/]+$/, '').concat(t).replace(/[^/]+\/\.\.\//g, ''), p = partes.find((x) => x.nome === nome), ext = (/\.(\w+)$/.exec(nome) || [])[1];
    if (p && p.b64 && /^(emf|wmf)$/i.test(ext)) return vistaDaImagem(`data:image/x-${ext.toLowerCase()};base64,${p.b64}`) || null;
    return p && p.b64 && /^(png|jpe?g|gif|webp|bmp)$/i.test(ext) ? `data:image/${/^jpe?g$/i.test(ext) ? 'jpeg' : ext.toLowerCase()};base64,${p.b64}` : null;
  };
}
/** as formas do desenho (EMU convertido para pt): { prst, cam (pontos da custGeom), x, y, w, h, rot, flipH, flipV, fundo, linha, lw, paragrafos, ins, ancora } */
export function lerDesenho(xml, tema = TEMA_OFFICE) {
  const out = [];
  const g = /<dsp:grpSpPr>[\s\S]*?<a:chExt cx="(\d+)" cy="(\d+)"/.exec(xml || '');
  for (const m of (xml || '').matchAll(/<dsp:sp\b([^>]*)>([\s\S]*?)<\/dsp:sp>/g)) {
    const s = m[2], spPr = (/<dsp:spPr>([\s\S]*?)<\/dsp:spPr>/.exec(s) || ['', ''])[1];
    const xf = (/<a:xfrm\b([^>]*)>([\s\S]*?)<\/a:xfrm>/.exec(spPr) || ['', '', '']);
    const num = (re, t = xf[2]) => Number((re.exec(t) || [])[1] || 0) / EMU;
    const f = { modelId: at(m[1], 'modelId'), x: num(/<a:off x="(-?\d+)"/), y: num(/<a:off [^>]*y="(-?\d+)"/), w: num(/<a:ext cx="(\d+)"/), h: num(/<a:ext [^>]*cy="(\d+)"/), rot: Number(at(xf[1], 'rot') || 0) / 60000, flipH: at(xf[1], 'flipH') === '1', flipV: at(xf[1], 'flipV') === '1' };
    f.prst = (/<a:prstGeom prst="(\w+)"/.exec(spPr) || [])[1] || null;
    const adj = /<a:gd name="(adj\d*)" fmla="val (-?\d+)"/g; f.adj = {}; for (const a of spPr.matchAll(adj)) f.adj[a[1]] = Number(a[2]);
    if (/<a:custGeom\b/.test(spPr)) {
      const p = /<a:path\b([^>]*)>([\s\S]*?)<\/a:path>/.exec(spPr), pw = p ? Number(at(p[1], 'w')) || f.w * EMU || 1 : 1, ph = p ? Number(at(p[1], 'h')) || f.h * EMU || 1 : 1; /* v0.6.318 (D-244): o caminho sem medida usa a da forma (as linhas do organograma do Word sumiam) */
      f.cam = p ? [...p[2].matchAll(/<a:(moveTo|lnTo)><a:pt x="(-?\d+)" y="(-?\d+)"\/><\/a:\1>/g)].map((q) => [q[1] === 'moveTo', (Number(q[2]) / pw) * f.w, (Number(q[3]) / ph) * f.h]) : [];
      f.camFecha = p ? /<a:close\/>/.test(p[2]) : false;
      if (p && /<a:(?:cubicBezTo|quadBezTo|arcTo)\b/.test(spPr)) f.livre = spPr.replace(/<a:path\b(?![^>]*\sw=)/g, `<a:path w="${Math.round(f.w * EMU)}" h="${Math.round(f.h * EMU)}"`); /* v0.6.318: as curvas também */
    }
    const semLn = spPr.replace(/<a:ln\b[^>]*?(?:\/>|>[\s\S]*?<\/a:ln>)/, '');
    const est = (/<dsp:style>([\s\S]*?)<\/dsp:style>/.exec(s) || ['', ''])[1];
    if (/<a:noFill\/>/.test(semLn.replace(/<a:xfrm[\s\S]*?<\/a:xfrm>/, ''))) f.fundo = null;
    else if (/<a:blipFill\b/.test(semLn)) { f.fundo = null; f.foto = fotoDe((/<a:blipFill\b[\s\S]*?<\/a:blipFill>/.exec(semLn) || [''])[0]); } /* v0.6.323 (D-284): a foto de fundo da forma */
    else if (/<a:solidFill>/.test(semLn)) f.fundo = cor((/<a:solidFill>[\s\S]*?<\/a:solidFill>/.exec(semLn) || [''])[0], tema);
    else if (/<a:gradFill\b/.test(semLn)) f.fundo = cor((/<a:gs\b[\s\S]*?<\/a:gs>/.exec(semLn) || [''])[0], tema);
    else { const fr = /<a:fillRef idx="(\d+)">([\s\S]*?)<\/a:fillRef>/.exec(est); f.fundo = fr && fr[1] !== '0' ? cor(fr[2], tema) : null; }
    const ln = (/<a:ln\b[^>]*?(?:\/>|>[\s\S]*?<\/a:ln>)/.exec(spPr) || [''])[0];
    if (/<a:noFill\/>/.test(ln)) f.linha = null;
    else if (/<a:solidFill>/.test(ln)) f.linha = cor(ln, tema);
    else { const lr = /<a:lnRef idx="(\d+)">([\s\S]*?)<\/a:lnRef>/.exec(est); f.linha = lr && lr[1] !== '0' ? cor(lr[2], tema) : null; }
    f.lw = ln && at(ln, 'w') ? Number(at(ln, 'w')) / EMU : 1;
    const tx = (/<dsp:txBody>([\s\S]*?)<\/dsp:txBody>/.exec(s) || ['', ''])[1], body = (/<a:bodyPr\b[^>]*>/.exec(tx) || [''])[0];
    { const q = lugarDoTexto(caixaDoXfrm(spPr), caixaDoXfrm((/<dsp:txXfrm\b[\s\S]*?<\/dsp:txXfrm>/.exec(s) || [''])[0])); if (q) f.lugar = q; } /* v0.6.318 (D-246): o texto fica onde o Word pôs (antes, no meio da forma, e de cabeça para baixo na forma virada) */
    f.ancora = at(body, 'anchor') || 't';
    f.ins = ['lIns', 'tIns', 'rIns', 'bIns'].map((k) => (at(body, k) != null ? Number(at(body, k)) / EMU : k[0] === 'l' || k[0] === 'r' ? 7.2 : 3.6));
    const corFonte = cor((/<a:fontRef\b[\s\S]*?<\/a:fontRef>/.exec(est) || [''])[0], tema);
    f.paragrafos = [...tx.matchAll(/<a:p>([\s\S]*?)<\/a:p>|<a:p\/>/g)].map((p) => {
      const c = p[1] || '', pPr = (/<a:pPr\b[^>]*(?:\/>|>[\s\S]*?<\/a:pPr>)/.exec(c) || [''])[0];
      const runs = [...c.matchAll(/<a:r>([\s\S]*?)<\/a:r>/g)].map((r) => { const rPr = (/<a:rPr\b[^>]*(?:\/>|>[\s\S]*?<\/a:rPr>)/.exec(r[1]) || [''])[0]; return { t: desc((/<a:t>([^<]*)<\/a:t>/.exec(r[1]) || ['', ''])[1]), sz: at(rPr, 'sz') ? Number(at(rPr, 'sz')) / 100 : null, cor: cor(rPr, tema) || corFonte, b: at(rPr, 'b') === '1', i: at(rPr, 'i') === '1' }; });
      const end = (/<a:endParaRPr\b[^>]*>/.exec(c) || [''])[0];
      return { algn: at(pPr, 'algn') || 'l', nivel: Number(at(pPr, 'lvl') || 0), bullet: /<a:buChar\b/.test(pPr) ? at((/<a:buChar\b[^>]*>/.exec(pPr) || [''])[0], 'char') : null, runs, sz: at(end, 'sz') ? Number(at(end, 'sz')) / 100 : null };
    });
    out.push(f);
  }
  return { formas: out, base: g ? { w: Number(g[1]) / EMU, h: Number(g[2]) / EMU } : null };
}

/* ---------- as partes no pacote ---------- */
/** grava (ou troca) as 5 partes do SmartArt; antigo = os rIds do SmartArt escolhido (troca os mesmos arquivos). Devolve { partes, relIds } */
export function comSmartArtPartes(partes, x, antigo = null) {
  let novas = partes, rels = texto(novas, RELS) || CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
  const ids = new Set([...rels.matchAll(/\bId="([^"]+)"/g)].map((m) => m[1]));
  const novoId = (p) => { let k = 1; while (ids.has(p + k)) k++; ids.add(p + k); return p + k; };
  const TIPOS = { dm: ['diagramData', 'data', 'application/vnd.openxmlformats-officedocument.drawingml.diagramData+xml'], lo: ['diagramLayout', 'layout', 'application/vnd.openxmlformats-officedocument.drawingml.diagramLayout+xml'], qs: ['diagramQuickStyle', 'quickStyle', 'application/vnd.openxmlformats-officedocument.drawingml.diagramStyle+xml'], cs: ['diagramColors', 'colors', 'application/vnd.openxmlformats-officedocument.drawingml.diagramColors+xml'], dr: ['diagramDrawing', 'drawing', 'application/vnd.ms-office.drawingml.diagramDrawing+xml'] };
  let n = null;
  if (antigo && antigo.dm) { const a = alvo(novas, antigo.dm); const m = a && /data(\d+)\.xml$/.exec(a); if (m) n = m[1]; }
  const nomes = new Set(novas.map((p) => p.nome));
  if (!n) { n = 1; while (nomes.has(`word/diagrams/data${n}.xml`)) n++; }
  const nome = (k) => `word/diagrams/${TIPOS[k][1]}${n}.xml`;
  /* as ligações: novas a cada gravação (a tela desenha de novo quando o trecho muda), apontando para os mesmos arquivos */
  if (antigo) for (const id of Object.values(antigo)) if (id) rels = rels.replace(new RegExp(`<Relationship\\b[^>]*\\bId="${id}"[^>]*/>`), '');
  const rDr = antigo && antigo.dr ? antigo.dr : null;
  if (rDr) rels = rels.replace(new RegExp(`<Relationship\\b[^>]*\\bId="${rDr}"[^>]*/>`), '');
  const relIds = {};
  for (const k of ['dm', 'lo', 'qs', 'cs', 'dr']) {
    relIds[k] = novoId('rIdSa');
    const tipo = k === 'dr' ? 'http://schemas.microsoft.com/office/2007/relationships/diagramDrawing' : `${R_DOC}/${TIPOS[k][0]}`;
    rels = rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${relIds[k]}" Type="${tipo}" Target="diagrams/${TIPOS[k][1]}${n}.xml"/></Relationships>`);
  }
  novas = comParte(novas, RELS, rels);
  let ct = texto(novas, '[Content_Types].xml');
  if (ct) { for (const k of Object.keys(TIPOS)) if (!ct.includes(`/${nome(k)}"`)) ct = ct.replace(/<\/Types>\s*$/, `<Override PartName="/${nome(k)}" ContentType="${TIPOS[k][2]}"/></Types>`); novas = comParte(novas, '[Content_Types].xml', ct); }
  const dados = x.dados.replace(/relId="[^"]*"/, `relId="${relIds.dr}"`);
  novas = comParte(novas, nome('dm'), dados.includes('dsp:dataModelExt') ? dados : dados.replace('</dgm:dataModel>', `<dgm:extLst><a:ext uri="http://schemas.microsoft.com/office/drawing/2008/diagram"><dsp:dataModelExt xmlns:dsp="${NS.dsp}" relId="${relIds.dr}" minVer="http://schemas.openxmlformats.org/drawingml/2006/diagram"/></a:ext></dgm:extLst></dgm:dataModel>`));
  novas = comParte(novas, nome('lo'), x.layout);
  novas = comParte(novas, nome('qs'), x.estilo);
  novas = comParte(novas, nome('cs'), x.cores);
  novas = comParte(novas, nome('dr'), x.desenho);
  return { partes: novas, relIds };
}
/** o rId do desenho de um SmartArt (pela ligação de dentro dos dados, como o Word faz) */
export function relDesenho(partes, bruto) {
  const r = relIdsDe(bruto), d = r && alvo(partes, r.dm), x = d && texto(partes, d);
  return x ? at((/<dsp:dataModelExt\b[^>]*>/.exec(x) || [''])[0], 'relId') : null;
}
/** o estado do SmartArt do trecho: { layout, cores, nos, docId, relIds } (null se as partes faltam) */
export function estadoDe(partes, bruto) {
  const r = relIdsDe(bruto), d = r && alvo(partes, r.dm), x = d && texto(partes, d);
  if (!x) return null;
  return { ...lerDados(x), relIds: { ...r, dr: relDesenho(partes, bruto) } };
}
/** o desenho do SmartArt do trecho (XML do drawingN.xml) */
export function desenhoDe(partes, bruto) {
  const rd = relDesenho(partes, bruto), d = rd && alvo(partes, rd);
  return d ? texto(partes, d) : '';
}
/** o trecho alinhado com o texto, como o Word grava */
export function trechoSmartArt({ relIds, cx, cy, id }) {
  return `<w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${id}" name="Diagrama ${id}"/><wp:cNvGraphicFramePr/>`
    + `<a:graphic xmlns:a="${NS.a}"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/diagram"><dgm:relIds xmlns:dgm="${NS.dgm}" xmlns:r="${R_DOC}" r:dm="${relIds.dm}" r:lo="${relIds.lo}" r:qs="${relIds.qs}" r:cs="${relIds.cs}"/></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
}
/** troca os rIds do trecho (depois de gravar de novo) */
export const comRelIds = (bruto, r) => bruto.replace(/<dgm:relIds\b[^>]*\/>/, (m) => m.replace(/r:dm="[^"]*"/, `r:dm="${r.dm}"`).replace(/r:lo="[^"]*"/, `r:lo="${r.lo}"`).replace(/r:qs="[^"]*"/, `r:qs="${r.qs}"`).replace(/r:cs="[^"]*"/, `r:cs="${r.cs}"`));
/** as 5 partes prontas do estado (W × H em pt) */
export function partesDoEstado(estado, W, H, tema) {
  const formas = formasPara(estado, W, H, tema);
  return { dados: dadosXml({ ...estado, relDesenho: 'rIdSaDr' }), layout: layoutXml(estado.layout), estilo: estiloXml(), cores: coresXml(estado.cores), desenho: desenhoXml(formas, W, H) };
}
