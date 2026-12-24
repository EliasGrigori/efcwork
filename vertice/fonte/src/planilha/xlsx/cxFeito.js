/* Vértice Docs v0.6.247 — fazer e mudar os gráficos novos do Excel (Cascata, Funil, Mapa de Árvore, Explosão Solar, Caixa Estreita,
   Histograma e Pareto). Quem manda é sempre o XML do Excel: o gráfico novo nasce de um XML igual ao que o Excel escreve, e cada mudança
   mexe só no pedaço dela. Assim, o que veio do Excel e não foi mexido volta igual. */
import { escapar } from './xml.js';
import { NS_CX, lerCx, dimsDoCx } from './cxXlsx.js';

/** Os tipos que dá para inserir, com o nome do Excel em português. */
export const TIPOS_CX = [['waterfall', 'Cascata'], ['funnel', 'Funil'], ['treemap', 'Mapa de Árvore'], ['sunburst', 'Explosão Solar'], ['boxWhisker', 'Caixa Estreita'], ['clusteredColumn', 'Histograma'], ['pareto', 'Pareto']];
export const COM_HIERARQUIA = new Set(['treemap', 'sunburst']);

const guid = () => { const h = () => Math.floor(Math.random() * 65536).toString(16).padStart(4, '0').toUpperCase(); return `{${h()}${h()}-${h()}-4${h().slice(1)}-A${h().slice(1)}-${h()}${h()}${h()}}`; };
const tituloXml = (t) => (t ? `<cx:title pos="t" align="ctr" overlay="0"><cx:tx><cx:txData><cx:v>${escapar(t)}</cx:v></cx:txData></cx:tx></cx:title>` : '');
const pintura = (cor) => (cor ? `<cx:spPr><a:solidFill><a:srgbClr val="${cor.slice(1).toUpperCase()}"/></a:solidFill></cx:spPr>` : '');
const ROT = { waterfall: ['outEnd', 0], funnel: ['inEnd', 0], treemap: ['inEnd', 1], sunburst: ['ctr', 1], boxWhisker: ['r', 0], clusteredColumn: ['outEnd', 0], pareto: ['outEnd', 0] };
const rotulosXml = (tipo, sim) => { const [pos, cat] = ROT[tipo]; return sim ? `<cx:dataLabels pos="${pos}"><cx:visibility seriesName="0" categoryName="${cat}" value="${cat ? 0 : 1}"/></cx:dataLabels>` : ''; };
/** O <cx:layoutPr> de cada tipo. */
export function layoutXml(tipo, op = {}, subtotais = []) {
  if (tipo === 'waterfall') return `<cx:layoutPr><cx:subtotals>${subtotais.map((i) => `<cx:idx val="${i}"/>`).join('')}</cx:subtotals></cx:layoutPr>`;
  if (tipo === 'treemap') return `<cx:layoutPr><cx:parentLabelLayout val="${op.pai || 'overlapping'}"/></cx:layoutPr>`;
  if (tipo === 'boxWhisker') return `<cx:layoutPr><cx:visibility meanLine="${op.linhaMedia ? 1 : 0}" meanMarker="${op.media === false ? 0 : 1}" nonoutliers="${op.pontos ? 1 : 0}" outliers="${op.fora === false ? 0 : 1}"/><cx:statistics quartileMethod="${op.quartil || 'exclusive'}"/></cx:layoutPr>`;
  if (tipo === 'clusteredColumn' || tipo === 'pareto') {
    if (op.porCat) return '<cx:layoutPr><cx:aggregation/></cx:layoutPr>';
    const at = `intervalClosed="${op.fecha === 'l' ? 'l' : 'r'}"${op.baixo !== undefined ? ` underflow="${op.baixo}"` : ''}${op.alto !== undefined ? ` overflow="${op.alto}"` : ''}`, d = op.tam > 0 ? `<cx:binSize val="${op.tam}"/>` : op.n >= 1 ? `<cx:binCount val="${Math.round(op.n)}"/>` : '';
    return `<cx:layoutPr><cx:binning ${at}${d ? `>${d}</cx:binning>` : '/>'}</cx:layoutPr>`;
  }
  return '';
}
const EIXO_CAT = (g) => `<cx:axis id="0"><cx:catScaling gapWidth="${g}"/><cx:tickLabels/></cx:axis>`, EIXO_VAL = '<cx:axis id="1"><cx:valScaling/><cx:majorGridlines/><cx:tickLabels/></cx:axis>';
const EIXOS = { waterfall: EIXO_CAT('0.5') + EIXO_VAL, funnel: '<cx:axis id="0"><cx:catScaling gapWidth="0.0599999987"/><cx:tickLabels/></cx:axis>', boxWhisker: EIXO_CAT('1') + EIXO_VAL, clusteredColumn: EIXO_CAT('0') + EIXO_VAL, pareto: EIXO_CAT('0') + EIXO_VAL + '<cx:axis id="2"><cx:valScaling max="1" min="0"/><cx:units unit="percentage"/><cx:tickLabels/></cx:axis>' };

