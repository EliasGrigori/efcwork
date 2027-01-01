/* Vértice Docs v0.6.232 — abrir o Excel antigo (.xls, 97 a 2003: BIFF8 dentro de um arquivo OLE). Leitor próprio, sem biblioteca.
   Vem: valores, fórmulas (viram fórmulas de verdade), letra, cores, bordas, alinhamento, formato de número, larguras, alturas,
   ocultas, mescladas, painéis congelados, comentários, nomes e, desde a v0.6.237, gráficos, imagens, formatação condicional e
   validação (xlsExtras.js). Não vem (o relatório conta): formas, filtros, macros e abas de gráfico.
   Excel 95 ou mais antigo: xls95.js (v0.6.272); com senha, quem abre antes é o nucleo/senhaAntiga.js. Sem tela. */
import { paginaDoXls, registroDaPagina } from './paginaAntigos.js';
import { cf12, condFmt12, filtro12Xls, filtroXls, porFiltro } from './excel2007Xls.js';
import { formasDoXls } from './formasAntigas.js'; /* v0.6.259 */
import { MIME_FIGURA } from '../../nucleo/figuras.js'; import { lerBlip } from '../../documento/docx/docAntigoDesenho.js'; /* v0.6.259 */
import { prefixo } from '../formula.js'; import { vistaDeAgora } from '../vistaXl.js'; /* v0.6.302 */
import { corDe, FORMATOS_EMBUTIDOS } from './estilos.js';
import { letraCol, chave, textoFaixa } from '../ref.js'; import { protDoXls } from '../protecao.js'; /* v0.6.242 */
import { montarLivro } from './outrosFormatos.js'; import { completarLivro } from './antigosExtras.js'; import { cfXls, colar, condFmt, figurasXls, formasXls, graficoXls, lugarXls, validacaoXls } from './xlsExtras.js'; /* v0.6.237 */

const ASSINA = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
export const ehOle = (b) => ASSINA.every((x, i) => b[i] === x);

/* ---------- a pasta OLE: acha uma parte pelo nome ---------- */
export function lerOle(b) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), u32 = (i) => v.getUint32(i, true), tam = 1 << v.getUint16(30, true), mini = 1 << v.getUint16(32, true), corte = u32(56), FIM = 0xfffffffc;
  if (tam !== 512 && tam !== 4096) throw new Error('O arquivo .xls está quebrado.');
  const ini = (s) => (s + 1) * tam, max = Math.ceil(b.length / tam) + 1, difat = [];
  for (let i = 0; i < 109; i++) { const s = u32(76 + i * 4); if (s < FIM) difat.push(s); }
  for (let s = u32(68), n = 0; s < FIM && n < max; n++) { const p = ini(s); if (p + tam > b.length) break; for (let i = 0; i < tam / 4 - 1; i++) { const x = u32(p + i * 4); if (x < FIM) difat.push(x); } s = u32(p + tam - 4); }
  const fat = []; for (const s of difat) { const p = ini(s); if (p + tam > b.length) break; for (let i = 0; i < tam / 4; i++) fat.push(u32(p + i * 4)); }
  const cadeia = (s, limite = Infinity) => { const l = []; let n = 0; while (s < FIM && l.length * tam < limite) { if (++n > max) throw new Error('O arquivo .xls está quebrado.'); l.push(s); s = fat[s] ?? 0xfffffffe; } return l; };
  const juntar = (l, n) => { const o = new Uint8Array(Math.min(n, l.length * tam)); l.forEach((s, i) => { const p = ini(s); o.set(b.subarray(p, Math.min(b.length, p + Math.min(tam, o.length - i * tam))), i * tam); }); return o; };
  const dir = juntar(cadeia(u32(48)), Infinity), dv = new DataView(dir.buffer), entradas = [];
  for (let p = 0; p + 128 <= dir.length; p += 128) { const n = dv.getUint16(p + 64, true); if (!n || !dir[p + 66]) continue; let nome = ''; for (let i = 0; i < n - 2; i += 2) nome += String.fromCharCode(dv.getUint16(p + i, true)); entradas.push({ k: p / 128, nome, tipo: dir[p + 66], s: dv.getUint32(p + 116, true), n: dv.getUint32(p + 120, true) }); }
  const raiz = entradas.find((e) => e.tipo === 5); let miniFat = null, miniDados = null;
  /* D-122 (v0.6.252): um arquivo dentro do outro (planilha dentro do .xls, desenho dentro do .doc) repete os nomes; vale primeiro o que está na raiz */
  const naRaiz = new Set(), fila = raiz ? [dv.getInt32(raiz.k * 128 + 76, true)] : []; while (fila.length) { const k = fila.pop(); if (k < 0 || k * 128 + 128 > dir.length || naRaiz.has(k)) continue; naRaiz.add(k); fila.push(dv.getInt32(k * 128 + 68, true), dv.getInt32(k * 128 + 72, true)); }
  const achar = (nome) => { const l = entradas.filter((x) => x.tipo === 2 && x.nome.toLowerCase() === nome.toLowerCase()); return l.find((x) => naRaiz.has(x.k)) || l[0]; };
  return {
    nomes: entradas.map((e) => e.nome), naRaiz: (nome) => { const e = achar(nome); return !!e && (naRaiz.has(e.k) || !naRaiz.size); },
    parte(nome) {
      const e = achar(nome); if (!e) return null;
      if (e.n >= corte || !raiz) return juntar(cadeia(e.s, e.n), e.n);
      if (!miniFat) { const f = juntar(cadeia(u32(60)), Infinity), d = new DataView(f.buffer); miniFat = []; for (let i = 0; i + 4 <= f.length; i += 4) miniFat.push(d.getUint32(i, true)); miniDados = juntar(cadeia(raiz.s, raiz.n), raiz.n); }
      const o = new Uint8Array(e.n); let s = e.s, i = 0; while (s < FIM && i < e.n) { o.set(miniDados.subarray(s * mini, s * mini + Math.min(mini, e.n - i)), i); i += mini; s = miniFat[s] ?? 0xfffffffe; } return o;
    },
  };
}

