/* Vértice Docs · Documento (v0.6.148, 0.7.6a): o Sumário do Word (Referências › Sumário).
   No arquivo o sumário é um campo TOC dentro de um controle de conteúdo (w:sdt com docPartGallery "Table of Contents"):
   um parágrafo de título e uma linha por Título, cada uma um link (w:hyperlink w:anchor="_Toc…") com o texto, uma tabulação
   com pontinhos e o número da página (campo PAGEREF). Cada Título ganha um indicador _Toc… (w:bookmarkStart).
   Parte sem tela (testada no node): quem sabe a página de cada Título é o editor (paginar), que entra aqui como "paginas". */
import { semCaixa } from './docx/xmlBruto.js'; import { lerParagrafo } from './docx/lerDocx.js'; import { paragrafoXml } from './docx/gravarDocx.js'; /* v0.6.300 */
import { filhos, escapar, desescapar } from './docx/xmlBruto.js';
import { estilosDoArquivo } from './partesDoc.js';

export const GALERIA_TOC = 'Table of Contents';
const RE_SDT_TOC = /<w:docPartGallery w:val="Table of Contents"\/>/;
/** o bloco (w:sdt) é um sumário? */
export const ehSumario = (bruto) => !!bruto && RE_SDT_TOC.test(bruto) && /<w:sdt>/.test(bruto.slice(0, 20));

/** nível de Título (1 a 9) de um parágrafo: pelo estilo "heading n" (qualquer id/língua) ou por outlineLvl */
export function nivelDoTitulo(pPr, nomesPorId) {
  if (!pPr) return 0;
  const st = /<w:pStyle w:val="([^"]+)"/.exec(pPr);
  const nome = st ? (nomesPorId.get(st[1]) || '') : '';
  const m = /^heading (\d)$/i.exec(nome);
  if (m) return Number(m[1]);
  const o = /<w:outlineLvl w:val="(\d)"/.exec(pPr);
  return o && Number(o[1]) < 9 ? Number(o[1]) + 1 : 0;
}
const nomesDosEstilos = (estilosXml) => new Map(estilosDoArquivo(estilosXml).map((s) => [s.id, s.nome]));
const textoDoItem = (it) => (it.tipo === 'texto' ? it.texto : it.texto && it.texto !== '\n' ? it.texto : '');

/* v0.6.300: os parágrafos de dentro de uma tabela, na ordem do editor: [{ ini, fim, linha }] (linha: a da tabela de fora) */
function paragrafosDaTabela(xml) {
  const out = [], anda = (t, fora) => semCaixa(xml, t.dentroIni, t.dentroFim, 'w:tr').forEach((l, k) => { for (const c of semCaixa(xml, l.dentroIni, l.dentroFim, 'w:tc')) for (const f of filhos(xml, c.dentroIni, c.dentroFim)) { if (f.nome === 'w:p') out.push({ ini: f.ini, fim: f.fim, f, linha: fora == null ? k : fora }); else if (f.nome === 'w:tbl') anda(f, fora == null ? k : fora); } });
  const t = filhos(xml)[0]; if (t && t.nome === 'w:tbl') anda(t, null); return out;
}
/** os Títulos do corpo, na ordem: [{ bloco, nivel, texto, marca }] ; marca = o _Toc que já está no parágrafo. tabelas: também os de dentro das
    tabelas, como o Word ({ ..., dentro: a ordem do parágrafo na tabela, linha }) */
export function titulosDoCorpo(corpo, estilosXml, { tabelas = false } = {}) {
  const nomes = nomesDosEstilos(estilosXml), out = [];
  const ver = (b, i, mais) => {
    const nivel = nivelDoTitulo(b.pPr, nomes);
    if (!nivel) return;
    const texto = b.itens.map(textoDoItem).join('').replace(/\s+/g, ' ').trim();
    if (!texto) return;
    const marca = b.itens.map((it) => (it.bruto && /<w:bookmarkStart\b[^>]*w:name="(_Toc[^"]*)"/.exec(it.bruto)) || null).find(Boolean);
    out.push({ bloco: i, nivel, texto, marca: marca ? marca[1] : '', ...mais });
  };
  corpo.blocos.forEach((b, i) => {
    if (b.tipo === 'p') { ver(b, i); return; } if (!tabelas || b.nome !== 'w:tbl' || !/<w:pStyle\b|<w:outlineLvl\b/.test(b.bruto)) return;
    paragrafosDaTabela(b.bruto).forEach((p, k) => ver(lerParagrafo(b.bruto, p.f), i, { dentro: k, linha: p.linha }));
  });
  return out;
}

