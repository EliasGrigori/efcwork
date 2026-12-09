/* Vértice Docs · Documento (v0.6.134, 0.7.3d): a forma escolhida e os comandos da aba Formato da Forma. O que a faixa pergunta na hora
   fica aqui; inserir, desenhar e mudar a forma ficam em formasEditar.js, que carrega só no 1º uso. */
import { NodeSelection } from 'prosemirror-state';
import { imagemSelecionada } from './imagemVista.js';
import { ehForma, registrarFormas, formasCarregadas } from './desenhoDoc.js';
import { lerFigura } from './figura.js';

/** ed: { view, esquema, podeEditar(), aviso(msg), papel(), largura(), editarTexto(pos) } */
export function criarFormas(ed) {
  let F = null;
  const carregar = () => (F ? Promise.resolve(F) : Promise.all([import('./formasEditar.js'), import('./formasDoc.js')]).then(([m, d]) => { registrarFormas(d); return (F = m); }));
  const sel = () => { const s = imagemSelecionada(ed.view.state); return s && ehForma(s.node.attrs.bruto) ? s : null; };
  const escala = () => { const p = ed.papel(); return p && p.offsetWidth ? p.getBoundingClientRect().width / p.offsetWidth : 1; };
  const proximoId = () => { let m = 0; ed.view.state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto) for (const x of n.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) m = Math.max(m, +x[1]); }); return m + 1; };
  const maiorZ = () => { let m = 251658240; ed.view.state.doc.descendants((n) => { const z = n.attrs && n.attrs.bruto && /relativeHeight="(\d+)"/.exec(n.attrs.bruto); if (z) m = Math.max(m, +z[1]); }); return m; };
  const edd = () => ({ view: ed.view, papel: ed.papel, podeEditar: ed.podeEditar, escala, aviso: ed.aviso, esquema: ed.esquema, NodeSelection, proximoId, maiorZ });
  const mudar = async (f) => {
    const s = sel();
    if (!s || !ed.podeEditar()) return false;
    const pos = s.from, M = await carregar(), n = ed.view.state.doc.nodeAt(pos);
    if (!n || !ehForma(n.attrs.bruto)) return false;
    const novo = f(n.attrs.bruto, M);
    if (novo && novo !== n.attrs.bruto) { const tr = ed.view.state.tr.setNodeMarkup(pos, null, { ...n.attrs, bruto: novo }); ed.view.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos))); }
    ed.view.focus();
    return true;
  };
  return {
    selecionada: () => !!sel(),
    efeito: (tipo, k) => mudar((b, M) => M.comEfeitoForma(b, tipo, k)), /* v0.6.158: Gradiente e Efeitos de Forma */
    figura: () => { const s = sel(), FD = formasCarregadas(); return s && FD ? { ...FD.lerForma(s.node.attrs.bruto), ...(({ w, h }) => ({ w, h }))(lerFigura(s.node.attrs.bruto)) } : null; },
    /** Inserir › Formas: o modo de desenhar na folha */
    desenhar: async (prst) => { if (!ed.podeEditar()) return false; if (ed.editandoCabecalho && ed.editandoCabecalho()) { ed.aviso('Feche o cabeçalho para desenhar uma forma no texto.'); return false; } const M = await carregar(); return M.desenhar(edd(), prst.split(':')[0], prst.includes(':seta') ? { setas: prst.endsWith('dupla') ? 'ambas' : 'fim' } : {}); },
    /** Inserir › Caixa de Texto: 'desenhar' (arrastar) ou um modelo pronto, posto no parágrafo do cursor */
    caixaTexto: async (k) => {
      if (!ed.podeEditar()) return false;
      const M = await carregar();
      if (!k || k === 'desenhar') return M.desenhar(edd(), 'rect', { caixa: true, w: 144, h: 72 }).then((ok) => { const s = ok && sel(); return s ? ed.editarTexto(s.from) : ok; }); /* como no Word: já escreve dentro */
      const m = M.MODELOS_CAIXA.find((x) => x.k === k);
      if (!m) return false;
      const v = ed.view, c = v.coordsAtPos(v.state.selection.from), rt = v.dom.getBoundingClientRect(), k2 = escala() * 4 / 3;
      /* v0.6.143 (Grok 15): a caixa pronta não cai por cima das formas e imagens que já estão na folha: desce para baixo delas */
      const esq = m.direita ? rt.left + (ed.largura() - m.w) * k2 : rt.left, larg = m.w * k2, alt = m.h * k2;
      const outras = [...v.dom.querySelectorAll('.dc-flut')].map((d) => d.getBoundingClientRect()).filter((r) => r.width && r.height);
      let topo = c.top + 1;
      for (let volta = 0; volta < 20; volta++) {
        const r = outras.find((o) => o.left < esq + larg && o.right > esq && o.top < topo + alt && o.bottom > topo);
        if (!r) break;
        topo = r.bottom + 6;
      }
      return M.colocar(edd(), { prst: 'rect', wPt: m.w, hPt: m.h, esq, topo, modelo: k });
    },
    /** v0.6.167 (0.8.0c): Inserir › WordArt (k = o estilo), no meio da largura, na altura do cursor */
    wordArt: async (k) => {
      if (!ed.podeEditar()) return false;
      if (ed.editandoCabecalho && ed.editandoCabecalho()) { ed.aviso('Feche o cabeçalho para pôr um WordArt no texto.'); return false; }
      const [M, WA] = await Promise.all([carregar(), import('./wordArt.js')]);
      const v = ed.view, c = v.coordsAtPos(v.state.selection.from), rt = v.dom.getBoundingClientRect(), k2 = escala() * 4 / 3, w = 240;
      return M.colocar(edd(), { prst: 'rect', wPt: w, hPt: 54, esq: rt.left + Math.max(0, (ed.largura() - w) / 2) * k2, topo: c.top + 1, xml: (o) => WA.xmlWordArt({ k, ...o }) });
    },
    /** v0.6.168 (0.8.0d): Tinta para Forma: a forma no lugar do traço, sem preenchimento e com o contorno da caneta; o cursor volta para o texto */
    formaDaTinta: async ({ prst, wPt, hPt, esq, topo, flipH, flipV, cor, w }) => {
      if (!ed.podeEditar()) return false;
      const M = await carregar();
      await (await import('./formasDoc.js')).carregarFormas(); /* os desenhos das formas prontas (sem eles, a forma sai como retângulo) */
      M.colocar(edd(), { prst, wPt, hPt, esq, topo, flipH, flipV });
      const s = sel();
      if (!s) return false;
      const n = ed.view.state.doc.nodeAt(s.from), b = M.comContorno(M.comPreenchimento(n.attrs.bruto, ''), { cor, w });
      const tr = ed.view.state.tr.setNodeMarkup(s.from, null, { ...n.attrs, bruto: b });
      ed.view.dispatch(tr.setSelection(ed.view.state.selection.constructor.near(tr.doc.resolve(Math.min(tr.doc.content.size, s.from + 1)))));
      return true;
    },
    papel: () => ed.papel(),
    escala,
    /** v0.6.167: muda o XML da forma escolhida (os Estilos de WordArt) */
    mudarBruto: (f) => mudar((b) => f(b)),
    trocar: (prst) => mudar((b, M) => M.comGeometria(b, prst)),
    estilo: (k) => mudar((b, M) => M.comEstiloForma(b, k)),
    preenchimento: (v) => mudar((b, M) => M.comPreenchimento(b, v === 'nenhum' ? '' : v)),
    contorno: (v) => mudar((b, M) => M.comContorno(b, v === 'nenhum' ? { cor: '' } : { cor: '#' + String(v).replace('#', '') })),
    espessura: (v) => mudar((b, M) => M.comContorno(b, { w: Number(v) })),
    traco: (v) => mudar((b, M) => M.comContorno(b, { traco: v })),
    setas: (v) => mudar((b, M) => M.comContorno(b, { setas: v })),
    direcao: (v) => mudar((b, M) => M.comCorpoTexto(M.comTexto(b), { vert: v })),
    alinharTexto: (v) => mudar((b, M) => M.comCorpoTexto(b, { anchor: v })),
    dados: async () => { const s = sel(); if (!s) return null; const M = await carregar(); return M.dadosForma(s.node.attrs.bruto); },
    painel: (v) => { let d = v; if (typeof v === 'string') { try { d = JSON.parse(v); } catch { return false; } } return mudar((b, M) => M.comPainel(b, d)); },
    editarTexto: () => { const s = sel(); if (!s || !ed.podeEditar()) return false; return ed.editarTexto(s.from); },
    modulo: carregar,
  };
}
