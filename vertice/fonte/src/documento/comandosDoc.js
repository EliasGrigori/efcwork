/* Vértice Docs · Documento (v0.6.105, 2ª parte da v0.7.0): os botões da faixa e os atalhos do Word em português,
   ligados às mudanças de formatar.js. ctx: { view, E(), parte(nome), mudarParte(nome, texto), aoAtalho(id) }.
   Atalhos conferidos na página "Atalhos de teclado do Word" do suporte da Microsoft em português (02/12/2026):
   Ctrl+N negrito, Ctrl+I itálico, Ctrl+S sublinhado, Ctrl+Q/E/G/J alinhar, Ctrl+[ e Ctrl+] tamanho, Ctrl+B salvar. */
import { TextSelection } from 'prosemirror-state';
import * as F from './formatar.js';
import { garantirTitulo, garantirLista, garantirParagrafoLista, comParteNumeracao, idNormal, tipoDaLista } from './partesDoc.js';
import { filhoXml, atributo } from './docx/propsXml.js';

export function criarComandos(ctx) {
  const st = () => ctx.view.state;
  const fazer = (tr) => { if (!tr) return false; ctx.view.dispatch(tr); ctx.view.focus(); return true; };
  const trechos = (muda) => fazer(F.mudarTrechos(st(), ctx.E(), muda));
  const pars = (muda, lista) => fazer(F.mudarParagrafos(st(), ctx.E(), muda, lista));
  let memo = { s: null, v: {} };
  const estado = () => { if (memo.s !== st()) memo = { s: st(), v: F.estadoDoc(st(), ctx.E(), ctx.parte) }; return memo.v; };

  /* listas: o tipo pedido entra (ou sai, se já é dele) em todos os parágrafos escolhidos */
  function lista(tipo) {
    const ps = F.paragrafosDa(st());
    const tipos = ps.map(({ node }) => tipoDaLista(ctx.parte('word/numbering.xml'), atributo(filhoXml(node.attrs.pPr, 'w:pPr', 'w:numPr'), 'w:numPr', 'w:numId', 'w:val')));
    const normal = idNormal(ctx.parte('word/styles.xml'));
    const estiloDe = (pPr) => atributo(pPr, 'w:pPr', 'w:pStyle', 'w:val') || normal;
    if (tipos.every((t) => t === tipo)) {
      /* sai da lista; quem tinha ido para o Parágrafo da Lista volta ao Normal (como no Word) */
      const pl = garantirParagrafoLista(ctx.parte('word/styles.xml')).id;
      return pars((pPr) => { const sem = F.LISTA(null)(pPr); return estiloDe(sem) === pl ? F.ESTILO(normal, normal)(sem) : sem; });
    }
    ctx.mudarPartes(comParteNumeracao);
    const g = garantirLista(ctx.parte('word/numbering.xml'), tipo);
    ctx.mudarParte('word/numbering.xml', g.xml);
    /* parágrafo Normal que vira lista passa para o Parágrafo da Lista (recuo, sem espaço entre os itens), como no Word */
    let pl = null;
    if (ps.some(({ node }) => estiloDe(node.attrs.pPr) === normal)) { const x = garantirParagrafoLista(ctx.parte('word/styles.xml')); ctx.mudarParte('word/styles.xml', x.xml); pl = x.id; }
    return pars((pPr) => { let novo = F.LISTA(g.numId)(pPr); if (pl && estiloDe(novo) === normal) novo = F.ESTILO(pl, normal)(novo); return novo; });
  }
  /* Reiniciar em 1: uma lista nova (mesmo desenho) a partir deste parágrafo, até o fim da lista */
  function reiniciar() {
    const { numId } = estado();
    if (!numId) return false;
    const g = garantirLista(ctx.parte('word/numbering.xml'), null, { reiniciarDe: numId });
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
  function pagina(mudar) {
    const s = F.sectPos(st().doc);
    if (!s) return false;
    const novo = F.sectCom(s.node.attrs.bruto, mudar);
    if (novo === s.node.attrs.bruto) return true;
    return fazer(st().tr.setNodeMarkup(s.pos, null, { ...s.node.attrs, bruto: novo }));
  }
  const nivelOuRecuo = (sentido) => (estado().lista ? pars(F.NIVEL(sentido)) : pars(F.RECUO(ctx.E(), sentido)));
  const alinhar = (jc) => () => { const atual = { left: 'esquerda', center: 'centro', right: 'direita', both: 'justificar' }[jc]; return pars(F.ALINHAR(ctx.E(), estado().alin === atual && jc !== 'left' ? 'left' : jc)); };
  const ligar = (k, fn) => () => trechos(fn(!estado()[k]));

  const ACOES = {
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
    'formatar.lista': () => lista('marcadores'), 'formatar.numerada': () => lista('numerada'), 'formatar.listaNiveis': () => lista('niveis'),
    'formatar.reiniciarNumeracao': reiniciar,
    'formatar.maisRecuo': () => nivelOuRecuo(1), 'formatar.menosRecuo': () => nivelOuRecuo(-1),
    'formatar.espacamento': (v) => Number(v) > 0 && pars(F.ESPACAMENTO(Number(v))),
    'formatar.espacoAntes': () => pars(F.ESPACO('antes', estado().antes > 0 ? 0 : 12)),
    'formatar.espacoDepois': () => pars(F.ESPACO('depois', estado().depois > 0 ? 0 : 12)),
    'formatar.estilo': (v) => v && estilo(v),
    /* área de transferência pelos botões (o teclado usa a do navegador direto) */
    'editar.copiar': () => { ctx.view.focus(); document.execCommand('copy'); return true; },
    'editar.recortar': () => { ctx.view.focus(); document.execCommand('cut'); return true; },
    'editar.colar': () => { colar(); return true; },
    'pagina.quebra': () => fazer(F.quebraDePagina(st())),
    'inserir.paginaBranco': () => fazer(F.quebraDePagina(st(), { branca: true })),
    'pagina.margens': (v) => v && F.MARGENS_DOC[v] && pagina({ margens: v }),
    'pagina.orientacao': (v) => (v === 'retrato' || v === 'paisagem') && pagina({ orientacao: v }),
    'pagina.tamanho': (v) => v && F.PAPEIS_DOC[v] && pagina({ papel: v }),
  };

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

  /** o comando da faixa ("id" ou "id|valor"); devolve true se o Documento tratou */
  function comando(idCheio) {
    const k = idCheio.indexOf('|'), id = k < 0 ? idCheio : idCheio.slice(0, k), v = k < 0 ? undefined : idCheio.slice(k + 1);
    const a = ACOES[id];
    if (!a) return false;
    if (!ctx.view.editable) return true;
    a(v);
    return true;
  }

  /** o que a faixa mostra: botão aceso (true/false) ou o valor de uma caixa */
  function ligado(id) {
    const e = estado();
    const sect = F.sectPos(st().doc), pg = F.paginaAtual(sect ? sect.node.attrs.bruto : '');
    switch (id) {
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
      case 'valor.estiloDoc': return e.estilo || '';
      case 'valor.espacamento': return e.espacamento;
      case 'valor.margensDoc': return pg.margens;
      case 'valor.orientacaoDoc': return pg.orientacao;
      case 'valor.papelDoc': return pg.papel;
      case 'valor.corFonte': return e.cor;
      default: return undefined;
    }
  }

  /* ---------- teclado ---------- */
  const em = (id, v) => () => { if (!ctx.view.editable) return true; ACOES[id](v); return true; };
  const parAtual = () => { const $f = st().selection.$from; return $f.parent.type.name === 'paragrafo' ? $f.parent : null; };
  const noComeco = () => { const s = st().selection; return s.empty && s.$from.parentOffset === 0; };
  const varios = () => F.paragrafosDa(st()).length > 1;
  const teclas = {
    'Mod-n': em('formatar.negrito'), 'Shift-Mod-b': em('formatar.negrito'), 'Mod-i': em('formatar.italico'), 'Mod-s': em('formatar.sublinhado'),
    'Mod-q': em('formatar.esquerda'), 'Mod-e': em('formatar.centro'), 'Mod-g': em('formatar.direita'), 'Mod-j': em('formatar.justificar'),
    'Mod-]': () => (ctx.view.editable && trechos(F.CRESCER(ctx.E(), 1, { umPonto: true })), true),
    'Mod-[': () => (ctx.view.editable && trechos(F.CRESCER(ctx.E(), -1, { umPonto: true })), true),
    'Mod->': em('formatar.aumentarFonte'), 'Mod-<': em('formatar.diminuirFonte'),
    'Mod-=': em('formatar.subscrito'), 'Mod-+': em('formatar.sobrescrito'), 'Shift-Mod-=': em('formatar.sobrescrito'),
    'Mod-Space': () => (ctx.view.editable && trechos(F.SEM_FORMATO()), true),
    'Mod-Alt-1': em('formatar.estilo', 't1'), 'Mod-Alt-2': em('formatar.estilo', 't2'), 'Mod-Alt-3': em('formatar.estilo', 't3'),
    'Mod-Enter': em('pagina.quebra'),
    'Mod-b': () => { ctx.aoAtalho('arquivo.salvar'); return true; },
    /* Tab numa lista (no começo do item, ou com vários itens escolhidos) desce um nível; Shift+Tab sobe */
    Tab: (s, d) => { if (estado().lista && (noComeco() || varios())) return em('formatar.maisRecuo')(); if (d) d(s.tr.insertText('\t')); return true; },
    'Shift-Tab': () => (estado().lista ? em('formatar.menosRecuo')() : true),
  };
  /* Enter num item vazio da lista e Backspace no começo do item: o item sai da lista (como no Word) */
  const sairDaLista = () => { const p = parAtual(); if (!p || !estado().lista || !noComeco()) return false; if (ctx.view.editable) pars(F.LISTA(null)); return true; };
  const enterVazio = () => { const p = parAtual(); return !!p && p.content.size === 0 && sairDaLista(); };
  /* Backspace logo depois de uma quebra de página: apaga a quebra */
  const apagarQuebra = (s, d) => {
    if (!noComeco()) return false;
    const $f = s.selection.$from, antes = s.doc.resolve($f.before()).nodeBefore;
    if (!antes || antes.type.name !== 'paragrafo' || !F.ehQuebra(antes.lastChild)) return false;
    const fim = $f.before() - 1;
    if (d) { const tr = s.tr.delete(fim - antes.lastChild.nodeSize, fim); d(tr.setSelection(TextSelection.near(tr.doc.resolve(tr.mapping.map($f.pos)))).scrollIntoView()); }
    return true;
  };
  return { comando, ligado, estado, teclas, enterVazio, backspace: (s, d) => sairDaLista() || apagarQuebra(s, d) };
}
