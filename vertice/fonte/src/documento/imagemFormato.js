/* Vértice Docs · Documento (v0.6.131, 0.7.3a; v0.6.133, 0.7.3c): os comandos do Formato da Imagem (inserir, tamanho, Alterar,
   Redefinir, Texto Alternativo, Quebra de Texto, Posição, Avançar e Recuar, Girar, cores, Borda, Estilos, Layout e Compactar).
   Carrega só no 1º uso (imagemVista.js chama). Não importa o ProseMirror: a NodeSelection vem do editor (ed.NodeSelection). */
import * as IM from './imagemDoc.js';
import * as AJ from './imagemAjustes.js';
import { PREFIXO_CAB } from './imagemCabecalho.js';
import { ehImagemEditavel, tamanhoEmu, comTamanhoEmu, altDe } from './desenhoDoc.js';
import { comReserva, lerFigura, comRotacao, comCorte, comTamanhoPt, comXfrm, xNaColuna, estiloDaFigura } from './figura.js';

const EMU_PT = 12700, EMU_CM = 360000, MIN_PT = 6, PX = 4 / 3;
/** v0.6.158: tira do documento a figura rId (a do Efeito Artístico anterior) e a ligação dela, quando ninguém mais usa */
function tirarMidia(partes, rId) {
  const RELS = 'word/_rels/document.xml.rels', rels = (partes.find((p) => p.nome === RELS) || {}).texto || '';
  const rel = rId && new RegExp(`<Relationship\\b[^>]*\\bId="${rId}"[^>]*/>`).exec(rels);
  if (!rel) return partes;
  const alvo = 'word/' + ((/Target="([^"]+)"/.exec(rel[0]) || [])[1] || '').replace(/^\/?word\//, '');
  const usado = partes.some((p) => p.texto && p.nome !== RELS && /\.xml$/.test(p.nome) && p.texto.includes(`r:embed="${rId}"`));
  return usado ? partes : partes.filter((p) => p.nome !== alvo).map((p) => (p.nome === RELS ? { nome: RELS, texto: rels.replace(rel[0], '') } : p));
}

/** Formato da Imagem: tamanho (cm), o natural (Redefinir), Alterar Imagem e Texto Alternativo; v0.6.133: quebra, posição, ordem,
    girar, cortar, cores, transparência, borda, estilos, Layout e Compactar.
    ed: { view, esquema, partes(), porPartes(p), largura(), podeEditar(), aviso(msg), editandoCabecalho(), imagem() } */
