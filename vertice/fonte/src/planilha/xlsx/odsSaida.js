/* Vértice Docs v0.6.243 — salvar a planilha como .ods (OpenDocument, do LibreOffice e do Google).
   Vai: valores, fórmulas com o resultado, matrizes, estilos, tabelas com as cores, larguras, alturas, ocultas, grupos, mescladas, painéis congelados,
   links, comentários, nomes, validação, formatação condicional, filtros, gráficos, imagens, formas, proteção e configurar página. O que não cabe no
   formato vai num aviso. Sem tela. */
import { MIME_FIGURA } from '../../nucleo/figuras.js';
import { criarZip } from './zip.js';
import { comPaineisParaExcel } from './painelXlsx.js';
import { xmlDoGraficoObjeto, planoDoXml } from './graficosXlsx.js';
import { formaDoBotao, ancoraMais } from './formasXlsx.js';
import { lerGuardada } from '../formula.js';
import { formatar, ehFormatoData } from '../formato.js';
import { chave, lerChave, letraCol, MAX_COL, MAX_LIN } from '../ref.js';
import { valorGuardado, largPadrao, altPadrao } from '../modelo.js';
import { estiloDeTabelaEm, juntarComTabela } from '../tabelaEstilo.js';
import { ehErro } from '../valores.js';
import { POR_EN } from '../nomesFuncoes.js';
import { temFoto, caberFoto } from '../fotoCelula.js';
import { temMini } from '../minigraficos.js';
import { PAPEIS, normalizarImp, lerIntervalo } from '../impressao.js';
import { pode } from '../protecao.js';
import { estilosDoGrafico, graficoParaOds, NS_ODS, CAB_ODS } from './odsGrafico.js';
import { abaOds, arvoreDe, versaoLo, e, formulaOds, numeroOds, paragrafos, paragrafosRico } from './odsTexto.js';
import { condicionaisParaOds, faixasTx, filtroParaOds, formaParaOds, miolodoEstilo, quadroPos, validacoesParaOds } from './odsSaidaExtras.js';
import { ODS_PODE } from './ods.js'; import { rtDe } from '../ricoCelula.js';

/** v0.6.314: a letra inteira do pedaço, com o que está desligado também (senão ele herda da célula) */
const letraRicaOds = (r) => ` fo:font-weight="${r.b ? 'bold' : 'normal'}" fo:font-style="${r.i ? 'italic' : 'normal'}" style:text-underline-style="${r.u ? 'solid' : 'none'}"${r.u ? ' style:text-underline-width="auto" style:text-underline-color="font-color"' : ''} style:text-line-through-style="${r.st ? 'solid' : 'none'}" fo:font-size="${r.tam || 11}pt" fo:color="${/^#[0-9a-f]{6}$/i.test(r.cor || '') ? r.cor : '#000000'}"${r.fonte ? ` fo:font-family="${e(r.fonte)}"` : ''} style:text-position="${r.va ? r.va + ' 58%' : '0% 100%'}"`;