const idMarcaLivre = (corpo) => {
  let n = 0;
  for (const m of JSON.stringify(corpo.blocos).matchAll(/<w:bookmarkStart\b[^>]*?w:id=\\?"(\d+)/g)) n = Math.max(n, Number(m[1]));
  return n + 1;
};
const nomeToc = (usados, semente) => { let k = 100000000 + (semente % 800000000); let nome = '_Toc' + k; while (usados.has(nome)) { k++; nome = '_Toc' + k; } usados.add(nome); return nome; };

/** dá um indicador _Toc a cada Título que ainda não tem. Devolve { corpo, titulos } (titulos já com a marca) */
export function comMarcasDeTitulo(corpo, titulos) {
  const usados = new Set([...JSON.stringify(corpo.blocos).matchAll(/w:name=\\?"(_Toc\d+)\\?"/g)].map((m) => m[1]));
  let id = idMarcaLivre(corpo);
  const blocos = corpo.blocos.slice();
  const out = titulos.map((t, k) => {
    if (t.marca) return t;
    const nome = nomeToc(usados, 7919 * (k + 1) + t.texto.length * 104729 + t.bloco * 31);
    const b = blocos[t.bloco], ini = { tipo: 'ilha', nome: 'w:bookmarkStart', bruto: `<w:bookmarkStart w:id="${id}" w:name="${nome}"/>`, texto: '' }, fim = { tipo: 'ilha', nome: 'w:bookmarkEnd', bruto: `<w:bookmarkEnd w:id="${id}"/>`, texto: '' };
    id++;
    if (t.dentro != null) { const x = blocos[t.bloco].bruto, p = paragrafosDaTabela(x)[t.dentro], q = lerParagrafo(x, p.f); blocos[t.bloco] = { ...blocos[t.bloco], bruto: x.slice(0, p.ini) + paragrafoXml({ ...q, bruto: '', itens: [ini, ...q.itens, fim] }) + x.slice(p.fim) }; return { ...t, marca: nome, ini, fim }; }
    blocos[t.bloco] = { ...b, bruto: '', itens: [ini, ...b.itens, fim] };
    return { ...t, marca: nome };
  });
  return { corpo: { ...corpo, blocos }, titulos: out };
}

const campo = (fase) => `<w:r><w:fldChar w:fldCharType="${fase}"/></w:r>`;
const instr = (t) => `<w:r><w:instrText xml:space="preserve">${t}</w:instrText></w:r>`;
const LIDER = { dot: 'dot', hyphen: 'hyphen', underscore: 'underscore', none: 'none' };

/** as opções do sumário e o código do campo: TOC \o "1-3" \h \z \u */
export function codigoDoToc(o) {
  const niv = o.niveis || 3;
  return ` TOC \\o "1-${niv}"${o.hiperlinks === false ? '' : ' \\h'}${o.numeros === false ? ' \\n' : ''} \\z \\u `;
}
/** lê as opções de um sumário que já existe (para a janela Sumário Personalizado) */
export function opcoesDoSumario(bruto) {
  const cod = /<w:instrText[^>]*>([^<]*TOC[^<]*)<\/w:instrText>/.exec(bruto || '');
  const t = cod ? desescapar(cod[1]) : '';
  const niv = /\\o\s+"1-(\d)"/.exec(t);
  const lid = /w:leader="(\w+)"/.exec(bruto || '');
  return { niveis: niv ? Number(niv[1]) : 3, hiperlinks: /\\h\b/.test(t), numeros: !/\\n\b/.test(t), alinhar: /<w:tab w:val="right"/.test(bruto || '') || !cod, lider: lid ? (LIDER[lid[1]] || 'dot') : 'dot', titulo: tituloDoSumario(bruto) };
}
export function tituloDoSumario(bruto) {
  const m = /<w:pStyle w:val="(?:TOCHeading|[^"]*TOC[^"]*Heading)"\/>[\s\S]*?<\/w:p>/.exec(bruto || '');
  return m ? textoDoXml(m[0]) : '';
}
const textoDoXml = (x) => { let s = ''; x.replace(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g, (m, t) => { s += desescapar(t); return ''; }); return s; };

/** ids dos estilos TOC1..9, TOCHeading e Hyperlink do arquivo (os que faltarem, quem chama acrescenta) */
export function estilosDoToc(estilosXml, niveis = 3) {
  const nomes = estilosDoArquivo(estilosXml), achar = (nome) => (nomes.find((s) => s.nome.toLowerCase() === nome.toLowerCase()) || {}).id || '';
  const tem = /<w:style\b[^>]*w:type="character"[^>]*>\s*<w:name w:val="Hyperlink"/.test(estilosXml || '') || /<w:style\b[^>]*>\s*<w:name w:val="Hyperlink"/.test(estilosXml || '');
  return { niveis: Array.from({ length: niveis }, (_, k) => achar('toc ' + (k + 1))), cabecalho: achar('TOC Heading'), hiperlink: tem };
}
/** acrescenta os estilos TOC n, TOC Heading que faltam */
export function comEstilosDoToc(estilosXml, niveis = 3) {
  let x = estilosXml, ls = estilosDoArquivo(x);
  const ids = new Set(ls.map((s) => s.id));
  const tem = (nome) => ls.some((s) => s.nome.toLowerCase() === nome.toLowerCase());
  const add = (def) => { x = x.replace(/<\/w:styles>\s*$/, def + '</w:styles>'); };
  const idNovo = (base) => { let id = base, k = 1; while (ids.has(id)) id = base + '_' + k++; ids.add(id); return id; };
  for (let n = 1; n <= niveis; n++) if (!tem('toc ' + n)) add(`<w:style w:type="paragraph" w:styleId="${idNovo('TOC' + n)}"><w:name w:val="toc ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:autoRedefine/><w:uiPriority w:val="39"/><w:unhideWhenUsed/><w:pPr><w:spacing w:after="100"/>${n > 1 ? `<w:ind w:left="${(n - 1) * 220}"/>` : ''}</w:pPr></w:style>`);
  if (!tem('TOC Heading')) add(`<w:style w:type="paragraph" w:styleId="${idNovo('TOCHeading')}"><w:name w:val="TOC Heading"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="39"/><w:unhideWhenUsed/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="240" w:after="120"/></w:pPr><w:rPr><w:b/><w:sz w:val="32"/><w:szCs w:val="32"/></w:rPr></w:style>`);
  return x;
}

/** a posição (em twips) da tabulação à direita: a largura do texto da página */
export const larguraTwips = (pag) => Math.round((pag.largura - pag.esq - pag.dir) * 20);

/** o sumário inteiro (w:sdt). linhas = [{ nivel, texto, marca, pagina }]; est = ids dos estilos; o.titulo '' = sem título */
export function sumarioXml(linhas, o, est, twips, semente = 1) {
  const cod = codigoDoToc(o), lider = LIDER[o.lider] || 'dot', alinhar = o.alinhar !== false && o.numeros !== false;
  const tabs = (alinhar ? `<w:tabs><w:tab w:val="right"${lider !== 'none' ? ` w:leader="${lider}"` : ''} w:pos="${twips}"/></w:tabs>` : '');
  const ps = [];
  if (o.titulo) ps.push(`<w:p><w:pPr><w:pStyle w:val="${est.cabecalho}"/></w:pPr><w:r><w:t xml:space="preserve">${escapar(o.titulo)}</w:t></w:r></w:p>`);
  if (!linhas.length) {
    ps.push(`<w:p><w:pPr><w:pStyle w:val="${est.niveis[0] || 'TOC1'}"/>${tabs}</w:pPr>${campo('begin')}${instr(cod)}${campo('separate')}<w:r><w:t xml:space="preserve">Nenhum título encontrado. Use os estilos Título 1, 2 e 3 e atualize o sumário.</w:t></w:r>${campo('end')}</w:p>`);
  }
  linhas.forEach((l, i) => {
    const est1 = est.niveis[Math.min(l.nivel, est.niveis.length) - 1] || 'TOC' + l.nivel;
    const ini = i === 0 ? campo('begin') + instr(cod) + campo('separate') : '';
    const texto = `<w:r><w:rPr><w:noProof/></w:rPr><w:t xml:space="preserve">${escapar(l.texto)}</w:t></w:r>`;
    const num = o.numeros === false ? '' : `<w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:tab/></w:r><w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr>${'<w:fldChar w:fldCharType="begin"/>'}</w:r><w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:instrText xml:space="preserve"> PAGEREF ${l.marca} \\h </w:instrText></w:r><w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:t>${escapar(String(l.pagina))}</w:t></w:r><w:r><w:rPr><w:noProof/><w:webHidden/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>`;
    const miolo = texto + num;
    const dentro = o.hiperlinks === false ? miolo : `<w:hyperlink w:anchor="${l.marca}" w:history="1">${miolo}</w:hyperlink>`;
    ps.push(`<w:p><w:pPr><w:pStyle w:val="${est1}"/>${tabs}<w:rPr><w:noProof/></w:rPr></w:pPr>${ini}${dentro}${i === linhas.length - 1 ? campo('end') : ''}</w:p>`);
  });
  const id = 100000 + (semente % 800000);
  return `<w:sdt><w:sdtPr><w:id w:val="${id}"/><w:docPartObj><w:docPartGallery w:val="${GALERIA_TOC}"/><w:docPartUnique/></w:docPartObj></w:sdtPr><w:sdtContent>${ps.join('')}</w:sdtContent></w:sdt>`;
}

/** o sumário "manual" do Word: linhas de exemplo para a pessoa digitar (sem campo) */
export function sumarioManualXml(est, twips, semente = 1) {
  const tabs = `<w:tabs><w:tab w:val="right" w:leader="dot" w:pos="${twips}"/></w:tabs>`;
  const l = (n, t, p) => `<w:p><w:pPr><w:pStyle w:val="${est.niveis[n - 1] || 'TOC' + n}"/>${tabs}</w:pPr><w:r><w:t xml:space="preserve">${escapar(t)}</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>${p}</w:t></w:r></w:p>`;
  const id = 100000 + (semente % 800000);
  return `<w:sdt><w:sdtPr><w:id w:val="${id}"/><w:docPartObj><w:docPartGallery w:val="${GALERIA_TOC}"/><w:docPartUnique/></w:docPartObj></w:sdtPr><w:sdtContent><w:p><w:pPr><w:pStyle w:val="${est.cabecalho}"/></w:pPr><w:r><w:t>Sumário</w:t></w:r></w:p>${l(1, 'Digite o título do capítulo (nível 1)', 1)}${l(2, 'Digite o título do capítulo (nível 2)', 2)}${l(3, 'Digite o título do capítulo (nível 3)', 3)}${l(1, 'Digite o título do capítulo (nível 1)', 4)}</w:sdtContent></w:sdt>`;
}

/** as linhas do sumário a partir dos Títulos e das páginas (paginas: bloco → texto do número) */
export function linhasDoSumario(titulos, paginas, niveis = 3) {
  return titulos.filter((t) => t.nivel <= niveis).map((t) => ({ nivel: t.nivel, texto: t.texto, marca: t.marca, pagina: (t.dentro != null && paginas.get(t.bloco + '.' + t.linha)) || paginas.get(t.bloco) || '1' }));
}

/** os _Toc que o sumário aponta (para "só os números de página") */
export const marcasDoSumario = (bruto) => new Set([...String(bruto || '').matchAll(/w:anchor="(_Toc[^"]*)"/g)].map((m) => m[1]));
