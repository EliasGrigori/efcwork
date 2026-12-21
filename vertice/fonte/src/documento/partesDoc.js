/* Vértice Docs · Documento (v0.6.105, 2ª parte da v0.7.0): estilos e listas que o documento precisa ter.
   Um .docx só traz os estilos e as listas que usa. Quando a pessoa pede "Título 1" ou "Numeração" num arquivo que não tem,
   o Vértice acrescenta a definição (como o Word faz) em word/styles.xml e word/numbering.xml, sem mexer no que já estava. */
const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';

/** estilo de título do Word (o mesmo do documento em branco do Vértice) */
export const estiloTitulo = (n, id = 'Ttulo' + n) => {
  const [pt, antes] = [[16, 240], [13, 40], [12, 40]][n - 1];
  return `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="heading ${n}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:uiPriority w:val="9"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${antes}" w:after="0"/><w:outlineLvl w:val="${n - 1}"/></w:pPr><w:rPr><w:rFonts w:asciiTheme="majorHAnsi" w:hAnsiTheme="majorHAnsi"/><w:color w:val="2F5496"/><w:sz w:val="${pt * 2}"/></w:rPr></w:style>`;
};

/** os estilos de parágrafo do arquivo: [{ id, nome }] (nome é o interno do Word: "Normal", "heading 1"...) */
export function estilosDoArquivo(xml) {
  return [...String(xml || '').matchAll(/<w:style\b([^>]*)>([\s\S]*?)<\/w:style>/g)]
    .filter((m) => /w:type="paragraph"/.test(m[1]))
    .map((m) => ({ id: (/w:styleId="([^"]*)"/.exec(m[1]) || [])[1], nome: (/<w:name w:val="([^"]*)"/.exec(m[2]) || [])[1] || '', padrao: /w:default="(1|true)"/.test(m[1]) }));
}

/** id do estilo Normal (o padrão do arquivo) */
export function idNormal(xml) {
  const ls = estilosDoArquivo(xml);
  return (ls.find((s) => s.padrao) || ls.find((s) => s.nome.toLowerCase() === 'normal') || { id: 'Normal' }).id;
}

/** o estilo Título n existe? senão, acrescenta. Devolve { xml, id } */
export function garantirTitulo(xml, n) {
  const ls = estilosDoArquivo(xml);
  const tem = ls.find((s) => s.nome.toLowerCase() === 'heading ' + n);
  if (tem) return { xml, id: tem.id };
  const ids = new Set(ls.map((s) => s.id));
  let id = 'Ttulo' + n, k = 1;
  while (ids.has(id)) id = 'Ttulo' + n + '_' + k++;
  const base = xml && /<\/w:styles>/.test(xml) ? xml : CAB + `<w:styles ${W}><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`;
  /* o Título se baseia no Normal do arquivo, qualquer que seja o id dele */
  return { xml: base.replace(/<\/w:styles>\s*$/, estiloTitulo(n, id).replace('w:basedOn w:val="Normal"', `w:basedOn w:val="${idNormal(base)}"`) + '</w:styles>'), id };
}

/** o estilo "Parágrafo da Lista" (List Paragraph): o Word põe nele o parágrafo Normal que vira lista (recuo e sem espaço entre os itens) */
export function garantirParagrafoLista(xml) {
  const ls = estilosDoArquivo(xml);
  const tem = ls.find((s) => s.nome.toLowerCase() === 'list paragraph');
  if (tem) return { xml, id: tem.id };
  const ids = new Set(ls.map((s) => s.id));
  let id = 'PargrafodaLista', k = 1;
  while (ids.has(id)) id = 'PargrafodaLista_' + k++;
  const base = xml && /<\/w:styles>/.test(xml) ? xml : CAB + `<w:styles ${W}><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`;
  const def = `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="List Paragraph"/><w:basedOn w:val="${idNormal(base)}"/><w:uiPriority w:val="34"/><w:qFormat/><w:pPr><w:ind w:left="720"/><w:contextualSpacing/></w:pPr></w:style>`;
  return { xml: base.replace(/<\/w:styles>\s*$/, def + '</w:styles>'), id };
}