/**
 * Gráfico novo. o = { tipo, titulo, cor, rotulos, op, subtotais, cats: { aba, fx, niveis } | null, series: [{ aba, fx, rs: { aba, fx } | null, nome }] }
 * (aba: '' = a do gráfico; nomeDe(aba) → o nome dela, para escrever a fórmula).
 */
export function novoCx(o, nomeDe) {
  const { tipo, series, cats } = o, f = (r) => { const n = String(nomeDe(r.aba || '')), q = /^[A-Za-z_][\w.]*$/.test(n) && !/^[A-Za-z]{1,3}\d+$/.test(n) ? n : `'${n.replace(/'/g, "''")}'`; return escapar(q + '!' + r.fx.split(':').map((x) => x.replace(/^([A-Z]+)(\d+)$/, '$$$1$$$2')).join(':')); };
  const nv = cats ? Math.max(1, cats.niveis || 1) : 0, vazio = '<cx:lvl ptCount="0"></cx:lvl>', catXml = cats ? `<cx:strDim type="cat"><cx:f>${f(cats)}</cx:f>${vazio.repeat(nv)}</cx:strDim>` : '';
  const dados = series.map((s, i) => `<cx:data id="${i}">${catXml}<cx:numDim type="${COM_HIERARQUIA.has(tipo) ? 'size' : 'val'}"><cx:f>${f(s)}</cx:f><cx:lvl ptCount="0" formatCode="General"></cx:lvl></cx:numDim></cx:data>`).join('');
  const layout = layoutXml(tipo, o.op, o.subtotais), tag = tipo === 'pareto' ? 'clusteredColumn' : tipo;
  let ser = series.map((s, i) => `<cx:series layoutId="${tag}" uniqueId="${guid()}"${i ? ` formatIdx="${i}"` : ''}>${s.rs ? `<cx:tx><cx:txData><cx:f>${f(s.rs)}</cx:f><cx:v>${escapar(s.nome || '')}</cx:v></cx:txData></cx:tx>` : ''}${pintura(i ? null : o.cor)}${rotulosXml(tipo, o.rotulos)}<cx:dataId val="${i}"/>${layout}${tipo === 'pareto' ? '<cx:axisId val="1"/>' : ''}</cx:series>`).join('');
  if (tipo === 'pareto') ser += `<cx:series layoutId="paretoLine" ownerIdx="0" uniqueId="${guid()}"><cx:axisId val="2"/></cx:series>`;
  const leg = tipo === 'waterfall' || (tipo === 'boxWhisker' && series.length > 1) ? '<cx:legend pos="t" align="ctr" overlay="0"/>' : '';
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<cx:chartSpace xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:cx="${NS_CX}"><cx:chartData>${dados}</cx:chartData><cx:chart>${tituloXml(o.titulo)}<cx:plotArea><cx:plotAreaRegion>${ser}</cx:plotAreaRegion>${EIXOS[tipo] || ''}</cx:plotArea>${leg}</cx:chart></cx:chartSpace>`;
  const { g } = lerCx(xml), lig = (d, r) => { if (d && r) d.r = { aba: r.aba || '', fx: r.fx }; }, todas = [g.cx, ...(g.cx.mais || [])]; g.cx.abas = {};
  todas.forEach((z, i) => { let k = 0; if (cats) lig(z.dados[k++], cats); lig(z.dados[k], series[i]); if (series[i].rs) z.rs = { aba: series[i].rs.aba || '', fx: series[i].rs.fx }; });
  g.cx.feito = true; return g;
}

/** Muda um gráfico que já existe, sem perder o resto do XML. m = { titulo?, rotulos?, cor?, op?, subtotais? } */
export function mudarCx(g, m) {
  let x = g.cx.xml; const cx = { ...g.cx }, n = { ...g, cx };
  const naSerie = (fn) => { let k = 0; x = x.replace(/(<cx:series\b[^>]*>)([\s\S]*?)(<\/cx:series>)/g, (q, a, b, c) => a + fn(b, k++, a) + c); };
  /* põe o pedaço no lugar que o esquema do Excel pede: tx, spPr, valueColors, valueColorPositions, dataPt, dataLabels, dataId, layoutPr, axisId */
  const antesDe = (b, tags, novo) => { const i = tags.map((t) => b.search(new RegExp(`<cx:${t}\\b`))).filter((v) => v >= 0); const p = i.length ? Math.min(...i) : b.length; return b.slice(0, p) + novo + b.slice(p); };
  if (m.titulo !== undefined && m.titulo !== g.titulo) {
    const t = String(m.titulo || ''); n.titulo = t; const ve = /<cx:title\b[\s\S]*?<\/cx:title>|<cx:title\b[^>]*\/>/;
    if (!t) x = x.replace(ve, ''); else if (/<cx:title\b[\s\S]*?<cx:v>[\s\S]*?<\/cx:v>[\s\S]*?<\/cx:title>/.test(x)) x = x.replace(ve, (q) => { let u = false; return q.replace(/<cx:v>[\s\S]*?<\/cx:v>/, `<cx:v>${escapar(t).replace(/\$/g, '$$$$')}</cx:v>`).replace(/<a:t>[\s\S]*?<\/a:t>/g, () => { const z = u ? '<a:t></a:t>' : `<a:t>${escapar(t)}</a:t>`; u = true; return z; }); }); else x = x.replace(ve, '').replace(/<cx:chart>/, () => '<cx:chart>' + tituloXml(t));
  }
  if (m.rotulos !== undefined && m.rotulos !== !!cx.rotulos) { cx.rotulos = m.rotulos; naSerie((b, k, a) => (/paretoLine/.test(a) ? b : antesDe(b.replace(/<cx:dataLabels\b[^>]*\/>|<cx:dataLabels\b[\s\S]*?<\/cx:dataLabels>/, ''), ['dataId', 'layoutPr', 'axisId', 'extLst'], rotulosXml(cx.tipo, m.rotulos)))); }
  if (m.cor !== undefined && m.cor !== cx.cor) { if (m.cor) cx.cor = m.cor; else delete cx.cor; naSerie((b, k) => (k ? b : antesDe(b.replace(/^((?:<cx:tx>[\s\S]*?<\/cx:tx>)?)<cx:spPr>[\s\S]*?<\/cx:spPr>/, '$1'), ['valueColors', 'valueColorPositions', 'dataPt', 'dataLabels', 'dataId', 'layoutPr', 'axisId', 'extLst'], pintura(m.cor)))); }
  if (m.op || m.subtotais) {
    if (m.op) { const op = Object.fromEntries(Object.entries(m.op).filter(([, v]) => v !== undefined)); if (Object.keys(op).length) cx.op = op; else delete cx.op; } if (m.subtotais) cx.subtotais = [...m.subtotais].sort((a, b) => a - b);
    const lay = layoutXml(cx.tipo, cx.op, cx.subtotais); if (lay) naSerie((b, k, a) => (/paretoLine/.test(a) ? b : antesDe(b.replace(/<cx:layoutPr\b[^>]*\/>|<cx:layoutPr\b[\s\S]*?<\/cx:layoutPr>/, ''), ['axisId', 'extLst'], lay)));
  }
  cx.xml = x; return n;
}
/** As faixas em texto, para a janela mostrar: a área toda se for contínua (nomes e números), senão uma lista. */
export const refsDoCx = (g) => dimsDoCx(g.cx).map((d) => d.r).filter(Boolean);
