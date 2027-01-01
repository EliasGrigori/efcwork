/* Vértice Docs · Documento (v0.6.113, 1ª parte da v0.7.1): a tabela do Word passa a ser editável.
   Antes (v0.6.104 a v0.6.112) a tabela era uma "ilha": desenhada só para ver e gravada igual.
   Agora ela vira nós do ProseMirror (tabela › linha › célula › parágrafos), guardando o XML de cada parte que o editor
   não mexe (tblPr, tblGrid, trPr, tcPr). Ao gravar, volta a ser uma ilha com o XML da tabela:
   - se nada mudou, o XML original, letra por letra;
   - se mudou, montado de novo com as mesmas peças e só os parágrafos tocados refeitos (paragrafoXml).
   O resto do Documento (medida, páginas, impressão, .docx, guardar no aparelho) continua vendo uma ilha de tabela.
   Tabela com algo que o editor não sabe pôr no lugar (marcador entre linhas, célula sem parágrafo) continua ilha. */
import { TextSelection } from 'prosemirror-state';
import { filhos, textoVisivel, semCaixa, ehCaixa, pedacosFecham } from './docx/xmlBruto.js';
import { lerParagrafo, assinatura } from './docx/lerDocx.js';
import { paragrafoXml } from './docx/gravarDocx.js';

/** o que pode ficar antes da 1ª linha (tblPr, tblGrid) e antes da 1ª célula (trPr, tblPrEx) */
const CABECA_TBL = new Set(['w:tblPr', 'w:tblGrid']);
const CABECA_TR = new Set(['w:trPr', 'w:tblPrEx']);
export const CAIXAS = new Set(['doc', 'tabela', 'linha', 'celula']); /* nós que guardam blocos (para achar os parágrafos dentro) */

/** larguras da grade (pt), do tblGrid */
/** v0.6.324 (D-283): sem a grade de antes, guardada pelo Controlar Alterações (w:tblGridChange): contava as colunas em dobro */
export const semGradeVelha = (xml) => (xml && xml.includes('<w:tblGridChange') ? xml.replace(/<w:tblGridChange\b[^>]*>[\s\S]*?<\/w:tblGridChange>/g, '') : xml || '');
export const gradeDe = (xml) => [...semGradeVelha(xml).matchAll(/<w:gridCol\b[^>]*w:w="(\d+)"/g)].map((m) => Number(m[1]) / 20);

/** lê a tabela (XML de um w:tbl) num desenho que o editor sabe montar; null = fica ilha */
export function lerTabela(bruto) {
  const tbl = filhos(bruto)[0];
  if (!tbl || tbl.nome !== 'w:tbl' || tbl.vazio) return null;
  const fs = filhos(bruto, tbl.dentroIni, tbl.dentroFim);
  const cab = fs.filter((f) => CABECA_TBL.has(f.nome)), aposCab = cab.length ? cab[cab.length - 1].fim : tbl.dentroIni;
  if (fs.some((f) => f.ini >= aposCab && f.nome !== 'w:tr' && !ehCaixa(f.nome))) return null; /* marcador solto entre as linhas: fica ilha */
  const trs = semCaixa(bruto, aposCab, tbl.dentroFim, 'w:tr'); /* v0.6.263: também as linhas dentro de controle, e com marcador entre elas */
  if (!trs.length || trs.some((f) => f.vazio)) return null;
  const linhas = [];
  for (const tr of trs) {
    const ft = filhos(bruto, tr.dentroIni, tr.dentroFim);
    const cabL = ft.filter((f) => CABECA_TR.has(f.nome)), apos = cabL.length ? cabL[cabL.length - 1].fim : tr.dentroIni;
    if (ft.some((f) => f.ini >= apos && f.nome !== 'w:tc' && !ehCaixa(f.nome))) return null;
    const tcs = semCaixa(bruto, apos, tr.dentroFim, 'w:tc');
    if (!tcs.length || tcs.some((f) => f.vazio)) return null;
    const celulas = [];
    for (const tc of tcs) {
      const fc = filhos(bruto, tc.dentroIni, tc.dentroFim);
      const temPr = fc[0] && fc[0].nome === 'w:tcPr';
      const dentro = fc.slice(temPr ? 1 : 0);
      if (!dentro.length) return null;
      celulas.push({
        abre: tc.abre, antes: tc.antes, fim: tc.fecho, cabeca: temPr ? bruto.slice(fc[0].ini, fc[0].fim) : '',
        blocos: dentro.map((f) => (f.nome === 'w:p' ? lerParagrafo(bruto, f) : { tipo: 'ilha', nome: f.nome, bruto: bruto.slice(f.ini, f.fim), texto: textoVisivel(bruto.slice(f.ini, f.fim)) })),
      });
    }
    linhas.push({ abre: tr.abre, antes: tr.antes, fim: tr.fecho, cabeca: bruto.slice(tr.dentroIni, apos), celulas });
  }
  return { abre: tbl.abre, cabeca: bruto.slice(tbl.dentroIni, aposCab), linhas };
}