/* ---------- funções do BIFF (número → nome; ":n" = quantidade fixa de argumentos) ---------- */
const FTAB = '0:COUNT;1:IF;2:ISNA:1;3:ISERROR:1;4:SUM;5:AVERAGE;6:MIN;7:MAX;8:ROW;9:COLUMN;10:NA:0;11:NPV;12:STDEV;13:DOLLAR;14:FIXED;15:SIN:1;16:COS:1;17:TAN:1;18:ATAN:1;19:PI:0;20:SQRT:1;21:EXP:1;22:LN:1;23:LOG10:1;24:ABS:1;25:INT:1;26:SIGN:1;27:ROUND:2;28:LOOKUP;29:INDEX;30:REPT:2;31:MID:3;32:LEN:1;33:VALUE:1;34:TRUE:0;35:FALSE:0;36:AND;37:OR;38:NOT:1;39:MOD:2;40:DCOUNT:3;41:DSUM:3;42:DAVERAGE:3;43:DMIN:3;44:DMAX:3;45:DSTDEV:3;46:VAR;47:DVAR:3;48:TEXT:2;49:LINEST;50:TREND;51:LOGEST;52:GROWTH;56:PV;57:FV;58:NPER;59:PMT;60:RATE;61:MIRR:3;62:IRR;63:RAND:0;64:MATCH;65:DATE:3;66:TIME:3;67:DAY:1;68:MONTH:1;69:YEAR:1;70:WEEKDAY;71:HOUR:1;72:MINUTE:1;73:SECOND:1;74:NOW:0;75:AREAS:1;76:ROWS:1;77:COLUMNS:1;78:OFFSET;82:SEARCH;83:TRANSPOSE:1;86:TYPE:1;92:SERIESSUM:4;97:ATAN2:2;98:ASIN:1;99:ACOS:1;100:CHOOSE;101:HLOOKUP;102:VLOOKUP;105:ISREF:1;109:LOG;111:CHAR:1;112:LOWER:1;113:UPPER:1;114:PROPER:1;115:LEFT;116:RIGHT;117:EXACT:2;118:TRIM:1;119:REPLACE:4;120:SUBSTITUTE;121:CODE:1;124:FIND;125:CELL;126:ISERR:1;127:ISTEXT:1;128:ISNUMBER:1;129:ISBLANK:1;130:T:1;131:N:1;140:DATEVALUE:1;141:TIMEVALUE:1;142:SLN:3;143:SYD:4;144:DDB;148:INDIRECT;162:CLEAN:1;163:MDETERM:1;164:MINVERSE:1;165:MMULT:2;167:IPMT;168:PPMT;169:COUNTA;183:PRODUCT;184:FACT:1;189:DPRODUCT:3;190:ISNONTEXT:1;193:STDEVP;194:VARP;195:DSTDEVP:3;196:DVARP:3;197:TRUNC;198:ISLOGICAL:1;199:DCOUNTA:3;204:USDOLLAR;205:FINDB;206:SEARCHB;207:REPLACEB:4;208:LEFTB;209:RIGHTB;210:MIDB:3;211:LENB:1;212:ROUNDUP:2;213:ROUNDDOWN:2;214:ASC:1;215:DBCS:1;216:RANK;219:ADDRESS;220:DAYS360;221:TODAY:0;222:VDB;227:MEDIAN;228:SUMPRODUCT;229:SINH:1;230:COSH:1;231:TANH:1;232:ASINH:1;233:ACOSH:1;234:ATANH:1;235:DGET:3;244:INFO:1;247:DB;252:FREQUENCY:2;261:ERROR.TYPE:1;269:AVEDEV;270:BETADIST;271:GAMMALN:1;272:BETAINV;273:BINOMDIST:4;274:CHIDIST:2;275:CHIINV:2;276:COMBIN:2;277:CONFIDENCE:3;278:CRITBINOM:3;279:EVEN:1;280:EXPONDIST:3;281:FDIST:3;282:FINV:3;283:FISHER:1;284:FISHERINV:1;285:FLOOR:2;286:GAMMADIST:4;287:GAMMAINV:3;288:CEILING:2;289:HYPGEOMDIST:4;290:LOGNORMDIST:3;291:LOGINV:3;292:NEGBINOMDIST:3;293:NORMDIST:4;294:NORMSDIST:1;295:NORMINV:3;296:NORMSINV:1;297:STANDARDIZE:3;298:ODD:1;299:PERMUT:2;300:POISSON:3;301:TDIST:3;302:WEIBULL:4;303:SUMXMY2:2;304:SUMX2MY2:2;305:SUMX2PY2:2;306:CHITEST:2;307:CORREL:2;308:COVAR:2;309:FORECAST:3;310:FTEST:2;311:INTERCEPT:2;312:PEARSON:2;313:RSQ:2;314:STEYX:2;315:SLOPE:2;316:TTEST:4;317:PROB;318:DEVSQ;319:GEOMEAN;320:HARMEAN;321:SUMSQ;322:KURT;323:SKEW;324:ZTEST;325:LARGE:2;326:SMALL:2;327:QUARTILE:2;328:PERCENTILE:2;329:PERCENTRANK;330:MODE;331:TRIMMEAN:2;332:TINV:2;336:CONCATENATE;337:POWER:2;342:RADIANS:1;343:DEGREES:1;344:SUBTOTAL;345:SUMIF;346:COUNTIF:2;347:COUNTBLANK:1;350:ISPMT:4;351:DATEDIF:3;352:DATESTRING:1;353:NUMBERSTRING:2;354:ROMAN;358:GETPIVOTDATA:2;359:HYPERLINK;360:PHONETIC:1;361:AVERAGEA;362:MAXA;363:MINA;364:STDEVPA;365:VARPA;366:STDEVA;367:VARA;368:BAHTTEXT:1;369:THAIDAYOFWEEK:1;370:THAIDIGIT:1;371:THAIMONTHOFYEAR:1;372:THAINUMSOUND:1;373:THAINUMSTRING:1;374:THAISTRINGLENGTH:1;375:ISTHAIDIGIT:1;376:ROUNDBAHTDOWN:1;377:ROUNDBAHTUP:1;378:THAIYEAR:1;379:RTD';
const FN = new Map(FTAB.split(';').map((x) => { const [n, nome, q] = x.split(':'); return [+n, [nome, q == null ? null : +q]]; }));
export const ERROS = { 0: '#NULL!', 7: '#DIV/0!', 15: '#VALUE!', 23: '#REF!', 29: '#NAME?', 36: '#NUM!', 42: '#N/A' };
const BIN = { 3: '+', 4: '-', 5: '*', 6: '/', 7: '^', 8: '&', 9: '<', 10: '<=', 11: '=', 12: '>=', 13: '>', 14: '<>', 15: ' ', 16: ',', 17: ':' };
export class NaoDa extends Error {}

