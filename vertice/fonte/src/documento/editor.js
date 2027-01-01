/* Vértice Docs · Documento (v0.6.104, 1ª parte da v0.7.0): o editor de verdade, em folhas.
   Carrega à parte (só quando um Documento abre): ProseMirror + paginação.
   - o texto fica num ProseMirror só, por cima das folhas desenhadas atrás;
   - a cada mudança, mede os parágrafos fora da tela (paginar.js, o mesmo da prova 1) e põe enfeites (decorações):
     o espaço antes de cada parágrafo, o formato (fonte, recuo, linha), o número da lista, e um vão onde a folha acaba,
     do tamanho certo para a próxima linha cair no alto da folha seguinte;
   - o que o editor ainda não mexe fica nas ilhas (prova 2) e volta igual no .docx. */
import { EditorState, Plugin, PluginKey, NodeSelection, TextSelection } from 'prosemirror-state'; import { aposentar } from './aposentar.js'; import { mesmoLugar } from './lugarDoCursor.js'; import * as HJ from './historicoJanelas.js';
import { EditorView, Decoration, DecorationSet } from 'prosemirror-view'; import { criarDecos } from './decoRapida.js';
import { history, undo, redo, closeHistory, undoDepth } from 'prosemirror-history';
import { keymap } from 'prosemirror-keymap';
import { baseKeymap, splitBlockAs, chainCommands, newlineInCode, createParagraphNear, liftEmptyBlock } from 'prosemirror-commands';
import { esquema, paraPm, dePm, definirRazaoLinha, notaDaIlha , brutoDaIlha } from './esquema.js';
import { lerEstilos, lerPagina, familiaCss, varsLinha, cssParExtra, molduraDaFolha, pPrDoProximo, cssEfeitos } from './estilos.js'; import { numerosDaFolha, desenharNumeros } from './numerosLinha.js'; /* v0.6.157 */ import { tabsPlugin } from './tabsDoc.js'; /* v0.6.155 */
import { nomesProprios } from './flutuantesNoPapel.js'; import { calcoDeCima, comSombra, foraDaSombra, lerTblp, presaNaFolha, temSombra, yNaFolha } from './tabelaFlut.js'; import { comecaNaLinhaNova, decosDoCorte, linhaReal, mascara, recortarTabela, tracosNoPapel, tracosDosCortes } from './tabelaParte.js'; /* v0.6.320 */
import { porEspacosNoBloco } from './espacos.js'; import { quebrasNoMeio, vaosNoBloco, lugarNoBloco, medir, passosMedir, paginar, lerCabecalho, posDaLinha, desenharTabela, linhaSimples, PX, desenharCaixa, desenharParagrafo, definirNotas } from './paginar.js'; import { criarNotas } from './notasVista.js'; /* v0.6.148: notas de rodapé e de fim */
import { alturaDe, desenharBlocosFolha } from './folhas.js';
import { criarComandos } from './comandosDoc.js';
import { sectPos, ehQuebra } from './formatar.js';
import { textoDaTabela } from './tabelaDoc.js';
import { decosDaTabela, vaoNaTabela, cabecalhoNaTabela } from './tabelaVista.js';
import { selecaoTabela } from './comandosTabela.js';
import { celulaDoCursor } from './tabelaPm.js';
import { elementoDoDesenho, ehImagemEditavel, ehForma, ehGrupoDoc, registrarFormas, registrarPartesDoc, revDaFigura } from './desenhoDoc.js'; import { corDoAutor } from './revisaoModo.js'; import { criarAdiador } from './adiarFolhas.js'; /* v0.6.172 */ import { colarImagem, colarComForma } from './colarImagem.js'; /* v0.6.174 */ import { vistaEquacao } from './equacaoVista.js'; import { ehEquacaoXml } from './equacaoModelo.js'; /* v0.6.165 (0.8.0a): a equação do Word */
import { temNova, figurasNaParte, limparDePassagem } from './imagemCabecalho.js'; import { vistaDaImagem, criarImagens, imagemSelecionada, cliqueAtras } from './imagemVista.js'; /* v0.6.131 (0.7.3a) */
import { definirGeometriaFig, lerFigura, yDaFigura, desenhoDe, registrarVml } from './figura.js'; import { vistaDaImagem as figuraNaTela } from '../nucleo/figuras.js'; /* v0.6.259 */
import { criarFormas } from './formasVista.js';
import { criarObjetos } from './objetosVista.js'; /* v0.6.135 (0.7.3e) */
import { criarGraficos, registrarCom, ehGrafico, ehSmartArt } from './graficoVista.js'; /* v0.6.136 (0.7.3f); v0.6.167: SmartArt */
let MOD_GRAF = null, MOD_SA = null, MOD_TI = null; const ABERTOS = [], SEM = () => [], usarPartes = (f) => { if (MOD_GRAF) registrarCom(MOD_GRAF, f); if (MOD_SA) MOD_SA.registrar(f); if (MOD_TI) MOD_TI.registrar(f); registrarPartesDoc(f); }; /* v0.6.295: os documentos abertos: ao fechar um, vale o que ficou aberto (e o fechado sai da memória) */ /* v0.6.167: o SmartArt; v0.6.168: a tinta */
/** v0.6.134: documento com forma do Word (que não seja retângulo ou linha): a geometria das formas carrega antes de desenhar */
export function prepararFormas(conteudo) {
  const tudo = (conteudo.corpo && conteudo.corpo.blocos || []).map((b) => b.bruto || (b.itens || []).map((i) => i.bruto || '').join('')).join('') + (conteudo.partes || []).filter((p) => /^word\/(header|footer)\d*\.xml$/.test(p.nome)).map((p) => p.texto || '').join('');
  if (/<w:(?:pict|object)\b/.test(tudo)) { const p = Promise.all([import('./vmlDesenho.js').then((V) => { registrarVml(V); }), import('./formasDoc.js').then((m) => { registrarFormas(m); return m.carregarFormas(); })]).catch(() => null); return Promise.all([p, prepararResto(tudo)]); } return prepararResto(tudo); /* v0.6.263: caixas, formas, fotos e objetos em VML */
} function prepararResto(tudo) { const motor = RE_MOTOR.test(tudo) ? carregarMotor().catch(() => null) : null; /* v0.6.142 */ const graf = Promise.all([/<cx?:chart\b/.test(tudo) ? import('./graficoDoc.js').then((m) => { MOD_GRAF = m; }).catch(() => null) : null, /<dgm:relIds\b/.test(tudo) ? import('./smartArtVista.js').then((m) => { MOD_SA = m; return m.carregarDesenho(); }).catch(() => null) : null, /<w14:contentPart\b|<wpc:wpc\b/.test(tudo) ? import('./tintaVista.js').then((m) => { MOD_TI = m; }).catch(() => null) : null]); /* v0.6.136: o desenho do gráfico; v0.6.167: e o do SmartArt */
  if (!/<wps:wsp\b|<wpg:wgp\b/.test(tudo)) return Promise.all([graf, motor]);
  return Promise.all([graf, motor]).then(() => import('./formasDoc.js')).then((m) => { registrarFormas(m); return [...tudo.matchAll(/<a:prstGeom prst="(\w+)"/g)].some((x) => x[1] !== 'rect') ? m.carregarFormas() : null; }).catch(() => null);
} /* v0.6.133 (0.7.3c): a imagem flutuante */
import { buscaPlugin } from './buscaDoc.js'; import { criarRecolher } from './recolherTitulos.js'; /* v0.6.236 */
import { enderecoDoLink } from './edicaoDoc.js';
import { parteTexto } from './conteudo.js'; import { definirHoraDoWord } from './comentariosXml.js';
import { lerMarca, semMarca, desenharMarca } from './marcaDagua.js'; /* v0.6.130 (0.7.2d) */
import { parteDe as parteCR, temPrimeira, lerNumeracao, formatarNumero, temParesImpares, kindDaFolha } from './cabecalhoRefs.js'; /* v0.6.128: primeira página e formato dos números */ /* v0.6.126 (0.7.2a); S1: a edição (cabecalhoVista.js) carrega só quando abre */
import { paragrafoXml } from './docx/gravarDocx.js';
import { sectCom } from './formatar.js';
import { secoesDoCorpo, tipoDaSecao, lerColunas, sectDoPPr, NOME_SECAO, todasAsSecoes, secaoDoCursor, porSecao, guardaSecaoFinal } from './secoes.js';
import { parteEfetiva, vinculada } from './cabecalhoRefs.js'; /* v0.6.139 (0.7.2f): Vincular ao Anterior */
import { ehControle, basicoDoControle as lerControle, paragrafosDoBloco, travaControles, miolo, daParaEscrever, sdtPrDe } from './controlesBase.js'; /* v0.6.140 (0.7.4a): Controles de Conteúdo; v0.6.142: o resto carrega no uso */
const cliqueNoControle = (...a) => { import('./comandosControles.js').then((m) => m.cliqueNoControle(...a)); return true; };
import { modoProtecao } from './protecaoLer.js'; import { criarRevisao } from './revisaoVista.js'; import { criarAlteracoes } from './alteracoesVista.js'; import { guardas, ultimaEdicao, passaMarcas } from './guardasDoc.js'; /* v0.6.230 */ import { criarOrtografia, ortografiaLigada } from './ortografiaVista.js'; /* v0.6.141 (0.7.4b); v0.6.144 (0.7.5a); v0.6.145 (0.7.5b); v0.6.146 (0.7.5c) */
/* v0.6.142 (S1): o motor de seções e colunas carrega só quando o documento tem seção, coluna ou quebra de coluna */
const razaoDe = (doc) => (fonte) => linhaSimples(doc, fonte, 1); /* v0.6.295: fora do criarEditor: guardada para todos, segurava o documento fechado inteiro na memória */ let MOTOR = null, motorCarga = null;
const SEM_MOTOR = { infoSecoes: () => ({ multi: false, secoes: [], secaoDe: [] }), paginarSecoes: null, planoDoFluxo: null, geoSecoes: null, folhasDasSecoes: null };
export const carregarMotor = () => motorCarga || (motorCarga = import('./motorSecoes.js').then((m) => { MOTOR = m; return m; }));
const RE_MOTOR = /<w:pPr\b[^>]*>(?:(?!<\/w:pPr>)[\s\S])*<w:sectPr\b|<w:cols\b[^>]*w:num="(?:[2-9]|\d\d)"|<w:br\b[^>]*w:type="column"/;
import { filhos as filhosXml, textoVisivel } from './docx/xmlBruto.js'; import { ehSumario, desenharSumarioNo } from './sumarioVista.js'; /* v0.6.148: o sumário na tela */ import { codigosDeCampo } from './camposCodigo.js'; /* v0.6.153: Alt+F9 */
import { lerParagrafo } from './docx/lerDocx.js';
const SEC = { secoesDoCorpo, tipoDaSecao, lerColunas };

export const VAO = 18; /* pt entre uma folha e outra na tela */