/** a "impressão digital" da tabela, para saber se algo mudou */
const assinDe = (t) => JSON.stringify([t.abre, t.cabeca, t.linhas.map((l) => [l.abre, l.cabeca, l.antes || '', l.fim || '', l.celulas.map((c) => [c.abre, c.cabeca, c.antes || '', c.fim || '', c.blocos.map((b) => (b.tipo === 'p' ? [b.abre, assinatura(b.pPr, b.itens)] : b.bruto))])])]);

/** XML da tabela a partir do desenho (parágrafo sem mudança sai com o XML original) */
export function tabelaXml(t) {
  /* v0.6.263: as caixas em volta das linhas e das células voltam; se uma linha apagada levou metade de uma, ficam só as linhas (o texto não se perde) */
  const comCaixa = (l) => (pedacosFecham(l.flatMap((x) => [x.antes || '', x.fim || ''])) ? (x, m) => (x.antes || '') + m + (x.fim || '') : (x, m) => m);
  const naLinha = comCaixa(t.linhas), cel = (c) => c.abre + c.cabeca + c.blocos.map((b) => (b.tipo === 'p' ? paragrafoXml(b) : b.bruto)).join('') + (c.blocos.length && c.blocos[c.blocos.length - 1].nome === 'w:tbl' ? '<w:p/>' : '') + '</w:tc>'; /* o Word exige um parágrafo no fim da célula */
  return t.abre + t.cabeca + t.linhas.map((l) => { const naCel = comCaixa(l.celulas); return naLinha(l, l.abre + l.cabeca + l.celulas.map((c) => naCel(c, cel(c))).join('') + '</w:tr>'); }).join('') + '</w:tbl>';
}

/** ilha de tabela → nó tabela do ProseMirror (ou null, se fica ilha). paragrafo(b): o nó de um parágrafo do modelo */
const FUNDO = 24; /* v0.6.263: tabela dentro de tabela além disto fica guardada como veio (um arquivo com 5 mil, uma dentro da outra, travava) */
export function tabelaParaPm(b, s, paragrafo, nivel = 0) {
  const t = nivel < FUNDO && lerTabela(b.bruto);
  if (!t) return null;
  const blocoPm = (x) => (x.tipo === 'p' ? paragrafo(x) : (x.nome === 'w:tbl' && tabelaParaPm(x, s, paragrafo, nivel + 1)) || s.nodes.ilhaBloco.create({ bruto: x.bruto, nome: x.nome, texto: x.texto }));
  const linhas = t.linhas.map((l) => s.nodes.linha.create({ abre: l.abre, cabeca: l.cabeca, antes: l.antes || '', fim: l.fim || '' },
    l.celulas.map((c) => s.nodes.celula.create({ abre: c.abre, cabeca: c.cabeca, antes: c.antes || '', fim: c.fim || '' }, c.blocos.map(blocoPm)))));
  return s.nodes.tabela.create({ abre: t.abre, cabeca: t.cabeca, bruto: b.bruto, assin: assinDe(t) }, linhas);
}

/** nó tabela → ilha de tabela do modelo. paragrafo(n): o bloco do modelo de um nó parágrafo */
export function tabelaDePm(n, paragrafo) {
  const t = { abre: n.attrs.abre, cabeca: n.attrs.cabeca, linhas: [] };
  n.forEach((l) => {
    const celulas = [];
    l.forEach((c) => {
      const blocos = [];
      c.forEach((x) => blocos.push(x.type.name === 'paragrafo' ? paragrafo(x) : x.type.name === 'tabela' ? tabelaDePm(x, paragrafo) : { tipo: 'ilha', nome: x.attrs.nome, bruto: x.attrs.bruto, texto: x.attrs.texto }));
      celulas.push({ abre: c.attrs.abre, cabeca: c.attrs.cabeca, antes: c.attrs.antes, fim: c.attrs.fim, blocos });
    });
    t.linhas.push({ abre: l.attrs.abre, cabeca: l.attrs.cabeca, antes: l.attrs.antes, fim: l.attrs.fim, celulas });
  });
  const bruto = n.attrs.bruto && assinDe(t) === n.attrs.assin ? n.attrs.bruto : tabelaXml(t);
  return { tipo: 'ilha', nome: 'w:tbl', bruto, texto: textoVisivel(bruto) };
}

