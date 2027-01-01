/* Vértice Docs · Documento (prova 1, 02/12/2026): reparte o texto em folhas, como o Word.
   1. desenha cada parágrafo fora da tela, já com a largura da página, e mede as linhas que o navegador formou;
   2. distribui as linhas nas folhas: espaço antes e depois, "manter com o próximo", "manter linhas juntas",
      linhas órfãs e viúvas, quebra de página antes; tabela quebra entre linhas da tabela;
   3. monta as folhas para ver: cabeçalho, corpo e rodapé, com o número da página.
   Só roda no navegador (precisa medir). As medidas são em pt; 1 pt = 4/3 px. */
import { cssRev, modoRev } from './revisaoModo.js'; /* v0.6.145 */
import { desenharTabela as desenharTabelaDoc, ajustarVerticais } from './tabelaDoc.js';
import { elementoDoDesenho } from './desenhoDoc.js'; import { desenhoDe, geometriaFig } from './figura.js';
import { POSICAO_K, varsLinha, lhTrechoCss, familiaCss, lerPagina, cssEfeitos, cssParExtra } from './estilos.js';
import { ajustarPendentes, ajustarTabsDom, tabsDepois } from './tabsDoc.js'; /* v0.6.155 */
import { filhos, textoVisivel, blocosDe } from './docx/xmlBruto.js';
import { lerParagrafo } from './docx/lerDocx.js';
import { ladosDe, porEspacos, porEspacosNoBloco } from './espacos.js'; import { paragrafosDoBloco } from './controlesBase.js';

const PX = 4 / 3;
/* v0.6.148 (0.7.6a): notas de rodapé. O editor diz o número de cada nota (num) e a altura dela na folha (altura) */
let notasAtuais = null;
export const definirNotas = (n) => { notasAtuais = n; };
const notaChave = (bruto) => { const m = notasAtuais && bruto && RE_NOTA.exec(bruto); return m ? bruto + '#' + notasAtuais.num(m[1] === 'foot' ? 'f' : 'e', m[2]) : bruto; };
const RE_NOTA = /<w:(foot|end)noteReference\b[^>]*?\sw:id="(-?\d+)"/;
const RE_FLUT = /<wp:wrap(Square|Tight|Through|TopAndBottom)\b/; /* v0.6.133: imagem com o texto em volta */
const alturaNormal = new Map();
/** altura de uma linha "simples" da fonte (o que o Word chama de espaçamento 1,0), em pt */
export function linhaSimples(doc, fonte, pt) {
  const k = fonte + '|' + pt;
  if (!alturaNormal.has(k)) {
    const d = doc.createElement('div');
    /* mede com letra grande: o navegador arredonda a linha normal em pixels inteiros, e em 11 pt isso erra quase 1 pt */
    d.style.cssText = `position:absolute;visibility:hidden;font-family:${familiaCss(fonte)};font-size:400px;line-height:normal;white-space:nowrap`;
    d.textContent = 'Hg';
    doc.body.appendChild(d);
    alturaNormal.set(k, d.getBoundingClientRect().height / 400 * pt);
    d.remove();
  }
  return alturaNormal.get(k);
}

/** de = o formato do parágrafo em volta: o que o trecho desliga (negrito, versalete, sombra...) também tem de ser escrito, senão ele herda (v0.6.326, D-300) */
function estiloTrecho(el, r, de = null) {
  el.style.fontFamily = familiaCss(r.fonte);
  el.style.fontSize = (r.posicao ? r.pt * POSICAO_K : r.pt) + 'pt';
  if (r.negrito) el.style.fontWeight = '700'; else if (de && de.negrito) el.style.fontWeight = '400';
  if (r.italico) el.style.fontStyle = 'italic'; else if (de && de.italico) el.style.fontStyle = 'normal';
  const deco = [r.sublinhado && 'underline', r.tachado && 'line-through'].filter(Boolean).join(' ');
  if (deco) el.style.textDecoration = deco;
  if (r.cor) el.style.color = r.cor; else if (de && de.cor) el.style.color = '#000';
  if (r.caps) el.style.textTransform = 'uppercase'; else if (de && de.caps) el.style.textTransform = 'none';
  if (r.posicao) el.style.verticalAlign = r.posicao; /* v0.6.105: subscrito e sobrescrito */
  if (r.realce) el.style.backgroundColor = r.realce;
  const ef = cssEfeitos(r, de || undefined); if (ef) el.style.cssText += ef; /* v0.6.154: os efeitos da janela Fonte (os mesmos da tela) */
}

/** desenha um parágrafo do modelo; numero(): o número da página, para o campo PAGE */
/** v0.6.148 (0.7.6a): a linha do sumário como no Word: o título, os pontinhos (ou traços, ou linha) e o número da página à direita */
export function comLider(doc, el, s, texto, pPr, lider = null) { /* v0.6.153: também a linha do Índice de Autoridades (sem link) */
  const lid = lider || (/<w:tab w:val="right"[^>]*w:leader="(\w+)"/.exec(pPr || '') || [])[1] || 'none', k = texto.lastIndexOf('\t');
  const part = (t) => { const x = doc.createElement('span'); x.textContent = t; return x; };
  el.style.display = 'flex'; el.style.alignItems = 'flex-end'; el.style.gap = '0';
  const a = part(texto.slice(0, k)); a.style.flex = '0 1 auto'; a.style.minWidth = '0';
  const l = part(''); l.setAttribute('data-lider', lid); l.style.cssText = `flex:1 1 12pt;min-width:12pt;margin:0 2pt 0.3em;height:0;overflow:hidden;${lid === 'none' ? '' : `border-bottom:${lid === 'dot' ? '1.4px dotted' : lid === 'hyphen' ? '1.2px dashed' : '1px solid'} currentColor`}`;
  const n = part(texto.slice(k + 1)); n.style.flex = 'none'; n.setAttribute('data-um', '');
  s.remove(); el.append(a, l, n);
}