/** Os bytes de uma fórmula → texto como o Excel guarda (inglês, sem "="). base = { l, c } da célula (fórmula repetida). */
export function formulaDoBiff(b, i, n, ctx, base) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), u16 = (p) => v.getUint16(p, true), fim = i + n, p = []; let extra = fim;
  const tira = () => { if (!p.length) throw new NaoDa('pilha'); return p.pop(); };
  const refDe = (rw, cg, rel) => {
    let l = rw, c = cg & 0xff; const cr = cg & 0x4000, lr = cg & 0x8000;
    if (rel) { if (lr) l = (base.l + ((rw << 16) >> 16)) & 0xffff; if (cr) c = (base.c + ((c << 24) >> 24)) & 0xff; }
    return { l, c, t: (cr ? '' : '$') + letraCol(c) + (lr ? '' : '$') + (l + 1), cr, lr };
  };
  const areaDe = (q, rel) => {
    const a = refDe(u16(q), u16(q + 4), rel), z = refDe(u16(q + 2), u16(q + 6), rel);
    if (a.l === 0 && z.l === 0xffff) return (a.cr ? '' : '$') + letraCol(a.c) + ':' + (z.cr ? '' : '$') + letraCol(z.c); /* a coluna inteira */
    if (a.c === 0 && z.c === 0xff) return (a.lr ? '' : '$') + (a.l + 1) + ':' + (z.lr ? '' : '$') + (z.l + 1);
    return a.t + ':' + z.t;
  };
  const args = (k) => { const l = []; for (let j = 0; j < k; j++) l.unshift(tira()); return l; };
  while (i < fim) {
    const t0 = b[i++], t = t0 >= 0x20 ? (t0 & 0x1f) | 0x20 : t0;
    if (BIN[t]) { const z = tira(), a = tira(); p.push(a + BIN[t] + z); continue; }
    switch (t) {
      case 0x01: throw new NaoDa('repetida');
      case 0x12: p.push('+' + tira()); break;
      case 0x13: p.push('-' + tira()); break;
      case 0x14: p.push(tira() + '%'); break;
      case 0x15: p.push('(' + tira() + ')'); break;
      case 0x16: p.push(''); break;
      case 0x17: { const q = lerTexto(b, i, 1); i = q.fim; p.push('"' + q.t.replace(/"/g, '""') + '"'); break; }
      case 0x19: { const g = b[i], w = u16(i + 1); i += 3; if (g & 4) i += (w + 1) * 2; else if (g & 0x10) p.push('SUM(' + tira() + ')'); break; }
      case 0x1c: p.push(ERROS[b[i++]] || '#N/A'); break;
      case 0x1d: p.push(b[i++] ? 'TRUE' : 'FALSE'); break;
      case 0x1e: p.push(String(u16(i))); i += 2; break;
      case 0x1f: p.push(String(v.getFloat64(i, true)).replace('e', 'E')); i += 8; break;
      case 0x20: {
        i += 7; const nc = b[extra] + 1, nl = u16(extra + 1) + 1; extra += 3; const ls = [];
        for (let y = 0; y < nl; y++) { const r = []; for (let x = 0; x < nc; x++) { const k = b[extra++]; if (k === 2) { const q = lerTexto(b, extra, 2); extra = q.fim; r.push('"' + q.t.replace(/"/g, '""') + '"'); } else { r.push(k === 1 ? String(v.getFloat64(extra, true)) : k === 4 ? (b[extra] ? 'TRUE' : 'FALSE') : k === 16 ? ERROS[b[extra]] || '#N/A' : '""'); extra += 8; } } ls.push(r.join(',')); }
        p.push('{' + ls.join(';') + '}'); break;
      }
      case 0x21: { const f = FN.get(u16(i)); i += 2; if (!f || f[1] == null) throw new NaoDa('função'); p.push(f[0] + '(' + args(f[1]).join(',') + ')'); break; }
      case 0x22: { const k = b[i] & 0x7f, id = u16(i + 1) & 0x7fff; i += 3; if (id === 255) { const a = args(k); p.push(a.shift() + '(' + a.join(',') + ')'); break; } const f = FN.get(id); if (!f) throw new NaoDa('função'); p.push(f[0] + '(' + args(k).join(',') + ')'); break; }
      case 0x23: { const q = ctx.nomes[u16(i) - 1]; i += 4; if (!q) throw new NaoDa('nome'); p.push(q.n.replace(/^_xlfn\./i, '')); break; }
      case 0x24: p.push(refDe(u16(i), u16(i + 2)).t); i += 4; break;
      case 0x25: p.push(areaDe(i)); i += 8; break;
      case 0x26: case 0x27: case 0x28: i += 6; break;
      case 0x29: i += 2; break;
      case 0x2a: i += 4; p.push('#REF!'); break;
      case 0x2b: i += 8; p.push('#REF!'); break;
      case 0x2c: p.push(refDe(u16(i), u16(i + 2), true).t); i += 4; break;
      case 0x2d: p.push(areaDe(i, true)); i += 8; break;
      case 0x39: { const x = ctx.externas[u16(i)], nm = x && ctx.nomesDeFora[x.livro] && ctx.nomesDeFora[x.livro][u16(i + 2) - 1]; i += 6; if (!nm) throw new NaoDa('nome de fora'); p.push(nm.replace(/^_xlfn\./i, '')); break; }
      case 0x3a: case 0x3b: case 0x3c: case 0x3d: {
        const x = ctx.externas[u16(i)]; i += 2; if (!x || !ctx.internos[x.livro]) throw new NaoDa('outro arquivo');
        const a = ctx.abas[x.a], z = ctx.abas[x.z]; if (!a || !z) { p.push('#REF!'); i += t === 0x3a || t === 0x3c ? 4 : 8; break; } const nm = prefixo({ aba: a.nome, ate: x.a !== x.z ? z.nome : undefined }); /* v0.6.258: Jan:Dez!C1 */
        if (t === 0x3a) { p.push(nm + refDe(u16(i), u16(i + 2), !!base && base.rel3d).t); i += 4; } else if (t === 0x3b) { p.push(nm + areaDe(i, !!base && base.rel3d)); i += 8; } else { p.push('#REF!'); i += t === 0x3c ? 4 : 8; }
        break;
      }
      default: throw new NaoDa('pedaço 0x' + t0.toString(16));
    }
  }
  if (p.length !== 1) throw new NaoDa('sobrou');
  return p[0];
}

/** Um texto do BIFF8. bytesTam = 1 ou 2 (tamanho do contador). → { t, fim } */
function lerTexto(b, i, bytesTam) {
  const n = bytesTam === 2 ? b[i] | (b[i + 1] << 8) : b[i]; i += bytesTam;
  if (!n && bytesTam === 1 && i >= b.length) return { t: '', fim: i };
  const g = b[i++]; let rico = 0, asia = 0;
  if (g & 8) { rico = b[i] | (b[i + 1] << 8); i += 2; } if (g & 4) { asia = b[i] | (b[i + 1] << 8) | (b[i + 2] << 16) | (b[i + 3] << 24); i += 4; }
  let t = ''; if (g & 1) { for (let k = 0; k < n; k++) t += String.fromCharCode(b[i + 2 * k] | (b[i + 2 * k + 1] << 8)); i += 2 * n; } else { for (let k = 0; k < n; k++) t += String.fromCharCode(b[i + k]); i += n; }
  return { t, fim: i + rico * 4 + asia };
}
/** A tabela de textos (SST) com as continuações: o texto pode ser cortado no meio e a parte nova repete a marca de largura. */
function lerSst(partes) {
  const out = [], ricas = new Map(); out.ricas = ricas; /* v0.6.314: onde a letra muda dentro do texto: [[posição, fonte]] */  let q = 0, i = 8; const acabou = () => q >= partes.length;
  const passa = () => { while (!acabou() && i >= partes[q].length) { i -= partes[q].length; q++; if (i > 0) continue; i = 0; } };
  const u8 = () => { passa(); return acabou() ? 0 : partes[q][i++]; }, u16 = () => u8() | (u8() << 8);
  const total = partes[0][4] | (partes[0][5] << 8) | (partes[0][6] << 16) | (partes[0][7] << 24);
  while (out.length < total) {
    passa(); if (acabou()) break;
    const n = u16(); let g = u8(), rico = 0, asia = 0; if (g & 8) rico = u16(); if (g & 4) asia = u16() | (u16() << 16);
    let t = '';
    for (let k = 0; k < n; k++) {
      if (i >= partes[q].length) { q++; i = 0; if (acabou()) break; g = partes[q][i++]; } /* cortado: a continuação começa com a marca */
      if (g & 1) { t += String.fromCharCode(partes[q][i] | (partes[q][i + 1] << 8)); i += 2; } else t += String.fromCharCode(partes[q][i++]);
    }
    if (rico && !acabou()) { const l = []; for (let k = 0; k < rico; k++) l.push([u16(), u16()]); if (rico <= 500) ricas.set(out.length, l); }
    let pula = asia; while (pula > 0 && !acabou()) { const d = Math.min(pula, partes[q].length - i); i += d; pula -= d; if (pula > 0) { q++; i = 0; } }
    out.push(t);
  }
  return out;
}
export const rk = (v, i) => { const n = v.getInt32(i, true); let x; if (n & 2) x = n >> 2; else { const d = new DataView(new ArrayBuffer(8)); d.setInt32(4, n & ~3, true); x = d.getFloat64(0, true); } return n & 1 ? x / 100 : x; };
import { larguraDoDigito, pxDaLargura } from './larguraDigito.js';
export const larguraPx = (w, d = 7) => Math.min(600, pxDaLargura(w / 256, d)); /* v0.6.330: d = o algarismo da letra da pasta (D-317) */
export const TIPO_BD = ['', 'thin', 'medium', 'dashed', 'dotted', 'thick', 'double', 'hair', 'mediumDashed', 'dashDot', 'mediumDashDot', 'dashDotDot', 'mediumDashDotDot', 'slantDashDot'], GROSSO = [0, 1, 2, 1, 1, 3, 3, 1, 2, 1, 2, 1, 2, 2];

const CONTROLES_XLS = new Set([7, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
export async function lerXls(bytes, { nomeArquivo = 'planilha.xls', aoProgresso = () => {}, limites, agora } = {}) {
  const ole = lerOle(bytes), velho = ole.parte('Workbook') ? null : ole.parte('Book'), b = ole.parte('Workbook') || (velho && velho.length > 6 && velho[4] === 0 && velho[5] === 6 ? velho : null); /* v0.6.272: há quem grave o de 97 com o nome antigo */
  if (!b) {
    if (velho) return (await import('./xls95.js')).lerXls95(bytes, { nomeArquivo, aoProgresso, agora }); /* v0.6.272: Excel 95 e 5.0 */
    if (ole.nomes.some((n) => /EncryptedPackage/i.test(n))) throw new Error('Este arquivo tem senha para abrir. Por aqui ele não abre com a senha: use Abrir do Excel no Vértice, ou tire a senha no Excel e tente de novo.');
    throw new Error('Este arquivo não parece ser uma planilha do Excel.');
  }
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), u16 = (p) => v.getUint16(p, true), u32 = (p) => v.getUint32(p, true);
  const seguir = function* (p) { while (p + 4 <= b.length) { const id = u16(p), n = u16(p + 2); if (p + 4 + n > b.length) return; yield { id, i: p + 4, n, prox: p + 4 + n }; p += 4 + n; } };
  if (u16(4) !== 0x0600) throw new Error('Este .xls diz que é do Excel 95, mas está gravado de um jeito que não deu para ler. Abra no Excel ou no LibreOffice, use Salvar como › Pasta de Trabalho do Excel (.xlsx) e abra o arquivo novo.');
  const abas = [], fontes = [], fmts = { ...FORMATOS_EMBUTIDOS }, xfs = [], nomes = [], nomesBrutos = [], externas = [], internos = [], nomesDeFora = [], fora = new Map(); let sst = [], paleta = null, d1904 = false, figs = []; const desenhos = [];
  const conta = (k, n = 1) => fora.set(k, (fora.get(k) || 0) + n);
  const pasta = {};
  /* ---- o livro ---- */
  for (const r of seguir(0)) {
    const { id, i } = r;
    if (id === 0x0a) break;
    if (id === 0x2f) throw new Error('Este arquivo tem senha para abrir. Abra por Arquivo › Abrir do Excel, que pergunta a senha.');
    if (id === 0x85) abas.push({ pos: u32(i), oculta: (b[i + 4] & 3) === 2 ? 'muito' : (b[i + 4] & 3) === 1, tipo: b[i + 5], nome: lerTexto(b, i + 6, 1).t });
    else if (id === 0x3d) pasta.ativa = u16(i + 10); else if (id === 0x22) d1904 = !!u16(i); else if (id === 0x12) pasta.est = u16(i); else if (id === 0x19) pasta.jan = u16(i); else if (id === 0x13) pasta.senha = u16(i); /* v0.6.242: pasta protegida */
    else if (id === 0x31) { const g = u16(i + 2); fontes.push({ tam: u16(i) / 20, va: [null, 'super', 'sub'][u16(i + 8)] || null, i: !!(g & 2), st: !!(g & 8), icv: u16(i + 4), b: u16(i + 6) >= 600, u: !!b[i + 10], nome: lerTexto(b, i + 14, 1).t }); }
    else if (id === 0x41e) fmts[u16(i)] = lerTexto(b, i + 2, 2).t;
    else if (id === 0xe0) xfs.push({ f: u16(i), nf: u16(i + 2), lib: !(u16(i + 4) & 1), al: b[i + 6], rot: b[i + 7], ind: b[i + 8] & 15, enc: !!(b[i + 8] & 16), b1: u32(i + 10), b2: u32(i + 14), cor: u16(i + 18) });
    else if (id === 0x92) { paleta = []; for (let k = 0; k < u16(i); k++) paleta.push([b[i + 2 + k * 4], b[i + 3 + k * 4], b[i + 4 + k * 4]].map((x) => x.toString(16).padStart(2, '0')).join('')); }
    else if (id === 0xfc) { const ps = [b.subarray(i, r.prox)]; let p = r.prox; while (p + 4 <= b.length && u16(p) === 0x3c) { ps.push(b.subarray(p + 4, p + 4 + u16(p + 2))); p += 4 + u16(p + 2); } sst = lerSst(ps); }
    else if (id === 0x1ae) { internos.push(r.n === 4 && u16(i + 2) === 0x0401); nomesDeFora.push([]); if (r.n !== 4) conta('Vínculos com outros arquivos'); }
    else if (id === 0x23) { const l = nomesDeFora[nomesDeFora.length - 1]; if (l) l.push(lerTexto(b, i + 6, 1).t); }
    else if (id === 0x17) for (let k = 0; k < u16(i); k++) externas.push({ livro: u16(i + 2 + k * 6), a: v.getInt16(i + 4 + k * 6, true), z: v.getInt16(i + 6 + k * 6, true) });
    else if (id === 0x18) { const g = u16(i), n = b[i + 3], cce = u16(i + 4), q = lerTexto(Uint8Array.from([n, ...b.subarray(i + 14, i + 15 + 2 * n)]), 0, 1), larg = b[i + 14] & 1 ? 2 : 1; nomes.push({ n: q.t, pronto: !!(g & 0x20), oculto: !!(g & 1), macro: !!(g & 0xe), loc: u16(i + 8) }); nomesBrutos.push([i + 15 + n * larg, cce]); }
    else if (id === 0xd3) conta('Macros (VBA)');
    else if (id === 0xeb) { desenhos.push(b.subarray(i, r.prox)); let p = r.prox; while (p + 4 <= b.length && u16(p) === 0x3c) { desenhos.push(b.subarray(p + 4, p + 4 + u16(p + 2))); p += 4 + u16(p + 2); } } /* v0.6.237: as figuras do livro */
  }
  if (ole.nomes.some((n) => /^_VBA_PROJECT/i.test(n))) fora.set('Macros (VBA)', 1); else fora.delete('Macros (VBA)');
  const ctx = { nomes, abas, externas, internos, nomesDeFora };
  const cor = (n) => { if (n >= 64 || n === 0x7fff) return null; if (n >= 8 && paleta && paleta[n - 8]) return '#' + paleta[n - 8]; const h = corDe({ indexed: String(n) }, null); return h ? h.toLowerCase() : null; };
  /* v0.6.314: parte do texto com outra letra */
  const ricoDe = (t, l) => { const o = [], ate = (k) => (l[k + 1] ? l[k + 1][0] : t.length); if (!l.length || !t) return undefined; if (l[0][0] > 0) o.push({ t: t.slice(0, l[0][0]) }); l.forEach(([p, k], j) => { const f = fontes[k >= 4 ? k - 1 : k], s = t.slice(p, ate(j)); if (!s) return; if (!f) { o.push({ t: s }); return; } const c = cor(f.icv), q = { t: s, p: 1, tam: f.tam || 11, fonte: f.nome }; for (const z of ['b', 'i', 'u', 'st']) if (f[z]) q[z] = 1; if (c && c !== '#000000') q.cor = c; if (f.va) q.va = f.va; o.push(q); }); return o.length > 1 || (o[0] && o[0].p) ? o : undefined; };
  const base = fontes[0] || { nome: 'Arial', tam: 10 }, AL = [null, 'e', 'c', 'd', 'e', 'e', 'c', 'c'], AV = ['t', 'm', null, 'm', 'm'];
  const estilo = xfs.map((x) => {
    const e = {}, f = fontes[x.f >= 4 ? x.f - 1 : x.f] || base;
    if (f.b) e.b = true; if (f.i) e.i = true; if (f.u) e.u = true; if (f.st) e.st = true; if (f.tam && f.tam !== 11) e.tam = f.tam; if (f.nome && f.nome !== base.nome) e.fonte = f.nome;
    const cf = cor(f.icv); if (cf && cf !== '#000000') e.cor = cf;
    const pad = x.b2 >>> 26; if (pad) { const q = cor(pad === 1 ? x.cor & 0x7f : x.cor & 0x7f) || (pad === 1 ? null : cor((x.cor >> 7) & 0x7f)); if (q) e.fundo = q; }
    const L = [['l', x.b1 & 15, (x.b1 >>> 16) & 0x7f], ['r', (x.b1 >>> 4) & 15, (x.b1 >>> 23) & 0x7f], ['t', (x.b1 >>> 8) & 15, x.b2 & 0x7f], ['b', (x.b1 >>> 12) & 15, (x.b2 >>> 7) & 0x7f]].filter((q) => q[1]);
    if (L.length) { e.bd = {}; for (const [k, t, c] of L) { e.bd[k] = GROSSO[t] || 1; if (![1, 2, 5].includes(t) && TIPO_BD[t]) (e.bdt || (e.bdt = {}))[k] = TIPO_BD[t]; const h = cor(c); if (h && h !== '#000000' && !e.bdc) e.bdc = h; } }
    const nf = fmts[x.nf]; if (nf && nf !== 'General' && nf !== 'GENERAL') e.nf = nf;
    if (AL[x.al & 7]) e.al = AL[x.al & 7]; if (AV[(x.al >> 4) & 7]) e.av = AV[(x.al >> 4) & 7]; if (x.al & 8) e.qb = true; if (x.rot > 0 && x.rot <= 180) e.rot = x.rot; if (x.ind) e.ind = x.ind; if (x.enc) e.enc = true; if (x.lib) e.lib = true;
    return e;
  });
  if (desenhos.length) try { const q = colar(desenhos); figs = figurasXls(q); for (const f of figs) if (f.meta != null) { const r = await lerBlip(q, f.meta); if (r) { f.bytes = r.dados; f.mime = MIME_FIGURA[r.ext]; } } } catch { figs = []; }
  /* ---- as abas ---- */
  const lidas = [];
  abas.forEach((A, na) => {
    if (A.tipo === 2) { /* v0.6.237: a aba de gráfico vira uma aba com o gráfico no canto, como a do .xlsx */
      const recs = []; let n = 0; for (const r of seguir(A.pos)) { if (r.id === 0x809) { n++; continue; } if (r.id === 0x0a) { if (--n <= 0) break; continue; } if (n === 1) recs.push(r); }
      let G = null; try { G = graficoXls(recs, { b, u16, u32, i16: (p) => v.getInt16(p, true), texto: (p, t) => lerTexto(b, p, t), formula: (ini, q, base2) => { try { return formulaDoBiff(b, ini, q, ctx, base2); } catch { return null; } }, cor }); } catch { G = null; }
      if (!G || G.fora) { conta('Abas de gráfico'); return; } lidas.push({ nome: A.nome, oculta: A.oculta, cel: [], larg: {}, alt: {}, ocL: {}, ocC: {}, mesc: [], semGrade: 1, extra: { cfs: [], vals: [], objs: [{ t: 'grafico', pos: { l: 0, c: 0, dx: 8, dy: 8, w: 900, h: 560 }, G }] } }); return;
    }
    if (A.tipo !== 0) { conta('Abas de macro antiga'); return; }
    aoProgresso({ fase: 'aba', aba: A.nome, i: na + 1, n: abas.length, linha: 0 });
    const s = { nome: A.nome, oculta: A.oculta, cel: [], larg: {}, alt: {}, ocL: {}, ocC: {}, mesc: [], largP: 64, altP: 20 }, por = (l, c, x, q) => { const o = { l, c, e: estilo[x], ...q }; s.cel.push(o); return o; };
    const pagina = {}, KP = { u16, f64: (p) => v.getFloat64(p, true), texto: (p) => lerTexto(b, p, 2).t, largo: 1 }, dig = larguraDoDigito(base.nome, base.tam);
    const prot = {}; let fundo = 0, ult = null, repetidas = [], matrizes = [], pendentes = [], congelado = false, vs = {}, obj = null, graf = null, cond = null, antes = 0, nDraw = 0, txAte = 0, cond12 = null, ult12 = null; const fils = [], doze = []; const textos = new Map(), draw = [], objetos = [], todosObj = []; s.com = {}; s.extra = { cfs: [], vals: [], objs: [] };
    const fazer = (ini, n, base2) => { try { return formulaDoBiff(b, ini, n, ctx, base2); } catch (e) { if (!(e instanceof NaoDa) && !(e instanceof RangeError)) throw e; return null; } };
    const K = { b, u16, u32, i16: (p) => v.getInt16(p, true), texto: (p, t) => lerTexto(b, p, t), formula: (ini, n, base2) => fazer(ini, n, base2), cor }; /* v0.6.237 */
    for (const r of seguir(A.pos)) {
      const { id, i } = r;
      if (id === 0x809) { fundo++; if (fundo === 2) { graf = []; if (obj && obj.t === 5) obj.graf = graf; } continue; } if (id === 0x0a) { if (--fundo <= 0) break; continue; }
      if (fundo > 1) { if (graf) graf.push(r); continue; } /* gráfico dentro da aba */
      if (id === 0xec || (id === 0x3c && (antes === 0xec || ((antes === 0x5d || antes === 0x1b6) && i > txAte && r.n >= 8 && u16(i + 2) >> 8 === 0xf0)))) { /* v0.6.259: o desenho também continua depois do texto e do objeto */ draw.push(b.subarray(i, r.prox)); nDraw += r.n; antes = 0xec; continue; } if (id !== 0x3c) antes = id;
      if (registroDaPagina(pagina, id, i, r.n, KP)) continue; /* v0.6.330 (D-328) */
      switch (id) {
        case 0x203: por(u16(i), u16(i + 2), u16(i + 4), { v: v.getFloat64(i + 6, true) }); break;
        case 0x27e: por(u16(i), u16(i + 2), u16(i + 4), { v: rk(v, i + 6) }); break;
        case 0xbd: for (let k = 0, c = u16(i + 2); i + 4 + k * 6 + 6 <= r.prox - 2; k++) por(u16(i), c + k, u16(i + 4 + k * 6), { v: rk(v, i + 6 + k * 6) }); break;
        case 0xfd: por(u16(i), u16(i + 2), u16(i + 4), { v: sst[u32(i + 6)] ?? '', ...(sst.ricas && sst.ricas.has(u32(i + 6)) ? { rt: ricoDe(sst[u32(i + 6)], sst.ricas.get(u32(i + 6))) } : {}) }); break;
        case 0x204: case 0xd6: por(u16(i), u16(i + 2), u16(i + 4), { v: lerTexto(b, i + 6, 2).t }); break;
        case 0x205: por(u16(i), u16(i + 2), u16(i + 4), { v: b[i + 7] ? { e: ERROS[b[i + 6]] || '#N/A' } : !!b[i + 6] }); break;
        case 0x201: por(u16(i), u16(i + 2), u16(i + 4), {}); break;
        case 0xbe: for (let k = 0, c = u16(i + 2); i + 4 + k * 2 + 2 <= r.prox - 2; k++) por(u16(i), c + k, u16(i + 4 + k * 2), {}); break;
        case 0x06: {
          const l = u16(i), c = u16(i + 2), n = u16(i + 20), o = por(l, c, u16(i + 4), {}); ult = null;
          if (u16(i + 12) === 0xffff) { const k = b[i + 6]; if (k === 0) { ult = o; o.v = ''; } else if (k === 1) o.v = !!b[i + 8]; else if (k === 2) o.v = { e: ERROS[b[i + 8]] || '#N/A' }; else o.v = ''; } else o.v = v.getFloat64(i + 6, true);
          if (n === 5 && b[i + 22] === 1) pendentes.push([o, u16(i + 23), u16(i + 25)]); else { o.f = fazer(i + 22, n, null); if (o.f == null) o.semF = true; }
          break;
        }
        case 0x207: if (ult) { ult.v = lerTexto(b, i, 2).t; ult = null; } break;
        case 0x4bc: repetidas.push({ l1: u16(i), l2: u16(i + 2), c1: b[i + 4], c2: b[i + 5], i: i + 10, n: u16(i + 8) }); break;
        case 0x221: matrizes.push({ l1: u16(i), l2: u16(i + 2), c1: b[i + 4], c2: b[i + 5], i: i + 14, n: u16(i + 12) }); break;
        case 0x208: { const l = u16(i), h = u16(i + 6), g = u32(i + 12); if (g & 0x20) s.ocL[l] = 1; if (!(h & 0x8000) && h) s.alt[l] = Math.round(((h & 0x7fff) / 20) * (4 / 3)); break; }
        case 0x11: pasta.iter = u16(i) || pasta.iter; break; case 0x0c: pasta.itn = u16(i); break; case 0x10: pasta.itd = v.getFloat64(i, true); break; /* v0.6.258 */
        case 0x7d: { const z = Math.min(255, u16(i + 2)), w = larguraPx(u16(i + 4), dig), oc = u16(i + 8) & 1; for (let c = u16(i); c <= z; c++) { if (oc) s.ocC[c] = 1; s.larg[c] = w; } break; }
        case 0x55: s.largP = Math.max(8, Math.ceil((u16(i) * dig + 2 * Math.ceil(dig / 4) + 1) / 8) * 8); break;
        case 0x225: { const h = u16(i + 2); if (h) s.altP = Math.round((h / 20) * (4 / 3)); if (u16(i) & 2) conta('Linhas escondidas até o fim da aba'); break; }
        case 0xe5: for (let k = 0; k < u16(i); k++) s.mesc.push({ l1: u16(i + 2 + k * 8), l2: u16(i + 4 + k * 8), c1: u16(i + 6 + k * 8), c2: u16(i + 8 + k * 8) }); break;
        case 0x23e: { const g = u16(i); congelado = !!(g & 8); if (!(g & 2)) s.semGrade = 1; vs.canto = { l: u16(i + 2), c: u16(i + 4) }; break; }
        case 0xa0: { const d = u16(i + 2), q = d && u16(i) / d; if (q >= 0.1 && q <= 4) vs.z = q; break; } /* v0.6.302: zoom, célula escolhida e canto de cada aba */
        case 0x1d: if (r.prox - i >= 15 && (vs.painel == null || b[i] === vs.painel)) vs.sel = { ativa: { l: u16(i + 1), c: u16(i + 3) }, faixas: [{ l1: u16(i + 9), l2: u16(i + 11), c1: b[i + 13], c2: b[i + 14] }] }; break;
        case 0x41: vs.painel = b[i + 8]; if (congelado) { s.cong = { l: u16(i + 2), c: u16(i) }; vs.canto = { l: s.cong.l ? u16(i + 4) : vs.canto ? vs.canto.l : 0, c: s.cong.c ? u16(i + 6) : vs.canto ? vs.canto.c : 0 }; } break;
        case 0x1be: { let q = null; try { q = validacaoXls(r, K); } catch { q = null; } if (q) s.extra.vals.push(q); else conta('Validação de dados que não deu para ler'); break; } /* v0.6.237 */
        case 0x1b0: cond = condFmt(r, K); break;
        case 0x1b1: { let q = null; try { q = cfXls(r, K, cond); } catch { q = null; } if (q) s.extra.cfs.push(q); else conta('Regras de formatação condicional que não vieram'); break; }
        
        case 0x1c: { const t = textos.get(u16(i + 6)); if (t) { let a = ''; try { a = lerTexto(b, i + 8, 2).t; } catch { a = ''; } s.com[chave(u16(i), u16(i + 2))] = { t: a && t.startsWith(a + ':') ? t.slice(a.length + 1).trim() : t, ...(a ? { a } : {}) }; } else conta('Comentários'); break; }
        case 0x5d: obj = u16(i) === 0x15 ? { t: u16(i + 4), id: u16(i + 6) } : null; if (obj) { obj.fim = nDraw; todosObj.push(obj); } if (obj && obj.t !== 0x19 && obj.t !== 0x14) { obj.fim = nDraw; objetos.push(obj); } break;
        case 0x1b6: { const n = u16(i + 10), g = u16(i); txAte = r.prox; if (n) { let p = r.prox, k = 0; while (k < n && p + 4 < b.length && u16(p) === 0x3c) { k += Math.max(1, (u16(p + 2) - 1) >> (b[p + 4] & 1)); p += 4 + u16(p + 2); } if (u16(p) === 0x3c) p += 4 + u16(p + 2); txAte = p; }
          if (n && obj && obj.t !== 0x19 && u16(r.prox) === 0x3c) { /* v0.6.259: o texto da forma, em um ou mais pedaços, e as letras */
          let t = '', p = r.prox; while (t.length < n && p + 4 <= b.length && u16(p) === 0x3c) { const larg = b[p + 4] & 1, m = Math.min(n - t.length, (u16(p + 2) - 1) >> larg); for (let k = 0; k < m; k++) t += String.fromCharCode(larg ? u16(p + 5 + 2 * k) : b[p + 5 + k]); p += 4 + u16(p + 2); if (!m) break; }
          const runs = []; if (u16(p) === 0x3c) for (let k = 0; k + 8 <= u16(p + 2); k += 8) if (u16(p + 4 + k) < n) runs.push([u16(p + 4 + k), u16(p + 6 + k)]); obj.tx = { t, runs, al: (g >> 1) & 7, av: (g >> 4) & 7 }; } if (n && obj && obj.t === 0x19 && u16(r.prox) === 0x3c) { const larg = b[r.prox + 4] & 1, q = r.prox + 5, m = Math.min(n, (u16(r.prox + 2) - 1) >> larg); let t = ''; for (let k = 0; k < m; k++) t += String.fromCharCode(larg ? u16(q + 2 * k) : b[q + k]); textos.set(obj.id, t.replace(/\r\n?/g, '\n')); } break; }
        case 0x12: prot.on = u16(i); break; case 0x13: prot.senha = u16(i); break; case 0x63: prot.obj = u16(i); break; case 0xdd: prot.cen = u16(i); break; /* v0.6.242 */
        case 0x867: if (u16(i + 12) === 2 && r.n >= 23) prot.bits = u32(i + 19); break;
        case 0x868: if (u16(i + 12) === 2) { const n = u16(i + 19); let q = i + 27; const fx = []; for (let k = 0; k < n && q + 8 <= r.prox; k++, q += 8) fx.push(textoFaixa({ l1: u16(q), l2: u16(q + 2), c1: u16(q + 4), c2: u16(q + 6) })); const g = u32(q), w = u32(q + 4) & 0xffff, nm = lerTexto(b, q + 8, 2).t; if (g & 1 && !w) conta('Intervalos liberados só para algumas pessoas'); else if (fx.length && nm) (s.inter || (s.inter = [])).push({ n: nm, fx: fx.join(' '), ...(w ? { a: { password: w.toString(16).toUpperCase().padStart(4, '0') } } : {}) }); } break;
        case 0xb0: conta('Tabelas dinâmicas (vêm os valores)'); break;
        case 0x9d: s.temFil = true; break; /* v0.6.259: as setas e o critério, em excel2007Xls.js */
        case 0x9e: fils.push(filtroXls(r, K)); break; case 0x87e: r.seg = []; ult12 = r; doze.push(r); break; case 0x87f: if (ult12) ult12.seg.push(r); break;
        case 0x879: cond12 = condFmt12(r, K); break;
        case 0x87a: { let q = null; try { q = cf12(r, K, cond12); } catch { q = null; } if (q) s.extra.cfs.push(q); else conta('Regras de formatação condicional que não vieram'); break; }
        default:
      }
    }
    for (const [o, l, c] of pendentes) {
      const dentro = (q) => o.l >= q.l1 && o.l <= q.l2 && o.c >= q.c1 && o.c <= q.c2, m = matrizes.find((q) => q.l1 === l && q.c1 === c && dentro(q));
      if (m) { if (o.l === m.l1 && o.c === m.c1) { o.f = fazer(m.i, m.n, null); if (o.f == null) o.semF = true; else { o.da = 1; if (m.l2 > m.l1 || m.c2 > m.c1) o.area = m; } } else o.coberta = [m.l1, m.c1]; continue; }
      const q = repetidas.find((x) => dentro(x) && x.l1 <= l && l <= x.l2) || repetidas.find(dentro); o.f = q ? fazer(q.i, q.n, { l: o.l, c: o.c, rel3d: false }) : null; if (o.f == null) o.semF = true;
    }
    if (objetos.length) { /* v0.6.237: gráficos e imagens no lugar deles */
      let fs = []; try { fs = formasXls(colar(draw)); } catch { fs = []; }
      for (const o of objetos) {
        const f = fs.find((x) => x.fim === o.fim) || fs.filter((x) => x.fim <= o.fim).pop(), pos = f && f.ancora ? lugarXls(f.ancora, s) : null;
        if (o.t === 5 && pos) { let G = null; try { G = graficoXls(o.graf || [], K); } catch { G = null; } if (G && !G.fora) { s.extra.objs.push({ t: 'grafico', pos, G }); continue; } conta('Gráficos que não vieram'); continue; }
        if (o.t === 8 && pos) { const q = figs[(f.pib || 0) - 1]; if (q && q.bytes) { s.extra.objs.push({ t: 'imagem', pos, bytes: q.bytes, mime: q.mime, nome: f.nome || '' }); continue; } conta(f.pib ? 'Imagens de um tipo que não abre' : 'Botões e caixas de controle'); /* v0.6.265: a figura sem foto é um botão ou caixa do Visual Basic */ continue; }
        if (!CONTROLES_XLS.has(o.t)) continue; conta('Botões e caixas de controle');
      }
      let ff = []; try { ff = formasDoXls(colar(draw), todosObj, { cor, letra: (k) => { const f = fontes[k >= 4 ? k - 1 : k]; return f && { ...f, cor: cor(f.icv) }; }, foto: (k) => (figs[k - 1] && figs[k - 1].bytes ? 'f' + (k - 1) : '') }); } catch { conta('Formas e caixas de texto'); } /* v0.6.259 */
      for (const f of ff) s.extra.objs.push({ t: 'forma', pos: lugarXls(f.ancora, s), xml: f.xml, figs }); s.extra.objs = s.extra.objs.filter((o) => o.t !== 'forma' || o.pos.w > 1 || o.pos.h > 1); /* em linha e coluna escondidas não aparece */
    }
    if (s.temFil) { const k = nomes.findIndex((q) => q.pronto && q.n === '\r' && q.loc === na + 1); let ref = null, n = null; if (k >= 0) try { ref = formulaDoBiff(b, ...nomesBrutos[k], ctx, { l: 0, c: 0 }); for (const r of doze) { const q = filtro12Xls(r, r.seg, K), j = fils.findIndex((x) => x.col === q.col); if (j >= 0) fils.splice(j, 1); fils.push(q); } n = porFiltro(s, ref, fils); } catch { n = null; } if (n == null) conta('Filtro automático (as setas; as linhas escondidas continuam escondidas)'); else if (n) conta('Critérios de filtro (as linhas escondidas continuam escondidas)'); delete s.temFil; }
    { const refs = []; nomes.forEach((q, k) => { const cod = q.pronto && q.loc === na + 1 && q.n.length === 1 ? q.n.charCodeAt(0) : 0; if (cod !== 6 && cod !== 7) return; try { refs.push([cod, formulaDoBiff(b, ...nomesBrutos[k], ctx, { l: 0, c: 0 })]); } catch { /* área que não dá para ler: imprime a aba toda */ } }); try { const q = paginaDoXls(pagina, refs); if (q) s.imp = q; } catch { /* fica a página padrão */ } }
    if (d1904) s.d1904 = true; if (prot.on) s.prot = protDoXls(prot);
    { const v = vistaDeAgora(null, vs, s.cong); if (v) s.vistaXl = v; if (na === pasta.ativa && na) s.ativa = 1; } lidas.push(s);
  });
  const defs = []; nomes.forEach((q, k) => { if (q.pronto || q.macro || q.oculto || /^_xl/i.test(q.n)) return; const [i, n] = nomesBrutos[k]; let ref = null; try { ref = formulaDoBiff(b, i, n, ctx, { l: 0, c: 0 }); } catch { ref = null; } if (ref) defs.push({ n: q.n, ref }); else conta('Nomes que não deu para ler'); });
  return completarLivro(montarLivro({ iter: pasta.iter ? { n: pasta.itn || 100, d: pasta.itd ?? 0.001 } : null, protPasta: pasta.est ? { ...(pasta.senha ? { a: { password: pasta.senha.toString(16).toUpperCase().padStart(4, '0') } } : {}), ...(pasta.jan ? { j: 1 } : {}) } : null, abas: lidas, nomes: defs, fonte: base.nome, tam: base.tam, fora, nomeArquivo, bytes: bytes.length, limites, agora, tipo: 'xls', aoProgresso }), lidas);
}
