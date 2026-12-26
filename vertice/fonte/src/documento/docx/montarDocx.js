/* Vértice Docs v0.6.274 (0.8.70) — o que os leitores de outros formatos (.rtf, .odt, página da web, Word 2003 XML, .txt) têm em comum: as
   propriedades de letra e de parágrafo viram o XML do Word (só o que difere do estilo), a tabela com colunas de larguras diferentes, e o pacote
   .docx pronto para o lerDocx de sempre. Sem tela e sem biblioteca. */
import { criarZip } from '../../planilha/xlsx/zip.js';

export const NSW = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w10="urn:schemas-microsoft-com:office:word"';
export const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
export const esc = (t) => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/[\ud800-\udbff](?![\udc00-\udfff])|(?<![\ud800-\udbff])[\udc00-\udfff]/g, '\ufffd').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n0 = (v, a = -31680, b = 31680) => Math.max(a, Math.min(b, Math.round(Number(v) || 0)));

/* ---------- letra: { f, tam (pt), b, i, cv, vs, st, dst, som, cont, ocul, cor, esp, esc, alt, real, u, uc, fundo, sobe, lang, est } ---------- */
const LIGA = (n) => (v) => `<w:${n}${v ? '' : ' w:val="0"'}/>`;
const LETRA = [
  ['est', (v) => (v ? `<w:rStyle w:val="${esc(v)}"/>` : '')], ['f', (v) => (v ? `<w:rFonts w:ascii="${esc(v)}" w:hAnsi="${esc(v)}" w:cs="${esc(v)}" w:eastAsia="${esc(v)}"/>` : '')], ['b', LIGA('b')], ['i', LIGA('i')], ['cv', LIGA('caps')], ['vs', LIGA('smallCaps')], ['st', LIGA('strike')], ['dst', LIGA('dstrike')],
  ['cont', LIGA('outline')], ['som', LIGA('shadow')], ['ocul', LIGA('vanish')], ['cor', (v) => `<w:color w:val="${v || 'auto'}"/>`], ['esp', (v) => `<w:spacing w:val="${n0(v)}"/>`], ['esc', (v) => `<w:w w:val="${n0(v || 100, 1, 600)}"/>`], ['alt', (v) => `<w:position w:val="${n0(v)}"/>`],
  ['tam', (v) => { const x = Math.max(2, Math.min(3276, Math.round((v || 12) * 2))); return `<w:sz w:val="${x}"/><w:szCs w:val="${x}"/>`; }], ['real', (v) => `<w:highlight w:val="${v || 'none'}"/>`], ['u', (v, o) => `<w:u w:val="${v || 'none'}"${v && o.uc ? ` w:color="${o.uc}"` : ''}/>`],
  ['fundo', (v) => `<w:shd w:val="clear" w:color="auto" w:fill="${v || 'auto'}"/>`], ['sobe', (v) => `<w:vertAlign w:val="${v > 0 ? 'superscript' : v < 0 ? 'subscript' : 'baseline'}"/>`], ['lang', (v) => (v ? `<w:lang w:val="${esc(v)}"/>` : '')],
];
/** o que p tem de diferente de base (o estilo), na ordem do Word */
export const rPrDe = (p, base = {}) => { let x = ''; for (const [k, fn] of LETRA) if ((p[k] || 0) !== (base[k] || 0)) x += fn(p[k], p); return x; };

