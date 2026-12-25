/* Vértice Docs · Documento (v0.6.161, 0.7.8c): o que o Word confere antes de mandar o documento para alguém.
   Verificar Acessibilidade (Erros, Avisos e Dicas, com as ações recomendadas), Inspecionar Documento (o que fica escondido no
   arquivo: comentários, alterações, versões, propriedades, XML personalizado, cabeçalhos e rodapés, texto oculto, conteúdo
   invisível) e Verificar Compatibilidade (o que as versões antigas do Word não mostram). Só lê; as remoções devolvem a
   transação ou as partes novas, e quem chama grava (um passo no Desfazer). */
import { CORE } from './docx/propriedades.js';
import { todasAsSecoes, porSecao } from './secoes.js';
import { nivelTopico } from './buscaDoc.js';

const IMAGEM = /<pic:pic\b/, GRAFICO = /<cx?:chart\b/, GRUPO = /<wpg:wgp\b/, FORMA = /<wps:wsp\b/;
const comDesenho = (b) => /<wp:(inline|anchor)\b/.test(b || '');
const decorativa = (b) => /<adec:decorative\b[^>]*val="1"/.test(b || '');
const descricao = (b) => { const m = /<wp:docPr\b[^>]*?\sdescr="([^"]*)"/.exec(b || ''); return m ? m[1].trim() : ''; };
const nomeObj = (b) => { const m = /<wp:docPr\b[^>]*?\sname="([^"]*)"/.exec(b || ''); return m ? m[1] : ''; };
const flutuante = (b) => /<wp:anchor\b/.test(b || '');
const comTexto = (b) => /<wps:txbx\b/.test(b || '') && /<w:t[ >][^<]*\S/.test(b || '');
const oculta = (b) => /<wp:docPr\b[^>]*\shidden="(1|true)"/.test(b || '');