import { comPedacos, cortarLinha, linhaReal } from './tabelaParte.js'; /* v0.6.320 */
import { calcoDeCima, comSombra, flutuar, guardarSombra, ladoDoTexto, lerTblp, presaNaFolha, xDaTabela } from './tabelaFlut.js'; /* v0.6.322: a tabela com texto em volta */
import { camposDePagina, formatoDoCampo } from './camposPagina.js'; /* v0.6.173 */
let GRADE = 0;
let FOLHA = null;
/** v0.6.285 (Grok 173.O2): enquanto a folha é desenhada, o número dela vale também dentro da tabela e da caixa de texto do rodapé */
export const comNumeroDaFolha = (numero, fn) => { const a = FOLHA; FOLHA = numero; try { return fn(); } finally { FOLHA = a; } };
export function desenharParagrafo(doc, p, E, numero = FOLHA || (() => '1'), imagem = null, pronto = null, yRelDe = null) { /* v0.6.133: yRelDe(bruto) = o alto da imagem presa à folha */
  const pr = pronto || E.paragrafo(p.pPr), f = pr.p;
  const vazio = !p.itens.some((it) => (it.tipo === 'texto' ? it.texto : it.texto && it.texto !== '\n'));
  const r = vazio && pr.rMarca ? pr.rMarca : pr.r; /* v0.6.109: parágrafo vazio tem a altura da marca ¶ */
  const el = doc.createElement('div');
  el.className = 'dc-p';
  /* v0.6.120 (D-93): no Word a altura da linha vem do texto dela e da marca ¶, não da letra do estilo. Quando todo o texto tem letra própria
     (cada trecho já leva a altura dele), a linha "vazia" do parágrafo fica do tamanho da marca ¶: texto de 7 pt num estilo de 10 pt não ganha linha de 10 pt */
  const proprio = !vazio && pr.rMarca && p.itens.every((it) => it.tipo !== 'texto' || !it.texto || (() => { const rr = E.trecho(r, it.rPr); return rr.fonte !== r.fonte || rr.pt !== r.pt; })());
  let rl = proprio ? pr.rMarca : r, naGrade = false;
  /* v0.6.178 (Grok 169.9): com a grade, a letra maior do parágrafo (um título de 26 pt) decide quantas linhas da grade ele ocupa, e a
     base da linha passa a ser a dela: a linha fica com a altura exata da grade (antes crescia uns pontos e as de baixo saíam da grade) */
  if (GRADE && f.linha.tipo === 'auto' && f.grade !== false && !vazio) {
    let maior = rl, hm = linhaSimples(doc, rl.fonte, rl.pt);
    for (const it of p.itens) if (it.tipo === 'texto' && it.texto) { const rr = E.trecho(r, it.rPr), h = linhaSimples(doc, rr.fonte, rr.pt); if (h > hm + 0.01) { hm = h; maior = rr; } }
    if (maior !== rl) { rl = { ...rl, fonte: maior.fonte, pt: maior.pt, daGrade: true }; naGrade = true; }
  }
  let lh = f.linha.tipo === 'auto' ? linhaSimples(doc, rl.fonte, rl.pt) * f.linha.mult : f.linha.pt;
  /* v0.6.169: com a grade de linhas, cada linha ocupa um número inteiro de linhas da grade (como o Word, "Ajustar à grade" ligado) */
  if (GRADE && f.linha.tipo === 'auto' && f.grade !== false) lh = Math.max(1, Math.ceil(linhaSimples(doc, rl.fonte, rl.pt) / GRADE - 0.02)) * GRADE * f.linha.mult;
  el.style.cssText = `margin:0;position:relative;white-space:pre-wrap;tab-size:36pt;overflow-wrap:break-word;padding-left:${f.esq}pt;padding-right:${f.dir || 0}pt;text-indent:${f.primeira || 0}pt;line-height:${f.linha.tipo === 'minima' ? 'normal' : lh + 'pt'};text-align:${{ both: 'justify', center: 'center', right: 'right', end: 'right' }[f.alin] || 'left'}`;
  const rP = vazio ? { fonte: r.fonte, pt: r.pt, negrito: r.negrito, italico: r.italico, posicao: null } : { ...r, oculto: false, sublinhado: false, tachado: false, tachadoDuplo: false, uEstilo: '', uCor: '' }; estiloTrecho(el, rP); if (!vazio && (r.sublinhado || r.tachado || r.tachadoDuplo || r.oculto)) el.setAttribute('data-risco', `text-decoration:${[r.sublinhado && 'underline', r.tachado && 'line-through'].filter(Boolean).join(' ') || 'none'};${cssEfeitos(r, rP)}`); /* para a célula na tela (tabelaVista.js) */ /* v0.6.326 (D-300): cada trecho já leva o dele: o oculto ou o riscado do estilo cobria até o trecho que os desliga */ /* v0.6.324: a linha vazia não leva borda, ênfase nem sublinhado */
  { const ex = cssParExtra(f, p.junta); if (ex) el.style.cssText += ex; } /* v0.6.155: bordas, sombreamento, distribuído, direção e letra capitular */
  if (proprio || naGrade) { el.style.fontFamily = familiaCss(rl.fonte); el.style.fontSize = rl.pt + 'pt'; } /* a letra da marca ¶ (a da linha "vazia"), para a base das letras bater */
  for (const [k, v] of Object.entries(varsLinha(f))) el.style.setProperty(k, v);
  if (f.marcador) {
    const m = doc.createElement('span'); m.setAttribute('data-marcador', '');
    m.style.cssText = `display:inline-block;min-width:${-(f.primeira || 0)}pt;text-indent:0`;
    /* v0.6.112: letra e cor do marcador (rPr do nível) e o alinhamento (lvlJc): centro e direita puxam o número para trás do ponto, como no Word */
    const t = doc.createElement('span'); t.textContent = f.marcador;
    if (f.marcadorR) estiloTrecho(t, f.marcadorR, rP);
    if (f.marcadorJc === 'center' || f.marcadorJc === 'right') { t.style.display = 'inline-block'; t.style.transform = `translateX(${f.marcadorJc === 'center' ? -50 : -100}%)`; }
    m.appendChild(t); el.appendChild(m);
  }
  const vivos = camposDePagina(p.itens); /* v0.6.173: o número de página do campo composto do Word */
  const meios = p.corpo ? quebrasNoMeio(p.itens) : SEM_MEIO; /* v0.6.319 (D-248) */
  for (const [ix, it] of p.itens.entries()) {
    if (it.tipo === 'texto') {
      const papel = vivos.get(ix); if (papel === 'oculto') continue;
      const s = doc.createElement('span'); s.textContent = papel === 'pagina' ? numero(vivos.fmt.get(ix)) : papel === 'total' && numero.total ? (vivos.sec.has(ix) && numero.secao || numero.total)(vivos.fmt.get(ix)) : it.texto;
      const rr = E.trecho(r, it.rPr); estiloTrecho(s, rr, rP);
      if (it.rev) s.style.cssText += cssRev(it.rev); /* v0.6.145: a alteração controlada aparece (ou some) como no editor */
      /* v0.6.109: letra maior (ou de outra fonte) que a do parágrafo faz a linha crescer, como no Word (senão as linhas ficam umas por cima das outras) */
      if (rr.posicao) s.style.lineHeight = '0'; /* v0.6.325 (D-288) */ else if (rr.fonte !== rl.fonte || rr.pt !== rl.pt) s.style.lineHeight = lhTrechoCss(linhaSimples(doc, rr.fonte, 1));
      el.appendChild(s); continue;
    }
    const des = elementoDoDesenho(doc, it.bruto, imagem, (xml, larg) => desenharCaixa(doc, xml, E, larg, imagem), { yRel: yRelDe ? yRelDe(it.bruto) : null }); /* v0.6.109: flutuante não ocupa lugar na linha; v0.6.121: caixa de texto */
    if (des) { des.setAttribute('data-um', ''); el.appendChild(des); continue; }
    const s = doc.createElement('span');
    s.setAttribute('data-um', '');
    if (meios.has(ix)) { s.setAttribute('data-qb', meios.get(ix)); s.textContent = '\n'; el.appendChild(s); continue; }
    const mN = notasAtuais && RE_NOTA.exec(it.bruto);
    if (mN) { /* v0.6.148: o sinal da nota (número pequeno, em cima) */
      const t = mN[1] === 'foot' ? 'f' : 'e';
      s.textContent = String(notasAtuais.num(t, mN[2]) || ''); s.setAttribute('data-nota', t); s.setAttribute('data-nota-id', mN[2]);
      s.style.verticalAlign = 'super'; s.style.fontSize = r.pt * POSICAO_K + 'pt'; s.style.lineHeight = '0'; if (/^<w:del\b/.test(it.bruto)) s.style.cssText += cssRev({ t: 'del', autor: '' });
      el.appendChild(s); continue;
    }
    if (/<w:br\b[^>]*w:clear="(all|left|right)"/.test(it.bruto)) { s.className = 'dc-br-texto'; s.style.cssText = 'display:block;clear:both;height:0'; el.appendChild(s); continue; } /* v0.6.138: Quebra Automática de Texto (passa para baixo das imagens) */
    const toc = it.nome === 'w:hyperlink' && /w:anchor="(_(?:Toc|Ref)[^"]*)"/.exec(it.bruto); /* v0.6.150: e o Índice de Ilustrações (_Ref) */ /* v0.6.148: a linha do sumário (texto, pontinhos e número) */
    if (toc) { el.setAttribute('data-ancora', toc[1]); const td = (f.tabs || []).find((t) => t.tipo === 'right'); if (it.texto.includes('\t') && td) { comLider(doc, el, s, it.texto, p.pPr, td.lider); continue; } } /* v0.6.257: a parada pode vir do estilo (Sumário 1) */
    const fim = vivos.get(ix); /* v0.6.173: campo composto sem número guardado: o número entra no fim do campo */
    const fmtC = vivos.fmt.get(ix) || formatoDoCampo((/w:instr="([^"]*)"/.exec(it.bruto) || [])[1]);
    s.textContent = fim === 'paginaFim' && it.texto ? it.texto + numero(fmtC) /* v0.6.324 (D-278): o texto do mesmo pedaço do número sumia no papel */ : /w:instr="\s*PAGE\b/.test(it.bruto) || fim === 'paginaFim' ? numero(fmtC) : (/w:instr="\s*NUMPAGES\b/.test(it.bruto) || fim === 'totalFim') && numero.total ? (vivos.sec.has(ix) && numero.secao || numero.total)(fmtC) : /w:instr="\s*SECTIONPAGES\b/.test(it.bruto) && numero.secao ? numero.secao(fmtC) : it.texto; /* v0.6.126: "Página X de Y" */
    if (it.nome === 'w:hyperlink' && !toc) { s.style.textDecoration = 'underline'; s.style.color = '#0563c1'; } /* v0.6.107: link como no Word */
    el.appendChild(s);
  }
  const visivel = [...el.childNodes].filter((n) => !(n.nodeType === 1 && n.classList.contains('dc-ancora'))).map((n) => n.textContent).join(''); /* v0.6.121: o texto da caixa flutuante não conta */
  if (!visivel) el.appendChild(doc.createTextNode('​'));
  /* v0.6.113: parágrafo que termina numa quebra de linha (Shift+Enter): a marca ¶ fica na linha de baixo, como no Word e no LibreOffice
     (o navegador não abre linha depois de um \n no fim; o editor abre, e a tabela editável ficava mais alta que a medida) */
  else if (/\n\s*$/.test(el.textContent) && !/\S/.test(el.textContent.slice(el.textContent.lastIndexOf('\n')))) el.appendChild(doc.createTextNode('​'));
  tabsDepois(el, f); /* v0.6.257 (D-126) */
  if (p.corpo === 'bloco') for (const t of ['page', 'column']) if (terminaEmQuebra(p, t)) el.setAttribute('data-qb-fim', t);
  return { el, f, r, rl: proprio || naGrade ? rl : vazio && pr.rMarca ? pr.rMarca : null }; /* v0.6.122: o parágrafo só com desenho flutuante tem a letra da marca ¶ na tela, como na medida; v0.6.324 (D-270): o vazio também (a linha fininha entre duas tabelas aparecia alta) */
}