/* ---------- parágrafo: { est, junto, inteiro, pag, viuva, num: {id, n}, bordas: {t,l,b,r,entre}, fundo, tabs: [{pos, al, guia}], antes, depois, linha, regra, esq, dir, prim, semEsp, jc, nivel } (medidas em twips) ---------- */
const BORDAS_P = [['t', 'top'], ['l', 'left'], ['b', 'bottom'], ['r', 'right'], ['entre', 'between']];
export const bordaXml = (nome, b) => `<w:${nome} w:val="${b && b.t ? b.t : 'nil'}"${b && b.t ? ` w:sz="${Math.max(2, Math.min(96, Math.round(b.w || 4)))}" w:space="${Math.min(31, Math.round(b.e || 0))}" w:color="${b.c || 'auto'}"` : ''}/>`;
const tabsXml = (t, b) => { const l = [...(b || []).filter((x) => !(t || []).some((y) => y.pos === x.pos)).map((x) => ({ ...x, al: 'clear' })), ...(t || [])].sort((x, y) => x.pos - y.pos); return l.length ? `<w:tabs>${l.map((x) => `<w:tab w:val="${x.al || 'left'}"${x.guia ? ` w:leader="${x.guia}"` : ''} w:pos="${n0(x.pos)}"/>`).join('')}</w:tabs>` : ''; };
const igual = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);
export function pPrDe(p, base = {}, { rp = '', sect = '' } = {}) {
  const d = (...ks) => ks.some((k) => (p[k] || 0) !== (base[k] || 0)); let x = p.est ? `<w:pStyle w:val="${esc(p.est)}"/>` : '';
  if (d('junto')) x += LIGA('keepNext')(p.junto); if (d('inteiro')) x += LIGA('keepLines')(p.inteiro); if (d('pag')) x += LIGA('pageBreakBefore')(p.pag); if (p.moldura) x += p.moldura; if (p.viuva === 0 && base.viuva !== 0) x += '<w:widowControl w:val="0"/>';
  if (!igual(p.num, base.num)) x += p.num ? `<w:numPr><w:ilvl w:val="${p.num.n || 0}"/><w:numId w:val="${p.num.id}"/></w:numPr>` : '<w:numPr><w:numId w:val="0"/></w:numPr>';
  if (!igual(p.bordas, base.bordas)) x += `<w:pBdr>${BORDAS_P.filter(([k]) => (p.bordas && p.bordas[k]) || (base.bordas && base.bordas[k])).map(([k, n]) => bordaXml(n, p.bordas && p.bordas[k])).join('')}</w:pBdr>`;
  if (d('fundo')) x += `<w:shd w:val="clear" w:color="auto" w:fill="${p.fundo || 'auto'}"/>`; if (!igual(p.tabs, base.tabs)) x += tabsXml(p.tabs, base.tabs); if (d('bidi')) x += LIGA('bidi')(p.bidi);
  if (d('antes', 'depois', 'linha', 'regra')) x += `<w:spacing w:before="${n0(p.antes, 0)}" w:after="${n0(p.depois, 0)}" w:line="${n0(p.linha || 240, 1)}" w:lineRule="${p.linha ? p.regra || 'auto' : 'auto'}"/>`;
  if (d('esq', 'dir', 'prim')) x += `<w:ind w:left="${n0(p.esq)}" w:right="${n0(p.dir)}"${p.prim < 0 ? ` w:hanging="${n0(-p.prim)}"` : ` w:firstLine="${n0(p.prim)}"`}/>`; if (d('semEsp')) x += LIGA('contextualSpacing')(p.semEsp);
  if (d('jc')) x += `<w:jc w:val="${p.jc || 'left'}"/>`; if (d('nivel')) x += `<w:outlineLvl w:val="${p.nivel ? p.nivel - 1 : 9}"/>`;
  x += (rp ? `<w:rPr>${rp}</w:rPr>` : '') + sect; return x ? `<w:pPr>${x}</w:pPr>` : '';
}

/** um trecho de texto: a tabulação e a quebra de linha viram o que são */
export const trecho = (t, rp = '') => { if (!t) return ''; let x = ''; for (const s of t.split(/(\t|\n|\u000b)/)) if (s) x += s === '\t' ? '<w:tab/>' : s === '\n' || s === '\u000b' ? '<w:br/>' : `<w:t xml:space="preserve">${esc(s)}</w:t>`; return `<w:r>${rp ? `<w:rPr>${rp}</w:rPr>` : ''}${x}</w:r>`; };
/** campo do Word com a instrução e o resultado (XML de trechos) */
export const campo = (instr, res, rp = '') => { const r = (x) => `<w:r>${rp ? `<w:rPr>${rp}</w:rPr>` : ''}${x}</w:r>`; return r('<w:fldChar w:fldCharType="begin"/>') + r(`<w:instrText xml:space="preserve">${esc(instr)}</w:instrText>`) + r('<w:fldChar w:fldCharType="separate"/>') + (res || r('<w:t></w:t>')) + r('<w:fldChar w:fldCharType="end"/>'); };

