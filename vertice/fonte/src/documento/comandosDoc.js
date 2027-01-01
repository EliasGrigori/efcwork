/* Vértice Docs · Documento (v0.6.105, 2ª parte da v0.7.0): os botões da faixa e os atalhos do Word em português,
   ligados às mudanças de formatar.js. ctx: { view, E(), parte(nome), mudarParte(nome, texto), aoAtalho(id) }.
   Atalhos conferidos na página "Atalhos de teclado do Word" do suporte da Microsoft em português (02/12/2026):
   Ctrl+N negrito, Ctrl+I itálico, Ctrl+S sublinhado, Ctrl+Q/E/G/J alinhar, Ctrl+[ e Ctrl+] tamanho, Ctrl+B salvar. */
import { TextSelection } from 'prosemirror-state';
import { redo, closeHistory } from 'prosemirror-history';
import * as F from './formatar.js';
import { garantirTitulo, garantirLista, garantirParagrafoLista, comParteNumeracao, idNormal, tipoDaLista, niveisDaLista } from './partesDoc.js';
import { filhoXml, atributo, porRPr } from './docx/propsXml.js';
import { esquema, cssDoTrecho, paraPm } from './esquema.js';
import { escapar } from './docx/xmlBruto.js';
import * as Ed from './edicaoDoc.js';
import { emTodasAsSecoes, ehQuebraColuna, secaoDoCursor, porSecao, todasAsSecoes, apagarSecao, qualColuna } from './secoes.js'; /* v0.6.138 (0.7.2e) */
import { PROTEGIDO_PODE, CAMPOS_PODE, COMENTAR_PODE, VER_PODE, ALTERACOES, ORTOGRAFIA, REFERENCIAS, CAMPOS_DOC, LEGENDAS, BIBLIOGRAFIA, PARTES, CODIGOS, FONTE, PARAGRAFO, ESTILOS, MODELOS, LOCALIZAR, EQUACAO, SMARTART, TINTA, INSERIR2 } from './protecaoLer.js'; import { ehEquacaoXml, lerEquacao, justificacao } from './equacaoModelo.js'; import { estadoEq, formatoEq } from './equacaoVista.js'; /* v0.6.165 (0.8.0a); v0.6.166 */ /* v0.6.141 (0.7.4b); v0.6.144: comentários */ import { ligadoTinta } from './tintaEstado.js'; /* v0.6.168 */
/** v0.6.142 (S1): Quebras e Colunas, os Controles e a proteção carregam no primeiro uso (o comando responde na hora e roda quando chega) */
function noUso(carregar, ids) {
  let feito = null;
  const pegar = () => feito || (feito = carregar());
  return Object.fromEntries(ids.map((id) => [id, (v) => { pegar().then((A) => A[id] && A[id](v)).catch(() => null); return true; }]));
}
import { criarBusca, chaveBusca } from './buscaDoc.js';
import { CHAVE_CODIGOS } from './camposCodigo.js'; /* v0.6.153 */
import { criarPincel } from './transferenciaDoc.js'; /* v0.6.154: Pincel de Formatação e o painel da Área de Transferência */
const ESTILOS_CANETA = ['single', 'dashed', 'dotted', 'double', 'dotDash']; const ESPESSURAS = [2, 4, 6, 8, 12, 18, 24]; /* v0.6.123: em oitavos de pt (¼ a 3 pt), como no Word */
import { modelos as modelosRapidos, xmlDoModelo } from './tabelasRapidas.js'; /* v0.6.124 */
import { infoPropriedades, aplicarPropriedades, deslocarCelulas, direcaoDaTabela } from './propriedadesTabela.js'; /* v0.6.122 */
import { infoClassificar, classificar, tabelaParaTexto, paragrafosEscolhidos, colunasSugeridas, textoParaTabela } from './dadosTabela.js'; /* v0.6.120 */
import { novaTabelaXml, garantirTabelaComGrade, irCelula, celulaDoCursor, semGradeVelha } from './tabelaPm.js';
import { comandoTabela, tabelaDaSelecao } from './comandosTabela.js'; import { acumular, inserirAcumulador } from './acumuladorDoc.js'; /* v0.6.171 (0.8.1c): o acumulador do Word */
import { mostrarRetangulo, retanguloNaCelula, ladoMaisPerto, alemDaBorda, tracoReto, celulasCruzadas, mostrarTraco, desenharRetangulo, tabelaDesenhadaXml } from './desenharTabela.js'; /* v0.6.125; v0.6.207: traço no ponto certo e tabela nova desenhada */
/** v0.6.130: os textos prontos da Marca D'água (controle de qualidade e os do Word em português) */
/** v0.6.132: a data como texto, ou o campo DATE do Word com o código do formato (o Word atualiza ao abrir) */
function inserirDataNo(ctx, d) {
  const w = ctx.view;
  if (!w.editable || !d || !d.texto) return false;
  if (!d.atualizar) { w.dispatch(w.state.tr.insertText(d.texto).scrollIntoView()); w.focus(); return true; }
  const f = w.state.selection.$from.marks().find((m) => m.type.name === 'formato'), rPr = f ? f.attrs.rPr : '';
  const at = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const bruto = `<w:fldSimple w:instr=" DATE \\@ ${at('"' + d.formato + '"')} "><w:r>${rPr}<w:t xml:space="preserve">${at(d.texto)}</w:t></w:r></w:fldSimple>`;
  w.dispatch(w.state.tr.replaceSelectionWith(w.state.schema.nodes.ilhaInline.create({ bruto, nome: 'w:fldSimple', texto: d.texto }), true).scrollIntoView());
  w.focus();
  return true;
}
/** v0.6.131: o seletor de imagens do aparelho (precisa nascer do toque ou clique no botão) */
function escolherImagem(fazer) {
  const i = document.createElement('input');
  i.type = 'file'; i.accept = 'image/png,image/jpeg,image/webp,image/gif';
  i.addEventListener('change', () => { if (i.files && i.files[0]) fazer(i.files[0]); });
  i.click();
  return true;
}
export const MARCAS_PRONTAS = { copia: 'CÓPIA NÃO CONTROLADA', obsoleto: 'OBSOLETO', rascunho: 'RASCUNHO', confidencial: 'CONFIDENCIAL', modelo: 'MODELO', naoCopiar: 'NÃO COPIAR', urgente: 'URGENTE', exemplo: 'EXEMPLO' };
import { ESTILOS_TABELA, garantirEstiloTabela, lerLook, opcaoLigada, estiloDaTabela, temCabecalho, alturaDe, margensDe } from './estilosTabela.js';

