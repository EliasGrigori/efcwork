/* Vértice Docs · Documento (v0.6.151, 0.7.6c): Citações e Bibliografia, como no Word, nos estilos ABNT, APA e Vancouver.
   - As fontes do documento ficam como o Word guarda: customXml/itemN.xml (b:Sources, com o estilo escolhido), itemPropsN.xml e as ligações.
   - Citação no texto: controle de conteúdo com <w:citation/> e o campo CITATION <marca> (\p página); o texto aparece no estilo.
   - Bibliografia: controle de conteúdo da galeria "Bibliographies" com o título e uma entrada por fonte (campo BIBLIOGRAPHY).
   - A Lista Mestra (fontes para usar em outros documentos) fica no aparelho (quem guarda é a tela).
   Parte sem tela (testada no node). */
import { escapar, desescapar } from './docx/xmlBruto.js';

export const ESTILOS = { ABNT: 'ABNT (NBR 6023)', APA: 'APA (7ª edição)', Vancouver: 'Vancouver' };
export const TIPOS = { livro: 'Livro', artigo: 'Artigo de revista', site: 'Site', relatorio: 'Relatório ou norma', outro: 'Outro documento' };
const TIPO_WORD = { livro: 'Book', artigo: 'JournalArticle', site: 'InternetSite', relatorio: 'Report', outro: 'Misc' };
const DE_WORD = Object.fromEntries(Object.entries(TIPO_WORD).map(([k, v]) => [v, k]));
const NS_B = 'http://schemas.openxmlformats.org/officeDocument/2006/bibliography';
const XSL = { ABNT: '\\ABNT.XSL', APA: '\\APASixthEditionOfficeOnline.xsl', Vancouver: '\\VANCOUVER.XSL' };
const MESES = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.'];
const MESES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const e = (s) => escapar(String(s == null ? '' : s));
const at = (s) => e(s).replace(/"/g, '&quot;');
const tag1 = (x, nome) => { const m = new RegExp(`<b:${nome}>([\\s\\S]*?)</b:${nome}>`).exec(x); return m ? desescapar(m[1]) : ''; };

/* ---------- a fonte ---------- */
/** "Silva, João Pedro" → { sobrenome: 'Silva', nome: 'João Pedro' }; sem vírgula: a última palavra é o sobrenome */
/** v0.6.230 (Grok 151.3): nome de instituição (sem vírgula): fica inteiro, como o Word faz com o autor corporativo */
export const ehInstituicao = (s) => /\b(institut\w*|associa\w+|ag[êe]ncia|minist[ée]rio|secretaria|universidade|faculdade|escola|col[ée]gio|centro|funda[çc][ãa]o|empresa|companhia|cooperativa|sindicato|federa[çc][ãa]o|confedera[çc][ãa]o|conselho|departamento|governo|prefeitura|c[âa]mara|tribunal|organiza[çc][ãa]o|comit[êe]|comiss[ãa]o|laborat[óo]rio|servi[çc]o|superintend[êe]ncia|banco|editora|normas|grupo|ltda|s\.a\.?|s\/a)(?=$|[\s.,])/i.test(s) || /^[A-ZÀ-Ú0-9&.\-]{2,}$/.test(s);
export function lerAutor(t) {
  const s = String(t || '').trim(); if (!s) return null;
  if (s.includes(',')) { const [a, ...b] = s.split(','); return { sobrenome: a.trim(), nome: b.join(',').trim() }; }
  if (/\s/.test(s) && ehInstituicao(s)) return { sobrenome: s, nome: '', entidade: true };
  const p = s.split(/\s+/); return p.length === 1 ? { sobrenome: p[0], nome: '' } : { sobrenome: p.pop(), nome: p.join(' ') };
}
export const autoresDoTexto = (t) => String(t || '').split(/\n|;/).map(lerAutor).filter(Boolean).slice(0, 20);
export const textoDosAutores = (a) => (a || []).map((x) => x.sobrenome + (x.nome ? ', ' + x.nome : '')).join('\n');
/** a marca da fonte (como o Word: 3 letras do sobrenome + 2 do ano), sem repetir */
export function marcaNova(f, usadas) {
  const base = ((f.autores && f.autores[0] ? f.autores[0].sobrenome : f.titulo) || 'Fonte').normalize('NFD').replace(/[^A-Za-z]/g, '').slice(0, 3) + String(f.ano || '').slice(-2);
  let t = base || 'Fon', k = 1; while (usadas.has(t)) t = base + (++k);
  usadas.add(t); return t;
}

/* ---------- as fontes no arquivo (customXml) ---------- */
/** a parte do customXml que tem as fontes: { nome, xml } ou null */
export function parteDasFontes(partes) {
  const p = partes.find((x) => /^customXml\/item\d+\.xml$/.test(x.nome) && x.texto && x.texto.includes(NS_B) && /<b:Sources\b/.test(x.texto));
  return p ? { nome: p.nome, xml: p.texto } : null;
}
export function lerFontes(partes) {
  const p = parteDasFontes(partes); if (!p) return { fontes: [], estilo: 'ABNT' };
  const nome = (/StyleName="([^"]*)"/.exec(p.xml) || [])[1] || '';
  const estilo = /apa/i.test(nome) ? 'APA' : /vancouver/i.test(nome) ? 'Vancouver' : 'ABNT';
  const fontes = [...p.xml.matchAll(/<b:Source>([\s\S]*?)<\/b:Source>/g)].map((m) => {
    const x = m[1], autores = [...x.matchAll(/<b:Person>([\s\S]*?)<\/b:Person>/g)].map((q) => ({ sobrenome: tag1(q[1], 'Last'), nome: [tag1(q[1], 'First'), tag1(q[1], 'Middle')].filter(Boolean).join(' ') }));
    const corp = tag1(x, 'Corporate');
    const ac = [tag1(x, 'YearAccessed'), tag1(x, 'MonthAccessed'), tag1(x, 'DayAccessed')];
    const mes = ac[1] ? (/^\d+$/.test(ac[1]) ? Number(ac[1]) : MESES_EN.findIndex((n) => ac[1].toLowerCase().startsWith(n.toLowerCase())) + 1) : 0;
    return { tag: tag1(x, 'Tag'), tipo: DE_WORD[tag1(x, 'SourceType')] || 'outro', autores: corp ? [{ sobrenome: corp, nome: '', entidade: true }] : autores, titulo: tag1(x, 'Title'), ano: tag1(x, 'Year'), local: tag1(x, 'City'), editora: tag1(x, 'Publisher'), edicao: tag1(x, 'Edition'), revista: tag1(x, 'JournalName'), volume: tag1(x, 'Volume'), numero: tag1(x, 'Issue'), paginas: tag1(x, 'Pages'), url: tag1(x, 'URL'), instituicao: tag1(x, 'Institution'), acesso: ac[0] && mes ? `${ac[0]}-${String(mes).padStart(2, '0')}-${String(ac[2] || 1).padStart(2, '0')}` : '' };
  });
  return { fontes, estilo };
}
function fonteXml(f, guid) {
  const pessoas = (f.autores || []).filter((a) => !a.entidade).map((a) => `<b:Person><b:Last>${e(a.sobrenome)}</b:Last>${a.nome ? `<b:First>${e(a.nome)}</b:First>` : ''}</b:Person>`).join('');
  const ent = (f.autores || []).find((a) => a.entidade);
  const autor = ent ? `<b:Author><b:Author><b:Corporate>${e(ent.sobrenome)}</b:Corporate></b:Author></b:Author>` : pessoas ? `<b:Author><b:Author><b:NameList>${pessoas}</b:NameList></b:Author></b:Author>` : '';
  const c = (n, v) => (v ? `<b:${n}>${e(v)}</b:${n}>` : '');
  const ac = /^(\d{4})-(\d{2})-(\d{2})$/.exec(f.acesso || '');
  return `<b:Source><b:Tag>${e(f.tag)}</b:Tag><b:SourceType>${TIPO_WORD[f.tipo] || 'Misc'}</b:SourceType><b:Guid>{${guid}}</b:Guid>${autor}${c('Title', f.titulo)}${c('Year', f.ano)}${c('City', f.local)}${c('Publisher', f.editora)}${c('Edition', f.edicao)}${c('JournalName', f.revista)}${c('Volume', f.volume)}${c('Issue', f.numero)}${c('Pages', f.paginas)}${c('Institution', f.instituicao)}${c('URL', f.url)}${ac ? c('YearAccessed', ac[1]) + c('MonthAccessed', MESES_EN[Number(ac[2]) - 1]) + c('DayAccessed', String(Number(ac[3]))) : ''}</b:Source>`;
}
const guidDe = (s) => { let h = 0; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; const x = (h.toString(16) + '0000000000000000000000000000').slice(0, 32).toUpperCase(); return `${x.slice(0, 8)}-${x.slice(8, 12)}-${x.slice(12, 16)}-${x.slice(16, 20)}-${x.slice(20, 32)}`; };
const comParte = (partes, nome, t) => (partes.some((p) => p.nome === nome) ? partes.map((p) => (p.nome === nome ? { nome, texto: t } : p)) : [...partes, { nome, texto: t }]);
const textoDe = (partes, nome) => (partes.find((p) => p.nome === nome) || {}).texto || '';
/** grava as fontes e o estilo no arquivo (cria a parte customXml, as ligações e o tipo quando faltam) */
export function comFontes(partes, fontes, estilo = 'ABNT') {
  const atual = parteDasFontes(partes);
  let nome = atual ? atual.nome : '', p = partes;
  if (!nome) { let n = 1; while (partes.some((x) => x.nome === `customXml/item${n}.xml`)) n++; nome = `customXml/item${n}.xml`; }
  const n = /item(\d+)\.xml$/.exec(nome)[1];
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<b:Sources SelectedStyle="${at(XSL[estilo] || XSL.ABNT)}" StyleName="${at(estilo)}" Version="6" xmlns:b="${NS_B}" xmlns="${NS_B}">${fontes.map((f) => fonteXml(f, guidDe(f.tag + f.titulo))).join('')}</b:Sources>`;
  p = comParte(p, nome, xml);
  if (!atual) {
    const guid = guidDe('vertice-fontes-' + n);
    p = comParte(p, `customXml/itemProps${n}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n<ds:datastoreItem ds:itemID="{${guid}}" xmlns:ds="http://schemas.openxmlformats.org/officeDocument/2006/customXml"><ds:schemaRefs><ds:schemaRef ds:uri="${NS_B}"/></ds:schemaRefs></ds:datastoreItem>`);
    p = comParte(p, `customXml/_rels/item${n}.xml.rels`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXmlProps" Target="itemProps${n}.xml"/></Relationships>`);
    const rels = textoDe(p, 'word/_rels/document.xml.rels');
    if (rels && !rels.includes(`../customXml/item${n}.xml`)) {
      let k = 1; while (rels.includes(`Id="rIdF${k}"`)) k++;
      p = comParte(p, 'word/_rels/document.xml.rels', rels.replace('</Relationships>', `<Relationship Id="rIdF${k}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml" Target="../customXml/item${n}.xml"/></Relationships>`));
    }
    const ct = textoDe(p, '[Content_Types].xml');
    if (ct && !ct.includes(`/customXml/itemProps${n}.xml`)) p = comParte(p, '[Content_Types].xml', ct.replace('</Types>', `<Override PartName="/customXml/itemProps${n}.xml" ContentType="application/vnd.openxmlformats-officedocument.customXmlProperties+xml"/></Types>`));
  }
  return p;
}