/* ---------- tabela nova (Inserir › Tabela) ---------- */
const LOOK = '<w:tblLook w:val="04A0" w:firstRow="1" w:lastRow="0" w:firstColumn="1" w:lastColumn="0" w:noHBand="0" w:noVBand="1"/>';
/** XML de uma tabela nova como a do Word: colunas iguais na largura do texto, "Tabela com Grade" e um parágrafo vazio por célula */
export function novaTabelaXml(colunas, linhas, larguraPt, estilo = 'Tabelacomgrade', pPr = '') {
  const w = Math.max(1, Math.floor(larguraPt * 20 / colunas));
  const cel = `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/></w:tcPr><w:p>${pPr}</w:p></w:tc>`;
  return `<w:tbl><w:tblPr>${estilo ? `<w:tblStyle w:val="${estilo}"/>` : ''}<w:tblW w:w="0" w:type="auto"/>${LOOK}</w:tblPr>`
    + `<w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(colunas)}</w:tblGrid>` + `<w:tr>${cel.repeat(colunas)}</w:tr>`.repeat(linhas) + '</w:tbl>';
}

/** o estilo "Tabela com Grade" do Word (Table Grid): bordas simples em tudo, sem espaço depois dos parágrafos */
export function garantirTabelaComGrade(stylesXml) {
  const achado = /<w:style\b[^>]*w:type="table"[^>]*w:styleId="([^"]+)"[^>]*>(?:(?!<\/w:style>)[\s\S])*?<w:name w:val="(?:Table Grid|Tabela com grade)"\/>/i.exec(stylesXml || '');
  if (achado) return { id: achado[1], xml: stylesXml };
  if (!stylesXml || !/<\/w:styles>/.test(stylesXml)) return { id: null, xml: stylesXml };
  const lado = (n) => `<w:${n} w:val="single" w:sz="4" w:space="0" w:color="auto"/>`;
  const st = '<w:style w:type="table" w:styleId="Tabelacomgrade"><w:name w:val="Table Grid"/><w:basedOn w:val="Tabelanormal"/><w:uiPriority w:val="39"/>'
    + '<w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>'
    + `<w:tblPr><w:tblBorders>${['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(lado).join('')}</w:tblBorders></w:tblPr></w:style>`;
  return { id: 'Tabelacomgrade', xml: stylesXml.replace('</w:styles>', st + '</w:styles>') };
}

/* ---------- andar pelas células (Tab e Shift+Tab, como no Word) ---------- */
/** onde está o cursor: { tabela, posTabela, celulas: [pos], k } ou null */
export function celulaDoCursor(state) {
  const $h = state.selection.$head;
  for (let d = $h.depth; d > 0; d--) {
    if ($h.node(d).type.name !== 'celula') continue;
    const posTabela = $h.before(d - 2), tabela = $h.node(d - 2), celulas = [];
    tabela.descendants((n, pos) => { if (n.type.name === 'celula') { celulas.push(posTabela + 1 + pos); return false; } return true; });
    return { tabela, posTabela, celulas, k: celulas.indexOf($h.before(d)) };
  }
  return null;
}

/** escolhe o texto da célula (o Word escolhe o conteúdo dela ao chegar com Tab) */
function escolherCelula(tr, pos) {
  const c = tr.doc.nodeAt(pos);
  const ini = TextSelection.findFrom(tr.doc.resolve(pos + 1), 1, true), fim = TextSelection.findFrom(tr.doc.resolve(pos + c.nodeSize - 1), -1, true);
  return tr.setSelection(ini && fim && fim.head > ini.head ? TextSelection.create(tr.doc, ini.head, fim.head) : ini || tr.selection);
}

/** linha nova igual à de referência (mesmas células e larguras), com um parágrafo vazio no formato do 1º de cada célula */
export function linhaVazia(s, ref) {
  const cel = [];
  ref.forEach((c) => {
    const p0 = c.firstChild && c.firstChild.type.name === 'paragrafo' ? c.firstChild : null;
    const par = s.nodes.paragrafo.create({ abre: '<w:p>', pPr: p0 ? p0.attrs.pPr : '', bruto: '', assin: '' });
    cel.push(s.nodes.celula.create({ abre: '<w:tc>', cabeca: c.attrs.cabeca.replace(/<w:vMerge\b[^>]*\/>/g, '') }, [par]));
  });
  return s.nodes.linha.create({ abre: '<w:tr>', cabeca: ref.attrs.cabeca }, cel);
}

/** Tab (1) e Shift+Tab (-1) dentro de tabela; Tab na última célula cria uma linha nova */
export const irCelula = (sentido) => (state, dispatch) => {
  const c = celulaDoCursor(state);
  if (!c) return false;
  const alvo = c.k + sentido;
  if (alvo < 0) return true; /* 1ª célula: Shift+Tab não sai da tabela (como no Word) */
  if (!dispatch) return true;
  if (alvo < c.celulas.length) { dispatch(escolherCelula(state.tr, c.celulas[alvo]).scrollIntoView()); return true; }
  const ultima = c.tabela.lastChild, fim = c.posTabela + c.tabela.nodeSize - 1;
  const tr = state.tr.insert(fim, linhaVazia(state.schema, ultima));
  dispatch(escolherCelula(tr, fim + 1).scrollIntoView());
  return true;
};