/* ---------- tabela: linhas = [{ cels: [{ x (twips da beirada direita), xml, bordas, fundo, va, junta: 'h1'|'h', vm: 'restart'|'segue', vao }], ini, alt, exato, cab }], op = { jc, margens, larg } ---------- */
export function tabelaXml(linhas, op = {}) {
  const g = new Set(); for (const l of linhas) { g.add(l.ini || 0); let a = l.ini || 0; for (const c of l.cels) { c.x = Math.max(c.x, a + 20); a = c.x; g.add(c.x); } }
  const gr = [...g].sort((a, b) => a - b).filter((y, i, a) => !i || y - a[i - 1] > 15), idx = (y) => { let m = 0; for (let i = 1; i < gr.length; i++) if (Math.abs(gr[i] - y) < Math.abs(gr[m] - y)) m = i; return m; }, mg = op.margens || { l: 108, r: 108 };
  let x = `<w:tbl><w:tblPr><w:tblW w:w="${gr[gr.length - 1] - gr[0]}" w:type="dxa"/>${op.jc ? `<w:jc w:val="${op.jc}"/>` : `<w:tblInd w:w="${n0(gr[0] + (op.recuo || 0))}" w:type="dxa"/>`}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="${n0(mg.l, 0)}" w:type="dxa"/><w:right w:w="${n0(mg.r, 0)}" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${gr.slice(1).map((y, i) => `<w:gridCol w:w="${y - gr[i]}"/>`).join('')}</w:tblGrid>`;
  for (const l of linhas) {
    let a = idx(l.ini || 0), cels = ''; const antes = a;
    for (let j = 0; j < l.cels.length; j++) {
      const c = l.cels[j]; let fim = j; if (c.junta === 'h') continue; while (l.cels[fim + 1] && l.cels[fim + 1].junta === 'h') fim++;
      const z = Math.max(a + 1, idx(l.cels[fim].x)), b = c.bordas; if (a >= gr.length - 1) break;
      cels += `<w:tc><w:tcPr><w:tcW w:w="${gr[Math.min(z, gr.length - 1)] - gr[a]}" w:type="dxa"/>${z - a > 1 ? `<w:gridSpan w:val="${z - a}"/>` : ''}${c.vm ? `<w:vMerge${c.vm === 'restart' ? ' w:val="restart"' : ''}/>` : ''}${b ? `<w:tcBorders>${[['t', 'top'], ['l', 'left'], ['b', 'bottom'], ['r', 'right']].filter(([k]) => b[k]).map(([k, n]) => bordaXml(n, b[k])).join('')}</w:tcBorders>` : ''}${c.fundo ? `<w:shd w:val="clear" w:color="auto" w:fill="${c.fundo}"/>` : ''}${c.va ? `<w:vAlign w:val="${c.va}"/>` : ''}</w:tcPr>${/<\/w:p>$|<w:p\/>$/.test(c.xml || '') ? c.xml : (c.xml || '') + '<w:p/>'}</w:tc>`; a = z;
    }
    const sobra = gr.length - 1 - a, tr = `${antes ? `<w:gridBefore w:val="${antes}"/>` : ''}${sobra > 0 ? `<w:gridAfter w:val="${sobra}"/>` : ''}${l.alt ? `<w:trHeight w:val="${n0(l.alt, 0)}"${l.exato ? ' w:hRule="exact"' : ''}/>` : ''}${l.cab ? '<w:tblHeader/>' : ''}`; x += `<w:tr>${tr ? `<w:trPr>${tr}</w:trPr>` : ''}${cels || '<w:tc><w:p/></w:tc>'}</w:tr>`;
  }
  return x + '</w:tbl>';
}