/** v0.6.121 (S1 da v0.6.120): o que vai dentro da caixa de texto do Word (parágrafos e tabelas do w:txbxContent) */
export function desenharCaixa(doc, xml, E, larguraPt, imagem = null) {
  const d = doc.createElement('div');
  d.style.cssText = `width:${larguraPt}pt;display:flow-root`; const itens = [];
  for (const f of blocosDe(xml)) { /* v0.6.263: também os de dentro de controle */
    const x = f.nome === 'w:p' ? desenharParagrafo(doc, lerParagrafo(xml, f), E, undefined, imagem) : f.nome === 'w:tbl' ? { el: desenharTabela(doc, xml.slice(f.ini, f.fim), E, larguraPt, { imagem }) } : null; if (x) { d.appendChild(x.el); itens.push(x); }
  }
  porEspacos(itens, E.somaEspaco); /* v0.6.325 (D-285) */
  return d;
}

/** a altura do texto de uma célula (pt), com as margens de dentro */
function alturaDoConteudo(td) { const cs = getComputedStyle(td), a = td.firstElementChild, z = td.lastElementChild; return a ? (z.getBoundingClientRect().bottom - a.getBoundingClientRect().top + (parseFloat(a.style.marginTop) + parseFloat(z.style.marginBottom) || 0) * PX + parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom)) / PX : 0; }
/** tabela (ilha) desenhada só para ver e medir: linhas, células e o texto de cada parágrafo */
/** v0.6.109: a tabela agora é desenhada em tabelaDoc.js (grade, células juntas, bordas, recuo, altura das linhas) */
export function desenharTabela(doc, bruto, E, larguraPt, opcoes = {}) {
  return desenharTabelaDoc(doc, bruto, E, larguraPt, desenharParagrafo, opcoes);
}

/** linhas de um elemento desenhado: [{ topo, altura, texto? }] (pt, relativos ao elemento).
    Rápido: um retângulo por pedaço de linha (getClientRects); o texto de cada linha só quando pedido (teste). */
function linhasDe(doc, el, comTexto = false) {
  const base = el.getBoundingClientRect().top;
  const r = doc.createRange(), tops = [];
  const marca = (q, t) => { if (!q || (!q.width && !q.height)) return; const y = Math.round((q.top - base) / PX * 10) / 10, h = q.height / PX, c = y + h / 2; let l = tops.find((x) => Math.abs(x.y - y) < 2 || Math.abs(x.c - c) < 0.35 * Math.max(h, x.h)); if (!l) { l = { y, h, c, texto: '' }; tops.push(l); } else { if (h > l.h) { l.h = h; l.c = c; } if (y < l.y) l.y = y; } if (t) l.texto += t; }; /* v0.6.324 (D-277): letra maior, índice ou símbolo de outra fonte no meio da linha não é outra linha */
  /* v0.6.121: o texto da caixa flutuante (dentro da âncora) não é linha do parágrafo */
  const w = doc.createTreeWalker(el, 4, { acceptNode: (x) => (x.parentElement && x.parentElement.closest('.dc-ancora, .dc-forma') ? 2 : 1) }); /* v0.6.134: nem o texto de dentro da forma */
  let n;
  while ((n = w.nextNode())) {
    if (!n.data.length) continue;
    if (comTexto) for (let i = 0; i < n.data.length; i++) { r.setStart(n, i); r.setEnd(n, i + 1); marca(r.getClientRects()[0], n.data[i]); }
    else { r.selectNodeContents(n); for (const q of r.getClientRects()) marca(q); }
  }
  for (const img of el.querySelectorAll('.dc-img:not(.dc-ancora .dc-img)')) marca(img.getBoundingClientRect());
  tops.sort((a, b2) => a.y - b2.y);
  const alt = el.getBoundingClientRect().height / PX;
  const ls = tops.map((l, i) => ({ topo: i ? l.y : 0, altura: (i + 1 < tops.length ? tops[i + 1].y : alt) - (i ? l.y : 0), texto: l.texto.replace(/\u200b/g, '') }));
  for (const s of el.querySelectorAll('[data-qb]')) marcarQuebra(doc, el, s, ls, base);
  return ls;
}
/** v0.6.319 (D-248): a linha que vem depois da quebra de página (ou de coluna) posta no começo ou no meio do parágrafo */
function marcarQuebra(doc, el, s, ls, base) {
  const w = doc.createTreeWalker(el, 5, { acceptNode: (x) => (x.nodeType === 1 ? (x.matches('.dc-ancora, .dc-forma') ? 2 : x.matches('.dc-img') ? 1 : 3) : x.data.length ? 1 : 2) }); w.currentNode = s.firstChild || s; const n = w.nextNode(); if (!n) return;
  let q = null; if (n.nodeType === 1) q = n.getBoundingClientRect(); else { const r = doc.createRange(); r.selectNodeContents(n); q = r.getClientRects()[0]; } if (!q) return;
  const y = (q.top - base) / PX; let k = -1; ls.forEach((l, i) => { if (l.topo <= y + 1) k = i; }); if (k > 0) ls[k].quebra = s.getAttribute('data-qb');
}