/* ---------- listas ---------- */
const MARCAS = ['•', '◦', '▪'];
const NUMS = ['decimal', 'lowerLetter', 'lowerRoman'];
/* v0.6.108: bibliotecas do Word (o nível 1 da lista escolhida; os de baixo seguem o padrão) */
export const BIBLIOTECA_MARCAS = ['•', '○', '■', '◆', '➢', '✓', '–'];
export const BIBLIOTECA_NUMEROS = [['decimal', '%1.'], ['decimal', '%1)'], ['upperRoman', '%1.'], ['upperLetter', '%1.'], ['lowerLetter', '%1)'], ['lowerLetter', '%1.'], ['lowerRoman', '%1.']];
/* v0.6.112: nível definido na janela (Novo Marcador, Novo Formato de Número, Nova Lista de Vários Níveis).
   d: { fmt, txt, jc, esq, pend (twips), fonte, cor, negrito, inicio } */
const escXml = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export function nivelProprio(i, d) {
  const rFonts = d.fonte ? `<w:rFonts w:ascii="${escXml(d.fonte)}" w:hAnsi="${escXml(d.fonte)}" w:cs="${escXml(d.fonte)}" w:hint="default"/>` : '';
  const rPr = rFonts || d.negrito || d.cor ? `<w:rPr>${rFonts}${d.negrito ? '<w:b/>' : ''}${d.cor ? `<w:color w:val="${escXml(d.cor)}"/>` : ''}</w:rPr>` : '';
  return `<w:lvl w:ilvl="${i}"><w:start w:val="${Math.max(0, Math.round(d.inicio ?? 1))}"/><w:numFmt w:val="${escXml(d.fmt || 'decimal')}"/><w:lvlText w:val="${escXml(d.txt ?? '')}"/><w:lvlJc w:val="${escXml(d.jc || 'left')}"/><w:pPr><w:ind w:left="${Math.max(0, Math.round(d.esq ?? 720 * (i + 1)))}" w:hanging="${Math.max(0, Math.round(d.pend ?? 360))}"/></w:pPr>${rPr}</w:lvl>`;
}
/** um número curto que muda quando a definição muda (para não repetir a mesma lista no numbering.xml) */
const resumo = (o) => { let h = 5381; for (const c of JSON.stringify(o)) h = ((h * 33) ^ c.charCodeAt(0)) >>> 0; return h.toString(36); };
function nivel(tipo, i, op = {}) {
  if (op.niveis) { const d = op.niveis[i]; if (d) return nivelProprio(i, d); if (tipo === 'niveis') return nivelProprio(i, { fmt: 'decimal', txt: `%${i + 1}.` }); }
  if (tipo === 'marcadores') return `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="bullet"/><w:lvlText w:val="${i === 0 && op.marca ? op.marca : MARCAS[i % 3]}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 * (i + 1)}" w:hanging="360"/></w:pPr></w:lvl>`;
  if (tipo === 'numerada') return `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="${i === 0 && op.fmt ? op.fmt : NUMS[i % 3]}"/><w:lvlText w:val="${i === 0 && op.txt ? op.txt : `%${i + 1}.`}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 * (i + 1)}" w:hanging="360"/></w:pPr></w:lvl>`;
  /* vários níveis (1 / 1.1 / 1.1.1), como a lista "1. 1.1. 1.1.1." da biblioteca do Word */
  const txt = Array.from({ length: i + 1 }, (_, k) => `%${k + 1}`).join('.') + '.';
  const esq = [360, 792, 1224, 1728, 2232, 2736, 3240, 3744, 4320][i], pend = [360, 432, 504, 648, 792, 936, 1080, 1224, 1440][i];
  return `<w:lvl w:ilvl="${i}"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="${txt}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${esq}" w:hanging="${pend}"/></w:pPr></w:lvl>`;
}
const NOME_LISTA = { marcadores: 'Vertice Marcadores', numerada: 'Vertice Numeracao', niveis: 'Vertice Niveis' };
const maior = (xml, re) => Math.max(0, ...[...xml.matchAll(re)].map((m) => Number(m[1]) || 0));

