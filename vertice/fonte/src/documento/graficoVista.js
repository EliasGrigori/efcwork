/* Vértice Docs · Documento (v0.6.136, 0.7.3f): o gráfico escolhido e os comandos de Inserir › Gráfico, Inserir › Ícones e da aba
   Design do Gráfico (Editar Dados, Alterar Tipo, Título, Legenda, Rótulos de Dados). As contas ficam em graficoDoc.js e iconesInserir.js. */
import { NodeSelection } from 'prosemirror-state';
import { registrarGraficos } from './desenhoDoc.js';

/** liga o desenho dos gráficos (m: graficoDoc.js; partes(): as partes do documento de agora) */
export function registrarCom(m, partes) { registrarGraficos({ svg: (bruto, w, h) => { const p = m.parteDoGrafico(partes(), rIdDe(bruto)); const x = p && (partes().find((q) => q.nome === p) || {}).texto; return x ? m.svgCache(x, w, h) : ''; } }); }
/** v0.6.167 (0.8.0c): o SmartArt do Word (dgm:relIds) */
export const ehSmartArt = (bruto) => /<dgm:relIds\b/.test(bruto || '');
/* v0.6.255: o gráfico novo (Cascata, Funil...) desenha igual, mas a aba Design do Gráfico é só dos tipos comuns: os números dele vêm da planilha */
export const ehGrafico = (bruto) => !/2014\/chartex"/.test(bruto || '') && /drawingml\/2006\/chart"/.test(bruto || '') && /<c:chart\b[^>]*r:id="/.test(bruto || '');
function rIdDe(bruto) { return (/<cx?:chart\b[^>]*r:id="([^"]+)"/.exec(bruto) || [])[1]; }
/** ed: { view, esquema, partes(), porPartes(p), podeEditar(), aviso(m), largura() } */
export function criarGraficos(ed) {
  let G = null;
  const carregar = () => (G ? Promise.resolve(G) : import('./graficoDoc.js').then((m) => { registrar(m); return (G = m); }));
  function registrar(m) { G = m; registrarCom(m, ed.partes); }
  const sel = () => { const s = ed.view.state.selection; return s instanceof NodeSelection && s.node.type.name === 'ilhaInline' && ehGrafico(s.node.attrs.bruto) ? s : null; };
  const proximoId = () => { let m = 0; ed.view.state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto) for (const x of n.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) m = Math.max(m, +x[1]); }); return m + 1; };
  const parse = (v) => { if (typeof v !== 'string') return v; try { return JSON.parse(v); } catch { return null; } };
  /** grava o gráfico (novo ou o escolhido) e põe na folha */
  async function gravar(d, pos = null) {
    const M = await carregar(), xml = M.xmlDoGraficoDoc(d.g, d.grade), xl = await M.xlsxDaGrade(d.grade);
    const v = ed.view, n = pos != null ? v.state.doc.nodeAt(pos) : null, antigo = n ? rIdDe(n.attrs.bruto) : null;
    const r = M.comGraficoPartes(ed.partes(), xml, xl, antigo);
    ed.porPartes(r.partes);
    let tr;
    if (n) tr = v.state.tr.setNodeMarkup(pos, null, { ...n.attrs, bruto: n.attrs.bruto.replace(/(<c:chart\b[^>]*r:id=")[^"]+"/, `$1${r.rId}"`) });
    else {
      const w = Math.min(ed.largura(), 425), h = Math.round(w * 0.6);
      const no = ed.esquema.nodes.ilhaInline.create({ bruto: M.trechoGrafico({ rId: r.rId, cx: Math.round(w * 12700), cy: Math.round(h * 12700), id: proximoId() }), nome: 'w:r', texto: '' });
      tr = v.state.tr; if (tr.selection.node) tr.setSelection(tr.selection.constructor.near(tr.doc.resolve(tr.selection.to))); /* v0.6.143 (Grok 1) */
      tr = tr.replaceSelectionWith(no, false);
      pos = tr.selection.from - no.nodeSize;
    }
    if (tr.doc.nodeAt(pos)) tr = tr.setSelection(NodeSelection.create(tr.doc, pos));
    v.dispatch(tr.scrollIntoView()); v.focus();
    return true;
  }
  const mudar = async (f) => { const s = sel(); if (!s || !ed.podeEditar()) return false; const d = await api.dados(); if (!d) return false; f(d); return gravar(d, s.from); };
  const api = {
    selecionado: () => !!sel(),
    ed, /* v0.6.167: as peças do editor, para o SmartArt (comandosSmartArt.js) */
    carregar,
    /** os dados do gráfico escolhido: { g, grade } (ou os do gráfico novo, com a tabelinha padrão) */
    async dados() {
      const M = await carregar(), s = sel();
      if (!s) return { g: { t: 'colunas', titulo: 'Título do Gráfico', legenda: 'baixo', rotulos: false }, grade: M.GRADE_PADRAO.map((l) => [...l]) };
      const p = M.parteDoGrafico(ed.partes(), rIdDe(s.node.attrs.bruto)), x = p && (ed.partes().find((q) => q.nome === p) || {}).texto;
      return x ? M.gradeDoXml(x) : null;
    },
    async inserir(v) { const d = parse(v); if (!d || !ed.podeEditar()) return false; return gravar(d); },
    async editar(v) { const d = parse(v), s = sel(); if (!d || !s || !ed.podeEditar()) return false; return gravar(d, s.from); },
    tipo: (t) => mudar((d) => { d.g.t = t; }),
    titulo: (k) => mudar((d) => { d.g.titulo = k === 'nenhum' ? '' : d.g.titulo || 'Título do Gráfico'; }),
    legenda: (k) => mudar((d) => { d.g.legenda = k; }),
    rotulos: (k) => mudar((d) => { d.g.rotulos = k === 'sim'; }),
    estado: () => { const s = sel(); return s ? s.from : null; },
  };
  return api;
}