/* ---------- foto ---------- */
const TIPO_FOTO = { png: 'image/png', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp', emf: 'image/x-emf', wmf: 'image/x-wmf', tiff: 'image/tiff', svg: 'image/svg+xml' };
/** o tipo e o tamanho (px e pontos por polegada) da foto pelos bytes, ou null */
export function lerFoto(b) {
  if (!b || b.length < 26) return null; const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  if (v.getUint32(0) === 0x89504e47) { let dpi = 96; for (let p = 8; p + 12 < b.length;) { const n = v.getUint32(p), t = v.getUint32(p + 4); if (t === 0x70485973 && b[p + 16] === 1) dpi = v.getUint32(p + 8) * 0.0254; if (t === 0x49444154 || n > b.length) break; p += 12 + n; } return { t: 'png', w: v.getUint32(16), h: v.getUint32(20), dpi }; }
  if (b[0] === 0xff && b[1] === 0xd8) { let dpi = 96; for (let p = 2; p + 9 < b.length;) { if (b[p] !== 0xff) { p++; continue; } const m = b[p + 1]; if (m === 0xff || m === 1 || (m >= 0xd0 && m <= 0xd8)) { p += m === 0xff ? 1 : 2; continue; } if (m === 0xe0 && b[p + 4] === 0x4a && p + 16 < b.length) { const u = b[p + 11], d = v.getUint16(p + 12); if (u && d > 1) dpi = u === 2 ? d * 2.54 : d; } if (m >= 0xc0 && m <= 0xcf && m !== 0xc4 && m !== 0xc8 && m !== 0xcc) return { t: 'jpeg', w: v.getUint16(p + 7), h: v.getUint16(p + 5), dpi }; p += 2 + v.getUint16(p + 2); } return null; }
  if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return { t: 'gif', w: v.getUint16(6, true), h: v.getUint16(8, true), dpi: 96 }; if (b[0] === 0x42 && b[1] === 0x4d) return { t: 'bmp', w: Math.abs(v.getInt32(18, true)), h: Math.abs(v.getInt32(22, true)), dpi: 96 };
  if (v.getUint32(0, true) === 1 && b.length > 44 && v.getUint32(40, true) === 0x464d4520) return { t: 'emf', w: Math.abs(v.getInt32(32, true) - v.getInt32(24, true)), h: Math.abs(v.getInt32(36, true) - v.getInt32(28, true)), dpi: 2540 };
  if (v.getUint32(0, true) === 0x9ac6cdd7) return { t: 'wmf', w: Math.abs(v.getInt16(10, true) - v.getInt16(6, true)), h: Math.abs(v.getInt16(12, true) - v.getInt16(8, true)), dpi: v.getUint16(14, true) || 1440 };
  if (/^\s*(?:<\?xml[^>]*>\s*)?(?:<!--[\s\S]*?-->\s*)?(?:<!DOCTYPE[^>]*>\s*)?<svg\b/.test(new TextDecoder().decode(b.subarray(0, 600)))) return { t: 'svg', w: 300, h: 150, dpi: 96 };
  return null;
}
/** guarda as fotos do documento: por(bytes, w pt, h pt, op) → o XML do trecho na linha do texto (ou '' se não é foto que dê para mostrar) */
export function criarFotos() {
  const l = []; const guardar = (b) => { const f = lerFoto(b); if (!f || !f.w || !f.h) return null; let i = l.findIndex((x) => x.b === b || (x.b.length === b.length && x.b.every((y, k) => y === b[k]))); if (i < 0) { l.push({ b, f, nome: `image${l.length + 1}.${f.t}` }); i = l.length - 1; } return { ...f, rId: `rImg${i + 1}` }; };
  return { l, guardar, por(b, w, h, { alt = '', corte = '', rp = '' } = {}) {
    const f = guardar(b); if (!f) return ''; const W0 = (f.w * 72) / f.dpi, H0 = (f.h * 72) / f.dpi; if (!(w > 0) && !(h > 0)) { w = W0; h = H0; } else if (!(w > 0)) w = (h * W0) / H0; else if (!(h > 0)) h = (w * H0) / W0; const n = 7000 + (this.id = (this.id || 0) + 1), cx = Math.round(Math.min(w, 1500) * 12700), cy = Math.round(Math.min(h, 1500) * 12700);
    return `<w:r>${rp ? `<w:rPr>${rp}</w:rPr>` : ''}<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${n}" name="Imagem ${n - 7000}" descr="${esc(alt)}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${n}" name="Imagem ${n - 7000}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${f.rId}"/>${corte}<a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  } };
}

/* ---------- seção e pacote ---------- */
export const sectXml = (s) => `<w:sectPr>${(s.refs || []).map(([tag, tipo, id]) => `<w:${tag}Reference w:type="${tipo}" r:id="${id}"/>`).join('')}<w:type w:val="${s.tipo || 'nextPage'}"/><w:pgSz w:w="${n0(s.w || 11906, 500)}" w:h="${n0(s.h || 16838, 500)}"${s.deitada ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${n0(s.t ?? 1417, 0)}" w:right="${n0(s.r ?? 1701, 0)}" w:bottom="${n0(s.b ?? 1417, 0)}" w:left="${n0(s.l ?? 1701, 0)}" w:header="${n0(s.hd ?? 708, 0)}" w:footer="${n0(s.ft ?? 708, 0)}" w:gutter="${n0(s.g || 0, 0)}"/>${s.pg != null ? `<w:pgNumType w:start="${s.pg}"/>` : ''}${s.col > 1 ? `<w:cols w:num="${Math.min(12, s.col)}" w:space="${n0(s.colv || 720, 0)}"${s.colr ? ' w:sep="1"' : ''}/>` : ''}${s.primeira ? '<w:titlePg/>' : ''}</w:sectPr>`;
/** d = { corpo (com a última seção no fim), estilos, listas, cabs: [{ id, tag: 'header'|'footer', x }], notas: [xml], fim: [xml], coments: [{ autor, ini, data, x }], fotos (criarFotos), pares } → bytes do .docx */
/** os desenhos que os leitores escrevem em VML entram já no formato do Word de hoje (o Word e o LibreOffice mostram igual); o que não dá fica em VML */
export function semVml(x, V) {
  if (!V || !x || !x.includes('<w:r><w:pict>')) return x; let s = '', i = 0; for (;;) { const a = x.indexOf('<w:r><w:pict>', i); if (a < 0) break; let p = 0, k = a + 5; for (;;) { const q = x.indexOf('w:pict>', k); if (q < 0) return s + x.slice(i); p += x[q - 1] === '/' ? -1 : 1; k = q + 7; if (!p) break; } if (!x.startsWith('</w:r>', k)) { s += x.slice(i, k); i = k; continue; } const b = x.slice(a, k + 6); s += x.slice(i, a) + (V.vmlParaEditar(b) || b); i = k + 6; } return s + x.slice(i);
}
export async function pacote(d) {
  const partesTx = [d.corpo, ...(d.cabs || []).map((c) => c.x), ...(d.notas || []), ...(d.fim || [])]; if (partesTx.some((x) => x && x.includes('<w:pict>'))) { const V = await import('../vmlDesenho.js'); d = { ...d, corpo: semVml(d.corpo, V), cabs: (d.cabs || []).map((c) => ({ ...c, x: semVml(c.x, V) })), notas: (d.notas || []).map((x) => semVml(x, V)), fim: (d.fim || []).map((x) => semVml(x, V)) }; }
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', rel = (l) => `${CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${l}</Relationships>`, extras = [], ct = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
  for (const [tag, l] of [['footnote', d.notas], ['endnote', d.fim]]) if (l && l.length) extras.push({ nome: tag + 's.xml', tag: tag + 's', x: `<w:${tag} w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:${tag}><w:${tag} w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:${tag}>` + l.map((x, k) => `<w:${tag} w:id="${k + 1}">${x || '<w:p/>'}</w:${tag}>`).join('') });
  if (d.coments && d.coments.length) extras.push({ nome: 'comments.xml', tag: 'comments', x: d.coments.map((c, k) => `<w:comment w:id="${k}" w:author="${esc(c.autor || 'Autor')}" w:initials="${esc(c.ini || '')}"${c.data ? ` w:date="${c.data}"` : ''}>${c.x || '<w:p/>'}</w:comment>`).join('') });
  const fotos = (d.fotos && d.fotos.l) || [], rF = fotos.map((m, k) => `<Relationship Id="rImg${k + 1}" Type="${R}/image" Target="media/${m.nome}"/>`).join(''), cabs = d.cabs || [], raiz = { header: 'hdr', footer: 'ftr' }, comRel = (nome, x) => (/"rImg\d+"/.test(x) ? [{ nome: `word/_rels/${nome}.rels`, dados: rel(rF) }] : []);
  const conf = `<w:settings ${NSW}>${d.pares ? '<w:evenAndOddHeaders/>' : ''}<w:defaultTabStop w:val="${n0(d.tab || 708, 100)}"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>`;
  return criarZip([
    { nome: '[Content_Types].xml', dados: `${CAB}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${[...new Set(fotos.map((m) => m.f.t))].map((t) => `<Default Extension="${t}" ContentType="${TIPO_FOTO[t]}"/>`).join('')}${extras.map((c) => `<Override PartName="/word/${c.nome}" ContentType="${ct}${c.tag}+xml"/>`).join('')}<Override PartName="/word/document.xml" ContentType="${ct}document.main+xml"/><Override PartName="/word/styles.xml" ContentType="${ct}styles+xml"/><Override PartName="/word/settings.xml" ContentType="${ct}settings+xml"/>${d.listas ? `<Override PartName="/word/numbering.xml" ContentType="${ct}numbering+xml"/>` : ''}${cabs.map((c) => `<Override PartName="/word/${c.id}.xml" ContentType="${ct}${c.tag}+xml"/>`).join('')}</Types>` },
    { nome: '_rels/.rels', dados: rel(`<Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/>`) },
    { nome: 'word/document.xml', dados: `${CAB}<w:document ${NSW}><w:body>${d.corpo}</w:body></w:document>` }, { nome: 'word/styles.xml', dados: `${CAB}<w:styles ${NSW}>${d.estilos}</w:styles>` }, { nome: 'word/settings.xml', dados: CAB + conf }, ...(d.listas ? [{ nome: 'word/numbering.xml', dados: `${CAB}<w:numbering ${NSW}>${d.listas}</w:numbering>` }] : []),
    { nome: 'word/_rels/document.xml.rels', dados: rel(`<Relationship Id="rSt" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rSe" Type="${R}/settings" Target="settings.xml"/>${d.listas ? `<Relationship Id="rNu" Type="${R}/numbering" Target="numbering.xml"/>` : ''}${cabs.map((c) => `<Relationship Id="${c.id}" Type="${R}/${c.tag}" Target="${c.id}.xml"/>`).join('')}${extras.map((c, k) => `<Relationship Id="rEx${k + 1}" Type="${R}/${c.tag}" Target="${c.nome}"/>`).join('')}${(d.links || []).map((l, k) => `<Relationship Id="rLk${k + 1}" Type="${R}/hyperlink" Target="${esc(l)}" TargetMode="External"/>`).join('')}${rF}`) },
    ...extras.flatMap((c) => [{ nome: 'word/' + c.nome, dados: `${CAB}<w:${c.tag} ${NSW}>${c.x}</w:${c.tag}>` }, ...comRel(c.nome, c.x)]), ...cabs.flatMap((c) => [{ nome: `word/${c.id}.xml`, dados: `${CAB}<w:${raiz[c.tag]} ${NSW}>${c.x || '<w:p/>'}</w:${raiz[c.tag]}>` }, ...comRel(c.id + '.xml', c.x || '')]), ...fotos.map((m) => ({ nome: 'word/media/' + m.nome, dados: m.b })),
  ]);
}