/* ---------- os textos nos três estilos ---------- */
const iniciais = (nome, ponto = true) => String(nome || '').split(/[\s-]+/).filter(Boolean).map((p) => p[0].toUpperCase() + (ponto ? '.' : '')).join(ponto ? ' ' : '');
const dataAcesso = (iso, estilo) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || ''); if (!m) return ''; const d = Number(m[3]), mm = Number(m[2]) - 1; return estilo === 'Vancouver' ? `${m[1]} ${MESES[mm].replace('.', '')} ${d}` : `${d} ${MESES[mm]} ${m[1]}`; };
const sob = (a) => a.sobrenome || '';
/** o texto da citação: (SILVA, 2020), (Silva, 2020), (1) — com a página quando houver */
export function textoDaCitacao(f, estilo, { pagina = '', numero = 1 } = {}) {
  if (!f) return '(Fonte não encontrada)';
  const pg = pagina ? `, p. ${pagina}` : '';
  if (estilo === 'Vancouver') return `(${numero}${pg})`;
  const a = f.autores || [], ano = f.ano || 's.d.';
  let quem;
  if (!a.length) quem = estilo === 'ABNT' ? String(f.titulo || '').split(/\s+/)[0].toUpperCase() + (String(f.titulo || '').split(/\s+/).length > 1 ? ' ...' : '') : `${f.titulo || 'Sem título'}`;
  else if (estilo === 'ABNT') quem = a.length > 3 ? sob(a[0]).toUpperCase() + ' et al.' : a.map((x) => sob(x).toUpperCase()).join('; ');
  else quem = a.length >= 3 ? sob(a[0]) + ' et al.' : a.map(sob).join(' & ');
  return `(${quem}, ${ano}${pg})`;
}
/** a entrada da bibliografia em pedaços: [{ t, b?, i? }] (negrito no ABNT, itálico no APA) */
export function entrada(f, estilo, numero = 1) {
  const a = f.autores || [], P = [], t = (x, o = {}) => { if (x) P.push({ t: x, ...o }); };
  const fim = (s) => (/[.?!]$/.test(s) ? s : s + '.');
  if (estilo === 'ABNT') {
    const quem = !a.length ? '' : a.length > 3 ? `${sob(a[0]).toUpperCase()}, ${a[0].nome} et al. ` : a.map((x) => (x.entidade ? x.sobrenome.toUpperCase() : `${sob(x).toUpperCase()}${x.nome ? ', ' + x.nome : ''}`)).join('; ') + '. ';
    t(quem.replace(/\.\. $/, '. '));
    if (f.tipo === 'artigo') { t(fim(f.titulo || 'Sem título') + ' '); t(f.revista || '', { b: true }); t((f.revista ? ', ' : '') + [f.volume && 'v. ' + f.volume, f.numero && 'n. ' + f.numero, f.paginas && 'p. ' + f.paginas, f.ano || '[s.d.]'].filter(Boolean).join(', ') + '.'); }
    else {
      t(f.titulo || 'Sem título', { b: true }); t('. ');
      if (f.edicao) t(`${String(f.edicao).replace(/\D/g, '') || f.edicao}. ed. `);
      if (f.tipo === 'site') { t(`${f.editora ? f.editora + ', ' : ''}${f.ano || '[s.d.]'}.`); if (f.url) t(` Disponível em: ${f.url}.`); if (f.acesso) t(` Acesso em: ${dataAcesso(f.acesso, 'ABNT')}`); }
      else t(`${f.local || '[S.l.]'}: ${f.editora || f.instituicao || '[s.n.]'}, ${f.ano || '[s.d.]'}.`);
    }
  } else if (estilo === 'APA') {
    const nm = (x) => (x.entidade ? x.sobrenome : `${sob(x)}${x.nome ? ', ' + iniciais(x.nome) : ''}`);
    const quem = !a.length ? '' : a.length === 1 ? nm(a[0]) : a.slice(0, -1).map(nm).join(', ') + ', & ' + nm(a[a.length - 1]);
    if (quem) t(fim(quem) + ' ');
    t(`(${f.ano || 's.d.'}). `);
    if (f.tipo === 'artigo') { t(fim(f.titulo || 'Sem título') + ' '); t(f.revista || '', { i: true }); if (f.volume) { if (f.revista) t(', '); t(f.volume, { i: true }); } const r = `${f.numero ? '(' + f.numero + ')' : ''}${f.paginas ? (f.revista || f.volume || f.numero ? ', ' : '') + f.paginas : ''}`; if (r || f.revista || f.volume) t(r + '.'); }
    else { t(f.titulo || 'Sem título', { i: true }); t('. '); if (f.edicao && f.tipo === 'livro') t(`(${String(f.edicao).replace(/\D/g, '') || f.edicao}ª ed.). `); if (f.editora || f.instituicao) t(fim(f.editora || f.instituicao) + ' '); if (f.url) t(f.url); }
  } else {
    const nm = (x) => (x.entidade ? x.sobrenome : `${sob(x)}${x.nome ? ' ' + iniciais(x.nome, false) : ''}`);
    t(`${numero}. `);
    if (a.length) t((a.length > 6 ? a.slice(0, 6).map(nm).join(', ') + ', et al' : a.map(nm).join(', ')) + '. ');
    if (f.tipo === 'artigo') t(`${fim(f.titulo || 'Sem título')} ${f.revista ? fim(f.revista) + ' ' : ''}${f.ano || ''}${f.volume ? ';' + f.volume : ''}${f.numero ? '(' + f.numero + ')' : ''}${f.paginas ? ':' + f.paginas : ''}.`);
    else if (f.tipo === 'site') t(`${f.titulo || 'Sem título'} [Internet]. ${f.ano || ''}${f.acesso ? ` [citado ${dataAcesso(f.acesso, 'Vancouver')}]` : ''}. ${f.url ? 'Disponível em: ' + f.url : ''}`.trim());
    else t(`${fim(f.titulo || 'Sem título')}${f.edicao ? ' ' + (String(f.edicao).replace(/\D/g, '') || f.edicao) + 'ª ed.' : ''} ${f.local ? f.local + ': ' : ''}${f.editora || f.instituicao || ''}; ${f.ano || ''}.`.replace(/\s+/g, ' '));
  }
  return P;
}
export const textoDaEntrada = (f, estilo, n) => entrada(f, estilo, n).map((x) => x.t).join('').replace(/\s+/g, ' ').trim();
/** a ordem da bibliografia: ABNT e APA pelo sobrenome do 1º autor (e o ano); Vancouver pela ordem da 1ª citação (as não citadas no fim) */
export function ordem(fontes, estilo, citadas = []) {
  if (estilo === 'Vancouver') { const pos = (f) => { const i = citadas.indexOf(f.tag); return i < 0 ? 1e6 + fontes.indexOf(f) : i; }; return [...fontes].sort((a, b) => pos(a) - pos(b)); }
  const chave = (f) => ((f.autores[0] ? f.autores[0].sobrenome : f.titulo) || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase() + '|' + (f.ano || '');
  return [...fontes].sort((a, b) => chave(a).localeCompare(chave(b)));
}
/** número de cada fonte no Vancouver: Map marca → número */
export const numeros = (fontes, citadas) => new Map(ordem(fontes, 'Vancouver', citadas).map((f, i) => [f.tag, i + 1]));

/* ---------- citação e bibliografia no texto ---------- */
const campo = (f) => `<w:r><w:fldChar w:fldCharType="${f}"/></w:r>`;
/** a citação (controle de conteúdo com <w:citation/>) */
export function citacaoXml(tag, texto, pagina = '', semente = 1) {
  const cod = ` CITATION ${tag} \\l 1046${pagina ? ' \\p ' + pagina : ''} `;
  return `<w:sdt><w:sdtPr><w:id w:val="${300000 + (semente % 600000)}"/><w:citation/></w:sdtPr><w:sdtContent>${campo('begin')}<w:r><w:instrText xml:space="preserve">${e(cod)}</w:instrText></w:r>${campo('separate')}<w:r><w:rPr><w:noProof/></w:rPr><w:t xml:space="preserve">${e(texto)}</w:t></w:r>${campo('end')}</w:sdtContent></w:sdt>`;
}
export const ehCitacao = (b) => /^<w:sdt>\s*<w:sdtPr>(?:(?!<\/w:sdtPr>)[\s\S])*<w:citation\/>/.test(String(b || ''));
/** { tag, pagina } de uma citação */
export function lerCitacao(b) {
  const m = /<w:instrText[^>]*>\s*CITATION\s+(\S+)([^<]*)<\/w:instrText>/.exec(String(b || ''));
  if (!m) return null;
  const pg = /\\p\s+(\S+)/.exec(desescapar(m[2]));
  return { tag: desescapar(m[1]), pagina: pg ? pg[1] : '' };
}
export const ehBibliografia = (b) => !!b && b.includes('<w:docPartGallery w:val="Bibliographies"/>');
export const tituloDaBibliografia = (b) => { const m = /<w:sdtContent><w:p><w:pPr><w:pStyle w:val="[^"]*"\/><\/w:pPr><w:r><w:t[^>]*>([^<]*)<\/w:t>/.exec(String(b || '')); return m ? desescapar(m[1]) : ''; };
/** a bibliografia inteira: título (estilo Título 1, ou nada) e uma entrada por fonte, com recuo deslocado no APA e ABNT alinhado à esquerda */
export function bibliografiaXml(fontes, estilo, { titulo = 'Referências', estiloTitulo = '', citadas = [] } = {}, semente = 1) {
  const lista = ordem(fontes, estilo, citadas), nums = numeros(fontes, citadas);
  const pPr = estilo === 'APA' ? '<w:pPr><w:spacing w:after="120"/><w:ind w:left="720" w:hanging="720"/></w:pPr>' : estilo === 'Vancouver' ? '<w:pPr><w:spacing w:after="120"/><w:ind w:left="360" w:hanging="360"/></w:pPr>' : '<w:pPr><w:spacing w:after="240"/></w:pPr>';
  const run = (x) => `<w:r>${x.b || x.i ? `<w:rPr>${x.b ? '<w:b/><w:bCs/>' : ''}${x.i ? '<w:i/><w:iCs/>' : ''}</w:rPr>` : ''}<w:t xml:space="preserve">${e(x.t)}</w:t></w:r>`;
  const ps = [];
  if (titulo) ps.push(`<w:p><w:pPr><w:pStyle w:val="${estiloTitulo || 'Ttulo1'}"/></w:pPr><w:r><w:t xml:space="preserve">${e(titulo)}</w:t></w:r></w:p>`);
  const ini = campo('begin') + `<w:r><w:instrText xml:space="preserve"> BIBLIOGRAPHY \\l 1046 </w:instrText></w:r>` + campo('separate');
  if (!lista.length) ps.push(`<w:p>${pPr}${ini}<w:r><w:t xml:space="preserve">Não há fontes no documento atual.</w:t></w:r>${campo('end')}</w:p>`);
  lista.forEach((f, i) => ps.push(`<w:p>${pPr}${i === 0 ? ini : ''}${entrada(f, estilo, nums.get(f.tag)).map(run).join('')}${i === lista.length - 1 ? campo('end') : ''}</w:p>`));
  return `<w:sdt><w:sdtPr><w:id w:val="${400000 + (semente % 500000)}"/><w:docPartObj><w:docPartGallery w:val="Bibliographies"/><w:docPartUnique/></w:docPartObj></w:sdtPr><w:sdtContent>${ps.join('')}</w:sdtContent></w:sdt>`;
}