/** v0.6.263: as linhas de um controle com vários parágrafos (e tabelas): cada uma diz em qual filho está, para a folha poder acabar ali */
function linhasDoBloco(doc, el, textos) {
  const base = el.getBoundingClientRect(), fs = [...el.children].map((c) => ({ c, topo: (c.getBoundingClientRect().top - base.top) / PX })), alt = base.height / PX, out = [];
  if (!fs.length) return linhasDe(doc, el, textos);
  fs.forEach(({ c, topo }, k) => { const ls = c.tagName === 'TABLE' ? [...c.rows].map((r) => ({ topo: (r.getBoundingClientRect().top - base.top) / PX - topo, texto: r.textContent })) : linhasDe(doc, c, textos); ls.forEach((l, i) => out.push({ ...l, topo: l.topo + topo, filho: k, sub: i, subTopo: l.topo })); });
  const ls = out.map((l, i) => ({ ...l, topo: i ? l.topo : 0, altura: Math.max(0, (i + 1 < out.length ? out[i + 1].topo : alt) - (i ? l.topo : 0)) }));
  fs.forEach(({ c }, k) => { const t = c.getAttribute('data-qb-fim'); if (!t) return; const q = ls.find((l) => l.filho > k); if (q) q.quebra = t; else ls.fim = t; }); /* v0.6.319 (D-248): a folha de rosto do Word termina numa quebra de página dentro do controle */
  return ls;
}
/** onde fica a linha de um controle: o filho, a linha dele e a letra */
export const lugarNoBloco = (m, k, larguraPt) => { const l = m.linhas[k]; if (!l || l.filho == null) return {}; const c = m.el.children[l.filho]; return { filho: l.filho, sub: l.sub, pos: l.sub && c && c.tagName !== 'TABLE' ? posDaLinha(c.ownerDocument, c.cloneNode(true), l.subTopo, larguraPt) : null }; };
/** v0.6.263: o vão do fim da folha dentro de um controle desenhado (o.quebras: [{ linha, altura, filho, sub, pos }]) */
export function vaosNoBloco(doc, el, quebras) {
  const fs = [...el.children]; /* antes de pôr os vãos */
  const vao = (tag, x) => { const v = doc.createElement(tag); v.className = 'dc-vao'; v.setAttribute('contenteditable', 'false'); v.style.cssText = `display:${tag === 'tr' ? 'table-row' : 'block'};height:${x.altura}pt;border:0`; return v; };
  for (const x of quebras.slice().reverse()) {
    const c = fs[x.filho]; if (!c) continue;
    const naFrente = () => { const v = vao('div', x); v.style.marginTop = c.style.marginTop; c.style.marginTop = '0'; c.before(v); }; /* v0.6.325 (D-285): o espaço fica na folha de cima, como na conta */
    if (c.tagName === 'TABLE') { const tr = c.rows[x.sub]; if (tr && x.sub) tr.before(vao('tr', x)); else naFrente(); continue; }
    if (!x.sub || x.pos == null) { naFrente(); continue; }
    let falta = x.pos; /* a mesma conta do posDaLinhaMedida: o que não é texto vale 1 */
    (function anda(no) {
      for (const f of [...no.childNodes]) {
        if (f.nodeType === 1 && f.hasAttribute('data-marcador')) continue;
        if (f.nodeType === 1 && !f.hasAttribute('data-um')) { if (anda(f)) return true; continue; }
        if (falta <= 0) { f.before(vao('span', x)); return true; }
        if (f.nodeType === 1) { falta -= 1; continue; }
        const n = f.data.replace(/\u200b/g, '').length; if (falta < n) { f.splitText(falta).before(vao('span', x)); return true; } falta -= n;
      }
      return false;
    }(c));
  }
}

/** v0.6.148: as notas cuja marca cai em cada linha do parágrafo: [{ t, id, linha }] */
function refsDeNotas(doc, el, linhas) {
  const marcas = el.querySelectorAll('[data-nota]');
  if (!marcas.length) return null;
  const base = el.getBoundingClientRect().top, out = [];
  for (const sp of marcas) {
    const y = (sp.getBoundingClientRect().top - base) / PX;
    let k = 0;
    for (let i = 0; i < linhas.length; i++) if (linhas[i].topo <= y + 1) k = i;
    out.push({ t: sp.getAttribute('data-nota'), id: sp.getAttribute('data-nota-id'), linha: k });
  }
  return out;
}

/** posição (em unidades do ProseMirror, a partir do começo do parágrafo) do 1º caractere da linha que começa em "topo" (pt) */
const LINHAS_POS = new WeakMap(); /* v0.6.172 (0.8.2a): a mesma medida dá a mesma posição (não mede de novo a cada tecla) */
export function posDaLinha(doc, el, topo, larguraPt) {
  let m = LINHAS_POS.get(el);
  if (!m) LINHAS_POS.set(el, (m = new Map()));
  if (!m.has(topo)) {
    /* v0.6.172: o parágrafo medido já saiu da caixa de medir; fora da página o navegador não dá as linhas e a quebra caía no fim
       do parágrafo (o resto dele passava por cima do rodapé). Mede de novo no lugar, com a largura do texto. */
    if (!el.isConnected && larguraPt) {
      const c = doc.createElement('div'); c.style.cssText = `position:absolute;left:-10000px;top:0;width:${larguraPt}pt`;
      comSombra(doc, el, el, c); doc.body.appendChild(c);
      try { m.set(topo, posDaLinhaMedida(doc, el, topo)); } finally { c.remove(); el.remove(); }
    } else m.set(topo, posDaLinhaMedida(doc, el, topo));
  }
  return m.get(topo);
}
function posDaLinhaMedida(doc, el, topo) {
  const base = el.getBoundingClientRect().top, r = doc.createRange();
  let pos = 0;
  const visita = (no) => {
    for (const f of no.childNodes) {
      if (f.nodeType === 1 && f.hasAttribute('data-marcador')) continue;
      if (f.nodeType === 1 && f.hasAttribute('data-um')) { const q = (f.textContent === '\n' && f.getClientRects()[0]) || f.getBoundingClientRect(); if ((q.top - base) / PX >= topo - 1) return pos; pos += 1; continue; } /* v0.6.324 (D-271): a quebra de linha fica na linha que ela termina */
      if (f.nodeType === 3) {
        /* v0.6.172: procura a letra pela metade (não letra por letra): o texto todo do nó antes da linha só soma */
        const idx = []; for (let i = 0; i < f.data.length; i++) if (f.data[i] !== '\u200b') idx.push(i);
        if (!idx.length) continue;
        r.selectNodeContents(f); const qs = r.getClientRects(), ult = qs[qs.length - 1];
        if (ult && (ult.top - base) / PX < topo - 1) { pos += idx.length; continue; }
        const ok = (k) => { r.setStart(f, idx[k]); r.setEnd(f, idx[k] + 1); const q = r.getClientRects()[0]; return !!q && (q.top - base) / PX >= topo - 1; };
        let lo = 0, hi = idx.length;
        while (lo < hi) { const mid = (lo + hi) >> 1; if (ok(mid)) hi = mid; else lo = mid + 1; }
        if (lo < idx.length) return pos + lo;
        pos += idx.length;
        continue;
      }
      const x = visita(f); if (x != null) return x;
    }
    return null;
  };
  return visita(el) ?? pos;
}

/** v0.6.320 (D-249): divide a linha da tabela entre duas folhas; a tabela medida volta à página só na hora de cortar */
function cortadora(doc, t, largura) {
  const feitos = new Map();
  return (r, ini, sala) => {
    const ch = r + '|' + (ini || '') + '|' + sala.toFixed(1); if (feitos.has(ch)) return feitos.get(ch); let c = null;
    if (t.isConnected) c = cortarLinha(doc, t, r, ini, sala, { linhasDe, posDaLinha });
    else { const cx = doc.createElement('div'); cx.style.cssText = `position:absolute;left:-10000px;top:0;width:${largura}pt;contain:layout style`; cx.appendChild(t); doc.body.appendChild(cx); try { c = cortarLinha(doc, t, r, ini, sala, { linhasDe, posDaLinha }); } finally { t.remove(); cx.remove(); } }
    if (feitos.size > 60) feitos.clear(); feitos.set(ch, c); return c;
  };
}
/** v0.6.320: a linha q da tabela não coube: se dá para dividir, troca a medida pelos dois pedaços */
export function dividirLinha(medidas, k, q, sala, temCab) {
  const m = medidas[k]; if (m.tipo !== 'tabela' || !m.cortar || sala < 8 || q < temCab) return null; const c = m.cortar(linhaReal(m, q), m.linhas[q].ini || null, sala); if (!c) return null;
  return (medidas[k] = comPedacos(m, q, c));
}