/** o nome da definição (tipo + variante da biblioteca) */
const nomeDa = (tipo, op = {}) => NOME_LISTA[tipo] + (op.niveis ? ' P' + resumo(op.niveis) : op.marca ? ' ' + op.marca : op.fmt ? ' ' + op.fmt + ' ' + op.txt : '');

/** que tipo de lista é o numId (marcadores, numerada, niveis ou null), olhando o nível 0 */
export function tipoDaLista(xml, numId) {
  if (!xml || !numId || numId === '0') return null;
  const num = new RegExp(`<w:num w:numId="${numId}"[^>]*>[\\s\\S]*?<w:abstractNumId w:val="(\\d+)"`).exec(xml);
  if (!num) return null;
  const abs = new RegExp(`<w:abstractNum\\b[^>]*w:abstractNumId="${num[1]}"[^>]*>([\\s\\S]*?)</w:abstractNum>`).exec(xml);
  if (!abs) return null;
  const nome = (/<w:name w:val="([^"]*)"/.exec(abs[1]) || [])[1];
  const achado = Object.entries(NOME_LISTA).find(([, v]) => nome === v || (nome || '').startsWith(v + ' '));
  if (achado) return achado[0];
  const lv0 = (/<w:lvl w:ilvl="0"[^>]*>([\s\S]*?)<\/w:lvl>/.exec(abs[1]) || [])[1] || '';
  const lv1 = (/<w:lvl w:ilvl="1"[^>]*>([\s\S]*?)<\/w:lvl>/.exec(abs[1]) || [])[1] || '';
  if (/<w:numFmt w:val="bullet"/.test(lv0)) return 'marcadores';
  return /%1\.%2/.test(lv1) ? 'niveis' : 'numerada';
}

/** a lista do tipo existe no numbering.xml? senão, acrescenta. Devolve { xml, numId }. reiniciar: uma "num" nova que volta a contar do 1 */
export function garantirLista(xml, tipo, { reiniciarDe = null, valor = 1, nivelDoValor = 0, ...op } = {}) {
  let x = xml && /<\/w:numbering>/.test(xml) ? xml : CAB + `<w:numbering ${W}></w:numbering>`;
  let absId = null;
  if (reiniciarDe) absId = (new RegExp(`<w:num w:numId="${reiniciarDe}"[^>]*>[\\s\\S]*?<w:abstractNumId w:val="(\\d+)"`).exec(x) || [])[1] || null;
  if (!absId) {
    const nome = nomeDa(tipo, op).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); /* v0.6.216 (revisão geral): no XML com escape */
    const tem = new RegExp(`<w:abstractNum\\b[^>]*w:abstractNumId="(\\d+)"[^>]*>(?:(?!</w:abstractNum>)[\\s\\S])*?<w:name w:val="${nome.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}"`).exec(x); /* v0.6.216: "1)" e "a)" quebravam a busca (o parêntese) */
    if (tem) absId = tem[1];
    else {
      absId = String(maior(x, /w:abstractNumId="(\d+)"/g) + 1);
      const abs = `<w:abstractNum w:abstractNumId="${absId}"><w:multiLevelType w:val="${tipo === 'niveis' ? 'multilevel' : 'hybridMultilevel'}"/><w:name w:val="${nome}"/>${Array.from({ length: 9 }, (_, i) => nivel(tipo, i, op)).join('')}</w:abstractNum>`;
      /* abstractNum vem antes de todos os num (ordem do Word) */
      const primeiroNum = x.search(/<w:num\s/);
      x = primeiroNum >= 0 ? x.slice(0, primeiroNum) + abs + x.slice(primeiroNum) : x.replace(/<w:numIdMacAtCleanup\b|<\/w:numbering>/, (m) => abs + m);
    }
    if (!reiniciarDe) {
      const usa = new RegExp(`<w:num w:numId="(\\d+)"[^>]*>\\s*<w:abstractNumId w:val="${absId}"\\s*/>\\s*</w:num>`).exec(x);
      if (usa) return { xml: x, numId: usa[1] };
    }
  }
  const numId = String(maior(x, /<w:num w:numId="(\d+)"/g) + 1);
  const num = `<w:num w:numId="${numId}"><w:abstractNumId w:val="${absId}"/>${reiniciarDe ? `<w:lvlOverride w:ilvl="${nivelDoValor}"><w:startOverride w:val="${valor}"/></w:lvlOverride>` : ''}</w:num>`;
  x = x.replace(/<w:numIdMacAtCleanup\b|<\/w:numbering>/, (m) => num + m);
  return { xml: x, numId };
}

