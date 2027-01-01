/* EFCdocs v0.6.0 — configurar página ⇄ .xlsx: margens, papel, orientação, escala, títulos e área de impressão,
   cabeçalho e rodapé, quebras de página e opções (grade, títulos A B C, centralizar). */
import { tag, tags, desescapar, escapar } from './xml.js';
import { normalizarImp, impParaGuardar, cabParaExcel, cabCompleto, PAPEIS, lerIntervalo } from '../impressao.js';
import { letraCol } from '../ref.js'; import { VARIOS, LADOS } from '../cabecalhoPagina.js'; import { extDaFigura, MIME_FIGURA, RX_FIGURA } from '../../nucleo/figuras.js'; import { figuraParaTexto } from './imagensXlsx.js';

const pol = (cm) => Math.round((cm / 2.54) * 10000) / 10000;
const cmDe = (p) => Math.round(+p * 2.54 * 100) / 100;
const nomeAba = (n) => "'" + String(n).replace(/'/g, "''") + "'";

/** Pedaços do XML da aba (na ordem que o Excel pede) e os nomes definidos (área e títulos). */
export function gravarImpressaoAba(imp0, nomeA) {
  const guarda = impParaGuardar(imp0);
  const imp = normalizarImp(imp0);
  const m = imp.marg;
  const out = { sheetPr: '', printOptions: '', margens: '', pageSetup: '', headerFooter: '', quebras: '', nomes: [] };
  out.margens = `<pageMargins left="${pol(m.l)}" right="${pol(m.r)}" top="${pol(m.t)}" bottom="${pol(m.b)}" header="${pol(m.cab)}" footer="${pol(m.rod)}"/>`;
  if (!guarda) { out.margens = '<pageMargins left="0.7" right="0.7" top="0.75" bottom="0.75" header="0.3" footer="0.3"/>'; return out; }
  if (imp.vx && JSON.stringify(normalizarImp({ ...imp, marg: undefined })) === JSON.stringify(normalizarImp({ vx: 1, cab: {}, rod: {} }))) { out.headerFooter = '<headerFooter/>'; return out; } /* D-311: volta como veio; o vazio diz ao app que não tem rodapé */
  const po = [imp.centH ? ' horizontalCentered="1"' : '', imp.centV ? ' verticalCentered="1"' : '', imp.titulos ? ' headings="1"' : '', imp.grade ? ' gridLines="1"' : ''].join('');
  if (po) out.printOptions = `<printOptions${po}/>`;
  const e = imp.escala;
  let esc = '';
  if (e.modo === 'pct') esc = ` scale="${Math.round(e.pct)}"`;
  else if (e.modo !== 'nenhum') {
    const [w, h] = e.modo === 'pagina' ? [1, 1] : e.modo === 'colunas' ? [1, 0] : e.modo === 'linhas' ? [0, 1] : [e.largura, e.altura];
    esc = ` fitToWidth="${w}" fitToHeight="${h}"`;
    out.sheetPr = '<pageSetUpPr fitToPage="1"/>';
  }
  out.pageSetup = `<pageSetup paperSize="${PAPEIS[imp.papel].xl}"${esc}${imp.ordem === 'lado' ? ' pageOrder="overThenDown"' : ''}${imp.num1 != null ? ` firstPageNumber="${imp.num1}" useFirstPageNumber="1"` : ''} orientation="${imp.orient === 'paisagem' ? 'landscape' : 'portrait'}"/>`;
  /* v0.6.292: primeira página diferente e páginas pares diferentes; a ordem dos pedaços é a do Excel */
  const p1 = imp.cab1 || imp.rod1, pP = imp.cabP || imp.rodP, el = (q, nome) => { const t = q ? cabParaExcel(q) : ''; return t ? `<${nome}>${escapar(t)}</${nome}>` : ''; };
  const hf = el(imp.cab, 'oddHeader') + el(imp.rod, 'oddFooter') + (pP ? el(imp.cabP, 'evenHeader') + el(imp.rodP, 'evenFooter') : '') + (p1 ? el(imp.cab1, 'firstHeader') + el(imp.rod1, 'firstFooter') : '');
  if (hf || p1 || pP) out.headerFooter = `<headerFooter${pP ? ' differentOddEven="1"' : ''}${p1 ? ' differentFirst="1"' : ''}>${hf}</headerFooter>`;
  out.figuras = figurasDoCR(imp);
  if (imp.qL.length) out.quebras += `<rowBreaks count="${imp.qL.length}" manualBreakCount="${imp.qL.length}">${imp.qL.map((l) => `<brk id="${l}" max="16383" man="1"/>`).join('')}</rowBreaks>`;
  if (imp.qC.length) out.quebras += `<colBreaks count="${imp.qC.length}" manualBreakCount="${imp.qC.length}">${imp.qC.map((c) => `<brk id="${c}" max="1048575" man="1"/>`).join('')}</colBreaks>`;
  const areas = imp.area.split(/[;,]/).filter(Boolean);
  if (areas.length && areas.every((x) => /^[A-Z]+\d+(:[A-Z]+\d+)?$/.test(x))) {
    const dol = (r) => r.replace(/^([A-Z]+)(\d+)$/, '$$$1$$$2');
    out.nomes.push({ nome: '_xlnm.Print_Area', ref: areas.map((x) => { const [a, b = a] = x.split(':'); return `${nomeAba(nomeA)}!${dol(a)}:${dol(b)}`; }).join(',') });
  }
  const tl = lerIntervalo(imp.titLin, 'l'), tc = lerIntervalo(imp.titCol, 'c');
  const partes = [];
  if (tc) partes.push(`${nomeAba(nomeA)}!$${letraCol(tc.a)}:$${letraCol(tc.b)}`);
  if (tl) partes.push(`${nomeAba(nomeA)}!$${tl.a + 1}:$${tl.b + 1}`);
  if (partes.length) out.nomes.push({ nome: '_xlnm.Print_Titles', ref: partes.join(',') });
  return out;
}

/** Lê a configuração de página da aba. cab = XML antes de sheetData, resto = XML depois; defs = { area, titulos } dos nomes definidos. */
export function lerImpressaoAba(cab, resto, defs = {}, doApp = true) {
  const x = {};
  const po = tag(resto, 'printOptions');
  if (po) { const s = (k) => po.a[k] === '1' || po.a[k] === 'true'; x.centH = s('horizontalCentered'); x.centV = s('verticalCentered'); x.titulos = s('headings'); x.grade = s('gridLines'); }
  const pm = tag(resto, 'pageMargins');
  if (pm) x.marg = { l: cmDe(pm.a.left ?? 0.7), r: cmDe(pm.a.right ?? 0.7), t: cmDe(pm.a.top ?? 0.75), b: cmDe(pm.a.bottom ?? 0.75), cab: cmDe(pm.a.header ?? 0.3), rod: cmDe(pm.a.footer ?? 0.3) };
  const ps = tag(resto, 'pageSetup');
  if (ps) {
    x.orient = ps.a.orientation === 'landscape' ? 'paisagem' : 'retrato';
    const pp = Object.entries(PAPEIS).find(([, p]) => String(p.xl) === String(ps.a.paperSize || '9'));
    x.papel = pp ? pp[0] : 'A4';
    if (ps.a.pageOrder === 'overThenDown') x.ordem = 'lado';
    if (/^(1|true)$/.test(ps.a.useFirstPageNumber || '') && +ps.a.firstPageNumber >= 0) x.num1 = +ps.a.firstPageNumber;
    const ajusta = /<pageSetUpPr\b[^>]*fitToPage="(1|true)"/.test(cab);
    if (ajusta) {
      const w = ps.a.fitToWidth != null ? +ps.a.fitToWidth : 1, h = ps.a.fitToHeight != null ? +ps.a.fitToHeight : 1;
      x.escala = { modo: w === 1 && h === 1 ? 'pagina' : w === 1 && h === 0 ? 'colunas' : w === 0 && h === 1 ? 'linhas' : 'paginas', largura: w, altura: h, pct: 100 };
    } else if (ps.a.scale && +ps.a.scale !== 100) x.escala = { modo: 'pct', pct: +ps.a.scale };
  }
  const hf = tag(resto, 'headerFooter');
  if (hf) {
    const le = (nome) => { const t = tag(hf.dentro, nome); return cabCompleto(t ? desescapar(t.dentro) : ''); }, sim = (v) => v === '1' || v === 'true';
    x.cab = le('oddHeader'); x.rod = le('oddFooter');
    if (sim(hf.a.differentFirst)) { x.cab1 = le('firstHeader'); x.rod1 = le('firstFooter'); }
    if (sim(hf.a.differentOddEven)) { x.cabP = le('evenHeader'); x.rodP = le('evenFooter'); }
  } else { x.cab = { e: '', c: '', d: '' }; x.rod = { e: '', c: '', d: '' }; }
  const qb = (nome) => { const t = tag(resto, nome); return t ? tags(t.dentro, 'brk').filter((b) => b.a.man === '1' || b.a.man === 'true').map((b) => +b.a.id).filter((v) => v > 0) : []; };
  x.qL = qb('rowBreaks'); x.qC = qb('colBreaks');
  if (defs.area) x.area = defs.area;
  if (defs.titLin) x.titLin = defs.titLin;
  if (defs.titCol) x.titCol = defs.titCol;
  if (!po && !ps && !(hf && hf.dentro) && !defs.area && !defs.titLin && !defs.titCol && !x.qL.length && !x.qC.length) { if (doApp && !hf) return undefined; x.vx = 1; } /* v0.6.328 (D-311): aba do Excel sem configuração de página: sem o "Página 1 de 1" que é do app, e com as margens dela */
  return impParaGuardar(x);
}

/** Nomes _xlnm.Print_Area / Print_Titles → { area, titLin, titCol } (o que der para usar; várias áreas ficam 'A1:B9;D1:E9'). */
export function lerNomesImpressao(nome, ref) {
  const t = desescapar(ref || '').replace(/\$/g, '');
  const partes = t.split(',').map((p) => p.trim().replace(/^.*!/, ''));
  if (/Print_Area/i.test(nome)) { const bons = partes.filter((p) => /^[A-Z]+\d+(:[A-Z]+\d+)?$/i.test(p)), t2 = bons.join(';').toUpperCase(); return bons.length && t2.length <= 600 ? { area: t2, varias: bons.length < partes.length } : bons.length ? { area: bons[0].toUpperCase(), varias: true } : {}; }
  const out = {};
  for (const p of partes) {
    if (/^\d+:\d+$/.test(p)) out.titLin = p;
    else if (/^[A-Z]+:[A-Z]+$/i.test(p)) out.titCol = p.toUpperCase();
  }
  return out;
}

/* ---------- v0.6.292: figuras do cabeçalho e do rodapé (&G): um desenho antigo (VML) só delas ---------- */
const LADO_VML = { e: 'L', c: 'C', d: 'R' }, QUAL = [['', 'cab', 'rod'], ['EVEN', 'cabP', 'rodP'], ['FIRST', 'cab1', 'rod1']];
function figurasDoCR(imp) {
  const out = [];
  for (const [suf, ...ks] of QUAL) ks.forEach((k, i) => { const q = imp[k]; for (const l of LADOS) if (q && q.img && q.img[l] && /&\[Imagem\]/i.test(q[l])) out.push({ id: LADO_VML[l] + (i ? 'F' : 'H') + suf, im: q.img[l] }); });
  return out;
}
const deB64 = (b64) => { const s = atob(b64), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
/** As partes do desenho das figuras da aba ia (0 a n-1): [{ nome, dados }] e as extensões usadas. */
export function partesDasFiguras(figs, ia) {
  const usadas = [], rels = [], formas = [];
  figs.forEach((f, i) => {
    const m = RX_FIGURA.exec(f.im.src); if (!m) return;
    let u = usadas.find((x) => x.src === f.im.src); if (!u) { const ext = extDaFigura(m[1]); u = { src: f.im.src, ext, n: usadas.length + 1, nome: `xl/media/imageHF${ia + 1}_${usadas.length + 1}.${ext}`, dados: deB64(m[2]) }; usadas.push(u); rels.push(`<Relationship Id="rId${u.n}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/imageHF${ia + 1}_${u.n}.${ext}"/>`); }
    const pt = (v) => Math.round(v * 100) / 100;
    formas.push(`<v:shape id="${f.id}" o:spid="_x0000_s${(ia + 1) * 1024 + 900 + i}" type="#_x0000_t75" style="position:absolute;margin-left:0;margin-top:0;width:${pt(f.im.w)}pt;height:${pt(f.im.h)}pt;z-index:${i + 1}"><v:imagedata o:relid="rId${u.n}" o:title="figura${i + 1}"/><o:lock v:ext="edit" rotation="t"/></v:shape>`);
  });
  if (!formas.length) return null;
  const vml = `<xml xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel"><o:shapelayout v:ext="edit"><o:idmap v:ext="edit" data="${ia + 1}"/></o:shapelayout><v:shapetype id="_x0000_t75" coordsize="21600,21600" o:spt="75" o:preferrelative="t" path="m@4@5l@4@11@9@11@9@5xe" filled="f" stroked="f"><v:stroke joinstyle="miter"/><v:formulas><v:f eqn="if lineDrawn pixelLineWidth 0"/><v:f eqn="sum @0 1 0"/><v:f eqn="sum 0 0 @1"/><v:f eqn="prod @2 1 2"/><v:f eqn="prod @3 21600 pixelWidth"/><v:f eqn="prod @3 21600 pixelHeight"/><v:f eqn="sum @0 0 1"/><v:f eqn="prod @6 1 2"/><v:f eqn="prod @7 21600 pixelWidth"/><v:f eqn="sum @8 21600 0"/><v:f eqn="prod @7 21600 pixelHeight"/><v:f eqn="sum @10 21600 0"/></v:formulas><v:path o:extrusionok="f" gradientshapeok="t" o:connecttype="rect"/><o:lock v:ext="edit" aspectratio="t"/></v:shapetype>${formas.join('')}</xml>`;
  return { exts: usadas.map((u) => u.ext), partes: [{ nome: `xl/drawings/vmlDrawingHF${ia + 1}.vml`, dados: vml }, { nome: `xl/drawings/_rels/vmlDrawingHF${ia + 1}.vml.rels`, dados: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${rels.join('')}</Relationships>` }, ...usadas.map((u) => ({ nome: u.nome, dados: u.dados }))] };
}
/** Lê as figuras do cabeçalho e do rodapé para dentro de imp. zip, rels da aba e o XML depois das células. Devolve quantos arquivos de figura usou. */
export async function lerFigurasDoCR(zip, rels, resto, imp, lerRels) {
  const m = /<legacyDrawingHF\b[^>]*r:id="([^"]+)"/.exec(resto), r = m && rels && rels.get(m[1]); if (!r || !imp) return 0;
  const vml = (await zip.texto(r.alvo)) || '', rv = await lerRels(zip, r.alvo), usadas = new Set();
  for (const [, at, dentro] of vml.matchAll(/<v:shape\b([^>]*)>([\s\S]*?)<\/v:shape>/g)) {
    const id = /\bid=["']([LCR])([HF])(EVEN|FIRST)?["']/.exec(at), est = (/style=(["'])([\s\S]*?)\1/.exec(at) || [])[2] || '', rid = /<v:imagedata\b[^>]*o:relid=["']([^"']+)["']/.exec(dentro), alvo = id && rid && rv.get(rid[1]); if (!alvo || !alvo.alvo) continue;
    const q = imp[(id[2] === 'H' ? 'cab' : 'rod') + (id[3] === 'EVEN' ? 'P' : id[3] === 'FIRST' ? '1' : '')], l = { L: 'e', C: 'c', R: 'd' }[id[1]]; if (!q || !/&\[Imagem\]/i.test(q[l] || '')) continue;
    const med = (n) => { const k = new RegExp(`(?:^|;)\\s*${n}:\\s*([\\d.]+)(pt|px|in|cm|mm)?`).exec(est); return k ? +k[1] * ({ px: 0.75, in: 72, cm: 72 / 2.54, mm: 7.2 / 2.54 }[k[2]] || 1) : 0; };
    const mime = MIME_FIGURA[alvo.alvo.slice(alvo.alvo.lastIndexOf('.') + 1).toLowerCase()], bytes = mime && await zip.bytes(alvo.alvo), src = bytes && await figuraParaTexto(bytes, mime); if (!src) continue;
    q.img = { ...q.img, [l]: { src, w: med('width') || 72, h: med('height') || 72 } }; usadas.add(alvo.alvo);
  }
  return usadas.size;
}