/** mede todos os blocos com a largura do corpo da página.
    opcoes: { cache: Map, textos: true (o teste quer o texto de cada linha), imagem: (bruto) => endereço da imagem } */
export function medir(doc, corpo, E, pag, opcoes = {}) { const g = passosMedir(doc, corpo, E, pag, opcoes); let r = g.next(); while (!r.done) r = g.next(); return r.value; }
/** v0.6.262: a mesma conta, bloco por bloco (quem chama pode deixar a tela respirar entre um e outro: aquecer.js) */
export function* passosMedir(doc, corpo, E, pag, opcoes = {}) {
  const { cache = null, textos = false, imagem = null, yRel = null, larguraDe = null, ocultos = null, formas = null, semSombra = null } = opcoes; /* v0.6.138: larguraDe(i) = a largura da coluna do bloco */
  const grade = GRADE = pag.gradeTipo && pag.gradeTipo !== 'default' ? pag.grade : 0; /* v0.6.169 (0.8.1a): a grade de linhas do documento */
  const largura = pag.largura - pag.esq - pag.dir;
  const bordaDe = (x) => (x && x.tipo === 'p' ? JSON.stringify(E.paragrafo(x.pPr, { semNumero: true }).p.bordas || null) : 'null');
  const caixa = doc.createElement('div');
  caixa.style.cssText = `position:absolute;left:-10000px;top:0;width:${largura}pt;height:10px;contain:size layout style`; /* v0.6.262: contain: cada medida arruma só esta caixa, e não a página toda */
  doc.body.appendChild(caixa);
  if (E.zerar) E.zerar();
  /* v0.6.133 (0.7.3c): a imagem com o texto em volta (float) muda as linhas dos parágrafos seguintes: enquanto ela não acaba, os
     parágrafos são medidos em sequência (sem o guardado) e com o espaço entre eles */
  let fimFlut = -1, ultimo = null, fimFluxo = 0; const geoFig = geometriaFig();
  const topoCaixa = () => caixa.getBoundingClientRect().top;
  const out = [];
  try { for (let i = 0; i < corpo.blocos.length; i++) { GRADE = grade; out.push(umBloco(corpo.blocos[i], i)); yield i; } } finally { caixa.remove(); }
  function umBloco(b, i) {
    /* v0.6.172 (0.8.2a): fora da sombra de uma imagem, cada bloco é medido sozinho na caixa (com todos empilhados, cada medida
       fazia o navegador arrumar a caixa inteira de novo: num Word de 100 páginas, uns 3 segundos para abrir) */
    const novaFolha = (semSombra && semSombra.has(i)) || (caixa.firstChild && ((b.tipo === 'p' && /<w:pageBreakBefore(?:\s*\/|\s+w:val="(?:1|true|on)")/.test(b.pPr || '')) || (corpo.blocos[i - 1] && terminaEmQuebra(corpo.blocos[i - 1])))); /* v0.6.324 (D-265): a figura de uma folha não empurra o texto da folha seguinte */
    if (caixa.firstChild && (novaFolha || !(fimFlut > 0 && fimFluxo < fimFlut - 0.5))) { caixa.replaceChildren(); fimFlut = -1; fimFluxo = 0; }
    const flut = b.tipo === 'ilha' && b.nome === 'w:tbl' && !(ocultos && ocultos.has(i)) ? tabelaSolta(b, i) : null; if (flut) return flut;
    const yRelDe = yRel && yRel.size ? (bruto) => yRel.get(i + '|' + bruto) : null;
    const fluxo0 = fimFluxo, temFlut = b.tipo === 'p' && b.itens.some((it) => it.bruto && RE_FLUT.test(desenhoDe(it.bruto))) || (b.nome === 'w:sdt' && RE_FLUT.test(b.bruto));
    const naSombra = fimFlut > 0 && fimFluxo < fimFlut - 0.5;
    const r = medirBloco(b, i, temFlut || naSombra, yRelDe, naSombra && ultimo ? ultimo.depois || 0 : null);
    if (r && r.el && r.el.parentNode === caixa) {
      if (naSombra) guardarSombra(r.el, caixa, caixa.querySelectorAll('.dc-flut-fora, [data-solta]')); /* v0.6.322 (D-252): no papel o bloco fica sozinho */
      if (naSombra && r.tipo !== 'p') { const d = (r.el.getBoundingClientRect().top - topoCaixa() - fluxo0) / PX - (parseFloat(r.el.style.marginTop) || 0); r.desce = d > 0.5 ? d : 0; } /* v0.6.324 (D-276): a tabela que não cabe do lado da figura desce até o fim dela; a conta da folha não sabia */
      if (!(r.f && r.f.capitular)) fimFluxo = r.el.getBoundingClientRect().bottom - topoCaixa();
      if (temFlut) for (const fl of r.el.querySelectorAll('.dc-flut-fora')) fimFlut = Math.max(fimFlut, fl.getBoundingClientRect().bottom - topoCaixa() + parseFloat(fl.style.marginBottom || 0) * PX);
    }
    if (r && r.tipo === 'p' && r.f && r.f.capitular && r.el.parentNode === caixa) { r.el.setAttribute('data-solta', ''); const g = vaoAte(i); if (g > 0.1) r.el.style.marginTop = g + 'pt'; /* v0.6.155: a letra capitular flutua (não ocupa linha) e o parágrafo seguinte contorna */
      fimFlut = Math.max(fimFlut, r.el.getBoundingClientRect().bottom - topoCaixa());
      return { ...r, linhas: r.linhas.slice(0, 1).map((l) => ({ ...l, altura: 0 })), antes: 0, depois: 0, capitular: true, solta: { y: (r.el.getBoundingClientRect().top - topoCaixa() - fluxo0) / PX, alto: r.el.getBoundingClientRect().height / PX } };
    }
    if (r) ultimo = r;
    return r;
  }
  function vaoAte(i) { const prox = corpo.blocos[i + 1]; return Math.max(ultimo ? ultimo.depois || 0 : 0, prox && prox.tipo === 'p' ? E.paragrafo(prox.pPr, { semNumero: true }).p.antes || 0 : 0); } /* o espaço até o bloco seguinte, que é a âncora */
  /** v0.6.322: a tabela com o texto em volta (tabelaFlut.js): fica fora da linha e os blocos seguintes contornam. null: vai na linha, como as outras */
  function tabelaSolta(b, i) {
    const tp = lerTblp(b.bruto); if (!tp) return null; const col = larguraDe ? larguraDe(i) : largura, folha = presaNaFolha(tp), yF = folha && yRel ? yRel.get(i + '|tbl') : null;
    const t = desenharTabela(doc, b.bruto, E, col, { modo: opcoes.modo || 15, imagem }), larg = parseFloat(t.style.width) || col, x = xDaTabela(tp, larg, col, { ...geoFig, esq: pag.esq, dir: pag.dir, largura }, (opcoes.modo || 15) < 15 ? parseFloat((t.querySelector('td:not(.dc-vao-ini)') || t).style.paddingLeft) || 0 : 0);
    const vao = vaoAte(i), y = folha ? yF ?? 0 : vao + tp.y, { cheia } = ladoDoTexto(x, larg, col, tp.dist);
    if (cheia && y < vao + 20) return null; /* sem lugar do lado nem em cima: na linha ela também se divide entre as folhas */
    caixa.appendChild(t); ajustarPendentes(t); ajustarVerticais(t); const q = t.getBoundingClientRect(), alto = q.height / PX, corpoAlt = pag.altura - Math.max(pag.cima, 0) - Math.max(pag.baixo, 0);
    if (!alto || Math.max(0, y) + alto > corpoAlt) { t.remove(); return null; }
    if (E.fotografar) E.fotografar(b.bruto); const base = q.top, linhas = [...t.rows].map((tr) => { const k = tr.getBoundingClientRect(); return { topo: (k.top - base) / PX, altura: k.height / PX, texto: tr.textContent }; });
    t.setAttribute('data-solta', ''); const s = flutuar(t, tp, { y, larg, alto, col, x }); if (s.cima) t.before(calcoDeCima(doc, s)); s.y = (t.getBoundingClientRect().top - topoCaixa() - fimFluxo) / PX; fimFlut = Math.max(fimFlut, t.getBoundingClientRect().bottom - topoCaixa() + tp.dist.b * PX);
    return (ultimo = { i, tipo: 'tabela', el: t, linhas: [{ topo: 0, altura: 0, texto: linhas.map((l) => l.texto).join(' ') }], antes: 0, depois: ultimo ? ultimo.depois || 0 : 0, cab: 0, solta: { ...s, folha: folha ? tp : null, base: y - Math.max(0, s.y) } });
  }
  function medirBloco(b, i, semGuardado, yRelDe, depoisAnterior) { /* depoisAnterior: na sombra de uma imagem, o espaço entre os parágrafos entra na medida */
    if (b.tipo === 'ilha' && b.nome === 'w:sectPr') return null;
    if (ocultos && ocultos.has(i)) { if (b.tipo === 'p') { const f = E.paragrafo(b.pPr); if (formas) formas.set(i, f); } else if (b.nome === 'w:tbl' && E.fotografar) E.fotografar(b.bruto); return null; } /* v0.6.236: embaixo de um Título recolhido: não ocupa lugar (a numeração anda) */
    const w = larguraDe ? larguraDe(i) : largura, wk = larguraDe ? w + '|' : '';
    if (b.tipo === 'ilha' && b.nome === 'w:tbl') {
      const chave = cache && !semGuardado && 't' + modoRev() + wk + b.bruto; /* v0.6.145: o modo da revisão muda o que aparece */
      if (chave && cache.has(chave)) return { ...cache.get(chave), i };
      if (E.fotografar) E.fotografar(b.bruto);
      const t = desenharTabela(doc, b.bruto, E, w, { modo: opcoes.modo || 15, imagem });
      if (depoisAnterior != null) t.style.marginTop = depoisAnterior + 'pt';
      if (larguraDe) caixa.style.width = w + 'pt'; caixa.appendChild(t); ajustarPendentes(t); /* v0.6.324 (D-266): as tabulações de dentro da tabela, do sumário e dos controles também no papel */
      ajustarVerticais(t); /* v0.6.120 (D-93): texto em pé quebra na altura da linha */
      for (const pe of t.querySelectorAll('td .dc-p')) if (!pe.offsetHeight && pe.textContent.replace(/\u200b/g, '')) { pe.setAttribute('data-some', ''); pe.style.marginTop = '0'; pe.style.marginBottom = '0'; }
      const base = t.getBoundingClientRect().top, xTab = (t.getBoundingClientRect().left - caixa.getBoundingClientRect().left) / PX;
      const tops = [...t.rows].map((tr) => (tr.getBoundingClientRect().top - base) / PX), fimT = t.getBoundingClientRect().height / PX; if (tops.length) tops[0] = 0;
      const linhas = [...t.rows].map((tr, k) => ({ topo: tops[k], altura: (k + 1 < tops.length ? tops[k + 1] : fimT) - tops[k], texto: tr.textContent })); /* v0.6.324 (D-264): com o espaço entre as células e a borda de fora, que a soma das linhas não contava */
      if (larguraDe) caixa.style.width = largura + 'pt';
      for (const td of t.querySelectorAll('td[rowspan]')) { const tr = td.parentElement; if (tr.closest('table') !== t || td.rowSpan < 2) continue; const r0 = tr.rowIndex, c = alturaDoConteudo(td); let soma = 0; for (let q = r0 + 1; q < Math.min(linhas.length, r0 + td.rowSpan); q++) { soma += linhas[q - 1].altura; if (soma < c - 1) linhas[q].presa = true; else break; } }
      const cab = [...t.rows].findIndex((tr) => !tr.hasAttribute('data-cab')); /* v0.6.118: as linhas de cabeçalho que repetem (do alto, seguidas) */
      const m = { i, tipo: 'tabela', el: t, linhas, antes: 0, depois: 0, x: xTab, cab: cab < 0 ? 0 : cab, cortar: cortadora(doc, t, w) };
      if (chave) cache.set(chave, m);
      return m;
    }
    const f0 = b.tipo === 'p' ? E.paragrafo(b.pPr) : null; /* a numeração anda mesmo quando o parágrafo vem do guardado */
    const chave = cache && !textos && !semGuardado && b.tipo === 'p' ? wk + 'g' + GRADE + JSON.stringify([b.pPr, b.itens.map((x) => (x.tipo === 'texto' ? (x.rev ? [x.rPr, x.texto, x.rev.t, x.rev.autor, modoRev()] : [x.rPr, x.texto]) : /^<w:(?:ins|del)\b/.test(x.bruto) ? [x.bruto, modoRev()] : notaChave(x.bruto))), f0.p.marcador || '', f0.p.marcadorR || '', f0.p.marcadorJc || '']) + (f0.p.bordas ? '|' + bordaDe(corpo.blocos[i - 1]) + bordaDe(corpo.blocos[i + 1]) : '') : null; /* v0.6.155: a borda dos vizinhos muda o desenho */
    if (chave && cache.has(chave)) return { ...cache.get(chave), i, f: f0.p, r: f0.r };
    let el, f, fFim = null, juntas = null;
    let rl = null;
    const junta = b.tipo === 'p' && f0.p.bordas ? { cima: bordaDe(corpo.blocos[i - 1]) === JSON.stringify(f0.p.bordas), baixo: bordaDe(corpo.blocos[i + 1]) === JSON.stringify(f0.p.bordas) } : null; /* v0.6.155: a caixa do Word junta os parágrafos com a mesma borda */
    if (b.tipo === 'p') ({ el, f, rl } = desenharParagrafo(doc, { ...b, corpo: true, ...(junta ? { junta } : {}) }, E, undefined, imagem, f0, yRelDe));
    else { /* campo de bloco (w:sdt) e outras ilhas: os parágrafos de dentro, só para ver */
      if (b.nome !== 'w:sdt' && !/<w:(?:p|tbl)[ >\/]/.test(b.bruto) && !textoVisivel(b.bruto)) return null; /* v0.6.324 (D-259): a marca solta entre os parágrafos (fim de permissão, de indicador, de comentário) não é uma linha vazia */
      el = doc.createElement('div');
      if (E.fotografar) E.fotografar(b.bruto);
      const dentro = paragrafosDoBloco(b.bruto); /* v0.6.140: os itens da seção repetida */
      const fila = []; const ps = filhos(dentro).map((x) => (x.nome === 'w:tbl' ? { tabela: dentro.slice(x.ini, x.fim) } : lerParagrafo(dentro, x)));
      for (const p of ps.length ? ps : [{ pPr: '', itens: [{ tipo: 'texto', texto: textoVisivel(b.bruto), rPr: '' }] }]) { if (p.tabela) { if (E.fotografar) E.fotografar(p.tabela); const tb = desenharTabela(doc, p.tabela, E, w, { modo: opcoes.modo || 15, imagem }); fila.push({ el: tb }); el.appendChild(tb); continue; } const d = desenharParagrafo(doc, { ...p, tipo: 'p', corpo: 'bloco' }, E, undefined, imagem, null, yRelDe); f = f || d.f; fila.push(d); el.appendChild(d.el); }
      fFim = porEspacosNoBloco(fila, E.somaEspaco); juntas = fila.map((x) => x.f || null); if (fila.length > 1 && f) f = { ...f, manterLinhas: false, manterProx: false }; /* v0.6.325 (D-289): "manter linhas juntas" do título do sumário valia para o sumário todo, que pulava inteiro para a outra folha */
    }
    if (depoisAnterior != null) el.style.marginTop = Math.max(depoisAnterior, f.antes || 0) + 'pt';
    if (larguraDe && !(f && (f.capitular || f.moldura))) { el.style.width = w + 'pt'; el.style.boxSizing = 'border-box'; }
    caixa.appendChild(el); ajustarPendentes(el);
    if (b.tipo === 'p' && f.tabs && f.tabs.length) ajustarTabsDom(el, f); /* v0.6.155: as tabulações do parágrafo (com o texto já na caixa) */
    const marcadorLarg = b.tipo === 'p' ? larguraDoMarcador(el, f) : null;
    f = f || { antes: 0, depois: 0 };
    const linhas = b.tipo === 'p' ? linhasDe(doc, el, textos) : linhasDoBloco(doc, el, textos); if (juntas && juntas.length > 1) prenderLinhas(linhas, juntas, opcoes.viuvasPadrao ?? true);
    const m = { i, tipo: b.tipo === 'p' ? 'p' : 'bloco', el, f, r: f0 ? f0.r : null, rl, linhas, antes: f.antes || 0, depois: (fFim || f).depois || 0, ...(fFim ? { fFim } : {}), marcadorLarg, refs: refsDeNotas(doc, el, linhas), junta };
    if (chave) cache.set(chave, m);
    return m;
  }
  /* v0.6.105: parágrafo que termina numa quebra de página (Ctrl+Enter): o que vem depois começa na folha seguinte */
  for (const m of out) if (m && m.tipo === 'p') { m.quebraDepois = terminaEmQuebra(corpo.blocos[m.i]); m.quebraCol = terminaEmQuebra(corpo.blocos[m.i], 'column'); } /* v0.6.138: e a de coluna */
    else if (m && m.linhas.fim) { m.quebraDepois = m.linhas.fim === 'page'; m.quebraCol = m.linhas.fim === 'column'; }
  return out.filter(Boolean);
}

