/* Vértice Docs · Documento (v0.6.148, 0.7.6a): notas de rodapé e notas de fim, como ficam no .docx.
   - o texto de cada nota mora em word/footnotes.xml (ou word/endnotes.xml): <w:footnote w:id> com parágrafos; as notas de id -1 e 0
     (e as de w:type) são o traço de separação e não são notas;
   - no texto fica só a marca: <w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteReference w:id="N"/></w:r>;
   - o número (1, 2, 3...) não é guardado: vem da ordem das marcas no texto (como no Word).
   Parte sem tela (testada no node). Nada daqui guarda dado de ninguém. */
import { filhos, desescapar, escapar } from './docx/xmlBruto.js';
import { comTrechoNovo, textoDoP, comLinhasNovas } from './notaTrecho.js';

const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const RELS = 'word/_rels/document.xml.rels', CT = '[Content_Types].xml', SET = 'word/settings.xml', EST = 'word/styles.xml';
const NS_W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const TIPOS = {
  f: { parte: 'word/footnotes.xml', raiz: 'w:footnotes', nota: 'w:footnote', ref: 'w:footnoteReference', marca: 'w:footnoteRef', pr: 'w:footnotePr', alvo: 'footnotes.xml', rel: 'footnotes', ct: 'footnotes', estTexto: 'footnote text', estRef: 'footnote reference', idTexto: 'FootnoteText', idRef: 'FootnoteReference', sep: 'w:separator', cont: 'w:continuationSeparator' },
  e: { parte: 'word/endnotes.xml', raiz: 'w:endnotes', nota: 'w:endnote', ref: 'w:endnoteReference', marca: 'w:endnoteRef', pr: 'w:endnotePr', alvo: 'endnotes.xml', rel: 'endnotes', ct: 'endnotes', estTexto: 'endnote text', estRef: 'endnote reference', idTexto: 'EndnoteText', idRef: 'EndnoteReference', sep: 'w:separator', cont: 'w:continuationSeparator' },
};
export const tipoNota = (t) => TIPOS[t === 'e' ? 'e' : 'f'];
const texto = (partes, nome) => (partes.find((p) => p.nome === nome) || {}).texto || '';
const comParte = (partes, nome, t) => (partes.some((p) => p.nome === nome) ? partes.map((p) => (p.nome === nome ? { nome, texto: t } : p)) : [...partes, { nome, texto: t }]);
const at = (tag, a) => { const m = new RegExp(`\\s${a}="([^"]*)"`).exec(tag); return m ? desescapar(m[1]) : ''; };

/** o texto de uma nota (um parágrafo por linha; o sinal da nota no começo não conta) */
function textoDaNota(xml, n) {
  const linhas = [];
  for (const p of filhos(xml, n.dentroIni, n.dentroFim)) {
    if (p.nome !== 'w:p') continue;
    let s = '';
    xml.slice(p.dentroIni, p.dentroFim).replace(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br(?:\s[^>]*)?\/>/g, (m, t) => { s += t !== undefined ? desescapar(t) : m === '<w:tab/>' ? '\t' : '\n'; return ''; });
    linhas.push(linhas.length === 0 ? s.replace(/^ /, '') : s);
  }
  return linhas.join('\n');
}

/** as notas do documento (só as de verdade), na ordem do arquivo: [{ id, texto, paragrafos: ['<w:p>…</w:p>'] }] */
export function lerNotas(partes, t = 'f') {
  const T = tipoNota(t), xml = texto(partes, T.parte);
  if (!xml) return [];
  const raiz = filhos(xml).find((f) => f.nome === T.raiz);
  if (!raiz) return [];
  return filhos(xml, raiz.dentroIni, raiz.dentroFim).filter((n) => n.nome === T.nota && !/\sw:type="(separator|continuationSeparator|continuationNotice)"/.test(n.abre)).map((n) => ({
    id: at(n.abre, 'w:id'), texto: textoDaNota(xml, n),
    paragrafos: filhos(xml, n.dentroIni, n.dentroFim).filter((p) => p.nome === 'w:p').map((p) => xml.slice(p.ini, p.fim)),
  }));
}