/** documento sem word/numbering.xml: põe a parte, a ligação (rels) e o tipo ([Content_Types].xml) */
export function comParteNumeracao(partes) {
  if (partes.some((p) => p.nome === 'word/numbering.xml')) return partes;
  const out = partes.map((p) => {
    if (p.nome === 'word/_rels/document.xml.rels' && p.texto != null && !/relationships\/numbering"/.test(p.texto)) {
      const id = 'rId' + (maior(p.texto, /Id="rId(\d+)"/g) + 1);
      return { ...p, texto: p.texto.replace('</Relationships>', `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/></Relationships>`) };
    }
    if (p.nome === '[Content_Types].xml' && p.texto != null && !/\/word\/numbering\.xml/.test(p.texto)) {
      return { ...p, texto: p.texto.replace('</Types>', '<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/></Types>') };
    }
    return p;
  });
  return [...out, { nome: 'word/numbering.xml', texto: CAB + `<w:numbering ${W}></w:numbering>` }];
}

/** v0.6.112: os 9 níveis da lista (para abrir as janelas com a lista do cursor, como o Word). null se não há lista. */
export function niveisDaLista(xml, numId) {
  if (!xml || !numId || numId === '0') return null;
  const num = new RegExp(`<w:num w:numId="${numId}"[^>]*>[\\s\\S]*?<w:abstractNumId w:val="(\\d+)"`).exec(xml);
  const abs = num && new RegExp(`<w:abstractNum\\b[^>]*w:abstractNumId="${num[1]}"[^>]*>([\\s\\S]*?)</w:abstractNum>`).exec(xml);
  if (!abs) return null;
  const des = (t) => (t == null ? t : t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'));
  const val = (lv, el, at = 'w:val') => { const m = new RegExp(`<${el}\\b[^>]*\\s${at}="([^"]*)"`).exec(lv); return m ? des(m[1]) : null; };
  return Array.from({ length: 9 }, (_, i) => {
    const lv = (new RegExp(`<w:lvl w:ilvl="${i}"[^>]*>([\\s\\S]*?)</w:lvl>`).exec(abs[1]) || [])[1];
    if (!lv) return null;
    const cor = val(lv, 'w:color');
    return { fmt: val(lv, 'w:numFmt') || 'decimal', txt: val(lv, 'w:lvlText') ?? '', jc: val(lv, 'w:lvlJc') || 'left', esq: Number(val(lv, 'w:ind', 'w:left') ?? val(lv, 'w:ind', 'w:start') ?? 720 * (i + 1)),
      pend: Number(val(lv, 'w:ind', 'w:hanging') ?? 360), fonte: val(lv, 'w:rFonts', 'w:ascii') || '', cor: cor && cor !== 'auto' ? cor : '', negrito: /<w:b\/>|<w:b w:val="(1|true|on)"/.test(lv), inicio: Number(val(lv, 'w:start') ?? 1) };
  });
}