/* ---------- Verificar Acessibilidade ---------- */
const REALCE = { yellow: 'FFFF00', green: '00FF00', cyan: '00FFFF', magenta: 'FF00FF', blue: '0000FF', red: 'FF0000', darkBlue: '000080', darkCyan: '008080', darkGreen: '008000', darkMagenta: '800080', darkRed: '800000', darkYellow: '808000', darkGray: '808080', lightGray: 'C0C0C0', black: '000000', white: 'FFFFFF' };
const luz = (hex) => { const c = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
/** contraste entre duas cores (1 a 21); o WCAG pede 4,5 no texto comum e 3 no texto grande */
export function contraste(a, b) { const x = luz(a), y = luz(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
const corDe = (rPr) => { const m = /<w:color\b[^>]*\sw:val="([0-9A-Fa-f]{6})"/.exec(rPr || ''); return m ? m[1].toUpperCase() : null; };
const fundoDe = (xml) => {
  const h = /<w:highlight\b[^>]*\sw:val="(\w+)"/.exec(xml || ''); if (h && REALCE[h[1]]) return REALCE[h[1]];
  const s = /<w:shd\b[^>]*\sw:fill="([0-9A-Fa-f]{6})"/.exec(xml || ''); return s ? s[1].toUpperCase() : null;
};
const grande = (rPr) => { const s = /<w:sz\b[^>]*\sw:val="(\d+)"/.exec(rPr || ''), pt = s ? Number(s[1]) / 2 : 11, b = /<w:b(?:\s+w:val="(?:1|true|on)")?\s*\/>/.test(rPr || ''); return pt >= 18 || (b && pt >= 14); };
const LINK_VAGO = /^(clique aqui|clique|aqui|leia mais|saiba mais|mais|link|veja|veja mais|acesse|click here|here|read more|more)$/i;

/**
 * Os problemas do documento, como no painel Acessibilidade do Word.
 * nomes: Map id do estilo => nome (para os Títulos); fundo: cor da página (hex, sem #).
 * Cada achado: { tipo: 'erro'|'aviso'|'dica', cat, nome, pos, ate, no (posição do objeto), acoes: [id] }
 */
export function verificarAcessibilidade(doc, { nomes = new Map(), fundo = 'FFFFFF' } = {}) {
  const out = [];
  let img = 0, tab = 0, titAnterior = 0, titulos = 0, paragrafos = 0, vazios = [];
  const fecharVazios = () => { if (vazios.length >= 2) out.push({ tipo: 'aviso', cat: 'branco', nome: `${vazios.length} parágrafos vazios seguidos`, pos: vazios[0], ate: vazios[vazios.length - 1] + 2, acoes: [] }); vazios = []; };
  doc.descendants((n, pos, pai) => {
    const t = n.type.name;
    if (t === 'paragrafo') {
      const raiz = pai === doc;
      if (raiz) paragrafos++;
      if (raiz && !n.content.size) vazios.push(pos); else if (raiz) fecharVazios();
      const nv = nivelTopico(n.attrs.pPr, nomes);
      if (nv < 10 && raiz && n.textContent.trim()) {
        titulos++;
        if (titAnterior && nv > titAnterior + 1) out.push({ tipo: 'dica', cat: 'nivel', nome: `“${n.textContent.trim().slice(0, 40)}” (Título ${nv} depois de Título ${titAnterior})`, pos: pos + 1, ate: pos + n.nodeSize - 1, acoes: [] });
        titAnterior = nv;
      }
      /* contraste e espaços repetidos, trecho por trecho */
      const fundoPar = fundoDe(n.attrs.pPr) || fundo;
      let ruim = null;
      n.forEach((f, off) => {
        if (!f.isText) return;
        const m = f.marks.find((x) => x.type.name === 'formato'), rPr = m ? m.attrs.rPr : '', cor = corDe(rPr);
        if (cor && f.text.trim()) {
          const fd = fundoDe(rPr) || fundoPar;
          if (contraste(cor, fd) < (grande(rPr) ? 3 : 4.5)) { const a = pos + 1 + off; ruim = ruim ? { ...ruim, ate: a + f.nodeSize } : { pos: a, ate: a + f.nodeSize, cor, fd }; }
        }
        if (/ {4,}|\t{3,}/.test(f.text)) { const i = f.text.search(/ {4,}|\t{3,}/); out.push({ tipo: 'aviso', cat: 'branco', nome: 'Espaços seguidos usados para alinhar', pos: pos + 1 + off + i, ate: pos + 1 + off + i + (/ {4,}|\t{3,}/.exec(f.text)[0].length), acoes: [] }); }
      });
      if (ruim) out.push({ tipo: 'aviso', cat: 'contraste', nome: `“${doc.textBetween(ruim.pos, ruim.ate, ' ').trim().slice(0, 40)}” (#${ruim.cor} sobre #${ruim.fd})`, pos: ruim.pos, ate: ruim.ate, acoes: ['corAuto'] });
      return true;
    }
    if (t === 'ilhaInline' || t === 'ilhaBloco') {
      const b = n.attrs.bruto || '';
      if (n.attrs.nome === 'w:hyperlink') {
        const txt = (n.attrs.texto || '').trim();
        if (txt && (LINK_VAGO.test(txt) || /^(https?:\/\/|www\.)\S+$/i.test(txt))) out.push({ tipo: 'aviso', cat: 'link', nome: `“${txt.slice(0, 50)}”`, pos, ate: pos + n.nodeSize, no: pos, acoes: [] });
      }
      if (comDesenho(b) && (IMAGEM.test(b) || GRAFICO.test(b) || GRUPO.test(b) || (FORMA.test(b) && !comTexto(b)))) {
        img++;
        const nome = nomeObj(b) || (GRAFICO.test(b) ? 'Gráfico' : IMAGEM.test(b) ? 'Imagem' : 'Forma') + ' ' + img;
        if (!decorativa(b) && !descricao(b)) out.push({ tipo: 'erro', cat: 'alt', nome, pos, ate: pos + n.nodeSize, no: pos, acoes: ['alt', 'decorativa'] });
        if (flutuante(b)) out.push({ tipo: 'aviso', cat: 'embutido', nome, pos, ate: pos + n.nodeSize, no: pos, acoes: ['embutir'] });
      }
      if (t === 'ilhaBloco' && n.attrs.nome === 'w:tbl') {
        tab++;
        const tr1 = /<w:tr\b[\s\S]*?(?:<\/w:trPr>|<w:tc\b)/.exec(b);
        if (!(tr1 && /<w:tblHeader\b(?![^>]*w:val="(0|false)")/.test(tr1[0]))) out.push({ tipo: 'erro', cat: 'cabecalho', nome: 'Tabela ' + tab, pos, ate: pos + n.nodeSize, no: pos, acoes: [] });
        if (/<w:gridSpan\b|<w:vMerge\b/.test(b)) out.push({ tipo: 'aviso', cat: 'mescladas', nome: 'Tabela ' + tab, pos, ate: pos + n.nodeSize, no: pos, acoes: [] });
      }
      return false;
    }
    if (t === 'tabela') {
      fecharVazios(); tab++;
      const l1 = n.child(0);
      if (!/<w:tblHeader\b(?![^>]*w:val="(0|false)")/.test(l1.attrs.cabeca || '')) out.push({ tipo: 'erro', cat: 'cabecalho', nome: 'Tabela ' + tab, pos: pos + 3, ate: pos + 3, tabela: pos, acoes: ['cabecalho'] });
      let mescla = false;
      n.descendants((c) => { if (c.type.name === 'celula' && /<w:gridSpan\b|<w:vMerge\b/.test(c.attrs.cabeca || '')) mescla = true; return c.type.name !== 'celula'; });
      if (mescla) out.push({ tipo: 'aviso', cat: 'mescladas', nome: 'Tabela ' + tab, pos: pos + 3, ate: pos + 3, acoes: [] });
      return true;
    }
    return true;
  });
  fecharVazios();
  if (!titulos && paragrafos >= 20) out.push({ tipo: 'dica', cat: 'semTitulos', nome: 'O documento não usa Títulos', pos: 1, ate: 1, acoes: [] });
  return out;
}
export const CATEGORIAS = {
  alt: 'Texto Alternativo Ausente', cabecalho: 'Cabeçalho de Tabela Ausente',
  contraste: 'Contraste de Texto Difícil de Ler', link: 'Texto de Link Pouco Claro', mescladas: 'Células Mescladas ou Divididas',
  embutido: 'Objeto Não Embutido no Texto', branco: 'Caracteres em Branco Repetidos',
  nivel: 'Nível de Título Pulado', semTitulos: 'Sem Títulos',
};
export const POR_QUE = {
  alt: 'Quem usa leitor de tela ouve a descrição no lugar da imagem. Escreva uma ou marque a imagem como decorativa.',
  cabecalho: 'A primeira linha marcada como cabeçalho diz ao leitor de tela o que cada coluna tem.',
  contraste: 'Texto com pouca diferença de cor para o fundo fica difícil de ler, principalmente para quem enxerga pouco.',
  link: 'O texto do link deve dizer para onde ele leva; “clique aqui” ou um endereço solto não dizem.',
  mescladas: 'Células mescladas atrapalham a leitura da tabela linha por linha.',
  embutido: 'Objeto que flutua fica fora da ordem de leitura. Alinhado com o Texto ele entra na ordem.',
  branco: 'Parágrafos vazios e espaços seguidos são lidos como vazio. Use o espaçamento do parágrafo e as tabulações.',
  nivel: 'Os Títulos devem descer um nível por vez (Título 1, depois Título 2).',
  semTitulos: 'Títulos ajudam a navegar e montam o Sumário e o Painel de Navegação.',
};
export const NOMES_ACAO = { alt: 'Adicionar uma descrição', decorativa: 'Marcar como decorativa', embutir: 'Alinhado com o Texto', cabecalho: 'Usar a 1ª linha como cabeçalho', corAuto: 'Cor da Fonte Automática' };

/* ---------- Inspecionar Documento ---------- */
const temOculto = (rPr) => /<w:vanish(?:\s+w:val="(?:1|true|on)")?\s*\/>/.test(rPr || '');
function trechosOcultos(doc) {
  const out = [];
  doc.descendants((n, pos) => { if (n.isText && n.marks.some((m) => m.type.name === 'formato' && temOculto(m.attrs.rPr))) out.push({ de: pos, ate: pos + n.nodeSize }); return true; });
  return out;
}
function invisiveis(doc) { const out = []; doc.descendants((n, pos) => { if ((n.type.name === 'ilhaInline' || n.type.name === 'ilhaBloco') && oculta(n.attrs.bruto)) out.push({ de: pos, ate: pos + n.nodeSize }); return n.type.name !== 'ilhaInline'; }); return out; }
const refsCabRod = (doc) => todasAsSecoes(doc).reduce((k, s) => k + (String(s.sect).match(/<w:(header|footer)Reference\b/g) || []).length, 0);
const marcas = (partes) => partes.filter((p) => /^word\/header\d*\.xml$/.test(p.nome) && /PowerPlusWaterMarkObject|<v:textpath\b/.test(p.texto || '')).length;

const PESSOAIS = ['dc:creator', 'cp:lastModifiedBy', 'dc:title', 'dc:subject', 'cp:keywords', 'dc:description', 'cp:category'];
/** as categorias do Inspetor de Documento do Word, com o que achou em cada uma */
export function inspecionar({ doc, partes = [], comentarios = 0, alteracoes = 0, versoes = 0 }) {
  const core = (partes.find((p) => p.nome === CORE) || {}).texto || '', app = (partes.find((p) => p.nome === 'docProps/app.xml') || {}).texto || '';
  const props = PESSOAIS.filter((t) => new RegExp(`<${t}\\b[^>]*>[^<]+<`).test(core)).length + ['Company', 'Manager'].filter((t) => new RegExp(`<${t}>[^<]+<`).test(app)).length + (partes.some((p) => p.nome === 'docProps/custom.xml') ? 1 : 0);
  const xml = partes.filter((p) => /^customXml\/item\d+\.xml$/.test(p.nome)).length, cr = refsCabRod(doc), oc = trechosOcultos(doc).length, inv = invisiveis(doc).length, mc = marcas(partes);
  const de = (k, um, varios) => (k === 1 ? um : varios.replace('#', k));
  return [
    { id: 'comentarios', nome: 'Comentários, Revisões e Versões', desc: 'Comentários, alterações controladas e as versões guardadas no Histórico de Versões.',
      achados: [comentarios && de(comentarios, '1 comentário', '# comentários'), alteracoes && de(alteracoes, '1 alteração controlada', '# alterações controladas'), versoes && de(versoes, '1 versão guardada', '# versões guardadas')].filter(Boolean) },
    { id: 'propriedades', nome: 'Propriedades do Documento e Informações Pessoais', desc: 'Autor, quem salvou por último, título, assunto, empresa e outras propriedades que vão dentro do arquivo.',
      achados: props ? [de(props, '1 propriedade preenchida', '# propriedades preenchidas')] : [] },
    { id: 'xml', nome: 'Dados XML Personalizados', desc: 'Dados que outros programas guardam dentro do arquivo.', achados: xml ? [de(xml, '1 parte de dados personalizados', '# partes de dados personalizados')] : [] },
    { id: 'cabecalhos', nome: 'Cabeçalhos, Rodapés e Marcas d’Água', desc: 'O que aparece no alto e no pé das folhas, inclusive a marca d’água.',
      achados: [cr && de(cr, '1 cabeçalho ou rodapé', '# cabeçalhos e rodapés'), mc && de(mc, '1 marca d’água', '# marcas d’água')].filter(Boolean) },
    { id: 'oculto', nome: 'Texto Oculto', desc: 'Texto com a formatação Oculto, que não aparece na folha.', achados: oc ? [de(oc, '1 trecho de texto oculto', '# trechos de texto oculto')] : [] },
    { id: 'invisivel', nome: 'Conteúdo Invisível', desc: 'Formas e imagens marcadas como ocultas.', achados: inv ? [de(inv, '1 objeto invisível', '# objetos invisíveis')] : [] },
  ];
}
/** tira o texto oculto e os objetos invisíveis (do fim para o começo, sem errar as posições) */
export function trSemOcultos(tr, qual) {
  const lista = (qual === 'invisivel' ? invisiveis : trechosOcultos)(tr.doc);
  for (const r of lista.reverse()) tr.delete(r.de, r.ate);
  return tr;
}
/** tira as ligações de cabeçalho e rodapé de todas as seções */
export function trSemCabecalhos(tr) {
  for (const s of todasAsSecoes(tr.doc).reverse()) { const novo = String(s.sect).replace(/<w:(header|footer)Reference\b[^>]*\/>/g, ''); if (novo !== s.sect) porSecao(tr, s, novo); }
  return tr;
}
const semRel = (rels, alvo) => rels.replace(new RegExp(`<Relationship\\b[^>]*Target="[^"]*${alvo}[^"]*"[^>]*/>`, 'g'), '');
const semTipo = (ct, alvo) => ct.replace(new RegExp(`<Override\\b[^>]*PartName="/${alvo}[^"]*"[^>]*/>`, 'g'), '');
function tirarPartes(partes, teste, alvoRel, alvoTipo) {
  if (!partes.some((p) => teste(p.nome))) return partes;
  return partes.filter((p) => !teste(p.nome)).map((p) => (p.nome === 'word/_rels/document.xml.rels' ? { ...p, texto: semRel(p.texto, alvoRel) } : p.nome === '[Content_Types].xml' ? { ...p, texto: semTipo(p.texto, alvoTipo) } : p));
}
/** sem os cabeçalhos e rodapés guardados (as partes e as ligações delas) */
export const semPartesCabRod = (partes) => tirarPartes(partes, (n) => /^word\/(header|footer)\d*\.xml$|^word\/_rels\/(header|footer)\d*\.xml\.rels$/.test(n), '(?:header|footer)\\d*\\.xml', 'word/(?:header|footer)');
/** sem os dados XML personalizados */
export const semXmlPersonalizado = (partes) => tirarPartes(partes, (n) => /^customXml\//.test(n), 'customXml/', 'customXml/');
/** sem as propriedades e as informações pessoais (o core.xml fica com as datas; o app.xml perde Empresa e Gerente) */
export function semInfoPessoal(partes) {
  let mudou = false;
  const lista = partes.map((p) => {
    if (p.nome === CORE) { const t = PESSOAIS.reduce((x, tag) => x.replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?</${tag}>`, 'g'), `<${tag}></${tag}>`), p.texto || ''); if (t !== p.texto) { mudou = true; return { ...p, texto: t }; } }
    if (p.nome === 'docProps/app.xml') { const t = (p.texto || '').replace(/<(Company|Manager)>[\s\S]*?<\/\1>/g, '<$1></$1>'); if (t !== p.texto) { mudou = true; return { ...p, texto: t }; } }
    return p;
  });
  const semCustom = tirarPartes(lista, (n) => n === 'docProps/custom.xml', 'docProps/custom\\.xml', 'docProps/custom');
  if (semCustom !== lista) { mudou = true; return semCustom.map((p) => (p.nome === '_rels/.rels' ? { ...p, texto: semRel(p.texto, 'docProps/custom\\.xml') } : p)); }
  return mudou ? lista : partes;
}

/* ---------- Verificar Compatibilidade ---------- */
export const VERSOES = [['97', 'Word 97-2003'], ['2007', 'Word 2007'], ['2010', 'Word 2010']];
const RECURSOS = [
  { id: 'efeitosTexto', rx: /<w14:(textOutline|textFill|glow|shadow|reflection|props3d)\b/g, nome: 'Efeitos de texto (contorno, brilho, sombra, reflexo)', some: ['97', '2007'], o: 'O texto fica sem o efeito.' },
  { id: 'ligaduras', rx: /<w14:(ligatures|numForm|numSpacing|stylisticSets|cntxtAlts)\b/g, nome: 'Ligaduras e recursos de fonte OpenType', some: ['97', '2007'], o: 'As letras voltam ao desenho comum.' },
  { id: 'controles', rx: /<w:sdt\b/g, nome: 'Controles de conteúdo', some: ['97'], o: 'Viram texto comum.' },
  { id: 'caixaSelecao', rx: /<w14:checkbox\b/g, nome: 'Caixa de seleção (controle)', some: ['97', '2007'], o: 'Vira um texto fixo.' },
  { id: 'secaoRepetida', rx: /<w15:repeatingSection\b/g, nome: 'Seção repetida (controle)', some: ['97', '2007', '2010'], o: 'Vira um controle comum.' },
  { id: 'equacoes', rx: /<m:oMath\b/g, nome: 'Equações', some: ['97'], o: 'Viram imagem e não dá para editar.' },
  { id: 'smartart', rx: /drawingml\/2006\/diagram"/g, nome: 'SmartArt', some: ['97'], o: 'Vira uma imagem só.' },
  { id: 'graficos', rx: /<cx?:chart\b/g, nome: 'Gráficos', some: ['97'], o: 'Viram imagem.' },
  { id: 'formas', rx: /<wps:wsp\b/g, nome: 'Formas e caixas de texto', some: ['97', '2007'], o: 'Os efeitos novos viram os do formato antigo.' },
  { id: 'artisticos', rx: /<a14:imgEffect\b/g, nome: 'Efeitos artísticos em imagens', some: ['97', '2007'], o: 'A imagem aparece sem o efeito.' },
  { id: 'decorativa', rx: /<adec:decorative\b/g, nome: 'Imagem marcada como decorativa', some: ['97', '2007', '2010'], o: 'A marca de decorativa se perde.' },
  { id: 'altTabela', rx: /<w:tblCaption\b|<w:tblDescription\b/g, nome: 'Texto alternativo de tabelas', some: ['97', '2007'], o: 'A descrição da tabela se perde.' },
  { id: 'resolvidos', rx: /w15:done="1"/g, nome: 'Comentários resolvidos e respostas', some: ['97', '2007', '2010'], o: 'Viram comentários comuns, sem resposta nem resolvido.', parte: 'word/commentsExtended.xml' },
];
/** o que o documento tem que as versões escolhidas não mostram: [{ id, nome, n, some, o }] */
export function verificarCompatibilidade(xmlCorpo, partes = [], escolhidas = ['97', '2007', '2010']) {
  const tudo = xmlCorpo + partes.filter((p) => /^word\/(header|footer)\d*\.xml$/.test(p.nome)).map((p) => p.texto || '').join('');
  return RECURSOS.map((r) => { const fonte = r.parte ? ((partes.find((p) => p.nome === r.parte) || {}).texto || '') : tudo; return { ...r, n: (fonte.match(r.rx) || []).length, some: r.some.filter((v) => escolhidas.includes(v)) }; }).filter((r) => r.n && r.some.length);
}
/** o modo de compatibilidade do arquivo (o w:compatSetting compatibilityMode do settings.xml) */
export function modoCompatibilidade(settings) {
  const m = /<w:compatSetting\b[^>]*w:name="compatibilityMode"[^>]*w:val="(\d+)"/.exec(settings || '') || /<w:compatSetting\b[^>]*w:val="(\d+)"[^>]*w:name="compatibilityMode"/.exec(settings || '');
  const v = m ? Number(m[1]) : 12;
  return v >= 15 ? 'Word 2013 ou posterior' : v === 14 ? 'Modo de compatibilidade do Word 2010' : 'Modo de compatibilidade do Word 2007';
}