export const MIME_ODS = 'application/vnd.oasis.opendocument.spreadsheet';
const pol = (px) => `${Math.round((px / 96) * 10000) / 10000}in`;
const DIG = { sha1: 'http://www.w3.org/2000/09/xmldsig#sha1', sha256: 'http://www.w3.org/2000/09/xmldsig#sha256', excel: 'http://docs.oasis-open.org/office/ns/table/legacy-hash-excel' };
const bytesDe = (src) => { const s = atob(src.slice(src.indexOf(',') + 1)), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
const dois = (n) => String(n).padStart(2, '0');
/** número com formato de data → o texto da data, quando dá para voltar no mesmo número; senão null */
function dataIso(v) {
  if (!(v >= 61 && v < 2958466)) return null; const seg = Math.round((v % 1) * 86400); if (Math.abs((v % 1) * 86400 - seg) > 1e-4 || seg >= 86400) return null;
  const d = new Date(Math.round((Math.floor(v) - 25569) * 86400000)), dia = `${d.getUTCFullYear()}-${dois(d.getUTCMonth() + 1)}-${dois(d.getUTCDate())}`; return seg ? `${dia}T${dois(Math.floor(seg / 3600))}:${dois(Math.floor(seg / 60) % 60)}:${dois(seg % 60)}` : dia;
}
const temSenhaExcel = (p) => !!(p && p.a && (p.a.hashValue || p.a.password));
const chaveOds = (p) => (p && p.ods && DIG[p.ods.d] ? ` table:protection-key="${e(p.ods.k)}" table:protection-key-digest-algorithm="${DIG[p.ods.d]}"` : '');

/** conteudo da planilha → { bytes, avisos }. motor: já calculado. ceder: pausa entre linhas (planilha grande). */
export async function gravarOds(conteudo, motor, { agora = new Date(), titulo = '', ceder = null, vista = null } = {}) {
  const m = motor, c = comPaineisParaExcel(conteudo, m), conta = new Map(), fora = (k, n = 1) => conta.set(k, (conta.get(k) || 0) + n), avisos = [];
  const arquivos = [], man = [], estCel = [], estCol = new Map(), estLin = new Map(), estG = new Map(), estT = new Map(), nums = new Map(), cfs = new Map(), fontes = new Set();
  const cached = (mapa, pre, k, fazer) => { let q = mapa.get(k); if (!q) { q = { n: pre + (mapa.size + 1) }; q.xml = fazer(q.n); mapa.set(k, q); } return q.n; };
  const nf = (cod) => cached(nums, 'N', cod, (n) => numeroOds(cod, n));
  const doCol = (w, quebra = false) => cached(estCol, 'co', `${w}|${quebra}`, (n) => `<style:style style:name="${n}" style:family="table-column"><style:table-column-properties style:column-width="${pol(w)}"${quebra ? ' fo:break-before="page"' : ''}/></style:style>`); /* v0.6.330: a quebra de coluna também */
  const doLin = (h, fixa, quebra) => cached(estLin, 'ro', `${h}|${fixa}|${quebra}`, (n) => `<style:style style:name="${n}" style:family="table-row"><style:table-row-properties style:row-height="${pol(h)}" style:use-optimal-row-height="${!fixa}"${quebra ? ' fo:break-before="page"' : ''}/></style:style>`);
  const doG = (p) => cached(estG, 'gr', p, (n) => `<style:style style:name="${n}" style:family="graphic"><style:graphic-properties${p}/></style:style>`);
  const doT = (t, p) => cached(estT, t === 'p' ? 'P' : 'T', t + p, (n) => `<style:style style:name="${n}" style:family="${t === 'p' ? 'paragraph' : 'text'}"><style:${t === 'p' ? 'paragraph' : 'text'}-properties${p}/></style:style>`);
  const porS = [], porK = new Map(), estilos = c.estilos || [{}];
  const doE = (s, tb, bool) => { /* o estilo s (com o da tabela por baixo) → o nome, ou '' quando é o comum */
    if (!tb && !bool && porS[s] !== undefined) return porS[s]; const est = tb ? juntarComTabela(tb, estilos[s] || {}) : estilos[s] || {}, k = JSON.stringify(est) + (bool ? '|b' : ''); let n = porK.get(k);
    if (n === undefined) { const mi = miolodoEstilo(est), f = est.nf && !/^general$/i.test(est.nf) ? nf(est.nf) : bool ? 'Nbool' : ''; if (est.fonte) fontes.add(est.fonte); if (mi || f) { n = 'ce' + (estCel.length + 1); estCel.push(`<style:style style:name="${n}" style:family="table-cell" style:parent-style-name="Default"${f ? ` style:data-style-name="${f}"` : ''}>${mi}</style:style>`); } else n = ''; porK.set(k, n); }
    if (!tb && !bool) porS[s] = n; return n;
  };
  const doCf = (x) => cached(cfs, 'cf', JSON.stringify(x), (n) => `<style:style style:name="${n}" style:family="table-cell" style:parent-style-name="Default">${miolodoEstilo(x)}</style:style>`);
  const figs = new Map(), figura = (src) => { let n = figs.get(src); if (!n) { const ext = ((/^data:image\/([\w-]+)/.exec(src) || [])[1] || 'png').replace('jpeg', 'jpg').replace('x-', ''); n = `Pictures/figura${figs.size + 1}.${ext}`; figs.set(src, n); arquivos.push({ nome: n, dados: bytesDe(src) }); man.push([n, MIME_FIGURA[ext] || `image/${ext}`]); } return `<draw:image xlink:href="${n}" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/>`; };
  const nomeDe = (id) => (c.abas[id] ? c.abas[id].nome : null), linkDe = (lk) => (lk.url || lk.u ? lk.url || lk.u : nomeDe(lk.aba || lk.a) ? `#${abaOds(nomeDe(lk.aba || lk.a)).slice(1)}.${lk.ref || lk.r || 'A1'}` : null);
  const lerLigado = (g) => { const id = g.aba || c.ordem.find((x) => c.abas[x].nome === g.abaNome), p = lerChave(String(g.ref || '').replace(/\$/g, '')); if (!c.abas[id] || !p) return null; const cel = c.abas[id].cel[chave(p.l, p.c)], v = cel && cel.vc !== undefined ? cel.vc : m.valor(id, p.l, p.c); return v == null ? '' : formatar(v, (estilos[(cel && cel.s) || 0] || {}).nf).t; };
  let nObj = 0, nVal = 0, soValor = 0; const semLo = new Set(), novas = new Set(), exemplos = [], regras = [], tabelas = [], bancos = [], paginas = [], mestres = [], vistas = [], estAba = [];
  const abas = c.ordem.map((id) => c.abas[id]), existe = new Set(abas.map((a) => a.nome));

  for (const [ia, aba] of abas.entries()) {
    if (ceder) await ceder(); const id = c.ordem[ia], larg = (k) => (aba.larg && aba.larg[k] != null ? aba.larg[k] : largPadrao(aba)), alt = (l) => (aba.alt && aba.alt[l] != null ? aba.alt[l] : altPadrao(aba)), imp = normalizarImp(aba.imp);
    /* tudo que ocupa lugar: células, o que a fórmula espalha, comentários, objetos, tabelas, mescladas e validação */
    const linhas = new Map(), por = (l, k) => { let L = linhas.get(l); if (!L) linhas.set(l, (L = new Map())); let x = L.get(k); if (!x) L.set(k, (x = {})); return x; };
    for (const k in aba.cel || {}) { const p = lerChave(k), q = aba.cel[k]; if (p && q && (q.v !== undefined || q.f != null || q.s || q.im)) por(p.l, p.c).cel = q; }
    const matriz = new Map(); for (const [k, s] of (m.spillDe && m.spillDe[id]) || new Map()) {
      let livre = s.l2 < MAX_LIN; for (let i = s.l1; i <= s.l2 && livre; i++) for (let j = s.c1; j <= s.c2; j++) { if (i === s.l1 && j === s.c1) continue; const x = linhas.get(i) && linhas.get(i).get(j); if (x && x.cel && (x.cel.f != null || (x.cel.v !== undefined && x.cel.v !== ''))) { livre = false; break; } }
      if (!livre) continue; matriz.set(k, s); for (let i = s.l1; i <= s.l2; i++) for (let j = s.c1; j <= s.c2; j++) if (i !== s.l1 || j !== s.c1) { const v = s.m.d[i - s.l1][j - s.c1]; por(i, j).esp = v == null ? 0 : v; }
    }
    for (const k in aba.com || {}) { const p = lerChave(k); if (p) por(p.l, p.c).com = aba.com[k]; }
    const tabs = Object.values(c.tabelas || {}).filter((t) => t && t.aba === id); for (const t of tabs) for (let l = t.l1; l <= t.l2; l++) for (let k = t.c1; k <= t.c2; k++) { const tb = estiloDeTabelaEm(c, id, l, k); if (tb) por(l, k).tb = tb; }
    for (const t of aba.mesc || []) { const [a, b] = String(t).split(':').map(lerChave); if (!a || !b) continue; por(a.l, a.c).mesc = [b.l - a.l + 1, b.c - a.c + 1]; for (let l = a.l; l <= b.l; l++) for (let k = a.c; k <= b.c; k++) if (l !== a.l || k !== a.c) por(l, k).cob = 1; }
    const vals = validacoesParaOds(aba, nVal, fora); nVal += vals.length; for (const v of vals) { regras.push(v.xml); for (const f of v.fs) for (let l = f.l1; l <= Math.min(f.l2, f.l1 + 4999); l++) for (let k = f.c1; k <= Math.min(f.c2, f.c1 + 255); k++) { const x = por(l, k); if (!x.val) x.val = v.nome; } } /* a regra da coluna inteira vale nas primeiras 5 mil linhas */
    if ((aba.val || []).some((r) => /[A-Z]1048576/.test(r.fx))) fora('regra de validação da coluna inteira, que vale nas primeiras 5.000 linhas');
    /* desenhos */
    const pôr = (o, dentro) => { let l = Math.max(0, o.l | 0), k = Math.max(0, o.c | 0); const x = por(l, k); (x.des || (x.des = [])).push(dentro); }; let z = 0;
    for (const o0 of aba.objs || []) {
      if (o0.tipo === 'grafico') {
        let xml = null; try { const x = xmlDoGraficoObjeto(c, m, aba, id, o0), r = x && planoDoXml(x); if (r && r.plano) xml = graficoParaOds(r.plano, o0.w, o0.h, (n) => existe.has(n), c.fonteBase || 'Calibri'); } catch { xml = null; }
        if (!xml) { fora('gráfico de um tipo que o .ods não tem'); continue; } const n = `Object ${++nObj}`; arquivos.push({ nome: `${n}/content.xml`, dados: xml }, { nome: `${n}/styles.xml`, dados: estilosDoGrafico() }); man.push([`${n}/content.xml`, 'text/xml'], [`${n}/styles.xml`, 'text/xml'], [`${n}/`, 'application/vnd.oasis.opendocument.chart']);
        pôr(o0, `<draw:frame draw:z-index="${z++}" draw:name="Gráfico ${nObj}" draw:style-name="${doG(' draw:stroke="none" draw:fill="none"')}"${quadroPos(o0.dx || 0, o0.dy || 0, o0.w, o0.h).at}><draw:object xlink:href="./${n}" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/></draw:frame>`); continue;
      }
      if (o0.tipo === 'imagem') { if (!o0.src) continue; pôr(o0, `<draw:frame draw:z-index="${z++}" draw:name="${e(o0.nome || 'Imagem')}" draw:style-name="${doG(`${o0.moldura ? ` draw:stroke="solid" svg:stroke-width="${o0.moldura.larg}pt" svg:stroke-color="${o0.moldura.cor}"` : ' draw:stroke="none"'} draw:fill="none"${o0.fh || o0.fv ? ` style:mirror="${[o0.fv && 'vertical', o0.fh && 'horizontal'].filter(Boolean).join(' ')}"` : ''}`)}"${quadroPos(o0.dx || 0, o0.dy || 0, o0.w, o0.h, o0.rot).at}>${figura(o0.src)}${o0.nome ? `<svg:desc>${e(o0.nome)}</svg:desc>` : ''}</draw:frame>`); if (o0.corte) fora('corte da imagem (ela vai inteira)'); continue; }
      if (o0.tipo !== 'forma' && o0.tipo !== 'botao') { fora(o0.tipo === 'assinatura' ? 'assinatura' : 'objeto'); continue; }
      const o = o0.tipo === 'botao' ? formaDoBotao(o0) : o0;
      for (const p of formaParaOds(o, { estG: doG, estT: doT, linkDe, figura, lerLigado, fora })) {
        const an = ancoraMais(aba, o.l, o.c, o.dx || 0, o.dy || 0, p.x, p.y), q = quadroPos(an.dx, an.dy, p.w, p.h, p.forma && p.forma.gira);
        if (p.linha) pôr(an, `<draw:line draw:z-index="${z++}" draw:style-name="${p.linha.n}" svg:x1="${q.cm(an.dx)}" svg:y1="${q.cm(an.dy + (p.linha.vira ? p.h : 0))}" svg:x2="${q.cm(an.dx + p.w)}" svg:y2="${q.cm(an.dy + (p.linha.vira ? 0 : p.h))}"/>`);
        else if (p.forma) pôr(an, `<draw:custom-shape draw:z-index="${z++}" draw:style-name="${p.forma.n}"${q.at}>${p.forma.txt}<draw:enhanced-geometry ${p.forma.d}/></draw:custom-shape>`);
        else pôr(an, `<draw:frame draw:z-index="${z++}"${q.at}>${p.xml}</draw:frame>`);
      }
    }
    if (temMini(aba)) fora('minigráfico', Object.keys(aba.mini).length); if (aba.seg && aba.seg.length) fora('grupo de botões de filtro', aba.seg.length); if (aba.din) fora('tabela dinâmica (vai com os valores e as cores)');
    if (aba.inter && aba.inter.length) fora('intervalo liberado da proteção', aba.inter.length); if (temSenhaExcel(aba.prot)) avisos.push(`A senha da aba "${aba.nome}" não vai no .ods: a aba vai protegida, mas sem senha.`);

    /* colunas */
    let cMax = 0; for (const L of linhas.values()) for (const k of L.keys()) if (k > cMax) cMax = k; for (const q of [aba.larg, aba.ocC, aba.grpC, aba.estC]) for (const k of Object.keys(q || {})) if (+k > cMax && (+k < 1024 || q !== aba.ocC)) cMax = +k; const fimC = Math.min(cMax, MAX_COL - 1);
    const cols = []; { let ant = null, n = 0, niv = 0, cab = false; const tit = !Object.keys(aba.grpC || {}).length && lerIntervalo(imp.titCol, 'c'); const solta = () => { if (n) cols.push(`<table:table-column ${ant}${n > 1 ? ` table:number-columns-repeated="${n}"` : ''}/>`); n = 0; };
      for (let k = 0; k <= fimC; k++) {
        const g = (aba.grpC && aba.grpC[k]) || 0; if (g !== niv) { solta(); while (niv < g) { let j = k, tudo = true; while (((aba.grpC || {})[j] || 0) > niv) { if (!(aba.ocC && aba.ocC[j])) tudo = false; j++; } cols.push(`<table:table-column-group${tudo ? ' table:display="false"' : ''}>`); niv++; } while (niv > g) { cols.push('</table:table-column-group>'); niv--; } }
        if (tit && k === tit.a) { solta(); cols.push('<table:table-header-columns>'); cab = true; }
        const s = (aba.estC && aba.estC[k]) || (aba.estCFim && k >= aba.estCFim.c && aba.estCFim.s) || 0, a = `table:style-name="${doCol(larg(k), k > 0 && imp.qC.includes(k))}"${aba.ocC && aba.ocC[k] ? ' table:visibility="collapse"' : ''} table:default-cell-style-name="${(s && doE(s)) || 'Default'}"`; if (a !== ant) solta(); ant = a; n++;
        if (tit && k === tit.b) { solta(); cols.push('</table:table-header-columns>'); cab = false; }
      }
      solta(); while (niv-- > 0) cols.push('</table:table-column-group>'); if (cab) cols.push('</table:table-header-columns>');
      const resto = MAX_COL - 1 - fimC, tudoOc = Number.isInteger(aba.ocCFim) || (aba.ocC && aba.ocC[MAX_COL - 1]); if (resto > 0) cols.push(`<table:table-column table:style-name="${doCol(largPadrao(aba))}"${tudoOc ? ' table:visibility="collapse"' : ''} table:number-columns-repeated="${resto}" table:default-cell-style-name="${(aba.estCFim && aba.estCFim.s && doE(aba.estCFim.s)) || 'Default'}"/>`);
    }

    /* linhas */
    const derrama = (n) => { const a = n.aba ? c.ordem.find((x) => c.abas[x].nome.toLowerCase() === n.aba.toLowerCase()) : id, s = a && m.spillDe && m.spillDe[a] && m.spillDe[a].get(n.l * 16384 + n.c); return s ? { nl: s.l2 - s.l1 + 1, nc: s.c2 - s.c1 + 1 } : null; }, formulas = new Map();
    const fTx = (f) => { let x = formulas.get(f); if (x === undefined) { try { const a = arvoreDe(f), q = versaoLo(a); if (q.sem.length) { q.sem.forEach((k) => semLo.add((POR_EN[k] || {}).pt || k)); x = null; } else { if (q.v) { novas.add(q.v); } x = 'of:=' + formulaOds(a, derrama); } } catch { x = null; } if (formulas.size < 50000) formulas.set(f, x); } return x; };
    const filt = new Set(); /* linhas que o filtro escondeu: o LibreOffice as mostra quando se limpa o filtro */ const fils = []; { if (aba.fil && aba.fil.fx) fils.push({ nome: `__Anonymous_Sheet_DB__${ia}`, fx: aba.fil.fx, fil: aba.fil }); for (const t of tabs) { const fx = `${letraCol(t.c1)}${t.l1 + 1}:${letraCol(t.c2)}${t.l2 + 1 - (t.tot ? 1 : 0)}`; if (!(aba.fil && aba.fil.fx === fx)) fils.push({ nome: t.nome, fx, fil: t.fil, setas: !!t.cab && !t.sf }); } for (const f of fils) { bancos.push(filtroParaOds(aba.nome, f, fora)); if (f.fil && Object.keys(f.fil.cr || {}).length) { const [a, b] = f.fx.split(':').map(lerChave); for (let l = a.l + 1; l <= b.l; l++) filt.add(l); } } }
    const celula = (l, k, x) => {
      const q = x.cel || {}, tag = x.cob ? 'covered-table-cell' : 'table-cell'; let v, f = null, at = '';
      if (x.esp !== undefined) v = x.esp; else if (q.f != null) { if (q.vc !== undefined) v = q.vc; else { try { v = m.valor(id, l, k); } catch { v = null; } } if (v == null) v = 0; f = /^TABLE\(/.test(q.f) ? null : fTx(q.f); if (f == null) { soValor++; if (exemplos.length < 4) exemplos.push(`${aba.nome}!${chave(l, k)}`); } } else v = valorGuardado(q);
      const st = doE(q.s || 0, x.tb, typeof v === 'boolean'), fmt = q.s || x.tb ? ((x.tb ? juntarComTabela(x.tb, estilos[q.s || 0] || {}) : estilos[q.s]) || {}).nf : '';
      if (st) at += ` table:style-name="${st}"`; if (x.val) at += ` table:content-validation-name="${x.val}"`;
      if (f) { at += ` table:formula="${e(f)}"`; const s = matriz.get(l * 16384 + k); if (s || q.da) at += ` table:number-matrix-columns-spanned="${s ? s.c2 - s.c1 + 1 : 1}" table:number-matrix-rows-spanned="${s ? s.l2 - s.l1 + 1 : 1}"`; }
      if (x.mesc) at += ` table:number-columns-spanned="${x.mesc[1]}" table:number-rows-spanned="${x.mesc[0]}"`;
      let dentro = '';
      if (v != null && !(v === '' && !f)) {
        if (ehErro(v)) { at += ` office:value-type="string" office:string-value="" calcext:value-type="error"`; dentro = `<text:p>${e(v.cod)}</text:p>`; }
        else if (typeof v === 'number') { const dt = fmt && ehFormatoData(fmt) ? dataIso(v) : null; at += dt ? ` office:value-type="date" office:date-value="${dt}" calcext:value-type="date"` : fmt && /%/.test(fmt) ? ` office:value-type="percentage" office:value="${v}" calcext:value-type="percentage"` : ` office:value-type="float" office:value="${v}" calcext:value-type="float"`; }
        else if (typeof v === 'boolean') at += ` office:value-type="boolean" office:boolean-value="${v}" calcext:value-type="boolean"`; else at += ` office:value-type="string"${f && v === '' ? ' office:string-value=""' : ''} calcext:value-type="string"`;
        const rt = q.rt && !f && rtDe(q); if (rt && rt.map((r) => r.t).join('') === v) dentro = paragrafosRico(rt, (r) => doT('t', letraRicaOds(r)), q.lk && linkDe(q.lk)); else if (!ehErro(v)) dentro = paragrafos(typeof v === 'string' ? v : fmt ? formatar(v, fmt).t : formatar(v, '').t, q.lk && linkDe(q.lk));
      }
      if (q.im && temFoto(q)) { const w = larg(k), h = alt(l), r = caberFoto(q.im, 0, 0, w, h); (x.des || (x.des = [])).push(`<draw:frame draw:z-index="${z++}"${quadroPos(r.x, r.y, r.w, r.h).at}>${figura(q.im.src)}${q.im.a ? `<svg:desc>${e(q.im.a)}</svg:desc>` : ''}</draw:frame>`); fora('foto na célula (vai como imagem por cima dela)'); }
      if (x.com) { const n = x.com; let t = n.t || ''; for (const r of n.r || []) t += `\n\n${r.a ? r.a + ' respondeu: ' : 'Resposta: '}${r.t}`; dentro = `<office:annotation office:display="false">${n.a ? `<dc:creator>${e(n.a)}</dc:creator>` : ''}${paragrafos(t)}</office:annotation>` + dentro; }
      if (x.des) dentro += x.des.join(''); return { tag, at, dentro };
    };
    const corpo = [], ordem = [...linhas.keys()], junta = (q) => { for (const k of Object.keys(q || {})) if (q[k] && !linhas.has(+k)) { linhas.set(+k, null); ordem.push(+k); } }, fimOc = aba.ocL && aba.ocL[MAX_LIN - 1]; let iniOc = MAX_LIN; if (fimOc) { while (iniOc > 0 && aba.ocL[iniOc - 1]) iniOc--; }
    junta(aba.alt); junta(aba.grpL); junta(aba.estL); for (const k of Object.keys(aba.ocL || {})) if (aba.ocL[k] && +k < iniOc && !linhas.has(+k)) { linhas.set(+k, null); ordem.push(+k); }
    const titL = !Object.keys(aba.grpL || {}).length && lerIntervalo(imp.titLin, 'l'), quebras = new Set(imp.qL); for (const l of [...quebras, ...(titL ? [titL.a, titL.b, titL.b + 1] : [])]) if (l < MAX_LIN && !linhas.has(l)) { linhas.set(l, null); ordem.push(l); }
    ordem.sort((a, b) => a - b); let prox = 0, nivL = 0, feitas = 0; const presa = !!(aba.objs && aba.objs.length), padrao = doLin(altPadrao(aba), presa, false), vazia = (n) => { if (n > 0) corpo.push(`<table:table-row table:style-name="${padrao}"${n > 1 ? ` table:number-rows-repeated="${n}"` : ''}><table:table-cell${fimC + 1 > 1 ? ` table:number-columns-repeated="${MAX_COL}"` : ''}/></table:table-row>`); };
    for (const l of ordem) {
      if (l >= iniOc) break; if (ceder && ++feitas % 100 === 0) await ceder();
      const g = (aba.grpL && aba.grpL[l]) || 0; if (l > prox) { while (nivL > 0) { corpo.push('</table:table-row-group>'); nivL--; } vazia(l - prox); }
      while (nivL > g) { corpo.push('</table:table-row-group>'); nivL--; } while (nivL < g) { let j = l, tudo = true; while (((aba.grpL || {})[j] || 0) > nivL) { if (!(aba.ocL && aba.ocL[j])) tudo = false; j++; } corpo.push(`<table:table-row-group${tudo ? ' table:display="false"' : ''}>`); nivL++; }
      if (titL && l === titL.a) corpo.push('<table:table-header-rows>');
      const L = linhas.get(l) || new Map(), sL = (aba.estL && aba.estL[l]) || 0, enche = sL ? doE(sL) : '', cs = []; let k0 = 0, rep = null, nr = 0; const solta = () => { if (rep) cs.push(`<table:${rep}${nr > 1 ? ` table:number-columns-repeated="${nr}"` : ''}/>`); rep = null; nr = 0; }, sem = (n) => { if (n <= 0) return; const q = `table-cell${enche ? ` table:style-name="${enche}"` : ''}`; if (rep !== q) { solta(); rep = q; } nr += n; };
      for (const k of [...L.keys()].sort((a, b) => a - b)) { sem(k - k0); const x = celula(l, k, L.get(k)), q = x.tag + x.at; if (!x.dentro && !/spanned|formula/.test(x.at)) { if (rep !== q) { solta(); rep = q; } nr++; } else { solta(); cs.push(`<table:${q}>${x.dentro}</table:${x.tag}>`); } k0 = k + 1; }
      if (enche || !k0) sem(MAX_COL - k0); solta();
      const h = alt(l), fixa = presa || !!(aba.alt && aba.alt[l] != null), oc = aba.ocL && aba.ocL[l]; corpo.push(`<table:table-row table:style-name="${doLin(h, fixa, quebras.has(l))}"${oc ? ` table:visibility="${filt.has(l) ? 'filter' : 'collapse'}"` : ''}>${cs.join('')}</table:table-row>`);
      if (titL && l === titL.b) corpo.push('</table:table-header-rows>'); prox = l + 1;
    }
    while (nivL-- > 0) corpo.push('</table:table-row-group>');
    if (fimOc) { vazia(iniOc - prox); corpo.push(`<table:table-row table:style-name="${padrao}" table:visibility="collapse" table:number-rows-repeated="${MAX_LIN - iniOc}"><table:table-cell table:number-columns-repeated="${MAX_COL}"/></table:table-row>`); } else if (Object.keys(aba.estC || {}).length || aba.estCFim || !corpo.length) vazia(MAX_LIN - prox);

    /* a aba */
    const P = aba.prot, podeOds = P ? ODS_PODE.filter(([, x]) => pode(aba, x)).map(([n]) => ` loext:${n}="true"`).join('') : '', area = imp.area && imp.area.split(/[;,]/).every((x) => /^[A-Z]+\d+(:[A-Z]+\d+)?$/.test(x)) ? ` table:print-ranges="${e(imp.area.split(/[;,]/).map((x) => faixasTx(aba.nome, x)).join(' '))}"` : '';
    estAba.push(`<style:style style:name="ta${ia + 1}" style:family="table" style:master-page-name="pagina${ia + 1}"><style:table-properties table:display="${!aba.oculta}" style:writing-mode="lr-tb"${aba.cor ? ` table:tab-color="${aba.cor}"` : ''}/></style:style>`);
    const nomesAba = Object.values(c.nomes || {}).filter((n) => n && n.n && n.ref && n.loc === id).map((n) => nomeOds(n, aba.nome, derrama, fora)).join('');
    tabelas.push(`<table:table table:name="${e(aba.nome)}" table:style-name="ta${ia + 1}"${P ? ` table:protected="true"${chaveOds(P)}` : ''}${area}>${P ? `<loext:table-protection${podeOds}/>` : ''}${cols.join('')}${corpo.join('')}${nomesAba ? `<table:named-expressions>${nomesAba}</table:named-expressions>` : ''}${condicionaisParaOds(aba, doCf, fora)}</table:table>`);
    pagina(imp, ia + 1, paginas, mestres); vistas.push(vistaDa(aba, vista && vista.abas && c.ordem[ia] in vista.abas ? vista.abas[c.ordem[ia]] : aba.vistaXl));
  }

  const nomesG = Object.values(c.nomes || {}).filter((n) => n && n.n && n.ref && !n.loc).map((n) => nomeOds(n, abas[0].nome, () => null, fora)).join('');
  const base = c.fonteBase || 'Calibri', tam = c.tamBase || 11; fontes.add(base);
  const letras = `<office:font-face-decls>${[...fontes].map((f) => `<style:font-face style:name="${e(f)}" svg:font-family="${e(/\s/.test(f) ? `'${f}'` : f)}"/>`).join('')}</office:font-face-decls>`, xs = (mp) => [...mp.values()].map((q) => q.xml).join('');
  const pp = c.protPasta; if (temSenhaExcel(pp)) avisos.push('A senha da pasta de trabalho não vai no .ods: as abas vão protegidas, mas sem senha.');
  const content = `${CAB_ODS}<office:document-content ${NS_ODS}>${letras}<office:automatic-styles>${xs(estCol)}${xs(estLin)}${estAba.join('')}<number:boolean-style style:name="Nbool"><number:boolean/></number:boolean-style>${xs(nums)}${estCel.join('')}${xs(estG)}${xs(estT)}</office:automatic-styles><office:body><office:spreadsheet${pp ? ` table:structure-protected="true"${chaveOds(pp)}` : ''}>`
    + `<table:calculation-settings table:case-sensitive="false" table:automatic-find-labels="false" table:use-regular-expressions="false" table:use-wildcards="true"${c.iter ? `><table:iteration table:status="enable" table:steps="${c.iter.n}" table:maximum-difference="${c.iter.d}"/></table:calculation-settings>` : '/>'}${regras.length ? `<table:content-validations>${regras.join('')}</table:content-validations>` : ''}${tabelas.join('')}${nomesG ? `<table:named-expressions>${nomesG}</table:named-expressions>` : ''}${bancos.length ? `<table:database-ranges>${bancos.join('')}</table:database-ranges>` : ''}</office:spreadsheet></office:body></office:document-content>`;
  const styles = `${CAB_ODS}<office:document-styles ${NS_ODS}>${letras}<office:styles><style:default-style style:family="table-cell"><style:text-properties style:font-name="${e(base)}" fo:font-size="${tam}pt" fo:language="pt" fo:country="BR"/></style:default-style><style:style style:name="Default" style:family="table-cell"><style:table-cell-properties style:vertical-align="bottom" fo:padding="0.02cm"/><style:text-properties style:font-name="${e(base)}" fo:font-size="${tam}pt"/></style:style>${xs(cfs)}</office:styles><office:automatic-styles>${paginas.join('')}</office:automatic-styles><office:master-styles>${mestres.join('')}</office:master-styles></office:document-styles>`;
  const ci = (n, t, v) => `<config:config-item config:name="${n}" config:type="${t}">${e(v)}</config:config-item>`, visivel = abas[c.ordem.indexOf((vista && vista.ativa) || (c.importado && c.importado.ativa))], aberta = visivel && !visivel.oculta ? visivel : abas.find((a) => !a.oculta) || abas[0];
  const settings = `${CAB_ODS}<office:document-settings xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0" xmlns:ooo="http://openoffice.org/2004/office" office:version="1.3"><office:settings><config:config-item-set config:name="ooo:view-settings"><config:config-item-map-indexed config:name="Views"><config:config-item-map-entry>${ci('ViewId', 'string', 'view1')}<config:config-item-map-named config:name="Tables">${abas.map((a, i) => `<config:config-item-map-entry config:name="${e(a.nome)}">${vistas[i].map((q) => ci(...q)).join('')}</config:config-item-map-entry>`).join('')}</config:config-item-map-named>${ci('ActiveTable', 'string', aberta.nome)}</config:config-item-map-entry></config:config-item-map-indexed></config:config-item-set></office:settings></office:document-settings>`;
  const quando = agora.toISOString().replace(/\.\d+Z$/, 'Z'), meta = `${CAB_ODS}<office:document-meta ${NS_ODS}><office:meta><meta:generator>Vértice Docs</meta:generator>${titulo ? `<dc:title>${e(titulo)}</dc:title>` : ''}<meta:creation-date>${quando}</meta:creation-date><dc:date>${quando}</dc:date></office:meta></office:document-meta>`;
  const manifesto = `${CAB_ODS}<manifest:manifest xmlns:manifest="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0" manifest:version="1.3">${[['/', MIME_ODS], ['content.xml', 'text/xml'], ['styles.xml', 'text/xml'], ['meta.xml', 'text/xml'], ['settings.xml', 'text/xml'], ...man].map(([n, t]) => `<manifest:file-entry manifest:full-path="${e(n)}"${n === '/' ? ' manifest:version="1.3"' : ''} manifest:media-type="${t}"/>`).join('')}</manifest:manifest>`;
  if (soValor) avisos.push(`${soValor === 1 ? 'Uma fórmula vai' : `${soValor.toLocaleString('pt-BR')} fórmulas vão`} só com o valor (${exemplos.join(', ')}${soValor > exemplos.length ? '…' : ''})${semLo.size ? `: o LibreOffice não tem ${[...semLo].slice(0, 4).join(', ')}${semLo.size > 4 ? '…' : ''}` : ''}.`);
  if (novas.size) avisos.push(`Usa funções novas do Excel: precisam do LibreOffice ${novas.has('25.8') ? '25.8' : '24.8'} ou mais novo para calcular.`);
  if (conta.size) avisos.push(`O .ods não leva igual: ${[...conta].map(([k, n]) => (n > 1 ? `${k} (${n.toLocaleString('pt-BR')})` : k)).join('; ')}.`);
  const imo = conteudo.importado || {}; if (imo.temMacros) avisos.push('As macros (VBA) do arquivo original não vão.');
  const bytes = await criarZip([{ nome: 'mimetype', dados: MIME_ODS, cru: true }, { nome: 'content.xml', dados: content }, { nome: 'styles.xml', dados: styles }, { nome: 'meta.xml', dados: meta }, { nome: 'settings.xml', dados: settings }, ...arquivos, { nome: 'META-INF/manifest.xml', dados: manifesto }], agora);
  return { bytes, avisos };
}

/** nome definido → faixa (quando é uma faixa só) ou expressão */
function nomeOds(n, aba0, derrama, fora) {
  let a; try { a = lerGuardada(String(n.ref)); } catch { fora('nome definido'); return ''; }
  const base = ` table:base-cell-address="${e(abaOds(aba0))}.$A$1"`;
  if ((a.t === 'ref' && !a.spill && a.aba) || (a.t === 'area' && a.aba && a.tipo !== 'col' && a.tipo !== 'lin')) return `<table:named-range table:name="${e(n.n)}"${base} table:cell-range-address="${e(formulaOds(a).slice(1, -1))}"/>`;
  try { return `<table:named-expression table:name="${e(n.n)}"${base} table:expression="${e('of:=' + formulaOds(a, derrama))}"/>`; } catch { fora('nome definido'); return ''; }
}

/** configurar página → um modelo de página por aba */
function pagina(imp, n, paginas, mestres) {
  const p = PAPEIS[imp.papel], cm = (x) => `${Math.round((x / 72) * 2.54 * 100) / 100}cm`, d = imp.orient === 'paisagem', M = imp.marg, E = imp.escala, tem = (q) => !!(q && (q.e || q.c || q.d)), cab = tem(imp.cab), rod = tem(imp.rod);
  const esc = E.modo === 'pct' ? ` style:scale-to="${Math.round(E.pct)}%"` : E.modo === 'pagina' ? ' style:scale-to-X="1" style:scale-to-Y="1"' : E.modo === 'colunas' ? ' style:scale-to-X="1" style:scale-to-Y="0"' : E.modo === 'linhas' ? ' style:scale-to-X="0" style:scale-to-Y="1"' : E.modo === 'paginas' ? ` style:scale-to-X="${E.largura}" style:scale-to-Y="${E.altura}"` : '';
  const m = (tem2, folha, faixa) => (tem2 ? Math.min(folha, faixa) : folha), faixa = (tem2, folha, f, lado) => (tem2 ? `<style:header-footer-properties fo:min-height="${Math.max(0.5, Math.round((folha - f) * 100) / 100)}cm" fo:margin-${lado}="0cm"/>` : '');
  paginas.push(`<style:page-layout style:name="pl${n}"><style:page-layout-properties fo:page-width="${cm(d ? p.h : p.w)}" fo:page-height="${cm(d ? p.w : p.h)}" style:print-orientation="${d ? 'landscape' : 'portrait'}" fo:margin-left="${M.l}cm" fo:margin-right="${M.r}cm" fo:margin-top="${m(cab, M.t, M.cab)}cm" fo:margin-bottom="${m(rod, M.b, M.rod)}cm"${esc} style:print="objects charts drawings zero-values${imp.grade ? ' grid' : ''}${imp.titulos ? ' headers' : ''}" style:print-page-order="${imp.ordem === 'lado' ? 'ltr' : 'ttb'}"${imp.centH || imp.centV ? ` style:table-centering="${imp.centH && imp.centV ? 'both' : imp.centH ? 'horizontal' : 'vertical'}"` : ''}/><style:header-style>${faixa(cab, M.t, M.cab, 'bottom')}</style:header-style><style:footer-style>${faixa(rod, M.b, M.rod, 'top')}</style:footer-style></style:page-layout>`);
  const CAMPO = { página: '<text:page-number>1</text:page-number>', páginas: '<text:page-count>1</text:page-count>', data: '<text:date/>', hora: '<text:time/>', aba: '<text:sheet-name>?</text:sheet-name>', arquivo: '<text:title/>', imagem: '' }, tx = (t) => String(t || '').split(/(&\[[^\]]+\])/).map((x) => { const k = /^&\[([^\]]+)\]$/.exec(x); return k && k[1].toLowerCase() in CAMPO ? CAMPO[k[1].toLowerCase()] : e(x); }).join('');
  const parte = (tag, q, tem2) => (tem2 ? `<style:${tag}><style:region-left><text:p>${tx(q.e)}</text:p></style:region-left><style:region-center><text:p>${tx(q.c)}</text:p></style:region-center><style:region-right><text:p>${tx(q.d)}</text:p></style:region-right></style:${tag}>` : `<style:${tag} style:display="false"/>`);
  /* v0.6.292: primeira página e páginas pares diferentes */
  const outra = (tag, q) => (q ? parte(tag, q, tem(q)) : '');
  mestres.push(`<style:master-page style:name="pagina${n}" style:page-layout-name="pl${n}">${parte('header', imp.cab, cab)}${parte('footer', imp.rod, rod)}${outra('header-left', imp.cabP)}${outra('footer-left', imp.rodP)}${outra('header-first', imp.cab1)}${outra('footer-first', imp.rod1)}</style:master-page>`);
}
/** painéis congelados, grade, títulos e zoom da aba (settings.xml) */
function vistaDa(aba, vx) {
  const g = aba.cong || {}, l = g.l || 0, k = g.c || 0, zoom = (vx && vx.z) || 100, at = lerChave((vx && vx.at) || 'A1') || { l: 0, c: 0 }, tl = lerChave((vx && vx.tl) || 'A1') || { l: 0, c: 0 }; /* v0.6.302: o zoom ia sempre 100% e a célula sempre A1 */
  return [['CursorPositionX', 'int', at.c], ['CursorPositionY', 'int', at.l], ['HorizontalSplitMode', 'short', k ? 2 : 0], ['VerticalSplitMode', 'short', l ? 2 : 0], ['HorizontalSplitPosition', 'int', k], ['VerticalSplitPosition', 'int', l], ['ActiveSplitRange', 'short', k && l ? 3 : k ? 1 : 2], ['PositionLeft', 'int', k ? 0 : tl.c], ['PositionRight', 'int', k ? Math.max(k, tl.c) : 0], ['PositionTop', 'int', 0], ['PositionBottom', 'int', Math.max(l, tl.l)], ['ZoomType', 'short', 0], ['ZoomValue', 'int', zoom], ['PageViewZoomValue', 'int', 60], ['ShowGrid', 'boolean', !aba.semGrade], ['HasColumnRowHeaders', 'boolean', !aba.semCab]];
}
