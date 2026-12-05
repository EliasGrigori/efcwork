/* Vértice Docs · Documento (v0.6.140, 0.7.4a): os Controles de Conteúdo do Word (aba Desenvolvedor), no XML do Word (w:sdt).
   Texto simples (w:text), Texto formatado (sem tipo), Caixa de seleção (w14:checkbox), Lista suspensa (w:dropDownList),
   Caixa de combinação (w:comboBox), Seletor de data (w:date), Imagem (w:picture) ficam DENTRO do parágrafo (um trecho);
   Seção repetida (w15:repeatingSection) e Galeria de blocos de construção (w:docPartList) ficam entre os parágrafos (um bloco).
   Só regras e XML: a tela (preencher, Modo de Design, Propriedades) fica em controlesVista.js. */
import { escapar } from './docx/xmlBruto.js';

export const NS_W14 = 'http://schemas.microsoft.com/office/word/2010/wordml', NS_W15 = 'http://schemas.microsoft.com/office/word/2012/wordml';
export const TIPOS_CC = {
  texto: 'Controle de Conteúdo de Texto Simples', formatado: 'Controle de Conteúdo de Texto Formatado', caixa: 'Controle de Conteúdo de Caixa de Seleção',
  lista: 'Controle de Conteúdo de Lista Suspensa', combinacao: 'Controle de Conteúdo de Caixa de Combinação', data: 'Controle de Conteúdo do Seletor de Data',
  imagem: 'Controle de Conteúdo de Imagem', repetida: 'Controle de Conteúdo de Seção Repetida', galeria: 'Controle de Conteúdo da Galeria de Blocos de Construção',
};
export const NOME_CURTO = { texto: 'Texto simples', formatado: 'Texto formatado', caixa: 'Caixa de seleção', lista: 'Lista suspensa', combinacao: 'Caixa de combinação', data: 'Data', imagem: 'Imagem', repetida: 'Seção repetida', galeria: 'Galeria de blocos' };
export const PLACEHOLDER = { texto: 'Clique ou toque aqui para inserir o texto.', formatado: 'Clique ou toque aqui para inserir o texto.', lista: 'Escolher um item.', combinacao: 'Escolher um item.', data: 'Clique ou toque aqui para inserir uma data.', imagem: 'Clique ou toque aqui para pôr uma imagem.' };
export const CAIXA = { marcada: '☒', vazia: '☐' };
export const FORMATOS_DATA = ['dd/MM/yyyy', 'dd/MM/yy', 'd/M/yyyy', "d 'de' MMMM 'de' yyyy", 'dddd, d \'de\' MMMM \'de\' yyyy', 'MM/yyyy', 'yyyy-MM-dd'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

const RPLC = '<w:rPr><w:color w:val="808080"/></w:rPr>'; /* o texto cinza do "clique aqui", como o estilo Texto do Espaço Reservado do Word */
const RCAIXA = '<w:rPr><w:rFonts w:ascii="MS Gothic" w:eastAsia="MS Gothic" w:hAnsi="MS Gothic" w:hint="eastAsia"/></w:rPr>';
const run = (t, rPr = '') => `<w:r>${rPr}<w:t xml:space="preserve">${escapar(t)}</w:t></w:r>`;
export const novoId = () => String(Math.floor(Math.random() * 2 ** 31) * (Math.random() < 0.5 ? -1 : 1) || 1);

/* ---------- ler ---------- */
const sdtPrDe = (b) => (/<w:sdtPr\b[^>]*>([\s\S]*?)<\/w:sdtPr>/.exec(b || '') || [])[1] || '';
const attr = (s, tag, a) => { const m = new RegExp(`<${tag}\\b([^>]*)\\/?>`).exec(s); return m ? (new RegExp(`\\b${a}="([^"]*)"`).exec(m[1]) || [])[1] ?? '' : null; };
const des = (t) => String(t || '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
export const ehControle = (b) => /^<w:sdt\b/.test(b || '');
/** o que o controle é: { tipo, titulo, marca, id, bloqueio, plc, marcado, itens: [{ texto, valor }], formato, data, multilinha } */
export function lerControle(b) {
  const p = sdtPrDe(b);
  const tipo = /<w15:repeatingSection\b/.test(p) ? 'repetida' : /<w:docPart(List|Obj)\b/.test(p) ? 'galeria' : /<w14:checkbox\b/.test(p) ? 'caixa' : /<w:dropDownList\b/.test(p) ? 'lista'
    : /<w:comboBox\b/.test(p) ? 'combinacao' : /<w:date\b/.test(p) ? 'data' : /<w:picture\b/.test(p) ? 'imagem' : /<w:text\b/.test(p) ? 'texto' : 'formatado';
  const itens = [...p.matchAll(/<w:listItem\b([^>]*)\/>/g)].map((m) => ({ texto: des((/w:displayText="([^"]*)"/.exec(m[1]) || [])[1] || ''), valor: des((/w:value="([^"]*)"/.exec(m[1]) || [])[1] || '') }));
  return {
    tipo, titulo: des(attr(p, 'w:alias', 'w:val') || ''), marca: des(attr(p, 'w:tag', 'w:val') || ''), id: attr(p, 'w:id', 'w:val') || '',
    bloqueio: attr(p, 'w:lock', 'w:val') || '', plc: /<w:showingPlcHdr\b/.test(p), marcado: /<w14:checked w14:val="(1|true)"/.test(p),
    itens, formato: attr(p, 'w:dateFormat', 'w:val') || 'dd/MM/yyyy', data: attr(p, 'w:date', 'w:fullDate') || '', multilinha: /<w:text\b[^>]*w:multiLine="(1|true)"/.test(p),
  };
}
/** o texto que o controle mostra (o de dentro do sdtContent) */
export function textoDoControle(b) {
  const c = (/<w:sdtContent>([\s\S]*)<\/w:sdtContent>/.exec(b || '') || [])[1] || '';
  return [...c.replace(/<w:drawing\b[\s\S]*?<\/w:drawing>/g, '').matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:br\/>/g)].map((m) => (m[1] != null ? des(m[1]) : '\n')).join('');
}
/** o controle impede apagar (sdtLocked) ou mudar o conteúdo (contentLocked)? */
export const naoApaga = (b) => /<w:lock w:val="(sdtLocked|sdtContentLocked)"/.test(sdtPrDe(b));
export const naoMuda = (b) => /<w:lock w:val="(contentLocked|sdtContentLocked)"/.test(sdtPrDe(b));

/* ---------- montar ---------- */
function prDe(tipo, o) {
  const cab = `${o.titulo ? `<w:alias w:val="${escapar(o.titulo)}"/>` : ''}${o.marca ? `<w:tag w:val="${escapar(o.marca)}"/>` : ''}<w:id w:val="${o.id || novoId()}"/>${o.bloqueio ? `<w:lock w:val="${o.bloqueio}"/>` : ''}`;
  const plc = o.plc ? '<w:showingPlcHdr/>' : '';
  const itens = (o.itens || []).map((i) => `<w:listItem w:displayText="${escapar(i.texto)}" w:value="${escapar(i.valor ?? i.texto)}"/>`).join('');
  const corpo = {
    texto: `<w:text${o.multilinha ? ' w:multiLine="1"' : ''}/>`, formatado: '',
    caixa: `<w14:checkbox xmlns:w14="${NS_W14}"><w14:checked w14:val="${o.marcado ? 1 : 0}"/><w14:checkedState w14:val="2612" w14:font="MS Gothic"/><w14:uncheckedState w14:val="2610" w14:font="MS Gothic"/></w14:checkbox>`,
    lista: `<w:dropDownList>${itens}</w:dropDownList>`, combinacao: `<w:comboBox>${itens}</w:comboBox>`,
    data: `<w:date${o.data ? ` w:fullDate="${o.data}"` : ''}><w:dateFormat w:val="${escapar(o.formato || 'dd/MM/yyyy')}"/><w:lid w:val="pt-BR"/><w:storeMappedDataAs w:val="dateTime"/><w:calendar w:val="gregorian"/></w:date>`,
    imagem: '<w:picture/>', repetida: `<w15:repeatingSection xmlns:w15="${NS_W15}"/>`, galeria: '<w:docPartList><w:docPartGallery w:val="Quick Parts"/></w:docPartList>',
  }[tipo];
  return `<w:sdtPr>${cab}${plc}${corpo}</w:sdtPr>`;
}
/** o controle novo (trecho, dentro do parágrafo) de um tipo; o: { titulo, marca } */
export function novoControle(tipo, o = {}) {
  if (tipo === 'caixa') return `<w:sdt>${prDe('caixa', o)}<w:sdtContent>${run(CAIXA.vazia, RCAIXA)}</w:sdtContent></w:sdt>`;
  const itens = tipo === 'lista' || tipo === 'combinacao' ? [{ texto: PLACEHOLDER.lista, valor: '' }] : undefined;
  return `<w:sdt>${prDe(tipo, { ...o, plc: true, itens })}<w:sdtContent>${run(PLACEHOLDER[tipo] || PLACEHOLDER.texto, RPLC)}</w:sdtContent></w:sdt>`;
}
const ITEM_REP = (dentro) => `<w:sdt><w:sdtPr><w:id w:val="${novoId()}"/><w15:repeatingSectionItem xmlns:w15="${NS_W15}"/></w:sdtPr><w:sdtContent>${dentro}</w:sdtContent></w:sdt>`;
/** Seção repetida (bloco) com um item: os parágrafos dados (XML) */
export function novaSecaoRepetida(paragrafos, o = {}) {
  return `<w:sdt>${prDe('repetida', o)}<w:sdtContent>${ITEM_REP(paragrafos || '<w:p/>')}</w:sdtContent></w:sdt>`;
}
/** os blocos prontos da Galeria (modelos inventados, do jeito do controle de qualidade) */
export const BLOCOS_PRONTOS = [
  { id: 'responsavel', nome: 'Responsável e data', xml: '<w:p><w:r><w:t xml:space="preserve">Responsável: ______________________________   Data: ___/___/______</w:t></w:r></w:p>' },
  { id: 'aprovacao', nome: 'Elaborado, revisado e aprovado', xml: ['Elaborado por: ______________________________', 'Revisado por: ______________________________', 'Aprovado por: ______________________________'].map((t) => `<w:p><w:r><w:t xml:space="preserve">${t}</w:t></w:r></w:p>`).join('') },
  { id: 'observacoes', nome: 'Observações', xml: '<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Observações:</w:t></w:r></w:p><w:p><w:r><w:t>____________________________________________________________</w:t></w:r></w:p><w:p><w:r><w:t>____________________________________________________________</w:t></w:r></w:p>' },
];
/** Galeria de blocos (bloco) com um bloco pronto */
export function novaGaleria(qual = 'responsavel', o = {}) {
  const b = BLOCOS_PRONTOS.find((x) => x.id === qual) || BLOCOS_PRONTOS[0];
  return `<w:sdt>${prDe('galeria', o)}<w:sdtContent>${b.xml}</w:sdtContent></w:sdt>`;
}

/* ---------- mudar ---------- */
const comPr = (b, pr) => b.replace(/<w:sdtPr\b[^>]*>[\s\S]*?<\/w:sdtPr>/, pr);
const comConteudo = (b, c) => b.replace(/<w:sdtContent>[\s\S]*<\/w:sdtContent>/, `<w:sdtContent>${c}</w:sdtContent>`);
/** o rPr do primeiro trecho de dentro (para o texto novo ficar com a mesma letra), sem a cor cinza do "clique aqui" */
const rPrDe = (b, plc) => { const r = (/<w:sdtContent>[\s\S]*?<w:r\b[^>]*>(<w:rPr>[\s\S]*?<\/w:rPr>)/.exec(b) || [])[1] || ''; return plc ? '' : r; };
/** escreve o texto (texto simples, formatado, combinação); vazio volta ao "clique aqui" */
export function comTexto(b, t) {
  const c = lerControle(b);
  const vazio = !String(t || '').length;
  const pr = prDe(c.tipo, { ...c, plc: vazio });
  if (vazio) return comConteudo(comPr(b, pr), run(PLACEHOLDER[c.tipo] || PLACEHOLDER.texto, RPLC));
  const rp = rPrDe(b, c.plc);
  const linhas = String(t).split('\n').map((l, i) => (i ? `<w:r>${rp}<w:br/></w:r>` : '') + run(l, rp)).join('');
  return comConteudo(comPr(b, pr), linhas);
}
/** marca ou desmarca a caixa */
export function comMarcado(b, marcado) {
  const c = lerControle(b);
  return comConteudo(comPr(b, prDe('caixa', { ...c, marcado })), run(marcado ? CAIXA.marcada : CAIXA.vazia, RCAIXA));
}
/** escolhe um item da lista (ou da combinação) */
export function comItem(b, i) {
  const c = lerControle(b), it = c.itens[i];
  if (!it) return b;
  if (!it.valor && i === 0 && it.texto === PLACEHOLDER.lista) return comConteudo(comPr(b, prDe(c.tipo, { ...c, plc: true })), run(PLACEHOLDER.lista, RPLC));
  return comConteudo(comPr(b, prDe(c.tipo, { ...c, plc: false })), run(it.texto, rPrDe(b, c.plc)));
}
/** formata a data ISO (aaaa-mm-dd) no formato do controle, em português */
export function formatarData(iso, fmt = 'dd/MM/yyyy') {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  if (!m) return '';
  const a = +m[1], me = +m[2], d = +m[3], dw = new Date(Date.UTC(a, me - 1, d)).getUTCDay(), p2 = (n) => String(n).padStart(2, '0');
  return fmt.replace(/'([^']*)'|dddd|dd|d|MMMM|MM|M|yyyy|yy/g, (x, lit) => (lit != null ? lit : { dddd: DIAS[dw], dd: p2(d), d: String(d), MMMM: MESES[me - 1], MM: p2(me), M: String(me), yyyy: String(a), yy: p2(a % 100) }[x]));
}
/** põe a data (ISO aaaa-mm-dd; vazio tira) */
export function comData(b, iso) {
  const c = lerControle(b);
  if (!iso) return comConteudo(comPr(b, prDe('data', { ...c, data: '', plc: true })), run(PLACEHOLDER.data, RPLC));
  return comConteudo(comPr(b, prDe('data', { ...c, data: `${iso.slice(0, 10)}T00:00:00Z`, plc: false })), run(formatarData(iso, c.formato), rPrDe(b, c.plc)));
}
/** põe a imagem (o trecho w:r com w:drawing) */
export const comImagem = (b, trecho) => comConteudo(comPr(b, prDe('imagem', { ...lerControle(b), plc: false })), trecho);
/** Propriedades: { titulo, marca, bloqueio, itens, formato, multilinha } (o conteúdo fica; a data é refeita no formato novo) */
export function comPropriedades(b, o) {
  const c = lerControle(b), n = { ...c, ...o };
  let out = comPr(b, prDe(c.tipo, n));
  if (c.tipo === 'data' && c.data && o.formato && o.formato !== c.formato) out = comConteudo(out, run(formatarData(c.data, o.formato), rPrDe(b, c.plc)));
  if ((c.tipo === 'lista' || c.tipo === 'combinacao') && c.plc && n.itens && n.itens[0]) out = comConteudo(out, run(n.itens[0].texto, RPLC));
  return out;
}

