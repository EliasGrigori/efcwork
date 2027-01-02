/* Vértice Docs · Planilha (v0.6.339): SmartArt feito aqui. O desenho vira um grupo de formas na grade (o mesmo caminho do SmartArt que vem do Excel);
   junto vai o estado (saE = { layout, cores, nos }), que a janela muda e que volta para o Excel como SmartArt de verdade. saSig guarda como o desenho saiu:
   se alguém mudou uma forma à mão, ele vai como grupo de formas, como o "Converter em Formas" do Excel. */
import * as D from '../documento/smartArtDoc.js';
import { CORES, LAYOUTS, nosIniciais } from '../documento/smartArtLayouts.js';
import { coresDoTema } from './tabelaEstilo.js';

export const PDCA = ['Planejar (Plan)', 'Fazer (Do)', 'Checar (Check)', 'Agir (Act)'];
const comId = (l) => l.map((n) => ({ id: D.guid(), texto: n.texto || '', filhos: comId(n.filhos || []) }));
export const estadoNovo = (k = 'default') => (k === 'pdca' ? { layout: 'cycle2', cores: 'accent1_2', nos: PDCA.map((t) => ({ id: D.guid(), texto: t, filhos: [] })) } : { layout: k, cores: 'accent1_2', nos: comId(nosIniciais(k)) });
export const planoDe = (nos, nivel = 0, out = []) => { for (const n of nos) { out.push({ id: n.id, texto: n.texto, nivel }); planoDe(n.filhos || [], nivel + 1, out); } return out; };
export function arvoreDe(linhas) { const raiz = [], pilha = []; for (const l of linhas) { const nivel = Math.max(0, Math.min(l.nivel, pilha.length)), no = { id: l.id || D.guid(), texto: l.texto || '', filhos: [] }; pilha.length = nivel; (nivel ? pilha[nivel - 1].filhos : raiz).push(no); pilha.push(no); } return raiz; }
const COM_RAIZ = new Set(['radial1', 'matrix1', 'orgChart1', 'hierarchy1', 'hierarchy2']);
/** troca o layout guardando os textos; o que precisa de um centro (organograma, radial) põe os outros embaixo do primeiro */
export const comLayout = (e, layout) => ({ ...e, layout, nos: COM_RAIZ.has(layout) && e.nos.length > 1 ? [{ ...e.nos[0], filhos: [...e.nos[0].filhos, ...e.nos.slice(1)] }] : e.nos });

/** só o que o SmartArt entende (o que vem de arquivo ou de colar passa por aqui) */
export function limparEstado(e) {
  if (!e || !LAYOUTS.some((l) => l.id === e.layout) || !Array.isArray(e.nos)) return null; let n = 0;
  const nos = (l, f) => (Array.isArray(l) ? l : []).filter((x) => x && typeof x === 'object').slice(0, 60).filter(() => ++n <= 150).map((x) => ({ id: /^\{[\w-]{8,60}\}$/.test(x.id) ? x.id : D.guid(), texto: String(x.texto || '').slice(0, 1000), filhos: f < 8 ? nos(x.filhos, f + 1) : [] })), r = nos(e.nos, 0);
  return r.length ? { layout: e.layout, cores: CORES.some((c) => c.id === e.cores) ? e.cores : 'accent1_2', nos: r } : null;
}
const temaSa = (c) => { const t = coresDoTema(c || {}), h = (i, p) => String(t[i] || p).replace('#', '').toUpperCase(); return { lt1: h(0, 'FFFFFF'), dk1: h(1, '000000'), accent1: h(4, '4472C4'), accent2: h(5, 'ED7D31'), accent3: h(6, 'A5A5A5'), accent4: h(7, 'FFC000'), accent5: h(8, '5B9BD5'), accent6: h(9, '70AD47') }; };
export const sigSa = (partes) => { const s = JSON.stringify(partes); let a = 5381; for (let i = 0; i < s.length; i++) a = ((a * 33) ^ s.charCodeAt(i)) >>> 0; return a.toString(36) + ':' + s.length; };
/** o texto vazio aparece como [Texto], para a pessoa ver onde escrever */
const comDica = (l) => l.map((n) => ({ ...n, texto: n.texto || '[Texto]', filhos: comDica(n.filhos) }));
/** O desenho (XML) do estado em w × h px. */
export const desenhoSa = (c, e, w, h, dica = false) => { const W = w * 0.75, H = h * 0.75, q = dica ? { ...e, nos: comDica(e.nos) } : e; return D.desenhoXml(D.formasPara(q, W, H, temaSa(c)), W, H); };
/** O objeto da grade: um grupo de formas com o estado junto. pos = { l, c, dx, dy, w, h } */
export async function objetoSmartArt(c, aba, e, pos, id) {
  const [S, F] = await Promise.all([import('./xlsx/smartArtXlsx.js'), import('./xlsx/formasXlsx.js')]), geo = { ...pos };
  const g = await S.grupoDoSmartArt('<xdr:graphicFrame><xdr:cNvPr id="1" name="SmartArt"/></xdr:graphicFrame>', { relsD: new Map(), zip: null, geo, lerRelsDe: async () => new Map(), pronto: { d: desenhoSa(c, e, pos.w, pos.h, true) } }); if (!g) return null;
  const fm = await F.lerFormaDaAncora(g.xml, { zip: null, relsD: new Map(), tema: coresDoTema(c), fontes: {}, aba, geo, ed: 'oneCell', ns: {} }); if (!fm.obj) return null; const { xo, xoSig, xoNs, xoRels, ...o } = S.comLugares(fm.obj, g.lugares); void xo; void xoSig; void xoNs; void xoRels;
  const nomeL = (LAYOUTS.find((q) => q.id === e.layout) || {}).nome; return { ...o, ...pos, id, tipo: 'forma', ed: 'oneCell', nome: nomeL ? 'SmartArt: ' + nomeL : 'SmartArt', saE: e, saSig: 'nova' };
}
/** depois de normalizado (os números são arredondados ao guardar), anota como o desenho ficou */
export const comSigSa = (o) => (o.saE && o.saSig === 'nova' ? { ...o, saSig: sigSa(o.partes) } : o);
export const saIntacto = (o) => !!(o && o.saE && o.saSig && o.saSig === sigSa(o.partes));