export function criarComandos(ctx) {
  let caneta = { val: 'single', sz: 4, cor: 'auto' }, pincel = false, grade = false; /* v0.6.123: a caneta das bordas, o Pincel e as linhas de grade */
  let lapis = false, borracha = false; /* v0.6.125: Desenhar Tabela e Borracha (só um dos três modos de ferramenta fica ligado) */
  mostrarCaneta();
  const st = () => ctx.view.state;
  const fazer = (tr) => { if (!tr) return false; ctx.view.dispatch(tr); ctx.view.focus(); return true; };
  const trechos = (muda) => fazer(F.mudarTrechos(st(), ctx.E(), muda));
  const pars = (muda, lista) => fazer(F.mudarParagrafos(st(), ctx.E(), muda, lista));
  let memo = { s: null, v: {} };
  let pf = null; const pincelFmt = () => pf || (pf = ctx.pincelFmt = criarPincel(ctx, { E: () => ctx.E(), aviso: (m) => (ctx.aoAviso && ctx.aoAviso(m), true), aoMudar: () => ctx.view.dispatch(ctx.view.state.tr.setMeta('addToHistory', false)) })); /* v0.6.154 */
  const estado = () => { if (memo.s !== st()) memo = { s: st(), v: F.estadoDoc(st(), ctx.E(), ctx.parte) }; return memo.v; };

  /* listas: o tipo pedido entra (ou sai, se já é dele) em todos os parágrafos escolhidos */
  function lista(tipo, op = null) {
    const ps = F.paragrafosDa(st());
    const tipos = ps.map(({ node }) => tipoDaLista(ctx.parte('word/numbering.xml'), atributo(filhoXml(node.attrs.pPr, 'w:pPr', 'w:numPr'), 'w:numPr', 'w:numId', 'w:val')));
    const normal = idNormal(ctx.parte('word/styles.xml'));
    const estiloDe = (pPr) => atributo(pPr, 'w:pPr', 'w:pStyle', 'w:val') || normal;
    if (!op && tipos.every((t) => t === tipo)) {
      /* sai da lista; quem tinha ido para o Parágrafo da Lista volta ao Normal (como no Word) */
      const pl = garantirParagrafoLista(ctx.parte('word/styles.xml')).id;
      return pars((pPr) => { const sem = F.LISTA(null)(pPr); return estiloDe(sem) === pl ? F.ESTILO(normal, normal)(sem) : sem; });
    }
    ctx.mudarPartes(comParteNumeracao);
    const g = garantirLista(ctx.parte('word/numbering.xml'), tipo, op || {});
    ctx.mudarParte('word/numbering.xml', g.xml);
    /* parágrafo Normal que vira lista passa para o Parágrafo da Lista (recuo, sem espaço entre os itens), como no Word */
    let pl = null;
    if (ps.some(({ node }) => estiloDe(node.attrs.pPr) === normal)) { const x = garantirParagrafoLista(ctx.parte('word/styles.xml')); ctx.mudarParte('word/styles.xml', x.xml); pl = x.id; }
    return pars((pPr) => { let novo = F.LISTA(g.numId)(pPr); if (pl && estiloDe(novo) === normal) novo = F.ESTILO(pl, normal)(novo); return novo; });
  }
  /* Reiniciar em 1 (ou Definir valor da numeração): uma lista nova (mesmo desenho) a partir deste parágrafo, até o fim da lista */
  function reiniciar(valor = 1) {
    const { numId, nivel } = estado();
    if (!numId) return false;
    const g = garantirLista(ctx.parte('word/numbering.xml'), null, { reiniciarDe: numId, valor, nivelDoValor: nivel || 0 });
    ctx.mudarParte('word/numbering.xml', g.xml);
    const inicio = st().selection.$from.before(1), alvo = [];
    st().doc.forEach((node, pos) => { if (pos >= inicio && node.type.name === 'paragrafo' && atributo(filhoXml(node.attrs.pPr, 'w:pPr', 'w:numPr'), 'w:numPr', 'w:numId', 'w:val') === numId) alvo.push({ node, pos }); });
    return pars((pPr) => F.LISTA(g.numId)(pPr), alvo);
  }
  function estilo(qual) {
    let xml = ctx.parte('word/styles.xml');
    if (qual === 'normal') return pars(F.ESTILO(idNormal(xml), idNormal(xml)));
    const g = garantirTitulo(xml, Number(qual.slice(1)));
    if (g.xml !== xml) { ctx.mudarParte('word/styles.xml', g.xml); xml = g.xml; }
    return pars(F.ESTILO(g.id, idNormal(xml)));
  }
  /** v0.6.139 (0.7.2f): margens, orientação e papel mudam a seção do cursor (como o Word: "Aplicar a: Esta seção");
      aplicar 'documento' muda todas */
  function pagina(mudar, aplicar = 'secao') {
    const s = secaoDoCursor(st());
    if (!s) return false;
    if (aplicar === 'documento') return fazer(emTodasAsSecoes(st().tr, st().doc, (b) => F.sectCom(b, mudar)));
    const novo = F.sectCom(s.sect, mudar);
    if (novo === s.sect) return true;
    return fazer(porSecao(st().tr, s, novo));
  }
  const sectDoCursor = () => { const s = secaoDoCursor(st()); return s ? s.sect : ''; };
  /* "Continuar da lista anterior": o item passa para a lista do item de cima que tem o mesmo tipo */
  function continuarAnterior() {
    const { numId, lista: tipo } = estado();
    if (!numId) return false;
    const inicio = st().selection.$from.before(1), xml = ctx.parte('word/numbering.xml');
    let anterior = null;
    st().doc.forEach((node, pos) => {
      if (pos >= inicio || node.type.name !== 'paragrafo') return;
      const id = atributo(filhoXml(node.attrs.pPr, 'w:pPr', 'w:numPr'), 'w:numPr', 'w:numId', 'w:val');
      if (id && id !== numId && tipoDaLista(xml, id) === tipo) anterior = id;
    });
    if (!anterior) return false;
    const alvo = [];
    st().doc.forEach((node, pos) => { if (pos >= inicio && node.type.name === 'paragrafo' && atributo(filhoXml(node.attrs.pPr, 'w:pPr', 'w:numPr'), 'w:numPr', 'w:numId', 'w:val') === numId) alvo.push({ node, pos }); });
    return pars((pPr) => F.LISTA(anterior)(pPr), alvo);
  }
  const nivelOuRecuo = (sentido) => (estado().lista ? pars(F.NIVEL(sentido)) : pars(F.RECUO(ctx.E(), sentido)));
  const alinhar = (jc) => () => { const atual = { left: 'esquerda', center: 'centro', right: 'direita', both: 'justificar' }[jc]; return pars(F.ALINHAR(ctx.E(), estado().alin === atual && jc !== 'left' ? 'left' : jc)); };
  const ligar = (k, fn) => () => trechos(fn(!estado()[k]));

  /* ---------- v0.6.107: link ---------- */
  const RELS = 'word/_rels/document.xml.rels';
  /** o link no cursor (escolhido, ou encostado nele): { node, pos } */
  function linkNoCursor() {
    const s = st().selection;
    if (s.node && Ed.ehLink(s.node)) return { node: s.node, pos: s.from };
    const $f = s.$from;
    if (Ed.ehLink($f.nodeAfter)) return { node: $f.nodeAfter, pos: $f.pos };
    if (Ed.ehLink($f.nodeBefore)) return { node: $f.nodeBefore, pos: $f.pos - $f.nodeBefore.nodeSize };
    return null;
  }
  const rPrDoTrecho = (marks) => { const m = marks.find((x) => x.type.name === 'formato'); return m ? m.attrs.rPr : ''; };
  /** dados para a janela do link: texto escolhido (ou do link) e o endereço, se for um link */
  function dadosDoLink() {
    const l = linkNoCursor();
    if (l) return { texto: l.node.attrs.texto, endereco: Ed.enderecoDoLink(l.node.attrs.bruto, ctx.parte(RELS)), editando: true };
    const s = st().selection;
    return { texto: s.empty ? '' : st().doc.textBetween(s.from, s.to, ' ', ' '), endereco: '', editando: false };
  }
  /** põe (ou troca) o link: o texto vira um <w:hyperlink> com o estilo Hyperlink do Word */
  function porLink(texto, url) {
    const u = Ed.normalizarEndereco(url), t = String(texto || '').trim() ? texto : u.replace(/^mailto:/, '');
    if (!u || !ctx.view.editable) return false;
    const est = Ed.garantirEstiloLink(ctx.parte('word/styles.xml'));
    ctx.mudarParte('word/styles.xml', est.xml);
    let alvoAttr;
    if (u.startsWith('#')) alvoAttr = `w:anchor="${escapar(u.slice(1)).replace(/"/g, '&quot;')}"`;
    else { const r = Ed.garantirRelLink(ctx.parte(RELS), u); ctx.mudarParte(RELS, r.xml); alvoAttr = `r:id="${r.id}"`; }
    const l = linkNoCursor(), s = st().selection;
    const marks = s.empty ? (st().storedMarks || s.$from.marks()) : (s.$from.nodeAfter ? s.$from.nodeAfter.marks : s.$from.marks());
    const rPr = porRPr(rPrDoTrecho(marks), 'w:rStyle', `<w:rStyle w:val="${est.id}"/>`);
    const bruto = `<w:hyperlink ${alvoAttr} w:history="1"><w:r>${rPr}<w:t xml:space="preserve">${escapar(t)}</w:t></w:r></w:hyperlink>`;
    const no = esquema.nodes.ilhaInline.create({ bruto, nome: 'w:hyperlink', texto: t });
    const tr = st().tr;
    if (l) tr.replaceWith(l.pos, l.pos + l.node.nodeSize, no); else tr.replaceSelectionWith(no, false);
    return fazer(tr.scrollIntoView());
  }
  /** Remover link: o texto fica, com a formatação que tinha (menos o estilo de link) */
  function tirarLink() {
    const l = linkNoCursor();
    if (!l || !ctx.view.editable) return false;
    const rPr0 = (/<w:r\b[^>]*>\s*(<w:rPr>[\s\S]*?<\/w:rPr>)/.exec(l.node.attrs.bruto) || [])[1] || '';
    const rPr = porRPr(rPr0, 'w:rStyle', null);
    const par = st().doc.resolve(l.pos).parent, E = ctx.E(), rp = E.paragrafo(par.attrs.pPr, { semNumero: true }).r;
    const marca = rPr ? [esquema.marks.formato.create({ rPr, css: cssDoTrecho(E.trecho(rp, rPr), rp) })] : [];
    if (!l.node.attrs.texto) return fazer(st().tr.delete(l.pos, l.pos + l.node.nodeSize));
    return fazer(st().tr.replaceWith(l.pos, l.pos + l.node.nodeSize, esquema.text(l.node.attrs.texto, marca)));
  }
  /** Ctrl+clique num link abre o endereço numa aba nova */
  function abrirLink(node, ev) {
    if (!Ed.ehLink(node) || !(ev.ctrlKey || ev.metaKey)) return false;
    const u = Ed.enderecoDoLink(node.attrs.bruto, ctx.parte(RELS));
    if (u && !u.startsWith('#') && /^(https?:|mailto:)/i.test(u)) window.open(u, '_blank', 'noopener');
    return true;
  }
  const busca = criarBusca(() => (chaveBusca.getState(ctx.view.state) ? ctx.view : ctx.principal || ctx.view));
  /* o cursor que o navegador acabou de mudar (Ctrl+Home, por exemplo) e o editor ainda não leu */
  function pegarCursor() {
    const v = ctx.view, ds = v.dom.ownerDocument.getSelection();
    if (!ds || !ds.anchorNode || !v.dom.contains(ds.anchorNode) || !v.dom.contains(ds.focusNode)) return;
    try {
      const a = v.posAtDOM(ds.anchorNode, ds.anchorOffset), b = v.posAtDOM(ds.focusNode, ds.focusOffset);
      if (a !== v.state.selection.anchor || b !== v.state.selection.head) v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, a, b)));
    } catch { /* fica a seleção do editor */ }
  }
  let marcas = false;
  const mostrarMarcas = () => { marcas = !marcas; ctx.view.dom.classList.toggle('dc-marcas', marcas); ctx.view.dispatch(ctx.view.state.tr.setMeta(CHAVE_CODIGOS, { marcas }).setMeta('addToHistory', false)); return true; }; /* a transação avisa a faixa; v0.6.153: e os campos escondidos (XE, TA) aparecem */

  /* v0.6.110 (0.7.0f): Repetir (F4, e Ctrl+Y quando não há o que refazer), como no Word: refaz a última formatação
     no que está escolhido agora. Repete o que muda o texto escolhido; abrir janela, colar ou procurar não. */
  let ultimo = null;
  const NAO_REPETE = new Set(['formatar.paragrafo', 'formatar.valorNumeracao', 'formatar.novoMarcador', 'formatar.novoFormatoNumero', 'formatar.novaListaNiveis']);
  const REPETE = (id) => !NAO_REPETE.has(id) && (id.startsWith('formatar.') || id === 'pagina.quebra' || id === 'inserir.paginaBranco');
  function repetir() {
    if (!ctx.view.editable) return true;
    if (!ultimo) { if (ctx.aoAviso) ctx.aoAviso('Nada para repetir ainda. Repetir refaz a última formatação no que estiver escolhido.'); return true; }
    ultimo.fazer();
    return true;
  }
  const ACOES = { 'editar.acumulador': () => { if (!ctx.view.editable) return false; const r = acumular(st(), undefined, ctx.imagemDoc && ctx.imagemDoc.pacote ? ctx.imagemDoc.pacote() : null); if (r.aviso && ctx.aoAviso) ctx.aoAviso(r.aviso); return r.tr ? fazer(r.tr) : true; }, 'editar.inserirAcumulador': () => { if (!ctx.view.editable) return false; const r = inserirAcumulador(st(), undefined, ctx.imagemDoc && ctx.imagemDoc.pacote ? ctx.imagemDoc.pacote() : null); if (r.aviso && ctx.aoAviso) ctx.aoAviso(r.aviso); return r.tr ? fazer(r.tr) : true; }, /* v0.6.171 (0.8.1c): Ctrl+F3 e Ctrl+Shift+F3 */
    ...noUso(() => Promise.all([import('./comandosSecoes.js'), ctx.carregarMotor ? ctx.carregarMotor() : null]).then(([m]) => ({ ...m.acoesSecoes({ ctx, fazer, st }), porColunas: (o) => m.porColunas(ctx, fazer, st, o) })), ['pagina.quebraColuna', 'pagina.quebraTexto', 'pagina.quebraSecao', 'pagina.colunas', 'pagina.maisColunas', 'porColunas']), /* v0.6.138: Quebras e Colunas */
    ...noUso(() => import('./comandosControles.js').then((m) => m.acoesControles({ ctx, fazer, st })), ['dev.texto', 'dev.formatado', 'dev.caixa', 'dev.lista', 'dev.combinacao', 'dev.data', 'dev.imagem', 'dev.repetida', 'dev.galeria', 'dev.design', 'dev.propriedades', 'controle.preencher', 'controle.props', 'controle.imagem']), /* v0.6.140: aba Desenvolvedor */
    ...noUso(() => import('./comandosProtecao.js').then((m) => m.acoesProtecao({ ctx })), ['dev.restringir', 'arquivo.proteger', 'protecao.aplicar', 'protecao.parar']), /* v0.6.141: Restringir Edição */
    ...noUso(() => import('./comandosRevisao.js').then((m) => m.acoesRevisao({ ctx })), [...COMENTAR_PODE, 'revisao.comentarioAnterior', 'revisao.comentarioProximo', 'revisao.mostrarComentarios', 'revisao.comentariosVista']), /* v0.6.144 (0.7.5a): Revisão › Comentários */
    ...noUso(() => import('./comandosAlteracoes.js').then((m) => m.acoesAlteracoes({ ctx })), ALTERACOES), /* v0.6.145 (0.7.5b): Controlar Alterações */
    ...noUso(() => import('./comandosOrtografia.js').then((m) => m.acoesOrtografia({ ctx })), ORTOGRAFIA), /* v0.6.146 (0.7.5c): Revisão de Texto e Idioma */
    ...noUso(() => import('./comandosCampos.js').then((m) => m.acoesCampos({ ctx })), CAMPOS_DOC), /* v0.6.149: Campos do Cwork no Word */
    ...noUso(() => import('./comandosEstilos.js').then((m) => m.acoesEstilos({ ctx, pars, trechos, estado })), ESTILOS), /* v0.6.156 (0.7.7c): Estilos e a aba Design */
    ...noUso(() => import('./comandosEquacao.js').then((m) => m.acoesEquacao({ ctx })), EQUACAO), /* v0.6.165 (0.8.0a): Equação */ ...noUso(() => import('./comandosSmartArt.js').then((m) => m.acoesSmartArt({ ctx })), SMARTART), /* v0.6.167: SmartArt */ ...noUso(() => import('./comandosTinta.js').then((m) => m.acoesTinta({ ctx })), TINTA), /* v0.6.168: Desenhar */ ...noUso(() => import('./reduzirPagina.js').then((m) => ({ 'pagina.reduzir': () => m.reduzirUmaPagina(ctx) })), ['pagina.reduzir']), /* v0.6.169: Reduzir uma Página */
    ...noUso(() => import('./comandosLocalizar.js').then((m) => m.acoesLocalizar({ ctx, pars, comando })), LOCALIZAR), /* v0.6.160 (0.7.8b): Localização Avançada, Ir Para, Selecionar Semelhante, Alt+X, F8 e Estrutura de Tópicos */
    ...noUso(() => import('./comandosModelos.js').then((m) => m.acoesModelos({ ctx, pars, fazer, comando })), MODELOS), /* v0.6.157 (0.7.7d): Folha de Rosto, Números de Linha, Hifenização, Direção do Texto, estilos de tabela e caixas ligadas */
    ...noUso(() => import('./comandosParagrafo.js').then((m) => m.acoesParagrafo({ ctx, pars, estado, fazer })), PARAGRAFO), /* v0.6.155 (0.7.7b): Bordas, Sombreamento, Tabulações, Classificar e Letra Capitular */
    ...noUso(() => import('./comandosFonte.js').then((m) => m.acoesFonte({ ctx, trechos, estado })), FONTE), /* v0.6.154 (0.7.7a): janela Fonte, efeitos, Colar Especial e Área de Transferência */
    'editar.pincel': () => pincelFmt().botao(), 'formatar.copiarFormato': () => pincelFmt().copiar(), 'formatar.colarFormato': () => pincelFmt().colar(), /* v0.6.154 */
    ...noUso(() => import('./comandosCodigos.js').then((m) => m.acoesCodigos({ ctx })), CODIGOS), /* v0.6.153 (0.7.6e): códigos de campo e Índice de Autoridades */
    ...noUso(() => import('./comandosInserir2.js').then((m) => m.acoesInserir2({ ctx, trechos, estado, inserirTabela, largura: larguraAqui })), INSERIR2), /* v0.6.248: Planilha, Instantâneo, Brilho e Reflexo */
    ...noUso(() => import('./comandosPartes.js').then((m) => m.acoesPartes({ ctx })), PARTES), /* v0.6.152 (0.7.6d): Campos, Fórmula, Índice, Partes Rápidas */
    ...noUso(() => import('./comandosBibliografia.js').then((m) => m.acoesBibliografia({ ctx })), BIBLIOGRAFIA), /* v0.6.151 (0.7.6c): Citações e Bibliografia */
    ...noUso(() => import('./comandosLegendas.js').then((m) => m.acoesLegendas({ ctx })), LEGENDAS), /* v0.6.150 (0.7.6b): Legendas, Indicador e Referência Cruzada */
    ...noUso(() => import('./comandosReferencias.js').then((m) => m.acoesReferencias({ ctx })), REFERENCIAS), /* v0.6.148 (0.7.6a): Notas de Rodapé e Sumário */
    'editar.repetir': () => repetir(),
    'formatar.negrito': ligar('negrito', F.NEGRITO),
    'formatar.italico': ligar('italico', F.ITALICO),
    'formatar.sublinhado': ligar('sublinhado', F.SUBLINHADO),
    'formatar.tachado': ligar('tachado', F.TACHADO),
    'formatar.subscrito': () => trechos(F.POSICAO(estado().sub ? null : 'sub')),
    'formatar.sobrescrito': () => trechos(F.POSICAO(estado().sup ? null : 'super')),
    'formatar.aumentarFonte': () => trechos(F.CRESCER(ctx.E(), 1)),
    'formatar.diminuirFonte': () => trechos(F.CRESCER(ctx.E(), -1)),
    'formatar.fonteDoc': (v) => v && trechos(F.FONTE(v)),
    'formatar.tamanhoDoc': (v) => Number(v) > 0 && trechos(F.TAMANHO(Number(v))),
    'formatar.corFonte': (v) => trechos(F.COR(v === undefined ? (ctx.ultimaCor || 'FF0000') : v === 'auto' ? null : (ctx.ultimaCor = v))),
    'formatar.realce': (v) => trechos(F.REALCE(v === undefined ? (ctx.ultimoRealce || 'yellow') : v === 'nenhum' ? null : (ctx.ultimoRealce = v))),
    'formatar.limpar': () => { const tr = F.mudarTrechos(st(), ctx.E(), F.SEM_FORMATO()); if (tr) ctx.view.dispatch(tr); return pars(F.PARAGRAFO_NORMAL()); },
    'formatar.esquerda': alinhar('left'), 'formatar.centro': alinhar('center'), 'formatar.direita': alinhar('right'), 'formatar.justificar': alinhar('both'),
    /* v0.6.108: a biblioteca de marcadores e de números ('formatar.lista|■', 'formatar.numerada|upperRoman|%1.') */
    'formatar.lista': (v) => lista('marcadores', v ? { marca: v } : null),
    'formatar.numerada': (v) => { if (!v) return lista('numerada'); const [fmt, txt] = v.split('|'); return lista('numerada', { fmt, txt }); },
    'formatar.listaNiveis': () => lista('niveis'),
    'formatar.reiniciarNumeracao': () => reiniciar(1),
    /* v0.6.112 (fecha a v0.7.0): as três janelas de listas do Word abrem com a lista do cursor */
    'formatar.novoMarcador': () => { if (ctx.aoJanela) ctx.aoJanela('novoMarcador', { niveis: niveisAtuais('marcadores') }); return true; },
    'formatar.novoFormatoNumero': () => { if (ctx.aoJanela) ctx.aoJanela('novoNumero', { niveis: niveisAtuais('numerada') }); return true; },
    'formatar.novaListaNiveis': () => { if (ctx.aoJanela) ctx.aoJanela('novaNiveis', { niveis: niveisAtuais('niveis'), nivel: estado().nivel || 0 }); return true; },
    'formatar.valorNumeracao': () => {
      if (!estado().numId) { if (ctx.aoAviso) ctx.aoAviso('Ponha o cursor num item de uma lista numerada.'); return true; }
      const ns = marcadorAtual().match(/\d+/g);
      if (ctx.aoJanela) ctx.aoJanela('valorLista', { valor: ns ? Number(ns[ns.length - 1]) : 1 });
      return true;
    },
    /* v0.6.108: os números do Layout › Parágrafo e as janelas Parágrafo e Configurar Página */
    'formatar.recuoEsq': (v) => numero(v) != null && pars(F.RECUO_CM('esq', numero(v))),
    'formatar.recuoDir': (v) => numero(v) != null && pars(F.RECUO_CM('dir', numero(v))),
    'formatar.espAntes': (v) => numero(v) != null && pars(F.ESPACO('antes', Math.max(0, numero(v)))),
    'formatar.espDepois': (v) => numero(v) != null && pars(F.ESPACO('depois', Math.max(0, numero(v)))),
    'formatar.paragrafo': () => { if (ctx.aoJanela) ctx.aoJanela('paragrafo', { ...estado().par }); return true; },
    'pagina.configurar': (v) => { if (ctx.aoJanela) ctx.aoJanela('pagina', { aba: v || 'margens', ...F.paginaAtual(sectDoCursor()), secoes: todasAsSecoes(st().doc).length }); return true; }, /* v0.6.139: a seção do cursor */
    'editar.colarTexto': () => { colarTexto(); return true; },
    'formatar.maisRecuo': () => nivelOuRecuo(1), 'formatar.menosRecuo': () => nivelOuRecuo(-1),
    'formatar.espacamento': (v) => Number(v) > 0 && pars(F.ESPACAMENTO(Number(v))),
    'formatar.espacoAntes': () => pars(F.ESPACO('antes', estado().antes > 0 ? 0 : 12)),
    'formatar.espacoDepois': () => pars(F.ESPACO('depois', estado().depois > 0 ? 0 : 12)),
    'formatar.estilo': (v) => v && estilo(v),
    /* v0.6.107: edição */
    'editar.selecionarTudo': () => fazer(Ed.selecionarTudo(st())),
    'formatar.caixa': (v) => fazer(Ed.mudarCaixa(st(), v || 'ciclo')),
    'inserir.link': () => { if (ctx.aoJanela) ctx.aoJanela('link', dadosDoLink()); return true; },
    'inserir.removerLink': () => tirarLink(),
    /* antes de abrir o painel, o editor pega a posição do cursor que o navegador acabou de mudar (Ctrl+Home, clique): a busca começa dali */
    'editar.localizar': () => { pegarCursor(); if (ctx.aoJanela) ctx.aoJanela('localizar', { substituir: false }); return true; },
    'editar.substituir': () => { pegarCursor(); if (ctx.aoJanela) ctx.aoJanela('localizar', { substituir: true }); return true; },
    'exibir.marcas': mostrarMarcas,
    /* área de transferência pelos botões (o teclado usa a do navegador direto) */
    'editar.copiar': () => { ctx.view.focus(); document.execCommand('copy'); return true; },
    'editar.recortar': () => { ctx.view.focus(); document.execCommand('cut'); return true; },
    'editar.colar': () => { colar(); return true; },
    'pagina.quebra': () => fazer(F.quebraDePagina(st())),
    /* v0.6.113 (0.7.1a): Inserir › Tabela (grade: "3x2"; sem valor, a janela Inserir Tabela) */
    /* v0.6.115 (0.7.1b): Layout da Tabela; Dividir Células sem o número abre a janela */
    ...Object.fromEntries(['selecionar', 'inserirAcima', 'inserirAbaixo', 'inserirEsquerda', 'inserirDireita', 'excluir', 'mesclar', 'dividir', 'dividirTabela',
      'estilo', 'sombrear', 'bordas', 'cabecalho', 'total', 'tirasLinhas', 'primeiraCol', 'ultimaCol', 'tirasColunas',
      'repetirCabecalho', 'altura', 'largura', 'distribuirLinhas', 'distribuirColunas', 'alinhar', 'direcao', 'margens', 'autoajuste', 'classificar', 'converterTexto', 'propriedades'].map((k) => ['tabelaDoc.' + k, (v) => { /* v0.6.117: + Design da Tabela; v0.6.118: + Tamanho da Célula */
      if (k === 'dividir' && !v) { if (ctx.aoJanela) ctx.aoJanela('dividirCelulas', {}); return true; }
      if (k === 'margens' && !v) { const i = tabelaDaSelecao(st()); if (i && ctx.aoJanela) ctx.aoJanela('margensCelula', { margens: margensDe(i.t.attrs.cabeca) }); return true; } /* v0.6.119 */
      /* v0.6.122: Excluir Células (janela) e deslocar; Propriedades da Tabela (janela; o valor é o que a janela mandou, em JSON) */
      if (k === 'excluir' && (v === 'celulas' || v === 'esquerda' || v === 'cima')) {
        if (v === 'celulas') { if (tabelaDaSelecao(st()) && ctx.aoJanela) ctx.aoJanela('excluirCelulas', {}); return true; }
        const r3 = deslocarCelulas(st(), v); if (r3.aviso && ctx.aoAviso) ctx.aoAviso(r3.aviso); return r3.tr ? fazer(closeHistory(r3.tr)) : false;
      }
      if (k === 'propriedades') {
        const i = tabelaDaSelecao(st());
        if (!i) { if (ctx.aoAviso) ctx.aoAviso('Ponha o cursor numa tabela.'); return false; }
        if (!v) { if (ctx.aoJanela) ctx.aoJanela('propriedadesTabela', { antes: { ...infoPropriedades(i), direcao: direcaoDaTabela(i) } }); return true; }
        let o; try { o = JSON.parse(v); } catch { return false; }
        const r3 = aplicarPropriedades(st(), o, { ...infoPropriedades(i), direcao: direcaoDaTabela(i) });
        return r3.tr ? fazer(closeHistory(r3.tr)) : false;
      }
      /* v0.6.120: Dados › Classificar e Converter em Texto (sem valor: a janela) */
      if (k === 'classificar' || k === 'converterTexto') {
        const i = tabelaDaSelecao(st());
        if (!i) { if (ctx.aoAviso) ctx.aoAviso('Ponha o cursor numa tabela.'); return false; }
        if (!v) { if (ctx.aoJanela) ctx.aoJanela(k === 'classificar' ? 'classificar' : 'converterTexto', k === 'classificar' ? infoClassificar(i) : {}); return true; }
        const r2 = k === 'classificar' ? classificar(st(), i, v) : tabelaParaTexto(st(), i, v);
        if (r2.aviso && ctx.aoAviso) ctx.aoAviso(r2.aviso);
        return r2.tr ? fazer(closeHistory(r2.tr)) : false;
      }
      const r = comandoTabela(st(), 'tabelaDoc.' + k, v, { caneta, estiloId, alturas, alinharPar: (pPr, jc) => F.ALINHAR(ctx.E(), jc)(pPr), largura: ctx.largura(), naturais });
      if (r && r.aviso && ctx.aoAviso) ctx.aoAviso(r.aviso);
      return r && r.tr ? fazer(closeHistory(r.tr)) : false; /* cada comando da tabela é um passo só no Desfazer, mesmo um logo depois do outro */
    }])),
    'inserir.tabela': (v) => { const m = /^(\d+)x(\d+)$/.exec(v || ''); if (m) return inserirTabela(Number(m[1]), Number(m[2])); if (ctx.aoJanela) ctx.aoJanela('inserirTabela', {}); return true; },
    /* v0.6.123: Design da Tabela › Bordas: a caneta (estilo, espessura, cor) e o Pincel de Bordas; Layout › Exibir Linhas de Grade */
    'tabelaDoc.estiloCaneta': (v) => { if (!ESTILOS_CANETA.includes(v)) return false; caneta = { ...caneta, val: v }; mostrarCaneta(); ctx.view.dispatch(ctx.view.state.tr); return true; },
    'tabelaDoc.espessura': (v) => { const n = Number(v); if (!ESPESSURAS.includes(n)) return false; caneta = { ...caneta, sz: n }; mostrarCaneta(); ctx.view.dispatch(ctx.view.state.tr); return true; },
    'tabelaDoc.corCaneta': (v) => { if (!(v === 'auto' || /^[0-9A-Fa-f]{6}$/.test(v || ''))) return false; caneta = { ...caneta, cor: v === 'auto' ? 'auto' : v.toUpperCase() }; mostrarCaneta(); ctx.view.dispatch(ctx.view.state.tr); return true; },
    'tabelaDoc.pincel': () => { ferramenta(pincel ? null : 'pincel'); return true; },
    'tabelaDoc.desenhar': () => { ferramenta(lapis ? null : 'lapis'); return true; }, /* v0.6.125 */
    /* v0.6.126 (0.7.2a): Inserir › Cabeçalho e Rodapé e a aba Cabeçalho e Rodapé (o trabalho fica no editor: ctx.cabRod) */
    'inserir.cabecalho': (v) => (v ? ctx.cabRod.modelo('header', v) : ctx.cabRod.editar('header')),
    'inserir.rodape': (v) => (v ? ctx.cabRod.modelo('footer', v) : ctx.cabRod.editar('footer')),
    'cabecalho.editar': () => ctx.cabRod.editar('header'),
    'rodape.editar': () => ctx.cabRod.editar('footer'),
    'cabecalho.remover': () => ctx.cabRod.remover('header'),
    'rodape.remover': () => ctx.cabRod.remover('footer'),
    'inserir.numeroPagina': (v) => (v ? ctx.cabRod.numero(v) : false),
    'inserir.removerNumeros': () => ctx.cabRod.tirarNumeros(),
    'cabecalho.fechar': () => ctx.cabRod.fechar(),
    'cabecalho.irCabecalho': () => ctx.cabRod.ir('header'),
    'cabecalho.irRodape': () => ctx.cabRod.ir('footer'),
    'cabecalho.vincular': () => ctx.cabRod.vincular(), 'cabecalho.secaoAnterior': () => ctx.cabRod.irSecao(-1), 'cabecalho.secaoProxima': () => ctx.cabRod.irSecao(1), /* v0.6.139 */
    'cabecalho.distCab': (v) => ctx.cabRod.distancia('header', v),
    'cabecalho.distRod': (v) => ctx.cabRod.distancia('footer', v),
    /* v0.6.128 (0.7.2b): Primeira Página Diferente e Formatar Números de Página (sem valor: a janela; valor: { fmt, inicio }) */
    'cabecalho.primeira': () => ctx.cabRod.primeira(),
    'cabecalho.paresImpares': () => ctx.cabRod.pares(), /* v0.6.129 */
    /* v0.6.130 (0.7.2d): Design › Marca D'água: os textos prontos (diagonal, cinza-claro, semitransparente, como no Word), a janela e Remover */
    'design.marca': (v) => { if (!v) return false; const t = MARCAS_PRONTAS[v]; return ctx.cabRod.marca(t ? { tipo: 'texto', texto: t, fonte: 'Calibri', tamanho: 'auto', cor: 'silver', semi: true, diagonal: true } : v); },
    /* v0.6.131 (0.7.3a): Inserir › Imagens e a aba Formato da Imagem (o arquivo vem do seletor do aparelho) */
    'inserir.imagem': () => escolherImagem((f) => ctx.imagemDoc.inserir(f)),
    'imagemDoc.alterar': () => ctx.imagemDoc.selecionada() && escolherImagem((f) => ctx.imagemDoc.alterar(f)),
    'imagemDoc.redefinir': () => (ctx.imagemDoc.redefinir(), ctx.imagemDoc.selecionada()),
    'imagemDoc.textoAlt': (v) => { if (v) { ctx.imagemDoc.textoAlt(v); return true; } if (!ctx.imagemDoc.selecionada()) return false; ctx.imagemDoc.dadosAlt().then((d) => ctx.aoJanela && ctx.aoJanela('textoAlt', d)); return true; },
    'imagemDoc.altura': (v) => ctx.imagemDoc.tamanho('altura', v),
    'imagemDoc.largura': (v) => ctx.imagemDoc.tamanho('largura', v),
    /* v0.6.136 (0.7.3f): Gráfico, Ícones e Design do Gráfico */
    'inserir.grafico': (v) => { if (v) { ctx.graficoDoc.inserir(v); return true; } Promise.all([ctx.graficoDoc.carregar(), ctx.graficoDoc.dados()]).then(([G, d]) => { if (ctx.aoJanela) ctx.aoJanela('grafico', { dados: { ...d, g: { ...d.g } }, G, novo: true }); }); return true; },
    'graficoDoc.editarDados': (v) => { if (v) { ctx.graficoDoc.editar(v); return true; } if (!ctx.graficoDoc.selecionado()) return false; Promise.all([ctx.graficoDoc.carregar(), ctx.graficoDoc.dados()]).then(([G, d]) => d && ctx.aoJanela && ctx.aoJanela('grafico', { dados: d, G, novo: false })); return true; },
    'graficoDoc.tipo': (v) => (v ? ctx.graficoDoc.tipo(v) : false),
    'graficoDoc.titulo': (v) => (v ? ctx.graficoDoc.titulo(v) : false),
    'graficoDoc.legenda': (v) => (v ? ctx.graficoDoc.legenda(v) : false),
    'graficoDoc.rotulos': (v) => (v ? ctx.graficoDoc.rotulos(v) : false),
    'inserir.icone': (v) => { if (v) { let l = []; try { l = JSON.parse(v); } catch { return false; } ctx.iconesDoc(l); return true; } import('./iconesInserir.js').then((I) => ctx.aoJanela && ctx.aoJanela('icones', { I })); return true; },
    /* v0.6.135 (0.7.3e): Selecionar Objetos, Painel de Seleção, Alinhar e Agrupar */
    'editar.selecionarObjetos': () => { ctx.objetos.modo(); if (ctx.aoAviso && ctx.objetos.ativo()) ctx.aoAviso('Clique numa forma ou imagem, ou arraste um laço em volta de várias (Esc sai).'); return true; },
    'objetos.painel': (v) => { if (v) { const [a, pos, x] = String(v).split('|'); if (a === 'selecionar') return ctx.objetos.selecionar(pos); if (a === 'nome') return ctx.objetos.renomear(pos, x); if (a === 'ocultar') return ctx.objetos.ocultar(pos, x === '1'); return false; } if (ctx.aoJanela) ctx.aoJanela('painelSelecao', null); return true; },
    'objetos.alinhar': (v) => (v ? (ctx.objetos.alinhar(v), true) : false),
    'objetos.agrupar': (v) => (ctx.objetos.agrupar(v || 'agrupar'), true),
    /* v0.6.134 (0.7.3d): Formas, Caixa de Texto e Formato da Forma */
    'inserir.formaDoc': (v) => (v ? (ctx.formaDoc.desenhar(v), true) : false),
    'inserir.caixaTexto': (v) => (ctx.formaDoc.caixaTexto(v || 'desenhar'), true),
    'formaDoc.trocar': (v) => (v ? ctx.formaDoc.trocar(v) : false),
    'formaDoc.estilo': (v) => (v ? ctx.formaDoc.estilo(v) : false),
    'formaDoc.preenchimento': (v) => (v ? ctx.formaDoc.preenchimento(v) : false),
    ...Object.fromEntries(['gradiente', 'sombra', 'brilho', 'bisel'].map((t) => ['formaDoc.' + t, (v) => (v ? ctx.formaDoc.efeito(t, v) : false)])), 'imagemDoc.artistico': (v) => (v ? ctx.imagemDoc.artistico(v) : false), /* v0.6.158 (0.7.7e): Gradiente, Efeitos de Forma e Efeitos Artísticos */
    'formaDoc.contorno': (v) => (v ? ctx.formaDoc.contorno(v) : false),
    'formaDoc.espessura': (v) => (v ? ctx.formaDoc.espessura(v) : false),
    'formaDoc.traco': (v) => (v ? ctx.formaDoc.traco(v) : false),
    'formaDoc.setas': (v) => (v ? ctx.formaDoc.setas(v) : false),
    'formaDoc.direcao': (v) => (v ? ctx.formaDoc.direcao(v) : false),
    'formaDoc.alinharTexto': (v) => (v ? ctx.formaDoc.alinharTexto(v) : false),
    'formaDoc.editarTexto': () => ctx.formaDoc.editarTexto(),
    'formaDoc.painel': (v) => { if (v) { ctx.formaDoc.painel(v); return true; } if (!ctx.formaDoc.selecionada()) return false; ctx.formaDoc.dados().then((d) => d && ctx.aoJanela && ctx.aoJanela('formatarForma', d)); return true; },
    /* v0.6.133 (0.7.3c): o resto do Formato da Imagem e o Organizar (as galerias mandam o valor depois da barra) */
    'imagemDoc.correcoes': (v) => (v ? ctx.imagemDoc.correcao(v) : false),
    'imagemDoc.cor': (v) => (v ? ctx.imagemDoc.recolorir(v) : false),
    'imagemDoc.transparencia': (v) => (v != null && v !== '' ? ctx.imagemDoc.transparencia(v) : false),
    'imagemDoc.estilo': (v) => (v ? ctx.imagemDoc.estilo(v) : false),
    'imagemDoc.borda': (v) => (v ? ctx.imagemDoc.borda(v) : false),
    'imagemDoc.posicao': (v) => (v ? ctx.imagemDoc.posicao(v) : false),
    'imagemDoc.quebra': (v) => (v ? ctx.imagemDoc.quebra(v) : false),
    'imagemDoc.avancar': (v) => ctx.imagemDoc.ordem(v || 'avancar'),
    'imagemDoc.recuar': (v) => ctx.imagemDoc.ordem(v || 'recuar'),
    'imagemDoc.girar': (v) => (v ? ctx.imagemDoc.girar(v) : false),
    'imagemDoc.cortar': () => ctx.imagemDoc.cortar(), 'imagemDoc.removerFundo': () => { ctx.imagemDoc.fonteSemFundo().then((f) => { if (f && ctx.aoJanela) ctx.aoJanela('removerFundo', { ...f, aplicar: (b64) => ctx.imagemDoc.semFundo(b64, f.pos) }); else if (!f && ctx.aoAviso) ctx.aoAviso('Escolha uma imagem para remover o plano de fundo.'); }); return true; }, /* v0.6.171 (0.8.1c) */
    'imagemDoc.layout': (v) => { if (v) { ctx.imagemDoc.layout(v); return true; } if (!ctx.imagemDoc.selecionada()) return false; ctx.imagemDoc.dadosLayout().then((d) => d && ctx.aoJanela && ctx.aoJanela('layoutImagem', d)); return true; },
    'imagemDoc.compactar': (v) => { if (v) { ctx.imagemDoc.compactar(v).then((r) => r && ctx.aoAviso && ctx.aoAviso(r.antes ? `Imagens compactadas: ${Math.round(r.antes / 1024)} KB viraram ${Math.round(r.depois / 1024)} KB.` : 'As imagens já estavam do tamanho certo.')); return true; } if (!ctx.imagemDoc.selecionada()) return false; if (ctx.aoJanela) ctx.aoJanela('compactar', null); return true; },
    /* v0.6.132 (0.7.3b): Inserir › Símbolo (galeria e Mais Símbolos), Data e Hora (texto ou campo DATE) e Linha de Assinatura */
    'inserir.simbolo': (v) => { const w = ctx.view; if (!v || !w.editable) return false; w.dispatch(w.state.tr.insertText(v).scrollIntoView()); w.focus(); return true; },
    'inserir.maisSimbolos': () => (ctx.aoJanela ? (ctx.aoJanela('simbolo', null), true) : false),
    'inserir.dataHora': (v) => { if (!v) return ctx.aoJanela ? (ctx.aoJanela('dataHora', null), true) : false; let d; try { d = JSON.parse(v); } catch { return false; } return inserirDataNo(ctx, d); },
    'inserir.assinatura': (v) => { if (!v) return ctx.aoJanela ? (ctx.aoJanela('assinatura', null), true) : false; ctx.imagemDoc.assinatura(v); return true; }, 'inserir.assinar': (v) => { const d = ctx.imagemDoc.dadosAssinatura(); if (!d) { if (ctx.aoAviso) ctx.aoAviso('Clique na Linha de Assinatura antes (Inserir › Linha de Assinatura põe uma).'); return true; } if (!v) return ctx.aoJanela ? (ctx.aoJanela('assinar', d), true) : false; ctx.imagemDoc.refazerAssinatura(JSON.parse(v)); return true; }, 'inserir.configurarAssinatura': (v) => { const d = ctx.imagemDoc.dadosAssinatura(); if (!d) { if (ctx.aoAviso) ctx.aoAviso('Clique na Linha de Assinatura antes.'); return true; } if (!v) return ctx.aoJanela ? (ctx.aoJanela('assinatura', { ...d, editar: true }), true) : false; ctx.imagemDoc.refazerAssinatura({ config: JSON.parse(v) }); return true; }, /* v0.6.215 (0.8.15c): Assinar e Configuração da Assinatura, como no Word */
    'design.marcaPersonalizada': () => { if (ctx.aoJanela) ctx.aoJanela('marcaDagua', ctx.cabRod.dadosMarca()); return true; },
    'design.removerMarca': () => ctx.cabRod.removerMarca(),
    'inserir.formatarNumeros': (v) => { if (v) return ctx.cabRod.numeracao(v); if (ctx.aoJanela) ctx.aoJanela('numeroPagina', ctx.cabRod.dadosNumeracao()); return true; },
    'tabelaDoc.borracha': () => { ferramenta(borracha ? null : 'borracha'); return true; },
    'tabelaDoc.linhasGrade': () => { grade = !grade; ctx.view.dom.classList.toggle('dc-grade', grade); ctx.view.dispatch(ctx.view.state.tr); return true; },
    /* v0.6.124: Inserir › Tabela › Tabelas Rápidas (sem valor: a janela; valor: o modelo) */
    'inserir.tabelaRapida': (v) => {
      if (!v) { if (ctx.aoJanela) ctx.aoJanela('tabelasRapidas', {}); return true; }
      const m = modelosRapidos().find((x) => x.k === v);
      if (!m) return false;
      return inserirTabela(0, 0, xmlDoModelo(m, larguraAqui(), estiloId(m.estilo)));
    },
    /* v0.6.120: Inserir › Tabela › Converter Texto em Tabela (sem valor: a janela; valor "separador|colunas") */
    'inserir.textoEmTabela': (v) => {
      const sel = paragrafosEscolhidos(st());
      if (sel.aviso) { if (ctx.aoAviso) ctx.aoAviso(sel.aviso); return false; }
      if (!v) { if (ctx.aoJanela) ctx.aoJanela('textoEmTabela', { pars: sel.pars }); return true; }
      const [sep, nc] = String(v).split('|'), n = Math.max(1, Math.min(63, Number(nc) || colunasSugeridas(sel.pars, sep)));
      const g = garantirTabelaComGrade(ctx.parte('word/styles.xml'));
      if (g.xml !== ctx.parte('word/styles.xml')) ctx.mudarParte('word/styles.xml', g.xml);
      const modelo = paraPm({ blocos: [{ tipo: 'ilha', nome: 'w:tbl', bruto: novaTabelaXml(n, 1, ctx.largura(), g.id || ''), texto: '' }] }, esquema).firstChild;
      const r = textoParaTabela(st(), sel, sep, n, modelo);
      return r.tr ? fazer(closeHistory(r.tr)) : false;
    },
    'inserir.paginaBranco': () => fazer(F.quebraDePagina(st(), { branca: true })),
    'pagina.margens': (v) => v && F.MARGENS_DOC[v] && pagina({ margens: v }),
    'pagina.orientacao': (v) => (v === 'retrato' || v === 'paisagem') && pagina({ orientacao: v }),
    'pagina.tamanho': (v) => v && F.PAPEIS_DOC[v] && pagina({ papel: v }),
  };

  /** tabela nova no lugar do cursor, como no Word: no começo do parágrafo, antes dele; no fim, depois; no meio, o parágrafo se divide.
      Sempre fica um parágrafo depois da tabela, e o cursor vai para a 1ª célula. Um passo só no Desfazer. */
  function larguraAqui() { /* v0.6.238 (V236-S1): dentro de uma célula, a largura do texto dela (pt); fora, a da folha */
    if (!celulaDoCursor(st())) return ctx.largura(); const n = ctx.view.domAtPos(st().selection.from).node, td = (n.nodeType === 1 ? n : n.parentElement).closest('td, th'); if (!td) return ctx.largura();
    const cs = getComputedStyle(td); return Math.max(20, Math.min(ctx.largura(), (td.offsetWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * 0.75)); }
  function inserirTabela(colunas, linhas, xmlPronto = null) { /* v0.6.124: xmlPronto = a tabela da Tabela Rápida */
    const g = garantirTabelaComGrade(ctx.parte('word/styles.xml'));
    if (g.xml !== ctx.parte('word/styles.xml')) ctx.mudarParte('word/styles.xml', g.xml);
    const xml = xmlPronto || novaTabelaXml(colunas, linhas, larguraAqui(), g.id || '');
    const tabela = paraPm({ blocos: [{ tipo: 'ilha', nome: 'w:tbl', bruto: xml, texto: '' }] }, esquema, xmlPronto ? ctx.E() : null).firstChild; /* v0.6.124: com os estilos, o negrito e outros formatos dos trechos da Tabela Rápida aparecem na tela */
    const s = st(), { $from } = s.selection;
    const tr = s.tr;
    if (!s.selection.empty) tr.deleteSelection();
    const $p = tr.doc.resolve(tr.mapping.map($from.pos));
    if ($p.parent.type.name !== 'paragrafo') return false;
    let onde;
    /* duas tabelas encostadas viram uma só no Word: logo depois de outra tabela, a nova vai depois deste parágrafo */
    if ($p.parentOffset === 0) onde = $p.index($p.depth - 1) > 0 && $p.node($p.depth - 1).child($p.index($p.depth - 1) - 1).type.name === 'tabela' ? $p.after() : $p.before();
    else if ($p.parentOffset === $p.parent.content.size) onde = $p.after();
    else { tr.split($p.pos, 1, [{ type: esquema.nodes.paragrafo, attrs: { ...$p.parent.attrs, abre: '<w:p>', bruto: '', assin: '' } }]); onde = tr.mapping.map($p.pos, -1) + 1; }
    tr.insert(onde, tabela);
    const depois = onde + tabela.nodeSize, prox = tr.doc.resolve(depois).nodeAfter;
    if (!prox || prox.type.name !== 'paragrafo') tr.insert(depois, esquema.nodes.paragrafo.create({ abre: '<w:p>', pPr: $p.parent.attrs.pPr.replace(/<w:numPr>[\s\S]*?<\/w:numPr>/, ''), bruto: '', assin: '' }));
    tr.setSelection(TextSelection.create(tr.doc, onde + 4));
    return fazer(closeHistory(tr.scrollIntoView()));
  }
  const porTabela = (c, l) => ctx.view.editable && inserirTabela(c, l);
  /** v0.6.118: a altura (pt) das linhas a..b da tabela em pos, medida na tela (para Distribuir Linhas) */
  function alturas(pos, a, b) {
    const dom = ctx.view.nodeDOM(pos), n = st().doc.nodeAt(pos);
    if (!dom || !n) return null;
    const pt = n.attrs.cabeca && [...semGradeVelha(n.attrs.cabeca).matchAll(/<w:gridCol\b[^>]*w:w="(\d+)"/g)].reduce((s, m) => s + Number(m[1]) / 20, 0);
    const escala = pt ? dom.getBoundingClientRect().width / pt : 1.333;
    const out = [];
    n.forEach((l, off, r) => { if (r >= a && r <= b) { const d = ctx.view.nodeDOM(pos + 1 + off); if (d) out.push(d.getBoundingClientRect().height / escala); } });
    return out;
  }
  /** v0.6.119: AutoAjuste do Conteúdo: a largura (pt) que cada coluna pede para o texto não quebrar, medida numa cópia da tabela
      solta (table-layout automático) dentro da largura do texto */
  function naturais(pos, g) {
    const dom = ctx.view.nodeDOM(pos);
    if (!dom || !dom.ownerDocument) return null;
    const total = g.W.reduce((a, b) => a + b, 0) / 20, escala = dom.getBoundingClientRect().width / (total || 1);
    const caixa = dom.ownerDocument.createElement('div'), raiz = ctx.view.dom, cs = getComputedStyle(raiz);
    /* fora do editor (o ProseMirror não vê), mas com a letra do texto: sem isso a medida sai com a letra da página e as colunas ficam estreitas */
    caixa.style.cssText = `position:absolute;left:-99999px;top:0;visibility:hidden;width:${ctx.largura() * escala}px;font:${cs.font};letter-spacing:${cs.letterSpacing};word-spacing:${cs.wordSpacing}`;
    const c = dom.cloneNode(true);
    c.querySelectorAll('colgroup, tr.dc-vao, tr.dc-cab-rep').forEach((x) => x.remove());
    c.style.tableLayout = 'auto'; c.style.width = 'auto'; c.style.maxWidth = '100%';
    c.querySelectorAll('td').forEach((td) => { td.style.width = 'auto'; });
    caixa.appendChild(c); (raiz.parentNode || dom.ownerDocument.body).appendChild(caixa);
    const larg = g.W.map(() => 0);
    [...c.rows].forEach((tr, r) => {
      let col = 0;
      [...tr.children].forEach((td) => { if (td.style.display === 'none') { col += Number(td.getAttribute('colspan') || 1); return; } const cs = td.colSpan || 1; if (cs === 1 && col < larg.length) larg[col] = Math.max(larg[col], td.getBoundingClientRect().width / escala); col += cs; });
    });
    caixa.remove();
    return larg.map((w, k) => (w ? Math.ceil(w) + 1 : g.W[k] / 20)); /* 1 pt de folga, para o arredondamento não quebrar a linha */
  }
  /** v0.6.117: o estilo de tabela pronto entra no styles.xml se faltar; devolve o id dele */
  function estiloId(k) {
    const est = ESTILOS_TABELA.find((e) => e.k === k);
    if (!est) return null;
    const g = garantirEstiloTabela(ctx.parte('word/styles.xml'), est);
    if (g.xml !== ctx.parte('word/styles.xml')) ctx.mudarParte('word/styles.xml', g.xml);
    return g.id;
  }
  const porDividir = (c, l) => ctx.view.editable && ACOES['tabelaDoc.dividir'](`${c}x${l}`); /* v0.6.115 */
  const porMargens = (m) => ctx.view.editable && ACOES['tabelaDoc.margens']([m.top, m.bottom, m.left, m.right].join(';')); /* v0.6.119: cm */

  const numero = (v) => { const n = Number(String(v ?? '').replace(',', '.').replace(/[^\d.-]/g, '')); return Number.isFinite(n) && String(v ?? '').trim() !== '' ? n : null; };
  const marcadorAtual = () => { const el = ctx.view.domAtPos(st().selection.from).node; const p = el && (el.closest ? el : el.parentElement).closest('.dc-p'); return p ? p.getAttribute('data-marcador') || '' : ''; };
  async function colarTexto() {
    ctx.view.focus();
    try { ctx.view.pasteText(await navigator.clipboard.readText()); } catch { if (ctx.aoAviso) ctx.aoAviso('O navegador não deixou o botão ler o que foi copiado. Use Ctrl+Shift+V para colar só o texto.'); }
  }
  async function colar() {
    ctx.view.focus();
    try {
      if (navigator.clipboard && navigator.clipboard.read) {
        for (const item of await navigator.clipboard.read()) {
          if (item.types.includes('text/html')) { ctx.view.pasteHTML(await (await item.getType('text/html')).text()); return; }
          if (item.types.includes('text/plain')) { ctx.view.pasteText(await (await item.getType('text/plain')).text()); return; }
        }
      } else ctx.view.pasteText(await navigator.clipboard.readText());
    } catch { if (ctx.aoAviso) ctx.aoAviso('O navegador não deixou o botão ler o que foi copiado. Use Ctrl+V para colar.'); }
  }

  const SO_LER = new Set(['editar.localizar', 'editar.selecionarTudo', 'exibir.marcas', 'editar.copiar']);
  /** v0.6.108: o que as janelas devolvem */
  const porParagrafo = (m) => { if (!ctx.view.editable) return false; ultimo = { nome: 'formatar.paragrafo', fazer: () => pars(F.PARAGRAFO(ctx.E(), m)) }; return pars(F.PARAGRAFO(ctx.E(), m)); };
  const porPagina = (valores) => ctx.view.editable && pagina({ valores }, valores && valores.aplicar);
  /* v0.6.112: a lista do cursor, se for do tipo da janela (senão a janela abre com o padrão do Word) */
  const niveisAtuais = (tipo) => { const { numId, lista: t } = estado(); return numId && (t === tipo || (tipo === 'numerada' && t === 'niveis')) ? niveisDaLista(ctx.parte('word/numbering.xml'), numId) : null; };
  /** aplica a lista definida na janela nos parágrafos escolhidos (um passo no Desfazer) */
  const porListaPropria = (tipo, niveis) => { if (!ctx.view.editable) return false; return lista(tipo, { niveis }); };
  const definirValor = ({ modo, valor }) => (modo === 'continuar' ? continuarAnterior() : reiniciar(Math.max(0, Math.round(valor) || 1)));
  /** Ctrl+clique fora de link escolhe a frase (como no Word) */
  function frase(pos, ev) {
    if (!(ev.ctrlKey || ev.metaKey) || ev.shiftKey) return false;
    const $p = st().doc.resolve(pos), par = $p.parent;
    if (par.type.name !== 'paragrafo') return false;
    const ini0 = $p.start(), texto = par.textBetween(0, par.content.size, '\uFFFC', '\uFFFC'), k = pos - ini0;
    let a = k, b = k;
    while (a > 0 && !/[.!?]\s/.test(texto.slice(a - 2, a))) a--;
    while (b < texto.length && !/[.!?]/.test(texto[b])) b++;
    if (b < texto.length) b++;
    while (b < texto.length && /\s/.test(texto[b])) b++;
    fazer(st().tr.setSelection(TextSelection.create(st().doc, ini0 + a, ini0 + b)));
    return true;
  }
  /** o comando da faixa ("id" ou "id|valor"); devolve true se o Documento tratou */
  function comando(idCheio) {
    const k = idCheio.indexOf('|'), id = k < 0 ? idCheio : idCheio.slice(0, k), v = k < 0 ? undefined : idCheio.slice(k + 1);
    const a = ACOES[id]; if (ctx.notaFoco && ctx.notaFoco(id)) return true; /* v0.6.285: negrito, itálico e sublinhado dentro da nota */
    if (!a) return false;
    if (!ctx.view.editable && !SO_LER.has(id) && !PROTEGIDO_PODE.has(id) && !VER_PODE.has(id) && !(CAMPOS_PODE.has(id) && ctx.campos && ctx.campos()) && !(COMENTAR_PODE.has(id) && ctx.podeComentar && ctx.podeComentar())) return true; /* v0.6.141: o que vale com o documento protegido; v0.6.144: e os comentários */
    const r = a(v);
    if (r !== false && REPETE(id)) ultimo = { nome: id, fazer: () => a(v) };
    return true;
  }

  const cm = (pt) => Math.round(((pt || 0) / F.CM) * 100) / 100;
  /** o que a faixa mostra: botão aceso (true/false) ou o valor de uma caixa */
  /** v0.6.123: os botões da caneta mostram a caneta escolhida (a linha do estilo, a grossura e a cor), como no Word */
  function mostrarCaneta() {
    const h = typeof document !== 'undefined' && document.documentElement;
    if (!h) return;
    h.style.setProperty('--dc-caneta-cor', caneta.cor === 'auto' ? 'currentColor' : '#' + caneta.cor);
    h.style.setProperty('--dc-caneta-w', Math.min(4.2, 2.2 + caneta.sz / 12) + 'px');
    h.setAttribute('data-caneta-estilo', caneta.val);
  }
  /** v0.6.125: liga uma ferramenta da tabela (pincel, lapis, borracha) e desliga as outras; null desliga todas */
  function ferramenta(qual) {
    pincel = qual === 'pincel'; lapis = qual === 'lapis'; borracha = qual === 'borracha';
    const c = ctx.view.dom.classList; c.toggle('dc-pincel', pincel); c.toggle('dc-lapis', lapis); c.toggle('dc-borracha', borracha);
    ctx.view.dispatch(ctx.view.state.tr);
    /* v0.6.149: o Esc solta a ferramenta mesmo com o foco ainda no botão da faixa (logo depois de ligar) */
    const doc = ctx.view.dom.ownerDocument;
    if (escFerramenta) { doc.removeEventListener('keydown', escFerramenta, true); escFerramenta = null; }
    if (pincel || lapis || borracha) { escFerramenta = (e) => { if (e.key === 'Escape' && !e.defaultPrevented && !doc.querySelector('.janela, [role=dialog], .rb-lista')) { e.preventDefault(); e.stopPropagation(); ferramenta(null); } }; doc.addEventListener('keydown', escFerramenta, true); }
  }
  let escFerramenta = null;
  /** v0.6.125: a posição da 1ª letra de uma célula da tela */
  function dentroDe(td) { let pos; try { pos = ctx.view.posAtDOM(td, 0); } catch { return null; } const s = st(); return TextSelection.near(s.doc.resolve(Math.min(pos, s.doc.content.size))); }
  /** v0.6.125: aplica o comando da tabela com uma seleção montada (sem passar pela tela); um passo no Desfazer; devolve true se mudou */
  function comSelecao(sel, id, v) {
    const s0 = st(), s1 = s0.apply(s0.tr.setSelection(sel));
    const res = comandoTabela(s1, id, v, {});
    if (res && res.aviso && ctx.aoAviso) ctx.aoAviso(res.aviso);
    if (!res || !res.tr) return false;
    const tr = s0.tr.setSelection(sel); res.tr.steps.forEach((x) => tr.step(x));
    if (res.tr.selection) tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(res.tr.selection.from, tr.doc.content.size))));
    fazer(closeHistory(tr));
    return true;
  }
  /** v0.6.207: onde começa o nó da célula da tela (td) no documento */
  function posCelula(td) { try { const $p = st().doc.resolve(ctx.view.posAtDOM(td, 0)); for (let d = $p.depth; d > 0; d--) if ($p.node(d).type.name === 'celula') return $p.before(d); } catch { /* fora do documento */ } return -1; }
  /** v0.6.207: a tabela de uma célula do tamanho do retângulo desenhado, onde ele começou (largura, recuo e altura em twips; 1 px = 15 twips no 100%) */
  function tabelaDesenhada(r, td = null) {
    if (td) { /* v0.6.236: dentro da célula: a largura e o recuo contam do texto dela */
      const c = td.getBoundingClientRect(), k = c.width / (td.offsetWidth || c.width) || 1, cs = getComputedStyle(td), esq = c.left + parseFloat(cs.paddingLeft) * k, larg = ((c.width / k) - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) * 15;
      const w = Math.min(larg, (r.width / k) * 15), ind = Math.min(Math.max(0, ((r.left - esq) / k) * 15), larg - w), pc = posCelula(td); if (pc < 0) return;
      const cel = st().doc.nodeAt(pc), q = ctx.view.posAtCoords({ left: Math.max(esq + 2, r.left), top: r.top + 2 }); let alvo = null; /* o parágrafo da célula onde o retângulo começou; embaixo do texto, o último */
      cel.forEach((n, off) => { if (n.type.name === 'paragrafo' && (alvo == null || (q && q.pos > pc + 1 + off))) alvo = [pc + 1 + off, n]; }); if (!alvo) return;
      const emb = alvo[1].content.size && r.top > (ctx.view.nodeDOM(alvo[0]) || td).getBoundingClientRect().bottom - 3; /* embaixo do texto: depois do parágrafo */
      fazer(st().tr.setSelection(TextSelection.create(st().doc, emb ? alvo[0] + 1 + alvo[1].content.size : alvo[0] + 1)));
      const e = garantirTabelaComGrade(ctx.parte('word/styles.xml')); inserirTabela(1, 1, tabelaDesenhadaXml(w, (r.height / k) * 15, ind, e.id || '')); return;
    }
    const dom = ctx.view.dom, b = dom.getBoundingClientRect(), k = b.width / (dom.offsetWidth || b.width) || 1, esq = b.left + (parseFloat(getComputedStyle(dom).paddingLeft) || 0) * k;
    const larg = ctx.largura() * 20, w = Math.min(larg, (r.width / k) * 15), ind = Math.min(Math.max(0, ((r.left - esq) / k) * 15), larg - w);
    const p = ctx.view.posAtCoords({ left: Math.max(esq + 2, r.left), top: r.top + 2 }) || ctx.view.posAtCoords({ left: esq + 2, top: r.top + 2 });
    if (!p) return;
    const $p = st().doc.resolve(p.pos), ini = $p.parent.type.name === 'paragrafo' && $p.parentOffset < $p.parent.content.size ? $p.start() : p.pos; /* a tabela entra antes do parágrafo do ponto (ou depois do último) */
    fazer(st().tr.setSelection(TextSelection.near(st().doc.resolve(ini))));
    const g = garantirTabelaComGrade(ctx.parte('word/styles.xml'));
    inserirTabela(1, 1, tabelaDesenhadaXml(w, (r.height / k) * 15, ind, g.id || ''));
  }
  /** v0.6.125: Desenhar Tabela (arrastar dentro da célula divide) e Borracha (clicar numa borda junta as duas células), como no Word */
  function desenhar(ev) {
    if (!(lapis || borracha) || !ctx.view.editable) return false;
    const td = ev.target && ev.target.closest && ev.target.closest('table.dc-tab-ed td');
    if (!td && lapis && ev.target && ev.target.closest && ev.target.closest('.dc-texto') && !ev.target.closest('table')) { ev.preventDefault(); desenharRetangulo(ev, tabelaDesenhada); return true; } /* v0.6.207: fora da tabela o Lápis desenha uma tabela nova */
    if (!td) { if (ctx.aoAviso) ctx.aoAviso(lapis ? 'O Lápis divide células: arraste dentro de uma célula (deitado: divide em linhas; em pé: em colunas), ou fora de uma tabela para desenhar uma nova. Esc solta.' : 'A Borracha junta células: clique na borda entre duas células. Esc solta.'); return false; }
    ev.preventDefault();
    const r = td.getBoundingClientRect();
    if (borracha) {
      const lado = ladoMaisPerto(r, ev.clientX, ev.clientY), p = alemDaBorda(r, lado, ev.clientX, ev.clientY);
      const outro = document.elementFromPoint(p.x, p.y), td2 = outro && outro.closest && outro.closest('table.dc-tab-ed td');
      if (!td2 || td2 === td || td2.closest('table') !== td.closest('table')) { if (ctx.aoAviso) ctx.aoAviso('Na borda de fora da tabela não há outra célula para juntar.'); return true; }
      const a = dentroDe(td), b = dentroDe(td2);
      if (a && b) comSelecao(TextSelection.create(st().doc, a.from, b.from), 'tabelaDoc.mesclar');
      return true;
    }
    const de = { x: ev.clientX, y: ev.clientY };
    const naCelula = (e) => { const ate = { x: e.clientX, y: e.clientY }, dx = Math.abs(ate.x - de.x), dy = Math.abs(ate.y - de.y), t = Math.min(dx, dy) >= Math.max(14, Math.max(dx, dy) * 0.1) ? null : tracoReto(de, ate); /* com altura e largura é um retângulo; fino é um traço */ return t && celulasCruzadas(t, td.closest('table'), (x, y) => document.elementFromPoint(x, y)).length ? null : retanguloNaCelula(r, de, ate); };
    const mover = (e) => { const q = naCelula(e); mostrarRetangulo(q); mostrarTraco(de, q ? null : { x: e.clientX, y: e.clientY }); };
    const soltar = (e) => {
      removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar);
      mostrarTraco(de, null); mostrarRetangulo(null);
      if (e.type === 'pointercancel') return;
      const nova = naCelula(e); if (nova) { tabelaDesenhada(nova, td); return; } /* v0.6.236: tabela dentro da célula */
      const t = tracoReto(de, { x: e.clientX, y: e.clientY }), tds = t ? celulasCruzadas(t, td.closest('table'), (x, y) => document.elementFromPoint(x, y)) : [], a = tds.length && dentroDe(tds[0]); /* v0.6.207: divide as células cruzadas no ponto do traço */
      const r0 = tds.length && tds[0].getBoundingClientRect();
      if (a) comSelecao(a, 'tabelaDoc.dividirEm', { eixo: t.eixo, alvos: tds.map(posCelula), ref: posCelula(tds[0]), f: t.eixo === 'x' ? (t.x - r0.left) / r0.width : (t.y - r0.top) / r0.height });
    };
    addEventListener('pointermove', mover); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
    return true;
  }
  /** v0.6.123: com o Pincel de Bordas ligado, clicar perto de uma borda da célula pinta aquele lado com a caneta (como no Word) */
  function pincelar(ev) {
    if (!pincel || !ctx.view.editable) return false;
    const td = ev.target && ev.target.closest && ev.target.closest('table.dc-tab-ed td');
    if (!td) return false;
    const r = td.getBoundingClientRect(), d = { superior: (ev.clientY - r.top) / r.height, inferior: (r.bottom - ev.clientY) / r.height, esquerda: (ev.clientX - r.left) / r.width, direita: (r.right - ev.clientX) / r.width }; /* proporcional: numa célula baixa e larga (no celular), o toque perto do canto ainda acha o lado */
    const lado = Object.keys(d).sort((a, b) => d[a] - d[b])[0];
    let pos; try { pos = ctx.view.posAtDOM(td, 0); } catch { return false; }
    const s0 = st(), sel = TextSelection.near(s0.doc.resolve(Math.min(pos, s0.doc.content.size)));
    const s1 = s0.apply(s0.tr.setSelection(sel));
    const res = comandoTabela(s1, 'tabelaDoc.bordas', lado, { caneta });
    ev.preventDefault();
    if (!res || !res.tr) return true;
    const tr = s0.tr.setSelection(sel); res.tr.steps.forEach((x) => tr.step(x));
    tr.setSelection(TextSelection.near(tr.doc.resolve(Math.min(sel.from, tr.doc.content.size)))); /* a tabela trocada tem as mesmas posições: o cursor fica na célula */
    fazer(closeHistory(tr));
    return true;
  }
  function ligado(id) {
    if (/^(topicos\.|valor\.(nivelTopico|mostrarNivel)$)/.test(id)) return ctx.topicosLigado ? ctx.topicosLigado(id) : (id === 'valor.mostrarNivel' ? 'todos' : false); /* v0.6.160 */
    if (id === 'valor.ctxDoc') return ctx; /* v0.6.160: a janela da Localização Avançada lê os estilos e as partes */
    if (id === 'equacao.unicode' || id === 'equacao.latex') return formatoEq() === id.slice(8); if (id === 'equacao.textoNormal') return estadoEq.normal; if (id === 'equacao.numero') return estadoEq.numerada; /* v0.6.166 */
    if (id.startsWith('desenhar.') || id === 'revisao.ocultarTinta') return ligadoTinta(id); /* v0.6.168 (0.8.0d) */ if (id === 'equacao.exibicao' || id === 'valor.jcEq') { const n = st().selection.node, eq = n && ehEquacaoXml(n.attrs.bruto) ? lerEquacao(n.attrs.bruto) : null; return id === 'valor.jcEq' ? (eq && eq.para ? justificacao(eq) : '') : !!(eq && eq.para); } /* v0.6.165 */
    const e = estado(); if (id.startsWith('paragrafo.borda|')) { const b = (e.par && e.par.bordas) || {}, t = (k) => !!(b[k] && b[k].val !== 'none' && b[k].val !== 'nil'), q = id.slice(16), ext = t('top') && t('bottom') && t('left') && t('right'); return q === 'nenhuma' ? !['top', 'bottom', 'left', 'right', 'between'].some(t) : q === 'externas' ? ext : q === 'todas' ? ext && t('between') : t({ inferior: 'bottom', superior: 'top', esquerda: 'left', direita: 'right', internas: 'between' }[q]); } /* v0.6.285 (Grok 265.4) */
    const pg = F.paginaAtual(sectDoCursor()); /* v0.6.139: a página da seção do cursor */
    switch (id) {
      case 'tabelaDoc.cabecalho': case 'tabelaDoc.total': case 'tabelaDoc.tirasLinhas': case 'tabelaDoc.primeiraCol': case 'tabelaDoc.ultimaCol': case 'tabelaDoc.tirasColunas': {
        const i = tabelaDaSelecao(st()); return i ? opcaoLigada(lerLook(i.t.attrs.cabeca), id) : false; } /* v0.6.117 */
      case 'tabelaDoc.repetirCabecalho': { const i = tabelaDaSelecao(st()); return i ? temCabecalho(i.t.child(0).attrs.cabeca) : false; } /* v0.6.118 */
      case 'valor.alturaLinhaDoc': { const i = tabelaDaSelecao(st()); if (!i) return ''; const h = alturaDe(i.t.child(i.q.r0).attrs.cabeca); if (h) return cm(h / 20); const m = alturas(i.pos, i.q.r0, i.q.r0); return m && m[0] ? cm(m[0]) : ''; } /* automática: a altura que a linha tem na tela, como o Word */
      case 'valor.larguraColDoc': { const i = tabelaDaSelecao(st()); return i && i.g.W[i.q.c0] ? cm(i.g.W[i.q.c0] / 20) : ''; }
      case 'tabelaDoc.pincel': return pincel; /* v0.6.123 */
      case 'tabelaDoc.desenhar': return lapis; /* v0.6.125 */
      case 'valor.alturaImgDoc': return ctx.imagemDoc ? ctx.imagemDoc.valor('altura') : ''; /* v0.6.131 */
      case 'valor.larguraImgDoc': return ctx.imagemDoc ? ctx.imagemDoc.valor('largura') : '';
      case 'valor.figuraDoc': return ctx.imagemDoc ? ctx.imagemDoc.figura() : null; /* v0.6.133: as galerias marcam o que a imagem tem */
      case 'valor.srcImgDoc': return ctx.imagemDoc ? ctx.imagemDoc.src() : '';
      case 'valor.bordaPesoImg': { const f = ctx.imagemDoc && ctx.imagemDoc.figura(); return f && f.borda ? String(Math.round(f.borda.w * 100) / 100) : ''; }
      case 'valor.bordaTracoImg': { const f = ctx.imagemDoc && ctx.imagemDoc.figura(); return f && f.borda ? ({ sysDash: 'dash', lgDash: 'dash', dot: 'sysDot' }[f.borda.traco] || f.borda.traco) : ''; }
      case 'editar.selecionarObjetos': return !!ctx.objetos && ctx.objetos.ativo(); /* v0.6.135 */
      case 'valor.refAlinhar': { const r = ctx.objetos ? ctx.objetos.referencia() : 'auto'; return r === 'auto' ? (ctx.objetos && ctx.objetos.quantos() > 1 ? 'objetos' : 'margem') : r; }
      case 'valor.formaDoc': { const f = ctx.formaDoc && ctx.formaDoc.figura(); return f || null; } /* v0.6.134 */
      case 'valor.contornoFormaPeso': { const f = ctx.formaDoc && ctx.formaDoc.figura(); return f && f.linha ? String(Math.round(f.linha.w * 100) / 100) : ''; }
      case 'valor.contornoFormaTraco': { const f = ctx.formaDoc && ctx.formaDoc.figura(); return f && f.linha ? ({ sysDash: 'dash', lgDash: 'dash', dot: 'sysDot' }[f.linha.traco] || f.linha.traco) : ''; }
      case 'valor.setasForma': { const f = ctx.formaDoc && ctx.formaDoc.figura(); const l = f && f.linha; return l ? (l.inicio !== 'none' && l.fim !== 'none' ? 'ambas' : l.inicio !== 'none' ? 'inicio' : l.fim !== 'none' ? 'fim' : 'nenhuma') : ''; }
      case 'valor.direcaoForma': { const f = ctx.formaDoc && ctx.formaDoc.figura(); return f ? f.vert : ''; }
      case 'valor.alinharForma': { const f = ctx.formaDoc && ctx.formaDoc.figura(); return f ? f.ancoraTexto : ''; }
      case 'valor.quebraImgDoc': { const f = ctx.imagemDoc && ctx.imagemDoc.figura(); return f ? f.quebra : ''; }
      case 'imagemDoc.cortar': return !!ctx.imagemDoc && ctx.imagemDoc.cortando();
      case 'valor.distCabDoc': return ctx.cabRod ? ctx.cabRod.distanciaAtual('header') : ''; /* v0.6.126 */
      case 'valor.distRodDoc': return ctx.cabRod ? ctx.cabRod.distanciaAtual('footer') : '';
      case 'cabecalho.primeira': return !!ctx.cabRod && ctx.cabRod.temPrimeira(); /* v0.6.128 */
      case 'cabecalho.vincular': return !!ctx.cabRod && ctx.cabRod.vinculado(); /* v0.6.139 */
      case 'cabecalho.paresImpares': return !!ctx.cabRod && ctx.cabRod.temPares(); /* v0.6.129 */
      case 'tabelaDoc.borracha': return borracha;
      case 'tabelaDoc.linhasGrade': return grade;
      case 'valor.estiloCaneta': return caneta.val;
      case 'valor.espessura': return String(caneta.sz);
      case 'valor.corCaneta': return caneta.cor === 'auto' ? '' : '#' + caneta.cor;
      case 'valor.alinhCelDoc': { const i = tabelaDaSelecao(st()); if (!i) return ''; const va = (/<w:vAlign w:val="(\w+)"/.exec(i.q.celAtual.tcPr || '') || [])[1]; const al = estado().alin; return ({ center: 'c', bottom: 'b' }[va] || 't') + ({ centro: 'c', direita: 'r' }[al] || 'l'); } /* v0.6.119: a posição da célula do cursor na grade */
      case 'valor.estiloTabDoc': { const i = tabelaDaSelecao(st()); const s = i && estiloDaTabela(i.t.attrs.cabeca); const e2 = s && ESTILOS_TABELA.find((x) => x.id === s); return e2 ? e2.k : s || ''; }
      case 'formatar.contorno': case 'formatar.sombra': case 'formatar.relevo': case 'formatar.baixoRelevo': case 'formatar.bordaCaractere': case 'formatar.sombreamentoCaractere': return !!e[id.slice(9)]; /* v0.6.154 */
      case 'editar.pincel': return !!(pf && pf.ativo());
      case 'formatar.negrito': return !!e.negrito;
      case 'formatar.italico': return !!e.italico;
      case 'formatar.sublinhado': return !!e.sublinhado;
      case 'formatar.tachado': return !!e.tachado;
      case 'formatar.subscrito': return !!e.sub;
      case 'formatar.sobrescrito': return !!e.sup;
      case 'formatar.esquerda': return e.alin === 'esquerda';
      case 'formatar.centro': return e.alin === 'centro';
      case 'formatar.direita': return e.alin === 'direita';
      case 'formatar.justificar': return e.alin === 'justificar';
      case 'formatar.lista': return e.lista === 'marcadores';
      case 'formatar.numerada': return e.lista === 'numerada';
      case 'formatar.listaNiveis': return e.lista === 'niveis';
      case 'valor.fonteDoc': return e.fonte || '';
      case 'valor.tamanhoDoc': return e.pt || 11;
      case 'valor.estiloDoc': return e.estilo || ''; case 'valor.foraDaGaleria': { const x = ctx.parte('word/styles.xml') || ''; return /<w:qFormat\/>/.test(x) ? [...x.matchAll(/<w:style\b[^>]*>([\s\S]*?)<\/w:style>/g)].filter((m) => !/<w:qFormat\/>/.test(m[1])).map((m) => ((/<w:name w:val="([^"]*)"/.exec(m[1]) || [])[1] || '').toLowerCase()) : []; } /* v0.6.212: Remover da Galeria de Estilos (o estilo fica sem w:qFormat, como no Word) */
      case 'valor.espacamento': return e.espacamento;
      case 'valor.margensDoc': return pg.margens;
      case 'dev.design': return !!(ctx.view && ctx.view.dom.classList.contains('dc-design'));
      case 'revisao.mostrarComentarios': return !!(ctx.revisao && ctx.revisao.mostrar()); /* v0.6.144 */ case 'valor.comentariosVista': return ctx.revisao ? ctx.revisao.vista() : 'contextual'; /* v0.6.213 */
      case 'revisao.controlar': return !!(ctx.alteracoes && ctx.alteracoes.controlando()); /* v0.6.145 */
      case 'valor.exibirRev': return ctx.alteracoes ? ctx.alteracoes.modo() : 'simples';
      case 'revisao.mostrarInsercoes': return !!(ctx.alteracoes && ctx.alteracoes.tipos().insercoes);
      case 'revisao.mostrarFormatacao': return !!(ctx.alteracoes && ctx.alteracoes.tipos().formatacao);
      case 'valor.colunasDoc': return qualColuna(st(), Math.round(ctx.largura() * 20));
      case 'valor.orientacaoDoc': return pg.orientacao;
      case 'valor.papelDoc': return pg.papel;
      case 'valor.corFonte': return e.cor;
      case 'exibir.marcas': return marcas;
      case 'valor.recuoEsq': return cm(e.par && e.par.esq);
      case 'valor.recuoDir': return cm(e.par && e.par.dir);
      case 'valor.paragrafoRegua': return e.par ? { esq: e.par.esq || 0, dir: e.par.dir || 0, primeira: e.par.primeira || 0, tabs: (e.par.tabs || []).filter((t) => t.tipo !== 'clear').map((t) => ({ pos: t.pos, tipo: t.tipo, lider: t.lider || 'none' })) } : null; /* v0.6.159: a Régua */
      case 'valor.espAntes': return Math.round((e.antes || 0) * 10) / 10;
      case 'valor.espDepois': return Math.round((e.depois || 0) * 10) / 10;
      case 'inserir.removerLink': return undefined;
      default: return undefined;
    }
  }

  /* ---------- teclado ---------- */
  const em = (id, v) => () => { if (!ctx.view.editable) return true; comando(v === undefined ? id : id + '|' + v); return true; };
  const parAtual = () => { const $f = st().selection.$from; return $f.parent.type.name === 'paragrafo' ? $f.parent : null; };
  const noComeco = () => { const s = st().selection; return s.empty && s.$from.parentOffset === 0; };
  const varios = () => F.paragrafosDa(st()).length > 1;
  const teclas = {
    Escape: () => { if (!pincel && !lapis && !borracha) return false; ferramenta(null); return true; }, /* v0.6.123: Esc solta o Pincel de Bordas; v0.6.125: e o Lápis e a Borracha */
    'Mod-n': em('formatar.negrito'), 'Shift-Mod-b': em('formatar.negrito'), 'Mod-i': em('formatar.italico'), 'Mod-s': em('formatar.sublinhado'),
    'Mod-q': em('formatar.esquerda'), 'Mod-e': em('formatar.centro'), 'Mod-g': em('formatar.direita'), 'Mod-j': em('formatar.justificar'),
    'Mod-]': () => (ctx.view.editable && trechos(F.CRESCER(ctx.E(), 1, { umPonto: true })), true),
    'Mod-[': () => (ctx.view.editable && trechos(F.CRESCER(ctx.E(), -1, { umPonto: true })), true),
    'Mod->': em('formatar.aumentarFonte'), 'Mod-<': em('formatar.diminuirFonte'),
    'Mod-=': em('formatar.subscrito'), 'Mod-+': em('formatar.sobrescrito'), 'Shift-Mod-=': em('formatar.sobrescrito'),
    'Mod-Space': () => (ctx.view.editable && trechos(F.SEM_FORMATO()), true),
    'Shift-Mod-Space': em('inserir.simbolo', '\u00A0'), 'Shift-Mod--': em('inserir.simbolo', '\u2011'), 'Shift-Mod-_': em('inserir.simbolo', '\u2011'), /* v0.6.132: espaço e hífen não separáveis, como no Word */
    F9: () => { if (!ctx.view.editable) return true; comando('referencias.atualizarBibliografia'); comando('referencias.atualizarCampos'); return true; }, /* v0.6.151: e as citações e a bibliografia */ /* v0.6.150: Atualizar Campos, como no Word */ 'Shift-Mod-c': () => (comando('formatar.copiarFormato'), true), 'Shift-Mod-v': () => (pf && pf.temCopiado() ? (comando('formatar.colarFormato'), true) : false), 'Mod-Alt-v': () => (comando('editar.colarEspecial'), true), 'Mod-d': () => (comando('formatar.janelaFonte'), true), 'Shift-Mod-j': () => (comando('formatar.distribuido'), true), /* v0.6.155 */ 'Shift-Mod-s': () => (comando('estilos.aplicarJanela'), true), 'Shift-Mod-Alt-s': () => (comando('estilos.painel'), true), /* v0.6.156: Aplicar Estilos e o painel, como no Word */ /* v0.6.154: como no Word (sem formatação copiada, o Ctrl+Shift+V continua colando só o texto) */ 'Alt-F9': () => (comando('campos.alternarTodos'), true), 'Shift-F9': () => (comando('campos.alternar'), true), 'Shift-Mod-F9': () => (comando('campos.desvincular'), true), 'Mod-F11': () => (comando('campos.travar'), true), 'Shift-Mod-F11': () => (comando('campos.destravar'), true), F11: () => (comando('campos.proximo'), true), 'Shift-F11': () => (comando('campos.anterior'), true), /* v0.6.153: os códigos de campo, como no Word */ 'Mod-Alt-1': em('formatar.estilo', 't1'), 'Mod-Alt-2': em('formatar.estilo', 't2'), 'Mod-Alt-3': em('formatar.estilo', 't3'),
    'Mod-Enter': em('pagina.quebra'), 'Shift-Mod-Enter': em('pagina.quebraColuna'), /* v0.6.138: quebra de coluna, como no Word */
    'Mod-b': () => { ctx.aoAtalho('arquivo.salvar'); return true; },
    /* v0.6.110: F4 repete; Ctrl+Y refaz e, sem nada para refazer, repete (como no Word) */
    F4: () => repetir(),
    'Mod-y': (s, d) => redo(s, d) || (ctx.refazFora > 0 ? (ctx.refazFora--, ctx.aoAtalho('editar.refazer'), true) : repetir()), /* v0.6.230: o passo desfeito fora do texto (envelope) volta */
    /* Tab numa lista (no começo do item, ou com vários itens escolhidos) desce um nível; Shift+Tab sobe */
    Tab: (s, d) => { if (irCelula(1)(s, d)) return true; if (estado().lista && (noComeco() || varios())) return em('formatar.maisRecuo')(); if (d) d(s.tr.insertText('\t')); return true; },
    'Shift-Tab': (s, d) => irCelula(-1)(s, d) || (estado().lista ? em('formatar.menosRecuo')() : true), /* v0.6.113: na tabela, Tab e Shift+Tab andam pelas células */
    /* v0.6.107 */
    'Shift-Enter': () => (ctx.view.editable && fazer(Ed.quebraDeLinha(st())), true),
    'Alt-Shift-ArrowUp': () => (ctx.view.editable && fazer(Ed.moverParagrafo(st(), -1)), true),
    'Alt-Shift-ArrowDown': () => (ctx.view.editable && fazer(Ed.moverParagrafo(st(), 1)), true),
    'Mod-ArrowUp': () => (fazer(Ed.pularParagrafo(st(), -1)), true),
    'Mod-ArrowDown': () => (fazer(Ed.pularParagrafo(st(), 1)), true),
    'Shift-F3': () => (ctx.view.editable && fazer(Ed.mudarCaixa(st(), 'ciclo')), true), 'Mod-F3': () => (comando('editar.acumulador'), true), 'Shift-Mod-F3': () => (comando('editar.inserirAcumulador'), true), /* v0.6.171 */
    'Mod-l': () => ACOES['editar.localizar'](), 'Mod-f': () => ACOES['editar.localizar'](), 'Mod-u': () => (ctx.view.editable ? ACOES['editar.substituir']() : ACOES['editar.localizar']()),
    'Mod-*': mostrarMarcas,
    'Alt-x': () => (comando('editar.altX'), true), F8: () => (comando('editar.estender'), true), 'Shift-F8': () => (comando('editar.encolher'), true), F5: () => (comando('editar.irPara'), true), 'Shift-F5': () => (ctx.aoAtalho && ctx.aoAtalho('editar.voltarEdicao'), true), 'Alt-Shift-ArrowLeft': em('topicos.promover'), 'Alt-Shift-ArrowRight': em('topicos.rebaixar'), 'Alt-Shift-=': () => (comando('topicos.expandir'), true), 'Alt-Shift-+': () => (comando('topicos.expandir'), true), 'Alt-Shift--': () => (comando('topicos.recolher'), true), 'Mod-Alt-Space': () => (ctx.aoAtalho && ctx.aoAtalho('revisao.lerVoz'), true), 'Alt-=': () => (comando('equacao.nova'), true), /* v0.6.165: Inserir Nova Equação, como no Word */ /* v0.6.160 (0.7.8b); v0.6.161: Ler em Voz Alta */
  };
  /* Enter num item vazio da lista e Backspace no começo do item: o item sai da lista (como no Word) */
  const sairDaLista = () => { const p = parAtual(); if (!p || !estado().lista || !noComeco()) return false; if (ctx.view.editable) pars(F.LISTA(null)); return true; };
  const enterVazio = () => { const p = parAtual(); return !!p && p.content.size === 0 && sairDaLista(); };
  /* Backspace logo depois de uma quebra de página: apaga a quebra */
  const apagarQuebra = (s, d) => {
    if (!noComeco()) return false;
    const $f = s.selection.$from, antes = s.doc.resolve($f.before()).nodeBefore;
    if (!antes || antes.type.name !== 'paragrafo' || !(F.ehQuebra(antes.lastChild) || ehQuebraColuna(antes.lastChild))) return false;
    const fim = $f.before() - 1;
    if (d) { const tr = s.tr.delete(fim - antes.lastChild.nodeSize, fim); d(tr.setSelection(TextSelection.near(tr.doc.resolve(tr.mapping.map($f.pos)))).scrollIntoView()); }
    return true;
  };
  return { comando, ligado, estado, teclas, enterVazio, backspace: (s, d) => sairDaLista() || apagarQuebra(s, d) || apagarSecao(s, d, noComeco), porColunas: (o) => (ctx.view.editable ? ACOES.porColunas(o) : false), busca, porLink, abrirLink, dadosDoLink, porParagrafo, porPagina, definirValor, porListaPropria, porTabela, porDividir, porMargens, frase, pincelar, desenhar };
}