/* ---------- Seção repetida ---------- */
/** os itens da seção repetida: [{ xml (o sdt do item), paragrafos (XML de dentro), texto }] */
export function itensDaSecao(b) {
  const dentro = (/^<w:sdt\b[\s\S]*?<w:sdtContent>([\s\S]*)<\/w:sdtContent><\/w:sdt>$/.exec(b) || [])[1] || '';
  return [...dentro.matchAll(/<w:sdt>(?:(?!<w:sdt>)[\s\S])*?<w15:repeatingSectionItem\b[\s\S]*?<w:sdtContent>([\s\S]*?)<\/w:sdtContent><\/w:sdt>/g)].map((m) => ({ xml: m[0], paragrafos: m[1], texto: [...m[1].matchAll(/<w:p\b[\s\S]*?<\/w:p>|<w:p\/>/g)].map((p) => [...p[0].matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((t) => des(t[1])).join('')).join('\n') }));
}
/** refaz a seção repetida com os textos (um item por texto; cada linha vira um parágrafo, com o formato do 1º parágrafo do 1º item) */
export function comItensDaSecao(b, textos) {
  const itens = itensDaSecao(b), pri = (itens[0] && itens[0].paragrafos) || '<w:p/>';
  const pPr = (/<w:p\b[^>]*>(<w:pPr>[\s\S]*?<\/w:pPr>)/.exec(pri) || [])[1] || '', rPr = (/<w:r\b[^>]*>(<w:rPr>[\s\S]*?<\/w:rPr>)/.exec(pri) || [])[1] || '';
  const novos = (textos.length ? textos : ['']).map((t) => ITEM_REP(String(t).split('\n').map((l) => `<w:p>${pPr}${l ? run(l, rPr) : ''}</w:p>`).join(''))).join('');
  return comConteudo(b, novos);
}
/** os parágrafos que a tela desenha (os de todos os itens da seção repetida, ou os de dentro de outro controle de bloco) */
export function paragrafosDoBloco(b) {
  const itens = /<w15:repeatingSectionItem\b/.test(b) ? itensDaSecao(b) : null;
  if (itens) return itens.map((i) => i.paragrafos).join('');
  return (/<w:sdtContent>([\s\S]*)<\/w:sdtContent>/.exec(b) || [])[1] || '';
}
/** troca o bloco pronto da Galeria */
export const comBlocoPronto = (b, qual) => { const x = BLOCOS_PRONTOS.find((y) => y.id === qual); return x ? comConteudo(b, x.xml) : b; };