/** imagens do documento: r:embed → word/_rels/document.xml.rels → word/media/... → endereço data: */
function resolvedorDeImagens(c, relsNome = 'word/_rels/document.xml.rels') { /* v0.6.120 (D-93): o cabeçalho e o rodapé têm os rels deles */
  const rels = parteTexto(c, relsNome);
  const alvo = new Map([...rels.matchAll(/<Relationship\b[^>]*\bId="([^"]+)"[^>]*\bTarget="([^"]+)"/g)].map((m) => [m[1], 'word/' + m[2].replace(/^\.\//, '').replace(/^\/word\//, '')]));
  const cache = new Map();
  return (bruto) => {
    const id = (/r:embed="([^"]+)"/.exec(bruto) || [])[1];
    if (!id) return null;
    if (cache.has(id)) return cache.get(id);
    const p = c.partes.find((x) => x.nome === alvo.get(id));
    const tipo = p && /\.png$/i.test(p.nome) ? 'image/png' : p && /\.gif$/i.test(p.nome) ? 'image/gif' : 'image/jpeg';
    const url = p && p.b64 && /\.(emf|wmf)$/i.test(p.nome) ? figuraNaTela(`data:image/x-${p.nome.slice(-3).toLowerCase()};base64,${p.b64}`) : p && p.b64 && !/\.(emf|wmf|tiff?|pct)$/i.test(p.nome) ? `data:${tipo};base64,${p.b64}` : null;
    cache.set(id, url);
    return url;
  };
}

/** estilo de um parágrafo para o ProseMirror (o mesmo que o medidor usa, senão as linhas quebram diferente) */
/** v0.6.326 (D-300): o sublinhado e o riscado do estilo ficam em cada trecho quando algum deles muda isso: desenhados no parágrafo, cobriam até o trecho que os desliga */
function semRisco(n, r) {
  if (!r.sublinhado && !r.tachado && !r.tachadoDuplo) return r; let muda = false;
  n.forEach((t) => { if (t.isText && t.marks.some((x) => x.type.name === 'formato' && /<w:(?:u|strike|dstrike)\b/.test(x.attrs.rPr || ''))) muda = true; });
  return muda ? { ...r, sublinhado: false, tachado: false, tachadoDuplo: false, uEstilo: '', uCor: '' } : r;
}
function cssDoParagrafo(f, r, lh) {
  return `font-family:${familiaCss(r.fonte)};font-size:${r.pt}pt;${r.negrito ? 'font-weight:700;' : ''}${r.italico ? 'font-style:italic;' : ''}${r.cor ? 'color:' + r.cor + ';' : ''}${r.caps ? 'text-transform:uppercase;' : ''}${r.sublinhado || r.tachado ? `text-decoration:${[r.sublinhado && 'underline', r.tachado && 'line-through'].filter(Boolean).join(' ')};` : ''}${cssEfeitos(r.oculto ? { ...r, oculto: false } : r)}` /* v0.6.324 (D-257): o que vem do estilo (espaço entre letras, maiúsculas pequenas, sombra…) faltava na tela; no papel saía */
    + `white-space:pre-wrap;tab-size:36pt;overflow-wrap:break-word;padding-left:${f.esq}pt;padding-right:${f.dir || 0}pt;text-indent:${f.primeira || 0}pt;line-height:${lh}`
    + `;text-align:${{ both: 'justify', center: 'center', right: 'right', end: 'right' }[f.alin] || 'left'}`
    + ';' + Object.entries(varsLinha(f)).map(([k, v]) => `${k}:${v}`).join(';');
}

/** o texto do pedaço que não é de dentro das caixas e formas (controle com um desenho e um texto juntos: o texto sumia da tela) */
const textoSemCaixas = (e) => { const c = e.cloneNode(true); for (const x of c.querySelectorAll('.dc-flut, .dc-forma, .dc-grafico')) x.remove(); return c.textContent; };

export function criarEditor(alvo, conteudo, { aoMudar, podeEditar = () => true, aoFolhas = () => {}, aoAtalho = () => {}, aoAviso = null, aoJanela = null, aoPerguntar = null, aoDestravar = null, autor = () => '', guardarNome = null, prontas = null, soMedir = false } = {}) { /* v0.6.206: aoPerguntar (Salvar como Novo Conjunto de Estilos) */ /* v0.6.144: autor e guardarNome = quem comenta */
  const doc = alvo.ownerDocument;
  definirRazaoLinha(razaoDe(doc)); /* v0.6.109: altura de linha dos trechos de letra maior */
  /* v0.6.105: as partes (estilos, numeração) podem mudar: Título 1 e listas acrescentam definições */
  let partes = conteudo.partes, partesMudaram = false; definirHoraDoWord(partes); /* v0.6.257 */
  const parte = (nome) => parteTexto({ partes }, nome);
  let E = null;
  const refazerEstilos = () => { E = lerEstilos({ estilos: parte('word/styles.xml'), numeracao: parte('word/numbering.xml'), tema: parte('word/theme/theme1.xml'), ajustes: parte('word/settings.xml') || '' }); }; /* v0.6.157: e a hifenização */
  refazerEstilos();
  const podeBase = podeEditar; /* v0.6.141: documento protegido (Restringir Edição) não se edita; no modo de campos, só os controles */
  podeEditar = () => podeBase() && modoProtecao(parte) === 'tudo';
  let imagem = resolvedorDeImagens(conteudo); /* v0.6.131: refeito quando entra uma imagem nova */
  const minhasPartes = () => partes; ABERTOS.push(minhasPartes); usarPartes(minhasPartes); /* v0.6.168: a tinta; v0.6.169: o tema das formas */ /* v0.6.136: o gráfico se desenha com as partes de agora; v0.6.167: o SmartArt também */
  const ajustes = parte('word/settings.xml');
  const regras = { somar: /doNotUseHTMLParagraphAutoSpacing/.test(ajustes), modo: Number((/compatibilityMode" w:uri="[^"]*" w:val="(\d+)/.exec(ajustes) || [])[1] || 15) };
  const cacheMedidas = new Map(); const NV = criarNotas({ partes: () => partes, get view() { return ctx.view; }, gravarPartes: (f, r) => ctx.gravarPartes(f, r), refazer: () => ctx.refazer() }); /* v0.6.148 */
  let corpoBase = conteudo.corpo;
  /* a folha (tamanho, margens, cabeçalho e rodapé) sai do <w:sectPr>; v0.6.105: muda quando a pessoa troca margens, orientação ou papel */
  let pag, largura, cab, rod, hCab, hRod, topo, base, alturaCorpo, sectAtual = null, geo = 0, imagemCab = null, imagemRod = null;
  let primeira = false, cabP = [], rodP = [], imagemCabP = null, imagemRodP = null, numeracao = { fmt: 'decimal', inicio: null }; /* v0.6.128 (0.7.2b) */
  let pares = false, cabPar = [], rodPar = [], imagemCabPar = null, imagemRodPar = null; /* v0.6.129 (0.7.2c) */
  let marcas = { default: null, first: null, even: null }; /* v0.6.130 (0.7.2d): a marca d'água de cada cabeçalho */
  const geometria = {};
  let G0 = null, FP = null, assinaturaPapel = ''; /* v0.6.139: FP = as folhas de um documento com várias seções */
  function medirFolha(sectBruto) {
    sectAtual = sectBruto;
    pag = lerPagina(sectBruto || '');
    largura = pag.largura - pag.esq - pag.dir;
    const alvoDe = (tipo, kind = 'default') => parteCR(sectBruto, parte('word/_rels/document.xml.rels'), tipo, kind).replace(/^word\//, ''); /* v0.6.126: os rels de agora (o cabeçalho novo entra neles) */
    const parteDe = (tipo, kind) => { const a = alvoDe(tipo, kind); return a ? parte('word/' + a) : ''; };
    /* v0.6.120 (D-93): a imagem do cabeçalho (o logotipo) vem dos rels do cabeçalho, não dos do documento */
    const imagemDe = (tipo, kind) => (alvoDe(tipo, kind) ? resolvedorDeImagens({ partes }, `word/_rels/${alvoDe(tipo, kind)}.rels`) : imagem);
    /* v0.6.130: a marca d'água fica no cabeçalho (forma VML); sai dele para desenhar e editar, e volta ao gravar (porCabRod) */
    const cabDe = (kind) => { const x = parteDe('header', kind); marcas[kind] = lerMarca(x); return lerCabecalho(semMarca(x)); };
    marcas = { default: null, first: null, even: null };
    cab = cabDe('default'); rod = lerCabecalho(parteDe('footer'));
    imagemCab = imagemDe('header'); imagemRod = imagemDe('footer');
    /* v0.6.128 (0.7.2b): Primeira Página Diferente (o cabeçalho e o rodapé "first") e o formato dos números das páginas */
    primeira = temPrimeira(sectBruto); numeracao = lerNumeracao(sectBruto);
    cabP = primeira ? cabDe('first') : []; rodP = primeira ? lerCabecalho(parteDe('footer', 'first')) : [];
    imagemCabP = imagemDe('header', 'first'); imagemRodP = imagemDe('footer', 'first');
    /* v0.6.129 (0.7.2c): Páginas Pares e Ímpares Diferentes (no settings.xml) e o cabeçalho e rodapé "even" */
    pares = temParesImpares(parte('word/settings.xml'));
    cabPar = pares ? cabDe('even') : []; rodPar = pares ? lerCabecalho(parteDe('footer', 'even')) : [];
    imagemCabPar = imagemDe('header', 'even'); imagemRodPar = imagemDe('footer', 'even');
    const alt = (bs) => (bs.length ? alturaDe(doc, bs, E, largura) : 0);
    hCab = Math.max(alt(cab), alt(cabP), alt(cabPar)); hRod = Math.max(alt(rod), alt(rodP), alt(rodPar));
    /* v0.6.109: sem cabeçalho (ou rodapé), o texto começa na margem: a distância do cabeçalho só vale quando ele existe.
       v0.6.128: com a primeira página diferente, o corpo usa a altura do cabeçalho mais alto nas folhas todas (L-41) */
    topo = cab.length || cabP.length || cabPar.length ? Math.max(pag.cima, pag.cab + hCab) : pag.cima; base = rod.length || rodP.length || rodPar.length ? Math.max(pag.baixo, pag.rod + hRod) : pag.baixo; alturaCorpo = pag.altura - topo - base;
    cacheMedidas.clear();
    geo++;
    /* v0.6.139: a mesma geometria no formato das seções (G0 vale quando o documento tem uma seção só) */
    G0 = { sect: sectBruto, pag, largura, topo, base, alturaCorpo, primeira, numeracao, marcas: { ...marcas },
      blocos: { 'header|default': cab, 'header|first': cabP, 'header|even': cabPar, 'footer|default': rod, 'footer|first': rodP, 'footer|even': rodPar },
      imagens: { 'header|default': imagemCab, 'header|first': imagemCabP, 'header|even': imagemCabPar, 'footer|default': imagemRod, 'footer|first': imagemRodP, 'footer|even': imagemRodPar } };
    Object.assign(geometria, { pag, topo, base, alturaCorpo, largura, cab, rod, E, imagem, hCab, hRod, geo, primeira, numeracao, pares });
    definirGeometriaFig({ largura, esq: pag.esq, dir: pag.dir, cima: pag.cima, baixo: pag.baixo, larguraPag: pag.largura, alturaPag: pag.altura, cab: pag.cab }); /* v0.6.133 */
  }
  const sect0 = conteudo.corpo.blocos.find((b) => b.nome === 'w:sectPr');
  medirFolha(sect0 ? sect0.bruto : ''); if (prontas) prontas.forEach((m, k) => cacheMedidas.set(k, m)); /* v0.6.262: o que o aquecer.js já mediu */

  /* ---------- paginação viva ---------- */
  const chave = new PluginKey('folhas');
  let ultimoResultado = { folhas: [[]], n: 1 };
  let yRelAtual = new Map();
  const mesmoMapa = (a, b) => a.size === b.size && [...a].every(([k, v]) => b.has(k) && Math.abs(b.get(k) - v) < 0.05);
  /** onde fica cada parágrafo com imagem presa à folha: a distância (pt) do alto do parágrafo ao alto da imagem */
  function yRelDasFolhas(corpo, folhas, medidas) {
    const r = new Map(), ondeEsta = new Map();
    folhas.forEach((fl) => fl.forEach((pd) => { if (pd.de === 0 && !ondeEsta.has(pd.bloco)) ondeEsta.set(pd.bloco, topo + pd.y); }));
    corpo.blocos.forEach((b, i) => {
      if (b.nome === 'w:tbl' && ondeEsta.has(i) && /<w:tblpPr\b/.test(b.bruto)) { const t = lerTblp(b.bruto), m = medidas.find((x) => x.i === i); if (presaNaFolha(t) && m) r.set(i + '|tbl', Math.round((yNaFolha(t, m.solta ? m.solta.alto : m.linhas.reduce((s, l) => s + l.altura, 0), pag) - ondeEsta.get(i)) * 100) / 100); return; } /* v0.6.322 */
      if (!ondeEsta.has(i)) return;
      const figuras = (itens, y0) => { for (const it of itens) {
        if (!it.bruto || !/<wp:anchor\b|<v:/.test(desenhoDe(it.bruto))) continue; /* v0.6.324: também o desenho do Word antigo */
        const f = lerFigura(it.bruto);
        if (!f || !f.flut) continue;
        const y = yDaFigura(f);
        if (y.de === 'folha') r.set(i + '|' + it.bruto, Math.round((y.y - y0) * 100) / 100);
      } };
      if (b.tipo === 'p') figuras(b.itens, ondeEsta.get(i));
      else if (b.nome === 'w:sdt' && /<wp:anchor\b/.test(b.bruto)) { /* v0.6.324 (D-279): as figuras da folha de rosto (dentro do controle) no lugar delas na folha */
        const xml = paragrafosDoBloco(b.bruto), m = medidas.find((x) => x.i === i); filhosXml(xml).forEach((f, k) => { const l = m && m.linhas.find((x) => x.filho === k); if (f.nome === 'w:p') figuras(lerParagrafo(xml, f).itens, ondeEsta.get(i) + (l ? l.topo : 0)); });
      }
    });
    return r;
  }
  function calcular(pmDoc, ocultos = null) {
    const s = sectPos(pmDoc), sb = s ? s.node.attrs.bruto : '';
    if (sb !== (sectAtual || '')) medirFolha(sb);
    const corpo = dePm(pmDoc, corpoBase);
    /* v0.6.138 (0.7.2e): com seções ou colunas, o motor de colunas (colunas.js); o bloco é medido na largura da coluna dele */
    const ss = secoesDoCorpo(corpo.blocos); /* v0.6.139: com várias seções, cada uma com a sua página e o seu cabeçalho */
    if (!MOTOR && (ss.length > 1 || corpo.blocos.some((b) => (b.bruto && RE_MOTOR.test(b.bruto)) || (b.itens && b.itens.some((it) => it.bruto && RE_MOTOR.test(it.bruto)))) || RE_MOTOR.test(ss[0] ? ss[0].sect : ''))) carregarMotor().then(() => { if (view) view.dispatch(view.state.tr.setMeta(chave, true)); }); /* v0.6.142: desenha de novo quando o motor chegar */
    const { infoSecoes, paginarSecoes, planoDoFluxo, geoSecoes, folhasDasSecoes } = MOTOR || SEM_MOTOR;
    const geoS = MOTOR && ss.length > 1 ? geoSecoes({ doc, E, parte, resolver: (r) => (r ? resolvedorDeImagens({ partes }, r) : imagem), sects: ss.map((x) => x.sect), pares }) : null;
    const SI = infoSecoes(corpo.blocos, largura, SEC, geoS), larg = new Map();
    const larguraDe = SI.multi ? (i) => larg.get(i) ?? SI.secoes[SI.secaoDe[i] ?? 0].cols.w[0] : null;
    const NO = NV.preparar(doc, E, corpo, largura, geoS), formas = new Map(), semSombra = new Set(); const rodar = (yR) => { const md = medir(doc, corpo, E, pag, { cache: cacheMedidas, imagem, modo: regras.modo, yRel: yR, larguraDe, ocultos, formas, semSombra }); return [md, SI.multi ? paginarSecoes(md, alturaCorpo, { ...regras, ...NO, inicio: numeracao.inicio ?? 1 }, SI) : paginar(md, alturaCorpo, { ...regras, ...NO, vAlign: pag.vAlign })]; }; /* v0.6.157: Alinhamento vertical */
    let [medidas, folhas] = rodar(yRelAtual);
    if (SI.multi) { /* colunas de larguras diferentes (Esquerda, Direita): mede de novo o bloco que caiu numa coluna de outra largura */
      for (let volta = 0; volta < 4; volta++) { /* até parar de mudar (o bloco que muda de largura pode mudar de coluna) */
        let mudou = false;
        folhas.forEach((fl) => fl.forEach((p) => { if (p.de === 0 && Math.abs(larguraDe(p.bloco) - p.w) > 0.5) { larg.set(p.bloco, p.w); mudou = true; } }));
        if (!mudou) break;
        [medidas, folhas] = rodar(yRelAtual);
      }
    }
    if (cacheMedidas.size > 4000) cacheMedidas.clear();
    /* v0.6.133 (0.7.3c): imagem presa à folha (ou à margem): o alto dela vira distância do parágrafo da âncora; se mudou e a imagem
       empurra o texto (Quadrado, Comprimido, Através, Superior e Inferior), mede de novo uma vez */
    const yRel = yRelDasFolhas(corpo, folhas, medidas);

    if (!mesmoMapa(yRel, yRelAtual)) {
      const empurra = [...yRel.keys()].some((k) => corpo.blocos[parseInt(k, 10)].tipo !== 'p' || /^tbl$|<w10:wrap\b|<wp:wrap(Square|Tight|Through|TopAndBottom)\b/.test(k.slice(k.indexOf('|') + 1)));
      yRelAtual = yRel;
      if (empurra) [medidas, folhas] = rodar(yRel);
    }
    /* v0.6.324 (D-265): bloco medido do lado de uma figura que ficou na folha anterior: mede de novo sem ela */
    for (let volta = 0; volta < 4; volta++) { const i = foraDaSombra(folhas, medidas, semSombra); if (i == null) break; semSombra.add(i); [medidas, folhas] = rodar(yRelAtual); }
    FP = geoS ? folhasDasSecoes(folhas.secoes, geoS, VAO, pares) : null;
    let ini = null;
    if (FP) { /* o texto do editor começa no corpo da folha 0; os pedaços das outras seções andam até a margem da sua folha */
      const f0 = FP.lista[0], rl = f0.left + f0.g.pag.esq, rt = f0.g.topo;
      folhas.forEach((fl, k) => fl.forEach((p) => { p.xc = p.x; p.xp = p.x + geoS[p.sec].pag.esq - FP.lista[k].g.pag.esq; p.x = p.x + FP.lista[k].left + geoS[p.sec].pag.esq - rl; }));
      ini = (k) => FP.lista[k].top + FP.lista[k].g.topo - rt;
      geometria.raiz = { left: rl, top: rt, largura: f0.g.largura }; geometria.papel = { largura: FP.largura, altura: FP.altura };
    } else { geometria.raiz = null; geometria.papel = null; }
    const F = SI.multi ? planoDoFluxo(folhas, medidas, { alturaPag: pag.altura, vaoFolhas: VAO, inicioFolha: ini }) : null; /* v0.6.138: o lugar de cada pedaço na coluna */
    const porBloco = new Map(medidas.map((m) => [m.i, m]));
    const decos = [];
    /* posição de cada bloco do ProseMirror (mesma ordem dos blocos do corpo) */
    const posBloco = [], emTabela = new Map();
    pmDoc.forEach((n, pos) => posBloco.push({ n, pos })); formas.forEach((f, i) => { const a = posBloco[i]; if (a) decos.push(Decoration.node(a.pos, a.pos + a.n.nodeSize, { style: cssDoParagrafo(f.p, f.r, 'normal') })); }); /* v0.6.236: o parágrafo embaixo de um Título recolhido guarda a forma */
    folhas.forEach((fl, k) => {
      fl.forEach((pedaco, j) => {
        const m = porBloco.get(pedaco.bloco), alvoPm = posBloco[pedaco.bloco];
        if (!alvoPm) return;
        const pl = F && F.de(k, j);
        if (pedaco.de > 0 && pl && pl.cauda && m.tipo === 'p') { /* v0.6.138: o resto do parágrafo que passou para outra coluna */
          const lin = (t) => { const c = doc.createElement('div'); c.style.cssText = `position:absolute;left:-10000px;top:0;width:${largura}pt`; c.appendChild(m.el); doc.body.appendChild(c); try { return posDaLinha(doc, m.el, t); } finally { c.remove(); } }; /* o bloco medido fica fora da página: mede no lugar */
          const a = alvoPm.pos + 1 + lin(m.linhas[pedaco.de].topo), b = pedaco.ate < m.linhas.length ? alvoPm.pos + 1 + lin(m.linhas[pedaco.ate].topo) : alvoPm.pos + alvoPm.n.nodeSize - 1;
          if (b > a) decos.push(Decoration.inline(a, b, { style: `position:relative;left:${pl.dx}pt;top:${pl.dy}pt`, class: 'dc-cauda' }));
        }
        if (pedaco.de === 0) {
          const attrs = { style: m.solta && !m.capitular ? '' : `margin-top:${pl ? pl.mt : pedaco.vao}pt` };
          if (m.tipo === 'p') {
            const f = m.f, r0 = m.rl ? { ...m.r, fonte: m.rl.fonte, pt: m.rl.pt } : m.r; /* v0.6.120 (D-93): a letra da marca ¶ quando todo o texto tem letra própria */
            const r = semRisco(alvoPm.n, r0), risco = r !== r0 ? `text-decoration:${[r0.sublinhado && 'underline', (r0.tachado || r0.tachadoDuplo) && 'line-through'].filter(Boolean).join(' ')};` : '', semMarca = risco + (r0.oculto ? 'display:var(--dc-oculto,none);' : ''); /* o texto sem formato próprio fica com o do estilo */
            if (semMarca) alvoPm.n.forEach((t, o) => { if (t.isText && !t.marks.some((x) => x.type.name === 'formato')) decos.push(Decoration.inline(alvoPm.pos + 1 + o, alvoPm.pos + 1 + o + t.nodeSize, { style: semMarca })); });
            const lh = f.linha.tipo === 'minima' ? 'normal' : (m.el.style.lineHeight || 'normal');
            attrs.style += ';' + cssDoParagrafo(f, r, lh) + ';' + cssParExtra(f, m.junta, pl ? pl.mt : pedaco.vao); /* v0.6.155: bordas, sombreamento, capitular */
            if (f.marcador) {
              attrs['data-marcador'] = f.marcador; attrs.style += `;--dc-mw:${m.marcadorLarg != null ? m.marcadorLarg : -(f.primeira || 0)}pt`;
              /* v0.6.112: letra, cor e negrito do nível; centro e direita puxam o número para trás (largura medida no paginar) */
              const mr = f.marcadorR;
              if (mr) attrs.style += `;--dc-mf:${familiaCss(mr.fonte).replace(/;/g, '')};--dc-ms:${mr.pt}pt;--dc-mb:${mr.negrito ? 700 : 400};--dc-mi:${mr.italico ? 'italic' : 'normal'}${mr.cor ? ';--dc-mc:' + mr.cor : ''}`;
              if (f.marcadorJc === 'center' || f.marcadorJc === 'right') {
                const t = m.el.querySelector('[data-marcador] > span'), w = t ? t.offsetWidth : 0;
                attrs.style += `;--dc-mx:${-(f.marcadorJc === 'center' ? w / 2 : w)}px`;
              }
            }
          }
          if (m.solta && m.solta.cima) decos.push(Decoration.widget(alvoPm.pos, () => calcoDeCima(doc, m.solta), { side: 0, key: 'ts' + m.solta.lado + m.solta.cima, ignoreSelection: true })); /* v0.6.322 */
          if (m.rl && m.rl.daGrade) alvoPm.n.forEach((t, off) => { if (t.isText && !t.marks.some((x) => x.type.name === 'formato')) decos.push(Decoration.inline(alvoPm.pos + 1 + off, alvoPm.pos + 1 + off + t.nodeSize, { style: `font-family:${familiaCss(m.r.fonte)};font-size:${m.r.pt}pt` })); }); /* v0.6.324 (D-272): com a grade de linhas, o texto sem formato próprio ficava do tamanho da maior letra do parágrafo */
          /* v0.6.113: tabela editável: o desenho da tabela medida (largura, recuo) e o de cada linha, célula e parágrafo */
          if (alvoPm.n.type.name === 'tabela') { attrs.style += ';' + m.el.style.cssText; decos.push(...decosDaTabela(alvoPm.n, alvoPm.pos, m.el)); }
          if (pl) { attrs.style += m.solta || (m.f && m.f.moldura) ? `;position:relative;left:${pl.x}pt` : m.tipo === 'tabela' ? `;position:relative;left:${pl.x + (m.x || 0)}pt;margin-left:0;margin-right:0` /* v0.6.322 (D-254): com mais de uma seção a tabela esticava até a largura da coluna e perdia o centro e o recuo */ : `;position:relative;left:${pl.x}pt;width:${pl.w}pt;box-sizing:border-box`; attrs['data-col'] = '1'; } /* v0.6.138: a coluna; v0.6.178: marcada (a Leitura Avançada junta numa coluna só) */
          const sc = m.tipo === 'p' && sectDoPPr(corpo.blocos[pedaco.bloco].pPr), seg = sc && SI.secoes[(SI.secaoDe[pedaco.bloco] ?? 0) + 1];
          if (seg) attrs['data-secao'] = NOME_SECAO[seg.tipo] || 'Próxima Página'; /* a marca da quebra de seção (com o ¶ ligado) */
          decos.push(Decoration.node(alvoPm.pos, alvoPm.pos + alvoPm.n.nodeSize, attrs));
        }
        /* fim da folha: o vão que leva a próxima linha para o alto da folha seguinte */
        const ultimo = j === fl.length - 1 && k < folhas.length - 1, alto = m.linhas.slice(pedaco.de, pedaco.ate).reduce((s, l) => s + l.altura, 0);
        if (m.tipo === 'tabela' && m.linhas.some((l) => l.corte)) { let a = emTabela.get(pedaco.bloco); if (!a) emTabela.set(pedaco.bloco, (a = { y: 0, cortes: [], mt: pl ? pl.mt : pedaco.vao, x: pl ? pl.x : 0, m, alvoPm })); a.y += alto; } /* v0.6.320: onde cada corte cai na tabela */
        if (!ultimo) return;
        const vao = F ? (F.vaoFim.get(k) || 0) - topo : pag.altura + VAO - (pedaco.y + alto) - topo; const NVd = (pos) => { const w = NV.temNotas() && !F ? NV.widgetDaFolha(k, NV.idsDaFolha(fl, porBloco), pos, alturaCorpo, pedaco.y + alto) : null; if (w) decos.push(w); }; /* v0.6.148: as notas de rodapé desta folha */
        const prox = (folhas.slice(k + 1).find((x) => x.length) || [])[0]; /* v0.6.138: pula a folha em branco (seção na página par ou ímpar) */
        if (!prox) return;
        const el = doc.createElement('div');
        el.className = 'dc-vao'; el.setAttribute('contenteditable', 'false'); el.style.height = vao + topo + 'pt';
        if (prox.bloco === pedaco.bloco && m.tipo === 'p') {
          const pm = posDaLinha(doc, m.el, m.linhas[prox.de].topo, larguraDe ? larguraDe(pedaco.bloco) : largura); /* v0.6.172: mede no lugar (a quebra no meio do parágrafo) */
          const sp = doc.createElement('span'); sp.className = 'dc-vao'; sp.setAttribute('contenteditable', 'false'); sp.style.cssText = `display:block;height:${vao + topo - (comecaNaLinhaNova(alvoPm.n, pm) ? m.linhas[prox.de].altura : 0)}pt`;
          decos.push(Decoration.widget(alvoPm.pos + 1 + pm, sp, { side: -1, key: 'q' + k + ':' + (vao + topo).toFixed(1), ignoreSelection: true })); NVd(alvoPm.pos + 1 + pm);
        } else if (prox.bloco === pedaco.bloco && alvoPm.n.type.name === 'tabela') {
          const u = m.linhas[prox.de], rl = linhaReal(m, prox.de), alvoT = emTabela.get(pedaco.bloco), D = vao + topo + (prox.cab ? prox.altCab : 0);
          if (u && u.corte) { /* v0.6.320 (D-249): a linha continua na folha seguinte */
            decos.push(...decosDoCorte(doc, alvoPm.n, alvoPm.pos, rl, u.corte, D, 'x' + k + ':' + rl)); if (alvoT) alvoT.cortes.push({ de: alvoT.y, ate: alvoT.y + D, c: u.corte, cab: prox.cab || 0, altCab: prox.altCab || 0 });
          } else {
            decos.push(vaoNaTabela(doc, alvoPm.n, alvoPm.pos, rl, vao + topo, 't' + k + ':' + rl + ':' + (vao + topo).toFixed(1)));
            if (prox.cab) decos.push(...cabecalhoNaTabela(alvoPm.n, alvoPm.pos, rl, m.el, prox.cab, 'c' + k + ':' + rl)); /* v0.6.118 */
          }
          if (alvoT) alvoT.y += D;
        } else if (prox.bloco === pedaco.bloco) {
          decos.push(Decoration.node(alvoPm.pos, alvoPm.pos + alvoPm.n.nodeSize, {}, { quebras: [{ linha: prox.de, altura: vao + topo, ...lugarNoBloco(m, prox.de, larguraDe ? larguraDe(pedaco.bloco) : largura) }] }));
        } else {
          const prox2 = posBloco[prox.bloco];
          if (prox2) { decos.push(Decoration.widget(prox2.pos, el, { side: -1, key: 'b' + k + ':' + (vao + topo).toFixed(1) })); NVd(prox2.pos); }
        }
      });
    });
    for (const m of medidas) if (m.tipo === 'p' && !m.linhas.length && posBloco[m.i]) decos.push(Decoration.node(posBloco[m.i].pos, posBloco[m.i].pos + posBloco[m.i].n.nodeSize, { class: 'dc-p-some' })); /* v0.6.324 (D-259): o parágrafo todo oculto não tem linha nenhuma */
    for (const a of emTabela.values()) if (a.cortes.length) { /* v0.6.320: entre as folhas a tabela some (máscara), e cada pedaço fecha com a borda dele */
      const f = a.cortes.map((c) => [c.de, c.ate]), id = f.map((x) => x.map((v) => v.toFixed(1)).join('-')).join('|') + '|' + a.mt.toFixed(1); decos.push(Decoration.node(a.alvoPm.pos, a.alvoPm.pos + a.alvoPm.n.nodeSize, { class: 'dc-tab-cortada', style: mascara(f).slice(1) }), Decoration.widget(a.alvoPm.pos, () => tracosDosCortes(doc, a.m.el, a.cortes, a), { side: -0.5, key: 'tc' + id, ignoreSelection: true }));
    }
    /* v0.6.133: o alto da imagem presa à folha vai para a vista dela (ilhaInline) */
    if (yRelAtual.size) posBloco.forEach(({ n, pos }, i) => { if (n.type.name === 'ilhaBloco') { const ks = [...yRelAtual.keys()].filter((k) => k.startsWith(i + '|')); if (ks.length) decos.push(Decoration.node(pos, pos + n.nodeSize, {}, { yRelB: new Map(ks.map((k) => [k.slice(k.indexOf('|') + 1), yRelAtual.get(k)])) })); return; } if (n.type.name !== 'paragrafo') return; n.forEach((f, off) => { const y = f.attrs && f.attrs.bruto ? yRelAtual.get(i + '|' + brutoDaIlha(f)) : undefined; if (y != null) decos.push(Decoration.node(pos + 1 + off, pos + 1 + off + f.nodeSize, {}, { yRel: y })); }); });
    corpo.blocos.forEach((b, i) => { /* v0.6.319 (D-248): a quebra com texto depois dela abre linha nova, como na medida */
      if (b.tipo !== 'p' || !posBloco[i] || !quebrasNoMeio(b.itens).size) return; const { n, pos } = posBloco[i], fs = []; n.forEach((f, off) => fs.push([f, off]));
      for (const k of quebrasNoMeio(fs.map(([f]) => (f.isText ? { tipo: 'texto', texto: f.text } : { tipo: 'ilha', bruto: f.attrs.bruto || '', texto: f.attrs.texto || '' }))).keys()) decos.push(Decoration.node(pos + 1 + fs[k][1], pos + 1 + fs[k][1] + fs[k][0].nodeSize, { class: 'dc-quebra-meio' }));
    });
    NV.fim({ F, FP, folhas, porBloco, pmDoc, decos, alturaCorpo, alturaPag: pag.altura, topo, vao: VAO, pares }); if (FP) geometria.papel = { largura: FP.largura, altura: FP.altura }; /* v0.6.148: as notas da última folha, as notas de fim e a numeração na tela */
    const assin = FP ? JSON.stringify([geometria.raiz, geometria.papel, FP.lista.map((f) => f.g.papel + f.top)]) : '';
    if (assin !== assinaturaPapel) { assinaturaPapel = assin; geo++; geometria.geo = geo; }
    ultimoResultado = { folhas, n: folhas.length, medidas, linhas: folhas.linhas || [] };
    return criarDecos(pmDoc, decos);
  } if (soMedir) { const ss = secoesDoCorpo(corpoBase.blocos), g = MOTOR && ss.length > 1 ? MOTOR.geoSecoes({ doc, E, parte, resolver: (r) => (r ? resolvedorDeImagens({ partes }, r) : imagem), sects: ss.map((x) => x.sect), pares }) : null, SI = (MOTOR || SEM_MOTOR).infoSecoes(corpoBase.blocos, largura, SEC, g); return { cache: cacheMedidas, passos: passosMedir(doc, corpoBase, E, pag, { cache: cacheMedidas, imagem, modo: regras.modo, larguraDe: SI.multi ? (i) => SI.secoes[SI.secaoDe[i] ?? 0].cols.w[0] : null }) }; } /* v0.6.262: só mede, aos poucos, antes de montar (aquecer.js) */
  /* v0.6.135 (0.7.3e): vários objetos escolhidos juntos (Ctrl ou Shift + clique, ou o laço do Selecionar Objetos) */
  const chaveMulti = new PluginKey('multiObjetos');
  const multiPlugin = new Plugin({
    key: chaveMulti,
    state: {
      init: () => [],
      apply: (tr, velho) => {
        const m = tr.getMeta(chaveMulti);
        if (m) return m;
        let l = tr.docChanged ? velho.map((p) => tr.mapping.map(p)).filter((p) => { const n = tr.doc.nodeAt(p); return n && n.type.name === 'ilhaInline'; }) : velho;
        if (tr.selectionSet && l.length) l = []; /* clique simples (ou fora): escolhe só aquela, como no Word */
        return l;
      },
    },
    props: { decorations: (st) => { const l = chaveMulti.getState(st); return l.length ? criarDecos(st.doc, l.map((p) => Decoration.node(p, p + 1, { class: 'dc-multi' }))) : null; } },
  });
  const RC = criarRecolher({ parte }, chave), adiador = criarAdiador(() => { if (view && !view.isDestroyed) view.dispatch(view.state.tr.setMeta(chave, true).setMeta('addToHistory', false)); }); const folhasPlugin = new Plugin({ /* v0.6.172 (0.8.2a): documento grande não refaz as folhas a cada tecla (adiarFolhas.js) */
    key: chave,
    state: { init: (_, st) => adiador.medir(() => calcular(st.doc, RC.ocultos(st))), apply: (tr, velho, _, novo) => (tr.getMeta(chave) || (tr.docChanged && !adiador.adiar(tr)) ? adiador.medir(() => calcular(novo.doc, RC.ocultos(novo))) : velho.map(tr.mapping, tr.doc)) }, /* v0.6.126: o cabeçalho mudou (a meta refaz a folha) */
    props: { decorations: (st) => chave.getState(st) },
  });

  /* tabela (ilha): desenhada só para ver; quando a folha acaba no meio dela, um vão entre as linhas da tabela */
  const nodeViews = {
    ilhaBloco: (node, view, getPos, decos) => {
      const dom = doc.createElement('div');
      dom.className = 'dc-ilha'; dom.setAttribute('contenteditable', 'false'); dom.setAttribute('data-ilha', node.attrs.nome);
      const yRelB = (dd) => { const d = (dd || []).find((x) => x.spec && x.spec.yRelB); return d ? (bruto) => d.spec.yRelB.get(bruto) : null; }, controleNaTela = (alvoN, dd) => (E.comFoto ? E.comFoto(node.attrs.bruto, () => controleDesenhado(alvoN, dd)) : controleDesenhado(alvoN, dd)), controleDesenhado = (alvoN, dd) => { const xml = paragrafosDoBloco(node.attrs.bruto), pe = [...filhosXml(xml)]; const fila = pe.map((f) => (f.nome === 'w:tbl' ? { el: (() => { const x = xml.slice(f.ini, f.fim), des = () => desenharTabela(doc, x, E, largura, { modo: regras.modo, imagem }); return E.comFoto ? E.comFoto(x, des) : des(); })() } : desenharParagrafo(doc, { ...lerParagrafo(xml, f), corpo: 'bloco' }, E, undefined, imagem, null, yRelB(dd)))); for (const x of fila) alvoN.appendChild(x.el); porEspacosNoBloco(fila, E.somaEspaco); /* v0.6.325 (D-285) */ vaosNoBloco(doc, alvoN, (dd || []).flatMap((d) => (d.spec && d.spec.quebras) || [])); };
      const desenhar = (dd) => {
        dom.textContent = '';
        if (node.attrs.nome === 'w:tbl') {
          const des = () => desenharTabela(doc, node.attrs.bruto, E, largura, { modo: regras.modo, imagem });
          const t = E.comFoto ? E.comFoto(node.attrs.bruto, des) : des(); /* v0.6.120 (D-93): sem andar a numeração das listas (antes a lista da tabela de dentro ia de 10 a 18) */
          const q = (dd || []).flatMap((d) => (d.spec && d.spec.quebras) || []);
          for (const x of q) { const tr = t.rows[x.linha]; if (tr) { const v = doc.createElement('tr'); v.className = 'dc-vao'; v.style.cssText = `height:${x.altura}pt;border:0`; tr.before(v); } }
          dom.appendChild(t);
        } else if (ehSumario(node.attrs.bruto)) { desenharSumarioNo(dom, node, view, doc, E, imagem); vaosNoBloco(doc, dom, (dd || []).flatMap((d) => (d.spec && d.spec.quebras) || [])); } else if (node.attrs.nome === 'w:sdt' && /<w15:repeatingSection\b|<w:docPartList\b/.test(node.attrs.bruto)) { /* v0.6.140: a seção repetida e a galeria, desenhadas como a medida */
          const c = lerControle(node.attrs.bruto); dom.classList.add('dc-cc-bloco'); dom.setAttribute('data-tipo', c.tipo); dom.setAttribute('data-titulo', c.titulo || (c.tipo === 'repetida' ? 'Seção repetida' : 'Galeria de blocos'));
          controleNaTela(dom, dd);
        } else if (node.attrs.nome === 'w:sdt' || node.attrs.nome === 'w:customXml') { controleNaTela(dom, dd); for (const e of dom.querySelectorAll(':scope > .dc-p')) e.className = 'dc-pv'; /* v0.6.265: só para ver, não é parágrafo que se escreve */ } else if (node.attrs.nome !== 'w:sectPr') dom.textContent = node.attrs.texto; /* v0.6.263: com o formato, as tabelas e os desenhos de dentro (saía só o texto) */
      };
      desenhar(decos);
      return { dom, update: (n2, d2) => { if (n2.type !== node.type || n2.attrs.bruto !== node.attrs.bruto) return false; node = n2; desenhar(d2); return true; }, ignoreMutation: () => true, stopEvent: () => false };
    },
    ilhaInline: (node, v, getPos, decos) => { if (ehEquacaoXml(node.attrs.bruto)) return vistaEquacao(doc, node, v, getPos, ctx); /* v0.6.165 */
      const yRelDe = (dd) => { const d = (dd || []).find((x) => x.spec && x.spec.yRel != null); return d ? d.spec.yRel : null; }, yRel = yRelDe(decos);
      const des = elementoDoDesenho(doc, node.attrs.bruto, imagem, (xml, larg) => desenharCaixa(doc, xml, E, larg, imagem), { yRel, editor: true }); /* v0.6.109: o mesmo desenho da medida (flutuante não ocupa lugar); v0.6.121: caixa de texto; v0.6.133: presa à folha */
      if (des && (des.tagName === 'IMG' || des.classList.contains('dc-forma') || des.classList.contains('dc-grafico') || des.querySelector('.dc-flut')) && ehImagemEditavel(node.attrs.bruto) && !(node.attrs.nome === 'w:sdt' && /\S/.test(textoSemCaixas(des)))) { /* v0.6.131: alças; v0.6.133: também a flutuante */
        const vv = vistaDaImagem(doc, node, getPos, des, { view: v, podeEditar, largura: () => largura, editarTexto: (pos) => editarTextoForma(pos), alternar: (pos) => alternar(pos) });
        { const r = revDaFigura(node.attrs.bruto); if (r) { vv.dom.classList.add('dc-rev', 'dc-rev-' + r.t); vv.dom.style.setProperty('--rev-cor', corDoAutor(r.autor)); vv.dom.title = (r.t === 'del' ? 'Excluído por ' : 'Inserido por ') + (r.autor || 'Autor'); } } return { ...vv, update: (n2, d2) => n2.type === node.type && n2.attrs.bruto === node.attrs.bruto && yRelDe(d2) === yRel };
      }
      if (des) return { dom: des, ignoreMutation: () => true };
      const s = doc.createElement('span'); s.className = 'dc-ilha-i'; s.setAttribute('data-ilha', node.attrs.nome); s.textContent = node.attrs.texto; for (const [k, v] of Object.entries(notaDaIlha(node.attrs.bruto))) s.setAttribute(k, v);
      if (ehControle(node.attrs.bruto) && !/<w:citation\/>/.test(node.attrs.bruto)) { const c = lerControle(node.attrs.bruto); s.classList.add('dc-cc'); s.setAttribute('data-tipo', c.tipo); s.setAttribute('data-titulo', c.titulo || ''); if (c.plc) s.classList.add('dc-cc-plc'); } /* v0.6.140 */
      /* v0.6.107: link azul sublinhado (Ctrl+clique abre); quebra de página e de linha com sinal no "Mostrar tudo" */
      if (node.attrs.nome === 'w:hyperlink') { s.classList.add('dc-link'); const u = enderecoDoLink(node.attrs.bruto, parte('word/_rels/document.xml.rels')); if (u) s.title = 'Ctrl+clique para abrir: ' + u; }
      if (ehQuebra(node)) s.classList.add('dc-quebra');
      if (/<w:br\b[^>]*w:type="column"/.test(node.attrs.bruto)) s.classList.add('dc-quebra', 'dc-quebra-col'); /* v0.6.138 */
      if (/<w:br\b[^>]*w:clear="(all|left|right)"/.test(node.attrs.bruto)) { s.className = 'dc-ilha-i dc-br dc-br-texto'; s.textContent = ''; s.style.cssText = 'display:block;clear:both;height:0'; } /* a mesma da medida */
      else if (node.attrs.texto === '\n') s.classList.add('dc-br');
      return { dom: s, ignoreMutation: () => true };
    },
  };

  /* Enter: o parágrafo novo herda o formato, mas não o XML original nem a identidade do Word */
  const novoParagrafo = splitBlockAs((n, fim) => ({ type: n.type, attrs: { ...n.attrs, bruto: '', assin: '', abre: '<w:p>', ...(fim ? { pPr: pPrDoProximo(n.attrs.pPr, parte('word/styles.xml')) } : {}) } })); /* v0.6.161: no fim do Título, o seguinte é Normal */
  /* v0.6.105: a formatação (faixa e atalhos do Word) */
  const ctx = {
    view: null, E: () => E, parte, aoAtalho, aoAviso, aoJanela, aoPerguntar, aoDestravar, largura: () => largura, autor, guardarNome, geometria, paginaDoBloco(i, linha = null) { for (let k = 0; k < ultimoResultado.folhas.length; k++) if (ultimoResultado.folhas[k].some((p) => p.bloco === i && (linha == null || p.ate == null || linha < p.ate))) return folhaInfo(k).texto; return '1'; }, trocarPartes(f) { const n = f(partes); if (n !== partes) { partes = n; partesMudaram = true; } }, refazer() { cacheMedidas.clear(); ctx.view.dispatch(ctx.view.state.tr.setMeta(chave, true)); }, /* v0.6.144: trocar partes sem refazer os estilos (comentários); v0.6.145: medir de novo (o modo da revisão mudou) */
    mudarParte(nome, texto) { if (parte(nome) === texto) return; partes = partes.some((p) => p.nome === nome) ? partes.map((p) => (p.nome === nome ? { nome, texto } : p)) : [...partes, { nome, texto }]; partesMudaram = true; refazerEstilos(); cacheMedidas.clear(); geometria.E = E; },
    partes: () => partes, comando: (id) => cmds.comando(id), paragrafoXml: (n) => paragrafoXml(dePm(esquema.nodes.doc.create(null, [n]), { antes: '', depois: '' }).blocos[0]), /* v0.6.140 */
    mudarPartes(f) { const novas = f(partes); if (novas !== partes) { const rel = (l) => (l.find((p) => p.nome === 'word/_rels/document.xml.rels') || {}).texto, outras = rel(novas) !== rel(partes); partes = novas; partesMudaram = true; if (outras) imagem = resolvedorDeImagens({ partes }); refazerEstilos(); cacheMedidas.clear(); geometria.E = E; } },
  };
  const cmds = criarComandos(ctx);
  const estado = EditorState.create({
    doc: paraPm(conteudo.corpo, esquema, E),
    plugins: [passaMarcas, selecaoTabela, history(), keymap({ /* v0.6.115: selecaoTabela primeiro (Delete nas células escolhidas vem antes do teclado comum) */ 'Mod-z': (s, d) => (ctx.fora ? ((ctx.fora = false), (ctx.refazFora = (ctx.refazFora || 0) + 1), aoAtalho('editar.desfazer'), true) : undo(s, d)), /* v0.6.143 (Grok 17): logo depois de Propriedades (fora do texto), o Ctrl+Z desfaz ela, como o botão */ 'Shift-Mod-z': (s, d) => redo(s, d) || (ctx.refazFora > 0 && (ctx.refazFora--, aoAtalho('editar.refazer'), true)), Enter: chainCommands(cmds.enterVazio, newlineInCode, createParagraphNear, liftEmptyBlock, novoParagrafo), Backspace: cmds.backspace, ...cmds.teclas }), keymap(baseKeymap), RC.plugin, folhasPlugin, multiPlugin, buscaPlugin, travaControles((m) => aoAviso && aoAviso(m)), guardaSecaoFinal, ...guardas(ctx), codigosDeCampo, tabsPlugin(ctx), ...criarRevisao(ctx), ...criarAlteracoes(ctx), ...criarOrtografia(ctx), colarImagem(ctx), colarComForma(ctx)], /* v0.6.174: colar e arrastar imagem; v0.6.144: a aba Revisão (comentários); v0.6.145: Controlar Alterações; v0.6.146: AutoCorreção */
  });
  let espera = null, avisoDepois = null, palavras = 0, paginaAtual = 1, edicao = null; /* v0.6.126: edicao = o cabeçalho ou rodapé aberto na folha */
  /* v0.6.109: o texto das tabelas também conta (antes um formulário todo em tabela dava "0 palavras") */
  const PALAVRA = /[\p{L}\p{N}]+(?:[-'’][\p{L}\p{N}]+)*/gu;
  /* v0.6.113: o texto de cada parágrafo; na tabela editável conta também o texto de link e campo (como contava a tabela só para ver) */
  const textoPar = (n, pai, leaf) => n.textBetween(0, n.content.size, ' ', pai && pai.type.name === 'celula' ? (f) => f.attrs.texto || leaf : leaf);
  const conta = new WeakMap(); /* v0.6.262: cada bloco guarda as palavras dele; a cada tecla só o bloco que mudou é contado de novo */
  const palavrasDe = (n, pai) => {
    let q = conta.get(n); if (q !== undefined) return q; q = 0;
    if (n.type.name === 'paragrafo') q = (textoPar(n, pai, ' ').match(PALAVRA) || []).length;
    else if (n.type.name === 'ilhaBloco') q = n.attrs.nome === 'w:sectPr' ? 0 : (textoDaTabela(n.attrs.bruto).match(PALAVRA) || []).length; /* v0.6.265: o sumário, a capa e os controles também contam */
    else n.forEach((f) => { q += palavrasDe(f, n); }); conta.set(n, q); return q;
  };
  const contar = (d) => { palavras = 0; d.forEach((n) => { palavras += palavrasDe(n, d); }); };
  /* a folha onde está o cursor: pela altura do cursor dentro do papel */
  const informar = () => {
    let pagina = 1;
    try { const c = view.coordsAtPos(view.state.selection.head), b = alvo.getBoundingClientRect(), esc = alvo.offsetWidth ? b.width / alvo.offsetWidth : 1; pagina = FP ? (() => { const y = (c.top - b.top) / esc / PX + geometria.raiz.top; let q = 0; FP.lista.forEach((f, i) => { if (f.top <= y) q = i; }); return q + 1; })() : Math.min(ultimoResultado.n, Math.max(1, Math.floor(((c.top - b.top) / esc / PX + topo) / (pag.altura + VAO)) + 1)); /* v0.6.139: folhas de tamanhos diferentes */ } catch { /* sem cursor */ }
    paginaAtual = pagina;
    aoFolhas({ paginas: ultimoResultado.n, pagina, palavras, geo, linhasCol: (ultimoResultado.linhas || []).some((l) => l.length) ? JSON.stringify(ultimoResultado.linhas) : '', naTabela: !edicao && !!celulaDoCursor(view.state), cabecalho: edicao ? edicao.tipo : null, imagem: !edicao && podeEditar() && !!imagemSelecionada(view.state), forma: !edicao && podeEditar() && !!imagemSelecionada(view.state) && (ehForma(imagemSelecionada(view.state).node.attrs.bruto) || ehGrupoDoc(imagemSelecionada(view.state).node.attrs.bruto)), grafico: !edicao && podeEditar() && !!imagemSelecionada(view.state) && ehGrafico(imagemSelecionada(view.state).node.attrs.bruto), smartart: !edicao && podeEditar() && !!imagemSelecionada(view.state) && ehSmartArt(imagemSelecionada(view.state).node.attrs.bruto), equacao: !edicao && podeEditar() && !!view.state.selection.node && ehEquacaoXml(view.state.selection.node.attrs.bruto), tinta: !edicao && !!imagemSelecionada(view.state) && /<w14:contentPart\b|<wpc:wpc\b/.test(imagemSelecionada(view.state).node.attrs.bruto), protegido: modoProtecao(parte) !== 'tudo' }); /* v0.6.178 (Grok 171.11): o aviso diz que o documento está protegido */ /* v0.6.168 */ /* v0.6.165: a aba Equação */ /* v0.6.131: a aba Formato da Imagem */ /* v0.6.115: a faixa mostra o Layout da Tabela; v0.6.126: e a aba Cabeçalho e Rodapé */
  };
  const view = new EditorView(alvo, {
    state: estado,
    nodeViews,
    editable: () => podeEditar(),
    handleClickOn: (v, pos, node, nodePos, ev) => cmds.abrirLink(node, ev) || ((podeEditar() || (podeBase() && modoProtecao(parte) === 'campos')) && node.attrs && ehControle(node.attrs.bruto) && !ev.ctrlKey && cliqueNoControle(ctx, nodePos, node, v.nodeDOM(nodePos) || v.dom)), /* v0.6.140: preencher o controle */
    handleClick: (v, pos, ev) => cmds.frase(pos, ev), /* v0.6.108: Ctrl+clique escolhe a frase */
    handleDOMEvents: { mousedown: (v, ev) => cmds.pincelar(ev) || cliqueAtras(v, ev), /* v0.6.133: a imagem atrás do texto */ pointerdown: (v, ev) => cmds.desenhar(ev) }, /* v0.6.123: Pincel de Bordas; v0.6.125: Lápis e Borracha (pointerdown serve ao mouse e ao toque) */
    attributes: () => ({ class: 'dc-texto', spellcheck: ortografiaLigada() ? 'true' : 'false', lang: 'pt-BR', 'aria-label': 'Texto do documento' }), /* v0.6.146: Verificar ortografia ao digitar (liga e desliga) */
    dispatchTransaction(tr) {
      const novo = view.state.apply(/^(paste|drop)$/.test(tr.getMeta('uiEvent') || '') ? closeHistory(tr) : tr); /* v0.6.178 (Grok 171.5): colar é um passo só no Desfazer, mesmo logo depois de digitar */
      view.updateState(novo);
      if (tr.docChanged) { contar(novo.doc); ctx.fora = false; ctx.refazFora = 0; } /* v0.6.143: a última mudança voltou a ser no texto */
      clearTimeout(avisoDepois); if (tr.docChanged && adiador.pesado(tr)) avisoDepois = setTimeout(() => { if (!view.isDestroyed) informar(); }, 120); else informar(); /* v0.6.262 */
      if (tr.docChanged) { clearTimeout(espera); espera = setTimeout(gravar, 400); }
    },
  });
  ctx.view = view; ctx.principal = view; /* v0.6.277 */
  /* v0.6.131 (0.7.3a): Inserir › Imagens e Formato da Imagem */
  ctx.imagemDoc = criarImagens({ get view() { return ctx.view; }, esquema, partes: () => partes, porPartes: (p) => { partes = p; partesMudaram = true; imagem = resolvedorDeImagens({ partes }); cacheMedidas.clear(); },
    largura: () => largura, podeEditar, aviso: (m) => aoAviso && aoAviso(m), editandoCabecalho: () => !!edicao, imagem: () => (edicao ? edicao.imagem : imagem) }); /* v0.6.293: vale também no cabeçalho aberto */
  /* v0.6.136 (0.7.3f): Gráfico e Ícones */
  const porPartesDoc = (p) => { partes = p; partesMudaram = true; imagem = resolvedorDeImagens({ partes }); cacheMedidas.clear(); };
  ctx.porMidia = (p) => porPartesDoc(p); /* v0.6.140: a imagem do controle de imagem */
  ctx.graficoDoc = criarGraficos({ view, esquema, partes: () => partes, porPartes: porPartesDoc, podeEditar, aviso: (m) => aoAviso && aoAviso(m), largura: () => largura });
  ctx.iconesDoc = async (nomes) => { if (!podeEditar() || !nomes.length) return false; const I = await import('./iconesInserir.js'); let id = 0; view.state.doc.descendants((x) => { if (x.attrs && x.attrs.bruto) for (const m of x.attrs.bruto.matchAll(/<wp:docPr id="(\d+)"/g)) id = Math.max(id, +m[1]); }); const r = await I.trechosDosIcones(partes, nomes, () => ++id); porPartesDoc(r.partes); const nos = r.trechos.map((b) => esquema.nodes.ilhaInline.create({ bruto: b, nome: 'w:r', texto: '' })); let tr = view.state.tr; if (tr.selection.node) tr.setSelection(tr.selection.constructor.near(tr.doc.resolve(tr.selection.to))); for (const n of nos.reverse()) tr = tr.replaceSelectionWith(n, false); view.dispatch(tr.scrollIntoView()); view.focus(); return true; };
  /* v0.6.134 (0.7.3d): Formas e Caixa de Texto */
  ctx.formaDoc = criarFormas({ view, esquema, podeEditar, aviso: (m) => aoAviso && aoAviso(m), papel: () => alvo.parentElement, largura: () => largura, editandoCabecalho: () => !!edicao, editarTexto: (pos) => editarTextoForma(pos) });
  const multi = () => chaveMulti.getState(view.state) || [];
  const alternar = (pos) => { /* Ctrl ou Shift + clique: junta (ou tira) da escolha; a seleção comum fica no último */
    const s = imagemSelecionada(view.state), atual = multi().length ? multi() : s ? [s.from] : [];
    const l = atual.includes(pos) ? atual.filter((p) => p !== pos) : [...atual, pos];
    const alvoSel = l.length ? l[l.length - 1] : null;
    let tr = view.state.tr.setMeta(chaveMulti, l.length > 1 ? l : []);
    if (alvoSel != null) tr = tr.setSelection(NodeSelection.create(tr.doc, alvoSel));
    view.dispatch(tr); view.focus();
  };
  ctx.objetos = criarObjetos({ view, esquema, multi, porMulti: (l) => view.dispatch(view.state.tr.setMeta(chaveMulti, l)), alternar, papel: () => alvo.parentElement, geometria: () => geometria, podeEditar, aviso: (m) => aoAviso && aoAviso(m), aoModo: () => informar() });
  /* escrever dentro da forma ou da caixa de texto (formasEditar.js, só ao usar): um ProseMirror pequeno por cima do texto dela, o mesmo do cabeçalho */
  let edForma = null;
  const internos = {
    view, doc, alvo, carregar: () => carregar(), cmds, ctx, NodeSelection, TextSelection, podeEditar, informar, lerCabecalho, paragrafoXml, cssDoParagrafo, PX, ehForma,
    CT: { miolo, daParaEscrever, sdtPrDe, textoVisivel }, E: () => E, imagem: () => imagem, estado: () => edForma, guardar: (x) => { edForma = x; },
    deps: () => ({ EditorState, Plugin, PluginKey, EditorView, Decoration, DecorationSet, history, undo, redo, keymap, baseKeymap, splitBlockAs, chainCommands, createParagraphNear, liftEmptyBlock, esquema, paraPm, dePm, desenharParagrafo, desenharTabela, desenharCaixa, decosDaTabela, selecaoTabela, elementoDoDesenho, ehImagemEditavel, colar: colarImagem(ctx), vistaImagem: (n, gp, des, v) => vistaDaImagem(doc, n, gp, des, { view: v, podeEditar, largura: () => largura }) }),
  };
  const editarTextoForma = (pos) => ctx.formaDoc.modulo().then((F) => F.editarTexto(internos, pos)); ctx.editarBloco = (pos) => import('./escreverBloco.js').then((F) => F.editarBloco(internos, pos)); /* v0.6.293 */
  const fecharTextoForma = () => (edForma && edForma.F ? edForma.F.fecharTexto(internos) : false);
  ctx.fecharTextoForma = fecharTextoForma;
  ctx.carregarMotor = carregarMotor; /* v0.6.142: Quebras e Colunas esperam o motor antes de mudar o documento */
  ctx.gravarCab = () => gravarCabAberto(); ctx.corpoView = view; /* v0.6.230 (Grok 149.8) */ ctx.gravarPartes = (f, rotulo) => { const novas = f(partes); if (novas === partes) return false; clearTimeout(espera); partes = novas; partesMudaram = true; gravar(rotulo); return true; }; /* v0.6.141 */
  ctx.campos = () => podeBase() && modoProtecao(parte) === 'campos'; ctx.podeComentar = () => podeBase() && ['tudo', 'comentarios'].includes(modoProtecao(parte)); ctx.gravarAgora = (rotulo) => { clearTimeout(espera); gravar(rotulo); }; ctx.antes = () => corpoBase.antes; ctx.mudarAntes = (f, rotulo) => { const a = f(corpoBase.antes); if (a === corpoBase.antes) return false; corpoBase = { ...corpoBase, antes: a }; clearTimeout(espera); gravar(rotulo); return true; }; /* v0.6.156: Cor da Página (o w:background antes do corpo) */ ctx.estatisticas = () => estatisticas(); /* v0.6.144: comentar vale na proteção "Comentários"; v0.6.146: Contar Palavras */
  if (modoProtecao(parte) !== 'tudo' && aoAviso) setTimeout(() => aoAviso(modoProtecao(parte) === 'campos' ? 'Documento protegido: só dá para preencher os campos (Desenvolvedor › Restringir Edição).' : modoProtecao(parte) === 'comentarios' ? 'Documento protegido: só comentários (Revisão › Novo Comentário).' : 'Documento protegido: só leitura (Desenvolvedor › Restringir Edição).'), 600);
  function gravar(rotulo) { espera = null; const p = partesMudaram ? partes : null; partesMudaram = false; aoMudar(dePm(view.state.doc, corpoBase), p, rotulo); }
  /* v0.6.110 (0.7.0f): Arquivo › Informações, como as Estatísticas do Word (o texto das tabelas também conta) */
  function estatisticas() {
    const d = view.state.doc;
    let texto = '', paragrafos = 0; /* ilha (desenho, campo de bloco) não vira caractere */
    d.descendants((n, pos, pai) => {
      if (n.type.name === 'paragrafo') { const s = textoPar(n, pai, ''); texto += s + '\n'; if (s.trim()) paragrafos++; return false; } /* v0.6.113: os da tabela editável também */
      if (n.type.name === 'ilhaBloco' && n.attrs.nome === 'w:tbl') {
        /* cada parágrafo da tabela: o texto dos w:t juntos (sem espaço a mais entre os pedaços) */
        const ps = (n.attrs.bruto.match(/<w:p[\s>][\s\S]*?<\/w:p>/g) || []).map((p) => (p.match(/<w:t(?:\s[^>]*)?>[^<]*<\/w:t>/g) || []).map((x) => x.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')).join(''));
        texto += '\n' + ps.join('\n'); paragrafos += ps.filter((x) => x.trim()).length;
      }
      return n.type.name !== 'ilhaBloco';
    });
    const linhas = (ultimoResultado.medidas || []).reduce((t, m) => t + (m.linhas ? m.linhas.length : 0), 0);
    return { paginas: ultimoResultado.n, palavras, caracteres: texto.replace(/[\n\t]/g, '').length, semEspaco: texto.replace(/\s/g, '').length, paragrafos, linhas };
  }
  /* ---------- v0.6.126 (0.7.2a): Cabeçalho, Rodapé e Número de Página ---------- */
  /** v0.6.128: o que vale na folha k (0 = a primeira): o tipo da referência, os blocos, a imagem e o número no formato da seção */
  const kindDa = (k) => folhaInfo(k).kind; /* v0.6.129: e as páginas pares; v0.6.139: da seção da folha */
  /** v0.6.139: a folha k: { k, sec, g (geometria da seção), top, left, numero, texto, kind } */
  function folhaInfo(k) {
    if (FP && FP.lista[k]) return FP.lista[k];
    const n = (numeracao.inicio != null ? numeracao.inicio : 1) + k;
    return { k, sec: 0, g: G0, top: k * (pag.altura + VAO), left: 0, numero: n, texto: formatarNumero(n, numeracao.fmt), kind: kindDaFolha(k, { primeira, pares, inicio: numeracao.inicio }) };
  }
  const blocosDa = (tipo, k) => { const f = folhaInfo(k); return f.g.blocos[tipo + '|' + f.kind] || []; };
  const imagemDa = (tipo, k) => { const f = folhaInfo(k); return f.g.imagens[tipo + '|' + f.kind] || imagem; };
  const numeroDa = (k) => Object.assign((f) => (f ? formatarNumero(folhaInfo(k).numero, f) : folhaInfo(k).texto), { total: (f) => (f ? formatarNumero(ultimoResultado.n, f) : String(ultimoResultado.n)), secao: (f) => { const q = FP ? FP.lista.filter((x) => x.sec === folhaInfo(k).sec).length || ultimoResultado.n : ultimoResultado.n; return f ? formatarNumero(q, f) : String(q); } });
  const marcaDa = (k) => { const f = folhaInfo(k); return f.g.marcas[f.kind]; };
  const kAtual = () => (edicao ? edicao.k : Math.max(0, paginaAtual - 1));
  /** a seção onde se mexe: a do cabeçalho aberto, ou a do cursor (no PM: { node, pos, emParagrafo, sect }) */
  const secAlvo = () => { const t = todasAsSecoes(view.state.doc); if (!t.length) return null; if (edicao) return t[folhaInfo(edicao.k).sec] || t[t.length - 1]; return secaoDoCursor(view.state) || t[t.length - 1]; };
  const porSect = (s, novo, tr = view.state.tr) => porSecao(tr, s, novo);
  const NOME_CR = { header: 'Cabeçalho', footer: 'Rodapé' };
  /** a caixa da edição em cima do cabeçalho (ou rodapé) da folha k, em pt dentro do papel */
  function posicionar() {
    if (!edicao) return;
    const { tipo, k, box } = edicao, f = folhaInfo(k), pg = f.g.pag, topoFolha = f.top; /* v0.6.139: a folha da seção */
    box.style.left = f.left + pg.esq + 'pt'; box.style.width = f.g.largura + 'pt';
    if (tipo === 'header') { box.style.top = topoFolha + pg.cab + 'pt'; box.style.bottom = ''; } else { box.style.top = ''; box.style.bottom = `calc(100% - ${topoFolha + pg.altura - pg.rod}pt)`; }
  }
  let M = null, carga = null; /* S1: { abrirEdicao, CR }, carregados na 1ª vez que o cabeçalho abre */
  const carregar = () => carga || (carga = import('./cabecalhoVista.js').then((m) => { M = { abrirEdicao: m.abrirEdicao, CR: m.CR }; return M; }));
  /** roda já se a edição está carregada; senão, carrega e roda (o comando responde na hora) */
  const comCarga = (f) => (...a) => { if (M) return f(...a); carregar().then(() => f(...a)); return true; };
  function editarCabecalho(tipo, k = paginaAtual - 1) {
    if (!podeEditar()) return false;
    if (!M) { carregar().then(() => editarCabecalho(tipo, k)); return true; }
    const { CR, abrirEdicao } = M;
    if (edicao) fecharCabecalho();
    const papel = alvo.parentElement;
    k = Math.max(0, Math.min(ultimoResultado.n - 1, k | 0));
    const box = doc.createElement('div');
    box.className = 'dc-cr-edicao'; box.setAttribute('data-cr', tipo);
    /* a etiqueta com o botão Fechar: um jeito de voltar sempre à vista, também no celular */
    const etiqueta = doc.createElement('div'); etiqueta.className = 'dc-cr-rotulo dentro'; /* dentro da folha, do outro lado da linha, como no Word (na margem não cabia o Fechar) */ etiqueta.setAttribute('contenteditable', 'false');
    const kind = kindDa(k);
    const fi = folhaInfo(k), lig = FP && linkado(tipo, kind, fi.sec); /* v0.6.139: a seção e o "Igual ao Anterior", como o Word */
    const nomeEl = doc.createElement('span'); nomeEl.textContent = NOME_CR[tipo] + (kind === 'first' ? ' da Primeira Página' : kind === 'even' ? ' de Página Par' : pares ? ' de Página Ímpar' : '') + (FP ? ` -Seção ${fi.sec + 1}-` : ''); /* como o Word */
    const ig = lig ? Object.assign(doc.createElement('span'), { className: 'dc-cr-igual', textContent: 'Igual ao Anterior' }) : null;
    if (ig) ig.setAttribute('data-cr-igual', '');
    const fechar = doc.createElement('button'); fechar.type = 'button'; fechar.setAttribute('data-cr-fechar', ''); fechar.textContent = 'Fechar'; fechar.title = 'Fechar Cabeçalho e Rodapé (Esc)';
    fechar.addEventListener('mousedown', (e) => e.preventDefault()); fechar.addEventListener('click', () => fecharCabecalho());
    etiqueta.append(...(ig ? [nomeEl, ig, fechar] : [nomeEl, fechar]));
    papel.appendChild(box); papel.classList.add('dc-editando-cr');
    const fixo = papel.querySelector(`.dc-folha[data-folha="${k + 1}"] .${tipo === 'header' ? 'dc-cab' : 'dc-rod'}`);
    if (fixo) fixo.style.visibility = 'hidden';
    const blocos = blocosDa(tipo, k);
    const numero = numeroDa(k);
    const imgCab = (b) => (temNova(b) ? imagem : imagemDa(tipo, k))(b); edicao = { tipo, k, kind, box, fixo, etiqueta, eraVazio: !blocos.length, sec: fi.sec, imagem: imgCab };
    posicionar();
    const deps = { EditorState, Plugin, PluginKey, EditorView, Decoration, DecorationSet, history, undo, redo, keymap, baseKeymap, splitBlockAs, chainCommands, createParagraphNear, liftEmptyBlock, esquema, paraPm, dePm, desenharParagrafo, desenharTabela, desenharCaixa, decosDaTabela, selecaoTabela, elementoDoDesenho, ehImagemEditavel, colar: colarImagem(ctx), vistaImagem: (n, gp, des, v) => vistaDaImagem(doc, n, gp, des, { view: v, podeEditar, largura: () => fi.g.largura }) };
    const vista = abrirEdicao(deps, { doc, raiz: box, blocos, E, largura: fi.g.largura, imagem: imgCab, numero, css: cssDoParagrafo, teclas: cmds.teclas, editavel: () => podeEditar(), aoSair: () => fecharCabecalho(), aoMudar: () => informar() });
    /* v0.6.128 (crítico): no celular a folha fica pequena e a etiqueta cobria o texto: ela vira uma barra fixa no pé da tela */
    const celular = !!doc.querySelector('.app.cel');
    if (celular) {
      etiqueta.classList.add('flutua'); doc.body.appendChild(etiqueta);
      /* v0.6.129 (crítico): editando o rodapé, a barra vai para o alto da área da folha (no pé ela tapava o rodapé em edição) */
      if (tipo === 'footer') { const a = alvo.closest('.dc-area'), topoArea = a ? a.getBoundingClientRect().top : 0; etiqueta.style.top = Math.max(8, topoArea + 10) + 'px'; etiqueta.style.bottom = 'auto'; }
      box.scrollIntoView({ block: 'center' });
    } else box.appendChild(etiqueta);
    edicao.vista = vista;
    ctx.view = vista.view; /* a faixa (letra, negrito, tabela) passa a valer no cabeçalho */
    vista.view.focus();
    informar();
    return true;
  }
  const vazioDe = (bs) => bs.every((b) => b.tipo === 'p' && !(b.itens || []).some((i) => i.tipo !== 'texto' || (i.texto || '').trim()));
  /** fecha a edição; gravar=false (desfazer do app) só fecha */
  function fecharCabecalho(gravarAgora = true) {
    if (!edicao) return false;
    const { tipo, kind, vista, box, fixo, etiqueta, eraVazio, sec } = edicao;
    const blocos = vista.blocos();
    edicao = null; ctx.view = view;
    vista.destruir(); box.remove(); if (etiqueta) etiqueta.remove(); alvo.parentElement.classList.remove('dc-editando-cr');
    if (fixo) fixo.style.visibility = '';
    if (gravarAgora && vista.mudou() && !(eraVazio && vazioDe(blocos))) porCabRod(tipo, blocos.map((b) => (b.tipo === 'p' ? paragrafoXml(b) : b.bruto)).join(''), undefined, kind, { sec });
    { const l = limparDePassagem(partes); if (l !== partes) porPartesDoc(l); } view.focus(); informar(); /* v0.6.293 */
    return true;
  }
  /** grava o que vai dentro do cabeçalho (ou rodapé): cria a parte e a referência se faltar; um passo no Desfazer do app */
  function porCabRod(tipo, dentro, rotulo = NOME_CR[tipo], kind = 'default', { gravarJa = true, marca = false, prep = null, sec = null } = {}) {
    const { CR } = M; /* chamado só com a edição carregada */
    const s = sec != null ? todasAsSecoes(view.state.doc)[sec] || secAlvo() : secAlvo(); /* v0.6.139: a seção da folha */
    if (!s) { if (aoAviso) aoAviso('Este documento não tem seção: não dá para pôr cabeçalho.'); return false; }
    const sect = s.sect, todas = todasAsSecoes(view.state.doc);
    /* v0.6.139: com Vincular ao Anterior, a parte é a da seção de cima (mexer nela muda as duas, como no Word) */
    let nome = parteEfetiva(todas.map((x) => x.sect), Math.max(0, todas.findIndex((x) => x.pos === s.pos)), parte('word/_rels/document.xml.rels'), tipo, kind).nome, novas = partes, novoSect = sect;
    if (!nome) { const c = CR.criarParte(partes, tipo); novas = c.partes; nome = c.nome; novoSect = CR.comReferencia(sect, tipo, c.rId, kind); }
    const velho = parteTexto({ partes: novas }, nome);
    { const r = figurasNaParte(novas, nome, dentro); novas = r.partes; dentro = r.dentro; } if (prep) { const r = prep(novas, nome); novas = r.partes; dentro = r.dentro; } /* v0.6.130: a imagem da marca d'água nos rels do cabeçalho */
    /* v0.6.130: quem troca o que vai no cabeçalho (edição, modelos, números) não leva a marca d'água junto: ela volta aqui */
    if (!marca && tipo === 'header') { const m = CR.trechosDaMarca(velho)[0]; if (m && !CR.trechosDaMarca(dentro).length) dentro = CR.comMarca(dentro, m); }
    novas = CR.comParte(novas, nome, CR.xmlDaParte(tipo, dentro, CR.abreDe(velho)));
    partes = novas; partesMudaram = true; cacheMedidas.clear(); sectAtual = null;
    const tr = view.state.tr.setMeta(chave, true);
    if (novoSect !== sect) porSect(s, novoSect, tr);
    view.dispatch(tr);
    if (gravarJa) { clearTimeout(espera); gravar(rotulo); }
    return true;
  }
  function gravarCabAberto() { const e = edicao; if (!e || !e.vista || !e.vista.mudou()) return; const bs = e.vista.blocos(), xml = bs.map((b) => (b.tipo === 'p' ? paragrafoXml(b) : b.bruto)).join(''); if ((e.eraVazio && vazioDe(bs)) || xml === e.gravado) return; e.gravado = xml; porCabRod(e.tipo, xml, undefined, e.kind, { sec: e.sec }); const f = alvo.parentElement.querySelector(`.dc-folha[data-folha="${e.k + 1}"] .${e.tipo === 'header' ? 'dc-cab' : 'dc-rod'}`); if (f) { f.style.visibility = 'hidden'; e.fixo = f; } } const KINDS = ['default', 'first', 'even'];
  const idxSec = (s) => Math.max(0, todasAsSecoes(view.state.doc).findIndex((x) => x.pos === s.pos));
  const linkado = (tipo, kind, sec) => vinculada(todasAsSecoes(view.state.doc).map((x) => x.sect), sec, parte('word/_rels/document.xml.rels'), tipo, kind);
  const dentroAtual = (tipo, kind = 'default') => { const s = secAlvo(), nome = s && parteEfetiva(todasAsSecoes(view.state.doc).map((x) => x.sect), idxSec(s), parte('word/_rels/document.xml.rels'), tipo, kind).nome; return nome ? M.CR.dentroDe(parte(nome)) : ''; };
  ctx.cabRod = {
    editar: (tipo) => editarCabecalho(tipo),
    fechar: () => fecharCabecalho(),
    ir: (tipo) => { const k = edicao ? edicao.k : paginaAtual - 1; return editarCabecalho(tipo, k); },
    editando: () => (edicao ? edicao.tipo : null),
    /** Cabeçalho › Em branco / Em branco (três partes): troca o que havia (como o Word) e abre a edição */
    modelo: comCarga((tipo, k) => { const { CR } = M; const pg = edicao ? edicao.k : paginaAtual - 1; if (edicao) fecharCabecalho(); return porCabRod(tipo, CR.modelo(k, Math.round(folhaInfo(pg).g.largura * 20)), undefined, kindDa(pg), { sec: folhaInfo(pg).sec }) && editarCabecalho(tipo, pg); }), /* v0.6.128: na primeira página diferente, vale o da folha */
    /** Número de Página: 'alto-centro', 'pe-direita', 'pe-xy' (Página X de Y no centro do pé) */
    numero: comCarga((v) => {
      const { CR } = M;
      const [onde, jc] = String(v || 'pe-centro').split('-'), tipo = onde === 'alto' ? 'header' : 'footer', pg = edicao ? edicao.k : paginaAtual - 1;
      if (edicao) fecharCabecalho();
      return porCabRod(tipo, jc === 'xy' ? CR.paragrafoNumero('centro', true) : CR.paragrafoNumero(jc || 'centro'), 'Número de Página', kindDa(pg), { sec: folhaInfo(pg).sec }) && editarCabecalho(tipo, pg);
    }),
    tirarNumeros: comCarga(() => {
      const { CR } = M;
      if (edicao) fecharCabecalho();
      let tirou = false;
      for (const tipo of ['header', 'footer']) for (const kind of ['default', 'first', 'even']) { const d = dentroAtual(tipo, kind); if (CR.temNumero(d)) { porCabRod(tipo, CR.semNumeros(d), 'Remover Números de Página', kind); tirou = true; } }
      if (!tirou && aoAviso) aoAviso('Não há número de página no cabeçalho nem no rodapé.');
      return tirou;
    }),
    remover: comCarga((tipo) => {
      const { CR } = M;
      if (edicao) fecharCabecalho(false);
      /* v0.6.130: a marca d'água não vai junto: o cabeçalho que tem marca fica vazio, só com ela (como no Word) */
      const comMarca = tipo === 'header' ? KINDS.filter((kd) => CR.trechosDaMarca(dentroAtual('header', kd)).length) : [];
      for (const kd of comMarca) porCabRod('header', CR.comMarca('<w:p/>', CR.trechosDaMarca(dentroAtual('header', kd))[0]), 'Remover Cabeçalho', kd, { gravarJa: false, marca: true });
      const s = secAlvo(), novo = s ? KINDS.filter((kd) => !comMarca.includes(kd)).reduce((b, kd) => CR.semReferencia(b, tipo, kd), s.sect) : ''; /* v0.6.128: o da primeira página também; v0.6.129: e o das pares */
      if (!s || (novo === s.sect && !comMarca.length)) { if (aoAviso) aoAviso(tipo === 'header' ? 'Este documento não tem cabeçalho.' : 'Este documento não tem rodapé.'); return false; }
      sectAtual = null;
      if (novo !== s.sect) view.dispatch(porSect(s, novo));
      if (comMarca.length) { clearTimeout(espera); gravar('Remover Cabeçalho'); }
      view.focus();
      return true;
    }),
    /** v0.6.128 (0.7.2b): liga ou desliga a Primeira Página Diferente; com a edição aberta, ela continua na mesma folha (com o cabeçalho que vale lá) */
    temPrimeira: () => !!folhaInfo(kAtual()).g.primeira,
    primeira: comCarga(() => {
      const s = secAlvo();
      if (!s) return false;
      const ab = edicao ? { tipo: edicao.tipo, k: edicao.k } : null;
      if (edicao) fecharCabecalho();
      const s2 = todasAsSecoes(view.state.doc)[idxSec(s)] || secAlvo();
      sectAtual = null;
      view.dispatch(porSect(s2, M.CR.comPrimeira(s2.sect, !folhaInfo(kAtual()).g.primeira)));
      if (ab) editarCabecalho(ab.tipo, ab.k); else view.focus();
      return true;
    }),
    /** v0.6.129 (0.7.2c): liga ou desliga Páginas Pares e Ímpares Diferentes (no settings.xml; um passo no Desfazer do app) */
    temPares: () => pares,
    pares: comCarga(() => {
      const ab = edicao ? { tipo: edicao.tipo, k: edicao.k } : null;
      if (edicao) fecharCabecalho();
      const novo = M.CR.comParesImpares(parte('word/settings.xml'), !pares);
      if (novo === parte('word/settings.xml')) return false;
      partes = M.CR.comParte(partes, 'word/settings.xml', novo); partesMudaram = true; cacheMedidas.clear(); sectAtual = null;
      view.dispatch(view.state.tr.setMeta(chave, true));
      /* grava um pouco depois: duas gravações no mesmo instante (a do cabeçalho que fechou e esta) faziam o app devolver as partes de antes e fechar a edição */
      clearTimeout(espera); espera = setTimeout(() => gravar('Páginas Pares e Ímpares'), 400);
      if (ab) editarCabecalho(ab.tipo, ab.k); else view.focus();
      return true;
    }),
    /** v0.6.130 (0.7.2d): Marca d'água. dados: { tipo: 'texto', texto, fonte, cor, semi, diagonal, tamanho } ou
        { tipo: 'imagem', b64, ext, largura, altura (px), escala, desbotar }; vai em todos os cabeçalhos da seção (primeira página e pares também) */
    temMarca: () => !!(marcas.default || marcas.first || marcas.even),
    dadosMarca: () => {
      const kd = KINDS.find((x) => marcas[x]), m = kd && marcas[kd];
      if (!m) return null;
      const res = kd === 'first' ? imagemCabP : kd === 'even' ? imagemCabPar : imagemCab;
      return m.tipo === 'imagem' ? { ...m, url: res ? res(`r:embed="${m.rId}"`) : null } : { ...m };
    },
    marca: comCarga((v) => {
      const { CR } = M;
      let d = v;
      if (typeof v === 'string') { try { d = JSON.parse(v); } catch { return false; } }
      if (!d || d.tipo === 'nenhuma') return ctx.cabRod.removerMarca();
      if (!podeEditar() || !secAlvo()) return false;
      if (d.tipo === 'texto' ? !String(d.texto || '').trim() : !(d.b64 && d.largura > 0 && d.altura > 0)) return false;
      if (edicao) fecharCabecalho();
      const kinds = KINDS.filter((kd) => kd === 'default' || (kd === 'first' && primeira) || (kd === 'even' && pares));
      CR.marcaNosCabecalhos(d, kinds, pag, partes, (p) => { partes = p; partesMudaram = true; }, (prep, kind) => porCabRod('header', '', "Marca D'água", kind, { gravarJa: false, marca: true, prep }));
      clearTimeout(espera); gravar("Marca D'água");
      view.focus();
      return true;
    }),
    removerMarca: comCarga(() => {
      const { CR } = M;
      if (edicao) fecharCabecalho();
      let tirou = false;
      for (const kind of KINDS) { const d = dentroAtual('header', kind); if (CR.trechosDaMarca(d).length) { porCabRod('header', CR.semMarca(d), "Remover Marca D'água", kind, { gravarJa: false, marca: true }); tirou = true; } }
      if (!tirou) { if (aoAviso) aoAviso("Este documento não tem marca d'água."); return false; }
      clearTimeout(espera); gravar("Remover Marca D'água");
      view.focus();
      return true;
    }),
    /** v0.6.128: Formatar Números de Página: { fmt, inicio } */
    dadosNumeracao: () => ({ ...folhaInfo(kAtual()).g.numeracao }),
    numeracao: comCarga((v) => {
      let o; try { o = JSON.parse(v); } catch { return false; }
      const s = secAlvo();
      if (!s) return false;
      const novo = M.CR.comNumeracao(s.sect, { fmt: o.fmt, inicio: o.inicio == null ? null : Number(o.inicio) });
      if (novo === s.sect) return true;
      const ab = edicao ? { tipo: edicao.tipo, k: edicao.k } : null;
      if (edicao) fecharCabecalho();
      const s2 = todasAsSecoes(view.state.doc)[idxSec(s)] || secAlvo();
      view.dispatch(porSect(s2, M.CR.comNumeracao(s2.sect, { fmt: o.fmt, inicio: o.inicio == null ? null : Number(o.inicio) })));
      if (ab) editarCabecalho(ab.tipo, ab.k); else view.focus();
      return true;
    }),
    /** distância do cabeçalho (ou rodapé) até a borda da folha, em cm */
    distancia(tipo, cm) {
      const s = secAlvo(), tw = Math.round(Number(String(cm).replace(',', '.')) * 567);
      if (!s || !(tw >= 0) || tw > 31680) return false;
      const novo = sectCom(s.sect, { valores: tipo === 'header' ? { cab: tw } : { rod: tw } });
      if (novo === s.sect) return true;
      view.dispatch(porSect(s, novo));
      posicionar();
      if (edicao) edicao.vista.view.focus();
      return true;
    },
    /* v0.6.139 (0.7.2f): Vincular ao Anterior, Seção Anterior e Próxima Seção, como no Word */
    vinculado: () => !!(edicao && FP && linkado(edicao.tipo, edicao.kind, edicao.sec)),
    vincular: comCarga(() => {
      if (!edicao || !FP || !edicao.sec) { if (aoAviso) aoAviso('Vincular ao Anterior vale da 2ª seção em diante. Ponha antes uma quebra de seção (Layout › Quebras).'); return false; }
      const { tipo, kind, k, sec } = edicao, { CR } = M, rels = parte('word/_rels/document.xml.rels');
      const lig = linkado(tipo, kind, sec), ef = parteEfetiva(todasAsSecoes(view.state.doc).map((x) => x.sect), sec, rels, tipo, kind);
      fecharCabecalho();
      const s2 = todasAsSecoes(view.state.doc)[sec];
      let novo;
      if (lig) { /* desliga: a seção ganha uma cópia própria do que valia (como o Word) */
        const c = CR.criarParte(partes, tipo), velho = ef.nome ? parte(ef.nome) : '';
        partes = CR.comParte(c.partes, c.nome, CR.xmlDaParte(tipo, (velho && CR.dentroDe(velho)) || '<w:p/>', CR.abreDe(velho)));
        novo = CR.comReferencia(s2.sect, tipo, c.rId, kind);
      } else novo = CR.semReferencia(s2.sect, tipo, kind); /* liga: volta a valer o da seção de cima */
      partesMudaram = true; cacheMedidas.clear(); sectAtual = null;
      view.dispatch(porSect(s2, novo).setMeta(chave, true));
      clearTimeout(espera); gravar('Vincular ao Anterior');
      editarCabecalho(tipo, k);
      return true;
    }),
    irSecao: (dir) => {
      if (!edicao) return false;
      const pg = FP ? FP.primeiraDe.get(edicao.sec + dir) : null;
      if (pg == null) { if (aoAviso) aoAviso(dir < 0 ? 'Esta já é a primeira seção.' : 'Esta já é a última seção.'); return false; }
      return editarCabecalho(edicao.tipo, pg);
    },
    distanciaAtual: (tipo) => Math.round(((tipo === 'header' ? folhaInfo(kAtual()).g.pag.cab : folhaInfo(kAtual()).g.pag.rod) / 72) * 2.54 * 100) / 100,
  };
  contar(view.state.doc);
  informar();

  return {
    view,
    geometria,
    folhas: () => ultimoResultado.n,
    linhasDaFolha: (k) => (ultimoResultado.linhas || [])[k] || [], numerosDaFolha: (k) => numerosDaFolha(ultimoResultado, k, pag && pag.numLinha), /* v0.6.138: as linhas entre as colunas da folha k; v0.6.157: os Números de Linha */
    /** o corpo mudou por fora (desfazer do app, outra aba): troca o documento sem perder o lugar */
    trocar(corpo, novasPartes) {
      /* v0.6.129: o app guarda uma cópia das partes (outro objeto, mesmo conteúdo): se nada mudou de verdade, não refaz o editor
         (refazer fechava o cabeçalho em edição logo depois de gravar) */
      const mesmas = (a, b) => a === b || (!!a && !!b && a.length === b.length && a.every((x, i) => x.nome === b[i].nome && x.texto === b[i].texto && x.b64 === b[i].b64));
      if ((!novasPartes || mesmas(novasPartes, partes)) && JSON.stringify(corpo.blocos) === JSON.stringify(dePm(view.state.doc, corpoBase).blocos)) { corpoBase = corpo; if (novasPartes) partes = novasPartes; return; }
      corpoBase = corpo;
      if (edicao) fecharCabecalho(false); /* v0.6.126: o desfazer do app fecha a edição do cabeçalho sem gravar */
      if (novasPartes && novasPartes !== partes) { partes = novasPartes; partesMudaram = false; refazerEstilos(); cacheMedidas.clear(); geometria.E = E; sectAtual = null; } /* v0.6.126: o cabeçalho pode ter mudado: refaz a folha */
      { const doc = paraPm(corpo, esquema, E); view.updateState(EditorState.create({ doc, selection: mesmoLugar(view.state, doc) /* v0.6.288 */, plugins: view.state.plugins })); } contar(view.state.doc); informar(); ctx.fora = true; /* v0.6.230 (Grok 164.5): o que veio de fora (envelope, desfazer do app) sai com Ctrl+Z */
    },
    /** grava já o que está pendente (sair da página, salvar agora) */
    descarregar() { gravarCabAberto(); if (espera) { clearTimeout(espera); gravar(); } }, ultimaEdicao: () => ultimaEdicao(view), /* v0.6.230 (Grok 149.9): o cabeçalho aberto também vai */
    corpo: () => dePm(view.state.doc, corpoBase), levarHistorico: () => HJ.levarHistorico(view.state), trazerHistorico: (h) => { const s = HJ.trazerHistorico(view.state, h); if (s) { view.updateState(s); ctx.fora = false; } return !!s; }, /* v0.6.291 */
    partes: () => partes,
    estatisticas,
    /** v0.6.110: troca partes sem mexer no texto (Propriedades) e grava já, com o nome do passo no desfazer */
    gravarPartes(f, rotulo) { const novas = f(partes); if (novas === partes) return false; clearTimeout(espera); partes = novas; partesMudaram = true; gravar(rotulo); ctx.fora = true; return true; },
    /** v0.6.105: botão da faixa (true se o Documento tratou) e o que a faixa mostra */
    comando: (id) => (RC.comandos[id] ? RC.comandos[id](view) : cmds.comando(id)), titulosEscondidos: () => (RC.ocultos(view.state) || { size: 0 }).size, /* v0.6.236 */
    objetos: ctx.objetos, revisao: ctx.revisao, alteracoes: ctx.alteracoes, podeComentar: () => ctx.podeComentar(), /* v0.6.135: o Painel de Seleção; v0.6.144: os comentários (o painel dos balões) */
    E: () => E, porPartes: (p) => porPartesDoc(p), fecharPasso: closeHistory, podeDesfazer: () => undoDepth(view.state) > 0, /* v0.6.250: ligacoesPlanilha.js */ graficos: ctx.graficoDoc, antes: () => corpoBase.antes, parte: (n) => parte(n), /* v0.6.136; v0.6.156: a Cor da Página e o painel de Estilos */
    simularCompactar: (v) => ctx.imagemDoc.compactar(v, true), /* v0.6.133: a janela Compactar Imagens mostra quanto diminui */
    busca: cmds.busca,
    porLink: (t, u) => cmds.porLink(t, u),
    porParagrafo: (m) => cmds.porParagrafo(m),
    porPagina: (v) => cmds.porPagina(v),
    definirValor: (o) => cmds.definirValor(o),
    porListaPropria: (tipo, niveis) => cmds.porListaPropria(tipo, niveis), /* v0.6.112 */
    porTabela: (c, l) => cmds.porTabela(c, l), /* v0.6.113 */
    porDividir: (c, l) => cmds.porDividir(c, l), /* v0.6.115 */
    porMargens: (m) => cmds.porMargens(m), /* v0.6.119 */
    porColunas: (o) => cmds.porColunas(o), /* v0.6.138: a janela Mais Colunas */
    ligado: (id) => cmds.ligado(id),
    destruir() { clearTimeout(espera); adiador.limpar(); const q = ABERTOS.indexOf(minhasPartes); if (q >= 0) { ABERTOS.splice(q, 1); usarPartes(ABERTOS[ABERTOS.length - 1] || SEM); if (!ABERTOS.length) definirNotas(null); } if (edicao) fecharCabecalho(false); aposentar(view); /* v0.6.277: sair com o Localizar aberto deixava o app em branco */ },
    editarCabecalho: (tipo, k) => editarCabecalho(tipo, k), /* v0.6.126 */
    /** v0.6.128: o cabeçalho (ou rodapé) desenhado da folha k, com o da primeira página e o número no formato da seção */
    desenharCabRod: (tipo, k) => desenharBlocosFolha(doc, blocosDa(tipo, k), E, folhaInfo(k).g.largura, numeroDa(k), imagemDa(tipo, k)),
    folhaInfo: (k) => folhaInfo(k), /* v0.6.139: a folha k (seção, tamanho, lugar no papel) */
    fecharCabecalho: () => fecharCabecalho(),
    /** v0.6.130 (0.7.2d): a marca d'água da folha k (a do cabeçalho que vale lá), ou null */
    desenharMarca: (k) => desenharMarca(doc, marcaDa(k), folhaInfo(k).g.pag, imagemDa('header', k)),
    editandoCabecalho: () => (edicao ? edicao.tipo : null),
    desenharBlocosFolha: (blocos, numero) => /* numero.total(): o total de folhas (NUMPAGES) */ desenharBlocosFolha(doc, blocos, E, largura, numero, blocos === cab ? imagemCab : blocos === rod ? imagemRod : imagem),
    /** v0.6.106: as folhas para imprimir, com as mesmas quebras da tela (cada pedaço é o bloco medido, recortado nas linhas dele) */
    folhasParaImprimir() {
      const LADOS_TAB = ';box-sizing:content-box;padding:0 300pt;margin-left:-300pt'; /* v0.6.322: a tabela pode passar da margem (recuo para fora, mais larga que o texto) sem ser cortada dos lados */
      const porBloco = new Map(ultimoResultado.medidas.map((m) => [m.i, m]));
      const caixa = (css) => { const d = doc.createElement('div'); d.style.cssText = css; return d; };
      const raiz = doc.createElement('div');
      raiz.className = 'dc-imprimir';
      ultimoResultado.folhas.forEach((fl, k) => {
        const fi = folhaInfo(k), { pag, largura, topo, alturaCorpo } = fi.g; /* v0.6.139: cada folha com o tamanho e as margens da sua seção */
        const pg = caixa(`position:relative;width:${pag.largura}pt;height:${pag.altura}pt;overflow:hidden;background:#fff;color:#000;isolation:isolate`); /* v0.6.324 (D-281): isolate: o que fica Atrás do Texto saía por trás do branco da folha, e sumia no papel */
        pg.setAttribute('data-papel', fi.g.papel || '');
        pg.className = 'dc-pg';
        const numero = numeroDa(k); /* v0.6.126: "Página X de Y"; v0.6.128: o formato da seção */
        const c = desenharBlocosFolha(doc, blocosDa('header', k), E, largura, numero, imagemDa('header', k)); c.style.cssText = `position:absolute;left:${pag.esq}pt;top:${pag.cab}pt;width:${largura}pt`;
        const r = desenharBlocosFolha(doc, blocosDa('footer', k), E, largura, numero, imagemDa('footer', k)); r.style.cssText = `position:absolute;left:${pag.esq}pt;bottom:${pag.rod}pt;width:${largura}pt`;
        const corpo = caixa(`position:absolute;left:${pag.esq}pt;top:${topo}pt;width:${largura}pt;height:${alturaCorpo + 2}pt`);
        for (const ped of fl) {
          const m = porBloco.get(ped.bloco);
          if (!m) continue;
          const alto = m.linhas.slice(ped.de, ped.ate).reduce((t, l) => t + l.altura, 0);
          if (m.solta && !m.capitular) { const el = m.el.cloneNode(true), t = m.solta; el.style.cssFloat = 'none'; el.style.margin = '0'; el.style.removeProperty('shape-outside'); const q = caixa(`position:absolute;left:${(ped.xp != null ? ped.xp : ped.x || 0) + t.x}pt;top:${ped.y + t.y}pt;width:${t.larg}pt`); q.setAttribute('data-bloco', ped.bloco); q.appendChild(el); corpo.appendChild(q); continue; } /* v0.6.322 */
          const inteiro = m.capitular || (ped.de === 0 && ped.ate >= m.linhas.length && m.el.querySelector('.dc-ancora > *')); /* v0.6.121 (S1): a caixa flutuante passa da linha do parágrafo: não recorta */
          const xi = ped.xp != null ? ped.xp : ped.x || 0; /* v0.6.139: na folha, da margem da seção */
          const pedaco = caixa(`position:absolute;left:${xi}pt;top:${ped.y}pt;width:${ped.w || largura}pt;height:${alto + 0.5}pt;overflow:${inteiro ? 'visible' : 'hidden'}${m.tipo === 'tabela' ? LADOS_TAB : ''}`); /* v0.6.138: na coluna */
          const el = m.el.cloneNode(true); if (m.tipo === 'tabela') recortarTabela(el, m, ped); /* v0.6.320: só o pedaço da linha que fica nesta folha */
          if (!inteiro && m.el.querySelector('.dc-ancora > *')) pedaco.setAttribute('data-cortado', ped.de === 0 ? 'ini' : ped.ate >= m.linhas.length ? 'fim' : 'meio'); el.style.position = 'relative'; el.style.top = -(m.linhas[ped.de] ? m.linhas[ped.de].topo : 0) + 'pt'; if (m.tipo === 'tabela') { el.style.marginTop = '0'; el.style.marginBottom = '0'; } else { el.style.marginTop = '0'; el.style.marginBottom = '0'; } /* v0.6.324 (D-262): a moldura de texto centralizada ou à direita também */ /* v0.6.322 (D-253): a tabela centralizada, à direita ou com recuo saía encostada na margem no papel */
          if (m.tipo === 'tabela') for (const t of tracosNoPapel(m, ped)) corpo.appendChild(caixa(`position:absolute;left:${xi + (m.x || 0) + t.x}pt;top:${ped.y + t.y}pt;width:${t.w}pt;height:0;border-top:${t.b};margin-top:-0.4pt`));
          for (const d of el.querySelectorAll('.dc-flut[data-vf="folha"]')) if (m.tipo === 'p' && d.style.position === 'absolute' && !d.closest('table')) d.style.top = Number(d.dataset.yf) - topo - ped.y + (m.linhas[ped.de] ? m.linhas[ped.de].topo : 0) + 'pt'; /* v0.6.324 (D-261): a figura presa à folha, atrás ou na frente do texto, no lugar dela */
          pedaco.setAttribute('data-bloco', ped.bloco); if (temSombra(m.el)) { const c = caixa(`position:relative;top:${el.style.top};width:100%;display:flow-root`); el.style.top = '0'; pedaco.appendChild(comSombra(doc, m.el, el, c)); } else pedaco.appendChild(el); /* v0.6.290: qual bloco é (propor mudança pela folha) */
          corpo.appendChild(pedaco);
          if (ped.cab) { /* v0.6.118: as linhas de cabeçalho de novo, em cima do pedaço */
            const c2 = caixa(`position:absolute;left:${xi}pt;top:${ped.y - ped.altCab}pt;width:${ped.w || largura}pt;height:${ped.altCab + 0.5}pt;overflow:hidden${LADOS_TAB}`);
            const t2 = m.el.cloneNode(true); t2.style.position = 'relative'; t2.style.top = '0'; t2.style.marginTop = '0'; t2.style.marginBottom = '0';
            c2.appendChild(t2); corpo.appendChild(c2);
          }
        }
        for (const ln of ultimoResultado.linhas[k] || []) corpo.appendChild(caixa(`position:absolute;left:${ln.x}pt;top:${ln.y0}pt;height:${ln.y1 - ln.y0}pt;border-left:0.5pt solid #000`)); /* v0.6.138: linha entre colunas */
        const marca = desenharMarca(doc, marcaDa(k), pag, imagemDa('header', k)); /* v0.6.130: atrás de tudo */
        if (marca) pg.appendChild(marca); { const mold = molduraDaFolha(doc, pag); if (mold) pg.appendChild(mold); if (pag.numLinha) pg.appendChild(desenharNumeros(doc, numerosDaFolha(ultimoResultado, k, pag.numLinha), pag, topo, pag.numLinha)); } /* v0.6.156: a borda da página sai na impressão; v0.6.157: e os Números de Linha */
        pg.append(c, r, corpo); corpo.append(...NV.paraImprimir(k, largura)); /* v0.6.236: as notas também no papel e no PDF */
        raiz.appendChild(pg);
      });
      const papeis = FP ? [...new Map(FP.lista.map((f) => [f.g.papel, f.g.pag])).entries()] : null; /* v0.6.139: um @page por tamanho de folha */
      nomesProprios(raiz); return { raiz, largura: pag.largura, altura: pag.altura, folhas: ultimoResultado.n, papeis };
    },
  };
}

export { PX };
