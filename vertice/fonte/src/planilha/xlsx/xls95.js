/* Vértice Docs v0.6.272 (0.8.68) — abrir o Excel 95 e o 5.0 (.xls "BIFF5": a parte Book do arquivo OLE) e os mais antigos ainda (2, 3 e 4) ou o .xls
   simples que alguns sistemas gravam sem a pasta OLE. Do 95 e do 5.0 vem: valores, contas de verdade, letra, cores, bordas, alinhamento, formato de número,
   larguras, alturas, ocultas, painéis congelados, comentários, nomes e proteção. Não vem (o relatório conta): gráficos, desenhos e macros.
   Dos 2, 3 e 4 e do simples: os valores e o formato do número (a conta vem só com o resultado).
   As contas são traduzidas para o jeito do Excel 97 (BIFF8) e lidas por quem já sabe (formulaDoBiff, xls.js). Sem tela. */
import { paginaDoXls, registroDaPagina } from './paginaAntigos.js'; import { larguraDoDigito } from './larguraDigito.js';
import { corDe, FORMATOS_EMBUTIDOS } from './estilos.js';
import { chave } from '../ref.js';
import { protDoXls } from '../protecao.js';
import { montarLivro } from './outrosFormatos.js';
import { formulaDoBiff, NaoDa, ERROS, rk, larguraPx, TIPO_BD, GROSSO, lerOle, ehOle } from './xls.js';

const PAGINAS = { 437: 'windows-1252', 850: 'windows-1252', 10000: 'macintosh', 32768: 'macintosh', 32769: 'windows-1252', 874: 'windows-874', 932: 'shift_jis', 936: 'gbk', 949: 'euc-kr', 950: 'big5' };
const codigo = (n) => { try { return new TextDecoder(PAGINAS[n] || (n >= 1250 && n <= 1258 ? 'windows-' + n : 'windows-1252')); } catch { return new TextDecoder('windows-1252'); } };
/** arquivo sem a pasta OLE que começa como planilha (Excel 2 a 5)? */
export const ehBruto = (b) => b.length > 8 && b[0] === 0x09 && [0, 2, 4, 8].includes(b[1]) && b[3] === 0 && b[2] >= 4 && b[2] <= 16;

