/* Vértice Docs · Documento (prova 1, 02/12/2026): reparte o texto em folhas, como o Word.
   1. desenha cada parágrafo fora da tela, já com a largura da página, e mede as linhas que o navegador formou;
   2. distribui as linhas nas folhas: espaço antes e depois, "manter com o próximo", "manter linhas juntas",
      linhas órfãs e viúvas, quebra de página antes; tabela quebra entre linhas da tabela;
   3. monta as folhas para ver: cabeçalho, corpo e rodapé, com o número da página.
   Só roda no navegador (precisa medir). As medidas são em pt; 1 pt = 4/3 px. */
import { familiaCss, lerPagina } from './estilos.js';
import { filhos, textoVisivel } from './docx/xmlBruto.js';
import { lerParagrafo } from './docx/lerDocx.js';

const PX = 4 / 3;
const alturaNormal = new Map();
/** altura de uma linha "simples" da fonte (o que o Word chama de espaçamento 1,0), em pt */
function linhaSimples(doc, fonte, pt) {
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

function estiloTrecho(el, r) {
  el.style.fontFamily = familiaCss(r.fonte);
  el.style.fontSize = r.pt + 'pt';
  if (r.negrito) el.style.fontWeight = '700';
  if (r.italico) el.style.fontStyle = 'italic';
  if (r.sublinhado) el.style.textDecoration = 'underline';
  if (r.cor) el.style.color = r.cor;
  if (r.caps) el.style.textTransform = 'uppercase';
}

/** desenha um parágrafo do modelo; numero(): o número da página, para o campo PAGE */
export function desenharParagrafo(doc, p, E, numero = () => '1') {
  const { p: f, r } = E.paragrafo(p.pPr);
  const el = doc.createElement('div');
  el.className = 'dc-p';
  const lh = f.linha.tipo === 'auto' ? linhaSimples(doc, r.fonte, r.pt) * f.linha.mult : f.linha.pt;
  el.style.cssText = `margin:0;white-space:pre-wrap;tab-size:36pt;overflow-wrap:break-word;padding-left:${f.esq}pt;padding-right:${f.dir || 0}pt;text-indent:${f.primeira || 0}pt;line-height:${f.linha.tipo === 'minima' ? 'normal' : lh + 'pt'};text-align:${{ both: 'justify', center: 'center', right: 'right', end: 'right' }[f.alin] || 'left'}`;
  estiloTrecho(el, r);
  if (f.marcador) { const m = doc.createElement('span'); m.textContent = f.marcador; m.style.cssText = `display:inline-block;min-width:${-(f.primeira || 0)}pt;text-indent:0`; el.appendChild(m); }
  for (const it of p.itens) {
    if (it.tipo === 'texto') { const s = doc.createElement('span'); s.textContent = it.texto; estiloTrecho(s, E.trecho(r, it.rPr)); el.appendChild(s); continue; }
    const ext = /<wp:extent cx="(\d+)" cy="(\d+)"/.exec(it.bruto);
    if (ext) { const b = doc.createElement('span'); b.className = 'dc-img'; b.style.cssText = `display:inline-block;vertical-align:baseline;width:${ext[1] / 12700}pt;height:${ext[2] / 12700}pt;background:#c87828`; el.appendChild(b); continue; }
    const s = doc.createElement('span');
    s.textContent = /w:instr="\s*PAGE\b/.test(it.bruto) ? numero() : it.texto;
    if (it.nome === 'w:hyperlink') s.style.textDecoration = 'underline';
    el.appendChild(s);
  }
  if (!el.textContent) el.appendChild(doc.createTextNode('​'));
  return { el, f, r };
}

/** tabela (ilha) desenhada só para ver e medir: linhas, células e o texto de cada parágrafo */
export function desenharTabela(doc, bruto, E, larguraPt) {
  const t = doc.createElement('table');
  t.style.cssText = `border-collapse:collapse;table-layout:fixed;width:${larguraPt}pt`;
  const tbl = filhos(bruto)[0];
  for (const tr of filhos(bruto, tbl.dentroIni, tbl.dentroFim).filter((x) => x.nome === 'w:tr')) {
    const linha = doc.createElement('tr');
    for (const tc of filhos(bruto, tr.dentroIni, tr.dentroFim).filter((x) => x.nome === 'w:tc')) {
      const xml = bruto.slice(tc.ini, tc.fim);
      if (/<w:vMerge\/>|<w:vMerge w:val="continue"/.test(xml)) { const td0 = doc.createElement('td'); td0.style.cssText = 'border:0.5pt solid #000;padding:0 5.4pt'; linha.appendChild(td0); continue; }
      const td = doc.createElement('td');
      const w = /<w:tcW w:w="(\d+)" w:type="dxa"/.exec(xml);
      if (w) td.style.width = w[1] / 20 + 'pt';
      td.style.cssText += ';border:0.5pt solid #000;padding:0 5.4pt;vertical-align:top';
      for (const p of filhos(bruto, tc.dentroIni, tc.dentroFim).filter((x) => x.nome === 'w:p')) {
        const pp = lerParagrafo(bruto, p);
        const tem = /w:pStyle/.test(pp.pPr);
        const { el } = desenharParagrafo(doc, { ...pp, pPr: tem ? pp.pPr : pp.pPr.replace('<w:pPr>', '<w:pPr><w:pStyle w:val="TableGrid"/>') || '<w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>' }, E);
        if (!tem) { el.style.lineHeight = linhaSimples(doc, 'Liberation Sans', 11) + 'pt'; }
        td.appendChild(el);
      }
      linha.appendChild(td);
    }
    t.appendChild(linha);
  }
  return t;
}

/** linhas de um elemento desenhado: [{ topo, altura, texto }] (pt, relativos ao elemento) */
function linhasDe(doc, el) {
  const base = el.getBoundingClientRect().top;
  const r = doc.createRange(), tops = [];
  const w = doc.createTreeWalker(el, 4);
  let n;
  while ((n = w.nextNode())) {
    for (let i = 0; i < n.data.length; i++) {
      r.setStart(n, i); r.setEnd(n, i + 1);
      const q = r.getClientRects()[0];
      if (!q) continue;
      const topo = Math.round((q.top - base) / PX * 10) / 10;
      let l = tops.find((x) => Math.abs(x.y - topo) < 2);
      if (!l) { l = { y: topo, texto: '' }; tops.push(l); }
      l.texto += n.data[i];
    }
  }
  for (const img of el.querySelectorAll('.dc-img')) { const q = img.getBoundingClientRect(); const y = Math.round((q.top - base) / PX * 10) / 10; if (!tops.some((x) => Math.abs(x.y - y) < 2)) tops.push({ y, texto: '' }); }
  tops.sort((a, b) => a.y - b.y);
  const alt = el.getBoundingClientRect().height / PX;
  return tops.map((l, i) => ({ topo: i ? l.y : 0, altura: (i + 1 < tops.length ? tops[i + 1].y : alt) - (i ? l.y : 0), texto: l.texto.replace(/​/g, '') }));
}

/** mede todos os blocos com a largura do corpo da página. */
export function medir(doc, corpo, E, pag) {
  const largura = pag.largura - pag.esq - pag.dir;
  const caixa = doc.createElement('div');
  caixa.style.cssText = `position:absolute;left:-10000px;top:0;width:${largura}pt`;
  doc.body.appendChild(caixa);
  const out = corpo.blocos.map((b, i) => {
    if (b.tipo === 'ilha' && b.nome === 'w:sectPr') return null;
    if (b.tipo === 'ilha' && b.nome === 'w:tbl') {
      const t = desenharTabela(doc, b.bruto, E, largura); caixa.appendChild(t);
      const base = t.getBoundingClientRect().top;
      const linhas = [...t.rows].map((tr) => { const q = tr.getBoundingClientRect(); return { topo: (q.top - base) / PX, altura: q.height / PX, texto: tr.textContent }; });
      return { i, tipo: 'tabela', el: t, linhas, antes: 0, depois: 0, unir: false };
    }
    let el, f;
    if (b.tipo === 'p') ({ el, f } = desenharParagrafo(doc, b, E));
    else { /* campo de bloco (w:sdt) e outras ilhas: os parágrafos de dentro, só para ver */
      el = doc.createElement('div');
      const dentro = (/<w:sdtContent>([\s\S]*)<\/w:sdtContent>/.exec(b.bruto) || [])[1] || '';
      const ps = filhos(dentro).filter((x) => x.nome === 'w:p').map((x) => lerParagrafo(dentro, x));
      for (const p of ps.length ? ps : [{ pPr: '', itens: [{ tipo: 'texto', texto: textoVisivel(b.bruto), rPr: '' }] }]) { const d = desenharParagrafo(doc, p, E); f = f || d.f; el.appendChild(d.el); }
    }
    caixa.appendChild(el);
    return { i, tipo: 'p', el, f, linhas: linhasDe(doc, el), antes: f.antes || 0, depois: f.depois || 0 };
  });
  caixa.remove();
  return out.filter(Boolean);
}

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
  let y = 0, ant = null, quebrou = false;
  const nova = () => { folhas.push([]); y = 0; };
  const folha = () => folhas[folhas.length - 1];
  const vao = (m, a) => {
    let antes = m.antes, depois = a ? a.depois : 0;
    if (!a) return antes;
    const mesmo = a.f && m.f && a.f.estilo === m.f.estilo;
    if (mesmo && a.f.contextual) depois = 0;
    if (mesmo && m.f.contextual) antes = 0;
    if (y === 0) return quebrou && modo >= 15 ? 0 : Math.max(0, antes - (somar ? 0 : depois));
    return somar ? antes + depois : Math.max(antes, depois);
  };
  const total = (m) => m.linhas.reduce((s, l) => s + l.altura, 0);
  for (let k = 0; k < medidas.length; k++) {
    const m = medidas[k], f = m.f || {};
    quebrou = false;
    if (f.quebraAntes && y > 0) { nova(); quebrou = true; }
    let g = vao(m, ant);
    const tudo = g + total(m);
    /* manter com o próximo: este parágrafo inteiro + a 1ª linha do próximo na mesma folha */
    if (f.manterProx && medidas[k + 1] && y > 0) {
      const p2 = medidas[k + 1], g2 = somar ? m.depois + p2.antes : Math.max(m.depois, p2.antes);
      /* o próximo só começa nesta folha se couber o mínimo dele: com órfãs e viúvas, 2 linhas (e inteiro se tiver até 3) */
      const L2 = p2.linhas.length, min = p2.tipo === 'p' && (p2.f?.viuvas ?? viuvasPadrao) ? (L2 <= 3 ? L2 : 2) : 1;
      const precisa = p2.linhas.slice(0, min).reduce((s2, l) => s2 + l.altura, 0);
      if (y + tudo + g2 + precisa > alturaCorpo && tudo <= alturaCorpo) { nova(); g = vao(m, ant); }
    }
    if ((f.manterLinhas || m.tipo === 'tabela' && false) && y > 0 && y + g + total(m) > alturaCorpo) { nova(); g = vao(m, ant); }
    let i = 0;
    y += g;
    const L = m.linhas.length;
    while (i < L) {
      let h = y, j = i;
      while (j < L && h + m.linhas[j].altura <= alturaCorpo + 0.01) { h += m.linhas[j].altura; j++; }
      let n = j - i;
      const resto = L - i;
      if ((f.viuvas ?? viuvasPadrao) && m.tipo === 'p' && n < resto) {
        if (n === 1 && i === 0 && resto > 1) n = 0; /* órfã: 1 linha sozinha no pé da folha */
        else if (resto - n === 1 && n > 1) n -= 1; /* viúva: 1 linha sozinha no alto da folha seguinte */
      }
      if (n === 0 && y === 0) n = Math.max(1, j - i); /* não cabe nem numa folha vazia: vai assim mesmo */
      if (n > 0) {
        folha().push({ bloco: m.i, de: i, ate: i + n, y, vao: i === 0 ? g : 0 });
        y += m.linhas.slice(i, i + n).reduce((s2, l) => s2 + l.altura, 0);
        i += n;
      }
      if (i < L) nova();
    }
    ant = m;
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