/* v0.6.112: número maior que o recuo pendurado ("Etapa II:", "1.a.1."): como no Word, o texto pula para a próxima parada
   de tabulação padrão (a cada 36 pt da margem), em vez de encostar no número. Devolve a largura nova da caixa do número (pt) ou null. */
const TAB_PADRAO = 36;
function larguraDoMarcador(el, f) {
  if (!f || !f.marcador) return null;
  const mk = el.querySelector(':scope > [data-marcador]'), t = mk && mk.firstChild;
  if (!t) return null;
  const w = t.offsetWidth / PX, x0 = (f.esq || 0) + (f.primeira || 0);
  const fim = x0 + (f.marcadorJc === 'center' ? w / 2 : f.marcadorJc === 'right' ? 0 : w);
  if (fim <= (f.esq || 0) + 0.5) return null;
  const inicio = (Math.floor(fim / TAB_PADRAO) + 1) * TAB_PADRAO;
  const larg = Math.round((inicio - x0) * 100) / 100;
  mk.style.minWidth = larg + 'pt';
  return larg;
}

const QUEBRA = { page: /<w:br\b[^>]*w:type="page"/, column: /<w:br\b[^>]*w:type="column"/ };
const temConteudo = (it) => (it.tipo === 'texto' ? !!it.texto : !!it.texto || /<w:t[ >]|<wp:inline\b/.test(it.bruto)), ultimaQuebra = (itens, tipo) => { let k = -1; itens.forEach((it, i) => { if (it.tipo === 'ilha' && QUEBRA[tipo].test(it.bruto)) k = i; }); return k; };
export function terminaEmQuebra(b, tipo = 'page') {
  if (!b || b.tipo !== 'p') return false;
  const k = ultimaQuebra(b.itens, tipo); return k >= 0 && !b.itens.slice(k + 1).some(temConteudo);
}
const SEM_MEIO = new Map();
/** v0.6.319 (D-248): as quebras de página e de coluna com texto (ou outra quebra) depois delas no mesmo parágrafo: índice do item → 'page' ou 'column'.
    O Word põe a quebra no começo do parágrafo quando se aperta Ctrl+Enter antes do texto; aqui ela não fazia nada */