/** Os pedaços de uma conta do BIFF5 no formato do BIFF8. ctx.externas cresce com as abas citadas. Lança NaoDa no que não existe do outro lado. */
export function conta95(b, i, n, ctx) {
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), u16 = (p) => v.getUint16(p, true), fim = i + n, o = [], ex = []; let extra = fim;
  const p16 = (l, x) => l.push(x & 255, (x >> 8) & 255), texto = (l, t, tam) => { if (tam === 2) p16(l, t.length); else l.push(Math.min(255, t.length)); l.push(1); for (let k = 0; k < t.length; k++) p16(l, t.charCodeAt(k)); };
  const linha = (rw, rel) => { const r = rw & 0x3fff; return rel && rw & 0x8000 && r & 0x2000 ? r | 0xc000 : r; }, col = (rw, c) => c | (rw & 0xc000);
  const ref = (q, rel) => { const rw = u16(q); p16(o, linha(rw, rel)); p16(o, col(rw, b[q + 2])); };
  const area = (q, rel) => { const a = u16(q), z = u16(q + 2), toda = !rel && (a & 0x3fff) === 0 && (z & 0x3fff) === 0x3fff; p16(o, linha(a, rel)); p16(o, toda ? 0xffff : linha(z, rel)); p16(o, col(a, b[q + 4])); p16(o, col(z, b[q + 5])); };
  const aba = (q) => { const ix = v.getInt16(q, true), a = v.getInt16(q + 10, true), z = v.getInt16(q + 12, true); if (ix >= 0) throw new NaoDa('outro arquivo'); let k = ctx.externas.findIndex((e) => e.a === a && e.z === z); if (k < 0) k = ctx.externas.push({ livro: 0, a, z }) - 1; p16(o, k); };
  while (i < fim) {
    const t0 = b[i++], t = t0 >= 0x20 ? (t0 & 0x1f) | 0x20 : t0; o.push(t0);
    if (t >= 0x03 && t <= 0x16) continue;
    switch (t) {
      case 0x01: p16(o, u16(i)); p16(o, u16(i + 2)); i += 4; break;
      case 0x17: { const q = b[i]; texto(o, ctx.le(b.subarray(i + 1, i + 1 + q)), 1); i += 1 + q; break; }
      case 0x19: { const g = b[i], w = u16(i + 1), q = 3 + (g & 4 ? (w + 1) * 2 : 0); for (let k = 0; k < q; k++) o.push(b[i + k]); i += q; break; }
      case 0x1c: case 0x1d: o.push(b[i++]); break;
      case 0x1e: case 0x21: case 0x29: o.push(b[i], b[i + 1]); i += 2; break;
      case 0x1f: for (let k = 0; k < 8; k++) o.push(b[i + k]); i += 8; break;
      case 0x20: {
        for (let k = 0; k < 7; k++) o.push(0); i += 7; const nc = b[extra] || 256, nl = u16(extra + 1); extra += 3; ex.push(nc - 1); p16(ex, nl - 1);
        for (let k = 0; k < nc * nl; k++) { const tp = b[extra++]; ex.push(tp === 1 || tp === 2 || tp === 4 || tp === 16 ? tp : 0); if (tp === 2) { const q = b[extra]; texto(ex, ctx.le(b.subarray(extra + 1, extra + 1 + q)), 2); extra += 1 + q; } else { for (let j = 0; j < 8; j++) ex.push(b[extra + j]); extra += 8; } } break;
      }
      case 0x22: o.push(b[i], b[i + 1], b[i + 2]); i += 3; break;
      case 0x23: p16(o, u16(i)); p16(o, 0); i += 14; break;
      case 0x24: ref(i); i += 3; break;
      case 0x25: area(i); i += 6; break;
      case 0x26: case 0x27: case 0x28: for (let k = 0; k < 6; k++) o.push(b[i + k]); i += 6; break;
      case 0x2a: p16(o, 0); p16(o, 0); i += 3; break;
      case 0x2b: for (let k = 0; k < 8; k++) o.push(0); i += 6; break;
      case 0x2c: ref(i, true); i += 3; break;
      case 0x2d: area(i, true); i += 6; break;
      case 0x3a: aba(i); ref(i + 14); i += 17; break;
      case 0x3b: aba(i); area(i + 14); i += 20; break;
      case 0x3c: aba(i); p16(o, 0); p16(o, 0); i += 17; break;
      case 0x3d: aba(i); for (let k = 0; k < 8; k++) o.push(0); i += 20; break;
      default: throw new NaoDa('pedaço 0x' + t0.toString(16));
    }
  }
  return { bytes: Uint8Array.from([...o, ...ex]), n: o.length };
}

