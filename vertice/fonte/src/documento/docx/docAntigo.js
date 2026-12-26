/* Vértice Docs v0.6.252 — abrir o Word antigo (.doc, 97 a 2003). Leitor próprio, sem biblioteca: lê o arquivo OLE ([MS-DOC]) e monta um
   .docx, que segue o caminho de sempre (lerDocx). Vem: texto, estilos, letra, cores, alinhamento, recuos, espaçamento, listas, tabelas
   (mescladas, bordas, cores e uma dentro da outra), imagens na linha, campos, cabeçalho, rodapé e o tamanho da folha. v0.6.256: e as
   notas de rodapé e de fim, os comentários, as caixinhas e listas de formulário, as caixas de texto e os desenhos
   (docAntigoDesenho.js). Word 95 ou mais antigo é recusado com a explicação. Sem tela. */
import { lerOle } from '../../planilha/xlsx/xls.js';
import { criarZip } from '../../planilha/xlsx/zip.js';
import { lerDesenhos, lerBlip, criarDesenhista } from './docAntigoDesenho.js';

const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" xmlns:wpg="http://schemas.microsoft.com/office/word/2010/wordprocessingGroup" xmlns:w14="http://schemas.microsoft.com/office/word/2010/wordml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office" mc:Ignorable="w14"', CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const esc = (t) => String(t).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CP = { 0x80: 0x20ac, 0x82: 0x201a, 0x83: 0x192, 0x84: 0x201e, 0x85: 0x2026, 0x86: 0x2020, 0x87: 0x2021, 0x88: 0x2c6, 0x89: 0x2030, 0x8a: 0x160, 0x8b: 0x2039, 0x8c: 0x152, 0x8e: 0x17d, 0x91: 0x2018, 0x92: 0x2019, 0x93: 0x201c, 0x94: 0x201d, 0x95: 0x2022, 0x96: 0x2013, 0x97: 0x2014, 0x98: 0x2dc, 0x99: 0x2122, 0x9a: 0x161, 0x9b: 0x203a, 0x9c: 0x153, 0x9e: 0x17e, 0x9f: 0x178 };
const ICO = ['', '000000', '0000FF', '00FFFF', '00FF00', 'FF00FF', 'FF0000', 'FFFF00', 'FFFFFF', '000080', '008080', '008000', '800080', '800000', '808000', '808080', 'C0C0C0'], REALCE = ['', 'black', 'blue', 'cyan', 'green', 'magenta', 'red', 'yellow', 'white', 'darkBlue', 'darkCyan', 'darkGreen', 'darkMagenta', 'darkRed', 'darkYellow', 'darkGray', 'lightGray'];
const SUBL = { 1: 'single', 2: 'words', 3: 'double', 4: 'dotted', 6: 'thick', 7: 'dash', 9: 'dotDash', 10: 'dotDotDash', 11: 'wave' }, BORDA = { 1: 'single', 2: 'thick', 3: 'double', 5: 'single', 6: 'dotted', 7: 'dashed', 8: 'dotDash', 9: 'dotDotDash', 10: 'triple' };
const NFC = { 0: 'decimal', 1: 'upperRoman', 2: 'lowerRoman', 3: 'upperLetter', 4: 'lowerLetter', 5: 'ordinal', 22: 'decimalZero', 23: 'bullet', 255: 'none' }, JC = ['left', 'center', 'right', 'both', 'both', 'both'];
const TAM = [1, 1, 2, 4, 2, 2, 0, 3];
/** cada comando de formatação do grupo: fn(código, início do valor, tamanho) */
function cadaSprm(b, i, fim, fn) {
  while (i + 2 <= fim) { const op = b[i] | (b[i + 1] << 8), s = op >> 13; i += 2; let n = TAM[s]; if (s === 6) { if (op === 0xd608) { n = (b[i] | (b[i + 1] << 8)) - 1; i += 2; } else if (op === 0xc615 && b[i] === 255) return; else { n = b[i]; i += 1; } } if (i + n > fim) return; fn(op, i, n); i += n; }
}