/** v0.6.178: o Efeito Artístico k nos pixels da figura (url): { b64, ext }. A transparência fica como estava (o fundo removido não volta) */
async function comEfeito(E, url, k) {
  if (!url) return null;
  const im = new Image();
  await new Promise((ok) => { im.onload = ok; im.onerror = ok; im.src = url; });
  if (!im.naturalWidth) return null;
  const kk = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), cv = document.createElement('canvas');
  cv.width = Math.max(1, Math.round(im.naturalWidth * kk)); cv.height = Math.max(1, Math.round(im.naturalHeight * kk));
  const g = cv.getContext('2d'); g.drawImage(im, 0, 0, cv.width, cv.height);
  const px = g.getImageData(0, 0, cv.width, cv.height), alfas = new Uint8ClampedArray(px.width * px.height);
  let alfa = false; for (let i = 0; i < alfas.length; i++) { alfas[i] = px.data[i * 4 + 3]; if (alfas[i] < 255) alfa = true; }
  E.aplicarArtistico(px, k, Math.max(cv.width, cv.height) / 800);
  if (alfa) for (let i = 0; i < alfas.length; i++) px.data[i * 4 + 3] = Math.min(px.data[i * 4 + 3], alfas[i]);
  g.putImageData(px, 0, 0);
  return { ext: alfa ? 'png' : 'jpeg', b64: cv.toDataURL(alfa ? 'image/png' : 'image/jpeg', 0.9).split(',')[1] };
}
export function criarFormato(ed) {
  const { NodeSelection } = ed;
  const carregar = () => Promise.resolve(IM);
  const ajustes = () => Promise.resolve(AJ);
  /* v0.6.293: no cabeçalho a figura nova tem ligação de passagem (imagemCabecalho.js), e a antiga fica: a ligação dela é da parte, não do documento */
  const midia = (ps, b64, ext) => IM.comMidiaDoc(ps, b64, ext, ed.editandoCabecalho() ? PREFIXO_CAB : 'rIdImg');
  const tirar = (ps, id) => (ed.editandoCabecalho() ? ps : tirarMidia(ps, id));
  const sel = ed.sel; /* a imagem escolhida (imagemVista.js passa) */
  const trocar = (pos, attrs) => { const v = ed.view, tr = v.state.tr.setNodeMarkup(pos, null, { ...attrs, bruto: comReserva(attrs.bruto) }); v.dispatch(tr.setSelection(NodeSelection.create(tr.doc, pos))); v.focus(); };
  const proximoId = () => {
    let m = 0;
    ed.view.state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto) for (const x of n.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) m = Math.max(m, +x[1]); });
    return m + 1;
  };
  const brutos = () => { const l = []; ed.view.state.doc.descendants((n) => { if (n.attrs && n.attrs.bruto && /<wp:anchor\b/.test(n.attrs.bruto)) l.push(n.attrs.bruto); }); return l; };
  /** muda o XML da imagem escolhida (f: bruto => bruto novo, pode ser assíncrona com o módulo de ajustes) */
  const mudar = async (f) => {
    const s = sel();
    if (!s || !ed.podeEditar()) return false;
    const pos = s.from, A = await ajustes(), n = ed.view.state.doc.nodeAt(pos);
    if (!n || !ehImagemEditavel(n.attrs.bruto)) return false;
    const novo = f(n.attrs.bruto, A);
    if (novo && novo !== n.attrs.bruto) trocar(pos, { ...n.attrs, bruto: novo });
    return true;
  };
  const ler = async (file) => { const m = await carregar(); try { return { m, li: await m.lerImagemDoc(file) }; } catch (e) { ed.aviso(e.message); return null; } };
  /** onde a imagem está agora: x (pt, da margem esquerda) e y (pt, do alto do parágrafo), pela tela */
  const lugarNaTela = (pos) => {
    const v = ed.view, dom = v.nodeDOM(pos), alvo = dom && (dom.querySelector ? dom.querySelector('img') || dom : dom), p = dom && dom.closest && dom.closest('.dc-p, p');
    if (!alvo || !p) return { x: 0, y: 0 };
    const ri = alvo.getBoundingClientRect(), rp = p.getBoundingClientRect(), k = (v.dom.offsetWidth ? v.dom.getBoundingClientRect().width / v.dom.offsetWidth : 1) * PX;
    return { x: Math.max(0, (ri.left - rp.left) / k), y: Math.max(0, (ri.top - rp.top) / k) };
  };
  /** troca a quebra; de alinhada para flutuante, a imagem fica onde estava e a âncora vai para o começo do parágrafo, como no Word */
  async function quebra(q) {
    const s = sel();
    if (!s || !ed.podeEditar()) return false;
    const A = await ajustes(), v = ed.view, pos = s.from, n = v.state.doc.nodeAt(pos), f = lerFigura(n.attrs.bruto);
    if (!f || f.quebra === q) return true;
    if (f.flut || q === 'inline') return mudar((b) => A.comQuebra(b, q));
    const lugar = lugarNaTela(pos), novo = A.paraFlutuante(n.attrs.bruto, q, { ...lugar, z: A.maiorZ(brutos()) + 1024 });
    const $p = v.state.doc.resolve(pos), ini = $p.start();
    let tr = v.state.tr.delete(pos, pos + n.nodeSize);
    tr = tr.insert(ini, n.type.create({ ...n.attrs, bruto: novo }));
    v.dispatch(tr.setSelection(NodeSelection.create(tr.doc, ini))); v.focus();
    return true;
  }
  const api = {
    selecionada: () => !!sel(),
    async inserir(file) {
      if (!ed.podeEditar()) return false;
      const r0 = await ler(file);
      if (!r0) return false;
      return colocar(r0.m, r0.li.b64, r0.li.ext, r0.m.ajustar(r0.li.w, r0.li.h, ed.largura()), r0.li.nome, '');
    },
    /** v0.6.132 (0.7.3b): Linha de Assinatura: { signatario, cargo, email } vira a imagem com o X, a linha, o nome e o cargo */
    async assinatura(v) {
      let d = v;
      if (typeof v === 'string') { try { d = JSON.parse(v); } catch { return false; } }
      if (!d || !String(d.signatario || '').trim() || !ed.podeEditar()) return false;
      const m = await carregar(), a = m.desenharAssinatura(d);
      const dd = { signatario: String(d.signatario).trim(), cargo: String(d.cargo || '').trim(), email: String(d.email || '').trim(), instrucoes: String(d.instrucoes || ''), comentarios: !!d.comentarios, mostrarData: d.mostrarData !== false }; /* v0.6.215 */
      return colocar(m, a.b64, 'png', { cx: Math.round(a.wPt * m.EMU_PT), cy: Math.round(a.hPt * m.EMU_PT) }, 'Linha de assinatura', ['Linha de assinatura: ' + d.signatario, d.cargo, d.email].filter(Boolean).join(', '), m.tituloAssinatura(dd));
    },
    /** v0.6.215: Assinar (o = { nome, rub, comentario }) ou mudar a Configuração (o = { config: {...} }, tira a assinatura, como no Word):
        a figura é desenhada de novo e troca no lugar, com os dados novos no título */
    async refazerAssinatura(o) {
      const s = sel();
      if (!s || !ed.podeEditar()) return false;
      const pos = s.from, m = await carregar(), d0 = m.dadosDaAssinatura(s.node.attrs.bruto);
      if (!d0) { ed.aviso('Escolha uma Linha de Assinatura (clique nela) antes.'); return false; }
      const d = o.config ? { ...d0, ...o.config, assinado: null } : { ...d0, assinado: { nome: String(o.nome || '').trim(), data: new Date().toISOString(), comentario: d0.comentarios ? String(o.comentario || '').trim() : '' } };
      let rub = null;
      if (!o.config && o.rub) { rub = new Image(); await new Promise((ok) => { rub.onload = ok; rub.onerror = ok; rub.src = o.rub; }); if (!rub.naturalWidth) rub = null; }
      const a = m.desenharAssinatura(d, rub), r = midia(ed.partes(), a.b64, 'png');
      ed.porPartes(r.partes);
      const n = ed.view.state.doc.nodeAt(pos);
      if (!n) return false;
      const descr = (d.assinado ? ['Assinado por ' + d.assinado.nome] : ['Linha de assinatura: ' + d.signatario]).concat([d.cargo, d.email]).filter(Boolean).join(', ');
      let bruto = comTamanhoEmu(m.comEmbed(n.attrs.bruto, r.rId), Math.round(a.wPt * EMU_PT), Math.round(a.hPt * EMU_PT));
      bruto = bruto.replace(/(<wp:docPr\b[^>]*?)\s+title="[^"]*"/, '$1').replace(/(<wp:docPr\b[^>]*?)\s+descr="[^"]*"/, '$1').replace(/<wp:docPr\b/, `<wp:docPr descr="${descr.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')}" title="${m.tituloAssinatura(d)}"`);
      trocar(pos, { ...n.attrs, bruto });
      return true;
    },
  };
  /** a imagem nova no lugar da seleção, já selecionada */
  function colocar(m, b64, ext, tam, nome, descr, titulo = '') {
    const r = midia(ed.partes(), b64, ext);
    ed.porPartes(r.partes);
    const no = ed.esquema.nodes.ilhaInline.create({ bruto: m.trechoImagem({ rId: r.rId, ...tam, id: proximoId(), nome, descr, titulo }), nome: 'w:r', texto: '' });
    const v = ed.view;
    let tr = v.state.tr; if (tr.selection.node) tr.setSelection(tr.selection.constructor.near(tr.doc.resolve(tr.selection.to))); /* v0.6.143 (Grok 1) */
    tr = tr.replaceSelectionWith(no, false);
    const pos = tr.selection.from - no.nodeSize;
    if (tr.doc.nodeAt(pos) && tr.doc.nodeAt(pos).type.name === 'ilhaInline') tr = tr.setSelection(NodeSelection.create(tr.doc, pos));
    v.dispatch(tr.scrollIntoView()); v.focus();
    return true;
  }
  return {
    ...api,
    /** cm de altura ou de largura; a outra acompanha (proporção travada, como no Word) */
    tamanho(eixo, cm) {
      const s = sel(), n = Number(String(cm).replace(',', '.'));
      if (!s || !(n > 0)) return false;
      const t = tamanhoEmu(s.node.attrs.bruto), alvo = n * EMU_CM, k = eixo === 'altura' ? alvo / t.cy : alvo / t.cx;
      const kMax = (ed.largura() * EMU_PT) / t.cx, f = Math.max((MIN_PT * EMU_PT) / Math.min(t.cx, t.cy), Math.min(k, kMax * 22)); /* até 22 vezes a largura do texto: a do Word é 55,87 cm */
      trocar(s.from, { ...s.node.attrs, bruto: comTamanhoEmu(s.node.attrs.bruto, t.cx * f, t.cy * f) });
      return true;
    },
    valor(eixo) { const s = sel(); if (!s) return ''; const t = tamanhoEmu(s.node.attrs.bruto); return Math.round(((eixo === 'altura' ? t.cy : t.cx) / EMU_CM) * 100) / 100; },
    /** Alterar Imagem: a figura nova com a mesma largura (a altura segue a figura nova) */
    async alterar(file) {
      const s = sel();
      if (!s || !ed.podeEditar()) return false;
      const pos = s.from, r0 = await ler(file);
      if (!r0) return false;
      const { m, li } = r0, r = midia(ed.partes(), li.b64, li.ext);
      ed.porPartes(r.partes);
      const n = ed.view.state.doc.nodeAt(pos);
      if (!n || !ehImagemEditavel(n.attrs.bruto)) return false;
      const t = tamanhoEmu(n.attrs.bruto);
      trocar(pos, { ...n.attrs, bruto: comTamanhoEmu(m.comEmbed(comCorte(n.attrs.bruto, {}), r.rId), t.cx, (t.cx * li.h) / li.w) }); /* v0.6.133: a figura nova vem sem o corte da antiga */
      return true;
    },
    /** v0.6.158 (0.7.7e): Efeitos Artísticos: o efeito nos pixels da original; a figura nova vai no documento e a original fica guardada.
        v0.6.178 (Grok 171.10): com o fundo removido, o efeito parte da figura sem fundo (e o Nenhum volta a ela); tudo = Redefinir */
    async artistico(k, tudo = false) {
      const s = sel();
      if (!s || !ed.podeEditar()) return false;
      const pos = s.from, E = await import('./efeitosArtisticos.js'), m = await carregar(), n0 = ed.view.state.doc.nodeAt(pos);
      if (!n0 || !ehImagemEditavel(n0.attrs.bruto)) return false;
      const orig = E.originalDe(n0.attrs.bruto), atual = (/<a:blip\b[^>]*\br:embed="([^"]+)"/.exec(n0.attrs.bruto) || [])[1], rIdOrig = orig ? orig.rId : atual;
      const fundo = tudo || !orig ? '' : orig.fundo || (orig.efeito === 'semFundo' ? atual : '');
      const sobras = [orig && atual !== orig.rId && atual !== fundo ? atual : null, tudo && orig && orig.fundo ? orig.fundo : null].filter(Boolean); /* a figura do efeito anterior sai do documento */
      const semSobras = () => sobras.reduce((p, id) => tirar(p, id), ed.partes());
      if (k === 'nenhum') {
        if (!orig) return true;
        ed.porPartes(semSobras());
        trocar(pos, { ...n0.attrs, bruto: fundo ? E.comArtistico(n0.attrs.bruto, 'semFundo', fundo, rIdOrig) : E.comArtistico(n0.attrs.bruto, 'nenhum', '', rIdOrig) });
        return true;
      }
      if (!E.ARTISTICOS.some(([x]) => x === k)) return false;
      const fig = await comEfeito(E, ed.imagem()(m.comEmbed(n0.attrs.bruto, fundo || rIdOrig)), k);
      if (!fig) { ed.aviso('Não consegui abrir esta imagem para o efeito.'); return false; }
      const r = midia(semSobras(), fig.b64, fig.ext);
      ed.porPartes(r.partes);
      const n = ed.view.state.doc.nodeAt(pos);
      if (!n) return false;
      trocar(pos, { ...n.attrs, bruto: E.comArtistico(n.attrs.bruto, k, r.rId, rIdOrig, fundo) });
      return true;
    },
    /** v0.6.171 (0.8.1c): Remover Plano de Fundo. A janela abre com a figura original (sem efeito e sem remoção anterior) */
    async fonteSemFundo() {
      const s = sel();
      if (!s || !ed.podeEditar() || !ehImagemEditavel(s.node.attrs.bruto)) return null;
      const E = await import('./efeitosArtisticos.js'), m = await carregar(), orig = E.originalDe(s.node.attrs.bruto);
      const atual = (/<a:blip\b[^>]*\br:embed="([^"]+)"/.exec(s.node.attrs.bruto) || [])[1], url = ed.imagem()(m.comEmbed(s.node.attrs.bruto, orig ? orig.rId : atual));
      return url ? { url, pos: s.from } : null;
    },
    /** v0.6.171: põe no documento a figura sem o fundo (PNG com transparência); a original fica guardada, como no Efeito Artístico.
        v0.6.178 (Grok 171.10): se a figura tinha Efeito Artístico, ele continua (feito em cima da figura sem fundo) */
    async semFundo(b64, pos) {
      if (!ed.podeEditar() || !b64) return false;
      const E = await import('./efeitosArtisticos.js'), m = await carregar(), n0 = ed.view.state.doc.nodeAt(pos);
      if (!n0 || !ehImagemEditavel(n0.attrs.bruto)) return false;
      const orig = E.originalDe(n0.attrs.bruto), atual = (/<a:blip\b[^>]*\br:embed="([^"]+)"/.exec(n0.attrs.bruto) || [])[1], rIdOrig = orig ? orig.rId : atual;
      const k = orig && E.ARTISTICOS.some(([x]) => x === orig.efeito) && orig.efeito !== 'nenhum' ? orig.efeito : '';
      let partes = [orig && atual !== orig.rId ? atual : null, orig && orig.fundo].filter(Boolean).reduce((p, id) => tirar(p, id), ed.partes());
      const r = midia(partes, b64, 'png'); partes = r.partes;
      let bruto;
      if (k) {
        const fig = await comEfeito(E, 'data:image/png;base64,' + b64, k);
        if (!fig) return false;
        const r2 = midia(partes, fig.b64, 'png'); partes = r2.partes;
        bruto = (b) => E.comArtistico(b, k, r2.rId, rIdOrig, r.rId);
      } else bruto = (b) => E.comArtistico(b, 'semFundo', r.rId, rIdOrig);
      ed.porPartes(partes);
      const n = ed.view.state.doc.nodeAt(pos);
      if (!n) return false;
      trocar(pos, { ...n.attrs, bruto: bruto(n.attrs.bruto) });
      return true;
    },
    /** Redefinir Imagem e Tamanho: o tamanho natural da figura, cabendo na largura do texto; tira corte, cores, borda, estilo e giro */
    async redefinir() {
      const s = sel();
      if (!s) return false;
      if (/<vtx:original\b/.test(s.node.attrs.bruto)) await this.artistico('nenhum', true); /* v0.6.158: volta a figura original (sem o Efeito Artístico) */
      const s2 = sel(); if (!s2) return false;
      const pos = s2.from, url = ed.imagem()(s2.node.attrs.bruto), m = await carregar(), A = await ajustes();
      if (!url) return false;
      const im = new Image();
      await new Promise((ok) => { im.onload = ok; im.onerror = ok; im.src = url; });
      const n = ed.view.state.doc.nodeAt(pos);
      if (!im.naturalWidth || !n) return false;
      const { cx, cy } = m.ajustar(im.naturalWidth, im.naturalHeight, ed.largura());
      let b = comCorte(n.attrs.bruto, {});
      b = A.comEstilo(A.comTransparencia(A.comRecolorir(A.comCorrecao(b, 0, 0), 'nenhum'), 0), 'nenhum');
      b = comXfrm(b, { rot: null, flipH: null, flipV: null });
      trocar(pos, { ...n.attrs, bruto: comTamanhoEmu(b, cx, cy) });
      return true;
    },
    /** Texto Alternativo: { descr, decorativa } */
    async dadosAlt() { const s = sel(); if (!s) return null; const m = await carregar(); return { descr: altDe(s.node.attrs.bruto), decorativa: m.ehDecorativa(s.node.attrs.bruto) }; },
    async textoAlt(v) {
      let d = v;
      if (typeof v === 'string') { try { d = JSON.parse(v); } catch { return false; } }
      const s = sel();
      if (!s || !d) return false;
      const pos = s.from, m = await carregar(), n = ed.view.state.doc.nodeAt(pos);
      trocar(pos, { ...n.attrs, bruto: m.comAlt(n.attrs.bruto, String(d.descr || '').slice(0, 1000), !!d.decorativa) });
      return true;
    },
    /* ---- v0.6.133 (0.7.3c) ---- */
    figura: () => { const s = sel(); if (!s) return null; const f = lerFigura(s.node.attrs.bruto); return f && { ...f, src: ed.imagem()(s.node.attrs.bruto) || '', estilo: estiloDaFigura(f) }; },
    src: () => { const s = sel(); return s ? ed.imagem()(s.node.attrs.bruto) || '' : ''; },
    quebra,
    async posicao(lugar) {
      if (lugar === 'inline') return quebra('inline');
      const s = sel();
      if (!s) return false;
      if (!lerFigura(s.node.attrs.bruto).flut) await quebra('quadrado');
      return mudar((b, A) => A.comPosicaoGaleria(b, lugar));
    },
    ordem: (acao) => mudar((b, A) => {
      const f = lerFigura(b);
      if (acao === 'frenteTexto' || acao === 'trasTexto') return f.flut ? A.comQuebra(b, acao === 'frenteTexto' ? 'frente' : 'atras') : A.paraFlutuante(b, acao === 'frenteTexto' ? 'frente' : 'atras');
      if (!f.flut) return b; /* alinhada com o texto não tem ordem (o Word deixa os botões apagados) */
      return A.comZ(b, A.novoZ(f.z, brutos().map((x) => lerFigura(x)?.z || 0).concat(f.z), acao));
    }),
    girar: (acao) => mudar((b) => {
      const f = lerFigura(b);
      if (acao === 'direita' || acao === 'esquerda') return comRotacao(b, f.rot + (acao === 'direita' ? 90 : -90));
      if (acao === 'horizontal') return comXfrm(b, { flipH: !f.flipH });
      if (acao === 'vertical') return comXfrm(b, { flipV: !f.flipV });
      const g = Number(String(acao).replace(',', '.'));
      return Number.isFinite(g) ? comRotacao(b, g) : b;
    }),
    correcao: (bc) => mudar((b, A) => { const [br, ct] = String(bc).split(':').map(Number); return A.comCorrecao(b, (br || 0) / 100, (ct || 0) / 100); }),
    recolorir: (k) => mudar((b, A) => A.comRecolorir(b, k)),
    transparencia: (t) => mudar((b, A) => A.comTransparencia(b, Math.min(1, Math.max(0, Number(t) / 100)))),
    borda: (d) => mudar((b, A) => { if (/^[0-9A-Fa-f]{6}$/.test(String(d))) return A.comBorda(b, { cor: String(d) }); const [k, v] = String(d).split(':'); if (k === 'nenhuma') return A.comBorda(b, null); if (k === 'cor') return A.comBorda(b, { cor: v }); if (k === 'peso') return A.comBorda(b, { w: Number(v) }); if (k === 'traco') return A.comBorda(b, { traco: v }); return b; }),
    estilo: (k) => mudar((b, A) => A.comEstilo(b, k)),
    async estiloAtual() { const s = sel(); if (!s) return ''; const A = await ajustes(); return A.estiloAtual(s.node.attrs.bruto); },
    /** Cortar: liga e desliga o modo de corte na própria folha */
    cortar(ligar) {
      const s = sel();
      if (!s || !ed.podeEditar()) return false;
      const dom = ed.view.nodeDOM(s.from);
      return dom && dom._cortar ? (dom._cortar(ligar), true) : false;
    },
    cortando() { const s = sel(); const dom = s && ed.view.nodeDOM(s.from); return !!(dom && dom._cortando && dom._cortando()); },
    /** Mais Opções de Layout: os dados para a janela e o OK dela */
    dadosLayout() {
      const s = sel();
      if (!s) return null;
      const f = lerFigura(s.node.attrs.bruto);
      return { quebra: f.quebra, H: f.H || { de: 'column', off: 0, alin: null }, V: f.V || { de: 'paragraph', off: 0, alin: null }, dist: f.dist || { t: 0, b: 0, l: 9, r: 9 }, w: f.w, h: f.h, rot: f.rot, x: f.flut ? xNaColuna(f) : 0 };
    },
    async layout(v) {
      let d = v;
      if (typeof v === 'string') { try { d = JSON.parse(v); } catch { return false; } }
      if (!d || !sel()) return false;
      if (d.quebra) await quebra(d.quebra);
      return mudar((b, A) => {
        let s = b;
        if (d.w > 0 && d.h > 0) s = comTamanhoPt(s, d.w, d.h);
        if (d.rot != null) s = comRotacao(s, d.rot);
        if (/<wp:anchor\b/.test(s)) {
          if (d.H && d.V) s = A.comPosicao(s, { h: d.H, v: d.V });
          if (d.dist) s = A.comDistancias(s, d.dist);
        }
        return s;
      });
    },
    /** Compactar Imagens: { ppp, todas, cortadas } (a conta fica em imagemDoc.js) */
    async compactar(v, simular = false) {
      let d = v;
      if (typeof v === 'string') { try { d = JSON.parse(v); } catch { return null; } }
      const m = await carregar(), s = sel(), alvo = [], todos = [];
      ed.view.state.doc.descendants((n, pos) => { if (n.type.name === 'ilhaInline' && ehImagemEditavel(n.attrs.bruto)) { todos.push(n.attrs.bruto); if (d.todas || (s && pos === s.from)) alvo.push({ pos, n }); } });
      const r = await m.compactarImagens(ed.partes(), alvo.map((x) => x.n.attrs.bruto), d, ed.imagem(), todos);
      if (simular || !ed.podeEditar()) return r;
      if (r.partes !== ed.partes()) ed.porPartes(r.partes);
      let tr = ed.view.state.tr;
      alvo.forEach((x, i) => { if (r.brutos[i] !== x.n.attrs.bruto) tr = tr.setNodeMarkup(x.pos, null, { ...x.n.attrs, bruto: r.brutos[i] }); });
      if (tr.docChanged) { if (s) tr = tr.setSelection(NodeSelection.create(tr.doc, s.from)); ed.view.dispatch(tr); }
      return r;
    },
  };
}