export async function lerXls95(bytes, { nomeArquivo = 'planilha.xls', aoProgresso = () => {}, agora } = {}) {
  const b = ehOle(bytes) ? lerOle(bytes).parte('Book') : bytes; if (!b || b.length < 8) throw new Error('O arquivo .xls está quebrado.');
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength), u16 = (p) => v.getUint16(p, true), u32 = (p) => v.getUint32(p, true);
  const seguir = function* (p) { while (p + 4 <= b.length) { const id = u16(p), n = u16(p + 2); if (p + 4 + n > b.length) return; yield { id, i: p + 4, n, prox: p + 4 + n }; p += 4 + n; } };
  const fora = new Map(), conta = (k, n = 1) => fora.set(k, (fora.get(k) || 0) + n); let dec = codigo(1252); const le = (x) => dec.decode(x), t8 = (p) => le(b.subarray(p + 1, p + 1 + b[p])), t16 = (p) => le(b.subarray(p + 2, p + 2 + u16(p)));
  const ver = b[1] === 8 && u16(4) !== 0 ? 5 : b[1] === 8 ? 3 : b[1] === 4 ? 4 : b[1] === 2 ? 3 : 2; /* b[1] = 8 com versão 0: o .xls simples de sistemas (as células são as do Excel 3) */
  const abas = [], fontes = [], fmts = { ...FORMATOS_EMBUTIDOS }, fmt2 = [], xfs = [], nomes = [], brutos = [], ctx = { nomes, abas, externas: [], internos: [true], nomesDeFora: [], le }; let paleta = null, d1904 = false; const pasta = {};
  const doLivro = (r) => {
    const { id, i } = r;
    if (id === 0x2f) throw new Error('Este arquivo tem senha para abrir. Abra por Arquivo › Abrir do Excel, que pergunta a senha.');
    if (id === 0x42) dec = codigo(u16(i)); else if (id === 0x22) d1904 = !!u16(i);
    else if (id === 0x85 && ver === 5) abas.push({ pos: u32(i), oculta: (b[i + 4] & 3) === 2 ? 'muito' : (b[i + 4] & 3) === 1, tipo: b[i + 5], nome: t8(i + 6) });
    else if (id === 0x12) pasta.est = u16(i); else if (id === 0x19) pasta.jan = u16(i); else if (id === 0x13) pasta.senha = u16(i);
    else if (id === 0x31 && ver === 5) { const g = u16(i + 2); fontes.push({ tam: u16(i) / 20, i: !!(g & 2), st: !!(g & 8), icv: u16(i + 4), b: u16(i + 6) >= 600, u: !!b[i + 10], nome: t8(i + 14) }); }
    else if (id === 0x41e) { if (ver === 5) fmts[u16(i)] = t8(i + 2); else fmt2.push(t8(i + 2)); } else if (id === 0x1e) fmt2.push(t8(i));
    else if (id === 0xe0) xfs.push({ f: u16(i), nf: u16(i + 2), lib: !(u16(i + 4) & 1), al: b[i + 6], or: b[i + 7] & 3, a: u32(i + 8), b: u32(i + 12) });
    else if (id === 0x443 || id === 0x243) xfs.push({ nf: b[i + 1] }); else if (id === 0x43) xfs.push({ nf: b[i + 2] & 0x3f });
    else if (id === 0x92) { paleta = []; for (let k = 0; k < u16(i); k++) paleta.push([b[i + 2 + k * 4], b[i + 3 + k * 4], b[i + 4 + k * 4]].map((x) => x.toString(16).padStart(2, '0')).join('')); }
    else if (id === 0x18 && ver === 5) { const g = u16(i), n = b[i + 3], q = le(b.subarray(i + 14, i + 14 + n)); nomes.push({ n: q, pronto: !!(g & 0x20), oculto: !!(g & 1), macro: !!(g & 0xe), loc: u16(i + 8) }); brutos.push([i + 14 + n, u16(i + 4)]); }
    else return false; return true;
  };
  if (ver === 5) for (const r of seguir(0)) { if (r.id === 0x0a) break; doLivro(r); }
  const cor = (n) => { if (n >= 64 || n === 0x7f) return null; if (n >= 8 && paleta && paleta[n - 8]) return '#' + paleta[n - 8]; const h = corDe({ indexed: String(n) }, null); return h ? h.toLowerCase() : null; };
  const base = fontes[0] || { nome: ver === 5 ? 'Arial' : '', tam: 10 }, AL = [null, 'e', 'c', 'd', 'e', 'e', 'c'], AV = ['t', 'm', null, 'm']; let estilo = [];
  const estilos = () => xfs.map((x) => {
    const e = {}; if (ver !== 5) { const nf = fmt2.length ? fmt2[x.nf] : fmts[x.nf]; if (nf && !/^general$/i.test(nf)) e.nf = nf; return e; }
    const f = fontes[x.f >= 4 ? x.f - 1 : x.f] || base; if (f.b) e.b = true; if (f.i) e.i = true; if (f.u) e.u = true; if (f.st) e.st = true; if (f.tam && f.tam !== 11) e.tam = f.tam; if (f.nome && f.nome !== base.nome) e.fonte = f.nome; const cf = cor(f.icv); if (cf && cf !== '#000000') e.cor = cf;
    const pad = (x.a >>> 16) & 63; if (pad) { const q = cor(x.a & 127) || (pad === 1 ? null : cor((x.a >>> 7) & 127)); if (q) e.fundo = q; }
    const L = [['l', (x.b >>> 3) & 7, (x.b >>> 16) & 127], ['r', (x.b >>> 6) & 7, (x.b >>> 23) & 127], ['t', x.b & 7, (x.b >>> 9) & 127], ['b', (x.a >>> 22) & 7, x.a >>> 25]].filter((q) => q[1]);
    if (L.length) { e.bd = {}; for (const [k, t, c] of L) { e.bd[k] = GROSSO[t] || 1; if (![1, 2, 5].includes(t) && TIPO_BD[t]) (e.bdt || (e.bdt = {}))[k] = TIPO_BD[t]; const h = cor(c); if (h && h !== '#000000' && !e.bdc) e.bdc = h; } }
    const nf = fmts[x.nf]; if (nf && !/^general$/i.test(nf)) e.nf = nf; if (AL[x.al & 7]) e.al = AL[x.al & 7]; if (AV[(x.al >> 4) & 3]) e.av = AV[(x.al >> 4) & 3]; if (x.al & 8) e.qb = true; if (x.or === 2) e.rot = 90; else if (x.or === 3) e.rot = 180; if (x.lib) e.lib = true; return e;
  });
  if (ver === 5) estilo = estilos(); else { for (const r of seguir(0)) if (![0x42, 0x2f, 0x22, 0x41e, 0x1e, 0x443, 0x243, 0x43].includes(r.id)) continue; else doLivro(r); estilo = estilos(); abas.push({ pos: 0, tipo: 0, oculta: false, nome: nomeArquivo.replace(/\.[^.]+$/, '').slice(0, 31) || 'Planilha1' }); }
  if (!abas.length) abas.push({ pos: 0, tipo: 0, oculta: false, nome: 'Planilha1' }); /* uma folha só, sem livro (o .xls simples com a versão 5) */
  const formula = (ini, n, base2) => { try { const q = conta95(b, ini, n, ctx); return formulaDoBiff(q.bytes, 0, q.n, ctx, base2); } catch (e) { if (!(e instanceof NaoDa) && !(e instanceof RangeError)) throw e; return null; } };
  const lidas = [];
  abas.forEach((A, na) => {
    if (A.tipo !== 0) { conta(A.tipo === 2 ? 'Abas de gráfico' : 'Abas de macro antiga'); return; }
    aoProgresso({ fase: 'aba', aba: A.nome, i: na + 1, n: abas.length, linha: 0 });
    const s = { nome: A.nome, oculta: A.oculta, cel: [], larg: {}, alt: {}, ocL: {}, ocC: {}, mesc: [], largP: 64, altP: 17, com: {}, ...(d1904 ? { d1904 } : {}) }, por = (l, c, x, q) => { const o = { l, c, e: estilo[x], ...q }; s.cel.push(o); return o; }; let fundo = 0, ult = null, congelado = false, nota = null; const pend = [], rep = [], mat = [], prot = {};
    const pagina = {}, KP = { u16, f64: (p) => v.getFloat64(p, true), texto: t8, largo: 0 }, dig = base.nome ? larguraDoDigito(base.nome, base.tam) : 7;
    const v2 = (i) => estilo[b[i + 4] & 63]; /* Excel 2: o formato vem na própria célula */
    for (const r of seguir(A.pos)) {
      const { id, i } = r; if (id === 0x809 || id === 0x409 || id === 0x209 || id === 0x09) { fundo++; if (fundo === 2) conta('Gráficos'); continue; } if (id === 0x0a) { if (--fundo <= 0) break; continue; } if (fundo > 1) continue;
      if (ver === 5 && registroDaPagina(pagina, id, i, r.n, KP)) continue; /* v0.6.330 (D-328) */
      switch (id) {
        case 0x203: por(u16(i), u16(i + 2), u16(i + 4), { v: v.getFloat64(i + 6, true) }); break;
        case 0x27e: por(u16(i), u16(i + 2), u16(i + 4), { v: rk(v, i + 6) }); break;
        case 0xbd: for (let k = 0, c = u16(i + 2); i + 4 + k * 6 + 6 <= r.prox - 2; k++) por(u16(i), c + k, u16(i + 4 + k * 6), { v: rk(v, i + 6 + k * 6) }); break;
        case 0x204: case 0xd6: por(u16(i), u16(i + 2), u16(i + 4), { v: t16(i + 6) }); break;
        case 0x205: por(u16(i), u16(i + 2), u16(i + 4), { v: b[i + 7] ? { e: ERROS[b[i + 6]] || '#N/A' } : !!b[i + 6] }); break;
        case 0x201: por(u16(i), u16(i + 2), u16(i + 4), {}); break;
        case 0xbe: for (let k = 0, c = u16(i + 2); i + 4 + k * 2 + 2 <= r.prox - 2; k++) por(u16(i), c + k, u16(i + 4 + k * 2), {}); break;
        case 0x02: por(u16(i), u16(i + 2), 0, { v: u16(i + 7), e: v2(i) }); break; case 0x03: por(u16(i), u16(i + 2), 0, { v: v.getFloat64(i + 7, true), e: v2(i) }); break;
        case 0x04: por(u16(i), u16(i + 2), 0, { v: t8(i + 7), e: v2(i) }); break; case 0x05: por(u16(i), u16(i + 2), 0, { v: b[i + 8] ? { e: ERROS[b[i + 7]] || '#N/A' } : !!b[i + 7], e: v2(i) }); break;
        case 0x06: case 0x206: case 0x406: {
          const d = ver === 2 ? 1 : 0, l = u16(i), c = u16(i + 2), o = por(l, c, u16(i + 4), ver === 2 ? { e: v2(i) } : {}), q = i + 6 + d; ult = null;
          if (u16(q + 6) === 0xffff) { const k = b[q]; if (k === 0) { ult = o; o.v = ''; } else if (k === 1) o.v = !!b[q + 2]; else if (k === 2) o.v = { e: ERROS[b[q + 2]] || '#N/A' }; else o.v = ''; } else o.v = v.getFloat64(q, true);
          if (ver !== 5) { o.semF = true; break; } const n = u16(i + 20); if (n === 5 && b[i + 22] === 1) pend.push([o, u16(i + 23), u16(i + 25)]); else { o.f = formula(i + 22, n, null); if (o.f == null) o.semF = true; } break;
        }
        case 0x207: case 0x07: if (ult) { ult.v = id === 0x07 ? t8(i) : t16(i); ult = null; } break;
        case 0x4bc: rep.push({ l1: u16(i), l2: u16(i + 2), c1: b[i + 4], c2: b[i + 5], i: i + 10, n: u16(i + 8) }); break;
        case 0x221: mat.push({ l1: u16(i), l2: u16(i + 2), c1: b[i + 4], c2: b[i + 5], i: i + 14, n: u16(i + 12) }); break;
        case 0x208: { const l = u16(i), h = u16(i + 6), g = r.n >= 16 ? u32(i + 12) : 0; if (g & 0x20) s.ocL[l] = 1; if (!(h & 0x8000) && h) s.alt[l] = Math.round(((h & 0x7fff) / 20) * (4 / 3)); break; }
        case 0x7d: { const z = Math.min(255, u16(i + 2)), w = larguraPx(u16(i + 4), dig), oc = u16(i + 8) & 1; for (let c = u16(i); c <= z; c++) { if (oc) s.ocC[c] = 1; s.larg[c] = w; } break; }
        case 0x24: for (let c = b[i]; c <= b[i + 1]; c++) s.larg[c] = larguraPx(u16(i + 2), dig); break;
        case 0x55: s.largP = Math.max(8, Math.ceil((u16(i) * dig + 2 * Math.ceil(dig / 4) + 1) / 8) * 8); break;
        case 0x225: { const h = u16(i + 2); if (h) s.altP = Math.round((h / 20) * (4 / 3)); break; }
        case 0x23e: { const g = u16(i); congelado = !!(g & 8); if (!(g & 2)) s.semGrade = 1; break; }
        case 0x41: if (congelado) s.cong = { l: u16(i + 2), c: u16(i) }; break;
        case 0x12: prot.on = !!u16(i); break; case 0x13: prot.senha = u16(i); break;
        case 0x1c: { const l = u16(i), n = u16(i + 4); if (l === 0xffff) { if (nota) nota.t += le(b.subarray(i + 6, r.prox)); break; } nota = { t: le(b.subarray(i + 6, Math.min(r.prox, i + 6 + n))) }; s.com[chave(l, u16(i + 2))] = nota; break; }
        case 0x5d: { const t = u16(i + 4); if (t !== 5 && t !== 25) conta('Desenhos e botões'); break; }
      }
    }
    for (const [o, l, c] of pend) { /* como no .xls de 97 (xls.js): a conta de matriz fica na primeira célula; a repetida anda com a célula */
      const dentro = (q) => o.l >= q.l1 && o.l <= q.l2 && o.c >= q.c1 && o.c <= q.c2, m = mat.find((q) => q.l1 === l && q.c1 === c && dentro(q));
      if (m) { if (o.l === m.l1 && o.c === m.c1) { o.f = formula(m.i, m.n, null); if (o.f == null) o.semF = true; else { o.da = 1; if (m.l2 > m.l1 || m.c2 > m.c1) o.area = m; } } else o.coberta = [m.l1, m.c1]; continue; }
      const q = rep.find((x) => dentro(x) && x.l1 <= l && l <= x.l2) || rep.find(dentro); o.f = q ? formula(q.i, q.n, { l: o.l, c: o.c, rel3d: false }) : null; if (o.f == null) o.semF = true;
    }
    if (ver === 5) { const refs = []; nomes.forEach((q, k) => { const cod = q.pronto && q.loc === na + 1 && q.n.length === 1 ? q.n.charCodeAt(0) : 0; if (cod === 6 || cod === 7) refs.push([cod, formula(...brutos[k], { l: 0, c: 0 })]); }); try { const q = paginaDoXls(pagina, refs); if (q) s.imp = q; } catch { /* fica a página padrão */ } }
    if (prot.on) s.prot = protDoXls({ senha: prot.senha }); lidas.push(s);
  });
  const nm = []; nomes.forEach((q, k) => { if (q.pronto || q.oculto || q.macro) return; const [ini, n] = brutos[k], ref = n ? formula(ini, n, { l: 0, c: 0 }) : null; if (ref) nm.push({ n: q.n, ref }); else conta('Nomes que não vieram'); });
  if (!lidas.length) throw new Error('O arquivo não tem nenhuma aba de planilha.');
  const r = montarLivro({ abas: lidas, nomes: nm, fonte: base.nome || undefined, tam: base.tam, fora, nomeArquivo, bytes: bytes.length, agora, tipo: 'xls', aoProgresso, protPasta: pasta.est ? { ...(pasta.senha ? { a: { password: pasta.senha.toString(16).toUpperCase().padStart(4, '0') } } : {}), ...(pasta.jan ? { j: 1 } : {}) } : null });
  if (ver !== 5) r.relatorio.avisos.push('Este .xls é de um formato muito antigo ou simplificado: vieram os valores e o formato dos números. Conta, se havia, veio com o resultado.'); return r;
}