/** as marcas no texto, na ordem em que aparecem: [{ t: 'f'|'e', id }] (corpo = { blocos } do Documento) */
export function marcasNoCorpo(corpo) {
  /* procura no JSON do corpo (acha também as marcas dentro de tabela e de caixa), na ordem do texto */
  /* v0.6.172 (0.8.2a): anda pelos textos na mesma ordem do JSON, sem montar o JSON do documento inteiro a cada tecla */
  const out = [];
  const ver = (v) => {
    if (typeof v === 'string') { if (v.includes('noteReference')) for (const m of v.matchAll(/<w:(foot|end)noteReference\b[^>]*?\sw:id=\\?"(-?\d+)/g)) out.push({ t: m[1] === 'foot' ? 'f' : 'e', id: m[2] }); }
    else if (Array.isArray(v)) { for (const x of v) ver(x); }
    else if (v && typeof v === 'object') { const p = v.tipo === 'p' && v.itens; for (const k in v) if (!(p && (k === 'bruto' || k === 'assin'))) ver(v[k]); } /* v0.6.301: o parágrafo guarda o XML de quando chegou; a nota apagada dele continuava contando (e ia para o Word) */
  };
  ver(corpo.blocos);
  return out;
}
/** o número de cada nota (1, 2, 3...) de acordo com a ordem das marcas: Map 'f:2' → 1 */
export function numerosDasNotas(corpo) {
  const cont = { f: 0, e: 0 }, mapa = new Map();
  for (const m of marcasNoCorpo(corpo)) { const k = m.t + ':' + m.id; if (!mapa.has(k)) mapa.set(k, ++cont[m.t]); }
  return mapa;
}

/** o próximo w:id livre de nota (as notas de verdade começam em 1; -1 e 0 são os traços) */
export function idNotaLivre(partes, t, textoDoc = '') {
  const T = tipoNota(t);
  let n = 0;
  for (const m of texto(partes, T.parte).matchAll(new RegExp(`<${T.nota}\\b[^>]*\\sw:id="(-?\\d+)"`, 'g'))) n = Math.max(n, Number(m[1]));
  for (const m of textoDoc.matchAll(new RegExp(`<${T.ref}\\b[^>]*\\sw:id="(-?\\d+)"`, 'g'))) n = Math.max(n, Number(m[1]));
  return String(n + 1);
}

/** a marca da nota no texto (o trecho com o sobrescrito) */
export const refXml = (t, id) => { const T = tipoNota(t); return `<w:r><w:rPr><w:rStyle w:val="${T.idRef}"/></w:rPr><${T.ref} w:id="${id}"/></w:r>`; };

const parNota = (T, linhaXml, primeira) => `<w:p><w:pPr><w:pStyle w:val="${T.idTexto}"/></w:pPr>${primeira ? `<w:r><w:rPr><w:rStyle w:val="${T.idRef}"/></w:rPr><${T.marca}/></w:r>` : ''}${linhaXml}</w:p>`;
function paragrafosDe(T, t) {
  const linhas = String(t || '').replace(/\r/g, '').split('\n');
  return linhas.map((l, i) => {
    const ps = l.split('\t').map((pd) => (pd ? `<w:t xml:space="preserve">${escapar(pd)}</w:t>` : '')).join('<w:tab/>');
    return parNota(T, `<w:r>${i === 0 ? '<w:t xml:space="preserve"> </w:t>' : ''}${ps}</w:r>`, i === 0);
  }).join('');
}
const notaXml = (T, id, t) => `<${T.nota} w:id="${id}">${paragrafosDe(T, t)}</${T.nota}>`;

/** estilos de nota (texto 10 pt e sinal sobrescrito) quando o arquivo ainda não tem; o id vem do arquivo quando já existe (Word em outra língua) */
export function estiloDaNota(partes, t) {
  const T = tipoNota(t), est = texto(partes, EST);
  const achar = (nome) => { const m = new RegExp(`<w:style\\b[^>]*\\sw:styleId="([^"]+)"[^>]*>\\s*<w:name w:val="${nome}"`, 'i').exec(est); return m ? m[1] : ''; };
  return { texto: achar(T.estTexto), ref: achar(T.estRef) };
}
function garantirEstilos(partes, t) {
  const T = tipoNota(t), est = texto(partes, EST);
  if (!est) return partes;
  const ja = estiloDaNota(partes, t);
  let novo = est;
  if (!ja.texto) novo = novo.replace(/<\/w:styles>\s*$/, `<w:style w:type="paragraph" w:styleId="${T.idTexto}"><w:name w:val="${T.estTexto}"/><w:basedOn w:val="Normal"/><w:uiPriority w:val="99"/><w:unhideWhenUsed/><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:sz w:val="20"/><w:szCs w:val="20"/></w:rPr></w:style></w:styles>`);
  if (!ja.ref) novo = novo.replace(/<\/w:styles>\s*$/, `<w:style w:type="character" w:styleId="${T.idRef}"><w:name w:val="${T.estRef}"/><w:basedOn w:val="DefaultParagraphFont"/><w:uiPriority w:val="99"/><w:unhideWhenUsed/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style></w:styles>`);
  return novo === est ? partes : comParte(partes, EST, novo);
}
function garantirLigacoes(partes, t) {
  const T = tipoNota(t);
  let p = partes;
  const rels = texto(p, RELS);
  if (rels && !rels.includes(`/relationships/${T.rel}"`)) {
    let k = 1; while (new RegExp(`Id="rIdNota${k}"`).test(rels)) k++;
    p = comParte(p, RELS, rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="rIdNota${k}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${T.rel}" Target="${T.alvo}"/></Relationships>`));
  }
  const ct = texto(p, CT);
  if (ct && !ct.includes(`PartName="/${T.parte}"`)) p = comParte(p, CT, ct.replace(/<\/Types>\s*$/, `<Override PartName="/${T.parte}" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${T.ct}+xml"/></Types>`));
  /* settings.xml: footnotePr/endnotePr dizem quais notas são os traços de separação */
  const set = texto(p, SET);
  if (set && !new RegExp(`<${T.pr}\\b`).test(set)) {
    const pr = `<${T.pr}><${T.nota} w:id="-1"/><${T.nota} w:id="0"/></${T.pr}>`;
    const depois = set.includes('<w:compat') ? set.replace(/<w:compat\b/, pr + '<w:compat') : set.replace(/<\/w:settings>\s*$/, pr + '</w:settings>');
    p = comParte(p, SET, depois);
  }
  return p;
}
const raizVazia = (T) => `${CAB}<${T.raiz} ${NS_W}><${T.nota} w:type="separator" w:id="-1"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><${T.sep}/></w:r></w:p></${T.nota}><${T.nota} w:type="continuationSeparator" w:id="0"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><${T.cont}/></w:r></w:p></${T.nota}></${T.raiz}>`;

/** acrescenta uma nota (a parte, as ligações, o estilo e o traço de separação nascem junto, se faltarem) */
export function comNota(partes, t, id, tx = '') {
  const T = tipoNota(t);
  let p = garantirLigacoes(garantirEstilos(partes, t), t);
  const xml = texto(p, T.parte) || raizVazia(T);
  const ja = estiloDaNota(p, t);
  const nota = notaXml(T, id, tx).replace(new RegExp(`w:val="${T.idTexto}"`, 'g'), `w:val="${ja.texto || T.idTexto}"`).replace(new RegExp(`w:val="${T.idRef}"`, 'g'), `w:val="${ja.ref || T.idRef}"`);
  return comParte(p, T.parte, xml.replace(new RegExp(`</${T.raiz}>\\s*$`), nota + `</${T.raiz}>`));
}
/** troca o texto de uma nota: só o pedaço que mudou (v0.6.230: a formatação de dentro fica); se não der, vira parágrafos simples */
export function comTextoDaNota(partes, t, id, tx) {
  const T = tipoNota(t), xml = texto(partes, T.parte);
  const re = new RegExp(`<${T.nota}\\b[^>]*\\sw:id="${id}"[^>]*>[\\s\\S]*?</${T.nota}>`);
  if (!xml || !re.test(xml)) return partes;
  const ja = estiloDaNota(partes, t), dela = lerNotas(partes, t).find((n) => n.id === String(id)), linhas = String(tx).split('\n');
  if (dela && dela.paragrafos.length === linhas.length && !dela.paragrafos.some((p) => /<w:br\b/.test(p))) {
    const novos = dela.paragrafos.map((p, i) => comTrechoNovo(p, (i === 0 && /^ /.test(textoDoP(p)) ? ' ' : '') + linhas[i]));
    if (novos.every(Boolean)) return comParte(partes, T.parte, xml.replace(re, (tudo) => dela.paragrafos.reduce((s, p, i) => s.replace(p, () => novos[i]), tudo)));
  }
  const nota = notaXml(T, id, tx).replace(new RegExp(`w:val="${T.idTexto}"`, 'g'), `w:val="${ja.texto || T.idTexto}"`).replace(new RegExp(`w:val="${T.idRef}"`, 'g'), `w:val="${ja.ref || T.idRef}"`);
  if (dela && dela.paragrafos.length && !dela.paragrafos.some((p) => /<w:br\b/.test(p))) { /* v0.6.300: com uma linha a mais ou a menos, o resto da nota perdia a letra */
    const simples = nota.match(/<w:p\b[\s\S]*?<\/w:p>/g) || [], ls = linhas.map((l, i) => (i === 0 && /^ /.test(textoDoP(dela.paragrafos[0])) ? ' ' : '') + l), novos = comLinhasNovas(dela.paragrafos, ls, (t) => simples[ls.indexOf(t)] || simples[simples.length - 1]);
    return comParte(partes, T.parte, xml.replace(re, (tudo) => { const i = tudo.indexOf(dela.paragrafos[0]), u = dela.paragrafos[dela.paragrafos.length - 1], f = tudo.lastIndexOf(u) + u.length; return i < 0 ? nota : tudo.slice(0, i) + novos.join('') + tudo.slice(f); }));
  }
  return comParte(partes, T.parte, xml.replace(re, () => nota));
}
/** v0.6.285: troca os parágrafos da nota id pelos novos (mesma quantidade) */
export function comParteDaNota(partes, T, id, velhos, novos) {
  const xml = texto(partes, T.parte), re = new RegExp(`<${T.nota}\\b[^>]*\\sw:id="${id}"[^>]*>[\\s\\S]*?</${T.nota}>`); if (!xml) return partes;
  return comParte(partes, T.parte, xml.replace(re, (tudo) => velhos.reduce((s, p, i) => s.replace(p, () => novos[i]), tudo)));
}
/** tira notas (ids) da parte */
export function semNotas(partes, t, ids) {
  const T = tipoNota(t);
  let xml = texto(partes, T.parte);
  if (!xml) return partes;
  for (const id of ids) xml = xml.replace(new RegExp(`<${T.nota}\\b[^>]*\\sw:id="${id}"[^>]*>[\\s\\S]*?</${T.nota}>`), '');
  return comParte(partes, T.parte, xml);
}

/** antes de salvar como Word: a nota sem marca no texto (a marca foi apagada) sai, e a marca sem nota também. Devolve { partes, corpo } */
export function limparNotas(partes, corpo) {
  let p = partes, c = corpo;
  const marcas = marcasNoCorpo(c);
  for (const t of ['f', 'e']) {
    const T = tipoNota(t), nas = new Set(marcas.filter((m) => m.t === t).map((m) => m.id)), lista = lerNotas(p, t);
    if (!lista.length && !nas.size) continue;
    const ids = new Set(lista.map((n) => n.id));
    const sobra = lista.filter((n) => !nas.has(n.id)).map((n) => n.id);
    if (sobra.length) p = semNotas(p, t, sobra);
    const soltas = [...nas].filter((id) => !ids.has(id));
    if (soltas.length) {
      const re = new RegExp(`<w:r\\b[^>]*>(?:(?!</w:r>)[\\s\\S])*?<${T.ref}\\b[^>]*\\sw:id="(?:${soltas.join('|')})"[^>]*/>(?:(?!</w:r>)[\\s\\S])*?</w:r>`, 'g');
      const limpa = (b) => (typeof b === 'string' ? b.replace(re, '') : b);
      c = { ...c, blocos: c.blocos.map((b) => ({ ...b, ...(b.bruto ? { bruto: limpa(b.bruto) } : {}), ...(b.itens ? { itens: b.itens.map((i) => (i.bruto ? { ...i, bruto: limpa(i.bruto) } : i)).filter((i) => i.tipo !== 'ilha' || i.bruto) } : {}) })) };
    }
  }
  return { partes: p, corpo: c };
}

/* ---------- opções de notas (Referências › Notas de Rodapé › Opções): formato e começo da numeração ---------- */
const FORMATOS = ['decimal', 'lowerLetter', 'upperLetter', 'lowerRoman', 'upperRoman', 'chicago'];
/** formato e começo da numeração de um tipo de nota, como estão no settings.xml (padrão do Word: 1, 2, 3 nas de rodapé; i, ii, iii nas de fim) */
export function opcoesDeNotas(partes, t) {
  const T = tipoNota(t), set = texto(partes, SET);
  const m = new RegExp(`<${T.pr}\\b[^>]*>([\\s\\S]*?)</${T.pr}>`).exec(set);
  const fmt = m && /<w:numFmt\b[^>]*\sw:val="([A-Za-z]+)"/.exec(m[1]), ini = m && /<w:numStart\b[^>]*\sw:val="(\d+)"/.exec(m[1]);
  return { fmt: fmt && FORMATOS.includes(fmt[1]) ? fmt[1] : (t === 'e' ? 'lowerRoman' : 'decimal'), ini: ini ? Math.max(1, Number(ini[1])) : 1 };
}
/** grava o formato e o começo (settings.xml); a nota -1 e a 0 (traços) ficam */
export function comOpcoesDeNotas(partes, t, { fmt, ini }) {
  const T = tipoNota(t), set = texto(partes, SET);
  if (!set) return partes;
  const pr = `<${T.pr}>${fmt && fmt !== 'decimal' || t === 'e' && fmt ? `<w:numFmt w:val="${fmt}"/>` : ''}${ini && ini > 1 ? `<w:numStart w:val="${ini}"/>` : ''}<${T.nota} w:id="-1"/><${T.nota} w:id="0"/></${T.pr}>`;
  const re = new RegExp(`<${T.pr}\\b[^>]*>[\\s\\S]*?</${T.pr}>|<${T.pr}\\b[^>]*/>`);
  const novo = re.test(set) ? set.replace(re, () => pr) : set.includes('<w:compat') ? set.replace(/<w:compat\b/, pr + '<w:compat') : set.replace(/<\/w:settings>\s*$/, pr + '</w:settings>');
  return comParte(partes, SET, novo);
}
const ROMANOS = [[1000, 'm'], [900, 'cm'], [500, 'd'], [400, 'cd'], [100, 'c'], [90, 'xc'], [50, 'l'], [40, 'xl'], [10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']];
/** o número escrito no formato (1, a, A, i, I, *) */
export function formatoDeNumero(fmt, n) {
  n = Math.max(1, Math.floor(n));
  if (fmt === 'lowerLetter' || fmt === 'upperLetter') { let s = '', k = n; while (k > 0) { k--; s = String.fromCharCode(97 + (k % 26)) + s; k = Math.floor(k / 26); } return fmt === 'upperLetter' ? s.toUpperCase() : s; }
  if (fmt === 'lowerRoman' || fmt === 'upperRoman') { let s = '', k = n; for (const [v, r] of ROMANOS) while (k >= v) { s += r; k -= v; } return fmt === 'upperRoman' ? s.toUpperCase() : s; }
  if (fmt === 'chicago') { const sim = ['*', '†', '‡', '§']; return sim[(n - 1) % 4].repeat(Math.floor((n - 1) / 4) + 1); }
  return String(n);
}
/** converte notas entre rodapé e fim: devolve { partes, corpo } com as marcas e os textos trocados de lugar (ids novos no destino) */
export function converterNotas(partes, corpo, de, ids, textoDoc = '') {
  const para = de === 'f' ? 'e' : 'f', D = tipoNota(de), P = tipoNota(para);
  let p = partes, c = corpo;
  const lista = lerNotas(p, de), mapa = new Map();
  let prox = Number(idNotaLivre(p, para, textoDoc));
  for (const n of lista) if (ids.includes(n.id)) mapa.set(n.id, String(prox++));
  if (!mapa.size) return { partes, corpo };
  for (const [velho, novo] of mapa) { const n = lista.find((x) => x.id === velho); p = comNota(p, para, novo, n.texto); }
  p = semNotas(p, de, [...mapa.keys()]);
  const idD = estiloDaNota(partes, de).ref || D.idRef, idP = estiloDaNota(p, para).ref || P.idRef;
  const troca = (b) => (typeof b === 'string' && b.includes(D.ref) ? b.replace(new RegExp(`<${D.ref}\\b([^>]*?)\\sw:id="(\\d+)"`, 'g'), (m0, mid, id) => (mapa.has(id) ? `<${P.ref}${mid} w:id="${mapa.get(id)}"` : m0)).replace(`<w:rStyle w:val="${idD}"/>`, `<w:rStyle w:val="${idP}"/>`) : b);
  c = { ...c, blocos: c.blocos.map((b) => ({ ...b, ...(b.bruto ? { bruto: troca(b.bruto) } : {}), ...(b.itens ? { itens: b.itens.map((i) => (i.bruto ? { ...i, bruto: troca(i.bruto) } : i)) } : {}) })) };
  return { partes: p, corpo: c, mapa };
}