export async function docParaDocx(bytes) {
  const ole = lerOle(bytes), d = ole.parte('WordDocument'); if (!d) throw new Error('Este arquivo não parece ser um documento do Word.');
  const v = new DataView(d.buffer, d.byteOffset, d.byteLength), u16 = (p) => v.getUint16(p, true), i16 = (p) => v.getInt16(p, true), u32 = (p) => v.getUint32(p, true);
  if (u16(0) !== 0xa5ec || u16(2) < 0xc1) throw new Error('Este .doc é do Word 95 ou mais antigo. Abra no Word ou no LibreOffice, use Salvar como › Documento do Word (.docx) e abra o arquivo novo.');
  if (d[11] & 1) throw new Error('Este arquivo tem senha para abrir. Tire a senha no Word e abra de novo.');
  const t = ole.parte(d[11] & 2 ? '1Table' : '0Table'), dados = ole.parte('Data'); if (!t) throw new Error('O arquivo do Word está incompleto.');
  const tv = new DataView(t.buffer, t.byteOffset, t.byteLength), par = (k) => ({ i: u32(154 + k * 8), n: u32(158 + k * 8) }), ccp = (k) => u32(76 + k * 4), corpo = ccp(0), notas = ccp(1), cabs = ccp(2), fora = new Map(), conta = (k, n = 1) => fora.set(k, (fora.get(k) || 0) + n);

  /* ---- os pedaços do texto: posição no texto → posição no arquivo ---- */
  const pecas = []; { const { i, n } = par(33); let p = i; while (p < i + n && t[p] === 1) p += 3 + tv.getUint16(p + 1, true); if (t[p] !== 2) throw new Error('O arquivo do Word está quebrado.'); const lcb = tv.getUint32(p + 1, true), q = (lcb - 4) / 12, a = p + 5; for (let k = 0; k < q; k++) { const fc = tv.getUint32(a + (q + 1) * 4 + k * 8 + 2, true), um = !!(fc & 0x40000000); pecas.push({ a: tv.getUint32(a + k * 4, true), z: tv.getUint32(a + k * 4 + 4, true), fc: um ? (fc & 0x3fffffff) / 2 : fc & 0x3fffffff, um }); } }
  /* ---- as folhas de formatação (FKP): do arquivo inteiro, em ordem ---- */
  const folhas = (k, ler) => { const { i, n } = par(k), q = (n - 4) / 8, out = []; for (let j = 0; j < q; j++) { const p = tv.getUint32(i + (q + 1) * 4 + j * 4, true) * 512, c = d[p + 511]; if (!(p + 512 <= d.length)) continue; for (let r = 0; r < c; r++) out.push({ a: u32(p + r * 4), z: u32(p + r * 4 + 4), ...ler(p, c, r) }); } return out.sort((x, y) => x.a - y.a); };
  const chp = folhas(12, (p, c, r) => { const o = d[p + (c + 1) * 4 + r] * 2; return o ? { i: p + o + 1, f: p + o + 1 + d[p + o] } : { i: 0, f: 0 }; });
  const pap = folhas(13, (p, c, r) => { const o = d[p + (c + 1) * 4 + r * 13] * 2; if (!o) return { istd: 0, i: 0, f: 0 }; let q = p + o, n = d[q]; if (n) { n = n * 2 - 1; q++; } else { n = d[q + 1] * 2; q += 2; } return { istd: u16(q), i: q + 2, f: q + n }; });
  const achar = (l, fc) => { let lo = 0, hi = l.length - 1; while (lo <= hi) { const m = (lo + hi) >> 1; if (fc < l[m].a) hi = m - 1; else if (fc >= l[m].z) lo = m + 1; else return l[m]; } return null; };

  /* ---- letras ---- */
  const letras = []; { const { i, n } = par(15); if (n) { let p = i + 4; for (let q = tv.getUint16(i, true); q > 0 && p < i + n; q--) { let s = ''; for (let k = p + 40; k + 1 < p + 1 + t[p]; k += 2) { const c = tv.getUint16(k, true); if (!c) break; s += String.fromCharCode(c); } letras.push(s); p += t[p] + 1; } } }
  const cv = (b, p) => (b[p + 3] === 255 ? 'auto' : [b[p], b[p + 1], b[p + 2]].map((x) => x.toString(16).padStart(2, '0')).join('').toUpperCase());
  const liga = (n, x) => (x === 0 || x === 128 ? `<w:${n} w:val="0"/>` : x === 1 || x === 129 ? `<w:${n}/>` : '');
  /** rPr de um grupo de comandos; ex recebe o que não é formatação (foto, símbolo...) */
  const rPr = (b, i, f, ex = {}) => {
    const o = {}, bv = new DataView(b.buffer, b.byteOffset, b.byteLength);
    cadaSprm(b, i, f, (op, p) => { const x = b[p]; switch (op) {
      case 0x4a30: { const s = bv.getUint16(p, true); if (s && s !== 10) o.a = `<w:rStyle w:val="S${s}"/>`; break; }
      case 0x4a4f: { const l = letras[bv.getUint16(p, true)]; if (l) o.b = `<w:rFonts w:ascii="${esc(l)}" w:hAnsi="${esc(l)}" w:cs="${esc(l)}"/>`; break; }
      case 0x0835: o.c = liga('b', x); break; case 0x0836: o.d = liga('i', x); break; case 0x083b: o.e = liga('caps', x); break; case 0x083a: o.f = liga('smallCaps', x); break; case 0x0837: o.g = liga('strike', x); break; case 0x2a53: o.g2 = liga('dstrike', x); break;
      case 0x083c: o.h = liga('vanish', x); break; case 0x6870: o.i = `<w:color w:val="${cv(b, p)}"/>`; break; case 0x2a42: if (!o.i || /val="auto"/.test(o.i)) o.i = x && ICO[x] ? `<w:color w:val="${ICO[x]}"/>` : '<w:color w:val="auto"/>'; break;
      case 0x8840: o.j = `<w:spacing w:val="${bv.getInt16(p, true)}"/>`; break; case 0x4a43: { const s = bv.getUint16(p, true); if (s) o.k = `<w:sz w:val="${s}"/><w:szCs w:val="${s}"/>`; break; }
      case 0x2a0c: if (REALCE[x]) o.l = `<w:highlight w:val="${REALCE[x]}"/>`; break; case 0x2a3e: o.m = x ? `<w:u w:val="${SUBL[x] || 'single'}"/>` : '<w:u w:val="none"/>'; break; case 0x2a48: o.n = x === 1 ? '<w:vertAlign w:val="superscript"/>' : x === 2 ? '<w:vertAlign w:val="subscript"/>' : ''; break;
      case 0x6a03: ex.foto = bv.getUint32(p, true); break; case 0x0855: ex.esp = x; break; case 0x0806: ex.dado = x; break; case 0x6a09: ex.sim = [letras[bv.getUint16(p, true)] || 'Symbol', bv.getUint16(p + 2, true)]; break; case 0x0800: ex.saiu = x === 1; break; default:
    } });
    return Object.keys(o).sort().map((k) => o[k]).join('');
  };
  /** moldura de texto (framePr): m = { byte de baixo da ordem: valor } */
  const molduraXml = (m) => {
    const cap = m[0x2c] || 0, tp = cap & 7, lin = (cap >> 3) & 31, pc = m[0x1b], w = m[0x1a], X = m[0x18], Y = m[0x19], wr = m[0x23]; if (!tp && !w && X == null && Y == null && !(wr > 0)) return '';
    const ax = { '-4': 'center', '-8': 'right', '-12': 'inside', '-16': 'outside' }[X], ay = { '-4': 'top', '-8': 'center', '-12': 'bottom', '-16': 'inside', '-20': 'outside' }[Y], h = m[0x2b] || 0;
    return `<w:framePr${tp ? ` w:dropCap="${tp === 2 ? 'margin' : 'drop'}" w:lines="${lin || 3}"` : ''}${w > 0 ? ` w:w="${w}"` : ''}${h & 0x7fff ? ` w:h="${h & 0x7fff}" w:hRule="${h & 0x8000 ? 'atLeast' : 'exact'}"` : ''}${m[0x2f] ? ` w:hSpace="${m[0x2f]}"` : ''}${m[0x2e] ? ` w:vSpace="${m[0x2e]}"` : ''} w:wrap="${['auto', 'notBeside', 'around', 'none', 'tight', 'through'][wr] || 'around'}" w:vAnchor="${['margin', 'page', 'text'][pc == null ? 0 : (pc >> 4) & 3] || 'text'}" w:hAnchor="${['text', 'margin', 'page'][pc == null ? 0 : (pc >> 6) & 3] || 'text'}"${ax ? ` w:xAlign="${ax}"` : X ? ` w:x="${X}"` : ''}${ay ? ` w:yAlign="${ay}"` : Y ? ` w:y="${Y}"` : ''}/>`;
  };
  /** pPr: { x: xml, tab, fimLinha, itap, def (tabela), ... } */
  const pPr = (b, i, f, istd) => {
    const o = {}, r = { itap: 0 }, ind = {}, esp = {}, bv = new DataView(b.buffer, b.byteOffset, b.byteLength), s16 = (p) => bv.getInt16(p, true), lin = {};
    cadaSprm(b, i, f, (op, p, n) => { const x = b[p]; switch (op) {
      case 0x2403: case 0x2461: o.p = `<w:jc w:val="${JC[x] || 'left'}"/>`; break; case 0x840f: case 0x845e: ind.left = s16(p); break; case 0x840e: case 0x845d: ind.right = s16(p); break; case 0x8411: case 0x8460: ind.first = s16(p); break;
      case 0x8418: case 0x8419: case 0x841a: case 0x842e: case 0x842f: (r.mold = r.mold || {})[op & 0xff] = s16(p); break; case 0x442b: case 0x442c: (r.mold = r.mold || {})[op & 0xff] = bv.getUint16(p, true); break; case 0x261b: case 0x2423: (r.mold = r.mold || {})[op & 0xff] = x; break; /* v0.6.259: moldura de texto e letra capitular */
      case 0xa413: esp.before = bv.getUint16(p, true); break; case 0xa414: esp.after = bv.getUint16(p, true); break; case 0x6412: { const y = s16(p), m = s16(p + 2); if (y) { esp.line = Math.abs(y); esp.lineRule = m ? 'auto' : y < 0 ? 'exact' : 'atLeast'; } break; }
      case 0x2405: o.b = x ? '<w:keepLines/>' : '<w:keepLines w:val="0"/>'; break; case 0x2406: o.a = x ? '<w:keepNext/>' : '<w:keepNext w:val="0"/>'; break; case 0x2407: o.c = x ? '<w:pageBreakBefore/>' : ''; break; case 0x246d: o.m2 = x ? '<w:contextualSpacing/>' : ''; break;
      case 0xc60d: case 0xc615: { /* v0.6.256: as tabulações (com pontinhos no sumário, centralizada e à direita no rodapé) */
        let k = p, sai = b[k++]; if (sai === 255 && op === 0xc615) break; const del = []; for (let j = 0; j < sai; j++) del.push(s16(k + j * 2)); k += sai * (op === 0xc615 ? 4 : 2); const q = b[k++]; if (k + q * 3 > p + n) break; const m = r.tabs = r.tabs || new Map(); for (const y of del) m.set(y, 'clear');
        for (let j = 0; j < q; j++) { const g = b[k + q * 2 + j]; m.set(s16(k + j * 2), `${['left', 'center', 'right', 'decimal', 'bar'][g & 7] || 'left'}${[, '" w:leader="dot', '" w:leader="hyphen', '" w:leader="underscore', '" w:leader="heavy', '" w:leader="middleDot'][(g >> 3) & 7] || ''}`); } break; }
      case 0x2640: if (x < 9) o.q = `<w:outlineLvl w:val="${x}"/>`; break; case 0x260a: r.ilvl = x; break; case 0x460b: r.ilfo = s16(p); break; case 0x2416: r.tab = !!x; if (x && !r.itap) r.itap = 1; break; case 0x2417: r.fimLinha = !!x; break; case 0x6649: r.itap = bv.getInt32(p, true); break; case 0x244b: r.celDentro = !!x; break; case 0x244c: r.fimDentro = !!x; break;
      case 0x442d: { const h = bv.getUint16(p, true), c = ICO[(h >> 5) & 31]; if (c) o.k = `<w:shd w:val="clear" w:color="auto" w:fill="${c}"/>`; break; } case 0xc64d: { const c = cv(b, p + 4); if (c !== 'auto') o.k = `<w:shd w:val="clear" w:color="auto" w:fill="${c}"/>`; break; }
      case 0x6424: case 0x6425: case 0x6426: case 0x6427: { const lado = ['top', 'left', 'bottom', 'right'][op - 0x6424]; lin[lado] = borda80(b, p, lado); break; } case 0xc64e: case 0xc64f: case 0xc650: case 0xc651: { const lado = ['top', 'left', 'bottom', 'right'][op - 0xc64e]; lin[lado] = borda(b, p, lado); break; }
      case 0xd608: r.def = { b, i: p, n }; break; case 0xd609: r.shd80 = { b, i: p, n }; break; case 0xd612: r.shd = { b, i: p, n }; break; case 0x5400: r.jcT = bv.getUint16(p, true); break; case 0x9602: r.vao = s16(p); break; case 0x3404: r.cabT = !!x; break; case 0x9407: r.alt = s16(p); break; case 0xd605: r.bT = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((l, k) => borda80(b, p + k * 4, l)).join(''); break; case 0xd613: r.bT = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map((l, k) => borda(b, p + k * 8, l)).join(''); break; default:
    } });
    if (r.mold && !r.tab) o.c2 = molduraXml(r.mold);
    if (r.ilfo) o.d = `<w:numPr><w:ilvl w:val="${r.ilvl || 0}"/><w:numId w:val="${r.ilfo > 0 && r.ilfo < 0x7ff ? r.ilfo : 0}"/></w:numPr>`; else if (r.ilfo === 0) o.d = '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="0"/></w:numPr>';
    const bs = ['top', 'left', 'bottom', 'right'].map((l) => lin[l] || '').join(''); if (bs) o.j = `<w:pBdr>${bs}</w:pBdr>`; if (Object.keys(esp).length) o.l = `<w:spacing${Object.entries(esp).map(([k, y]) => ` w:${k}="${y}"`).join('')}/>`;
    if (r.tabs && r.tabs.size) o.k2 = `<w:tabs>${[...r.tabs].sort((a, c) => a[0] - c[0]).map(([y, t]) => `<w:tab w:val="${t}" w:pos="${y}"/>`).join('')}</w:tabs>`;
    if (Object.keys(ind).length) o.m = `<w:ind${ind.left != null ? ` w:left="${ind.left}"` : ''}${ind.right != null ? ` w:right="${ind.right}"` : ''}${ind.first != null ? (ind.first < 0 ? ` w:hanging="${-ind.first}"` : ` w:firstLine="${ind.first}"`) : ''}/>`;
    r.x = (istd ? `<w:pStyle w:val="S${istd}"/>` : '') + Object.keys(o).sort().map((k) => o[k]).join(''); return r;
  };
  function borda80(b, p, lado) { const g = b[p], e = b[p + 1]; if ((g | e) === 0 || (g === 255 && e === 255)) return ''; return `<w:${lado} w:val="${BORDA[e] || 'single'}" w:sz="${Math.max(2, g)}" w:space="${b[p + 3] & 31}" w:color="${ICO[b[p + 2]] || 'auto'}"/>`; }
  function borda(b, p, lado) { const g = b[p + 4], e = b[p + 5]; if (!e || e === 255) return ''; return `<w:${lado} w:val="${BORDA[e] || 'single'}" w:sz="${Math.max(2, g)}" w:space="${b[p + 6] & 31}" w:color="${cv(b, p)}"/>`; }

  /* ---- estilos ---- */
  let estilos = ''; { const { i, n } = par(1), cb = tv.getUint16(i, true), q = tv.getUint16(i + 2, true), base = tv.getUint16(i + 4, true), ftc = n && cb >= 14 ? letras[tv.getUint16(i + 14, true)] : ''; let p = i + 2 + cb;
    for (let k = 0; k < q && p + 2 <= i + n; k++) {
      const c = tv.getUint16(p, true), s = p + 2; p = s + c; if (!c) continue; const sti = tv.getUint16(s, true) & 0xfff, w1 = tv.getUint16(s + 2, true), tipo = w1 & 15, mae = w1 >> 4, w2 = tv.getUint16(s + 4, true), q2 = w2 & 15, prox = w2 >> 4; if (tipo !== 1 && tipo !== 2) continue;
      let a = s + base; const nn = tv.getUint16(a, true); let nome = ''; for (let j = 0; j < nn; j++) nome += String.fromCharCode(tv.getUint16(a + 2 + j * 2, true)); a += 2 + (nn + 1) * 2; let pp = '', rp = '';
      for (let j = 0; j < q2 && a + 2 <= p; j++) { const m = tv.getUint16(a, true); a += 2; if (tipo === 1 && j === 0) pp = pPr(t, a + 2, a + m, 0).x; else rp = rPr(t, a, a + m); a += m + (m & 1); }
      nome = sti === 0 ? 'Normal' : sti >= 1 && sti <= 9 ? 'heading ' + sti : nome.split(',')[0]; if (k === 0 && ftc && !/rFonts/.test(rp)) rp = `<w:rFonts w:ascii="${esc(ftc)}" w:hAnsi="${esc(ftc)}" w:cs="${esc(ftc)}"/>` + rp; if (k === 0 && !/<w:sz /.test(rp)) rp += '<w:sz w:val="20"/><w:szCs w:val="20"/>';
      estilos += `<w:style w:type="${tipo === 1 ? 'paragraph' : 'character'}"${k === 0 || k === 10 ? ' w:default="1"' : ''} w:styleId="S${k}"><w:name w:val="${esc(nome)}"/>${mae !== 0xfff && mae !== k ? `<w:basedOn w:val="S${mae}"/>` : ''}${tipo === 1 && prox !== k ? `<w:next w:val="S${prox}"/>` : ''}<w:qFormat/>${pp ? `<w:pPr>${pp}</w:pPr>` : ''}${rp ? `<w:rPr>${rp}</w:rPr>` : ''}</w:style>`;
    } }

  /* ---- listas ---- */
  let listas = ''; { const L = par(73), F = par(74); if (L.n && F.n) {
    const q = tv.getUint16(L.i, true), ls = []; for (let k = 0; k < q; k++) { const p = L.i + 2 + k * 28; ls.push({ id: tv.getInt32(p, true), um: t[p + 26] & 1 }); } let p = L.i + 2 + q * 28, abst = '';
    ls.forEach((l, k) => { let ns = ''; for (let nv = 0; nv < (l.um ? 1 : 9) && p + 28 <= t.length; nv++) {
      const ini = tv.getInt32(p, true), nfc = t[p + 4], jc = t[p + 5] & 3, seg = t[p + 15], cC = t[p + 24], cP = t[p + 25], a = p + 28, pp = pPr(t, a, a + cP, 0).x, rp = rPr(t, a + cP, a + cP + cC); let z = a + cP + cC; const nt = tv.getUint16(z, true); let tx = ''; z += 2; for (let j = 0; j < nt; j++) { const c = tv.getUint16(z + j * 2, true); tx += c < 9 ? '%' + (c + 1) : String.fromCharCode(c); } p = z + nt * 2;
      ns += `<w:lvl w:ilvl="${nv}"><w:start w:val="${ini}"/><w:numFmt w:val="${NFC[nfc] || 'decimal'}"/>${seg === 1 ? '<w:suff w:val="space"/>' : seg === 2 ? '<w:suff w:val="nothing"/>' : ''}<w:lvlText w:val="${esc(tx)}"/><w:lvlJc w:val="${JC[jc]}"/>${pp ? `<w:pPr>${pp}</w:pPr>` : ''}${rp ? `<w:rPr>${rp}</w:rPr>` : ''}</w:lvl>`; }
      abst += `<w:abstractNum w:abstractNumId="${k}"><w:multiLevelType w:val="${l.um ? 'singleLevel' : 'multilevel'}"/>${ns}</w:abstractNum>`; });
    let nums = ''; for (let k = 0; k < tv.getUint32(F.i, true); k++) { const id = tv.getInt32(F.i + 4 + k * 16, true), j = ls.findIndex((x) => x.id === id); if (j >= 0) nums += `<w:num w:numId="${k + 1}"><w:abstractNumId w:val="${j}"/></w:num>`; } if (nums) listas = abst + nums;
  } }

  /* ---- fotos ---- */
  const midia = [], esperas = [], guardar = (ext, x) => { const k = midia.length + 1, m = { nome: `image${k}.${ext}`, dados: x }; midia.push(m); return 'rImg' + k; };
  const naLinha = (rid, lg, al) => { const k = +rid.slice(4), x = Math.round((lg || 2880) * 635), y = Math.round((al || 2880) * 635); return `<w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${x}" cy="${y}"/><wp:docPr id="${k}" name="Imagem ${k}"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${k}" name="${midia[k - 1].nome}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="${rid}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${x}" cy="${y}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing>`; };
  const foto = (fc) => {
    if (!dados || fc + 68 > dados.length) return ''; const b = new DataView(dados.buffer, dados.byteOffset, dados.byteLength), n = b.getInt32(fc, true), cb = b.getUint16(fc + 4, true), fim = Math.min(dados.length, fc + n), lg = Math.abs(b.getInt16(fc + 28, true) * b.getUint16(fc + 32, true)) / 1000, al = Math.abs(b.getInt16(fc + 30, true) * b.getUint16(fc + 34, true)) / 1000;
    let p = fc + cb; if (b.getUint16(fc + 6, true) === 0x66) p += 1 + dados[p]; /* o nome do arquivo de onde a imagem veio */
    while (p + 8 < fim) { const tp = b.getUint16(p + 2, true), q = b.getUint32(p + 4, true); if (tp < 0xf000 || p + 8 + q > fim) break; const onde = tp === 0xf007 && q > 44 ? p + 44 + dados[p + 41] : tp >= 0xf018 && tp <= 0xf117 ? p : 0, bt = onde && b.getUint16(onde + 2, true), ext = { 0xf01a: 'emf', 0xf01b: 'wmf', 0xf01f: 'bmp' }[bt]; if (ext) { const rid = guardar(ext, null), m = midia[midia.length - 1]; esperas.push(lerBlip(dados, onde).then((x) => { m.dados = x ? x.dados : new Uint8Array(0); })); return naLinha(rid, lg, al); } p += 8 + q; }
    for (p = fc + cb; p + 8 < fim; p++) { const png = dados[p] === 0x89 && dados[p + 1] === 0x50 && dados[p + 2] === 0x4e && dados[p + 3] === 0x47, jpg = dados[p] === 0xff && dados[p + 1] === 0xd8 && dados[p + 2] === 0xff; if (png || jpg) return naLinha(guardar(png ? 'png' : 'jpeg', dados.slice(p, fim)), lg, al); }
    const f0 = fc + cb + (b.getUint16(fc + 6, true) === 0x66 ? 1 + dados[fc + cb] : 0), ds = f0 < fim && lg && desenhar.naLinha(dados, f0, fim - f0, lg, Math.max(al, 1)); if (ds) return ds;
    conta('Imagens de outro tipo'); return '';
  };
  /* caixinha de marcar, lista e texto de formulário (FFData, na parte Data) */
  const formulario = (fc) => {
    if (!dados || fc + 90 > dados.length) return null; const b = new DataView(dados.buffer, dados.byteOffset, dados.byteLength); let p = fc + b.getUint16(fc + 4, true); if (b.getUint32(p, true) !== 0xffffffff) return null; const bits = b.getUint16(p + 4, true), tipo = bits & 3, res = (bits >> 2) & 31; p += 10;
    const xst = () => { const n = b.getUint16(p, true); let s = ''; for (let k = 0; k < n; k++) s += String.fromCharCode(b.getUint16(p + 2 + k * 2, true)); p += 4 + n * 2; return s; }, nome = xst(); if (tipo === 0) return { tipo, nome }; const pad = b.getUint16(p, true); p += 2; const val = res === 25 ? pad : res; if (tipo === 1) return { tipo, nome, val: !!val };
    for (let k = 0; k < 5; k++) xst(); const itens = []; if (b.getUint16(p, true) === 0xffff) { const n = b.getUint16(p + 2, true); p += 6; for (let k = 0; k < n && k < 200; k++) { const c = b.getUint16(p, true); let s = ''; for (let j = 0; j < c; j++) s += String.fromCharCode(b.getUint16(p + 2 + j * 2, true)); itens.push(s); p += 2 + c * 2; } } return { tipo, nome, val, itens };
  };
  const controle = (f, rp) => {
    const cab = `<w:sdtPr>${f.nome ? `<w:alias w:val="${esc(f.nome)}"/>` : ''}<w:id w:val="${700000 + ++nCont}"/>`; if (f.tipo === 1) return `<w:sdt>${cab}<w14:checkbox><w14:checked w14:val="${f.val ? 1 : 0}"/><w14:checkedState w14:val="2612" w14:font="MS Gothic"/><w14:uncheckedState w14:val="2610" w14:font="MS Gothic"/></w14:checkbox></w:sdtPr><w:sdtContent><w:r><w:rPr><w:rFonts w:ascii="MS Gothic" w:eastAsia="MS Gothic" w:hAnsi="MS Gothic"/>${(/<w:sz .*/.exec(rp) || [''])[0].replace(/<w:(?:highlight|u|vertAlign)\b[^>]*\/>/g, '')}</w:rPr><w:t>${f.val ? '\u2612' : '\u2610'}</w:t></w:r></w:sdtContent></w:sdt>`;
    return `<w:sdt>${cab}<w:dropDownList>${f.itens.map((x) => `<w:listItem w:displayText="${esc(x)}" w:value="${esc(x)}"/>`).join('')}</w:dropDownList></w:sdtPr><w:sdtContent><w:r>${rp ? `<w:rPr>${rp}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(f.itens[f.val] || '')}</w:t></w:r></w:sdtContent></w:sdt>`;
  }; let nCont = 0;

  /* ---- notas, comentários e desenhos: o que entra no lugar de cada marca do texto ---- */
  const marcas = new Map(), por = (cp, x) => marcas.set(cp, [...(marcas.get(cp) || []), x]), cps = (k, tam) => { const { i, n } = par(k), q = n >= 4 + tam ? Math.floor((n - 4) / (4 + tam)) : 0; return Array.from({ length: q }, (_, j) => ({ cp: tv.getUint32(i + j * 4, true), z: tv.getUint32(i + j * 4 + 4, true), o: i + (q + 1) * 4 + j * tam })); };
  const inis = [0]; for (let k = 0; k < 8; k++) inis.push(inis[k] + Math.max(0, ccp(k))); const trechos = (k, doc) => { const { i, n } = par(k), l = []; for (let j = 0; j + 1 < n / 4; j++) l.push([inis[doc] + tv.getUint32(i + j * 4, true), inis[doc] + tv.getUint32(i + j * 4 + 4, true)]); return l; };
  const NOTAS = [['footnote', 2, 3, 1], ['endnote', 46, 47, 5]].map(([tag, ref, tx, doc]) => { const l = ccp(doc) > 0 ? cps(ref, 2) : [], ts = trechos(tx, doc); l.forEach((x, k) => por(x.cp, { solto: `<w:${tag}Reference${tv.getUint16(x.o, true) ? '' : ' w:customMarkFollows="1"'} w:id="${k + 1}"/>` })); return { tag, l: l.map((x, k) => ts[k]).filter(Boolean) }; });
  const coments = ccp(4) > 0 ? cps(4, 30) : [], txCom = trechos(5, 4); if (coments.length) {
    const autores = []; { const { i, n } = par(36); let p = i; while (p + 2 <= i + n) { const c = tv.getUint16(p, true); let s = ''; for (let k = 0; k < c && p + 4 + k * 2 <= i + n; k++) s += String.fromCharCode(tv.getUint16(p + 2 + k * 2, true)); autores.push(s); p += 2 + c * 2; } }
    const faixas = new Map(); { const { i, n } = par(37); if (n > 6) { const q = tv.getUint16(i + 2, true), ex = tv.getUint16(i + 4, true); let p = i + 6; const ini = cps(42, 4), fins = cps(43, 0), tags = []; for (let k = 0; k < q && p < i + n; k++) { p += 2 + tv.getUint16(p, true) * 2; tags.push(tv.getInt32(p + 2, true)); p += ex; } tags.forEach((g, k) => { const a = ini[k], z = a && fins[tv.getUint16(a.o, true)]; if (z) faixas.set(g, [a.cp, z.cp]); }); } }
    const temData = u16(152) > 112, dt = temData ? par(112) : { n: 0 };
    coments.forEach((c, k) => { const o = c.o; let ini = ''; for (let j = 0; j < Math.min(9, tv.getUint16(o, true)); j++) ini += String.fromCharCode(tv.getUint16(o + 2 + j * 2, true)); c.ini = ini; c.autor = autores[tv.getUint16(o + 20, true)] || ini || 'Autor'; const fx = faixas.get(tv.getInt32(o + 26, true)); if (dt.n >= (k + 1) * 18) { const w = tv.getUint32(dt.i + k * 18, true), dd = (x) => String(x).padStart(2, '0'); if (w) c.data = `${1900 + ((w >>> 20) & 511)}-${dd((w >>> 16) & 15)}-${dd((w >>> 11) & 31)}T${dd((w >>> 6) & 31)}:${dd(w & 63)}:00`; }
      if (fx && fx[1] > fx[0]) { por(fx[0], { bruto: `<w:commentRangeStart w:id="${k}"/>` }); por(fx[1], { bruto: `<w:commentRangeEnd w:id="${k}"/>` }); } por(c.cp, { solto: `<w:commentReference w:id="${k}"/>` }); });
  }
  const dsn = lerDesenhos(t, par(50).i, par(50).n), blips = await Promise.all(dsn.blips.map(async (q) => (q.onde > 0 && q.onde < d.length && await lerBlip(d, q.onde)) || (q.aqui ? lerBlip(t, q.aqui) : null))), usados = new Map(), caixas = [trechos(56, 6), trechos(58, 7)]; let noCab = 0;
  const imagemSolta = (k) => { const b = blips[k - 1]; if (!b) { conta('Imagens de outro tipo'); return ''; } if (!usados.has(k)) usados.set(k, guardar(b.ext, b.dados)); return usados.get(k); };
  const textoDaCaixa = (tid) => { const k = (tid >>> 16) - 1, seq = tid & 0xffff, tr = caixas[noCab][k]; if (!tr) return ''; if (seq) return `<wps:linkedTxbx id="${noCab * 1000 + k + 1}" seq="${seq}"/>`; return `<wps:txbx id="${noCab * 1000 + k + 1}"><w:txbxContent>${bloco(tr[0], tr[1], false)}</w:txbxContent></wps:txbx>`; };
  const desenhar = criarDesenhista(dsn, { esc, imagem: imagemSolta, texto: textoDaCaixa }), spas = new Map(); for (const [k, base, cab] of [[40, 0, 0], [41, inis[2], 1]]) for (const x of cps(k, 26)) spas.set(base + x.cp, { id: tv.getInt32(x.o, true) >>> 0, l: tv.getInt32(x.o + 4, true), t: tv.getInt32(x.o + 8, true), r: tv.getInt32(x.o + 12, true), b: tv.getInt32(x.o + 16, true), sinais: tv.getUint16(x.o + 20, true), cab });
  const solta = (cp) => { const s = spas.get(cp); if (!s) return ''; const era = noCab; noCab = s.cab; const x = desenhar.soltos(s); noCab = era; if (!x && dsn.formas.has(s.id)) conta('Desenhos de outro tipo'); return x; };

  /* ---- o texto de um trecho → parágrafos { r (pPr lido), runs, fim, cp } ---- */
  const paragrafos = (ini, fim, marcaNota = '') => {
    const out = []; let runs = '', aberto = 0, tx = '', q = null, ex = {}, rp = ''; const campo = []; /* em cada campo: antes ou depois do separador */
    const larga = () => { if (!tx) return; const instr = campo.length && campo[campo.length - 1].e === 'i', s = esc(tx); tx = ''; if (ex.saiu) return; runs += `<w:r>${rp ? `<w:rPr>${rp}</w:rPr>` : ''}${instr ? `<w:instrText xml:space="preserve">${s}</w:instrText>` : `<w:t xml:space="preserve">${s}</w:t>`}</w:r>`; };
    const solto = (x) => { larga(); if (!ex.saiu) runs += `<w:r>${rp ? `<w:rPr>${rp}</w:rPr>` : ''}${x}</w:r>`; };
    for (const pc of pecas) {
      for (let cp = Math.max(ini, pc.a); cp < Math.min(fim, pc.z); cp++) {
        const fc = pc.fc + (cp - pc.a) * (pc.um ? 1 : 2), c0 = pc.um ? d[fc] : u16(fc), c = pc.um && CP[c0] ? CP[c0] : c0;
        if (!q || fc < q.a || fc >= q.z) { larga(); q = achar(chp, fc) || { a: fc, z: fc + 1, i: 0, f: 0 }; ex = {}; rp = q.i ? rPr(d, q.i, q.f, ex) : ''; }
        if (marcas.size && marcas.has(cp)) for (const m of marcas.get(cp)) { if (m.solto) solto(m.solto); else { larga(); runs += m.bruto; } }
        if (c === 13 || c === 7 || (c === 12)) { larga(); const pf = achar(pap, fc) || { istd: 0, i: 0, f: 0 }, r = pPr(d, pf.i, pf.f, pf.istd); if (c === 12 && !secoes.has(cp + 1)) { runs += '<w:r><w:br w:type="page"/></w:r>'; if (cp + 1 < fim) continue; } out.push({ r, runs, c, cp, rp }); runs = ''; aberto = 0; continue; }
        aberto = 1; if (c === 0x13) { larga(); campo.push({ e: 'i', de: runs.length, n: out.length }); solto('<w:fldChar w:fldCharType="begin"/>'); } else if (c === 0x14) { solto('<w:fldChar w:fldCharType="separate"/>'); if (campo.length) campo[campo.length - 1].e = 'r'; }
        else if (c === 0x15) { if (campo.length) { solto('<w:fldChar w:fldCharType="end"/>'); const f = campo.pop(); if (f.form && f.n === out.length) runs = runs.slice(0, f.de) + controle(f.form, rp); } }
        else if (c === 9) solto('<w:tab/>'); else if (c === 11) solto('<w:br/>'); else if (c === 14) solto('<w:br w:type="column"/>'); else if (c === 0x1e) solto('<w:noBreakHyphen/>'); else if (c === 0x1f) solto('<w:softHyphen/>');
        else if (c === 1) { if (ex.foto != null && !(campo.length && campo[campo.length - 1].e === 'i')) { const f = foto(ex.foto); if (f) solto(f); } else if (ex.foto != null && ex.dado) { const f = formulario(ex.foto); if (f && f.tipo) campo[campo.length - 1].form = f; } } else if (c === 8) { const x = solta(cp); if (x) solto(x); } else if ((c === 2 || c === 5) && marcaNota) solto(`<w:${marcaNota}/>`); else if (ex.sim && ex.esp) solto(`<w:sym w:font="${esc(ex.sim[0])}" w:char="${ex.sim[1].toString(16).toUpperCase().padStart(4, '0')}"/>`);
        else if (c >= 32) tx += String.fromCharCode(c);
      }
    }
    larga(); if (runs || aberto) out.push({ r: { x: '', itap: 0 }, runs, c: 13, cp: fim, rp: '' }); return out;
  };
  const umP = (p, extra = '') => { const x = p.r.x + (p.rp ? `<w:rPr>${p.rp}</w:rPr>` : '') + extra; return `<w:p>${x ? `<w:pPr>${x}</w:pPr>` : ''}${p.runs}</w:p>`; };

  /* ---- tabelas ---- */
  const umaTabela = (linhas) => {
    const g = new Set(); for (const l of linhas) { const f = l.fim.def; if (!f) continue; const x = new DataView(f.b.buffer, f.b.byteOffset), k = f.b[f.i]; l.pos = Array.from({ length: k + 1 }, (_, j) => x.getInt16(f.i + 1 + j * 2, true)); l.tc = Array.from({ length: k }, (_, j) => { const o = f.i + 1 + (k + 1) * 2 + j * 20; return o + 20 <= f.i + f.n ? { m: x.getUint16(o, true), o } : null; }); l.pos.forEach((y) => g.add(y)); }
    const gr = [...g].sort((a, b) => a - b).filter((y, i, a) => !i || y - a[i - 1] > 8), idx = (y) => { let m = 0; gr.forEach((z, i) => { if (Math.abs(z - y) < Math.abs(gr[m] - y)) m = i; }); return m; }, l0 = linhas[0], jc = { 1: 'center', 2: 'right' }[l0.fim.jcT];
    let x = `<w:tbl><w:tblPr><w:tblW w:w="${gr.length > 1 ? gr[gr.length - 1] - gr[0] : 0}" w:type="${gr.length > 1 ? 'dxa' : 'auto'}"/>${jc ? `<w:jc w:val="${jc}"/>` : gr.length ? `<w:tblInd w:w="${gr[0]}" w:type="dxa"/>` : ''}${l0.fim.bT ? `<w:tblBorders>${l0.fim.bT}</w:tblBorders>` : ''}<w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="${l0.fim.vao ?? 108}" w:type="dxa"/><w:right w:w="${l0.fim.vao ?? 108}" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>${gr.slice(1).map((y, i) => `<w:gridCol w:w="${y - gr[i]}"/>`).join('') || l0.cels.map(() => '<w:gridCol/>').join('')}</w:tblGrid>`;
    for (const l of linhas) {
      const f = l.fim; x += `<w:tr>${f.alt || f.cabT ? `<w:trPr>${f.alt ? `<w:trHeight w:val="${Math.abs(f.alt)}"${f.alt < 0 ? ' w:hRule="exact"' : ''}/>` : ''}${f.cabT ? '<w:tblHeader/>' : ''}</w:trPr>` : ''}`; const n = l.pos ? l.pos.length - 1 : l.cels.length;
      for (let j = 0; j < Math.min(n, Math.max(l.cels.length, 1)); j++) {
        const tc = l.tc && l.tc[j]; if (tc && tc.m & 2 && !(tc.m & 1)) continue; let k = j + 1; if (tc && tc.m & 1) while (k < n && l.tc[k] && l.tc[k].m & 2) k++;
        const vao = l.pos ? Math.max(1, idx(l.pos[k]) - idx(l.pos[j])) : 1, bb = tc ? ['top', 'left', 'bottom', 'right'].map((s, q) => borda80(f.def.b, tc.o + 4 + q * 4, s)).join('') : '', sh = f.shd && f.shd.n >= (j + 1) * 10 ? cv(f.shd.b, f.shd.i + j * 10 + 4) : f.shd80 && f.shd80.n >= (j + 1) * 2 ? ICO[((f.shd80.b[f.shd80.i + j * 2] | (f.shd80.b[f.shd80.i + j * 2 + 1] << 8)) >> 5) & 31] || 'auto' : 'auto', va = tc ? (tc.m >> 7) & 3 : 0;
        x += `<w:tc><w:tcPr>${l.pos ? `<w:tcW w:w="${l.pos[k] - l.pos[j]}" w:type="dxa"/>` : ''}${vao > 1 ? `<w:gridSpan w:val="${vao}"/>` : ''}${tc && tc.m & 0x20 ? `<w:vMerge${tc.m & 0x40 ? ' w:val="restart"' : ''}/>` : ''}${bb ? `<w:tcBorders>${bb}</w:tcBorders>` : ''}${sh !== 'auto' ? `<w:shd w:val="clear" w:color="auto" w:fill="${sh}"/>` : ''}${va ? `<w:vAlign w:val="${va === 1 ? 'center' : 'bottom'}"/>` : ''}</w:tcPr>${l.cels[j] || '<w:p/>'}</w:tc>`;
      } x += '</w:tr>';
    } return x + '</w:tbl>';
  };

  /* ---- seções ---- */
  const secoes = new Map(), cabPartes = []; { const { i, n } = par(6), q = (n - 4) / 16; for (let k = 0; k < q; k++) { const fim = tv.getUint32(i + (k + 1) * 4, true), fc = tv.getUint32(i + (q + 1) * 4 + k * 12 + 2, true), s = { w: 12240, h: 15840, l: 1800, r: 1800, t: 1440, b: 1440, hd: 720, ft: 720, tipo: 'nextPage', col: 1, k }; if (fc !== 0xffffffff && fc + 2 < d.length) cadaSprm(d, fc + 2, fc + 2 + u16(fc), (op, p) => { const x = p + 2 <= d.length ? u16(p) : d[p]; if (op === 0xb01f) s.w = x; else if (op === 0xb020) s.h = x; else if (op === 0xb021) s.l = x; else if (op === 0xb022) s.r = x; else if (op === 0x9023) s.t = Math.abs(i16(p)); else if (op === 0x9024) s.b = Math.abs(i16(p)); else if (op === 0xb017) s.hd = x; else if (op === 0xb018) s.ft = x; else if (op === 0x301d) s.deitada = d[p] === 2; else if (op === 0x3009) s.tipo = ['continuous', 'nextColumn', 'nextPage', 'evenPage', 'oddPage'][d[p]] || 'nextPage'; else if (op === 0x500b) s.col = x + 1; else if (op === 0x300a) s.primeira = !!d[p]; }); secoes.set(fim, s); } }
  const bloco = (ini, fim, corpoDoc, marcaNota) => {
    let x = ''; const niveis = []; /* v0.6.256: um por tabela aberta (a de dentro fica no texto da célula da de fora) */
    const nivel = (n) => { while (niveis.length > n) { const v = niveis.pop(); if (v.cel || v.cels.length) { if (v.cel) v.cels.push(v.cel); v.linhas.push({ cels: v.cels, fim: {} }); } const tb = v.linhas.length ? umaTabela(v.linhas) : ''; if (niveis.length) niveis[niveis.length - 1].cel += tb; else x += tb; } while (niveis.length < n) niveis.push({ linhas: [], cels: [], cel: '' }); return niveis[n - 1]; };
    const ps = paragrafos(ini, fim, marcaNota); ps.forEach((p, j) => {
      const s = corpoDoc && secoes.get(p.cp + 1), ult = corpoDoc && j === ps.length - 1, it = p.r.itap > 0 ? Math.min(9, p.r.itap) : p.r.tab ? 1 : 0, v = nivel(it);
      if (!it) { x += umP(p, s && !ult ? sectPr(s) : ''); return; }
      if (it > 1 ? p.r.fimDentro : p.r.fimLinha && p.c === 7) { v.linhas.push({ cels: v.cels, fim: p.r }); v.cels = []; v.cel = ''; return; }
      v.cel += umP(p); if (it > 1 ? p.r.celDentro : p.c === 7) { v.cels.push(v.cel); v.cel = ''; }
    }); nivel(0); if (/<\/w:tbl>$/.test(x)) x += '<w:p/>'; return x || '<w:p/>';
  };
  const sectPr = (s) => { const refs = (s.refs || []).map(([tag, tipo, id]) => `<w:${tag}Reference w:type="${tipo}" r:id="${id}"/>`).join(''); return `<w:sectPr>${refs}<w:type w:val="${s.tipo}"/><w:pgSz w:w="${s.w}" w:h="${s.h}"${s.deitada ? ' w:orient="landscape"' : ''}/><w:pgMar w:top="${s.t}" w:right="${s.r}" w:bottom="${s.b}" w:left="${s.l}" w:header="${s.hd}" w:footer="${s.ft}" w:gutter="0"/>${s.col > 1 ? `<w:cols w:num="${s.col}" w:space="720"/>` : ''}${s.primeira ? '<w:titlePg/>' : ''}</w:sectPr>`; };
  /* cabeçalhos e rodapés: seis por seção, depois dos seis das notas */
  { const { i, n } = par(11), q = n / 4; if (n && cabs) { const a = corpo + notas, cps = Array.from({ length: q }, (_, k) => tv.getUint32(i + k * 4, true)); for (const s of secoes.values()) { s.refs = []; [[1, 'header', 'default'], [3, 'footer', 'default'], [4, 'header', 'first'], [5, 'footer', 'first']].forEach(([k, tag, tipo]) => { const j = 6 + s.k * 6 + k; if (tipo === 'first' && !s.primeira) return; if (j + 1 >= q || cps[j + 1] - cps[j] < 2) return; const id = 'rCr' + (cabPartes.length + 1), nome = `${tag}${cabPartes.length + 1}.xml`; cabPartes.push({ id, nome, tag, x: bloco(a + cps[j], a + cps[j + 1] - 1, false) }); s.refs.push([tag, tipo, id]); }); } } }

  /* notas e comentários: uma parte do Word para cada */
  const extras = [], soTexto = (x) => (/^<w:p[ >]/.test(x) && /<w:p[ >](?:(?!<w:p[ >])[\s\S])*$/.test(x) ? x : x + '<w:p/>');
  const x = bloco(0, corpo, true); for (const { tag, l } of NOTAS) if (l.length) extras.push({ nome: tag + 's.xml', tag: tag + 's', x: `<w:${tag} w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:${tag}><w:${tag} w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:${tag}>` + l.map(([a, z], k) => `<w:${tag} w:id="${k + 1}">${soTexto(bloco(a, z, false, tag + 'Ref'))}</w:${tag}>`).join('') });
  if (coments.length) extras.push({ nome: 'comments.xml', tag: 'comments', x: coments.map((c, k) => (txCom[k] ? `<w:comment w:id="${k}" w:author="${esc(c.autor)}" w:initials="${esc(c.ini)}"${c.data ? ` w:date="${c.data}"` : ''}>${soTexto(bloco(txCom[k][0], txCom[k][1], false, 'annotationRef'))}</w:comment>` : '')).join('') }); await Promise.all(esperas);
  const ult = [...secoes.values()].pop(), R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', rel = (l) => `${CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${l}</Relationships>`, rFotos = midia.map((m, k) => `<Relationship Id="rImg${k + 1}" Type="${R}/image" Target="media/${m.nome}"/>`).join('');
  const partes = [
    { nome: '[Content_Types].xml', dados: `${CAB}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="bmp" ContentType="image/bmp"/><Default Extension="emf" ContentType="image/x-emf"/><Default Extension="wmf" ContentType="image/x-wmf"/>${extras.map((c) => `<Override PartName="/word/${c.nome}" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${c.tag}+xml"/>`).join('')}<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>${listas ? '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>' : ''}${cabPartes.map((c) => `<Override PartName="/word/${c.nome}" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${c.tag}+xml"/>`).join('')}</Types>` },
    { nome: '_rels/.rels', dados: rel(`<Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/>`) },
    { nome: 'word/document.xml', dados: `${CAB}<w:document ${W}><w:body>${x}${ult ? sectPr(ult) : ''}</w:body></w:document>` },
    { nome: 'word/styles.xml', dados: `${CAB}<w:styles ${W}>${estilos}</w:styles>` }, ...(listas ? [{ nome: 'word/numbering.xml', dados: `${CAB}<w:numbering ${W}>${listas}</w:numbering>` }] : []),
    { nome: 'word/_rels/document.xml.rels', dados: rel(`<Relationship Id="rSt" Type="${R}/styles" Target="styles.xml"/>${listas ? `<Relationship Id="rNu" Type="${R}/numbering" Target="numbering.xml"/>` : ''}${cabPartes.map((c) => `<Relationship Id="${c.id}" Type="${R}/${c.tag}" Target="${c.nome}"/>`).join('')}${extras.map((c, k) => `<Relationship Id="rEx${k + 1}" Type="${R}/${c.tag}" Target="${c.nome}"/>`).join('')}${rFotos}`) },
    ...extras.flatMap((c) => [{ nome: 'word/' + c.nome, dados: `${CAB}<w:${c.tag} ${W}>${c.x}</w:${c.tag}>` }, ...(/r:embed/.test(c.x) ? [{ nome: `word/_rels/${c.nome}.rels`, dados: rel(rFotos) }] : [])]),
    ...cabPartes.flatMap((c) => [{ nome: 'word/' + c.nome, dados: `${CAB}<w:${c.tag === 'header' ? 'hdr' : 'ftr'} ${W}>${c.x}</w:${c.tag === 'header' ? 'hdr' : 'ftr'}>` }, ...(/r:embed/.test(c.x) ? [{ nome: `word/_rels/${c.nome}.rels`, dados: rel(rFotos) }] : [])]), ...midia.map((m) => ({ nome: 'word/media/' + m.nome, dados: m.dados })),
  ];
  return { bytes: await criarZip(partes), fora: [...fora.keys()] };
}