/* ---------- Excel: as 5 partes e o quadro ---------- */
const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', MS = 'http://schemas.microsoft.com/office/2007/relationships/diagramDrawing';
export const PARTES_SA = [['dm', 'data', R + '/diagramData', 'application/vnd.openxmlformats-officedocument.drawingml.diagramData+xml', 'dados'], ['lo', 'layout', R + '/diagramLayout', 'application/vnd.openxmlformats-officedocument.drawingml.diagramLayout+xml', 'layout'], ['qs', 'quickStyle', R + '/diagramQuickStyle', 'application/vnd.openxmlformats-officedocument.drawingml.diagramStyle+xml', 'estilo'], ['cs', 'colors', R + '/diagramColors', 'application/vnd.openxmlformats-officedocument.drawingml.diagramColors+xml', 'cores'], ['dr', 'drawing', MS, 'application/vnd.ms-office.drawingml.diagramDrawing+xml', 'desenho']];
/** novoRel() → o rId da ligação no desenho da aba; n = número do SmartArt no livro. → { quadro, rels, partes: [{ nome, dados, ct }] } */
export function smartArtParaExcel(c, o, n, id, novoRel, em = { x: 0, y: 0 }) {
  const W = o.w * 0.75, H = o.h * 0.75, tema = temaSa(c), formas = D.formasPara(o.saE, W, H, tema), ids = {}, rels = [], partes = []; for (const [k, nome, tipo] of PARTES_SA) { ids[k] = novoRel(); rels.push({ id: ids[k], tipo, alvo: `../diagrams/${nome}Vertice${n}.xml` }); }
  const txt = { dados: D.dadosXml({ docId: D.guid(), ...o.saE, relDesenho: ids.dr }), layout: D.layoutXml(o.saE.layout), estilo: D.estiloXml(), cores: D.coresXml(o.saE.cores), desenho: D.desenhoXml(formas, W, H).replace(/<dsp:grpSpPr>[\s\S]*?<\/dsp:grpSpPr>/, '<dsp:grpSpPr/>') }; /* como o Excel grava: com a posição 0,0 aqui, o LibreOffice punha o SmartArt no canto da folha */ for (const [, nome, , ct, q] of PARTES_SA) partes.push({ nome: `xl/diagrams/${nome}Vertice${n}.xml`, dados: txt[q], ct });
  const quadro = `<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${id}" name="Diagrama ${id}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="${Math.round(em.x * 9525)}" y="${Math.round(em.y * 9525)}"/><a:ext cx="${Math.round(o.w * 9525)}" cy="${Math.round(o.h * 9525)}"/></xdr:xfrm><a:graphic><a:graphicData uri="${D.NS.dgm}"><dgm:relIds xmlns:dgm="${D.NS.dgm}" xmlns:r="${R}" r:dm="${ids.dm}" r:lo="${ids.lo}" r:qs="${ids.qs}" r:cs="${ids.cs}"/></a:graphicData></a:graphic></xdr:graphicFrame>`;
  return { quadro, rels, partes };
}