export function quebrasNoMeio(itens) {
  if (!itens.some((it) => it.tipo === 'ilha' && /w:type="(?:page|column)"/.test(it.bruto))) return SEM_MEIO; const out = new Map(); let depois = false;
  for (let i = itens.length - 1; i >= 0; i--) { const it = itens[i], t = it.tipo === 'ilha' && !it.texto ? (QUEBRA.page.test(it.bruto) ? 'page' : QUEBRA.column.test(it.bruto) ? 'column' : '') : ''; if (t) { if (depois) out.set(i, t); depois = true; } else if (temConteudo(it)) depois = true; }
  return out;
}
/** até que linha vai o pedaço que começa em i: a próxima quebra dentro do bloco, ou o fim. Sem colunas, a quebra de coluna no meio do parágrafo só muda de linha */
export const fimDoTrecho = (linhas, i, colunas = false) => { for (let q = i + 1; q < linhas.length; q++) if (linhas[q].quebra === 'page' || (colunas && linhas[q].quebra)) return q; return linhas.length; };

/** v0.6.324 (D-274): a célula mesclada para baixo com texto mais alto que as linhas que ficaram nesta folha perdia o resto no papel: as linhas dela vão juntas para a folha seguinte */
/** v0.6.325 (D-289): dentro de um controle cada parágrafo tem a regra dele: manter com o próximo, manter linhas juntas, órfãs e viúvas */
export function prenderLinhas(linhas, fs, viuvasPadrao = true) {
  const quantas = new Map(); for (const l of linhas) quantas.set(l.filho, (quantas.get(l.filho) || 0) + 1);
  for (const l of linhas) { const f = fs[l.filho], a = fs[l.filho - 1], n = quantas.get(l.filho); if (l.sub === 0 ? a && a.manterProx : f && (f.manterLinhas || ((f.viuvas ?? viuvasPadrao) && (l.sub === 1 || l.sub === n - 1)))) l.presa = true; }
}
export function semPartirJuntas(linhas, i, n) { let k = n; while (k > 0 && linhas[i + k] && linhas[i + k].presa) k--; return k; }
/** distribui as linhas nas folhas. opcoes.antesNoTopo: o Word tira o espaço antes no alto da folha? */
export function paginar(medidas, alturaCorpo, opcoes = {}) {
  /* regras medidas no Word (WordCraft, layout-parity.md e flow.rs, MIT/Apache):
     - entre dois parágrafos vale o MAIOR entre o espaço depois e o espaço antes (a soma só com doNotUseHTMLParagraphAutoSpacing);
     - espaçamento contextual: entre parágrafos do mesmo estilo, cada lado marcado some;
     - no alto de uma folha por quebra natural, o espaço antes continua, menos o espaço depois que ficou na folha anterior;
       depois de "quebra de página antes" (modo 15 em diante) não há espaço antes;
     - controle de linhas órfãs e viúvas vale quando o arquivo não diz nada (o Word liga por padrão). */
  const { somar = false, modo = 15, viuvasPadrao = true } = opcoes;
  const folhas = [[]];
  let y = 0, ant = null, quebrou = false, soltas = [];
  const porSoltas = (g = 0) => { for (const t of soltas) folha().push({ bloco: t.i, de: 0, ate: 1, y: y + (t.capitular ? t.solta.y : 0), vao: t.capitular ? g : 0, solta: true }); soltas = []; }, altoSoltas = () => soltas.reduce((h, t) => Math.max(h, t.solta.y + t.solta.alto), 0); /* v0.6.322 */
  /* v0.6.148 (0.7.6a): as notas de rodapé tomam o pé da folha onde está a marca delas (altura de cada nota + o traço de separação) */
  const nota = opcoes.alturaNota || null, SEP = opcoes.alturaSeparador || 0;
  let reserva = 0;
  const notasEm = (m, de, ate) => (nota && m.refs ? m.refs.filter((r) => r.t === 'f' && r.linha >= de && r.linha < ate).reduce((s, r) => s + (nota(r.id) || 0), 0) : 0);
  const reservaCom = (extra) => (reserva + extra > 0 ? reserva + extra + (reserva === 0 ? SEP : 0) : 0);
  const nova = () => { folhas.push([]); y = 0; reserva = 0; };
  const folha = () => folhas[folhas.length - 1];
  const vao = (m, a) => {
    if (!a) return m.f && m.f.antesAuto ? 0 : m.antes;
    const { antes, depois } = ladosDe(a, m); /* v0.6.325: contextual e automático (espacos.js) */
    if (y === 0) return quebrou && modo >= 15 ? 0 : Math.max(0, antes - (somar ? 0 : depois));
    return somar ? antes + depois : Math.max(antes, depois);
  };
  const total = (m) => m.linhas.slice(0, fimDoTrecho(m.linhas, 0)).reduce((s, l) => s + l.altura, 0);
  for (let k = 0; k < medidas.length; k++) {
    let m = medidas[k]; const f = m.f || {};
    quebrou = false;
    if (m.tipo === 'p' && !m.linhas.length && !m.quebraDepois && !m.quebraCol) continue; /* v0.6.324 (D-259): todo oculto: nem o espaço dele conta */
    if (m.solta) { soltas.push(m); continue; } /* v0.6.322: entra na folha do parágrafo seguinte (a âncora dela) */
    if (ant && ant.quebraDepois) { if (y > 0 || folha().length) nova(); quebrou = true; }
    if (f.quebraAntes && y > 0) { nova(); quebrou = true; }
    if (soltas.length && y > 0 && y + altoSoltas() > alturaCorpo) nova(); /* v0.6.322: a tabela solta vai com o parágrafo dela para a folha seguinte */
    let g = vao(m, ant) + (y > 0 && m.desce || 0);
    const tudo = g + total(m);
    /* manter com o próximo: este parágrafo inteiro + a 1ª linha do próximo na mesma folha */
    if (f.manterProx && medidas[k + 1] && y > 0 && fimDoTrecho(m.linhas, 0) === m.linhas.length) {
      const p2 = medidas[k + 1], L = ladosDe(m, p2), g2 = somar ? L.depois + L.antes : Math.max(L.depois, L.antes);
      /* o próximo só começa nesta folha se couber o mínimo dele: com órfãs e viúvas, 2 linhas (e inteiro se tiver até 3) */
      const L2 = p2.linhas.length, min = p2.tipo === 'p' && (p2.f?.viuvas ?? viuvasPadrao) ? (L2 <= 3 ? L2 : 2) : 1;
      const precisa = p2.linhas.slice(0, min).reduce((s2, l) => s2 + l.altura, 0);
      if (y + tudo + g2 + precisa > alturaCorpo && tudo <= alturaCorpo) { nova(); g = vao(m, ant); }
    }
    if ((f.manterLinhas || m.tipo === 'tabela' && false) && y > 0 && y + g + total(m) > alturaCorpo) { nova(); g = vao(m, ant); }
    let i = 0, movido = false; porSoltas(g);
    y += g;
    let L = m.linhas.length;
    /* v0.6.118: tabela com "Repetir Linhas de Cabeçalho": no alto de cada folha seguinte, as linhas de cabeçalho de novo */
    const nCab = m.tipo === 'tabela' && m.cab && m.cab < L ? m.cab : 0, altCab = nCab ? m.linhas.slice(0, nCab).reduce((s2, l) => s2 + l.altura, 0) : 0;
    while (i < L) {
      let cabAqui = 0;
      if (nCab && i >= nCab && y === 0 && altCab < alturaCorpo / 2) { cabAqui = altCab; y = altCab; }
      let h = y, j = i, ex = 0, F = fimDoTrecho(m.linhas, i);
      while (j < F && h + m.linhas[j].altura + reservaCom(ex + notasEm(m, j, j + 1)) <= alturaCorpo + 0.01) { h += m.linhas[j].altura; ex += notasEm(m, j, j + 1); j++; }
      let n = j - i;
      const resto = F - i;
      if ((f.viuvas ?? viuvasPadrao) && m.tipo === 'p' && n < resto) {
        if (n === 1 && i === 0 && resto > 1) n = 0; /* órfã: 1 linha sozinha no pé da folha */
        else if (resto - n === 1 && n > 1) n -= 1; /* viúva: 1 linha sozinha no alto da folha seguinte */
      }
      if (m.tipo !== 'p' && i + n < L) n = semPartirJuntas(m.linhas, i, n);
      if (i + n < L && m.tipo === 'tabela' && !m.linhas[i + n].presa) { const m2 = dividirLinha(medidas, k, i + n, alturaCorpo - h - reservaCom(ex), nCab); if (m2) { m = m2; L = F = m.linhas.length; n += 1; } }
      if (n === 0 && y === cabAqui) n = Math.max(1, j - i); /* não cabe nem numa folha vazia: vai assim mesmo */
      if (n > 0) {
        /* o 1º pedaço que foi parar no alto de uma folha nova não leva o espaço antes (como o LibreOffice; o Word pode deixar parte:
           conferir no Word de verdade) */
        folha().push({ bloco: m.i, de: i, ate: i + n, y, vao: i === 0 ? (movido ? 0 : g) : 0, ...(cabAqui ? { cab: nCab, altCab: cabAqui } : {}) });
        y += m.linhas.slice(i, i + n).reduce((s2, l) => s2 + l.altura, 0);
        reserva += notasEm(m, i, i + n);
        i += n;
      }
      if (i < L) { nova(); if (i === 0) movido = true; }
    }
    ant = m;
  }
  porSoltas();
  /* v0.6.157: Alinhamento vertical da página (Configurar Página › Layout): centralizado ou embaixo empurra o que está na folha */
  if (opcoes.vAlign === 'center' || opcoes.vAlign === 'bottom' || opcoes.vAlign === 'both') {
    const alto = (p) => { const m = medidas.find((x) => x.i === p.bloco); return m ? m.linhas.slice(p.de, p.ate).reduce((s2, l) => s2 + l.altura, 0) : 0; };
    for (const fl of folhas) {
      if (!fl.length) continue;
      const u = fl[fl.length - 1], usado = (u.y || 0) + alto(u), sobra = Math.max(0, alturaCorpo - usado), d = opcoes.vAlign === 'center' ? sobra / 2 : sobra;
      if (d < 0.5) continue;
      if (opcoes.vAlign === 'both') { if (fl.length < 2) continue; const cada = sobra / (fl.length - 1); fl.forEach((p, i) => { if (i) { p.vao = (p.vao || 0) + cada; p.y = (p.y || 0) + cada * i; } }); continue; } /* justificado: a sobra entre os parágrafos */
      fl[0].vao = (fl[0].vao || 0) + d;
      for (const p of fl) p.y = (p.y || 0) + d;
    }
  }
  return folhas;
}

/** cabeçalho e rodapé (word/header1.xml e footer1.xml) → blocos do modelo */
export function lerCabecalho(xml) {
  if (!xml) return [];
  const raiz = filhos(xml).find((f) => f.nome === 'w:hdr' || f.nome === 'w:ftr');
  return raiz ? filhos(xml, raiz.dentroIni, raiz.dentroFim).map((f) => (f.nome === 'w:p' ? lerParagrafo(xml, f) : { tipo: 'ilha', nome: f.nome, bruto: xml.slice(f.ini, f.fim) })) : [];
}

export { lerPagina, PX };
