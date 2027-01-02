/* EFCdocs — editor da Planilha (v0.4.0).
   Grade do tamanho do Excel desenhada num canvas (só o que aparece), motor de cálculo próprio,
   digitação e atalhos iguais ao Excel, formatos guardados no código do Excel, barra de fórmula com ajuda
   (dica, autocompletar, erro antes do Enter, nome da coluna, prévia), nomes fáceis, "Ir para" e "Quem usa".
   Toda mudança vira um diff: entra no desfazer (até 200 passos, com nome) e grava só o que mudou. */
import { ouvirCopia, mandarCopia } from '../nucleo/janelas.js'; import { tudo } from '../nucleo/tarefa.js'; import { lazy, Suspense, useSyncExternalStore, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ler, gravar } from '../nucleo/armazem.js'; import { antesDeSair } from '../nucleo/voltar.js'; /* v0.6.229 */
import { Icone, Janela, usarEsc, rolarSuave, rodaDeMouse, deltaEmPx, faltaAndar, panComEmbalo } from '../ui/comum.jsx';
import { coresDaPlanilha, trocarCorNaAba } from './cores.jsx';
import { lerOriginal } from '../nucleo/originais.js';
import { PortalPainel } from '../quadro/partes.jsx';
import { pegarMotor } from './motorPronto.js'; import { usarEstrutura } from './estruturaUi.js'; /* v0.6.249 */ import { passosClipDeFora, passosColarDeFora, avisosDaColagem } from './colarDeFora.js'; import { passosCopiaCompleta, escreverDepois } from './copiarParaFora.js'; /* v0.6.251 e v0.6.254 */
import { MAX_LIN, MAX_COL, chave, lerChave, letraCol, textoFaixa, textoFaixaCaixa, normalFaixa, lerEndereco, lerEnderecoCaixa, nomeAbaNaFormula } from './ref.js';
import { indiceDe, limitesDe } from './indice.js';
import { esperaDeConferir } from '../nucleo/ritmo.js';
import { eixo, ALT_PADRAO, LARG_PADRAO, largPadrao, altPadrao, estiloDe, celOuHerdada, mescladas, mesclaEm, valorGuardado, paraGuardarValor, validarNomeAba, validarNomeDefinido, nomeComConta } from './modelo.js';
import { geometria, divisaMaisPerto, pintarGrade, mesmasCores, ondeCaiu, naCaixa, textoCelula, fonteCanvas, FONTE_PADRAO, corLegivel, corDaGrade, estiloVisto, CURSOR_COL, CURSOR_LIN } from './grade.js';
import { formatar, codigoPt, mudarCasas, FORMATO_MOEDA, FORMATO_PCT, ehFormatoData, FORMATOS } from './formato.js';
import { TAMANHOS_LETRA } from './fontes.js';
import { lerEntrada, lerTSV, escreverTSV, lerTabelaHTML, escHTML } from './entrada.js'; import { lerColagem } from './colarHtml.js'; import { JanelaLocalizar } from './localizarUi.jsx'; import { irEspecial, nomesDaSelecao, palpiteDaSerie, preencherSerie, TIPOS_IR } from './irEspecial.js'; import { JanelaIrEspecial, JanelaNomesSelecao, JanelaSerie, JanelaUsarNome } from './irEspecialUi.jsx'; import { passosLocalizar, passosSubstituir, proximoDe, rxDe, trocarNaCelula } from './localizar.js';
import { paraMostrar, refTexto, tokenizar, ler as lerFormula, paraGuardar, escrever } from './formula.js';
import { explicarConta, numeroEmData, causaDaConta, causaCircular, conferirAosPoucos, grafoDaConta, trocarNumeroPorNome } from './explicar.js';
import { JanelaExplicar, JanelaFluxo, JanelaMontar, PainelProblemas, quadroDaConta } from './entender.jsx'; import { tratarExcel3, PainelInspecao, CompararPlanilhas } from './excel3.js'; import { abrirObjetoEspecial } from './excel4.js'; /* v0.6.339 */ import { modoAtual } from './modosExibicao.js'; /* v0.6.340 */ import { tratarExcel4, limparFiltroAvancado, PainelSelecao, PainelNavegacao, PainelAcessibilidade } from './excel4.js'; import { alternarCaixas, apagarCaixas, caixaEm } from './caixaCelula.js'; import { VIVO, anotarUso } from './menusVivos.js'; import { corDoFoco } from './focoCelula.js'; /* v0.6.333 */ import { VistaDividida, limites } from './vistaDividida.jsx'; import { nomesAtuais } from './temaPlanilha.js'; import * as OG from './organizar.js'; /* v0.6.337 */ /* v0.6.334 */ import { tratarArquivosFotos, abrirFoto, usarFotos } from './arquivosFotos.js'; import { tratarHipoteses } from './hipoteses.js'; import * as PR from './protecao.js'; import { pedirSenhaDoIntervalo, tratarProtecao } from './protecaoCmd.js'; /* v0.6.231 e v0.6.232 */
import { diagnosticar, corrigir, contextoNoCursor, sugestoes, pedacosColoridos, CORES_REF, funcoesQueFaltam } from './ajuda.js';
import { formatoDaFormula } from './formatoAuto.js';
import { ERRO_EXPLICA, ehErro, numeroCheio, serialHoje, serialAgora, lerNumeroPt, numeroGeral } from './valores.js';
import * as O from './operacoes.js'; import { mesclarAtraves, perdeAoMesclarAtraves } from './mesclarAtraves.js'; /* v0.6.176 */ import { selecaoDaVista, cantoDaVista, vistaDeAgora } from './vistaXl.js'; /* v0.6.177 */ import { acompanharTexto, alturaDaLinha, criarMedidor, familiaDa } from './alturaTexto.js'; /* v0.6.302 */
import * as D from './dados.js';
import { JanelaClassificar, JanelaDuplicados, JanelaTravar, JanelaExpandirOrdem } from './dadosUi.jsx';
import { objetosDaAba, novaAssinatura, novoGrafico, novaImagem, novoBotao, caberImagem, GR, IMG, BTN, mudancaObjetos, comObjeto, semObjeto, retDoObjeto, lugarLivre, ancoraNoPonto, ancoraDoSolto, recorteDoObjeto, pedacosDoObjeto, MAX_OBJETOS, idObjeto } from './objetos.js';
import { FM, temLink, textoDaForma } from './formas.js';
import { FormaView, JanelaForma, valoresLigados } from './formasUi.jsx';
import * as I from './inserir.js'; import { abasEntre } from './variasAbas.js'; /* v0.6.258 */
import { JanelaTabela, JanelaStatus, JanelaLink, JanelaBotao, JanelaImagem } from './inserirUi.jsx';
import { usarTabelaViva } from './tabelaUi.jsx';
import { ligarPinca, pincaRecente, ancoraDaPinca } from './pinca.js'; import { usarEnterExcel } from './enterExcelUi.js'; /* v0.6.88 */ import { corDoFiltro } from './linhasFiltradas.js'; /* v0.6.97 */
import { atalhoDe, fazerAtalho } from './atalhos.js';
import { tratarFaixaExtra, estadoFaixaExtra, pedirTamanho, ajustarTamanho, quaisDe } from './faixaExtra.js'; import { abrirTextoColunas } from './textoColunasUi.jsx'; /* v0.6.36 */ import * as K from './contorno.js'; import { executarContorno } from './contornoUi.jsx'; /* v0.6.37 */ import { abrirSubtotal } from './subtotalUi.jsx'; /* v0.6.38 */ import { SetasDeFiltro, gravarFiltroComAviso, alternarFiltroDaCelula } from './filtrosUi.jsx'; import { alvoDoFiltro } from './filtrosTabela.js'; /* v0.6.40 (T2) */ import { Segmentacoes, abrirInserirLinhaDoTempo, abrirInserirSegmentacao } from './segmentacaoUi.jsx'; /* v0.6.41 (S1); v0.6.42 (S2) */ import { abrirDinamica, VistaDinamica } from './dinamicaVista.jsx'; import { bloqueioDaDinamica, naDinamica, quantasDinamicas, AVISO_DIN } from './dinamicaGuarda.js'; /* v0.6.226 */ import { ehFxResumo, fxDoResumo } from './graficos.js'; import { chaveDaRef, dinsDaAba, refDaCelula } from './dinamicasVarias.js'; /* v0.6.233 */ import { posDaSeg } from './segmentacao.js'; /* v0.6.228 */
import { lerImagem } from './imagem.js'; import * as CO from './copiarObjetos.js'; /* v0.6.341 */ import { REPETE, teclaDaGrade, teclaDoObjeto } from './teclado.js'; import * as AP from './apontar.js'; import { BarraApontar } from './CampoCel.jsx'; /* v0.6.342 */
import { TEMA_CLARO, TEMA_ESCURO } from './desenhoGrafico.js';
import { areaClara } from '../nucleo/temaCwork.js';
import { JanelaGrafico, GraficoView, BarraGrafico } from './graficosUi.jsx';
import { ehPainel, painelVazio, novaPeca, arrumar, textoDoNumero, textoDaMeta, NOME_PECA, PAINEL, alturaDoPainel } from './painel.js';
import { PainelView, JanelaPeca, JanelaGraficoPainel } from './painelUi.jsx';
import { refsDoPlano, pacoteDoGrafico } from './graficoPlano.js'; import { mudancasEntre } from './subtotal.js'; import { estilosNoTrecho, rtDe, rtDepois, rtNoTrecho, rtSobra } from './ricoCelula.js'; import { CampoRico } from './campoRico.jsx';
import { lerFaixaDoLivro } from './xlsx/graficosXlsx.js';
import { TIPOS_CX } from './xlsx/cxFeito.js'; import { lerMatriz } from './cxLer.js'; /* v0.6.247 */
import { normalizarImp, impParaGuardar, sugestaoPainel } from './impressao.js';
import * as IL from './imprimirLivro.js';
import { pdfDasPaginas, imagensDasPaginas, baixarBytes } from './impressaoPdf.js';
import { usarFalaDaCelula } from './falaCelula.js';
import { JanelaImprimir } from './imprimirUi.jsx';
import { JanelaAssinatura, AssinaturaView } from '../ui/assinatura.jsx';
import { RelatorioExcel } from '../ui/excel.jsx';
import { baixarXlsx } from './xlsx/abrir.js';
import { gravarXlsx } from './xlsx/gravar.js'; import { dinamicasSoValores } from './xlsx/dinamicaXlsx.js';
import { nomeDoAparelho, guardarNomeDoAparelho } from '../nucleo/quem.js'; import { validacaoEm, listaDaCelula, opcoesLista, valorValido, mensagemDeErro, comentarioEm, textoDoComentario, listaComentarios, tirarDeFaixas, regraToca, textoFaixas } from './regras.js';
import { ImagemNaGrade } from './imagemUi.jsx'; /* v0.6.191 (F136) */
import { quebrasDaAba } from './quebrasVista.js'; /* v0.6.193 (R51) */
import { MiniBarra, ESTILOS_CELULA, comEstiloCelula, JanelaAvaliar, JanelaEstatisticas, trocarRefsPorValores } from './menusExcel.jsx'; import { passosDaFormula } from './avaliarFormula.js'; import { VistaLayoutPagina } from './layoutPaginaUi.jsx'; import { alturasParaGirar } from './alturaGirada.js'; import { passosDeslocarCelulas } from './deslocarCelulas.js'; import { colarEspecial } from './colarEspecial.js'; import { JanelaDeslocar, JanelaColarEspecial, JanelaZoomExcel } from './celulasUi.jsx'; import { estatisticasPasta, LINHAS_ATUAL, LINHAS_PASTA } from './estatisticasPasta.js'; /* v0.6.194 (R51) */
import { JanelaValidacao, JanelaCondicional, JanelaComentario, JanelaComentarios, ListaSuspensa, Balao } from './regrasUi.jsx';
import { ASN } from '../nucleo/assinatura.js';
import { CampoFormula, AjudaFormula } from './EditorFormula.jsx';
import { useDedo } from '../nucleo/dedo.js'; import * as AN from './analise.js'; import { JanelaEstatistica, JanelaAmostra } from './analiseUi.jsx'; /* v0.6.25: ideias I01, I02 e I04 */
import { AbasPlanilha, MenuFlutuante, JanelaCor, JanelaFormato, JanelaFonte, JanelaCongelar, JanelaFuncoes, JanelaNomes, JanelaOrigem, JanelaZeros, JanelaNumeroData, BarraSimbolos, ESTATS } from './partes.jsx';

const Z_MIN = 0.1, Z_MAX = 4; /* v0.6.199 (R51): de 10% a 400%, como no Excel */
const CORES_FOLHA_CLARA = {
  fundo: '#ffffff', fundoHex: '#ffffff', texto: '#1f1f1f', textoFraco: '#777777', grade: '#c9c9c9', borda: '#1f1f1f',
  cab: '#f3f3f3', cabTexto: '#424242', cabSel: '#dbe7f6', cabSelTexto: '#1d4f91', cabSelForte: '#bcd3ef', cabLinha: '#d4d4d4', filtroTexto: '#1a5bd6', /* v0.6.192 (R51): cabeçalho cinza do Excel */
  sel: '#1a73e8', selFundo: 'rgba(26,115,232,.12)', congelado: '#9aa3ad', spill: '#1a73e8',
};
const vazioOuTexto = (v) => v == null || v === '';
const FUNCOES_CEL = ['SOMA', 'SE', 'PROCV', 'CONT.SE', 'MÉDIA', 'HOJE'];

/* área de transferência interna (vale entre planilhas deste aparelho) */
let clipInterno = null; ouvirCopia((clip) => { clipInterno = clip; }); /* v0.6.288: a cópia vale nas janelas do mesmo arquivo */

/* v0.4.7: barra de fórmula esticável (como no Excel): mínimo = a altura de sempre; máximo = 220 px */
const FX_MIN = 34;
const FX_MAX = 220;
const FX_ABRIR = 96;
const limitaFx = (v, maxArea) => Math.round(Math.max(FX_MIN, Math.min(Number(v) || FX_MIN, FX_MAX, maxArea || FX_MAX)));

/* v0.6.192: mistura de duas cores #rrggbb (k = quanto da primeira) */
const rgbDe = (h) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(h).trim()); const n = m ? parseInt(m[1], 16) : 0x1a73e8; return [n >> 16, (n >> 8) & 255, n & 255]; };
const misturar = (a, b, k) => '#' + rgbDe(a).map((x, i) => Math.round(x * k + rgbDe(b)[i] * (1 - k)).toString(16).padStart(2, '0')).join('');
/** v0.6.192 (R51): a folha branca do Excel (cabeçalhos cinza) com a cor do Vértice na seleção; cor clara demais no branco é escurecida */
function coresExcelClaras(prim0) {
  const prim = corLegivel(prim0, '#ffffff', '#1f1f1f');
  return {
    fundo: '#ffffff', fundoHex: '#ffffff', texto: '#1f1f1f', textoFraco: '#767676', grade: corDaGrade('#d4d4d4', '#ffffff'), borda: '#1f1f1f',
    cab: '#f3f3f3', cabTexto: '#424242', cabSel: misturar(prim, '#f3f3f3', 0.2), cabSelTexto: prim, cabSelForte: misturar(prim, '#f3f3f3', 0.38), cabLinha: '#d4d4d4', filtroTexto: corDoFiltro('#ffffff'),
    sel: prim, selFundo: 'rgba(' + rgbDe(prim).join(',') + ',.12)', congelado: '#9aa3ad', spill: prim,
  };
}
function lerCores(el) {
  const st = getComputedStyle(el);
  const v = (n, p) => st.getPropertyValue(n).trim() || p;
  const prim = v('--primary', '#1a73e8');
  /* v0.6.192 (R51, etapa 0.8.8): no tema claro, a grade é branca e os cabeçalhos são cinza, como no Excel 365; a seleção fica com a cor do Vértice */
  const sup = v('--surface', '#ffffff');
  let clara = false; try { const m = /^#?([0-9a-f]{6})$/i.exec(sup); if (m) { const n = parseInt(m[1], 16); clara = ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 150; } } catch { /* segue */ }
  if (clara) return coresExcelClaras(prim);
  const fundo = sup;
  return {
    fundo, fundoHex: fundo.startsWith('#') ? fundo : '#ffffff', texto: v('--text', '#1f1f1f'), textoFraco: v('--text-muted', '#777'),
    grade: corDaGrade(v('--border', '#dadcdf'), fundo.startsWith('#') ? fundo : '#ffffff'), borda: v('--text', '#1f1f1f'),
    cab: v('--surface-2', '#f3f4f6'), cabTexto: v('--text-muted', '#555'), cabSel: v('--primary-soft', 'rgba(26,115,232,.16)'), cabSelTexto: v('--text', '#111'), cabLinha: v('--border-light', '#ccc'), filtroTexto: corDoFiltro(fundo), /* v0.6.97 */
    sel: prim, selFundo: v('--primary-soft', 'rgba(26,115,232,.12)'), congelado: v('--text-dim', '#999'), spill: prim,
  };
}

/* v0.6.12 (D-16): o índice das células com conteúdo é vivo (planilha/indice.js): não é mais refeito a cada tecla */
const indiceCheias = (aba) => indiceDe(aba.cel);
const SEM_REFS = [];

/** Ctrl+seta: o próximo limite dos dados (regra do Excel). */
function pularBorda(lista, atual, passo, max) {
  const tem = (i) => lista && binTem(lista, i);
  const prox = atual + passo;
  if (prox < 0 || prox > max) return atual;
  if (tem(atual) && tem(prox)) {
    let i = prox;
    while (i + passo >= 0 && i + passo <= max && tem(i + passo)) i += passo;
    return i;
  }
  /* próximo cheio na direção */
  if (!lista || !lista.length) return passo > 0 ? max : 0;
  if (passo > 0) { const n = lista.find((x) => x > atual); return n == null ? max : n; }
  for (let k = lista.length - 1; k >= 0; k--) if (lista[k] < atual) return lista[k];
  return 0;
}
function binTem(a, x) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (a[m] === x) return true; if (a[m] < x) lo = m + 1; else hi = m - 1; }
  return false;
}

/** Linha do cabeçalho (PL09): a primeira linha com títulos de texto seguida de dados; ou a marcada pela pessoa. */
export function linhaCabecalho(aba, motor, abaId) {
  if (aba.cab != null) return aba.cab;
  const idx = indiceCheias(aba);
  const linhas = [...idx.porLin.keys()].sort((a, b) => a - b).slice(0, 30);
  for (const l of linhas) {
    const cols = idx.porLin.get(l);
    if (cols.length < 2) continue;
    const textos = cols.filter((c) => typeof motor.valor(abaId, l, c) === 'string').length;
    if (textos >= Math.max(2, cols.length * 0.5) && idx.porLin.has(l + 1)) return l;
  }
  return -1;
}

const JanelaGraficoNovo = lazy(() => import('./graficoNovoUi.jsx')), EDITA_CX = new Set(TIPOS_CX.map(([t]) => t)); /* v0.6.247 */
/* v0.6.28: no toque, mover objeto pede segurar o dedo (trava de toque acidental) */
const COMO_MOVER = () => (typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches ? 'Segure o dedo e arraste para mover' : 'Arraste para mover');
export function Planilha({ arquivo, cx }) {
  const ficha = arquivo.ficha;
  const c = arquivo.conteudo;
  const somenteLeitura = !cx.pode('planilha.editar');
  const cel = !!cx.cel, dedo = useDedo(); /* v0.6.275: no computador, o último toque foi com o dedo */

  /* ---------- motor de cálculo (recalcula só o que mudou) ---------- */
  const motorRef = useRef(null);
  const motor = useMemo(() => {
    if (!motorRef.current) motorRef.current = pegarMotor(c); /* v0.6.261: já montado aos poucos, na planilha gigante */
    else motorRef.current.atualizar(c);
    return motorRef.current;
  }, [c]);

  /* ---------- estado da tela ---------- */
  const [abaIdEstado, setAbaIdEstado] = useState(() => { const s = ler('pl-aba:' + ficha.id, null); const xl = c.importado && !c.importado.daqui && c.importado.ativa; return c.abas[s] ? s : c.abas[xl] && !c.abas[xl].oculta ? xl : c.ordem.find((id) => !c.abas[id].oculta) || c.ordem[0]; }); /* v0.6.302: a aba em que o Excel estava */
  const abaId = c.abas[abaIdEstado] ? abaIdEstado : c.ordem[0];
  const aba = c.abas[abaId];
  /* v0.6.302 (L-118): onde cada aba ficou (canto e célula escolhida) neste aparelho; sem isso, onde estava no Excel */
  const lugarDa = (id) => { const g = (ler('pl-lugar:' + ficha.id, null) || {})[id]; return g || (c.abas[id] && c.abas[id].vistaXl) || null; };
  const [sel, setSelEstado] = useState(() => selecaoDaVista(lugarDa(abaIdEstado)) || { ativa: { l: 0, c: 0 }, faixas: [{ l1: 0, c1: 0, l2: 0, c2: 0 }] }); /* v0.6.177: a célula escolhida que veio do Excel */
  const selPorAba = useRef({});
  /* v0.6.285 (Grok 177.2): cada aba tem o seu zoom, como no Excel; sem um guardado, o da planilha (até a v0.6.284) ou o que veio do Excel */
  const zoomDa = (id) => { const vx = c.abas[id] && c.abas[id].vistaXl, g = ler('pl-zoom-abas:' + ficha.id, null), v = Number(g && g[id] != null ? g[id] : g ? (vx && vx.z ? vx.z / 100 : 1) : ler('pl-zoom:' + ficha.id, vx && vx.z ? vx.z / 100 : 1)); return v >= Z_MIN && v <= Z_MAX ? v : 1; };
  const [z, setZ] = useState(() => zoomDa(abaIdEstado)), rolPorAba = useRef({}); /* v0.6.177: sem zoom guardado aqui, o da aba no Excel */
  const [rol, setRol] = useState({ x: 0, y: 0 });
  const [tam, setTam] = useState({ W: 800, H: 500 });
  const [edit, setEditEstado] = useState(null);
  const editRef = useRef(null);
  const setEdit = (e) => { editRef.current = typeof e === 'function' ? e(editRef.current) : e; setEditEstado(editRef.current); };
  const [menu, setMenu] = useState(null);
  const [setas, setSetas] = useState([]); /* v0.6.196 (R51): setas de Rastrear Precedentes e Dependentes */
  const [vista, setVista] = useState('normal'); /* v0.6.193 (R51): Normal ou Visualização da Quebra de Página */
  const [janela, setJanela] = useState(null);
  const [circulos, setCirculos] = useState(null); /* v0.6.25 (I02): { abaId, cels } dos dados inválidos circulados; corrigiu, o círculo some */
  const [lista, setLista] = useState(null); // lista suspensa aberta: { l, c, itens, aviso, literal }
  const [menuFiltro, setMenuFiltro] = useState(null); // v0.6.3: menu da seta do filtro: { col, k } (v0.6.40: k = tabela; null = filtro da aba)
  const [balao, setBalao] = useState(null); // comentário sob o mouse: { l, c }
  const [arrasto, setArrasto] = useState(null);
  const [copia, setCopia] = useState(null);
  const [pincel, setPincel] = useState(null);
  /* v0.6.0: conta-gotas — a janela de cor some, o toque na célula devolve a cor dela (a que se vê, com a regra de cor) */
  const [pegaCor, setPegaCor] = useState(null); // { qual: 'fundo' | 'cor', resolve }
  const pegaCorRef = useRef(null);
  pegaCorRef.current = pegaCor;
  const pegarCor = (qual) => new Promise((resolve) => setPegaCor({ qual, resolve }));
  const cancelarPegaCor = () => { const p = pegaCorRef.current; setPegaCor(null); if (p) p.resolve(null); };
  usarEsc(cancelarPegaCor, !!pegaCor);
  useEffect(() => {
    if (!pegaCor) return undefined;
    document.body.classList.add('pegando-cor');
    return () => document.body.classList.remove('pegando-cor');
  }, [pegaCor]);
  const [prefs, setPrefs] = useState(() => ({ folhaClara: false, status: ['soma', 'media', 'cont'], fxAlt: FX_MIN, ...ler('planilha-prefs', {}) }));
  /* v0.4.7: altura da barra de fórmula (arrasto ao vivo) */
  const [fxArr, setFxArr] = useState(null);
  const fxDrag = useRef(null);
  const [cores, setCores] = useState(CORES_FOLHA_CLARA);
  const [selSug, setSelSug] = useState(0);
  const [semSug, setSemSug] = useState(false);
  const [painelL, setPainelL] = useState(''); /* v0.6.338: Navegação ou Acessibilidade */ const [divs, setDivs] = useState({}); /* v0.6.334: a divisão de cada aba */
  const [probAberto, setProbAberto] = useState(false); const [inspAberta, setInspAberta] = useState(false), [compAberta, setCompAberta] = useState(false); usarFotos(() => setRol((r) => ({ ...r }))); /* v0.6.231 e v0.6.232 */
  /* v0.4.5: assinatura sobre a grade */
  const [objSel, setObjSelEstado] = useState(null);
  const objSelRef = useRef(null);
  /* v0.6.337: multi = os outros objetos escolhidos com Ctrl ou Shift; clicar num que já está escolhido mantém todos (para arrastar juntos) */
  const [multi, setMulti] = useState([]), [painelSel, setPainelSel] = useState(false);
  const setObjSel = (id, mais = false) => { if (!mais) setMulti((m) => (!m.length || (id && (m.includes(id) || id === objSelRef.current)) ? (id && m.includes(id) ? [...m.filter((q) => q !== id), ...(objSelRef.current && objSelRef.current !== id ? [objSelRef.current] : [])] : m) : [])); objSelRef.current = id; setObjSelEstado(id); };
  const escolherObjs = (ids) => { const l = [...new Set(ids)]; setMulti(l.slice(0, -1)); objSelRef.current = l.length ? l[l.length - 1] : null; setObjSelEstado(objSelRef.current); };
  const [asn, setAsn] = useState(null); /* janela: { id (null = nova), inicial } */
  const arrObjRef = useRef(null);
  const [arrObj, setArrObjEstado] = useState(null);
  const setArrObj = (v) => { arrObjRef.current = v; setArrObjEstado(v); };
  const [listaProb, setListaProb] = useState([]);
  const voltar = useRef([]);
  const extensao = useRef({ l: 0, c: 0 });
  const raiz = useRef(null);
  const rolRef = useRef(null);
  const cvRef = useRef(null);
  /* v0.6.9: canvas só do que fica parado (cabeçalhos e congelados), fora da área que rola */
  const cvCongRef = useRef(null);
  const capRef = useRef(null);
  const campoCel = useRef(null), selEd = useRef([0, 0]); /* v0.6.311: o trecho escolhido no campo de edição */
  const campoBarra = useRef(null);
  const toque = useRef(null);

  useEffect(() => { gravar('planilha-prefs', prefs); }, [prefs]);
  useEffect(() => { const g = ler('pl-zoom-abas:' + ficha.id, null) || {}; if (zoomDa(abaId) !== z || g[abaId] == null) gravar('pl-zoom-abas:' + ficha.id, { ...g, [abaId]: z }); }, [z, ficha.id]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { gravar('pl-aba:' + ficha.id, abaId); }, [abaId, ficha.id]);

  const setSel = useCallback((s) => { setSelEstado(s); selPorAba.current[abaId] = s; }, [abaId]);
  /* quem só pode ver recebe um aviso ao tentar mexer (sem repetir a cada tecla) */
  const ultimoAvisoLeitura = useRef(0);
  const avisarLeitura = () => {
    if (cx.travado && cx.chamarFaixa) cx.chamarFaixa();
    if (Date.now() - ultimoAvisoLeitura.current < 2500) return;
    ultimoAvisoLeitura.current = Date.now();
    cx.avisar(cx.travado && cx.travado.motivo === 'conflito' ? 'Antes de continuar, escolha no aviso do topo: ver a versão gravada ou gravar a sua por cima.' : cx.travado && cx.travado.motivo === 'lancado' ? 'Registro lançado: só para ler. Para mudar, use Nova revisão (no aviso do topo).' : cx.travado ? 'Só para ver: este arquivo está aberto em outra aba. Toque em "Editar aqui" no topo para editar nesta.' : 'Só leitura: seu perfil de teste (Leitor) só vê a planilha. Para editar, troque o perfil em Opções.', { ic: 'ver' });
  };
  const faixa = sel.faixas[sel.faixas.length - 1];

  /* cores do tema (a grade acompanha o tema; "Folha clara" deixa branca) */
  useEffect(() => {
    /* v0.6.12: cores iguais devolvem o mesmo objeto (senão a grade era redesenhada a cada começo e fim de edição) */
    const ler1 = () => { if (raiz.current) setCores((a) => mesmasCores(a, prefs.folhaClara || areaClara() ? coresExcelClaras(getComputedStyle(raiz.current).getPropertyValue('--primary').trim() || CORES_FOLHA_CLARA.sel) : lerCores(raiz.current))); }; /* v0.6.81: no escuro, branca como no Excel (Aparência › Área de trabalho escura) */
    ler1();
    const ob = new MutationObserver(ler1);
    ob.observe(document.body, { attributes: true, attributeFilter: ['data-theme', 'class'] });
    return () => ob.disconnect();
  }, [prefs.folhaClara]);

  /* tamanho da área */
  useLayoutEffect(() => {
    const el = rolRef.current;
    if (!el) return undefined;
    const med = () => setTam({ W: el.clientWidth, H: el.clientHeight });
    med();
    const ro = new ResizeObserver(med);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ---------- eixos e geometria ---------- */
  const linhas = useMemo(() => eixo(aba.alt, aba.ocL, altPadrao(aba), MAX_LIN), [aba.alt, aba.ocL, aba.altP]);
  const colunas = useMemo(() => (aba.verF ? eixo(Object.fromEntries(Object.entries(aba.larg || {}).map(([k, w]) => [k, w * 2])), aba.ocC, largPadrao(aba) * 2, MAX_COL) : eixo(aba.larg, aba.ocC, largPadrao(aba), MAX_COL)), [aba.larg, aba.ocC, aba.largP, aba.verF]); /* v0.6.199 (R51): com Mostrar Fórmulas as colunas ficam com o dobro, como no Excel (só na tela) */
  const cong = aba.cong || null;
  const mesc = useMemo(() => mescladas(aba), [aba.mesc]); // eslint-disable-line react-hooks/exhaustive-deps
  const cheias = indiceCheias(aba);
  const usado = motor.usado(abaId);

  /* extensão da rolagem: área usada + folga, e cresce ao chegar perto do fim */
  const extL = Math.min(MAX_LIN, Math.max(usado.lMax + 60, sel.ativa.l + 40, extensao.current.l, Math.ceil(tam.H / (altPadrao(aba) * z)) * 2));
  const extC = Math.min(MAX_COL, Math.max(usado.cMax + 12, sel.ativa.c + 8, extensao.current.c, Math.ceil(tam.W / (largPadrao(aba) * z)) * 2));
  const cl = cong ? cong.l : 0, cc0 = cong ? cong.c : 0;
  const conteudoH = (linhas.pos(extL) - linhas.pos(cl)) * z;
  const conteudoW = (colunas.pos(extC) - colunas.pos(cc0)) * z;
  const ESP_MAX = 1.5e7;
  const espH = Math.min(conteudoH + tam.H, ESP_MAX), espW = Math.min(conteudoW + tam.W, ESP_MAX);
  const fatorY = conteudoH + tam.H > ESP_MAX ? (conteudoH) / (ESP_MAX - tam.H) : 1;
  const fatorX = conteudoW + tam.W > ESP_MAX ? (conteudoW) / (ESP_MAX - tam.W) : 1;

  const G = useMemo(() => geometria({ linhas, colunas, z, sx: rol.x, sy: rol.y, cong, W: tam.W, H: tam.H, contorno: K.contornoDe(aba), semCab: !!aba.semCab }), [aba.semCab, linhas, colunas, z, rol, cong, tam, aba.grpL, aba.grpC, aba.grpFL, aba.grpFC, aba.grpAcima, aba.grpEsq]); /* v0.6.37: margem dos grupos */

  const snapRol = useRef(null);
  const aoRolar = () => {
    const el = rolRef.current;
    if (!el) return;
    const y = (el.scrollTop * fatorY) / z, x = (el.scrollLeft * fatorX) / z;
    setRol({ x, y }); if (lista && (!lista.rol || Math.abs(el.scrollTop - lista.rol.y) > 4 || Math.abs(el.scrollLeft - lista.rol.x) > 4)) setLista(null); /* v0.6.46 (D-72, D-74): a lista suspensa fecha ao rolar, como no Excel (subia por cima das congeladas até perto do fx) */
    /* v0.6.4: com linhas congeladas a rolagem termina sempre numa linha inteira (como o Excel): nenhuma linha fica cortada embaixo da parte fixa.
       v0.6.27: o fim desliza até a linha (e até a coluna, com colunas congeladas), em vez de pular; durante a rolagem anda pixel a pixel */
    if (((cl > 0 && fatorY === 1) || (cc0 > 0 && fatorX === 1)) && !cel) {
      clearTimeout(snapRol.current);
      snapRol.current = setTimeout(() => {
        const e2 = rolRef.current;
        if (!e2 || arrasto) return;
        const falta = faltaAndar(e2); if (falta.dx || falta.dy) return; /* a roda ainda está andando (e já mira a linha inteira) */
        const dy = cl > 0 && fatorY === 1 ? divisaMaisPerto(linhas, cl, e2.scrollTop, z) - e2.scrollTop : 0, dx = cc0 > 0 && fatorX === 1 ? divisaMaisPerto(colunas, cc0, e2.scrollLeft, z) - e2.scrollLeft : 0;
        if (Math.abs(dy) > 0.5 || Math.abs(dx) > 0.5) rolarSuave(e2, Math.abs(dx) > 0.5 ? dx : 0, Math.abs(dy) > 0.5 ? dy : 0);
      }, 140);
    }
    /* perto do fim: estica a área */
    if (el.scrollTop + el.clientHeight > el.scrollHeight - el.clientHeight * 0.5 && extL < MAX_LIN) extensao.current = { ...extensao.current, l: Math.min(MAX_LIN, extL + 200) };
    if (el.scrollLeft + el.clientWidth > el.scrollWidth - el.clientWidth * 0.5 && extC < MAX_COL) extensao.current = { ...extensao.current, c: Math.min(MAX_COL, extC + 20) };
  };

  /** Rola para a célula aparecer (respeitando os painéis congelados). */
  const mostrarCelula = useCallback((l, col, { centro = false } = {}) => {
    const el = rolRef.current;
    if (!el) return;
    const Gx = geometria({ linhas, colunas, z, sx: rol.x, sy: rol.y, cong, W: el.clientWidth, H: el.clientHeight, contorno: K.contornoDe(aba), semCab: !!aba.semCab });
    let { x, y } = rol;
    if (l >= cl) {
      const topo = linhas.pos(l) - linhas.pos(cl), alt = linhas.tam(l);
      const visivel = (el.clientHeight - Gx.hh - Gx.fy) / z;
      /* "Ir para": a célula vai para o meio da tela se estiver perto da borda (não fica colada nas abas) */
      const margem = centro ? Math.min(alt * 2, visivel / 4) : 0;
      if (centro && (topo < y + margem || topo + alt > y + visivel - margem)) y = Math.max(0, topo - (visivel - alt) / 2);
      else if (topo < y) y = topo;
      else if (topo + alt > y + visivel) y = topo + alt - visivel;
    }
    if (col >= cc0) {
      const esq = colunas.pos(col) - colunas.pos(cc0), lar = colunas.tam(col);
      const visivel = (el.clientWidth - Gx.hw - Gx.fx) / z;
      const margemX = centro ? Math.min(lar, visivel / 6) : 0;
      if (centro && (esq < x + margemX || esq + lar > x + visivel - margemX)) x = Math.max(0, Math.min(esq, esq - (visivel - lar) / 2));
      else if (esq < x) x = esq;
      else if (esq + lar > x + visivel) x = Math.min(esq, esq + lar - visivel);
    }
    if (x !== rol.x || y !== rol.y) {
      if (l + 40 > extensao.current.l) extensao.current = { ...extensao.current, l: Math.min(MAX_LIN, l + 60) };
      if (col + 8 > extensao.current.c) extensao.current = { ...extensao.current, c: Math.min(MAX_COL, col + 12) };
      setRol({ x: Math.max(0, x), y: Math.max(0, y) });
      requestAnimationFrame(() => {
        if (!rolRef.current) return;
        rolRef.current.scrollTop = (Math.max(0, y) * z) / fatorY;
        rolRef.current.scrollLeft = (Math.max(0, x) * z) / fatorX;
      });
    }
  }, [linhas, colunas, z, rol, cong, cl, cc0, fatorX, fatorY]);
  /* v0.6.197 (R51): Zoom na Seleção: depois do zoom novo, o canto de cima da seleção vai para o canto da tela */
  const zoomSelRef = useRef(null), [zoomSelN, setZoomSelN] = useState(0);
  useEffect(() => { const p = zoomSelRef.current; if (!p || !rolRef.current) return; zoomSelRef.current = null; const y = p.l >= cl ? Math.max(0, linhas.pos(p.l) - linhas.pos(cl)) : rol.y, x = p.c >= cc0 ? Math.max(0, colunas.pos(p.c) - colunas.pos(cc0)) : rol.x; extensao.current = { l: Math.max(extensao.current.l, Math.min(MAX_LIN, p.l2 + 60)), c: Math.max(extensao.current.c, Math.min(MAX_COL, p.c2 + 12)) }; setRol({ x, y }); requestAnimationFrame(() => { if (!rolRef.current) return; rolRef.current.scrollTop = (y * z) / fatorY; rolRef.current.scrollLeft = (x * z) / fatorX; }); }, [z, zoomSelN]); // eslint-disable-line react-hooks/exhaustive-deps
  /* v0.6.177 (0.8.3c, fecha o L-06): a primeira vez que a aba aparece, ela fica rolada como estava no Excel (célula do canto de cima) */
  const vistasVistas = useRef(new Set());
  useEffect(() => { const g = rolPorAba.current[abaId]; if (g && (g.x || g.y)) { extensao.current = { ...g.ext }; setRol((r) => ({ ...r })); requestAnimationFrame(() => requestAnimationFrame(() => { if (rolRef.current) { rolRef.current.scrollTop = g.y; rolRef.current.scrollLeft = g.x; } })); return; }
    if (vistasVistas.current.has(abaId)) return; vistasVistas.current.add(abaId); const p = cantoDaVista(lugarDa(abaId)); const el = rolRef.current; if (!p || !el) return; const y = p.l >= cl ? linhas.pos(p.l) - linhas.pos(cl) : 0, x = p.c >= cc0 ? colunas.pos(p.c) - colunas.pos(cc0) : 0; extensao.current = { l: Math.min(MAX_LIN, Math.max(extensao.current.l, p.l + 80)), c: Math.min(MAX_COL, Math.max(extensao.current.c, p.c + 20)) }; setRol({ x, y }); requestAnimationFrame(() => { if (!rolRef.current) return; rolRef.current.scrollTop = (y * z) / fatorY; rolRef.current.scrollLeft = (x * z) / fatorX; }); }, [abaId]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- seleção e navegação ---------- */
  const expandirMesclas = (f) => {
    let r = normalFaixa(f);
    for (let i = 0; i < 4; i++) {
      let mudou = false;
      for (const m of mesc) {
        if (m.l2 < r.l1 || m.l1 > r.l2 || m.c2 < r.c1 || m.c1 > r.c2) continue;
        const n = { l1: Math.min(r.l1, m.l1), c1: Math.min(r.c1, m.c1), l2: Math.max(r.l2, m.l2), c2: Math.max(r.c2, m.c2) };
        if (n.l1 !== r.l1 || n.c1 !== r.c1 || n.l2 !== r.l2 || n.c2 !== r.c2) { r = n; mudou = true; }
      }
      if (!mudou) break;
    }
    return r;
  };

  const selecionar = useCallback((l, col, { estender = false, adicionar = false, ancora = null, semRolar = false } = {}) => {
    l = Math.max(0, Math.min(MAX_LIN - 1, l));
    col = Math.max(0, Math.min(MAX_COL - 1, col));
    if (estender) {
      const a = ancora || sel.ativa;
      const f = expandirMesclas({ l1: a.l, c1: a.c, l2: l, c2: col });
      setSel({ ativa: sel.ativa, faixas: [...sel.faixas.slice(0, -1), f] });
    } else if (adicionar) {
      if (aba.prot && !PR.celulaQuePode(c, abaId, { l, c: col }, l, col, { l: 0, c: 0 })) return;
      const f = expandirMesclas({ l1: l, c1: col, l2: l, c2: col });
      setSel({ ativa: { l, c: col }, faixas: [...sel.faixas, f] });
    } else {
      if (aba.prot) { const lim = limitesDe(aba.cel), q = PR.celulaQuePode(c, abaId, sel.ativa, l, col, { l: Math.max(lim.lMax, 0), c: Math.max(lim.cMax, 0) }); if (!q) return; l = q.l; col = q.c; } /* v0.6.242 */
      const m = mesclaEm(mesc, l, col);
      const f = m ? { l1: m.l1, c1: m.c1, l2: m.l2, c2: m.c2 } : { l1: l, c1: col, l2: l, c2: col };
      setSel({ ativa: { l: m ? m.l1 : l, c: m ? m.c1 : col }, faixas: [f] });
    }
    if (!semRolar) mostrarCelula(l, col);
  }, [sel, setSel, mesc, mostrarCelula, c, abaId]); // eslint-disable-line react-hooks/exhaustive-deps

  /** v0.6.302: a célula do canto da tela (depois das congeladas) */
  const cantoAgora = () => ({ l: rol.y > 1 ? linhas.em(linhas.pos(cl) + rol.y + 1) : cl, c: rol.x > 1 ? colunas.em(colunas.pos(cc0) + rol.x + 1) : cc0 });
  const lugarAgora = () => vistaDeAgora(null, { canto: cantoAgora(), sel }, { l: cl, c: cc0 }) || { at: 'A1' };
  const guardarLugar = () => { const g = ler('pl-lugar:' + ficha.id, null) || {}, v = lugarAgora(); if (JSON.stringify(g[abaId]) !== JSON.stringify(v)) gravar('pl-lugar:' + ficha.id, { ...g, [abaId]: v }); };
  const guardarLugarRef = useRef(guardarLugar); guardarLugarRef.current = guardarLugar;
  useEffect(() => { const f = () => guardarLugarRef.current(), v = () => { if (document.hidden) f(); }; addEventListener('pagehide', f); document.addEventListener('visibilitychange', v); return () => { f(); removeEventListener('pagehide', f); document.removeEventListener('visibilitychange', v); }; }, []);
  const trocarAba = useCallback((id, manterEdicao = false) => {
    /* a aba pode ter acabado de ser criada (ainda não está neste "c"): troca assim mesmo */
    if (!manterEdicao && editRef.current) confirmarRef.current(null);
    selPorAba.current[abaId] = sel; if (id !== abaId && rolRef.current) rolPorAba.current[abaId] = { x: rolRef.current.scrollLeft, y: rolRef.current.scrollTop, ext: { ...extensao.current } }; guardarLugarRef.current(); /* v0.6.285 (Grok 177.O1): a aba volta rolada como estava */
    setAbaIdEstado(id); if (id !== abaId) setZ(zoomDa(id));
    setSelEstado(selPorAba.current[id] || selecaoDaVista(lugarDa(id)) || { ativa: { l: 0, c: 0 }, faixas: [{ l1: 0, c1: 0, l2: 0, c2: 0 }] });
    setRol({ x: 0, y: 0 });
    extensao.current = { l: 0, c: 0 };
    if (rolRef.current) { rolRef.current.scrollTop = 0; rolRef.current.scrollLeft = 0; }
    setCopia(null);
  }, [c, abaId, sel]);

  /* v0.6.343 (Elias, 01/01/2027): com uma janela aberta, clicar ou arrastar na planilha escreve o endereço no campo (apontar.js) */
  const ap = useSyncExternalStore(AP.ouvir, AP.estado), apDe = useRef(null), apAba = useRef(null); apAba.current = { trocar: trocarAba, abaId };
  useEffect(() => { AP.aoVoltar(() => { const de = apDe.current; apDe.current = null; if (de && de !== apAba.current.abaId) apAba.current.trocar(de); }); return () => { AP.aoVoltar(null); AP.sair(); }; }, []);
  const apEl = ap && ap.el; useEffect(() => { if (!apEl) return; const q = AP.faixaEscrita(apEl.value), id = q && (q.aba ? c.ordem.find((k) => c.abas[k].nome.toLowerCase() === q.aba.toLowerCase()) : apDe.current || abaId); if (q && id) AP.aVer(q.f, id); }, [apEl]); // eslint-disable-line react-hooks/exhaustive-deps
  const porAp = (f, mais) => AP.apontou(f, { id: abaId, nome: aba.nome, fora: !!apDe.current && apDe.current !== abaId, usado, mais });
  const faixaAp = (a, o) => (a.eixo === 'col' ? { l1: 0, l2: MAX_LIN - 1, c1: a.c, c2: o.c } : a.eixo === 'lin' ? { c1: 0, c2: MAX_COL - 1, l1: a.l, l2: o.l } : expandirMesclas({ l1: a.l, c1: a.c, l2: o.l, c2: o.c }));
  const eixoAp = (o) => (o.tipo === 'cel' ? 'cel' : /^(?:col|bordaCol)$/.test(o.tipo) ? 'col' : /^(?:lin|bordaLin)$/.test(o.tipo) ? 'lin' : null), apAntes = useRef(null);
  const trocarAbaAp = (id) => { const s = AP.estado(); if (!s.op.outra) { cx.avisar('Este campo usa só as células desta aba.', { ic: 'info' }); return; } if (c.abas[id].painel) return; if (!apDe.current) apDe.current = abaId; trocarAba(id); apAntes.current = null; };

  /** Vai para um endereço (com aba) e guarda o caminho para o Alt+← voltar. */
  const irPara = useCallback((alvo, guardar = true, ja = false, semFoco = false) => { /* semFoco (v0.6.315): o teclado fica na janela aberta */
    if (guardar) voltar.current.push({ abaId, sel });
    if (voltar.current.length > 50) voltar.current.shift();
    const id = alvo.abaId || abaId;
    if (id !== abaId) trocarAba(id);
    const f = { l1: alvo.l1 ?? alvo.l, c1: alvo.c1 ?? alvo.c, l2: alvo.l2 ?? alvo.l, c2: alvo.c2 ?? alvo.c };
    if (f.l1 === f.l2 && f.c1 === f.c2 && c.abas[id]) { const m = mesclaEm(id === abaId ? mesc : mescladas(c.abas[id]), f.l1, f.c1); if (m) Object.assign(f, { l1: m.l1, c1: m.c1, l2: m.l2, c2: m.c2 }); } /* v0.6.317 (D-240): dentro da mesclada, escolhe a mesclada inteira, como no Excel */
    const s = { ativa: { l: f.l1, c: f.c1 }, faixas: [f] };
    const marcar = () => {
      setObjSel(null); // v0.6.4 (Grok F01): ir para uma célula solta o gráfico e a aba Gráfico some
      setSelEstado(s);
      selPorAba.current[id] = s;
      mostrarCelula(f.l1, f.c1, { centro: true });
    };
    /* v0.6.245 (D-112): da Caixa de Nome vai na hora; antes, quem digitava logo depois do Enter perdia as primeiras letras */
    if (ja && id === abaId) { marcar(); if (capRef.current) capRef.current.focus({ preventScroll: true }); return; }
    setTimeout(marcar, 0);
    if (!semFoco) setTimeout(() => capRef.current && capRef.current.focus(), 30);
  }, [abaId, sel, trocarAba, mostrarCelula, c, mesc]);

  const andar = (dl, dc, { estender = false, pular = false } = {}) => {
    const inC = estender && faixa.l1 === 0 && faixa.l2 === MAX_LIN - 1, inL = estender && faixa.c1 === 0 && faixa.c2 === MAX_COL - 1; if ((inC && dl) || (inL && dc)) return; const base = estender ? { l: inC ? sel.ativa.l : faixaPonta().l, c: inL ? sel.ativa.c : faixaPonta().c } : sel.ativa; /* v0.6.47 (D-80): coluna ou linha inteira continua inteira; só cresce para o lado */
    let l = base.l, col = base.c;
    if (pular) {
      if (dl) l = tv.pararNaTabela(l, col, dl, 0, pularBorda(cheias.porCol.get(col), l, dl, MAX_LIN - 1)); /* v0.6.29: para na borda da tabela */
      if (dc) col = tv.pararNaTabela(l, col, 0, dc, pularBorda(cheias.porLin.get(l), col, dc, MAX_COL - 1));
    } else {
      /* pula linhas/colunas ocultas e mescladas */
      l += dl; col += dc;
      while (l > 0 && l < MAX_LIN - 1 && l <= linhas.ultima && !linhas.tam(l)) l += dl || 1;
      while (col > 0 && col < MAX_COL - 1 && col <= colunas.ultima && !colunas.tam(col)) col += dc || 1; if (l > linhas.ultima) l = Math.max(base.l, dl > 1 ? linhas.ultima : base.l); if (col > colunas.ultima) col = base.c; /* v0.6.45 (D-70): depois da última visível não há para onde ir (Shift estende da ponta; PageDown vai até a última) */
      if (!estender) {
        const m = mesclaEm(mesc, sel.ativa.l, sel.ativa.c);
        if (m && dl > 0) l = Math.min(m.l2 + 1, linhas.ultima);
        if (m && dc > 0) col = Math.min(m.c2 + 1, colunas.ultima);
      }
    }
    if (inC || inL) { setSel({ ativa: sel.ativa, faixas: [...sel.faixas.slice(0, -1), normalFaixa({ l1: inC ? 0 : sel.ativa.l, c1: inL ? 0 : sel.ativa.c, l2: inC ? MAX_LIN - 1 : l, c2: inL ? MAX_COL - 1 : col })] }); mostrarCelula(inC ? sel.ativa.l : l, inL ? sel.ativa.c : col); } else if (estender) selecionar(l, col, { estender: true });
    else selecionar(l, col);
  };
  /* ponta móvel da seleção (o canto oposto à ativa) */
  const ultimaAcao = useRef(null), estende = useRef(false), [estendendo, setEstendendo] = useState(false), porEstende = (v) => { estende.current = v; setEstendendo(v); }; /* v0.6.342: F4 repete, F8 estende a seleção */
  const faixaPonta = () => ({ l: faixa.l1 === sel.ativa.l ? faixa.l2 : faixa.l1, c: faixa.c1 === sel.ativa.c ? faixa.c2 : faixa.c1 });

  /* ---------- mudanças ---------- */
  useEffect(() => () => PR.fecharIntervalos(), []); /* v0.6.240: fechou o arquivo, os intervalos com senha trancam */
  const mudarAgora = useRef(null); const mudar = useCallback((mud, rotulo, acao = 'editou', opcoes = undefined) => {
    if (somenteLeitura) { avisarLeitura(); return false; }
    if (!mud || !Object.keys(mud).length) return false;
    /* v0.6.3: aba travada (Revisão > Travar modelo): só as células liberadas mudam */
    const bl = PR.bloqueioDaAba(c, mud, { rotulo, din: !!(opcoes && opcoes.din) }); if (bl && bl.intervalo) { pedirSenhaDoIntervalo(cx, bl, () => mudarAgora.current(mud, rotulo, acao, opcoes)); return false; } /* v0.6.240 */
    const trava = (bl && bl.motivo) || PR.bloqueioDaPasta(c, mud) || (opcoes && opcoes.din ? null : bloqueioDaDinamica(c, mud)); /* v0.6.226: o resumo da tabela dinâmica não é digitável */
    if (trava) { cx.avisar(trava, { ic: 'cadeado' }); return false; }
    /* v0.5.0: veio do Excel e é a primeira mudança: daqui em diante o EFCdocs calcula tudo (não usa mais o último valor do Excel) */
    if (c.calcExcel && !('conteudo.calcExcel' in mud)) mud = { ...mud, 'conteudo.calcExcel': undefined };
    return cx.aplicar(mud, rotulo, acao, opcoes);
  }, [somenteLeitura, cx, c, c.calcExcel]); mudarAgora.current = mudar;
  const aplicarLote = (lote, rotulo) => (lote.vazio ? false : mudar(lote.mudancas(), rotulo));
  /* v0.6.19: tabelas vivas (crescer ao digitar, Tab, alça, aba Design da Tabela) */
  const tv = usarTabelaViva({ c, abaId, ativa: sel.ativa, mudar, selecionar, avisar: cx.avisar, somenteLeitura, desfazer: () => cx.executar('editar.desfazer'), ler: () => ({ textoDe: textoDeDados, x: xDados }) }); /* v0.6.40: ler para refazer os outros filtros */ const andarTecla = usarEnterExcel({ sel, setSel, andar, tv, mescla: (l, col) => mesclaEm(mesc, l, col), linhas, colunas, mostrarCelula }); /* v0.6.88: Enter e Tab como no Excel */
  const contaCelulas = (fs) => fs.reduce((n, f) => n + (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1), 0);
  const nomeSel = () => (sel.faixas.length > 1 ? `${sel.faixas.length} faixas` : textoFaixa(faixa).replace(/:?\b[A-Z]+1048576\b/, '').replace(/^A(\d+):XFD\1$/, 'linha $1'));

  /* ---------- edição ---------- */
  const celulaAtiva = aba.cel[chave(sel.ativa.l, sel.ativa.c)];
  const estiloAtivo = estiloDe(c, celulaAtiva);

  /** Texto que vai para o campo ao editar (fórmula em pt-BR; data como dd/mm/aaaa; porcentagem com %). */
  const textoParaEditar = (x, e) => {
    if (!x) return '';
    if (x.f != null) return '=' + paraMostrar(x.f);
    const v = valorGuardado(x);
    if (v == null) return '';
    if (typeof v === 'number') {
      const nf = e.nf || '';
      if (/\[h\]/i.test(nf)) return formatar(v, /s/i.test(nf) ? '[h]:mm:ss' : '[h]:mm').t;
      if (ehFormatoData(nf)) {
        const t = formatar(v, Number.isInteger(v) ? 'dd/mm/yyyy' : /h/i.test(nf) && v >= 1 ? 'dd/mm/yyyy hh:mm:ss' : v < 1 ? 'hh:mm:ss' : 'dd/mm/yyyy hh:mm').t;
        return t.replace(/:00$/, (m) => (/:\d\d:00$/.test(t) ? '' : m));
      }
      if (/%/.test(nf)) return numeroCheio(v * 100) + '%';
      return numeroCheio(v);
    }
    if (typeof v === 'boolean') return v ? 'VERDADEIRO' : 'FALSO';
    if (ehErro(v)) return v.toString();
    return String(v);
  };

  const [detalheDin, setDetalheDin] = useState(null); /* v0.6.227: dois cliques num número do resumo mostram as linhas dele (dinamicaUi.jsx) */
  const ehNumeroDin = (l, col) => naDinamica(aba, l, col) && typeof valorGuardado(aba.cel[chave(l, col)]) === 'number';
  const verLinhasDin = (l, col) => { if (!ehNumeroDin(l, col)) return false; setDetalheDin({ n: Date.now(), abaId, l, c: col }); return true; };
  const comecarEdicao = useCallback(({ texto, modo = 'editar', onde = cel ? 'banda' : 'celula', cursor = null, l = sel.ativa.l, col = sel.ativa.c } = {}) => {
    if (somenteLeitura) { avisarLeitura(); return; } if (estende.current) porEstende(false);
    const m = mesclaEm(mesc, l, col);
    if (m) { l = m.l1; col = m.c1; } if (naDinamica(aba, l, col)) { cx.avisar(AVISO_DIN, { ic: 'info' }); return; }
    const x = aba.cel[chave(l, col)]; if (texto == null && x && x.im && abrirFoto({ c, abaId, aba, ativa: { l, c: col }, mudar, cx })) return; /* v0.6.232: a célula com foto abre a foto */
    const t = texto != null ? texto : textoParaEditar(x, estiloDe(c, x));
    setSemSug(false); setSelSug(0); const p0 = cursor == null ? t.length : cursor; selEd.current = [p0, p0]; const rt = texto == null && x && x.rt && t === x.v ? rtDe(x) : null; /* v0.6.311 */
    setEdit({ texto: t, cursor: p0, modo, onde, l, c: col, abaId, original: textoParaEditar(x, estiloDe(c, x)), aponta: null, ...(rt ? { rt, hist: [], refaz: [] } : {}) });
    mostrarCelula(l, col);
  }, [somenteLeitura, cx, mesc, aba, c, sel, abaId, cel, mostrarCelula]); // eslint-disable-line react-hooks/exhaustive-deps

  /* Esc fecha a lista de Problemas (também quando o foco está no botão da lâmpada) */
  useEffect(() => {
    if (!probAberto) return undefined;
    const tecla = (ev) => {
      if (ev.key !== 'Escape' || editRef.current || document.querySelector('.fundo')) return;
      setProbAberto(false);
      setTimeout(voltarFocoGrade, 0);
    };
    addEventListener('keydown', tecla);
    return () => removeEventListener('keydown', tecla);
  }, [probAberto]); // eslint-disable-line react-hooks/exhaustive-deps

  /* celular: o teclado encolhe a grade; a célula que está sendo digitada tem de continuar à vista */
  useEffect(() => {
    if (cel && edit) mostrarCelula(edit.l, edit.c);
  }, [tam.H, cel, edit && edit.l, edit && edit.c]); // eslint-disable-line react-hooks/exhaustive-deps
  /* celular: enquanto digita, a faixa e as abas dela saem de cena para a grade ter espaço (volta ao confirmar) */
  useEffect(() => {
    const ligado = !!(cel && edit);
    document.body.classList.toggle('editando-cel', ligado);
    return () => document.body.classList.remove('editando-cel');
  }, [cel, !!edit]); // eslint-disable-line react-hooks/exhaustive-deps

  const nomesDefinidos = useMemo(() => new Set(Object.keys(c.nomes || {})), [c.nomes]);

  /** Nome da coluna (‹Cloro livre›) de uma célula de qualquer aba: só abaixo da linha de títulos. */
  const cacheTitulos = useMemo(() => new Map(), [c]);
  const tituloDe = useCallback((id, l, col) => {
    const a = c.abas[id];
    if (!a) return null;
    let t = cacheTitulos.get(id);
    if (!t) {
      const cab = linhaCabecalho(a, motor, id);
      const mapa = new Map();
      if (cab >= 0) {
        for (const k of Object.keys(a.cel)) {
          const p = lerChave(k);
          if (!p || p.l !== cab) continue;
          const v = motor.valor(id, cab, p.c);
          if (typeof v === 'string' && v.trim()) mapa.set(p.c, v.trim());
        }
      }
      t = { cab, mapa };
      cacheTitulos.set(id, t);
    }
    return t.cab >= 0 && l > t.cab ? t.mapa.get(col) || null : null;
  }, [cacheTitulos, c, motor]);
  const nomesAbas = useMemo(() => new Set(c.ordem.map((id) => c.abas[id].nome.toLowerCase())), [c.ordem, c.abas]);

  /** Número ou data que não cabe numa coluna de largura padrão: alarga a coluna (como o Excel faz ao digitar). */
  const medidor = useRef(null);
  /* v0.6.314: colar numa coluna que estava vazia e sem largura própria: vem a largura de lá (o Excel deixa no botão de opções) */
  const largurasDeLa = (lote, id, larg, d, area) => {
    const a = c.abas[id], cols = Object.keys(larg || {}).filter((k) => d.c1 + +k <= area.c2 && !(a.larg && a.larg[d.c1 + +k] != null)); if (!cols.length) return; const cheias = new Set(); for (const k in a.cel) { const x = a.cel[k]; if (x.v === undefined && x.f == null) continue; const p = lerChave(k); if (p.l < area.l1 || p.l > area.l2) cheias.add(p.c); }
    for (const k of cols) if (!cheias.has(d.c1 + +k) && Math.abs(larg[k] - largPadrao(a)) > 2) lote.outras[`conteudo.abas.${id}.larg.${d.c1 + +k}`] = larg[k];
  };
  const alargar = (lote, id, itens) => {
    const a = c.abas[id];
    const porCol = new Map();
    if (!medidor.current) medidor.current = document.createElement('canvas').getContext('2d');
    const m = medidor.current;
    const familia = familiaDa(c);
    for (const { col, v, est } of itens) {
      if (typeof v !== 'number' || (a.larg && a.larg[col] != null) || lote.outras[`conteudo.abas.${id}.larg.${col}`] != null) continue;
      const t = formatar(v, est.nf).t;
      m.font = fonteCanvas(est, 1, familia);
      const w = Math.ceil(m.measureText(t).width + 12);
      if (w > largPadrao(aba) && w > (porCol.get(col) || 0)) porCol.set(col, Math.min(w, 300));
    }
    for (const [col, w] of porCol) lote.outras[`conteudo.abas.${id}.larg.${col}`] = w;
  };

  /** Formato da célula apontada por um nó ref/area da fórmula (para a fórmula herdar data, moeda...). */
  const nfDaRef = (id0) => (n) => {
    let id = id0;
    if (n.aba) { id = c.ordem.find((x) => c.abas[x].nome.toLowerCase() === String(n.aba).toLowerCase()); if (!id) return null; }
    const a = c.abas[id];
    const x = a && a.cel[chave(n.t === 'ref' ? n.l : n.l1, n.t === 'ref' ? n.c : n.c1)];
    return x ? estiloDe(c, x).nf || null : null;
  };

  /** Grava o que foi digitado. mover: [dl, dc] ou null. Devolve false se a fórmula tem erro. */
  const confirmar = (mover, { preencherTudo = false, zero = null, lembrar = false, numdata = null, validado = false, tab = false, sair = false } = {}) => { /* sair (v0.6.229): a tela vai trocar: guarda sem perguntar nada */
    let e = editRef.current;
    if (!e) return true;
    if (autoTextoRef.current && autoTextoRef.current.toLowerCase().startsWith(e.texto.toLowerCase())) e = { ...e, texto: autoTextoRef.current };
    const abaE = c.abas[e.abaId];
    if (!abaE) { setEdit(null); return true; }
    /* v0.6.4: Tabela[Coluna] digitado na fórmula vira o endereço da coluna */
    let texto = I.tabelasNaFormula(c, e.texto, e.abaId, e.l);
    /* v0.6.285 (Grok 229.1): saindo da tela com a conta pela metade, nada se perde: fecha os parênteses que faltam; se nem assim vale, fica como texto */
    if (sair && texto.startsWith('=') && texto.length > 1) { const vale = (t) => !diagnosticar(t.slice(1), { nomes: nomesDefinidos, abas: nomesAbas }).some((p) => p.nivel === 'erro') && !lerEntrada(t, 'General').erro; if (!vale(texto)) { const sem = texto.replace(/"[^"]*"/g, ''), n = (sem.match(/\(/g) || []).length - (sem.match(/\)/g) || []).length, t2 = texto + ')'.repeat(Math.max(0, n)); texto = n > 0 && !/[(;:+\-*/^&<>=]$/.test(texto.trim()) && vale(t2) ? t2 : "'" + e.texto; } }
    if (e.texto === e.original && !e.rtNovo && !preencherTudo) {
      flushSync(() => setEdit(null));
      voltarFocoGrade();
      if (e.abaId !== abaId) trocarAba(e.abaId, true);
      else if (mover) andarTecla(mover[0], mover[1], tab);
      return true;
    }
    if (texto.startsWith('=') && texto.length > 1) {
      const probs = diagnosticar(texto.slice(1), { nomes: nomesDefinidos, abas: nomesAbas }).filter((p) => p.nivel === 'erro');
      if (probs.length) {
        if (sair) return false;
        setEdit({ ...e, mostrarErros: true });
        cx.avisar('A fórmula tem um problema: ' + probs[0].msg, { ic: 'aviso' });
        return false;
      }
    }
    const k = chave(e.l, e.c);
    /* v0.6.14 (D-47): célula vazia numa linha ou coluna formatada inteira nasce com aquele formato (como no Excel) */
    const atual = celOuHerdada(abaE, e.l, e.c, abaE.cel[k]) || {};
    const est = estiloDe(c, atual);
    let r = lerEntrada(texto, est.nf || 'General');
    if (r.erro) {
      if (sair) return false;
      setEdit({ ...e, mostrarErros: true });
      cx.avisar('A fórmula tem um problema: ' + r.erro.message, { ic: 'aviso' });
      return false;
    }
    /* código com zero na frente (001): a pessoa decide se fica como texto; a escolha pode ficar lembrada na coluna */
    let memoZero = null;
    if (r.zeroNaFrente) {
      const lembrada = (abaE.zeros || {})[e.c];
      const esc = zero || lembrada || (sair ? 't' : null); /* sair: 001 fica como texto (nada se perde) */
      if (!esc) {
        setJanela({
          tipo: 'zero', codigos: [r.zeroNaFrente], colunas: [e.c],
          aoEscolher: (ec, lemb) => { setJanela(null); confirmarRef.current(mover, { preencherTudo, zero: ec, lembrar: lemb }); },
          aoFechar: () => { setJanela(null); setTimeout(() => { const f = (editRef.current && editRef.current.onde === 'barra' ? campoBarra : campoCel).current; if (f) f.focar(); }, 0); },
        });
        return false;
      }
      if (esc === 't') r = { v: r.zeroNaFrente, texto: true };
      if (zero && lembrar) memoZero = { ...(abaE.zeros || {}), [e.c]: zero };
    }
    /* conta que dá número pequeno numa célula formatada como data (0,9 viraria 31/12/1899): pergunta uma vez */
    if (r.f != null && !preencherTudo && !numdata && !sair && est.nf && ehFormatoData(est.nf)) {
      const auto = formatoDaFormula(r.f, nfDaRef(e.abaId));
      if (!auto || !ehFormatoData(auto)) {
        const pv = motor.previa(texto.replace(/^\s*=/, ''), e.abaId, e.l, e.c);
        if (!pv.erro && numeroEmData(pv.valor, est.nf)) {
          setJanela({
            tipo: 'numdata', valor: numeroGeral(pv.valor), mostra: formatar(pv.valor, est.nf).t,
            aoEscolher: (esc) => { setJanela(null); confirmarRef.current(mover, { preencherTudo, zero, lembrar, numdata: esc }); },
            aoFechar: () => { setJanela(null); setTimeout(() => { const f = (editRef.current && editRef.current.onde === 'barra' ? campoBarra : campoCel).current; if (f) f.focar(); }, 0); },
          });
          return false;
        }
      }
    }
    /* validação de dados (v0.5.1): só vale para o que é digitado; conta e colagem passam, como no Excel */
    if (!validado && r.f == null && !r.vazio && !preencherTudo) {
      const reg = validacaoEm(abaE, e.l, e.c);
      if (reg && reg.t !== 'any' && reg.me && !valorValido(motor, c, e.abaId, reg, e.l, e.c, r.v, texto)) {
        const m = mensagemDeErro(reg);
        if (sair) { cx.avisar(`"${String(e.texto).slice(0, 40)}" não entrou em ${k}: a regra da célula não aceita esse valor.`, { ic: 'aviso', longo: true }); return false; } /* valor que a regra da célula não aceita: não entra (v0.6.285: e avisa) */
        setJanela({
          tipo: 'valerro', titulo: m.titulo, texto: m.texto, nivel: m.nivel,
          aoContinuar: () => { setJanela(null); confirmarRef.current(mover, { preencherTudo, zero, lembrar, numdata, validado: true }); },
          aoVoltar: () => { setJanela(null); setTimeout(() => { const f = (editRef.current && editRef.current.onde === 'barra' ? campoBarra : campoCel).current; if (f) f.focar(); }, 0); },
          aoCancelar: () => { setJanela(null); setEdit(null); setTimeout(voltarFocoGrade, 0); },
        });
        return false;
      }
    }
    const lote = new O.Lote(c);
    const nova = { ...atual };
    delete nova.v; delete nova.f; delete nova.da; delete nova.lg; delete nova.fo; // fórmula digitada aqui é sempre do Excel novo (matriz dinâmica)
    if (r.f != null) { nova.f = r.f; const fo = I.originalComTabelas(c, e.texto, r.f, e.abaId, e.l); if (fo) nova.fo = [fo, r.f]; } /* v0.6.221: Tabela[Coluna] digitado vai assim para o Excel */
    else if (!r.vazio) nova.v = paraGuardarValor(r.v);
    if (nova.rt || e.rt) { const rt = e.hist ? e.rt : rtDe(atual), n = rt && typeof nova.v === 'string' && rtDepois(rt, nova.v); if (n) nova.rt = n; else delete nova.rt; } /* v0.6.310: o que não mudou no texto guarda a letra */
    const nfNovo = r.nf || (r.f != null ? formatoDaFormula(r.f, nfDaRef(e.abaId)) : null);
    if (nfNovo && (!est.nf || /^general$/i.test(est.nf))) { const s = lote.estilo({ ...est, nf: nfNovo }); if (s) nova.s = s; }
    if (numdata === 'n') { const s = lote.estilo({ ...est, nf: 'General' }); if (s) nova.s = s; }
    /* Alt+Enter: texto com linha nova liga a quebra de texto da célula (como o Excel), senão a quebra se perde na tela e no PDF */
    if (r.f == null && !r.vazio && typeof r.v === 'string' && r.v.includes('\n') && !est.qb) {
      const base = nova.s ? estiloDe({ estilos: lote.estilos }, nova) : est;
      const s = lote.estilo({ ...base, qb: true }); if (s) nova.s = s;
    }
    /* v0.6.6 (Grok A03): a linha cresce para mostrar as linhas do texto (como o Excel), se a altura dela não foi escolhida à mão */
    if (r.f == null && !r.vazio && typeof r.v === 'string' && r.v.includes('\n') && !(abaE.alt && abaE.alt[e.l] != null)) {
      const tam = (estiloDe({ estilos: lote.estilos }, nova).tam || 11) * (4 / 3);
      const n = Math.min(40, r.v.split('\n').length);
      const h = Math.min(409, Math.ceil(n * tam * 1.22 + 6));
      if (h > altPadrao(abaE)) lote.outras[`conteudo.abas.${e.abaId}.alt`] = { ...(abaE.alt || {}), [e.l]: h };
    }
    /* v0.6.200 (R51): texto girado (Orientação): a linha cresce ao digitar, como no Excel (só cresce) */
    { const ee = estiloDe({ estilos: lote.estilos }, nova); if (ee.rot && r.f == null && !r.vazio && r.v != null && r.v !== '') { const t = String(r.v), cv = document.createElement('canvas').getContext('2d'); cv.font = fonteCanvas(ee, 1, familiaDa(c)); const altA = lote.outras[`conteudo.abas.${e.abaId}.alt`] || abaE.alt || {}; const mud = alturasParaGirar({ abaId: e.abaId, faixas: [{ l1: e.l, c1: e.c, l2: e.l, c2: e.c }], rot: ee.rot, altAtual: (l) => (altA[l] != null ? altA[l] : altPadrao(abaE)), medir: () => ({ larg: cv.measureText(t).width, tam: (ee.tam || FONTE_PADRAO) * (4 / 3) * 0.9, n: [...t].length }) }); const h = mud[`conteudo.abas.${e.abaId}.alt.${e.l}`]; if (h) lote.outras[`conteudo.abas.${e.abaId}.alt`] = { ...altA, [e.l]: h }; } }
    /* grava e devolve o teclado para a grade na mesma hora (quem digita rápido não perde letra) */
    let avisoTabela = '';
    flushSync(() => {
      setEdit(null);
      if (preencherTudo && sel.faixas.length) {
        const n = contaCelulas(sel.faixas), faixas = sel.faixas, zeros = memoZero;
        mexerEmMuitas({ n, fazendo: 'Preenchendo…', feito: 'Preenchido.', rotulo: `Preencher ${n} células`, passos: function* (cc) { const lt = yield* O.passosPreencherSelecao(cc, e.abaId, faixas, { ...nova }, e.l, e.c); if (zeros) lt.outras[`conteudo.abas.${e.abaId}.zeros`] = zeros; return { lote: lt }; } });
      } else {
        if (memoZero) lote.outras[`conteudo.abas.${e.abaId}.zeros`] = memoZero;
        lote.por(e.abaId, k, nova); if (e.abaId === abaId && nova.f == null) acompanharTexto({ c, abaId, lote, linhas: [e.l], cheias, textoDe: textoVisto }); /* v0.6.302 */
        if (nova.v !== undefined) alargar(lote, e.abaId, [{ col: e.c, v: nova.v, est: estiloDe({ estilos: lote.estilos }, nova) }]);
        const soTexto = r.vazio ? null : lote.copia(); /* v0.6.22 (D01 da v0.6.19): igual ao Excel, o 1º Ctrl+Z desfaz só a expansão da tabela */
        if (!r.vazio) avisoTabela = tv.aoConfirmar(lote, e.abaId, e.l, e.c);
        if (avisoTabela) aplicarLote(soTexto, `Digitar em ${chave(e.l, e.c)}`);
        aplicarLote(lote, r.vazio ? `Apagar ${chave(e.l, e.c)}` : avisoTabela ? (avisoTabela.startsWith('A tabela') ? 'Expansão automática da tabela' : 'Fórmula na coluna inteira da tabela') : `Digitar em ${chave(e.l, e.c)}`);
      }
    });
    voltarFocoGrade();
    if (r.aviso) cx.avisar(r.aviso, { ic: 'info' });
    else if (avisoTabela) cx.avisar(avisoTabela, { ic: 'tabela', acao: { rotulo: 'Desfazer', fazer: () => cx.executar('editar.desfazer') } });
    if (e.abaId !== abaId) trocarAba(e.abaId, true);
    else if (mover) andarTecla(mover[0], mover[1], tab);
    return true;
  };
  const confirmarRef = useRef(confirmar);
  const autoTextoRef = useRef('');
  confirmarRef.current = confirmar;

  const voltarFocoGrade = () => { if (capRef.current) capRef.current.focus({ preventScroll: true }); };

  /* ---------- assinatura sobre a grade (v0.4.5) ---------- */
  const objs = objetosDaAba(aba);
  useEffect(() => { setObjSel(null); setArrObj(null); }, [abaId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (objSelRef.current && !objs.some((o) => o.id === objSelRef.current)) setObjSel(null); }, [objs]); // eslint-disable-line react-hooks/exhaustive-deps
  const gravarObjs = (lista, rotulo) => mudar(mudancaObjetos(abaId, lista), rotulo);
  const escolhidos = objSel ? OG.comGrupo(objs, [...multi, objSel]) : new Set(); /* v0.6.337: com os do mesmo grupo */
  useEffect(() => { if (multi.length && multi.some((id) => !objs.some((o) => o.id === id))) setMulti(multi.filter((id) => objs.some((o) => o.id === id))); }, [objs]); // eslint-disable-line react-hooks/exhaustive-deps
  const abrirAssinatura = (o) => {
    if (somenteLeitura) { avisarLeitura(); return; }
    setObjSel(o.id);
    setAsn({ id: o.id, inicial: { nome: o.nome, rub: o.rub } });
  };
  const excluirObjeto = (o) => {
    if (somenteLeitura) { avisarLeitura(); return; }
    if (escolhidos.has(o.id) && escolhidos.size > 1) { const n = escolhidos.size; if (gravarObjs(objs.filter((q) => !escolhidos.has(q.id)), `Excluir ${n} objetos`) !== false) { setObjSel(null); cx.avisar(`${n} objetos excluídos.`, { ic: 'lixeira', acao: { rotulo: 'Desfazer', fazer: () => cx.executar('editar.desfazer') } }); } voltarFocoGrade(); return; } /* v0.6.337 */
    const nomeObj = { grafico: 'gráfico', imagem: 'imagem', botao: 'botão', forma: 'forma' }[o.tipo] || 'assinatura';
    const Nome = nomeObj[0].toUpperCase() + nomeObj.slice(1);
    if (gravarObjs(semObjeto(objs, o.id), 'Excluir ' + nomeObj) !== false) {
      setObjSel(null);
      cx.avisar((o.tipo === 'grafico' || o.tipo === 'botao' ? Nome + ' excluído.' : Nome + ' excluída.'), { ic: 'lixeira', acao: { rotulo: 'Desfazer', fazer: () => cx.executar('editar.desfazer') } });
    }
    voltarFocoGrade();
  };
  const confirmarAssinatura = (v) => {
    const alvo = asn && asn.id ? objs.find((o) => o.id === asn.id) : null;
    if (alvo) {
      const lista = objs.map((o) => { if (o.id !== alvo.id) return o; const n = { ...o, nome: v.nome }; if (v.rub) n.rub = v.rub; else delete n.rub; return n; });
      gravarObjs(lista, 'Assinatura');
    } else {
      if (objs.length >= MAX_OBJETOS) { cx.avisar(`No máximo ${MAX_OBJETOS} assinaturas por aba.`, { ic: 'aviso' }); return; }
      /* entra na célula ativa; se ela não está à vista, na primeira célula que aparece */
      const o = novaAssinatura(v, ancoraNova());
      if (gravarObjs([...objs, o], 'Nova assinatura') !== false) { setObjSel(o.id); cx.avisar('Assinatura inserida. ' + COMO_MOVER() + '; dois cliques para mudar o nome ou a rubrica.', { ic: 'assinatura' }); }
    }
    setTimeout(voltarFocoGrade, 0);
  };
  /* ---------- v0.6.3: imagem e botão que leva a outra aba ---------- */
  const abrirObjeto = (o) => {
    /* v0.6.6 (Grok): aba travada: forma, imagem, botão e gráfico não abrem a janela de mudar (o link da forma continua funcionando) */
    if (!PR.pode(aba, 'objects') && !somenteLeitura) { setObjSel(o.id); cx.avisar('Esta aba está protegida: formas, imagens, gráficos e assinaturas não mudam. Para mexer, desproteja a aba em Revisão › Proteger planilha.', { ic: 'cadeado' }); return; }
    if (!somenteLeitura && abrirObjetoEspecial(o, { c, aba, cx, objs, gravarObjs, excluir: excluirObjeto })) { setObjSel(o.id); return; } /* v0.6.339 */
    if (o.tipo === 'grafico') abrirGrafico(o);
    else if (o.tipo === 'imagem') { if (somenteLeitura) { avisarLeitura(); return; } setObjSel(o.id); setJanela({ tipo: 'imagem', id: o.id }); }
    else if (o.tipo === 'botao') { if (somenteLeitura) { avisarLeitura(); return; } setObjSel(o.id); setJanela({ tipo: 'botao', id: o.id }); }
    else if (o.tipo === 'forma') { if (somenteLeitura) { avisarLeitura(); return; } setObjSel(o.id); setJanela({ tipo: 'forma', id: o.id }); }
    else abrirAssinatura(o);
  };
  /* v0.6.9.2 (Grok, D-10): a célula "à vista" conta também na parte congelada, e, se a parte que rola não aparece
     (congelado ocupa a tela, como no celular), o objeto entra na primeira célula da parte congelada. */
  const ancoraNova = () => {
    const x = G.xDe(sel.ativa.c), y = G.yDe(sel.ativa.l);
    const aVista = y >= G.hh && y + 4 < G.H && x >= G.hw && x + 4 < G.W
      && (sel.ativa.l < G.cl || y >= G.hh + G.fy) && (sel.ativa.c < G.cc || x >= G.hw + G.fx);
    if (aVista) return { l: sel.ativa.l, c: sel.ativa.c };
    const vivoL = G.H - G.hh - G.fy >= 40, vivoC = G.W - G.hw - G.fx >= 60;
    return { l: vivoL || G.cl === 0 ? Math.max(G.cl, G.l0) + 1 : 0, c: vivoC || G.cc === 0 ? Math.max(G.cc, G.c0) : 0 };
  };
  const campoImagem = useRef(null);
  const imagemAlvo = useRef(null); // id da imagem que vai ser trocada (null = imagem nova)
  const pedirImagem = (trocarId = null) => { imagemAlvo.current = trocarId; if (campoImagem.current) { campoImagem.current.value = ''; campoImagem.current.click(); } };
  const receberImagem = async (ev) => {
    const arq = ev.target.files && ev.target.files[0];
    if (!arq) return;
    try {
      const im = await lerImagem(arq);
      const alvo = imagemAlvo.current && objs.find((o) => o.id === imagemAlvo.current);
      if (alvo) {
        const t = caberImagem(im.w, im.h, alvo.w, alvo.w * im.h / im.w || alvo.h);
        gravarObjs(comObjeto(objs, alvo.id, { corte: undefined, src: im.src, w: Math.max(IMG.W_MIN, Math.round(alvo.w)), h: Math.max(IMG.H_MIN, Math.round(alvo.w * im.h / im.w)) || t.h }), 'Trocar imagem');
        setJanela(null);
        if (im.animada) cx.avisar('Esse GIF é animado: aqui ele fica parado, só com o primeiro quadro.', { ic: 'aviso' });
        return;
      }
      if (objs.length >= MAX_OBJETOS) { cx.avisar(`No máximo ${MAX_OBJETOS} objetos por aba.`, { ic: 'aviso' }); return; }
      const t = caberImagem(im.w, im.h);
      const o = novaImagem({ src: im.src, nome: im.nome, w: t.w, h: t.h }, ancoraNova());
      if (gravarObjs([...objs, o], 'Inserir imagem') !== false) { setObjSel(o.id); cx.avisar(im.animada ? 'Esse GIF é animado: aqui ele fica parado, só com o primeiro quadro. ' + COMO_MOVER() + '.' : 'Imagem inserida. ' + COMO_MOVER() + '; dois cliques mudam o tamanho e o texto.', { ic: im.animada ? 'aviso' : 'imagem' }); }
    } catch (e) {
      cx.avisar(e && e.message ? e.message : 'Não consegui usar essa imagem.', { ic: 'aviso' });
    }
    setTimeout(voltarFocoGrade, 0);
  };
  /* v0.6.5: link de uma forma (como no Excel: um clique vai para a aba ou abre o site) */
  const irAoLink = (lk) => {
    if (!lk) return;
    if (lk.url) { const u = I.urlSegura(lk.url); if (!u) { cx.avisar('Esse endereço não é seguro para abrir.', { ic: 'aviso' }); return; } /* v0.6.296: como no link da célula */ try { window.open(u, '_blank', 'noopener,noreferrer'); } catch { /* sem janela */ } return; }
    if (!lk.aba || !c.abas[lk.aba]) { cx.avisar(lk.abaNome ? `A aba "${lk.abaNome}" não veio do Excel.` : 'A aba desse link foi apagada. Mude a forma (Ctrl + clique) para escolher outra.', { ic: 'aviso' }); return; }
    const p = lk.ref ? lerChave(lk.ref) : null;
    irPara({ abaId: lk.aba, l: p ? p.l : 0, c: p ? p.c : 0 });
  };
  const irAoBotao = (o) => {
    if (!c.abas[o.alvo]) { cx.avisar('A aba desse botão foi apagada. Mude o botão (Ctrl + clique) para escolher outra.', { ic: 'aviso' }); return; }
    const p = o.ref ? lerChave(o.ref) : null;
    irPara({ abaId: o.alvo, l: p ? p.l : 0, c: p ? p.c : 0 });
  };
  const salvarBotao = (id, v) => {
    if (!c.abas[v.alvo]) return 'Escolha a aba para onde o botão leva.';
    if (v.ref && !lerChave(v.ref.toUpperCase())) return 'A célula precisa ser um endereço, como B3.';
    if (id) { gravarObjs(comObjeto(objs, id, { nome: v.nome, alvo: v.alvo, ref: v.ref ? v.ref.toUpperCase() : undefined, cor: v.cor }), 'Mudar o botão'); }
    else {
      if (objs.length >= MAX_OBJETOS) return `No máximo ${MAX_OBJETOS} objetos por aba.`;
      const o = novoBotao(v, ancoraNova());
      if (gravarObjs([...objs, o], 'Inserir botão') === false) return 'Não consegui inserir o botão.';
      setObjSel(o.id);
      cx.avisar('Botão inserido. Clique nele para ir; para mover, arraste.', { ic: 'botao' });
    }
    setJanela(null);
    setTimeout(voltarFocoGrade, 0);
    return null;
  };
  /* ---------- gráficos (v0.6.0) ---------- */
  const temaGrafico = (() => { try { const v = getComputedStyle(document.body).getPropertyValue('--surface').trim(); const m = /^#([0-9a-f]{6})$/i.exec(v); if (!m) return TEMA_CLARO; const n = parseInt(m[1], 16); return ((n >> 16) * 299 + ((n >> 8) & 255) * 587 + (n & 255) * 114) / 1000 > 128 ? TEMA_CLARO : TEMA_ESCURO; } catch { return TEMA_CLARO; } })();
  /** Lê a faixa dos dados ("A1:C20" ou "Resumo!A1:C20") e devolve { d, erro, fx, aba }. */
  /* v0.6.5: texto da célula ligada a uma forma (caixa de texto que mostra o valor da célula) */
  const lerLigadoDe = (idPadrao) => IL.lerLigadoDe(c, motor, idPadrao);
  const lerLigado = lerLigadoDe(abaId);
  const lerDadosGrafico = (texto, porLinhas, abaPadrao = abaId, mostrarOcultos = false) => IL.lerDadosGrafico(c, motor, texto, porLinhas, abaPadrao, mostrarOcultos);
  /** Região em volta da célula ativa (como o Excel faz ao inserir gráfico com uma célula só escolhida). */
  const regiaoAtual = (l0, c0) => {
    /* v0.6.1 (Grok G01): fórmula que dá vazio não conta, senão a região ia até a linha 403 */
    const tem = (l, cc) => { const x = aba.cel[chave(l, cc)]; if (!x) return false; if (x.f !== undefined) { const v = motor.valor(abaId, l, cc); return v != null && v !== ''; } return x.v !== undefined && x.v !== ''; };
    let f = { l1: l0, l2: l0, c1: c0, c2: c0 };
    /* v0.6.285 (Grok 251.5): vai até o fim dos dados. Antes parava em 400 linhas, e filtrar ou ordenar pela seta deixava o resto de fora */
    for (let volta = 0; volta < 400; volta++) {
      let cresceu = false;
      const linhaTem = (l) => { for (let cc = Math.max(0, f.c1 - 1); cc <= f.c2 + 1; cc++) if (tem(l, cc)) return true; return false; };
      const colTem = (cc) => { for (let l = Math.max(0, f.l1 - 1); l <= f.l2 + 1; l++) if (tem(l, cc)) return true; return false; };
      while (f.l1 > 0 && linhaTem(f.l1 - 1)) { f.l1--; cresceu = true; }
      while (linhaTem(f.l2 + 1)) { f.l2++; cresceu = true; }
      while (f.c1 > 0 && colTem(f.c1 - 1)) { f.c1--; cresceu = true; }
      while (f.c2 - f.c1 < 400 && colTem(f.c2 + 1)) { f.c2++; cresceu = true; }
      if (!cresceu) break;
    }
    return f;
  };
  /* ---------- v0.6.7: Painel (aba que junta gráficos, números, textos e tabelas das outras abas) ---------- */
  const painelAtivo = ehPainel(aba);
  const [pecaSel, setPecaSel] = useState(null);
  useEffect(() => { setPecaSel(null); }, [abaId]);
  const pecas = painelAtivo ? aba.painel.pecas : [];
  const gravarPecas = (lista, rotulo) => mudar({ [`conteudo.abas.${abaId}.painel`]: { ...aba.painel, pecas: lista } }, rotulo);
  /** formato da célula quando a conta é só uma célula (=Dados!C40) */
  const nfDaConta = (f) => {
    const m = /^(?:'((?:[^']|'')+)'|([A-Za-z_À-ÿ][\w.À-ÿ]*))!\$?([A-Z]{1,3})\$?(\d+)$/.exec(String(f || '').trim());
    if (!m) return null;
    const nome = (m[1] != null ? m[1].replace(/''/g, "'") : m[2]).toLowerCase();
    const id = c.ordem.find((x) => c.abas[x].nome.toLowerCase() === nome);
    const cl = id && c.abas[id].cel[m[3] + m[4]];
    return cl ? estiloDe(c, cl).nf || null : null;
  };
  const valorDaConta = (f) => {
    if (!f) return null;
    try { const r = motor.previa(paraMostrar(f), abaId, 0, 0); if (r.erro) return { cod: '#ERRO' }; if (r.circular) return { cod: '#CIRC' }; return ehErro(r.valor) ? { cod: r.valor.cod } : r.valor; } catch { return { cod: '#ERRO' }; }
  };
  const numeroDaPeca = (p) => {
    const nf = p.nf || nfDaConta(p.f) || 'General';
    return textoDoNumero({ ...p, nf }, valorDaConta(p.f), p.fc ? valorDaConta(p.fc) : null, (v, f) => { try { return formatar(v, f).t; } catch { return String(v); } });
  };
  const tabelaDaPeca = (p) => {
    const idT = p.aba && c.abas[p.aba] ? p.aba : null;
    if (!idT) return { linhas: [], cab: p.cab };
    const A = c.abas[idT];
    const m = /^([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/.exec(p.fx || '');
    if (!m) return { linhas: [], cab: p.cab };
    const a = lerChave(m[1] + m[2]), b = lerChave((m[3] || m[1]) + (m[4] || m[2]));
    const linhas = [];
    let cortou = false;
    for (let l = Math.min(a.l, b.l); l <= Math.max(a.l, b.l); l++) {
      if (A.ocL && A.ocL[l]) continue;
      if (linhas.length >= 50) { cortou = true; break; }
      const ln = [];
      for (let k = Math.min(a.c, b.c); k <= Math.max(a.c, b.c) && ln.length < 12; k++) {
        if (A.ocC && A.ocC[k]) continue;
        const tc = textoCelula(motor, c, idT, l, k);
        const e = tc.e || {};
        ln.push({ t: tc.t, al: tc.al, b: !!e.b, fundo: /^#[0-9a-f]{6}$/i.test(e.fundo || '') ? e.fundo : null, cor: tc.cor || null });
      }
      linhas.push(ln);
    }
    return { linhas, cab: p.cab !== 0, cortou };
  };
  /* v0.6.8 (Grok): gráfico do Excel leva as cores dele: no tema escuro fica no claro (senão o número escuro do meio do velocímetro sumia) */
  const svgDaPeca = (p, w, h, tema = temaGrafico) => IL.svgDoGraficoDoLivro(c, motor, abaId, p.g, { w, h, tema, temaXl: TEMA_CLARO });
  /** o gráfico copiado para o painel continua lendo a aba de onde veio (o "" das referências vira o id dela) */
  const graficoParaPainel = (g0, abaOrigem) => {
    const g = JSON.parse(JSON.stringify(g0));
    if (g.t === 'excel' && g.plano) {
      for (const r of refsDoPlano(g.plano)) if (r && !r.aba) r.aba = abaOrigem;
      for (const us of g.plano.formas || []) for (const q of (us.f && us.f.partes) || []) if (q.texto && q.texto.ligado && !q.texto.ligado.aba) q.texto.ligado.aba = abaOrigem;
    } else if (g.dados && !g.dados.aba) g.dados.aba = abaOrigem;
    return g;
  };
  const graficosDaPlanilha = () => {
    const out = [];
    for (const id of c.ordem) {
      const A = c.abas[id];
      if (ehPainel(A)) continue;
      for (const o of objetosDaAba(A)) {
        if (o.tipo !== 'grafico') continue;
        let svg = '';
        try { const g = graficoParaPainel(o.g, id); svg = svgDaPeca({ g }, 120, 72); } catch { svg = ''; }
        out.push({ id: o.id, aba: A.nome, abaId: id, titulo: o.g.titulo || (o.g.plano && o.g.plano.titulo && o.g.plano.titulo.texto) || 'Gráfico sem título', svg, g: o.g });
      }
    }
    return out;
  };
  const porPeca = (p, rotulo) => { if (gravarPecas([...pecas, p], rotulo) !== false) setPecaSel(p.id); };
  const adicionarPeca = (t) => {
    if (!painelAtivo) { cx.avisar('Abra uma aba de Painel (Inserir › Painel) para pôr peças.', { ic: 'info' }); return; }
    if (pecas.length >= PAINEL.MAX) { cx.avisar(`No máximo ${PAINEL.MAX} peças por painel.`, { ic: 'aviso' }); return; }
    if (t === 'grafico') { setJanela({ tipo: 'painelGrafico' }); return; }
    setJanela({ tipo: 'peca', p: t === 'texto' ? { t, texto: '', tam: 14, al: 'e' } : { t, cab: 1 } });
  };
  const abrirPeca = (p) => {
    if (!p) { cx.avisar('Escolha uma peça do painel (clique nela).', { ic: 'info' }); return; }
    if (somenteLeitura) { avisarLeitura(); return; }
    if (p.t === 'grafico') { setJanela({ tipo: 'grafico', paraPainel: true, pecaId: p.id }); return; }
    setJanela({ tipo: 'peca', p });
  };
  const excluirPeca = (id) => { const p = pecas.find((q) => q.id === id); if (!p) return; if (gravarPecas(pecas.filter((q) => q.id !== id), 'Excluir ' + NOME_PECA[p.t].toLowerCase() + ' do painel') !== false) setPecaSel(null); };
  const aplicarPeca = (p) => {
    setJanela(null);
    if (p.id) gravarPecas(pecas.map((q) => (q.id === p.id ? p : q)), 'Mudar ' + NOME_PECA[p.t].toLowerCase() + ' do painel');
    else porPeca(novaPeca(p.t, p, pecas), 'Pôr ' + NOME_PECA[p.t].toLowerCase() + ' no painel');
  };
  const aplicarGraficoPainel = (g, jan) => {
    setJanela(null);
    if (jan.pecaId) { gravarPecas(pecas.map((q) => (q.id === jan.pecaId ? { ...q, g } : q)), 'Mudar gráfico do painel'); return; }
    porPeca(novaPeca('grafico', { g }, pecas), 'Pôr gráfico no painel');
  };
  const novoPainel = () => {
    const r = O.novaAba(c, abaId);
    const usados = new Set(c.ordem.map((x) => c.abas[x].nome.toLowerCase()));
    let nome = 'Painel', n = 2;
    while (usados.has(nome.toLowerCase())) nome = 'Painel ' + n++;
    const abaNova = { ...r.mud[`conteudo.abas.${r.id}`], nome, painel: painelVazio() };
    if (mudar({ ...r.mud, [`conteudo.abas.${r.id}`]: abaNova }, 'Novo painel')) { setTimeout(() => trocarAba(r.id), 0); cx.avisar('Painel novo: ponha gráficos, números grandes, textos e tabelas pela aba Painel da faixa.', { ic: 'grafico' }); }
  };
  const contaPainel = {
    mostrar: (f) => paraMostrar(f),
    guardar: (t) => {
      let s = String(t || '').trim();
      if (!s) return { erro: 'Escreva a conta ou a célula (por exemplo =Dados!C40).' };
      if (s[0] === '=') s = s.slice(1);
      try { const f = paraGuardar(s); const v = (() => { try { return motor.previa(s, abaId, 0, 0); } catch { return { erro: true }; } })(); if (v.erro) return { erro: 'Essa conta não está completa ou tem um erro.' }; return { f }; } catch { return { erro: 'Essa conta não está completa ou tem um erro.' }; }
    },
    lerFaixa: (t) => {
      const s = String(t || '').trim().replace(/^=/, '');
      const m = /^(?:'((?:[^']|'')+)'|([^!]+))!\$?([A-Z]{1,3})\$?(\d+)(?::\$?([A-Z]{1,3})\$?(\d+))?$/i.exec(s);
      if (!m) return { erro: 'Escreva a aba e as células, como Dados!A1:C8.' };
      const nome = (m[1] != null ? m[1].replace(/''/g, "'") : m[2]).toLowerCase();
      const id = c.ordem.find((x) => c.abas[x].nome.toLowerCase() === nome);
      if (!id) return { erro: `Não existe a aba "${m[1] || m[2]}".` };
      if (ehPainel(c.abas[id])) return { erro: 'Escolha células de uma aba comum (não de um painel).' };
      const a = (m[3] + m[4]).toUpperCase(), b = m[5] ? (m[5] + m[6]).toUpperCase() : a;
      return { aba: id, fx: a === b ? a : `${a}:${b}` };
    },
    faixaTexto: (p) => (p.aba && c.abas[p.aba] ? nomeAbaNaFormula(c.abas[p.aba].nome) + '!' : '') + p.fx,
  };
  /** PDF do painel: uma página deitada, com as peças em vetor (os gráficos como imagem nítida). */
  const paginaDoPainel = () => {
    const W0 = 1100;
    const col = (W0 - 2 * PAINEL.PAD - PAINEL.GAP * (PAINEL.COLS - 1)) / PAINEL.COLS;
    const ret = (p) => ({ x: PAINEL.PAD + p.x * (col + PAINEL.GAP), y: PAINEL.PAD + p.y * PAINEL.LIN, w: p.w * (col + PAINEL.GAP) - PAINEL.GAP, h: p.h * PAINEL.LIN - PAINEL.GAP });
    const H0 = alturaDoPainel(pecas) * PAINEL.LIN + 2 * PAINEL.PAD;
    const Wp = 841.89, Hp = 595.28, m = 24, topo = 30;
    const k = Math.min((Wp - 2 * m) / W0, (Hp - m - topo - 18) / Math.max(1, H0));
    const ox = m + ((Wp - 2 * m) - W0 * k) / 2, oy = topo;
    const ops = [{ k: 'text', x: m, y: 20, t: aba.nome, size: 13, bold: true, cor: '#1f2d36', anchor: 'start' }, { k: 'rect', x: ox, y: oy, w: W0 * k, h: H0 * k, fill: aba.painel.fundo || '#eef2f5' }];
    for (const p of [...pecas].sort((a, b) => a.y - b.y || a.x - b.x)) {
      const r = ret(p); const x = ox + r.x * k, y = oy + r.y * k, w = r.w * k, h = r.h * k;
      const fundo = p.t === 'texto' ? (p.fundo && p.fundo !== 'nenhum' ? p.fundo : null) : '#ffffff';
      if (fundo) ops.push({ k: 'rect', x, y, w, h, fill: fundo });
      if (p.t !== 'texto') ops.push({ k: 'rectL', x, y, w, h, cor: '#d5dde3', w2: 0.6 });
      const clip = { x, y, w, h };
      if (p.t === 'grafico') ops.push({ k: 'img', x, y, w, h, svg: svgDaPeca(p, Math.round(r.w), Math.round(r.h), TEMA_CLARO), clip });
      else if (p.t === 'numero') {
        const n = numeroDaPeca(p);
        if (p.rotulo) ops.push({ k: 'text', x: x + 10 * k, y: y + 22 * k, t: p.rotulo, size: 11 * k, cor: '#5b6b76', anchor: 'start', clip });
        const tam = Math.max(16, Math.min(56, r.h * 0.36)) * k * 0.75;
        ops.push({ k: 'text', x: x + 10 * k, y: y + h * 0.62, t: n.texto, size: tam, bold: true, cor: n.cor || '#1f2d36', anchor: 'start', clip });
        const extra = [n.comp, textoDaMeta(p.meta)].filter(Boolean).join('   ');
        if (extra) ops.push({ k: 'text', x: x + 10 * k, y: y + h - 10 * k, t: extra.replace('−', '-'), size: 9 * k, cor: '#5b6b76', anchor: 'start', clip });
      } else if (p.t === 'texto') {
        const tam = p.tam * k * 1.0;
        const linhas = String(p.texto || '').split('\n');
        linhas.forEach((ln, i) => ops.push({ k: 'text', x: p.al === 'c' ? x + w / 2 : p.al === 'd' ? x + w - 6 * k : x + 6 * k, y: y + 6 * k + tam * (1.05 + i * 1.25), t: ln, size: tam, bold: !!p.negrito, cor: p.cor || '#1f2d36', anchor: p.al === 'c' ? 'middle' : p.al === 'd' ? 'end' : 'start', clip }));
      } else if (p.t === 'tabela') {
        const tb = tabelaDaPeca(p);
        const nl = tb.linhas.length, nc = Math.max(1, ...tb.linhas.map((l) => l.length));
        const lh = Math.min(18 * k, (h - 8 * k) / Math.max(1, nl)), cw = (w - 8 * k) / nc;
        tb.linhas.forEach((ln, i) => {
          const yy = y + 4 * k + i * lh;
          if (i === 0 && tb.cab) ops.push({ k: 'rect', x: x + 4 * k, y: yy, w: w - 8 * k, h: lh, fill: '#eef2f5' });
          ln.forEach((cl, j) => {
            if (cl.fundo) ops.push({ k: 'rect', x: x + 4 * k + j * cw, y: yy, w: cw, h: lh, fill: cl.fundo });
            const xx = x + 4 * k + j * cw;
            ops.push({ k: 'text', x: cl.al === 'd' ? xx + cw - 3 * k : cl.al === 'c' ? xx + cw / 2 : xx + 3 * k, y: yy + lh * 0.7, t: cl.t, size: Math.max(5, lh * 0.55), bold: cl.b || (i === 0 && tb.cab), cor: cl.cor || '#1f2d36', anchor: cl.al === 'd' ? 'end' : cl.al === 'c' ? 'middle' : 'start', clip: { x: xx, y: yy, w: cw, h: lh } });
          });
          ops.push({ k: 'line', x1: x + 4 * k, y1: yy + lh, x2: x + w - 4 * k, y2: yy + lh, cor: '#e3e8ed', w: 0.4 });
        });
      }
    }
    ops.push({ k: 'text', x: Wp / 2, y: Hp - 10, t: `${ficha.nome || 'Planilha'} · ${aba.nome} · ${new Date().toLocaleDateString('pt-BR')}`, size: 8, cor: '#5b6b76', anchor: 'middle' });
    return { W: Wp, H: Hp, ops, n: 1 };
  };
  const baixarPdfPainel = async (paraImprimir = false) => {
    if (!pecas.length) { cx.avisar('O painel está vazio: ponha peças antes de fazer o PDF.', { ic: 'aviso' }); return; }
    const pg = paginaDoPainel();
    const bytes = pdfDasPaginas([pg], { titulo: `${ficha.nome || 'Planilha'} · ${aba.nome}`, imagens: await imagensDasPaginas([pg]) });
    baixarBytes(bytes, `${nomeArquivoSaida()} - ${aba.nome.replace(/[\\/:*?"<>|]/g, '_')}.pdf`);
    if (paraImprimir) cx.avisar('O PDF do painel foi baixado: abra e imprima (uma página, deitada).', { ic: 'pdf' });
    else cx.avisar('PDF do painel pronto (uma página).', { ic: 'pdf' });
  };
  /* ---------- Imprimir e PDF (v0.6.0) ---------- */
  /* v0.6.17: as páginas saem de planilha/imprimirLivro.js (sem depender da tela; a Ponte 2 usa o mesmo caminho) */
  const gerarImpressao = (imp, alvo) => IL.gerarImpressao(c, motor, { imp, alvo, abaId, faixa, nomeArquivo: ficha.nome });
  const nomeArquivoSaida = () => String(ficha.nome || 'planilha').replace(/[\\/:*?"<>|]/g, '_');
  /* v0.6.16: o PDF em bytes serve para baixar e para o Cwork (Compartilhar) */
  const pdfDe = async (imp, alvo) => { const r = gerarImpressao(imp, alvo); return { r, bytes: r.paginas.length ? pdfDasPaginas(r.paginas, { titulo: ficha.nome || 'Planilha', imagens: await imagensDasPaginas(r.paginas) }) : null }; };
  const baixarPdf = async (imp, alvo) => {
    const { r, bytes } = await pdfDe(imp, alvo);
    if (!bytes) { cx.avisar(r.aviso || 'Nada para o PDF.', { ic: 'aviso' }); return; }
    baixarBytes(bytes, nomeArquivoSaida() + '.pdf');
    cx.avisar(`PDF pronto: ${r.paginas.length} página${r.paginas.length === 1 ? '' : 's'}.`, { ic: 'pdf' });
  };
  const imprimirPaginas = async (imp, alvo) => {
    const r = gerarImpressao(imp, alvo);
    if (!r.paginas.length) { cx.avisar(r.aviso || 'Nada para imprimir.', { ic: 'aviso' }); return; }
    await IL.imprimirPaginas(r.paginas, nomeArquivoSaida());
  };
  const salvarImp = (imp) => mudar({ [`conteudo.abas.${abaId}.imp`]: impParaGuardar(imp) }, 'Configurar página');
  const mudarImp = (fn, rotulo) => { const atual = normalizarImp(aba.imp); mudar({ [`conteudo.abas.${abaId}.imp`]: impParaGuardar(fn(atual)) }, rotulo); };

  /* v0.6.18 (D-44): o gráfico novo do Excel 2016 (cascata, funil...) ainda não se edita aqui; move, muda de tamanho, apaga e volta igual */
  const avisarCx = () => cx.avisar('O Mapa do Excel (de países e estados) acompanha as células, mas ainda não se edita aqui: dá para mover, mudar o tamanho e apagar. Ao salvar como Excel, ele volta igual.', { ic: 'grafico' }); /* v0.6.247: os outros tipos já se editam */
  const abrirGrafico = (o) => { setObjSel(o.id); if (o.g && o.g.t === 'cx') { if (EDITA_CX.has(o.g.cx.tipo)) setJanela({ tipo: 'graficoCx', id: o.id }); else avisarCx(); return; } setJanela({ tipo: 'grafico', id: o.id }); };
  /* ---------- v0.6.7: aba Gráfico: baixar imagem, duplicar e meus estilos ---------- */
  const svgDoObjGrafico = (o, tema = TEMA_CLARO, k = 1) => IL.svgDoGraficoDoLivro(c, motor, abaId, o.g, { w: o.w, h: o.h, tema, k });
  const baixarImagemGrafico = async (o) => {
    const svg = svgDoObjGrafico(o);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    try {
      const img = new Image();
      await new Promise((ok, erro) => { img.onload = ok; img.onerror = erro; img.src = url; });
      const f = 2, cv = document.createElement('canvas');
      cv.width = Math.round(o.w * f); cv.height = Math.round(o.h * f);
      const ctx = cv.getContext('2d');
      /* v0.6.8 (Grok): fundo branco embaixo (gráfico sem fundo saía transparente e o ponteiro preto sumia nos visualizadores escuros) */
      ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(img, 0, 0, cv.width, cv.height);
      const blob = await new Promise((ok) => cv.toBlob(ok, 'image/png'));
      const nome = String(o.g.titulo || (o.g.plano && o.g.plano.titulo && o.g.plano.titulo.texto) || 'grafico').replace(/[\\/:*?"<>|\n]/g, '_').slice(0, 80) || 'grafico';
      const u2 = URL.createObjectURL(blob);
      const a = document.createElement('a'); a.href = u2; a.download = nome + '.png';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(u2), 30000);
      cx.avisar(`Imagem do gráfico baixada (${cv.width} × ${cv.height} pontos).`, { ic: 'imagem' });
    } catch { cx.avisar('Não deu para fazer a imagem deste gráfico.', { ic: 'aviso' }); } finally { URL.revokeObjectURL(url); }
  };
  const duplicarGrafico = (o) => {
    const lista = objetosDaAba(c.abas[abaId]);
    if (lista.length >= MAX_OBJETOS) { cx.avisar(`No máximo ${MAX_OBJETOS} objetos por aba.`, { ic: 'aviso' }); return; }
    const novo = { ...JSON.parse(JSON.stringify(o)), id: idObjeto(), dx: (o.dx || 0) + 24, dy: (o.dy || 0) + 24 };
    if (gravarObjs([...lista, novo], 'Duplicar gráfico') !== false) { setObjSel(novo.id); cx.avisar('Cópia do gráfico pronta, ligada aos mesmos dados. Arraste para o lugar.', { ic: 'grafico' }); }
  };
  const [modelosGrafico, setModelosGrafico] = useState(() => { try { const v = ler('planilha-modelos-grafico', []); return Array.isArray(v) ? v.slice(0, 8) : []; } catch { return []; } });
  const guardarModelos = (lista) => { setModelosGrafico(lista); try { gravar('planilha-modelos-grafico', lista); } catch { /* fica só nesta sessão */ } };
  const guardarModeloGrafico = (o) => {
    const fx = pacoteDoGrafico(o.g);
    if (!Object.keys(fx).length) { cx.avisar('Este gráfico ainda está no estilo padrão: mude cores ou fundo antes de guardar.', { ic: 'info' }); return; }
    cx.perguntar({
      titulo: 'Guardar estilo como modelo', campo: 'Nome do estilo', valor: 'Meu estilo ' + (modelosGrafico.length + 1), confirmar: 'Guardar',
      /* v0.6.8 (Grok): com os 8 lugares ocupados, avisa qual sai antes de guardar */
      ...(modelosGrafico.length >= 8 ? { texto: `Já há 8 estilos guardados: ao guardar este, o mais antigo ("${modelosGrafico[modelosGrafico.length - 1].nome}") sai da lista (um nome igual troca o de mesmo nome).` } : {}),
      validar: (t) => (String(t || '').trim() ? '' : 'Dê um nome ao estilo.'),
      aoConfirmar: (t) => {
        const m = { id: 'm' + Date.now().toString(36), nome: String(t).trim().slice(0, 40), fx };
        guardarModelos([m, ...modelosGrafico.filter((x) => x.nome.toLowerCase() !== m.nome.toLowerCase())].slice(0, 8));
        cx.avisar(`Estilo "${m.nome}" guardado: aparece em Editar gráfico › Meus estilos (neste aparelho).`, { ic: 'grafico' });
      },
    });
  };
  const novoGraficoJanela = (tipoG, doPainel) => {
    const f = normalFaixa(faixa);
    const refD = typeof doPainel === 'string' ? doPainel : refDaCelula(aba, abaId, f.l1, f.c1), dinG = refD && (chaveDaRef(refD) ? (aba.dins || []).find((d) => d.k === chaveDaRef(refD)) : aba.din);
    if (dinG && dinG.graf && typeof tipoG === 'string' && tipoG.startsWith('cx:')) { setJanela({ tipo: 'graficoCx', id: null, fx: fxDoResumo(refD), faixa: dinG.area, tipoG: tipoG.slice(3) }); return; } /* v0.6.260 */
    if (dinG && dinG.graf) { setJanela({ tipo: 'grafico', id: null, fx: fxDoResumo(refD), faixa: dinG.area, celula: '', tipoG: typeof tipoG === 'string' ? tipoG : '' }); return; } /* v0.6.228: ligado à tabela dinâmica */
    const area = (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1), novoTipo = typeof tipoG === 'string' && tipoG.startsWith('cx:') ? tipoG.slice(3) : '';
    /* v0.6.218 (0.8.17): com a aba toda (ou colunas inteiras) escolhida, como no Excel, o gráfico usa só a parte com dados */
    const u = motor.usado(abaId), grande = (f.l2 - f.l1 + 1) > 5000 || (f.c2 - f.c1 + 1) > 60;
    const alvo = area > 1 ? (grande && u.lMax >= f.l1 && u.cMax >= f.c1 ? { ...f, l2: Math.min(f.l2, u.lMax), c2: Math.min(f.c2, u.cMax) } : f) : regiaoAtual(sel.ativa.l, sel.ativa.c);
    if (novoTipo) { setJanela({ tipo: 'graficoCx', id: null, fx: textoFaixa(alvo), faixa: alvo, tipoG: novoTipo }); return; }
    setJanela({ tipo: 'grafico', id: null, fx: textoFaixa(alvo), faixa: alvo, celula: area === 1 ? textoFaixa(f) : '', tipoG: typeof tipoG === 'string' ? tipoG : '' });
  };
  const aplicarGrafico = (g, janelaG) => {
    const lista = objetosDaAba(c.abas[abaId]);
    const dadosAba = g.dados && g.dados.aba && g.dados.aba !== abaId ? g.dados.aba : '';
    const gg = g.t === 'cx' ? g : g.t === 'excel' ? { ...g, xoAbas: (lista.find((x) => x.id === janelaG.id) || {}).g?.xoAbas } : { ...g, dados: { ...g.dados, aba: dadosAba } };
    if (janelaG.id) { gravarObjs(comObjeto(lista, janelaG.id, { g: gg }), 'Editar gráfico'); return; }
    if (lista.length >= MAX_OBJETOS) { cx.avisar(`No máximo ${MAX_OBJETOS} objetos por aba.`, { ic: 'aviso' }); return; }
    const f = janelaG.faixa || normalFaixa(faixa);
    const reg = regiaoAtual(f.l1, f.c1);
    /* v0.6.1 (Grok G04 e celular): o gráfico nasce inteiro na parte da tela que está à vista.
       Primeiro tenta à direita dos dados; se não cabe, fica no meio da tela (como o Excel). */
    const z = G.z || 1;
    const visL = (G.W - G.hw) / z, visA = (G.H - G.hh) / z;
    let w = Math.round(Math.max(GR.W_MIN, Math.min(GR.W, visL - 24)));
    let h = Math.round(Math.max(GR.H_MIN, Math.min(GR.H, w * GR.H / GR.W, visA - 24)));
    const cabe = (an, ww, hh) => { const xA = G.xDe(an.c) + 6 * z, yA = G.yDe(an.l) + 6 * z; return xA >= G.hw && xA + ww * z <= G.W - 8 && yA >= G.hh && yA + hh * z <= G.H - 4; };
    let ancora = { l: Math.max(G.cl || 0, f.l1, Math.max(G.l0, 0)), c: Math.min(MAX_COL - 1, Math.max(f.c2, reg.c2) + 2) };
    if (!cabe(ancora, w, h)) {
      /* 1) à direita, um pouco menor; 2) embaixo dos dados; 3) no meio da tela */
      const sobra = (G.W - 8 - G.xDe(ancora.c) - 6 * z) / z;
      const embaixo = { l: Math.min(MAX_LIN - 1, Math.max(f.l2, reg.l2) + 2), c: Math.max(G.cc || 0, f.c1, Math.max(G.c0, 0)) };
      if (sobra >= 340 && cabe(ancora, Math.round(sobra), Math.round(sobra * GR.H / GR.W))) { w = Math.round(sobra); h = Math.round(sobra * GR.H / GR.W); }
      else if (cabe(embaixo, w, h)) ancora = embaixo;
      else {
        const x0 = G.hw + (G.fx || 0), y0 = G.hh + (G.fy || 0);
        const cxv = Math.max(x0 + 8, x0 + ((G.W - x0) - w * z) / 2), cyv = Math.max(y0 + 8, y0 + ((G.H - y0) - h * z) / 2);
        ancora = ancoraNoPonto(G, cxv, cyv);
      }
    }
    if ((gg.dados ? ehFxResumo(gg.dados.fx) : ehFxResumo(janelaG.fx)) && janelaG.faixa) { /* v0.6.228: sem cobrir o resumo, os botões de filtro e o painel de campos */
      const a = janelaG.faixa, pn = document.querySelector('.din-painel:not(.cel)'), gr = document.querySelector('.pl-cv'), q = pn && gr && pn.getBoundingClientRect(), b = gr && gr.getBoundingClientRect();
      const cxs = [...[a, ...dinsDaAba(aba).map((d) => d.area).filter(Boolean)].map((a) => ({ x: G.xDe(a.c1), y: G.yDe(a.l1), w: G.xDe(a.c2 + 1) - G.xDe(a.c1), h: G.yDe(a.l2 + 1) - G.yDe(a.l1) })), ...(aba.seg || []).map((s) => retDoObjeto(posDaSeg(aba, s), G)), ...lista.map((x) => retDoObjeto(x, G))];
      if (q && b && b.width) { const e = G.W / b.width; cxs.push({ x: (q.left - b.left) * e, y: 0, w: G.W, h: G.H }); }
      const lv = lugarLivre(cxs, { x: G.hw + 8, y: G.hh + 8, w: G.W - G.hw - 16, h: G.H - G.hh - 16 }, w * z, h * z, 0.45);
      if (lv) { w = Math.round(w * lv.k); h = Math.round(h * lv.k); ancora = ancoraNoPonto(G, lv.x, lv.y); }
    }
    const o = novoGrafico(gg, { ...ancora, w, h });
    const toque = typeof window !== 'undefined' && window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (gravarObjs([...lista, o], 'Inserir gráfico') !== false) { setObjSel(o.id); cx.avisar(toque ? 'Gráfico inserido. Segure o dedo e arraste para mover; puxe o canto para mudar o tamanho; toque duas vezes para editar.' : 'Gráfico inserido. Arraste para mover; puxe o canto para mudar o tamanho; dois cliques para editar.', { ic: 'grafico' }); }
  };

  const toqueObj = useRef(null);
  const aoBaixarObj = (ev, o, modo) => {
    if (ev.pointerType === 'mouse' && ev.button !== 0) return;
    ev.stopPropagation();
    ev.preventDefault();
    /* dois cliques (ou dois toques) no mesmo objeto abrem a janela dele; o dblclick do navegador não chega por causa do arrastar */
    /* v0.6.4: vale a hora em que o clique chegou (ev.timeStamp), não a hora em que o desenho terminou: tela pesada não pode atrasar o segundo clique */
    const agora = ev.timeStamp || Date.now(), ult = toqueObj.current;
    toqueObj.current = { id: o.id, t: agora };
    /* v0.6.5: forma com link (botão do Excel): a parte clicada decide para onde vai */
    let linkP = null;
    if (o.tipo === 'forma' && modo === 'mover') {
      const el = ev.target && ev.target.closest ? ev.target.closest('[data-parte]') : null;
      const k = el ? +el.getAttribute('data-parte') : -1;
      linkP = k >= 0 && o.partes[k] && o.partes[k].link ? o.partes[k].link : null;
    }
    const comoBotao = (o.tipo === 'botao' || !!linkP) && modo === 'mover';
    if (modo === 'mover' && (ev.ctrlKey || ev.metaKey || ev.shiftKey) && ev.pointerType !== 'touch' && (!comoBotao || objSelRef.current)) { const l = [...multi, objSelRef.current].filter(Boolean); toqueObj.current = null; escolherObjs(escolhidos.has(o.id) ? l.filter((q) => q !== o.id && (!o.grp || (objs.find((y) => y.id === q) || {}).grp !== o.grp)) : [...l, o.id]); voltarFocoGrade(); return; } /* v0.6.337: Ctrl (ou Shift) e clique: escolhe mais de um */
    /* v0.6.3: o botão que leva a outra aba vale também para quem só pode ler */
    if (comoBotao && somenteLeitura && ev.pointerType !== 'touch') { if (linkP) irAoLink(linkP); else irAoBotao(o); return; } /* v0.6.28: pelo dedo, só no fim do toque (arrastar rola) */
    if (comoBotao) toqueObj.current = null; // o clique leva à aba: não vale como dois cliques
    if (modo === 'mover' && !comoBotao && ult && ult.id === o.id && agora - ult.t < 450) { toqueObj.current = null; setObjSel(o.id); abrirObjeto(o); return; }
    /* v0.6.28 (Elias: trava de toque acidental no celular): pelo dedo, tocar só escolhe, arrastar rola a planilha e mover pede segurar meio segundo */
    const peloDedo = ev.pointerType === 'touch' && modo === 'mover';
    if (!peloDedo || comoBotao) setObjSel(o.id);
    voltarFocoGrade();
    if (somenteLeitura && !peloDedo) { avisarLeitura(); return; }
    try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* sem captura */ }
    const r = retDoObjeto(o, G);
    const novo = { id: o.id, modo, px: ev.clientX, py: ev.clientY, r0: r, ...r, moveu: false };
    if (comoBotao) {
      if (linkP) novo.link = linkP;
      novo.ctrl = !!(ev.ctrlKey || ev.metaKey);
      /* segurar o dedo (ou Ctrl + clique) só escolhe o botão, para mover ou mudar, sem ir à outra aba */
      novo.pressao = setTimeout(() => { const x = arrObjRef.current; if (x && x.id === o.id && !x.moveu) { arrObjRef.current = { ...x, longo: true }; setObjSel(o.id); if (navigator.vibrate) { try { navigator.vibrate(15); } catch { /* sem vibração */ } } } }, 450);
    }
    if (peloDedo && rolRef.current) { clearTimeout(novo.pressao); novo.botao = comoBotao; novo.dedo = panComEmbalo(rolRef.current); novo.dedo.comecar(ev.clientX, ev.clientY, ev.timeStamp); novo.pressao = setTimeout(() => { const x = arrObjRef.current; if (x && x.id === o.id && !x.rolou && !somenteLeitura) { arrObjRef.current = { ...x, armado: true, longo: true }; setObjSel(o.id); if (navigator.vibrate) { try { navigator.vibrate(15); } catch { /* sem vibração */ } } } }, 450); }
    setArrObj(novo);
  };
  const aoMoverObj = (ev) => {
    let a = arrObjRef.current;
    if (!a) return;
    if (a.dedo && !a.armado) { if (!a.rolou && Math.hypot(ev.clientX - a.px, ev.clientY - a.py) < 6) return; if (!a.rolou) { clearTimeout(a.pressao); a = arrObjRef.current = { ...a, rolou: true }; } a.dedo.mover(ev.clientX, ev.clientY, ev.timeStamp); return; } /* v0.6.28: o dedo rola a planilha */
    const dx = ev.clientX - a.px, dy = ev.clientY - a.py;
    if (!a.moveu && Math.hypot(dx, dy) < (ev.pointerType === 'touch' ? 6 : 3)) return;
    if (a.modo === 'mover') setArrObj({ ...a, moveu: true, x: a.r0.x + dx, y: a.r0.y + dy });
    else {
      const o = objs.find((x) => x.id === a.id);
      const mn = o && o.tipo === 'grafico' ? GR : o && o.tipo === 'imagem' ? IMG : o && o.tipo === 'botao' ? BTN : o && o.tipo === 'forma' ? FM : ASN;
      if (o && o.tipo === 'imagem') { const g = ((o.rot || 0) * Math.PI) / 180, w = Math.max(mn.W_MIN * z, a.r0.w + dx * Math.cos(g) + dy * Math.sin(g)); setArrObj({ ...a, moveu: true, w, h: Math.max(mn.H_MIN * z, w * o.h / o.w) }); } // a imagem não estica
      else setArrObj({ ...a, moveu: true, w: Math.max(mn.W_MIN * z, a.r0.w + dx), h: Math.max(mn.H_MIN * z, a.r0.h + dy) });
    }
  };
  const aoSoltarObj = () => {
    const a = arrObjRef.current;
    if (a && a.dedo && !a.armado && (a.rolou || !a.botao)) { setArrObj(null); clearTimeout(a.pressao); if (a.rolou) a.dedo.soltar(); else { setObjSel(a.id); try { if (!somenteLeitura && !localStorage.getItem('vd-dica-mover-obj')) { localStorage.setItem('vd-dica-mover-obj', '1'); cx.avisar('Para mover no celular, segure o dedo meio segundo e arraste.', { ic: 'mao' }); } } catch { /* sem armazenamento */ } } return; } /* v0.6.28 */
    setArrObj(null);
    if (a && a.pressao) { clearTimeout(a.pressao); }
    const oBotao = a && objs.find((x) => x.id === a.id);
    if (a && !a.moveu && oBotao && oBotao.tipo === 'botao' && !a.ctrl && !a.longo) { irAoBotao(oBotao); return; }
    if (a && !a.moveu && a.link && !a.ctrl && !a.longo) { irAoLink(a.link); return; }
    if (!a || !a.moveu) return;
    const o = objs.find((x) => x.id === a.id);
    if (!o) return;
    const nomeDo = { grafico: 'gráfico', imagem: 'imagem', botao: 'botão', forma: 'forma' }[o.tipo] || 'assinatura';
    if (a.modo === 'mover') {
      /* o canto de cima à esquerda decide a célula; fora da área das células, volta para a borda */
      const an = ancoraDoSolto(G, o, a.x, a.y);
      let lista = comObjeto(objs, o.id, an);
      /* v0.6.8: grupo do Excel com gráfico dentro (velocímetro sobre o painel): o gráfico vai junto, e os dois continuam
         voltando juntos para o Excel */
      if (o.tipo === 'forma' && o.grTok) {
        const ddx = a.x - a.r0.x, ddy = a.y - a.r0.y;
        const p0 = (x) => [x.l, x.c, x.dx, x.dy, x.w, x.h];
        const igual0 = (x, q) => Array.isArray(q) && p0(x).every((v, i) => Math.abs(v - q[i]) < 1.5);
        const nf = lista.find((x) => x.id === o.id);
        const juntos = o.grP0 && objs.filter((x) => x.tipo === 'grafico' && x.noGrupo && x.noGrupo.tok === o.grTok);
        for (const gq of juntos || []) {
          const rg = retDoObjeto(gq, G);
          const an2 = ancoraNoPonto(G, Math.max(G.hw + 1, rg.x + ddx), Math.max(G.hh + 1, rg.y + ddy));
          const estava = igual0(gq, gq.noGrupo.p0);
          lista = comObjeto(lista, gq.id, { ...an2, ...(estava ? { noGrupo: { ...gq.noGrupo, p0: p0({ ...gq, ...an2 }) } } : {}) });
        }
        if (nf && igual0(o, o.grP0)) lista = comObjeto(lista, o.id, { grP0: p0(nf) });
      }
      if (escolhidos.has(o.id) && escolhidos.size > 1) { const ex = { linhas, colunas }, q0 = OG.caixa(o, ex), q1 = OG.caixa(lista.find((q) => q.id === o.id), ex); lista = OG.acompanhar(lista, [...escolhidos], o.id, q1.x - q0.x, q1.y - q0.y, ex); } /* v0.6.337: os escolhidos e o grupo andam juntos */
      gravarObjs(lista, escolhidos.has(o.id) && escolhidos.size > 1 ? `Mover ${escolhidos.size} objetos` : 'Mover ' + nomeDo);
    } else gravarObjs(comObjeto(objs, o.id, { w: Math.round(a.w / z), h: Math.round(a.h / z) }), 'Mudar o tamanho d' + (nomeDo === 'imagem' || nomeDo === 'forma' ? 'a ' : 'o ') + nomeDo);
  };
  const cancelar = () => {
    const e = editRef.current;
    flushSync(() => setEdit(null));
    voltarFocoGrade();
    if (e && e.abaId !== abaId) trocarAba(e.abaId, true);
  };
  /* v0.6.277: com a célula aberta e o foco perdido (um clique na faixa, num botão), o Esc não cancelava e a letra digitada sumia */
  const cancelarRef = useRef(null); cancelarRef.current = cancelar;
  useEffect(() => {
    if (!edit) return undefined;
    const f = (ev) => {
      const a = document.activeElement; if (ev.defaultPrevented || (a && a.matches('input, textarea, select, [contenteditable=true]')) || document.querySelector('.janela, .paleta, .rb-lista, .pl-menu, .menu-pop, .ef-lista')) return;
      if (ev.key === 'Escape') { ev.preventDefault(); cancelarRef.current(); } else if (ev.key.length === 1 && ev.key !== ' ' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) { const c = (editRef.current && editRef.current.onde === 'barra' ? campoBarra : campoCel).current; if (c) c.focar(); }
    };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f);
  }, [!edit]); // eslint-disable-line react-hooks/exhaustive-deps

  /* contexto da fórmula sendo digitada (para a ajuda) */
  const ehFormula = edit && edit.texto.startsWith('=');
  const ctxCursor = ehFormula ? contextoNoCursor(edit.texto.slice(1), Math.max(0, edit.cursor - 1)) : null;
  const tituloCols = useMemo(() => {
    const out = new Map();
    const cab = linhaCabecalho(aba, motor, abaId);
    if (cab < 0) return { cab, mapa: out };
    for (const col of cheias.porLin.get(cab) || []) {
      const v = motor.valor(abaId, cab, col);
      if (typeof v === 'string' && v.trim()) out.set(col, v.trim());
    }
    return { cab, mapa: out };
  }, [aba, motor, abaId, cheias]); // eslint-disable-line react-hooks/exhaustive-deps
  const listaNomes = useMemo(() => Object.values(c.nomes || {}).map((n) => ({ n: n.n, mostra: paraMostrar(n.ref) })), [c.nomes]);
  const listaColunas = useMemo(() => {
    const l = edit ? edit.l : sel.ativa.l;
    return [...tituloCols.mapa.entries()].map(([col, titulo]) => ({ titulo, letra: letraCol(col), ref: letraCol(col) + (l > tituloCols.cab ? l + 1 : tituloCols.cab + 2) }));
  }, [tituloCols, edit, sel.ativa.l]);
  /* sugestão de texto que já existe na coluna (como o Excel): Enter ou Tab aceita, apagar recusa */
  const autoTexto = useMemo(() => {
    if (!edit || ehFormula || edit.modo !== 'entrar' || edit.semAuto || !edit.texto || edit.cursor !== edit.texto.length || /^[\d.,%R$\s/-]+$/.test(edit.texto)) return '';
    const q = edit.texto.toLowerCase(); /* v0.6.235: toLowerCase simples (em português dá o mesmo): com o idioma na mão, eram 5 mil consultas por tecla */
    const achados = new Map();
    const lista = (cheias.porCol.get(edit.c) || []).slice(0, 5000);
    for (const l of lista) {
      if (l === edit.l) continue;
      const v = motor.valor(edit.abaId, l, edit.c);
      if (typeof v !== 'string' || v.length <= edit.texto.length) continue;
      const k = v.toLowerCase();
      if (k.startsWith(q)) achados.set(k, v);
      if (achados.size > 1) return '';
    }
    if (achados.size !== 1) return '';
    const v = [...achados.values()][0];
    return edit.texto + v.slice(edit.texto.length);
  }, [edit && edit.texto, edit && edit.semAuto, edit && edit.cursor, ehFormula, cheias, aba]); // eslint-disable-line react-hooks/exhaustive-deps
  autoTextoRef.current = autoTexto;
  const sugest = ehFormula && !semSug && ctxCursor && ctxCursor.prefixo ? sugestoes(ctxCursor.prefixo, { nomes: listaNomes, colunas: listaColunas }) : [];
  const problemas = ehFormula && edit.texto.length > 1 ? diagnosticar(edit.texto.slice(1), { nomes: nomesDefinidos, abas: nomesAbas })
    .filter((p) => edit.mostrarErros || !(p.f >= edit.cursor - 1 && p.i <= edit.cursor - 1 && /não é célula|não existe|Falta um|Não entendi|terminou/.test(p.msg)) || p.nivel === 'dica') : [];
  const previa = useMemo(() => {
    if (!ehFormula || edit.texto.length < 2) return '';
    /* conta ainda incompleta (faltam partes, parêntese aberto, texto sem aspas): não mostra prévia de erro */
    if (diagnosticar(edit.texto.slice(1), { nomes: nomesDefinidos, abas: nomesAbas }).some((p) => p.nivel === 'erro')) return '';
    /* função real do Excel que ainda falta aqui: a grafia está certa, então não fala em "confira a grafia" */
    if (funcoesQueFaltam(edit.texto.slice(1)).length) return '#NOME? por enquanto. Pode gravar sem medo: a fórmula fica guardada e funciona quando abrir no Excel.';
    const r = motor.previa(edit.texto.slice(1), edit.abaId, edit.l, edit.c);
    if (r.erro) return '';
    if (r.circular) return '0 (conta circular: a célula usa ela mesma)';
    const est = estiloDe(c, c.abas[edit.abaId] && c.abas[edit.abaId].cel[chave(edit.l, edit.c)]);
    const t = formatar(r.valor, est.nf).t;
    return (t === '' ? '(vazio)' : t) + (r.matriz ? `  · derrama em ${r.matriz.linhas} × ${r.matriz.colunas} células` : '') + (ehErro(r.valor) ? ' — ' + (ERRO_EXPLICA[r.valor.cod] || '') : '');
  }, [ehFormula, edit && edit.texto, motor]); // eslint-disable-line react-hooks/exhaustive-deps
  const refsDaFormula = useMemo(() => {
    if (!ehFormula) return SEM_REFS;
    const { refs } = pedacosColoridos(edit.texto.slice(1));
    return refs.filter((r) => (r.aba == null ? edit.abaId === abaId : r.ate != null ? abasEntre(c.ordem, motor.abaId(r.aba), motor.abaId(r.ate)).includes(abaId) : c.abas[abaId].nome.toLowerCase() === String(r.aba).toLowerCase()))
      .map((r) => ({ ...(r.t === 'ref' ? { l1: r.l, c1: r.c, l2: r.l, c2: r.c } : normalFaixa(r)), cor: r.cor }))
      .map((r) => ({ ...r, l2: Math.min(r.l2, Math.max(r.l1, usado.lMax + 1, G.l1)), c2: Math.min(r.c2, Math.max(r.c1, usado.cMax + 1, G.c1)) }));
  }, [ehFormula, edit && edit.texto, abaId, c.abas, usado, G.l1, G.c1]); // eslint-disable-line react-hooks/exhaustive-deps
  const etiquetas = useMemo(() => {
    if (!ehFormula) return [];
    const out = [];
    const vistos = new Set();
    for (const t of tokenizar(edit.texto.slice(1), 'pt')) {
      if (t.t !== 'ref' || t.v.aba != null) continue;
      const titulo = tituloCols.mapa.get(t.v.c);
      const k = letraCol(t.v.c) + (t.v.l + 1);
      if (!titulo || t.v.l <= tituloCols.cab || vistos.has(k)) continue;
      vistos.add(k);
      out.push({ ref: k, titulo, cor: CORES_REF[out.length % CORES_REF.length] });
    }
    return out;
  }, [ehFormula, edit && edit.texto, tituloCols]); // eslint-disable-line react-hooks/exhaustive-deps

  /* v0.6.311: a célula com pedaços de outra letra: o texto muda, a letra do resto fica; com desfazer próprio (o do navegador não sabe da letra) */
  const comRt = (e, texto) => { if (!e.hist) return {}; const d = texto.length - e.texto.length, junto = Math.abs(d) === 1 && e.histD === d && e.histCur === e.cursor && Date.now() - (e.histEm || 0) < 700 && texto.split('\n').length === e.texto.split('\n').length; return { rt: e.rt && !texto.startsWith('=') ? rtDepois(e.rt, texto) : null, hist: junto ? e.hist : [...e.hist, { texto: e.texto, rt: e.rt, cursor: e.cursor }].slice(-200), refaz: [], histEm: Date.now(), histD: d, histCur: e.cursor + d }; };
  const voltarNoCampo = (de, para) => { const e = editRef.current, x = e.hist && e[de][e[de].length - 1]; if (!x) return false; const cur = Math.min(x.cursor, x.texto.length); selEd.current = [cur, cur]; setEdit({ ...e, texto: x.texto, rt: x.rt, cursor: cur, aponta: null, histEm: 0, [de]: e[de].slice(0, -1), [para]: [...e[para], { texto: e.texto, rt: e.rt, cursor: e.cursor }] }); return true; };
  const trechoEd = () => { const e = editRef.current; if (!e || !e.texto || e.texto.startsWith('=')) return null; const q = (e.onde === 'barra' ? campoBarra : campoCel).current, el = q && q.el(), [a, z] = el && typeof el.selectionStart === 'number' ? [el.selectionStart, el.selectionEnd] : selEd.current; return z > a && z <= e.texto.length ? { e, a, z, est: estiloDe(c, c.abas[e.abaId] && c.abas[e.abaId].cel[chave(e.l, e.c)]) } : null; };
  const estilosTrecho = () => { const t = trechoEd(); return t && estilosNoTrecho(t.e.texto, t.e.rt, t.a, t.z, t.est); };
  const letraDoTrecho = () => { const l = estilosTrecho(); return l ? JSON.stringify(['b', 'i', 'u', 'st', 'tam', 'fonte'].map((k) => (l.every((e) => e[k] === l[0][k]) ? l[0][k] : null))) : ''; }; /* a faixa acende os botões do trecho */
  /* true = resolveu no trecho escolhido */
  const formatarTrecho = (fn) => {
    const t = trechoEd(); if (!t) return false; const { e, a, z, est } = t, rt = rtNoTrecho(e.texto, e.rt, a, z, est, fn, c.fonteBase || 'Calibri'); if (!rt) return false; const lido = lerEntrada(e.texto, est.nf || 'General');
    if (typeof lido.v !== 'string') { cx.avisar('Número e data têm uma letra só na célula inteira, como no Excel.', { ic: 'info' }); return true; }
    setEdit({ ...e, rt, rtNovo: true, hist: [...(e.hist || []), { texto: e.texto, rt: e.rt || null, cursor: e.cursor }], refaz: [], histEm: 0, modo: 'editar' }); setTimeout(() => { const r = (e.onde === 'barra' ? campoBarra : campoCel).current; if (r) { r.focar(); const q = r.el(); if (q && !(q.selectionStart === a && q.selectionEnd === z)) q.setSelectionRange(a, z); selEd.current = [a, z]; } }, 0); return true;
  };
  const mudarTexto = (texto, cursor, soCursor) => {
    const e = editRef.current;
    if (!e) return;
    if (soCursor) { if (e.cursor !== cursor) setEdit({ ...e, cursor }); return; }
    setSemSug(false); setSelSug(0); selEd.current = [cursor, cursor];
    setEdit({ ...e, ...comRt(e, texto), texto, cursor, aponta: null, mostrarErros: false, semAuto: e.semAuto || texto.length < e.texto.length });
  };

  const inserirNoCursor = (txt) => {
    const e = editRef.current;
    if (!e) { comecarEdicao({ texto: txt, modo: 'entrar' }); return; }
    const t = e.texto.slice(0, e.cursor) + txt + e.texto.slice(e.cursor);
    selEd.current = [e.cursor + txt.length, e.cursor + txt.length]; setEdit({ ...e, ...comRt(e, t), texto: t, cursor: e.cursor + txt.length, aponta: null });
    setTimeout(() => { const r = (e.onde === 'barra' ? campoBarra : campoCel).current; if (r) r.focar(); }, 0);
  };

  const escolherSugestao = (s) => {
    const e = editRef.current;
    if (!e || !ctxCursor) return;
    const p = ctxCursor.prefixo;
    const ini = e.cursor - p.length;
    let ins = s.inserir;
    let fim = e.cursor;
    if (s.tipo === 'fn' && e.texto[fim] === '(') ins = ins.slice(0, -1);
    const t = e.texto.slice(0, ini) + ins + e.texto.slice(fim);
    setEdit({ ...e, texto: t, cursor: ini + ins.length, aponta: null });
    setSelSug(0);
  };

  /** Modo "apontar": clicar ou usar as setas durante a fórmula insere a referência (como no Excel). */
  const podeApontar = (e) => {
    if (!e || !e.texto.startsWith('=')) return false;
    if (e.aponta) return true;
    const ctxc = contextoNoCursor(e.texto.slice(1), Math.max(0, e.cursor - 1));
    return ctxc.esperaValor && !ctxc.dentroTexto && e.cursor === e.texto.length ? true : ctxc.esperaValor && !ctxc.dentroTexto;
  };
  const textoRefPara = (f, abaDoClique) => {
    const e = editRef.current;
    if (e.ateAba && c.abas[e.ateAba] && e.ateAba !== abaDoClique) { /* v0.6.258: Shift + clique em outra aba: Jan:Dez!C1 */
      const [a, b] = c.ordem.indexOf(e.ateAba) < c.ordem.indexOf(abaDoClique) ? [e.ateAba, abaDoClique] : [abaDoClique, e.ateAba], x = normalFaixa(f);
      return refTexto({ aba: c.abas[a].nome, ate: c.abas[b].nome, ...(x.l1 === x.l2 && x.c1 === x.c2 ? { t: 'ref', l: x.l1, c: x.c1 } : { t: 'area', tipo: 'cel', ...x }) });
    }
    const pref = abaDoClique !== e.abaId ? nomeAbaNaFormula(c.abas[abaDoClique].nome) + '!' : '';
    return pref + textoFaixa(normalFaixa(f));
  };
  const juntarAbas = (id) => { const e = editRef.current; if (!e) return; const n = { ...e, onde: 'barra', ateAba: id }; editRef.current = n; setEdit(n); if (n.aponta && n.aponta.ponta) { const { ancora: a, ponta: p } = n.aponta; apontar({ l1: a.l, c1: a.c, l2: p.l, c2: p.c }); } };
  const apontar = (f, abaDoClique = abaId) => {
    const e = editRef.current;
    if (!e) return;
    const txt = textoRefPara(f, abaDoClique);
    const ini = e.aponta ? e.aponta.i : e.cursor;
    const fim = e.aponta ? e.aponta.f : e.cursor;
    const t = e.texto.slice(0, ini) + txt + e.texto.slice(fim);
    setEdit({ ...e, texto: t, cursor: ini + txt.length, aponta: { i: ini, f: ini + txt.length, ancora: e.aponta && e.aponta.ancora ? e.aponta.ancora : { l: f.l1, c: f.c1 }, ponta: { l: f.l2, c: f.c2 } } });
  };

  /* ---------- teclado ---------- */
  const teclaEdicao = (ev) => {
    const e = editRef.current;
    if (!e) return;
    const ctrl = ev.ctrlKey || ev.metaKey;
    if (sugest.length) {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); setSelSug((s) => (s + 1) % sugest.length); return; }
      if (ev.key === 'ArrowUp') { ev.preventDefault(); setSelSug((s) => (s - 1 + sugest.length) % sugest.length); return; }
      if (ev.key === 'Tab' || (ev.key === 'Enter' && !ev.altKey && !ctrl)) { ev.preventDefault(); escolherSugestao(sugest[Math.min(selSug, sugest.length - 1)]); return; }
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); setSemSug(true); return; }
    }
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); cancelar(); return; }
    if (ev.key === 'Enter' && ev.altKey) { ev.preventDefault(); inserirNoCursor('\n'); return; }
    if (ev.key === 'Enter') { ev.preventDefault(); confirmar(ctrl ? null : [ev.shiftKey ? -1 : 1, 0], { preencherTudo: ctrl && contaCelulas(sel.faixas) > 1 }); return; }
    if (ev.key === 'Tab') { ev.preventDefault(); confirmar([0, ev.shiftKey ? -1 : 1], { tab: true }); return; }
    if (ev.key === 'F4' && e.texto.startsWith('=')) { ev.preventDefault(); alternarCifrao(); return; }
    if (ev.key === 'F2') { ev.preventDefault(); setEdit({ ...e, modo: e.modo === 'editar' ? 'entrar' : 'editar' }); return; }
    const setas = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (setas[ev.key] && e.modo === 'entrar') {
      const [dl, dc] = setas[ev.key];
      if (podeApontar(e)) {
        ev.preventDefault();
        const ponta = e.aponta ? e.aponta.ponta : { l: e.l, c: e.c };
        const nl = Math.max(0, Math.min(MAX_LIN - 1, ponta.l + dl)), nc = Math.max(0, Math.min(MAX_COL - 1, ponta.c + dc));
        const anc = ev.shiftKey && e.aponta ? e.aponta.ancora : { l: nl, c: nc };
        apontar({ l1: anc.l, c1: anc.c, l2: nl, c2: nc });
        if (e.aponta) editRef.current.aponta.ancora = anc;
        mostrarCelula(nl, nc);
        return;
      }
      if (!e.texto.startsWith('=')) { ev.preventDefault(); confirmar([dl, dc]); }
    }
    if (ctrl && trechoEd()) { const at = atalhoDe(ev); if (/^formatar\.(negrito|italico|sublinhado|tachado)$/.test(at || '')) { ev.preventDefault(); ev.stopPropagation(); alternarEstilo({ negrito: 'b', italico: 'i', sublinhado: 'u', tachado: 'st' }[at.slice(9)], ''); return; } } /* v0.6.311 */
    if (ctrl && !ev.altKey && e.hist && /^[zy]$/i.test(ev.key) && voltarNoCampo(/z/i.test(ev.key) && !ev.shiftKey ? 'hist' : 'refaz', /z/i.test(ev.key) && !ev.shiftKey ? 'refaz' : 'hist')) { ev.preventDefault(); ev.stopPropagation(); return; }
    if (ctrl && ev.key.toLowerCase() === 'z' && e.texto === e.original && !e.rtNovo) { ev.preventDefault(); cancelar(); cx.executar('editar.desfazer'); }
  };

  /** F4: troca A1 → $A$1 → A$1 → $A1 → A1 na referência onde está o cursor. */
  const alternarCifrao = () => {
    const e = editRef.current;
    const tk = tokenizar(e.texto.slice(1), 'pt');
    const pos = e.cursor - 1;
    const t = tk.find((x) => (x.t === 'ref' || x.t === 'area') && pos >= x.i && pos <= x.f) || [...tk].reverse().find((x) => (x.t === 'ref' || x.t === 'area') && x.f <= pos);
    if (!t) return;
    const ciclo = (al, ac) => (!al && !ac ? [true, true] : al && ac ? [true, false] : al && !ac ? [false, true] : [false, false]);
    const v = { ...t.v };
    if (v.t === 'ref') { const [a, b] = ciclo(v.al, v.ac); v.al = a; v.ac = b; }
    else { const [a, b] = ciclo(v.al1, v.ac1); v.al1 = a; v.ac1 = b; v.al2 = a; v.ac2 = b; }
    const novo = refTexto(v);
    const texto = '=' + e.texto.slice(1, t.i + 1) + novo + e.texto.slice(t.f + 1);
    setEdit({ ...e, texto, cursor: t.i + 1 + novo.length, aponta: null });
  };

  const teclaGrade = (ev) => {
    if (editRef.current) return;
    const ctrl = ev.ctrlKey || ev.metaKey;
    const k = ev.key;
    /* assinatura escolhida: Delete exclui, Enter edita, Esc solta; qualquer outra tecla volta para as células */
    if (objSelRef.current) {
      const o = objs.find((x) => x.id === objSelRef.current);
      if (o && (k === 'Delete' || k === 'Backspace')) { ev.preventDefault(); excluirObjeto(o); return; }
      if (o && (k === 'Enter' || k === 'F2')) { ev.preventDefault(); abrirObjeto(o); return; }
      if (k === 'Escape') { setObjSel(null); return; }
      if (ctrl && !ev.shiftKey && !ev.altKey && k.toLowerCase() === 'd' && !somenteLeitura) { ev.preventDefault(); CO.duplicarEscolhidos(tObj()); return; } /* v0.6.341 */
      if (o && teclaDoObjeto(ev, { objs, escolhidos, atual: o.id, ex: { linhas, colunas }, somenteLeitura, gravarObjs: (l, r, op) => mudar(mudancaObjetos(abaId, l), r, 'editou', op), escolherObjs, mostrar: (q) => mostrarCelula(q.l, q.c) })) { ev.preventDefault(); return; } /* v0.6.342 */
      if (!ctrl && k.length > 1 && k !== 'Shift' && k !== 'Control' && k !== 'Alt' && k !== 'Meta') setObjSel(null);
    }
    if (k === 'ArrowDown' && ev.altKey && listaDaCelula(aba, sel.ativa.l, sel.ativa.c)) { ev.preventDefault(); abrirLista(); return; }
    if (k === 'F2' && ev.shiftKey && !somenteLeitura) { ev.preventDefault(); setJanela({ tipo: 'comentario', l: sel.ativa.l, c: sel.ativa.c }); return; }
    if (k === 'Escape' && estende.current) { porEstende(false); return; } /* v0.6.342 */
    if (teclaDaGrade(ev, { sel, faixa: normalFaixa(faixa), cl, cc0, usado, ponta: faixaPonta, andar, selecionar, setSel, mostrarCelula, motor, abaId, trata, avisar: cx.avisar, estende, aoEstender: porEstende, paginaCol: () => Math.max(1, Math.floor((tam.W - G.hw) / ((largPadrao(aba) || 64) * z)) - 1), irParaFaixas: (r) => { if (r.abaId !== abaId) { irPara({ abaId: r.abaId, ...r.faixas[0] }); return; } voltar.current.push({ abaId, sel }); setSel({ ativa: { l: r.faixas[0].l1, c: r.faixas[0].c1 }, faixas: r.faixas }); mostrarCelula(r.faixas[0].l1, r.faixas[0].c1); } })) { ev.preventDefault(); return; }
    const setas = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] };
    if (setas[k] && !(ev.altKey && ev.shiftKey && (k === 'ArrowLeft' || k === 'ArrowRight'))) { ev.preventDefault(); andar(setas[k][0], setas[k][1], { estender: ev.shiftKey || estende.current, pular: ctrl }); return; } /* v0.6.37: Shift+Alt+→/← agrupa (atalhos.js) */
    if (k === 'Tab') { ev.preventDefault(); andarTecla(0, ev.shiftKey ? -1 : 1, true); return; }
    if (k === 'Enter') { ev.preventDefault(); andarTecla(ev.shiftKey ? -1 : 1, 0); return; }
    if (k === 'PageDown' || k === 'PageUp') {
      ev.preventDefault();
      if (ctrl) { trocarAbaVizinha(k === 'PageDown' ? 1 : -1); return; }
      const n = Math.max(1, Math.floor((tam.H - G.hh) / (altPadrao(aba) * z)) - 1);
      andar(k === 'PageDown' ? n : -n, 0, { estender: ev.shiftKey || estende.current });
      return;
    }
    if (k === 'Home') { ev.preventDefault(); if (ctrl) selecionar(cl, cc0); else selecionar(sel.ativa.l, cc0); return; }
    if (k === 'End' && ctrl) { ev.preventDefault(); selecionar(Math.max(0, usado.lMax), Math.max(0, usado.cMax)); return; }
    if (k === 'F2') { ev.preventDefault(); comecarEdicao({ modo: 'editar' }); return; }
    if (k === 'F9') { ev.preventDefault(); trata(ev.shiftKey ? 'formula.calcularPlanilha' : 'formula.calcularAgora'); return; } if (k === ' ' && !ctrl && !ev.shiftKey && !ev.altKey && marcarCaixas(sel.faixas.map(normalFaixa))) { ev.preventDefault(); return; } /* v0.6.333: a barra de espaço marca a Caixa de Seleção */ /* v0.6.196 (R51) */
    if ((ev.ctrlKey || ev.metaKey) && !ev.shiftKey && k === '`') { ev.preventDefault(); trata('formula.mostrarFormulas'); return; } /* Ctrl+` (acento grave), como no Excel; Ctrl+' continua copiando a fórmula de cima */
    if (k === 'Delete') { ev.preventDefault(); if (somenteLeitura) avisarLeitura(); else apagar(); return; }
    if (k === 'Backspace') { ev.preventDefault(); if (somenteLeitura) avisarLeitura(); else comecarEdicao({ texto: '', modo: 'entrar' }); return; }
    if (k === 'Escape') { if (probAberto) { setProbAberto(false); return; } setCopia(null); setPincel(null); return; }
    const at = atalhoDe(ev); /* v0.6.23: atalhos do Excel em português (src/planilha/atalhos.js) */
    if (at) { ev.preventDefault(); fazerAtalho(at, atalhoCtx()); return; }
    if (ev.key === ' ' && ev.shiftKey && !ctrl) { ev.preventDefault(); setSel({ ativa: sel.ativa, faixas: [{ l1: faixa.l1, c1: 0, l2: faixa.l2, c2: MAX_COL - 1 }] }); return; }
    if (ev.key === ' ' && ctrl) { ev.preventDefault(); setSel({ ativa: sel.ativa, faixas: [{ l1: 0, c1: faixa.c1, l2: MAX_LIN - 1, c2: faixa.c2 }] }); return; }
    if (ev.altKey && ev.key === 'ArrowLeft') return;
    if (ctrl) return; /* v0.6.23: os atalhos com Ctrl estão em atalhos.js (lista do Excel em português) */
  };

  const atalhoCtx = () => ({ trata, executar: cx.executar, avisar: cx.avisar, agora: inserirAgora, faixa: () => normalFaixa(faixa), maxLin: MAX_LIN, maxCol: MAX_COL,
    tudo: () => setSel({ ativa: sel.ativa, faixas: [{ l1: 0, c1: 0, l2: MAX_LIN - 1, c2: MAX_COL - 1 }] }), regiao: () => setSel({ ativa: sel.ativa, faixas: [regiaoAtual(sel.ativa.l, sel.ativa.c)] }),
    formulaDeCima: () => { if (somenteLeitura) cx.avisar('Seu perfil não permite esta ação.', { ic: 'aviso' }); else if (sel.ativa.l) comecarEdicao({ texto: textoParaEditar(aba.cel[chave(sel.ativa.l - 1, sel.ativa.c)], {}) }); },
    bordas: (tipo, nome) => bordear(tipo, nome), zoom: (d) => setZ((v) => Math.max(Z_MIN, Math.min(Z_MAX, Math.round((v + d) * 10) / 10))) });
  const inserirAgora = (tipo) => {
    if (somenteLeitura) return;
    const v = tipo === 'data' ? serialHoje() : serialAgora() - serialHoje();
    const nf = tipo === 'data' ? 'dd/mm/yyyy' : 'hh:mm';
    if (editRef.current) { inserirNoCursor(formatar(v, nf).t); return; }
    const lote = new O.Lote(c);
    const k = chave(sel.ativa.l, sel.ativa.c);
    const atual = aba.cel[k] || {};
    const est = estiloDe(c, atual);
    const nova = { ...atual, v };
    delete nova.f;
    const s = lote.estilo({ ...est, nf: est.nf && !/^general$/i.test(est.nf) ? est.nf : nf });
    if (s) nova.s = s;
    lote.por(abaId, k, nova);
    aplicarLote(lote, tipo === 'data' ? 'Data de hoje' : 'Hora de agora');
  };

  const trocarAbaVizinha = (d) => {
    const vis = c.ordem.filter((id) => !c.abas[id].oculta);
    const i = vis.indexOf(abaId);
    const j = Math.max(0, Math.min(vis.length - 1, i + d));
    if (vis[j] !== abaId) trocarAba(vis[j]);
  };

  /* Alt+← volta para onde estava antes do "Ir para" */
  useEffect(() => {
    const f = (ev) => {
      if (ev.altKey && ev.key === 'ArrowLeft' && !editRef.current && voltar.current.length) {
        ev.preventDefault();
        const v = voltar.current.pop();
        if (v.abaId !== abaId) trocarAba(v.abaId);
        setTimeout(() => { setSelEstado(v.sel); selPorAba.current[v.abaId] = v.sel; mostrarCelula(v.sel.ativa.l, v.sel.ativa.c); }, 0);
      }
    };
    addEventListener('keydown', f);
    return () => removeEventListener('keydown', f);
  }, [abaId, trocarAba, mostrarCelula]);

  /* ---------- conteúdo: apagar, colar, copiar ---------- */
  const noUsado = (n) => Math.min(n, (usado.lMax + 1) * (usado.cMax + 1));
  const ateOUsado = (f) => ({ ...f, l2: f.l2 >= MAX_LIN - 1 && f.l2 - f.l1 > 1000 ? Math.max(f.l1, usado.lMax) : f.l2, c2: f.c2 >= MAX_COL - 1 && f.c2 - f.c1 > 100 ? Math.max(f.c1, usado.cMax) : f.c2 });
  const preencherMuitas = (o0, alvo0, dir, rotulo, fica) => { /* v0.6.317 (D-241): linhas ou colunas inteiras: vai até onde há dados (antes tentava as 16 milhões de células e dava erro) */
    const vert = dir === 'b' || dir === 'c', L = Math.max(usado.lMax, 0), C = Math.max(usado.cMax, 0), o = ateOUsado(o0), alvo = ateOUsado(alvo0); if (vert ? alvo0.l1 > L && alvo.l2 < alvo0.l2 : alvo0.c1 > C && alvo.c2 < alvo0.c2) return; return preencherJa(o, alvo, dir, rotulo, fica); };
  const preencherJa = (o, alvo, dir, rotulo, fica) => mexerEmMuitas({ n: (alvo.l2 - alvo.l1 + 1) * (alvo.c2 - alvo.c1 + 1), fazendo: 'Preenchendo…', feito: 'Preenchido.', rotulo, passos: function* (cc) { return { lote: yield* O.passosPreencher(cc, abaId, o, alvo, dir) }; }, depois: (r, entrou) => { if (entrou && fica) setSel({ ativa: sel.ativa, faixas: [fica] }); } }); /* v0.6.254 */
  /* v0.6.333: Caixa de Seleção: clique ou espaço marca e desmarca. Devolve true se havia caixa ali. */
  const marcarCaixas = (faixas) => { const r = alternarCaixas(c, abaId, motor, faixas); if (!r) return false; if (somenteLeitura) { avisarLeitura(); return true; } if (r.contas && !r.lote) { cx.avisar('Esta caixinha vem de uma conta: ela muda sozinha.', { ic: 'info' }); return true; } aplicarLote(r.lote, (r.v ? 'Marcar ' : 'Desmarcar ') + (r.n === 1 ? 'a caixa' : r.n + ' caixas')); return true; };
  const apagar = () => {
    if (somenteLeitura) return;
    { const r = apagarCaixas(c, abaId, sel.faixas.map(normalFaixa)); if (r) { aplicarLote(r.lote, r.marcada ? 'Desmarcar as caixas' : 'Tirar as caixas de seleção'); return; } } /* v0.6.333: Delete desmarca; de novo, tira a caixinha, como no Excel */
    const n = contaCelulas(sel.faixas), faixas = sel.faixas; /* v0.6.254: muita coisa sai aos poucos, com a tela livre (estruturaUi.js) */
    mexerEmMuitas({ n: noUsado(n), fazendo: 'Apagando…', feito: 'Apagado.', rotulo: `Apagar ${n === 1 ? chave(sel.ativa.l, sel.ativa.c) : n + ' células'}`, passos: function* (cc) { return { lote: yield* O.passosLimparConteudo(cc, abaId, faixas) }; } });
  };

  /** v0.6.254: copiar em pedaços. pronto(r) recebe { tsv, html, lim }; muitas = o texto só fica pronto depois (copiarParaFora.js) */
  const montarCopia = (recortar) => {
    /* v0.6.316 (D-235): lista filtrada copia só o que aparece; várias faixas que formam uma grade (as mesmas linhas ou as mesmas colunas) vão juntas, como no Excel */
    const varias = sel.faixas.length > 1; let so = null; const f = varias ? O.contorno(sel.faixas.map(normalFaixa)) : normalFaixa(faixa), fim = { l: Math.max(f.l1, usado.lMax), c: Math.max(f.c1, usado.cMax) };
    { const g = varias ? O.gradeDeFaixas(sel.faixas.map(normalFaixa), fim) : null; if (varias && !g) { cx.avisar('Para copiar várias faixas juntas, elas precisam ter as mesmas linhas ou as mesmas colunas.', { ic: 'aviso' }); return null; } const some = O.filtrada(aba), L = g ? g.L : null, l2 = Math.min(f.l2, fim.l); let tem = !!g; if (!g) for (let l = f.l1; l <= l2; l++) if (some(l)) { tem = true; break; }
      if (tem) { const Ls = (L || Array.from({ length: l2 - f.l1 + 1 }, (_, i) => f.l1 + i)).filter((l) => !some(l)); if (!Ls.length) { cx.avisar('Todas as linhas escolhidas estão escondidas pelo filtro.', { ic: 'aviso' }); return null; } so = { L: Ls, C: g ? g.C : Array.from({ length: Math.min(f.c2, fim.c) - f.c1 + 1 }, (_, j) => f.c1 + j) }; } }
    if (recortar && so) { cx.avisar(varias ? 'Recortar vale para uma faixa só. Use Copiar.' : 'Há linhas escondidas pelo filtro no meio. Use Copiar (vão só as que aparecem) ou tire o filtro para recortar.', { ic: 'aviso' }); return null; }
    const mf = (aba.mesc || []).length < 5000 ? mescladas(aba).filter((m) => m.l1 >= f.l1 && m.l2 <= f.l2 && m.c1 >= f.c1 && m.c2 <= f.c2 && m.l1 <= fim.l && m.c1 <= fim.c) : []; /* v0.6.317: a mesclada vai inteira, mesmo com a sobra vazia */
    const lim = { ...f, l2: Math.min(f.l2, Math.max(f.l1, usado.lMax, ...mf.map((m) => m.l2))), c2: Math.min(f.c2, Math.max(f.c1, usado.cMax, ...mf.map((m) => m.c2))) }, n = so ? so.L.length * so.C.length : (lim.l2 - lim.l1 + 1) * (lim.c2 - lim.c1 + 1);
    if (n > 200000) { cx.avisar('Seleção grande demais para copiar (mais de 200 mil células).', { ic: 'aviso' }); return null; }
    const marca = Math.random().toString(36).slice(2); let dar, r = null; const pronto = new Promise((ok) => { dar = ok; });
    lerAosPoucos({ n, fazendo: recortar ? 'Recortando…' : 'Copiando…', passos: (cc) => passosCopiaCompleta({ c: cc, abaId, lim, motor, marca, so }), depois: (x) => { r = x; x.clip.recortar = !!recortar; x.clip.txt = x.tsv.length < 2e6 ? x.tsv.replace(/\r/g, '').replace(/\n+$/, '') : null; clipInterno = x.clip; if (n <= 20000) mandarCopia(x.clip); dar(x); } });
    if (!r) clipInterno = null; /* o de antes não vale mais enquanto este fica pronto */
    CO.esquecerObjetos(); setCopia(lim); return { r, pronto, marca, n };
  };

  /* v0.6.316: colar várias linhas por cima da lista filtrada escreve também nas escondidas (como no Excel): avisa */
  const avisarEscondidas = (area, linhas) => { const some = O.filtrada(aba); if (linhas < 2) return false; let n = 0; for (let l = area.l1; l <= area.l2 && l < area.l1 + 200000; l++) if (some(l)) n++; if (n) cx.avisar(`A colagem também escreveu em ${n === 1 ? '1 linha escondida' : `${n.toLocaleString('pt-BR')} linhas escondidas`} pelo filtro.`, { ic: 'aviso', acao: { rotulo: 'Desfazer', fazer: () => cx.executar('editar.desfazer') } }); return !!n; };
  const lerDeFora = (html, texto) => { const rica = lerColagem(html), tab = rica ? rica.linhas : lerTabelaHTML(html); /* v0.6.312: com a formatação de lá */ return { rica, linhasTx: tab && tab.length ? tab : texto != null && texto !== '' ? lerTSV(texto).map((l) => l.map((t) => ({ texto: t }))) : null }; };
  const colarDados = ({ html, texto, modo = 'tudo', zero = null, lembrar = false }) => {
    if (somenteLeitura) { cx.avisar('Seu perfil não permite esta ação.', { ic: 'aviso' }); return; }
    const marca = html && /data-efc="([^"]+)"/.exec(html);
    const destino = normalFaixa(faixa);
    if (clipInterno && ((marca && marca[1] === clipInterno.marca) || (!html && !texto))) {
      const clip = clipInterno, conta = (f) => (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1); /* v0.6.251: muita coisa entra aos poucos, com a tela livre (estruturaUi.js) */
      mexerEmMuitas({ n: Math.max(conta(destino) > MAX_LIN ? 0 : conta(destino), clip.linhas.length * clip.linhas[0].length), fazendo: 'Colando…', feito: 'Colado.', rotulo: ({ area }) => { const n = conta(area); return (clip.recortar ? 'Mover ' : modo === 'valores' ? 'Colar valores em ' : 'Colar ') + n + (n === 1 ? ' célula' : ' células'); }, passos: (cc) => O.passosColar(cc, abaId, destino.l1, destino.c1, clip, { modo, recortar: clip.recortar, destinoFaixa: destino }), depois: ({ area }) => {
        if (clip.recortar && clipInterno === clip) { clipInterno = null; setCopia(null); mandarCopia(null); }
        setSel({ ativa: { l: area.l1, c: area.c1 }, faixas: [area] });
        avisarEscondidas(area, clip.linhas.length);
      } });
      return;
    }
    /* de fora (Excel, Google Planilhas, página): tabela HTML ou texto com tabulação */
    const { rica, linhasTx } = lerDeFora(html, texto); if (!linhasTx || !linhasTx.length) return;
    const total = linhasTx.reduce((n, l) => n + l.length, 0);
    if (total > 200000) { cx.avisar('Colagem grande demais (mais de 200 mil células). Divida em partes.', { ic: 'aviso' }); return; }
    if (modo === 'vinculo') { cx.avisar('Colar Vínculo vale só para o que foi copiado aqui no Vértice.', { ic: 'info' }); return; }
    if (modo === 'transpor' || modo === 'formulas' || modo === 'formatos') { /* v0.6.317: estas opções também valem para o que veio do Excel (antes colava tudo, sem transpor) */
      if (modo === 'formatos' && !(rica && rica.comEstilo)) { cx.avisar('O que foi copiado é só texto: não tem formatação para colar.', { ic: 'info' }); return; }
      mexerEmMuitas({ n: total, fazendo: 'Colando…', feito: 'Colado.', rotulo: `Colar ${total} ${total === 1 ? 'célula' : 'células'}`, passos: function* (cc) { const cl = yield* passosClipDeFora({ c: cc, linhasTx, rica, nfDe: nfDaRef(abaId) }); return yield* O.passosColar(cc, abaId, destino.l1, destino.c1, cl, { modo, destinoFaixa: destino }); }, depois: ({ area }) => { setSel({ ativa: { l: area.l1, c: area.c1 }, faixas: [area] }); avisarEscondidas(area, area.l2 - area.l1 + 1); } }); return;
    }
    /* códigos com zero na frente (001, 0042): pergunta uma vez se ficam como texto */
    if (!zero) {
      const cods = [];
      const cols = new Set();
      linhasTx.forEach((lin, i) => lin.forEach((x, j) => {
        if ((x.formula && modo !== 'valores') || x.str) return;
        const col = destino.c1 + j, t = String(x.texto ?? '').trim();
        if (!/^0\d*[1-9]\d*$/.test(t) || (aba.zeros || {})[col]) return;
        const nf = (rica && rica.comEstilo && modo !== 'valores' ? x.e || {} : estiloDe(c, aba.cel[chave(destino.l1 + i, col)])).nf;
        if (nf && !/^general$/i.test(nf)) return;
        cods.push(t); cols.add(col);
      }));
      if (cods.length) {
        setJanela({
          tipo: 'zero', codigos: cods, colunas: [...cols].sort((x, y) => x - y), colar: true,
          aoEscolher: (ec, lemb) => { setJanela(null); colarDados({ html, texto, modo, zero: ec, lembrar: lemb }); },
          aoFechar: () => setJanela(null),
        });
        return;
      }
    }
    const larguras = (r) => { if (total > 20000) return; const itens = []; for (let i = 0; i < linhasTx.length; i++) for (let j = 0; j < linhasTx[i].length; j++) { const x = r.lote.pegar(abaId, chave(destino.l1 + i, destino.c1 + j)); if (x && typeof x.v === 'number') itens.push({ col: destino.c1 + j, v: x.v, est: estiloDe({ estilos: r.lote.estilos }, x) }); } if (rica && modo === 'tudo') largurasDeLa(r.lote, abaId, rica.larg, destino, r.area); alargar(r.lote, abaId, itens); if (rica) acompanharTexto({ c, abaId, lote: r.lote, linhas: linhasTx.map((_, i) => destino.l1 + i), cheias, textoDe: textoVisto }); };
    mexerEmMuitas({ n: total, fazendo: 'Colando…', feito: 'Colado.', rotulo: `Colar ${total} ${total === 1 ? 'célula' : 'células'}`, passos: (cc) => passosColarDeFora({ c: cc, abaId, destino, linhasTx, modo, zero, lembrar, nfDe: nfDaRef(abaId), larguras, ...(rica ? { mesc: rica.mesc, comEstilo: rica.comEstilo } : {}) }), depois: (r) => {
      setSel({ ativa: { l: r.area.l1, c: r.area.c1 }, faixas: [r.area] }); if (avisarEscondidas(r.area, linhasTx.length)) return; const a = avisosDaColagem(r); if (a) cx.avisar(a, { ic: 'aviso' }); else if (rica && modo === 'tudo' && rica.comEstilo && (rica.mesc.length || rica.linhas.some((l) => l.some((x) => x.rt || (x.e && Object.keys(x.e).length))))) cx.avisar('Colado com a formatação de lá.', { ic: 'colar', acao: { rotulo: 'Só os valores', fazer: () => { cx.executar('editar.desfazer'); setTimeout(() => colarRef.current({ html, texto, modo: 'valores', zero: zero || undefined }), 60); } } });
    } });
  };
  const colarRef = useRef(null), saiuRef = useRef(false); colarRef.current = colarDados;

  /* v0.6.341: copiar e colar gráficos, imagens e formas; colar foto (copiarObjetos.js) */
  const tObj = () => ({ c, abaId, motor, ex: { linhas, colunas }, fichaId: ficha.id, objs, escolhidos, ativa: sel.ativa, somenteLeitura, cx, gravarObjs, escolherObjs, setCopia, esquecerCelulas: () => { clipInterno = null; mandarCopia(null); }, inserirFoto: (f) => { imagemAlvo.current = null; receberImagem({ target: { files: [f] } }); } });
  const aoCopiar = (ev, recortar = false) => {
    if (editRef.current) return; if (CO.copiarEscolhidos(tObj(), recortar, ev)) return;
    const m = montarCopia(recortar);
    if (!m) return;
    ev.preventDefault(); const txt = `${m.n} ${m.n === 1 ? 'célula' : 'células'}`, disse = () => cx.avisar(`${recortar ? 'Recortado' : 'Copiado'}: ${txt}. Cole com Ctrl+V (vale também no Excel).`, { ic: recortar ? 'recortar' : 'copiar' });
    ev.clipboardData.setData('text/plain', m.r ? m.r.tsv : '');
    ev.clipboardData.setData('text/html', m.r ? m.r.html : `<table data-efc="${m.marca}"></table>`);
    if (m.r) disse(); else escreverDepois(m.pronto).then((ok) => (ok ? disse() : cx.avisar(`${txt} ${recortar ? 'recortadas' : 'copiadas'}, mas só para colar aqui no Vértice. Para colar em outro programa, escolha menos células.`, { ic: 'aviso' })));
  };
  const aoColar = (ev) => {
    if (editRef.current) return;
    ev.preventDefault(); if (CO.colarComoObjeto(tObj(), ev.clipboardData)) return;
    colarDados({ html: ev.clipboardData.getData('text/html'), texto: ev.clipboardData.getData('text/plain') });
  };

  /* ---------- formatar ---------- */
  /* v0.6.315: Localizar e Substituir */
  const localizar = (() => {
    const t = { formula: (x) => '=' + paraMostrar(x.f), editar: textoParaEditar, visto: (id, l, k) => textoCelula(motor, c, id, l, k).t }, nCel = (op) => (op.onde === 'pasta' ? c.ordem : [abaId]).reduce((n, id) => n + (c.abas[id].cel ? Object.keys(c.abas[id].cel).length : 0), 0), faixas = () => sel.faixas.map(normalFaixa), quantas = (n, u, v) => `${n.toLocaleString('pt-BR')} ${n === 1 ? u : v}`;
    const livre = (id, k, x) => !c.abas[id].prot || !!estiloDe(c, x).lib;
    const procurar = (q, op, pronto) => lerAosPoucos({ n: nCel(op), fazendo: 'Procurando…', passos: (cc) => passosLocalizar({ c: cc, abaId, faixas: faixas(), q, op, t }), depois: (r) => {
      if (r.lista.length || op.onde === 'pasta' || c.ordem.length < 2) { pronto(r.lista, r.lista.length ? '' : `Nada encontrado para "${q}".`); return; }
      const f = roda1(passosLocalizar({ c, abaId, q, op: { ...op, onde: 'pasta' }, t })); pronto([], f && f.lista.length ? `Nada ${op.onde === 'selecao' ? 'no que está escolhido' : 'nesta aba'}. Em todas as abas: ${quantas(f.lista.length, 'célula', 'células')}. Mude em Opções, Onde.` : `Nada encontrado para "${q}".`);
    } });
    const roda1 = (g) => { let r = g.next(), n = 0; while (!r.done) { if (++n > 100) return null; r = g.next(); } return r.value; };
    const ir = (lista, q, op, volta, fala, antes = '') => { const r = proximoDe(lista, c, { id: abaId, ...sel.ativa }, op, volta); if (op.onde === 'selecao') { const p = { l: r.x.l, c: r.x.c }; setSel({ ativa: p, faixas: sel.faixas }); mostrarCelula(p.l, p.c, { centro: true }); } else irPara({ abaId: r.x.id, l: r.x.l, c: r.x.c }, false, false, true); fala(`${antes}${quantas(lista.length, 'célula encontrada', 'células encontradas')}. Mostrando ${c.abas[r.x.id].nome}!${chave(r.x.l, r.x.c)} (${r.i + 1} de ${lista.length}).${r.deu && lista.length > 1 ? (volta ? ' Voltou pelo fim.' : ' Chegou ao fim e recomeçou.') : ''}`); };
    return {
      aoAchar: (q, op, volta, fala) => procurar(q, op, (l, m) => { if (!l.length) fala(m); else ir(l, q, op, volta, fala); }),
      aoTodos: (q, op, pronto) => procurar(q, op, (l, m) => pronto(l.slice(0, 501).map((x) => ({ ...x, aba: c.abas[x.id].nome, t: x.com || (c.abas[x.id].cel[chave(x.l, x.c)] || {}).f != null && op.em !== 'valores' ? x.com || t.formula(c.abas[x.id].cel[chave(x.l, x.c)]) + '  ' + t.visto(x.id, x.l, x.c) : t.visto(x.id, x.l, x.c) })).concat(l.slice(501)), m || quantas(l.length, 'célula encontrada', 'células encontradas') + '. Toque numa para ir até ela.')),
      aoSubstituir: (q, novo, op, fala) => {
        const k = chave(sel.ativa.l, sel.ativa.c), x = aba.cel[k], achou = x && (x.v !== undefined || x.f != null) && rxDe(q, op).test(x.f != null ? t.formula(x) : textoParaEditar(x, estiloDe(c, x)));
        if (!achou) { procurar(q, { ...op, em: 'formulas' }, (l, m) => { if (!l.length) fala(m); else ir(l, q, op, false, fala); }); return; }
        const r = trocarNaCelula(c, x, q, novo, op, t); if (r.erro) { fala(r.erro === 'matriz' ? `${k} é de uma fórmula de matriz: troque pela barra de fórmulas.` : `Em ${k} a fórmula ficaria com erro. Não troquei.`); return; }
        const lote = new O.Lote(c); if (r.nf) r.cel.s = lote.estilo({ ...estiloDe(c, x), nf: r.nf }); lote.por(abaId, k, r.cel); if (aplicarLote(lote, `Substituir em ${k}`) === false) { fala('Não deu para trocar aqui.'); return; }
        const c2 = { ...c, abas: { ...c.abas, [abaId]: { ...aba, cel: { ...aba.cel, [k]: r.cel } } } }, f = roda1(passosLocalizar({ c: c2, abaId, faixas: faixas(), q, op: { ...op, em: 'formulas' }, t })); if (f && f.lista.length) ir(f.lista, q, op, false, fala, `Trocado em ${k}. `); else fala(`Trocado em ${k}. Não há mais nenhuma.`);
      },
      aoSubstituirTudo: (q, novo, op, fala) => mexerEmMuitas({ n: nCel(op), fazendo: 'Trocando…', feito: 'Trocado.', rotulo: (r) => `Substituir em ${quantas(r.n, 'célula', 'células')}`, passos: (cc) => passosSubstituir({ c: cc, abaId, faixas: faixas(), q, novo, op, t, livre }), depois: (r, foi) => {
        const p = r.pulou, nao = [p.presa && quantas(p.presa, 'protegida', 'protegidas'), p.formula && quantas(p.formula, 'fórmula que ficaria com erro', 'fórmulas que ficariam com erro'), p.matriz && quantas(p.matriz, 'fórmula de matriz', 'fórmulas de matriz')].filter(Boolean).join(', ');
        fala((r.n && foi !== false ? `Trocado em ${quantas(r.n, 'célula', 'células')}${r.abas > 1 ? ` de ${r.abas} abas` : ''}. Ctrl+Z desfaz.` : r.n ? 'Não deu para trocar aqui.' : `Nada para trocar com "${q}"${op.onde === 'pasta' ? '' : op.onde === 'selecao' ? ' no que está escolhido' : ' nesta aba'}.`) + (nao ? ` Ficaram como estavam: ${nao}.` : ''));
      } }),
    };
  })();
  const bordear = (tipo, nome) => { ultimaAcao.current = { borda: [tipo, nome] }; aplicarLote(O.aplicarBordas(c, abaId, sel.faixas, tipo), 'Bordas: ' + nome.toLowerCase()); }; /* v0.6.342 */
  const formatarSel = (fn, rotulo) => {
    ultimaAcao.current = { fn, rotulo }; if (formatarTrecho(fn)) return; /* v0.6.311: editando, com um trecho escolhido: só nele */
    const lote = O.mudarEstilo(c, abaId, sel.faixas, fn), ls = new Set(); for (const f0 of sel.faixas) { const f = normalFaixa(f0); if (f.l2 - f.l1 < 3000) for (let l = f.l1; l <= f.l2; l++) if (cheias.porLin.has(l)) ls.add(l); }
    if (!lote.vazio && ls.size) acompanharTexto({ c, abaId, lote, linhas: ls, cheias, textoDe: textoVisto }); /* v0.6.302: a linha acompanha a quebra e o tamanho da letra */
    aplicarLote(lote, rotulo);
  };
  /* Alinhar: se todas as células escolhidas já estão nesse alinhamento, desfaz; senão põe em todas
     (antes cada célula alternava sozinha e o cabeçalho que estava certo saía do lugar). */
  const alinharSel = (valor, rotulo) => {
    let todas = true;
    O.mudarEstilo(c, abaId, sel.faixas, (e) => { if (e.al !== valor) todas = false; return e; });
    formatarSel((e) => ({ ...e, al: todas ? undefined : valor }), rotulo);
  };
  /* v0.6.311: sobrescrito e subscrito (m², H₂O): no trecho escolhido, ou no texto inteiro das células escolhidas */
  const porPosicao = (va) => {
    const tr = estilosTrecho(), muda = (tem) => (e) => { const n = { ...e }; if (tem) delete n.va; else n.va = va; return n; }; if (tr) { formatarTrecho(muda(tr.every((e) => e.va === va))); return; }
    if (editRef.current) { cx.avisar('Escolha a parte do texto que deve subir ou descer.', { ic: 'info' }); return; }
    const l = []; for (const f of sel.faixas) for (const [i, j] of O.existentes(aba, normalFaixa(f))) { const x = aba.cel[chave(i, j)]; if (x && x.f == null && typeof x.v === 'string' && x.v && l.length < 5000) l.push([chave(i, j), x]); }
    if (!l.length) { cx.avisar('Só texto pode ficar sobrescrito ou subscrito. Para uma parte só, abra a célula (F2), escolha o trecho e use o comando.', { ic: 'info', longo: true }); return; }
    const tem = l.every(([, x]) => (rtDe(x) || []).length && rtDe(x).every((r) => r.va === va)), lote = new O.Lote(c); for (const [k, x] of l) { const rt = rtNoTrecho(x.v, rtDe(x), 0, x.v.length, estiloDe(c, x), muda(tem), c.fonteBase || 'Calibri'), n = { ...x, rt }; if (!rt || rtSobra(rt, estiloDe(c, x), c.fonteBase || 'Calibri')) delete n.rt; lote.por(abaId, k, n); } aplicarLote(lote, va === 'super' ? 'Sobrescrito' : 'Subscrito');
  };
  const alternarEstilo = (campo, rotulo) => {
    const tr = estilosTrecho(), ligado = tr && 'biust'.includes(campo) ? tr.every((e) => e[campo]) : !!estiloAtivo[campo];
    formatarSel((e) => { const n = { ...e }; if (ligado) delete n[campo]; else n[campo] = 1; return n; }, rotulo);
  };

  /* ---------- estrutura ---------- */
  const linhasSel = () => ({ i: Math.min(faixa.l1, faixa.l2), n: Math.abs(faixa.l2 - faixa.l1) + 1 });
  const colsSel = () => ({ i: Math.min(faixa.c1, faixa.c2), n: Math.abs(faixa.c2 - faixa.c1) + 1 });
  /* v0.6.249: na planilha gigante a conta é feita aos poucos, com a tela livre (estruturaUi.js); nas outras, na hora, como sempre */
  const { estruturar, mexerEmMuitas, lerAosPoucos, trabalhando } = usarEstrutura({ c, abaId, motor, usado, somenteLeitura, mudar: mudarAgora, avisar: cel ? cx.avisar : null });
  const inserirLinhas = () => { const { i, n } = linhasSel(); if (n > 5000) { cx.avisar('Selecione até 5.000 linhas para inserir.', { ic: 'aviso' }); return; } estruturar('l', i, n, n === 1 ? `Inserir linha ${i + 1}` : `Inserir ${n} linhas`); }; /* v0.6.175: o motor leva os valores (não recalcula tudo) */
  const inserirColunas = () => { const { i, n } = colsSel(); if (n > 500) { cx.avisar('Selecione até 500 colunas para inserir.', { ic: 'aviso' }); return; } estruturar('c', i, n, n === 1 ? `Inserir coluna ${letraCol(i)}` : `Inserir ${n} colunas`); };
  /* v0.6.316: várias linhas separadas (com Ctrl, ou com o filtro ligado): saem todas de uma vez, e a escondida pelo filtro fica */
  const excluirVarias = (eixo) => {
    const lin = eixo === 'l', gs = O.juntarTrechos(sel.faixas.map(normalFaixa).flatMap((f) => (lin ? O.trechosVisiveis(aba, f.l1, Math.min(f.l2, Math.max(f.l1, usado.lMax))) : [[f.c1, f.c2]]))); if (gs.length < 2 && !(lin && gs.length === 1 && gs[0][1] - gs[0][0] + 1 !== linhasSel().n && O.filtrada(aba) !== O.filtrada(null))) return false;
    if (!gs.length) { cx.avisar('Todas as linhas escolhidas estão escondidas pelo filtro.', { ic: 'aviso' }); return true; } if (gs.length > 400) { cx.avisar(`São ${gs.length.toLocaleString('pt-BR')} pedaços separados. Classifique pela coluna do filtro antes: as linhas ficam juntas e saem de uma vez.`, { ic: 'aviso', longo: true }); return true; }
    const n = gs.reduce((q, [a, b]) => q + b - a + 1, 0), antes = contarRefErros(), novo = O.excluirGrupos(c, abaId, eixo, gs); if (mudar(mudancasEntre(c, novo), `Excluir ${n} ${lin ? 'linhas' : 'colunas'}`)) { avisarRefs(antes); setSel({ ativa: lin ? { l: gs[0][0], c: sel.ativa.c } : { l: sel.ativa.l, c: gs[0][0] }, faixas: [lin ? { l1: gs[0][0], l2: gs[0][0], c1: 0, c2: MAX_COL - 1 } : { l1: 0, l2: MAX_LIN - 1, c1: gs[0][0], c2: gs[0][0] }] }); } return true;
  };
  const excluirLinhas = () => { if (excluirVarias('l')) return; const { i, n } = linhasSel(), antes = contarRefErros(); estruturar('l', i, -n, n === 1 ? `Excluir linha ${i + 1}` : `Excluir ${n} linhas`, () => avisarRefs(antes)); };
  const excluirColunas = () => { if (excluirVarias('c')) return; const { i, n } = colsSel(), antes = contarRefErros(); estruturar('c', i, -n, n === 1 ? `Excluir coluna ${letraCol(i)}` : `Excluir ${n} colunas`, () => avisarRefs(antes)); };
  /* v0.6.198 (R51): Inserir e Excluir células; com linhas ou colunas inteiras escolhidas faz direto, como no Excel */
  const abrirDeslocar = (tipo) => {
    const f = normalFaixa(faixa), ins = tipo === 'inserir';
    if (f.c1 === 0 && f.c2 === MAX_COL - 1) return ins ? inserirLinhas() : excluirLinhas();
    if (f.l1 === 0 && f.l2 === MAX_LIN - 1) return ins ? inserirColunas() : excluirColunas();
    cx.perguntar({ Componente: JanelaDeslocar, props: { tipo, aoEscolher: (como) => {
      if (como === 'linha') return ins ? inserirLinhas() : excluirLinhas();
      if (como === 'coluna') return ins ? inserirColunas() : excluirColunas();
      const antes = contarRefErros(), n = (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1);
      mexerEmMuitas({ n: (usado.lMax + 1) * (usado.cMax + 1), fazendo: ins ? 'Inserindo…' : 'Excluindo…', feito: ins ? 'Células inseridas.' : 'Células excluídas.', rotulo: `${ins ? 'Inserir' : 'Excluir'} ${n === 1 ? 'célula' : n + ' células'} em ${textoFaixa(f)}`, passos: (cc) => passosDeslocarCelulas(cc, abaId, f, como), depois: (r, entrou) => {
        if (r.erro) cx.avisar(r.erro, { ic: 'aviso' }); else if (entrou) { clipInterno = null; setCopia(null); if (!ins) avisarRefs(antes); } /* como no Excel, o tracejado do copiar some (as células andaram) */
      } });
    } } });
  };
  const contarRefErros = () => { let n = 0; for (const fs of Object.values(motor.form)) for (const fm of fs.values()) if (fm.f.includes('#REF!')) n++; return n; }; /* v0.6.241: pelo motor (só as fórmulas, e as de agora: o aviso de baixo conferia o conteúdo de antes) */
  const avisarRefs = (antes) => setTimeout(() => {
    const depois = contarRefErros();
    if (depois > antes) cx.avisar(`${depois - antes} ${depois - antes === 1 ? 'fórmula passou' : 'fórmulas passaram'} a mostrar #REF! (apontavam para o que foi excluído). Ctrl+Z desfaz.`, { ic: 'aviso' });
  }, 50);
  const ocultar = (eixoX, mostrar) => {
    const campo = eixoX === 'l' ? 'ocL' : 'ocC';
    const { i, n } = eixoX === 'l' ? linhasSel() : colsSel();
    const atual = { ...(aba[campo] || {}) };
    if (mostrar) {
      const ini = Math.max(0, i - 1), fim = i + n;
      for (const k of Object.keys(atual)) if (+k >= ini && +k <= fim) delete atual[k];
    } else for (let x = i, max = eixoX === 'l' ? MAX_LIN : MAX_COL, ate = i + n >= max ? max : i + Math.min(n, 100000); x < ate; x++) atual[x] = 1; /* v0.6.45 (D-70): até o fim, quando a escolha vai até o fim (parava em 100 mil) */
    mudar({ [`conteudo.abas.${abaId}.${campo}`]: atual }, (mostrar ? 'Reexibir ' : 'Ocultar ') + (eixoX === 'l' ? 'linhas' : 'colunas'));
  };

  /** v0.6.302: a altura que o texto da linha pede (null = a padrão), com o que a célula mostra */
  const textoVisto = (l, col) => String(textoCelula(motor, c, abaId, l, col).t ?? '');
  const alturaDe = () => { const ctx = criarMedidor(), familia = familiaDa(c); return (l) => alturaDaLinha({ c, aba, l, cols: cheias.porLin.get(l) || [], ctx, familia, textoDe: textoVisto }); };
  /** Largura que cabe o maior texto da coluna (dois toques na divisa). */
  const autoAjustar = (col) => {
    const cv = document.createElement('canvas').getContext('2d');
    const familia = familiaDa(c);
    let max = 30;
    for (const l of cheias.porCol.get(col) || []) {
      const tx = textoCelula(motor, c, abaId, l, col);
      if (!tx.t) continue;
      cv.font = fonteCanvas(tx.e, 1, familia);
      max = Math.max(max, Math.ceil(cv.measureText(tx.t).width + 12));
    }
    mudar({ [`conteudo.abas.${abaId}.larg.${col}`]: Math.min(600, max) }, `Ajustar largura da coluna ${letraCol(col)}`);
  };

  /* ---------- AutoSoma e "pôr a conta" ---------- */
  /* v0.6.316: na lista filtrada a AutoSoma vira SUBTOTAL, que segue o filtro (o Excel faz igual) */
  const contaDe = (fn, f) => { const k = { SOMA: 9, MÉDIA: 1, 'CONT.NÚM': 2, MÁXIMO: 4, MÍNIMO: 5 }[fn], some = O.filtrada(aba); if (k && f.l2 > f.l1) for (let l = f.l1; l <= f.l2; l++) if (some(l)) return `SUBTOTAL(${k};${textoFaixa(f)})`; return `${fn}(${textoFaixa(f)})`; };
  const autoSoma = (fn = 'SOMA') => {
    if (somenteLeitura) return;
    const f = normalFaixa(faixa);
    if (f.l1 === f.l2 && f.c1 === f.c2) {
      /* célula sozinha: soma os números de cima (ou da esquerda) */
      const { l, c: col } = sel.ativa;
      const num = (ll, cc) => typeof motor.valor(abaId, ll, cc) === 'number';
      let a = l - 1;
      while (a >= 0 && !num(a, col) && a > l - 3) a--;
      let ini = a;
      while (ini - 1 >= 0 && num(ini - 1, col)) ini--;
      let txt;
      if (a >= 0 && num(a, col)) txt = `=${contaDe(fn, { l1: ini, c1: col, l2: a, c2: col })}`;
      else {
        let b = col - 1;
        while (b >= 0 && !num(l, b) && b > col - 3) b--;
        let ini2 = b;
        while (ini2 - 1 >= 0 && num(l, ini2 - 1)) ini2--;
        txt = b >= 0 && num(l, b) ? `=${fn}(${textoFaixa({ l1: l, c1: ini2, l2: l, c2: b })})` : `=${fn}()`;
      }
      comecarEdicao({ texto: txt, modo: 'entrar', cursor: txt.length - (txt.endsWith('()') ? 1 : 0) });
      return;
    }
    porConta(fn, 'baixo');
  };
  const porConta = (fn, onde) => {
    const f = normalFaixa(faixa);
    const lote = new O.Lote(c);
    const feitas = [];
    if (onde === 'baixo') {
      for (let col = f.c1; col <= Math.min(f.c2, f.c1 + 200); col++) {
        let l = Math.min(f.l2, usado.lMax) + 1;
        while (aba.cel[chave(l, col)] && (aba.cel[chave(l, col)].v !== undefined || aba.cel[chave(l, col)].f != null)) l++;
        if (l >= MAX_LIN) continue;
        const fx = paraGuardar(contaDe(fn, { l1: f.l1, c1: col, l2: Math.min(f.l2, usado.lMax), c2: col }));
        lote.por(abaId, chave(l, col), { ...(aba.cel[chave(l, col)] || {}), f: fx });
        feitas.push(chave(l, col));
      }
    } else {
      for (let l = f.l1; l <= Math.min(f.l2, f.l1 + 2000, usado.lMax); l++) {
        let col = Math.min(f.c2, usado.cMax) + 1;
        while (aba.cel[chave(l, col)] && (aba.cel[chave(l, col)].v !== undefined || aba.cel[chave(l, col)].f != null)) col++;
        if (col >= MAX_COL) continue;
        const fx = paraGuardar(`${fn}(${textoFaixa({ l1: l, c1: f.c1, l2: l, c2: Math.min(f.c2, usado.cMax) })})`);
        lote.por(abaId, chave(l, col), { ...(aba.cel[chave(l, col)] || {}), f: fx });
        feitas.push(chave(l, col));
      }
    }
    if (aplicarLote(lote, `Pôr ${fn} em ${feitas.length === 1 ? feitas[0] : feitas.length + ' células'}`)) {
      cx.avisar(`Conta posta em ${feitas.slice(0, 3).join(', ')}${feitas.length > 3 ? '…' : ''}.`, { ic: 'soma' });
      const p = lerChave(feitas[0]);
      if (p) selecionar(p.l, p.c);
    }
  };

  /* ---------- nomes ---------- */
  const darNome = () => {
    if (somenteLeitura) return;
    const f = normalFaixa(faixa);
    cx.perguntar({
      titulo: 'Dar nome', campo: `Nome para ${c.abas[abaId].nome}!${textoFaixa(f)}. Para guardar uma conta: Dobro = LAMBDA(x;x*2)`, valor: '', confirmar: 'Dar nome',
      validar: (t) => { const p = nomeComConta(t); if (!p) return validarNomeDefinido(t, c); try { paraGuardar(p.conta); } catch (e) { return e.message; } return validarNomeDefinido(p.nome, c); }, /* v0.6.238: "nome = conta" */
      aoConfirmar: (t) => { const p = nomeComConta(t); if (p) { if (mudar(O.definirNome(c, p.nome, paraGuardar(p.conta)), `Dar nome ${p.nome}`)) cx.avisar(/^LAMBDA\(/i.test(p.conta) ? `Pronto. ${p.nome} virou uma função sua: =${p.nome}(...).` : `Pronto. ${p.nome} vale ${p.conta}.`, { ic: 'check' }); return; } if (mudar(O.definirNome(c, t, O.refAbsoluta(c, abaId, f)), `Dar nome ${t}`)) cx.avisar(`Pronto. Agora dá para usar ${t} nas fórmulas, ex.: =SE(B2>=${t};"OK";"Ajustar").`, { ic: 'check' }); },
    });
  };
  /** v0.6.292: plano de fundo da aba (só na tela, como no Excel) */
  const escolherFundo = (id) => {
    const i = document.createElement('input'); i.type = 'file'; i.accept = 'image/*'; i.setAttribute('data-fundo-arq', '1'); i.style.display = 'none'; document.body.appendChild(i);
    i.onchange = async () => { const f = i.files[0]; i.remove(); if (!f) return; try { const im = await lerImagem(f, { semWebp: true }); if (mudar({ [`conteudo.abas.${id}.fig`]: { src: im.src, w: im.w, h: im.h } }, 'Plano de fundo da aba')) cx.avisar('Plano de fundo posto. Ele aparece só na tela: não sai na impressão, como no Excel.', { ic: 'imagem' }); } catch (e) { cx.avisar(String(e.message || e), { ic: 'aviso' }); } };
    i.click();
  };
  const renomearNomeDef = (n) => cx.perguntar({
    titulo: 'Renomear nome', campo: 'Novo nome (troca em todas as fórmulas)', valor: n.n, confirmar: 'Renomear',
    validar: (t) => validarNomeDefinido(t, c, n.n),
    aoConfirmar: (t) => { if (t !== n.n) mudar(O.renomearNome(c, n.n, t, O.chaveDoNome(c, n)), `Renomear ${n.n} para ${t}`); },
  });

  /* ---------- abas ---------- */
  const novaAbaFn = () => { const r = O.novaAba(c, abaId); if (mudar(r.mud, 'Nova aba')) setTimeout(() => trocarAba(r.id), 0); };
  const menuAba = (id, pos, direto) => {
    const a = c.abas[id];
    const renomear = () => cx.perguntar({
      titulo: 'Renomear aba', campo: 'Nome da aba', valor: a.nome, confirmar: 'Renomear', validar: (t) => validarNomeAba(t, c, id),
      aoConfirmar: (t) => { if (t !== a.nome) mudar(O.renomearAba(c, id, t), `Renomear aba ${a.nome} para ${t}`); },
    });
    if (direto === 'renomear') { if (PR.pastaProtegida(c)) cx.avisar(PR.AVISO_PASTA, { ic: 'cadeado' }); else renomear(); return; }
    const ocultas = c.ordem.filter((x) => c.abas[x].oculta && c.abas[x].oculta !== 'muito'); /* v0.6.49 (D-79): a muito oculta do Excel não aparece em Reexibir */
    const visiveis = c.ordem.filter((x) => !c.abas[x].oculta).length;
    const pp = PR.pastaProtegida(c) ? 'A pasta de trabalho está protegida' : ''; /* v0.6.240 */
    setMenu({
      x: pos ? pos.x : 100, y: pos ? pos.y - 280 : 100,
      itens: somenteLeitura ? [{ nome: 'Seu perfil só permite ver', ic: 'ver', fazer: () => {}, desligado: 'Só leitura' }] : [
        /* v0.6.194 (R51): o menu da aba com os nomes e a ordem do Excel */
        { nome: 'Inserir', ic: 'plus', dica: 'Nova aba', fazer: novaAbaFn, desligado: pp },
        { nome: 'Excluir', ic: 'lixeira', perigo: true, desligado: pp || c.ordem.length <= 1 ? 'A planilha precisa de pelo menos uma aba' : '', fazer: () => cx.perguntar({
          titulo: 'Excluir a aba?', texto: `A aba "${a.nome}" e tudo o que tem nela serão excluídos. Fórmulas de outras abas que usam esta passam a mostrar #REF!. Dá para desfazer com Ctrl+Z.`,
          confirmar: 'Excluir aba', perigo: true,
          aoConfirmar: () => { const prox = c.ordem.find((x) => x !== id && !c.abas[x].oculta) || c.ordem.find((x) => x !== id); trocarAba(prox); mudar(O.excluirAba(c, id), `Excluir aba ${a.nome}`); },
        }) },
        { nome: 'Renomear', ic: 'renomear', fazer: renomear, desligado: pp },
        { nome: 'Mover ou Copiar', ic: 'dupl', desligado: pp, fazer: () => {}, sub: pp ? undefined : [
          { nome: 'Mover para a esquerda', ic: 'setaEsq', fazer: () => mudar(O.moverAba(c, id, -1), 'Mover aba'), desligado: c.ordem.indexOf(id) === 0 ? 'Já é a primeira' : '' },
          { nome: 'Mover para a direita', ic: 'setaDir', fazer: () => mudar(O.moverAba(c, id, 1), 'Mover aba'), desligado: c.ordem.indexOf(id) === c.ordem.length - 1 ? 'Já é a última' : '' },
          { nome: 'Criar uma cópia', ic: 'dupl', fazer: () => { const r = O.duplicarAba(c, id); if (mudar(r.mud, `Duplicar aba ${a.nome}`)) setTimeout(() => trocarAba(r.id), 0); } },
        ] },
        { nome: 'Cor da Guia', ic: 'cor', fazer: () => setJanela({ tipo: 'corAba', id }), desligado: pp },
        '-',
        { nome: 'Ocultar', ic: 'ver', fazer: () => { if (mudar({ [`conteudo.abas.${id}.oculta`]: true }, `Ocultar aba ${a.nome}`)) trocarAbaVizinha(1); }, desligado: pp || visiveis <= 1 ? 'Precisa ficar pelo menos uma aba visível' : '' },
        { nome: 'Reexibir', ic: 'ver', desligado: pp || (ocultas.length ? '' : 'Nenhuma aba oculta'), sub: !pp && ocultas.length ? ocultas.map((x) => ({ nome: c.abas[x].nome, ic: 'ver', fazer: () => { mudar({ [`conteudo.abas.${x}.oculta`]: undefined }, `Reexibir aba ${c.abas[x].nome}`); setTimeout(() => trocarAba(x), 0); } })) : undefined, fazer: () => {} },
      ],
    });
  };

  /* ---------- entender a conta (v0.4.3): consertos de um toque e fórmula montada ---------- */
  /* lista de problemas: refeita um instante depois de cada mudança (não atrapalha quem digita) */
  const custoProb = useRef(0); /* v0.6.12 (D-16): em planilha grande a conferência espera a pessoa parar de digitar */
  useEffect(() => {
    /* v0.6.241: em pedaços de até 12 ms (planilha gigante não para a tela); uma mudança nova joga fora a conferência começada */
    let t = 0, gasto = 0; const it = conferirAosPoucos(motor, c, tituloDe);
    const seguir = () => { const t0 = performance.now(); let r; try { do r = it.next(); while (!r.done && performance.now() - t0 < 12); } catch { r = { done: true, value: [] }; } gasto += performance.now() - t0; if (r.done) { setListaProb(r.value); custoProb.current = gasto; } else t = setTimeout(seguir, 0); };
    t = setTimeout(seguir, esperaDeConferir(custoProb.current));
    return () => clearTimeout(t);
  }, [c]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Grava uma fórmula (texto com "=") numa célula; nf opcional (ex.: 0,0% da porcentagem). */
  const gravarFormula = (texto, { l = sel.ativa.l, col = sel.ativa.c, id = abaId, nf = null, rotulo } = {}) => {
    if (somenteLeitura) { avisarLeitura(); return false; }
    const probs = diagnosticar(texto.replace(/^\s*=/, ''), { nomes: nomesDefinidos, abas: nomesAbas }).filter((p) => p.nivel === 'erro');
    if (probs.length) { cx.avisar('A fórmula tem um problema: ' + probs[0].msg, { ic: 'aviso' }); return false; }
    const r = lerEntrada(texto.trim(), 'General');
    if (r.erro || r.f == null) { cx.avisar('A fórmula tem um problema: ' + (r.erro ? r.erro.message : 'não é uma conta'), { ic: 'aviso' }); return false; }
    const k = chave(l, col);
    const atual = c.abas[id].cel[k] || {};
    const est = estiloDe(c, atual);
    const lote = new O.Lote(c);
    const nova = { ...atual };
    delete nova.v;
    nova.f = r.f;
    const nfNovo = nf || formatoDaFormula(r.f, nfDaRef(id));
    if (nfNovo && (!est.nf || /^general$/i.test(est.nf))) { const s2 = lote.estilo({ ...est, nf: nfNovo }); if (s2) nova.s = s2; }
    lote.por(id, k, nova);
    return aplicarLote(lote, rotulo || `Fórmula em ${k}`);
  };

  /** Consertos que vêm do "Por que deu erro?" e da lista de problemas. */
  const fazerAcao = (a) => {
    if (a.tipo === 'ir') { setJanela(null); irPara({ abaId: a.alvo.abaId, l: a.alvo.l, c: a.alvo.c }); return true; }
    if (somenteLeitura) { avisarLeitura(); return false; }
    const id = a.alvo.abaId, k = chave(a.alvo.l, a.alvo.c);
    const atual = c.abas[id] && c.abas[id].cel[k];
    if (a.tipo === 'seerro') {
      if (!atual || atual.f == null) return false;
      const ok = mudar({ [`conteudo.abas.${id}.cel.${k}`]: { ...atual, f: `IFERROR(${atual.f},"")` } }, `SEERRO em ${k}`);
      if (ok) { setJanela(null); cx.avisar(`${k} agora mostra vazio no lugar do erro: =SEERRO(...;""). Ctrl+Z desfaz.`, { ic: 'check' }); }
      return ok;
    }
    if (a.tipo === 'converter') {
      const lote = new O.Lote(c);
      let n = 0;
      for (const x of a.celulas || [a.alvo]) {
        const kk = chave(x.l, x.c);
        const cel0 = c.abas[x.abaId] && c.abas[x.abaId].cel[kk];
        const num = cel0 && typeof cel0.v === 'string' ? lerNumeroPt(cel0.v.trim()) : null;
        if (num == null) continue;
        lote.por(x.abaId, kk, { ...cel0, v: num });
        n++;
      }
      const ok = aplicarLote(lote, `Converter ${n} ${n === 1 ? 'texto' : 'textos'} em número`);
      if (ok) { setJanela(null); cx.avisar(`${n} ${n === 1 ? 'célula virou número' : 'células viraram número'}. As contas já contam ${n === 1 ? 'ela' : 'elas'}.`, { ic: 'check' }); }
      return ok;
    }
    if (a.tipo === 'igualar') {
      if (!atual) return false;
      return mudar({ [`conteudo.abas.${id}.cel.${k}`]: { ...atual, f: a.formula } }, `Igualar ${k} às vizinhas`);
    }
    if (a.tipo === 'nomearNumero') {
      cx.perguntar({
        titulo: 'Dar nome ao número', texto: `O ${numeroGeral(a.v)} vira um nome nas ${a.celulas.length === 1 ? 'fórmula' : a.celulas.length + ' fórmulas'}. Quando o valor mudar, troque uma vez só em Fórmulas › Nomes e todas as contas acompanham.`,
        campo: 'Nome (sem espaço, ex.: Fator_Ajuste)', valor: 'Fator', confirmar: 'Dar nome', validar: (t) => validarNomeDefinido(t, c),
        aoConfirmar: (t) => {
          const lote = new O.Lote(c);
          for (const x of a.celulas) {
            const kk = chave(x.l, x.c);
            const cel0 = c.abas[x.abaId] && c.abas[x.abaId].cel[kk];
            if (cel0 && cel0.f != null) lote.por(x.abaId, kk, { ...cel0, f: trocarNumeroPorNome(cel0.f, a.v, t) });
          }
          if (mudar({ ...lote.mudancas(), ...O.definirNome(c, t, escrever({ t: 'num', v: a.v }, 'en')) }, `Dar o nome ${t} ao número ${numeroGeral(a.v)}`)) cx.avisar(`Pronto: ${t} vale ${numeroGeral(a.v)}. Para mudar, Fórmulas › Nomes.`, { ic: 'check' });
        },
      });
      return true;
    }
    return false;
  };

  /** Colunas com título de todas as abas (para as receitas do "Montar a conta"). */
  const colunasComTitulo = () => {
    const out = [];
    for (const id of c.ordem) {
      const a = c.abas[id];
      if (a.oculta) continue;
      const cab = linhaCabecalho(a, motor, id);
      if (cab < 0) continue;
      const pref = id !== abaId ? nomeAbaNaFormula(a.nome) + '!' : '';
      const cols = [];
      for (const k of Object.keys(a.cel)) { const p = lerChave(k); if (p && p.l === cab) cols.push(p.c); }
      cols.sort((x, y) => x - y);
      for (const col of cols) {
        const t = motor.valor(id, cab, col);
        if (typeof t !== 'string' || !t.trim()) continue;
        out.push({ id: id + '|' + col, rotulo: `${t.trim()} (${letraCol(col)})${id !== abaId ? ' · ' + a.nome : ''}`, faixa: `${pref}${letraCol(col)}${cab + 2}:${letraCol(col)}${MAX_LIN}` }); /* a coluna inteira, não só até a linha 200 */
      }
    }
    return out;
  };

  /** Exemplos tirados da própria planilha (colunas e valores de verdade) para as receitas do Montar a conta. */
  const amostrasDaPlanilha = () => {
    const out = {};
    const cab = linhaCabecalho(aba, motor, abaId);
    if (cab < 0) return out;
    const cols = [];
    for (const k of Object.keys(aba.cel)) { const p = lerChave(k); if (p && p.l === cab) cols.push(p.c); }
    cols.sort((x, y) => x - y);
    const textos = [];
    const titulos = [];
    for (const col of cols) {
      const t = motor.valor(abaId, cab, col);
      if (typeof t !== 'string' || !t.trim()) continue;
      const titulo = t.trim();
      const vals = [];
      for (let l = cab + 1; l <= Math.min(cab + 60, usado.lMax); l++) { const v = motor.valor(abaId, l, col); if (v != null && v !== '') vals.push({ v, l }); }
      if (!vals.length) continue;
      titulos.push(titulo);
      const nums = vals.filter((x) => typeof x.v === 'number');
      if (nums.length >= vals.length * 0.8) {
        const nf = estiloDe(c, aba.cel[chave(vals[0].l, col)]).nf;
        if (nf && ehFormatoData(nf)) { if (!out.data) out.data = { titulo }; } else if (!out.numero) out.numero = { titulo };
      } else {
        const strs = vals.filter((x) => typeof x.v === 'string').map((x) => x.v.trim()).filter(Boolean);
        if (strs.length) textos.push({ titulo, valores: strs, distintos: new Set(strs) });
      }
    }
    const categoria = textos.find((t) => t.distintos.size < t.valores.length);
    const chaveCol = textos.find((t) => t.distintos.size === t.valores.length) || textos[0];
    if (categoria) {
      const cont = new Map();
      for (const v of categoria.valores) cont.set(v, (cont.get(v) || 0) + 1);
      out.texto = { titulo: categoria.titulo, valor: [...cont.entries()].sort((a, b) => b[1] - a[1])[0][0] };
    } else if (chaveCol) out.texto = { titulo: chaveCol.titulo, valor: chaveCol.valores[0] };
    if (chaveCol) out.chave = { titulo: chaveCol.titulo, valor: chaveCol.valores[0] };
    const outra = titulos.find((t) => !out.chave || t !== out.chave.titulo);
    if (outra) out.outra = { titulo: outra };
    return out;
  };
  /** Valor de uma célula escrita como B2 ou Aba!B2 (null se vazia; undefined se o endereço não existe). */
  const valorDoEndereco = (t) => {
    const e = lerEndereco(t);
    if (!e) return undefined;
    const id = e.aba ? c.ordem.find((x) => c.abas[x].nome.toLowerCase() === String(e.aba).toLowerCase()) : abaId;
    if (!id) return undefined;
    const v = motor.valor(id, e.l1, e.c1);
    return v == null ? null : v;
  };

  /** N04: botão direito no cabeçalho (A, B, 1, 2...): seleciona e oferece inserir, excluir, ocultar, largura. */
  const abrirMenuCabecalho = (x, y, o) => {
    const ehCol = o.tipo === 'col';
    const f = normalFaixa(faixa);
    const inteira = ehCol ? f.l1 === 0 && f.l2 === MAX_LIN - 1 : f.c1 === 0 && f.c2 === MAX_COL - 1;
    const dentro = ehCol ? o.c >= f.c1 && o.c <= f.c2 : o.l >= f.l1 && o.l <= f.l2;
    const i = inteira && dentro ? (ehCol ? f.c1 : f.l1) : (ehCol ? o.c : o.l);
    const n = inteira && dentro ? (ehCol ? f.c2 - f.c1 + 1 : f.l2 - f.l1 + 1) : 1;
    if (!(inteira && dentro)) {
      setSel(ehCol
        ? { ativa: { l: Math.max(cl, G.l0), c: o.c }, faixas: [{ l1: 0, l2: MAX_LIN - 1, c1: o.c, c2: o.c }] }
        : { ativa: { l: o.l, c: Math.max(cc0, G.c0) }, faixas: [{ c1: 0, c2: MAX_COL - 1, l1: o.l, l2: o.l }] });
    }
    const eixoX = ehCol ? 'c' : 'l';
    const nome = (k) => (ehCol ? letraCol(k) : String(k + 1));
    const quais = quaisDe(ehCol, i, n);
    const plural = n === 1 ? '' : 's';
    const inserir = (onde) => {
      if (n > (ehCol ? 500 : 5000)) { cx.avisar(`Selecione até ${ehCol ? 500 : 5000} ${ehCol ? 'colunas' : 'linhas'} para inserir.`, { ic: 'aviso' }); return; }
      const em = onde === 'antes' ? i : i + n;
      estruturar(eixoX, em, n, `Inserir ${n === 1 ? (ehCol ? 'coluna ' + nome(em) : 'linha ' + nome(em)) : n + (ehCol ? ' colunas' : ' linhas')}`); /* D-118: por aqui o motor não era avisado e recalculava tudo */
    };
    const excluir = () => { const antes = contarRefErros(); estruturar(eixoX, i, -n, `Excluir ${quais}`, () => avisarRefs(antes)); };
    const mapa = ehCol ? 'ocC' : 'ocL';
    const ocultas = { some: (f) => { const m = aba[mapa] || {}; for (let k = Math.max(0, i - 1); k <= i + n; k++) if (m[k] && f(k)) return true; return false; } }; /* v0.6.45: sem listar um milhão de chaves a cada toque no cabeçalho */
    const reexibir = () => {
      const atual = { ...(aba[mapa] || {}) };
      for (const k of Object.keys(atual)) if (+k >= i - 1 && +k <= i + n) delete atual[k];
      mudar({ [`conteudo.abas.${abaId}.${mapa}`]: atual }, ehCol ? 'Reexibir colunas' : 'Reexibir linhas');
    };
    const ocultarEssas = () => { const atual = { ...(aba[mapa] || {}) }; const max = ehCol ? MAX_COL : MAX_LIN; for (let k = i, ate = i + n >= max ? max : i + Math.min(n, 100000); k < ate; k++) atual[k] = 1; mudar({ [`conteudo.abas.${abaId}.${mapa}`]: atual }, `Ocultar ${quais}`); };
    const tamanho = () => pedirTamanho({ cx, mudar, abaId, ehCol, i, n, atual: ehCol ? colunas.tam(i) || largPadrao(aba) : linhas.tam(i) || altPadrao(aba) });
    const ajustar = () => ajustarTamanho({ mudar, abaId, ehCol, i, n, autoAjustar, alturaDe: alturaDe() });
    const ro = somenteLeitura;
    setMenu({
      x, y,
      itens: ro ? [
        { nome: 'Copiar', ic: 'copiar', atalho: 'Ctrl+C', fazer: () => copiarPorBotao(false) },
        { nome: 'Seu perfil só permite ver', ic: 'ver', fazer: () => {}, desligado: 'Só leitura' },
      ] : [
        /* v0.6.194 (R51): o menu do cabeçalho com os nomes e a ordem do Excel; o que é só do Vértice fica no fim */
        { nome: 'Recortar', ic: 'recortar', atalho: 'Ctrl+X', fazer: () => setTimeout(() => copiarPorBotao(true), 0) },
        { nome: 'Copiar', ic: 'copiar', atalho: 'Ctrl+C', fazer: () => setTimeout(() => copiarPorBotao(false), 0) },
        { nome: 'Opções de Colagem:', icones: [
          { id: 'tudo', nome: 'Colar (Ctrl+V)', ic: 'colar', fazer: () => colarPorBotao('tudo') },
          { id: 'valores', nome: 'Valores', ic: 'n:colarValores', fazer: () => colarPorBotao('valores') },
          clipInterno && { id: 'formatos', nome: 'Formatação', ic: 'pincel', fazer: () => colarPorBotao('formatos') },
        ] },
        '-',
        { nome: ehCol ? (n === 1 ? 'Inserir' : `Inserir ${n} colunas`) : (n === 1 ? 'Inserir' : `Inserir ${n} linhas`), ic: 'inserir', dica: ehCol ? 'Põe colunas novas à esquerda' : 'Põe linhas novas acima', fazer: () => inserir('antes') },
        { nome: 'Excluir', ic: 'lixeira', perigo: true, dica: 'Excluir ' + quais, fazer: excluir },
        { nome: 'Limpar Conteúdo', ic: 'x', atalho: 'Delete', fazer: () => setTimeout(apagar, 0) },
        '-',
        { nome: 'Formatar Células…', ic: 'formatar', atalho: 'Ctrl+1', fazer: () => setJanela({ tipo: 'formato' }) },
        { nome: ehCol ? 'Largura da Coluna…' : 'Altura da Linha…', ic: ehCol ? 'setaDir' : 'setaBaixo', fazer: tamanho },
        { nome: 'Ocultar', ic: 'ver', fazer: ocultarEssas },
        { nome: 'Reexibir', ic: 'ver', fazer: reexibir, desligado: ocultas.some((k) => k >= i - 1 && k <= i + n) ? '' : `Nenhuma ${ehCol ? 'coluna' : 'linha'} oculta ao lado. Selecione as ${ehCol ? 'colunas' : 'linhas'} dos dois lados da que está oculta.` },
        '-',
        { nome: ehCol ? `Inserir ${n === 1 ? 'coluna' : n + ' colunas'} depois (à direita)` : `Inserir ${n === 1 ? 'linha' : n + ' linhas'} depois (abaixo)`, ic: 'inserir', fazer: () => inserir('depois') },
        { nome: ehCol ? 'Ajustar à largura do texto' : 'Ajustar à altura do texto', ic: 'ajustar', fazer: ajustar },
        ...(ehCol && n === 1 ? [{
          nome: (aba.zeros || {})[i] ? `Zeros à esquerda: perguntar de novo (hoje: ${aba.zeros[i] === 't' ? 'texto' : 'número'})` : 'Zeros à esquerda: sempre texto nesta coluna', ic: 'renomear',
          fazer: () => {
            const z = { ...(aba.zeros || {}) };
            if (z[i]) delete z[i]; else z[i] = 't';
            mudar({ [`conteudo.abas.${abaId}.zeros`]: Object.keys(z).length ? z : undefined }, z[i] ? `Coluna ${letraCol(i)}: zeros à esquerda como texto` : `Coluna ${letraCol(i)}: perguntar sobre zeros à esquerda`);
          },
        }] : []),
      ],
    });
  };

  /* ---------- Excel (v0.5.0) ---------- */
  /* v0.6.285 (Grok 199.5): o zoom de cada aba, mudado aqui, vai no arquivo do Excel */
  /* v0.6.302: junto com a célula escolhida, o canto e a aba aberta; vai à parte, para a planilha gigante continuar sendo montada aos poucos (a cópia desligava isso) */
  const vistaDaTela = () => { guardarLugar(); const gz = { ...(ler('pl-zoom-abas:' + ficha.id, null) || {}), [abaId]: z }, gl = ler('pl-lugar:' + ficha.id, null) || {}, abas = {}; for (const [id, A] of Object.entries(c.abas)) { const L = gl[id], base = L ? { ...(A.vistaXl && A.vistaXl.z ? { z: A.vistaXl.z } : {}), ...L } : A.vistaXl; abas[id] = vistaDeAgora(base, { z: gz[id] }); } return { abas, ativa: abaId }; };
  const salvarExcel = async (sabe, senha = null) => {
    if (sabe !== true && quantasDinamicas(c)) { /* v0.6.227: a tabela dinâmica vai de verdade; só avisa antes quando alguma vai só com os valores */
      const o = c.importado ? await lerOriginal(ficha.id) : null, so = dinamicasSoValores(c, motor, !!(o && o.blob));
      if (so.length) { cx.perguntar({ titulo: 'Salvar como Excel', texto: `${so.length === 1 ? `A tabela dinâmica da aba "${so[0].nome}" vai` : `${so.length} tabelas dinâmicas vão`} para o Excel só com os valores: ${so.map((x) => (so.length > 1 ? x.nome + ', ' : '') + x.motivo).join('; ')}. A lista de origem vai completa. Aqui no Vértice nada muda.`, confirmar: 'Salvar assim', aoConfirmar: () => salvarExcel(true, senha) }); return; }
    }
    try {
      cx.avisar('Montando o arquivo do Excel…', { ic: 'excel' });
      /* v0.6.13 (D-29): o original guardado no aparelho devolve o que o app não edita (macros, tabelas dinâmicas, segmentações...) */
      const o = c.importado ? await lerOriginal(ficha.id) : null;
      const orig = o && o.blob ? new Uint8Array(await o.blob.arrayBuffer()) : null;
      const r = await baixarXlsx(c, motor, ficha.nome, orig, senha, vistaDaTela());
      cx.avisar(`Excel${senha ? ' com senha' : ''} pronto: ${ficha.nome}.${r.macros ? 'xlsm' : 'xlsx'}${!senha && c.importado && c.importado.comSenha ? '. O arquivo de origem tinha senha; esta cópia saiu sem. Use Salvar com Senha para pôr uma.' : ''}${r.avisos.length ? '. ' + r.avisos.join(' ') : ''}`, { ic: 'excel', longo: true });
    } catch (e) {
      cx.avisar('Não deu para montar o Excel: ' + (e.message || e), { ic: 'aviso', longo: true });
    }
  };

  /* ---------- comandos da faixa ---------- */
  /* ---------- v0.5.1: lista suspensa, validação de dados, formatação condicional e comentários ---------- */
  const faixasDoAlvo = (j) => (j && j.faixas ? j.faixas : sel.faixas).map((f) => normalFaixa(f));
  const abrirLista = () => {
    if (somenteLeitura || editRef.current) return;
    const { l, c: col } = sel.ativa;
    const reg = listaDaCelula(aba, l, col);
    if (!reg) return;
    const r = opcoesLista(motor, c, abaId, reg, l, col);
    setBalao(null);
    setLista({ l, c: col, itens: r.itens, aviso: r.erro || null, literal: !!r.literal, rol: rolRef.current ? { x: rolRef.current.scrollLeft, y: rolRef.current.scrollTop } : null }); /* v0.6.46: onde estava a rolagem (a lista fecha se a planilha rolar) */
  };
  const escolherDaLista = (it) => {
    if (!lista) return;
    const { l, c: col } = lista;
    const k = chave(l, col);
    const atual = celOuHerdada(aba, l, col, aba.cel[k]) || {};
    const est = estiloDe(c, atual);
    const lote = new O.Lote(c);
    const nova = { ...atual };
    delete nova.v; delete nova.f; delete nova.da; delete nova.lg;
    let v = it.v;
    if (lista.literal) { const r = lerEntrada(it.t, est.nf || 'General'); v = r.v !== undefined ? r.v : it.t; }
    nova.v = paraGuardarValor(v);
    lote.por(abaId, k, nova);
    setLista(null);
    aplicarLote(lote, `Escolher da lista em ${k}`);
    setTimeout(voltarFocoGrade, 0);
  };
  const aplicarValidacao = (regra) => {
    const alvo = faixasDoAlvo(janela);
    const antes = (aba.val || []).map((r) => { const fx = tirarDeFaixas(r.fx, alvo); return fx ? { ...r, fx } : null; }).filter(Boolean);
    mudar({ [`conteudo.abas.${abaId}.val`]: [{ ...regra, fx: textoFaixas(alvo) }, ...antes] }, 'Validação de dados');
  };
  const limparValidacao = () => {
    const alvo = faixasDoAlvo(janela);
    const resto = (aba.val || []).map((r) => { const fx = tirarDeFaixas(r.fx, alvo); return fx ? { ...r, fx } : null; }).filter(Boolean);
    mudar({ [`conteudo.abas.${abaId}.val`]: resto.length ? resto : undefined }, 'Limpar validação de dados');
  };
  const salvarCondicionais = (regras) => mudar({ [`conteudo.abas.${abaId}.cf`]: regras.length ? regras : undefined }, 'Formatação condicional');
  const nomeDoAutor = nomeDoAparelho; /* v0.6.72 (P1): o nome mora em nucleo/quem.js */
  const guardarAutor = guardarNomeDoAparelho;
  const salvarComentario = (l, col, obj) => {
    guardarAutor(obj.a);
    const k = chave(l, col);
    mudar({ [`conteudo.abas.${abaId}.com`]: { ...(aba.com || {}), [k]: obj } }, `Comentário em ${k}`);
  };
  const excluirComentario = (l, col) => {
    const k = chave(l, col);
    const resto = { ...(aba.com || {}) };
    delete resto[k];
    mudar({ [`conteudo.abas.${abaId}.com`]: Object.keys(resto).length ? resto : undefined }, `Excluir comentário de ${k}`);
  };
  useEffect(() => { setLista(null); setBalao((b) => (b && b.fixo && (b.l !== sel.ativa.l || b.c !== sel.ativa.c) ? null : b)); }, [sel.ativa.l, sel.ativa.c, abaId]); /* v0.6.197: o balão aberto pelo Próximo/Anterior some quando a seleção sai da célula */
  useEffect(() => { if (edit) { if (lista) setLista(null); if (balao) setBalao(null); } }, [edit]); // eslint-disable-line react-hooks/exhaustive-deps -- v0.6.287 (L-201): sem o "if", cada letra digitada deixava um desenho inútil na fila; num aparelho lento a fila não esvaziava e o React parava (erro 185), perdendo a letra

  /* ---------- v0.6.3: Classificar, Filtrar, Remover duplicados e Travar modelo ---------- */
  const valorDeDados = (l, cc) => { const v = motor.valor(abaId, l, cc); return v && typeof v === 'object' && !ehErro(v) ? null : v; };
  const textoDeDados = (l, cc) => textoCelula(motor, c, abaId, l, cc).t;
  /* v0.6.24 parte 2: os filtros do Excel olham também o valor e a cor da célula */
  /* a cor do filtro é a pintada na célula (as faixas do estilo de tabela não contam, como no Excel) */
  const xDados = { valorDe: valorDeDados, corDe: (l, cc) => { const e = estiloDe(c, aba.cel[chave(l, cc)]); return { fundo: e.fundo || '', cor: e.cor || '' }; } };
  /** A área da tabela: a seleção (se tem mais de uma célula), a área do filtro ou a região em volta da célula ativa. */
  const areaDeDados = () => {
    const f = normalFaixa(faixa);
    if ((f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) > 1) return ateOUsado(f); /* v0.6.330 (D-329): colunas inteiras ou a planilha inteira: só até onde há dados (a Estatística Descritiva travava a tela) */
    const ff = D.faixaDoFiltro(aba.fil);
    if (ff && f.l1 >= ff.l1 && f.l1 <= ff.l2 && f.c1 >= ff.c1 && f.c1 <= ff.c2) return ff;
    return regiaoAtual(f.l1, f.c1);
  };
  const temCabecalho = (f) => {
    let n = 0, txt = 0;
    for (let cc = f.c1; cc <= f.c2; cc++) { const v = valorDeDados(f.l1, cc); if (v === '' || v == null) continue; n++; if (typeof v === 'string' && !ehErro(v)) txt++; }
    return n > 0 && txt === n;
  };
  const abrirClassificar = () => {
    const f = areaDeDados();
    if (f.l2 - f.l1 < 1) { cx.avisar('Clique numa célula da tabela (ou escolha a área) para pôr em ordem.', { ic: 'aviso' }); return; }
    setJanela({ tipo: 'classificar', f, cab: temCabecalho(f), col: sel.ativa.c });
  };
  const aplicarClassificar = (f, { niveis, cabecalho }) => {
    const n = (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1); let erro = null, naHora = true;
    mexerEmMuitas({ n, fazendo: 'Ordenando…', rotulo: 'Classificar', passos: (cc) => D.passosClassificar(cc, abaId, f, niveis, { cabecalho, valorDe: valorDeDados }), depois: (r, entrou) => {
      if (r.erro) { if (naHora) erro = r.erro; else cx.avisar(r.erro, { ic: 'aviso' }); return; }
      setJanela(null);
      if (!entrou && r.lote.vazio) cx.avisar('Já estava nessa ordem.', { ic: 'classificar' }); else if (entrou) /* v0.6.285 (Grok 242.2): na aba protegida fica o aviso da proteção */ cx.avisar(`${r.linhas} linhas em ordem.${r.total != null ? ` A linha de total (${r.total + 1}) ficou embaixo.` : ''} Dá para desfazer.`, { ic: 'classificar' });
    } });
    naHora = false; if (erro) return erro; setJanela(null);
    return null;
  };
  /* v0.6.40 (T2): cada tabela tem o filtro dela; Filtrar, Limpar e Reaplicar valem para o filtro da célula (o da tabela ou o da aba) */
  const gravarFiltro = (fil, rotulo, k = null) => gravarFiltroComAviso({ c, abaId, k, fil, rotulo, mudar, avisar: cx.avisar, textoDe: textoDeDados, x: xDados });
  const alternarFiltro = () => { setMenuFiltro(null); alternarFiltroDaCelula({ c, abaId, ativa: sel.ativa, area: areaDeDados, mudar, avisar: cx.avisar, ler: { textoDe: textoDeDados, x: xDados } }); };
  const reaplicarFiltro = () => {
    const a = alvoDoFiltro(c, abaId, sel.ativa.l, sel.ativa.c);
    if (!a.fil) { cx.avisar('Esta aba não tem filtro. Use Filtrar primeiro.', { ic: 'aviso' }); return; }
    gravarFiltro(a.fil, 'Reaplicar o filtro', a.k);
  };
  const abrirDuplicados = () => {
    const f = areaDeDados();
    if (f.l2 - f.l1 < 1) { cx.avisar('Clique numa célula da tabela (ou escolha a área) para procurar linhas repetidas.', { ic: 'aviso' }); return; }
    setJanela({ tipo: 'duplicados', f, cab: temCabecalho(f) });
  };
  const aplicarDuplicados = (f, { colunas, cabecalho }) => {
    let erro = null, naHora = true;
    mexerEmMuitas({ n: (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1), fazendo: 'Removendo…', rotulo: 'Remover duplicados', passos: (cc) => D.passosRemoverDuplicados(cc, abaId, f, colunas, { cabecalho, valorDe: valorDeDados }), depois: (r) => {
      if (r.erro) { if (naHora) erro = r.erro; else cx.avisar(r.erro, { ic: 'aviso' }); return; }
      setJanela(null); if (!r.removidas) { cx.avisar('Nenhuma linha repetida.', { ic: 'dupl' }); return; }
      cx.avisar(`${r.removidas} linha${r.removidas > 1 ? 's' : ''} repetida${r.removidas > 1 ? 's' : ''} removida${r.removidas > 1 ? 's' : ''}; ficaram ${r.restantes}. Dá para desfazer.`, { ic: 'dupl' });
    } });
    naHora = false; if (!erro) setJanela(null); return erro; /* na planilha gigante a janela fecha e o trabalho segue na barra de baixo */
  };
  const liberarSelecao = (liberar) => {
    const faixas = sel.faixas.map(normalFaixa);
    if (liberar && faixas.some((f) => (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) > 20000)) { cx.avisar('Escolha uma área menor (até 20 mil células) para liberar.', { ic: 'aviso' }); return; }
    aplicarLote(D.liberarCelulas(c, abaId, faixas, liberar), liberar ? 'Liberar células' : 'Travar células');
  };

  /* ---------- v0.6.3: Tabela, Coluna de status e Link ---------- */
  const abrirTabela = () => {
    const f = areaDeDados();
    if (f.l2 - f.l1 < 1) { cx.avisar('Clique numa célula dos dados (ou escolha a área) para formatar como tabela.', { ic: 'aviso' }); return; }
    setJanela({ tipo: 'tabela', f, cab: temCabecalho(f), nome: I.nomeNovoDeTabela(c) });
  };
  const aplicarTabela = (f, op) => { const e = tv.criar(f, op, valorDeDados); if (!e) { setJanela(null); setTimeout(voltarFocoGrade, 0); } return e; };
  const abrirStatus = () => {
    const f = normalFaixa(faixa);
    const area = I.areaDeStatus(f, (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) > 1 ? null : regiaoAtual(f.l1, f.c1));
    setJanela({ tipo: 'status', fx: textoFaixa(area), col: area.c1 });
  };
  const aplicarStatus = ({ fx, itens }) => {
    const r = I.montarStatus(c, abaId, fx, itens);
    if (r.erro) return r.erro;
    setJanela(null);
    mudar(r.mud, 'Coluna de status');
    cx.avisar(`Coluna de status criada em ${r.fx} com ${r.opcoes} opções.`, { ic: 'status' });
    setTimeout(voltarFocoGrade, 0);
    return null;
  };
  const salvarLink = (l, col, { tipo, campos, texto }) => {
    const r = I.novoLink(tipo, campos, c);
    if (r.erro) return r.erro;
    setJanela(null);
    aplicarLote(I.colocarLink(c, abaId, l, col, r.lk, texto), 'Link');
    cx.avisar('Link feito. Para abrir, escolha a célula e clique em "Abrir" embaixo dela.', { ic: 'link' });
    setTimeout(voltarFocoGrade, 0);
    return null;
  };
  const removerLink = (l, col) => { setJanela(null); aplicarLote(I.tirarLink(c, abaId, l, col), 'Tirar o link'); setTimeout(voltarFocoGrade, 0); };
  const abrirLink = (lk) => {
    if (!lk) return;
    if (lk.t === 'n') { const r = motor.refDeTexto(lk.n, abaId); if (r) irPara({ abaId: r.abaId, l1: r.l1, c1: r.c1, l2: r.l2, c2: r.c2 }); else cx.avisar(`O nome "${lk.n}" desse link não existe mais.`, { ic: 'aviso' }); return; }
    if (lk.t === 'f') { cx.avisar(`Este link leva a um arquivo do computador (${I.descreverLink(lk)}), e o navegador não abre arquivo daqui. Abra pelo Vértice ou pela pasta. O link volta ao salvar como Excel.`, { ic: 'info' }); return; }
    if (lk.t === 'a') {
      if (!c.abas[lk.a]) { cx.avisar('A aba desse link foi apagada.', { ic: 'aviso' }); return; }
      const p = lerChave(lk.r) || { l: 0, c: 0 };
      irPara({ abaId: lk.a, l: p.l, c: p.c });
      return;
    }
    const u = I.urlSegura(lk.u);
    if (!u) { cx.avisar('Esse endereço não é seguro para abrir.', { ic: 'aviso' }); return; }
    window.open(u, '_blank', 'noopener,noreferrer');
  };

  const usarFuncao = (f) => { anotarUso(f.en); if (editRef.current && editRef.current.texto.startsWith('=')) inserirNoCursor(f.pt + '('); else comecarEdicao({ texto: '=' + f.pt + '(', modo: 'entrar' }); };
  const abrirIrEspecial = (valor) => { /* v0.6.316: vale também para quem só consulta */
        const ir = (op) => { const r = irEspecial({ c, abaId, motor, faixas: sel.faixas.map(normalFaixa), ativa: sel.ativa, ...op }); if (r.erro) return r.erro; const a = r.faixas[0], dentro = r.faixas.some((f) => sel.ativa.l >= f.l1 && sel.ativa.l <= f.l2 && sel.ativa.c >= f.c1 && sel.ativa.c <= f.c2), at = dentro ? sel.ativa : { l: a.l1, c: a.c1 }; setSel({ ativa: at, faixas: r.faixas }); setTimeout(() => mostrarCelula(at.l, at.c, {}), 0); cx.avisar(`${r.n.toLocaleString('pt-BR')} ${r.n === 1 ? 'célula escolhida' : 'células escolhidas'}.${op.tipo === 'branco' ? ' Escreva e aperte Ctrl+Enter para preencher todas.' : ''}`, { ic: 'check' }); return ''; };
        if (valor && TIPOS_IR.some(([k]) => k === valor)) { const e = ir({ tipo: valor }); if (e) cx.avisar(e, { ic: 'info' }); return; }
        cx.perguntar({ Componente: JanelaIrEspecial, props: { subtitulo: contaCelulas(sel.faixas) > 1 ? `Dentro de ${nomeSel()}` : 'Na aba inteira', aoIr: ir } });
      };
  const trata = (id) => {
    if (REPETE.test(id)) ultimaAcao.current = { cmd: id }; /* v0.6.342: o F4 repete */
    if (id.startsWith('editar.irEspecial') && !painelAtivo) { abrirIrEspecial(id.split('|')[1]); return true; }
    const ed = (fn) => { if (somenteLeitura) { cx.avisar('Seu perfil não permite esta ação.', { ic: 'aviso' }); return true; } fn(); return true; };
    /* v0.6.7: na aba Painel, os comandos de células não valem; Imprimir e PDF fazem o painel numa página */
    if (painelAtivo) {
      /* v0.6.8 (Grok): Ctrl+P e Imprimir fazem o PDF do painel numa página (a janela de impressão escondida não abria em todo navegador) */
      if (id === 'arquivo.imprimir') { baixarPdfPainel(true); return true; }
      if (id === 'arquivo.exportarPDF' || id === 'impressao.configurar') { baixarPdfPainel(); return true; }
      if (/^(formatar|planilha\.(inserir|excluir|limpar|ocultar|reexibir|altura|largura|ajustar)|formula|dados|impressao|exibir\.congelar)/.test(id) || id === 'editar.localizar' || /^editar\.(colar|recortar)/.test(id) || id.startsWith('inserir.grafico') || id === 'inserir.tabela' || id === 'inserir.status' || id === 'inserir.link' || id === 'inserir.formas' || id === 'inserir.imagem' || id === 'inserir.botao' || id === 'inserir.assinatura' || id === 'editar.comentar') {
        cx.avisar('Esta aba é um Painel: use a aba Painel da faixa para pôr gráficos, números, textos e tabelas.', { ic: 'info' });
        return true;
      }
    }
    if (id.startsWith('tabela.')) return tv.executar(id);
    /* v0.6.21 parte 2: tipo do gráfico, conta da AutoSoma, função da Biblioteca e Formatar › altura e largura (faixaExtra.js) */
    const extra = tratarFaixaExtra(id, { ed, segmentacao: () => abrirInserirSegmentacao({ c, abaId, ativa: sel.ativa, motor, mudar, cx }), linhaTempo: () => abrirInserirLinhaDoTempo({ c, abaId, ativa: sel.ativa, motor, mudar, cx }), dinamica: () => abrirDinamica({ c, abaId, ativa: sel.ativa, faixa, motor, mudar, cx, trocarAba, redesenhar: () => setRol((r) => ({ ...r })) }), subtotal: () => abrirSubtotal({ c, abaId, area: areaDeDados(), textoDe: textoDeDados, mudar, cx }), contorno: (cmd) => executarContorno(cmd, { aba, abaId, faixa, mudar, cx }), textoColunas: () => abrirTextoColunas({ c, abaId, faixa, textoDe: textoDeDados, aplicarLote, cx }), novoGrafico: novoGraficoJanela, autoSoma, usarFuncao, procurarFuncao: (cat) => setJanela({ tipo: 'funcoes', cat }), tamanho: (a) => pedirTamanho({ cx, mudar, abaId, ...a }), ajustar: (a) => ajustarTamanho({ mudar, abaId, autoAjustar, alturaDe: alturaDe(), ...a }),
      medida: (ehCol) => { const f = normalFaixa(faixa), i = ehCol ? f.c1 : f.l1, n = (ehCol ? f.c2 : f.l2) - i + 1; return { i, n, atual: ehCol ? colunas.tam(i) || largPadrao(aba) : linhas.tam(i) || altPadrao(aba) }; },
      imp: normalizarImp(aba.imp), mudarImp, janelaImp: (secao) => setJanela({ tipo: 'imprimir', secao }), avisar: cx.avisar, faixa, ativa: sel.ativa, zoom: setZ, congelar: (v, rot) => mudar({ [`conteudo.abas.${abaId}.cong`]: v }, rot),
      ordenar: (desc) => { const f = areaDeDados(), rg = D.pedeExpandir(f, regiaoAtual(f.l1, f.c1)); if (rg) { setJanela({ tipo: 'expandirOrdem', f, rg, desc, col: sel.ativa.c }); return; } const e = f.l2 - f.l1 < 1 ? 'Clique numa célula da tabela para pôr em ordem.' : aplicarClassificar(f, { niveis: [{ col: sel.ativa.c, desc }], cabecalho: temCabecalho(f) }); if (e) cx.avisar(e, { ic: 'aviso' }); },
      limparFiltro: () => { if (limparFiltroAvancado({ aba, abaId, mudar, cx })) return true; const a = alvoDoFiltro(c, abaId, sel.ativa.l, sel.ativa.c); return D.filtroAtivo(a.fil) ? gravarFiltro(D.semCriterios(a.fil), 'Limpar filtro', a.k) : cx.avisar('Este filtro não tem critério.', { ic: 'filtro' }); } });
    if (extra !== undefined) return extra;
    { const x3 = tratarExcel3(id, { c, abaId, aba, motor, ativa: sel.ativa, faixa, faixas: sel.faixas, mudar, cx, ed, regiao: regiaoAtual, textoDe: textoDeDados, alternarInspecao: () => setInspAberta((v) => !v), alternarComparar: () => setCompAberta((v) => !v) }); if (x3 !== undefined) return x3; const x3b = tratarExcel4(id, { c, abaId, aba, motor, ativa: sel.ativa, faixa, faixas: sel.faixas, mudar, cx, ed, regiao: regiaoAtual, area: areaDeDados, trocarAba, trata, somenteLeitura, usado, setPrefs, ficha, painel: (k) => setPainelL((v) => (v === k ? '' : k)), ancora: ancoraNova, porObjeto: (o, rot) => { if (objs.length >= MAX_OBJETOS) { cx.avisar(`No máximo ${MAX_OBJETOS} objetos por aba.`, { ic: 'aviso' }); return false; } if (gravarObjs([...objs, o], rot) === false) return false; setObjSel(o.id); return true; }, objs, escolhidos, gravarObjs, painelSelecao: () => setPainelSel((v) => !v), zoomDe: (k) => (k === abaId ? z : zoomDa(k)), porZooms: (q) => { gravar('pl-zoom-abas:' + ficha.id, { ...(ler('pl-zoom-abas:' + ficha.id, null) || {}), ...q }); if (q[abaId]) setZ(q[abaId]); }, dividir, dividida: !!dividida, redesenhar: () => setDensidade((n) => n + 1), grade: { linhas, colunas, cores, familia, mesclas: mesc } }); if (x3b !== undefined) return x3b; const x4 = tratarArquivosFotos(id, { c, abaId, aba, motor, ativa: sel.ativa, mudar, cx, ed, nome: ficha.nome, vistaDaTela }); if (x4 !== undefined) return x4; const x6 = tratarProtecao(id, { c, abaId, aba, faixas: sel.faixas, mudar, cx, ed, abrirTravar: () => setJanela({ tipo: 'travar' }) }); if (x6 !== undefined) return x6; const x5 = tratarHipoteses(id, { c, abaId, aba, motor, ativa: sel.ativa, faixa, faixas: sel.faixas, mudar, cx, ed, regiao: regiaoAtual, trocarAba, somenteLeitura }); if (x5 !== undefined) return x5; } /* v0.6.231, v0.6.232 e v0.6.239 */
    /* v0.6.21 (faixa igual ao Excel): escolha feita nas caixas da faixa: "comando|valor" */
    if (id.includes('|')) {
      const [base, v] = [id.slice(0, id.indexOf('|')), id.slice(id.indexOf('|') + 1)];
      if (base === 'formatar.fonte' && v.startsWith('f:')) return ed(() => formatarSel((e) => ({ ...e, fonte: v.slice(2) || undefined }), 'Fonte'));
      if (base === 'formatar.fonte' && v.startsWith('t:')) return ed(() => { const t = Number(v.slice(2)); if (t >= 6 && t <= 96) formatarSel((e) => ({ ...e, tam: t === 11 ? undefined : t }), 'Tamanho da letra'); });
      /* v0.6.194 (R51): Orientação e Estilos de Célula, como no Excel 365 */
      if (base === 'editar.colar' && ['formulas', 'transpor', 'formatos', 'vinculo', 'valores'].includes(v)) return ed(() => colarPorBotao(v)); /* v0.6.198 (R51): a setinha do Colar */
      /* v0.6.195 (R51): Inserir › Símbolo, como no Excel: entra na célula, no lugar do cursor */
      if (base === 'inserir.simbolo' && v) return ed(() => { const e = editRef.current; if (e) setEdit({ ...e, texto: e.texto.slice(0, e.cursor) + v + e.texto.slice(e.cursor), cursor: e.cursor + v.length }); else { const x = aba.cel[chave(sel.ativa.l, sel.ativa.c)]; const t = textoParaEditar(x, estiloDe(c, x)); comecarEdicao({ modo: 'editar', texto: t + v }); } });
      if (base === 'formatar.orientacao') return ed(() => { /* v0.6.197 (R51): o texto girado aumenta a altura da linha, como no Excel (só aumenta; a mesma ação no Desfazer) */
        const g = Number(v), lote = O.mudarEstilo(c, abaId, sel.faixas, (e) => ({ ...e, rot: g > 0 ? g : undefined })); if (lote.vazio) return;
        const cv = document.createElement('canvas').getContext('2d'), familia = familiaDa(c);
        const medir = (l, col) => { const tx = textoCelula(motor, c, abaId, l, col); if (!tx.t) return null; cv.font = fonteCanvas(tx.e, 1, familia); return { larg: cv.measureText(String(tx.t)).width, tam: (tx.e.tam || FONTE_PADRAO) * (4 / 3) * 0.9, n: [...String(tx.t)].length }; };
        mudar({ ...lote.mudancas(), ...alturasParaGirar({ abaId, faixas: sel.faixas, rot: g, altAtual: (l) => (aba.alt && aba.alt[l] != null ? aba.alt[l] : altPadrao(aba)), medir }) }, g ? 'Orientação do texto' : 'Sem orientação'); });
      if (base === 'formatar.estiloCelula') return ed(() => { const meu = v.startsWith('p:') && (c.estCel || [])[+v.slice(2)], pr = ESTILOS_CELULA[v]; if (meu) formatarSel((e) => ({ ...meu.e, ...(e.ck ? { ck: true } : {}) }), 'Estilo de célula: ' + meu.nome); /* v0.6.333 */ if (pr) formatarSel((e) => comEstiloCelula(e, pr), 'Estilo de célula: ' + pr.nome); });
      if (base === 'formatar.formatoNumero' && v === 'alinhamento') return ed(() => setJanela({ tipo: 'formato', aba: 'alinhamento' }));
      if (base === 'formatar.formatoNumero') return ed(() => { const f = FORMATOS.find((x) => x.id === v); if (f) formatarSel((e) => ({ ...e, nf: f.cod === 'General' ? undefined : f.cod }), 'Formato ' + f.nome); });
      return false;
    }
    switch (id) {
      case 'inserir.painel': return ed(novoPainel);
      case 'painel.grafico': return ed(() => adicionarPeca('grafico'));
      case 'painel.numero': return ed(() => adicionarPeca('numero'));
      case 'painel.texto': return ed(() => adicionarPeca('texto'));
      case 'painel.tabela': return ed(() => adicionarPeca('tabela'));
      case 'painel.arrumar': return ed(() => { if (!painelAtivo) return; const n = arrumar(pecas); if (JSON.stringify(n) === JSON.stringify(pecas)) cx.avisar('O painel já está arrumado.', { ic: 'info' }); else gravarPecas(n, 'Arrumar o painel'); });
      case 'painel.mudar': return ed(() => abrirPeca(pecas.find((q) => q.id === pecaSel)));
      case 'painel.excluir': return ed(() => { if (!pecaSel) { cx.avisar('Escolha uma peça do painel (clique nela).', { ic: 'info' }); return; } excluirPeca(pecaSel); });
      case 'painel.pdf': if (!painelAtivo) { cx.avisar('Abra uma aba de Painel.', { ic: 'info' }); return true; } baixarPdfPainel(); return true;
      case 'formatar.negrito': return ed(() => alternarEstilo('b', 'Negrito'));
      case 'formatar.italico': return ed(() => alternarEstilo('i', 'Itálico'));
      case 'formatar.sublinhado': return ed(() => alternarEstilo('u', 'Sublinhado'));
      case 'formatar.tachado': return ed(() => alternarEstilo('st', 'Tachado')); /* v0.6.23: Ctrl+5 */
      case 'formatar.sobrescrito': case 'formatar.subscrito': return ed(() => porPosicao(id === 'formatar.sobrescrito' ? 'super' : 'sub'));
      case 'formatar.corFonte': return ed(() => setJanela({ tipo: 'corFonte' }));
      case 'formatar.preenchimento': return ed(() => setJanela({ tipo: 'fundo' }));
      case 'formatar.bordas': return ed(() => abrirMenuBordas());
      case 'formatar.esquerda': return ed(() => alinharSel('e', 'Alinhar à esquerda'));
      case 'formatar.centro': return ed(() => alinharSel('c', 'Centralizar'));
      case 'formatar.aumentarRecuo': case 'formatar.diminuirRecuo': return ed(() => formatarSel((e) => { const n = Math.max(0, Math.min(15, (e.ind || 0) + (id === 'formatar.aumentarRecuo' ? 1 : -1))); return { ...e, ind: n || undefined, al: n && e.al !== 'd' ? 'e' : e.al }; }, id === 'formatar.aumentarRecuo' ? 'Aumentar recuo' : 'Diminuir recuo')); /* v0.6.194 (R51) */
      case 'editar.repetir': { const u = ultimaAcao.current; if (!u) { cx.avisar('Ainda não há o que repetir: mude a letra, a cor, a borda ou insira uma linha e use o F4 em outro lugar.', { ic: 'info' }); return true; } return ed(() => { if (u.cmd) trata(u.cmd); else if (u.borda) bordear(...u.borda); else formatarSel(u.fn, u.rotulo); }); } /* v0.6.342 */
      case 'editar.irParaPl': setTimeout(() => { const n = document.querySelector('.pl-nome'); if (n) n.focus(); }, 0); cx.avisar('Ir para: escreva o endereço ou o nome na Caixa de Nome e aperte Enter.', { ic: 'busca' }); return true;
      case 'formatar.direita': return ed(() => alinharSel('d', 'Alinhar à direita'));
      case 'formatar.quebrar': return ed(() => alternarEstilo('qb', 'Quebrar texto'));
      /* v0.6.21 (faixa igual ao Excel) */
      case 'formatar.cima': return ed(() => formatarSel((e) => ({ ...e, av: e.av === 't' ? undefined : 't' }), 'Alinhar em cima'));
      case 'formatar.meio': return ed(() => formatarSel((e) => ({ ...e, av: e.av === 'm' || e.av === 'c' ? undefined : 'm' }), 'Alinhar no meio'));
      case 'formatar.baixo': return ed(() => formatarSel((e) => { const n = { ...e }; delete n.av; return n; }, 'Alinhar embaixo'));
      case 'formatar.aumentarFonte': case 'formatar.diminuirFonte': return ed(() => {
        const tr = estilosTrecho(), atual = (tr ? tr[0] : estiloAtivo).tam || 11, sobe = id === 'formatar.aumentarFonte';
        const novo = sobe ? TAMANHOS_LETRA.find((t) => t > atual) : [...TAMANHOS_LETRA].reverse().find((t) => t < atual);
        if (novo) formatarSel((e) => ({ ...e, tam: novo === 11 ? undefined : novo }), sobe ? 'Aumentar a letra' : 'Diminuir a letra');
      });
      case 'formatar.mesclar': return ed(() => alternarMescla()); case 'formatar.mesclarAtraves': case 'formatar.mesclarCelulas': case 'formatar.desmesclar': return ed(() => outrasMesclas(id)); /* v0.6.176 */
      case 'formatar.moeda': return ed(() => formatarSel((e) => ({ ...e, nf: FORMATO_MOEDA }), 'Formato moeda'));
      case 'formatar.porcentagem': return ed(() => formatarSel((e) => ({ ...e, nf: FORMATO_PCT }), 'Formato porcentagem'));
      case 'formatar.milhar': return ed(() => formatarSel((e) => ({ ...e, nf: '#,##0.00' }), 'Separador de milhares'));
      case 'formatar.maisCasas': return ed(() => formatarSel((e) => ({ ...e, nf: mudarCasas(e.nf || 'General', 1, motor.valor(abaId, sel.ativa.l, sel.ativa.c)) }), 'Mais casas decimais'));
      case 'formatar.menosCasas': return ed(() => formatarSel((e) => ({ ...e, nf: mudarCasas(e.nf || 'General', -1, motor.valor(abaId, sel.ativa.l, sel.ativa.c)) }), 'Menos casas decimais'));
      case 'formatar.formatoNumero': return ed(() => setJanela({ tipo: 'formato' }));
      case 'formatar.fonte': return ed(() => setJanela({ tipo: 'fonte' }));
      case 'formatar.limpar': return ed(() => aplicarLote(O.limparFormatos(c, abaId, sel.faixas), 'Limpar formatos'));
      case 'editar.copiar': copiarPorBotao(false); return true;
      case 'editar.recortar': return ed(() => copiarPorBotao(true));
      case 'editar.colar': return ed(() => colarPorBotao('tudo'));
      case 'editar.colarValores': return ed(() => colarPorBotao('valores'));
      case 'editar.pincel': return ed(() => { /* v0.6.317: leva o desenho da faixa inteira; dois toques no botão deixam ligado até o Esc, como no Excel */
        if (pincel) { if (!pincel.fixo && Date.now() - pincel.em < 900) { setPincel({ ...pincel, fixo: true }); cx.avisar('Pincel ligado: vale para quantas faixas quiser. Esc desliga.', { ic: 'pincel' }); } else setPincel(null); return; }
        const f = normalFaixa(faixa), lim = { ...f, l2: Math.min(f.l2, Math.max(f.l1, usado.lMax)), c2: Math.min(f.c2, Math.max(f.c1, usado.cMax)) }; if ((lim.l2 - lim.l1 + 1) * (lim.c2 - lim.c1 + 1) > 50000) { cx.avisar('Escolha até 50 mil células para o Pincel.', { ic: 'aviso' }); return; }
        setPincel({ clip: tudo(O.passosCopiar(c, abaId, lim, null)), em: Date.now(), fixo: false }); cx.avisar('Toque na célula ou arraste na faixa que vai receber o formato.', { ic: 'pincel' }); });
      case 'editar.localizar': setJanela({ tipo: 'localizar' }); return true;
      case 'editar.selecionarTudo': setSel({ ativa: sel.ativa, faixas: [{ l1: 0, c1: 0, l2: MAX_LIN - 1, c2: MAX_COL - 1 }] }); return true;
      case 'editar.preencherBaixo': case 'editar.preencherCima': return ed(() => { /* v0.6.316: também para cima; na lista filtrada, a partir da primeira que aparece */
        const cima = id === 'editar.preencherCima', f = cima ? ateOUsado(normalFaixa(faixa)) : normalFaixa(faixa), some = O.filtrada(aba), rot = cima ? 'Preencher para cima' : 'Preencher para baixo', d = cima ? 'c' : 'b'; let a = cima ? f.l2 : f.l1; const p = cima ? -1 : 1;
        if (f.l1 === f.l2) { a -= p; while (a >= 0 && a < MAX_LIN && some(a)) a -= p; if (a < 0 || a >= MAX_LIN) return; preencherMuitas({ ...f, l1: a, l2: a }, f, d, rot); return; }
        while (a >= f.l1 && a <= f.l2 && some(a)) a += p; if (a < f.l1 || a > f.l2 || (cima ? a === f.l1 : a === f.l2)) return; preencherMuitas({ ...f, l1: a, l2: a }, cima ? { ...f, l2: a - 1 } : { ...f, l1: a + 1 }, d, rot);
      });
      case 'editar.preencherEsquerda': return ed(() => { const f = ateOUsado(normalFaixa(faixa)); if (f.c1 === f.c2) { if (f.c1 >= MAX_COL - 1) return; preencherMuitas({ ...f, c1: f.c1 + 1, c2: f.c1 + 1 }, f, 'e', 'Preencher para a esquerda'); return; } preencherMuitas({ ...f, c1: f.c2 }, { ...f, c2: f.c2 - 1 }, 'e', 'Preencher para a esquerda'); });
      case 'editar.preencherSerie': return ed(() => { const f0 = normalFaixa(faixa), f = { ...f0, l2: Math.min(f0.l2, Math.max(f0.l1, f0.l1 + 199999)), c2: Math.min(f0.c2, f0.c1 + 2000) }; cx.perguntar({ Componente: JanelaSerie, props: { inicial: palpiteDaSerie(c, abaId, f), lerLimite: (t) => { const r = lerEntrada(t, 'General'); return typeof r.v === 'number' ? r.v : NaN; }, aoAplicar: (op) => { const r = preencherSerie(c, abaId, f, op); if (r.erro) return r.erro; if (!aplicarLote(r.lote, 'Preencher série')) return 'Não deu para preencher aqui.'; setSel({ ativa: sel.ativa, faixas: [r.area] }); return ''; } } }); });
      case 'formula.nomesDaSelecao': return ed(() => {
        const f = normalFaixa(faixa), lim = { ...f, l2: Math.min(f.l2, Math.max(f.l1, usado.lMax)), c2: Math.min(f.c2, Math.max(f.c1, usado.cMax)) }, txt = (l, k) => textoCelula(motor, c, abaId, l, k).t, ehTx = (l, k) => typeof motor.valor(abaId, l, k) === 'string'; if (lim.l1 === lim.l2 && lim.c1 === lim.c2) { cx.avisar('Escolha a tabela com os títulos (na linha de cima ou na coluna da esquerda).', { ic: 'info' }); return; }
        cx.perguntar({ Componente: JanelaNomesSelecao, props: { faixa: textoFaixa(lim), inicial: { cima: lim.l2 > lim.l1 && ehTx(lim.l1, lim.c2), esquerda: lim.c2 > lim.c1 && ehTx(lim.l2, lim.c1), baixo: false, direita: false }, contar: (o) => nomesDaSelecao(c, lim, o, txt), aoCriar: (o) => { const { itens } = nomesDaSelecao(c, lim, o, txt); let c2 = c; for (const x of itens) c2 = { ...c2, nomes: O.definirNome(c2, x.nome, O.refAbsoluta(c, abaId, x.f))['conteudo.nomes'] }; if (mudar({ 'conteudo.nomes': c2.nomes }, itens.length === 1 ? `Dar nome ${itens[0].nome}` : `Criar ${itens.length} nomes`)) cx.avisar(`${itens.length === 1 ? `Nome ${itens[0].nome} criado` : `${itens.length} nomes criados`}. Use nas fórmulas: =SOMA(${itens[0].nome})`, { ic: 'check' }); } } });
      });
      case 'formula.usarNome': { if (somenteLeitura) return true; const l = Object.entries(c.nomes || {}).filter(([, d]) => d && d.n && !/^_xlnm/i.test(d.n)).map(([k, d]) => ({ k, n: d.n, vale: '=' + paraMostrar(d.ref) })).sort((a, b) => a.n.localeCompare(b.n, 'pt-BR')); if (!l.length) { cx.avisar('Ainda não há nomes. Use Fórmulas, Definir Nome.', { ic: 'info' }); return true; }
        cx.perguntar({ Componente: JanelaUsarNome, props: { nomes: l, aoUsar: (n) => setTimeout(() => { const e = editRef.current; if (e && e.texto.startsWith('=')) inserirNoCursor(n); else { if (e) confirmar(); comecarEdicao({ texto: '=' + n, modo: 'entrar' }); } }, 40) } }); return true; }
      case 'editar.preencherDireita': return ed(() => {
        const f = normalFaixa(faixa);
        if (f.c1 === f.c2) { if (f.c1 === 0) return; preencherMuitas({ ...f, c1: f.c1 - 1, c2: f.c1 - 1 }, f, 'd', 'Preencher para a direita'); return; }
        preencherMuitas({ ...f, c2: f.c1 }, { ...f, c1: f.c1 + 1 }, 'd', 'Preencher para a direita');
      });
      case 'planilha.limparConteudo': return ed(apagar);
      case 'planilha.inserirLinha': return ed(inserirLinhas);
      case 'planilha.inserirColuna': return ed(inserirColunas);
      case 'planilha.excluirLinha': return ed(excluirLinhas);
      case 'planilha.excluirColuna': return ed(excluirColunas);
      case 'planilha.ocultarLinha': return ed(() => ocultar('l', false));
      case 'planilha.ocultarColuna': return ed(() => ocultar('c', false));
      case 'planilha.reexibir': return ed(() => { ocultar('l', true); });
      case 'planilha.reexibirColuna': return ed(() => { ocultar('c', true); });
      case 'planilha.novaAba': return ed(novaAbaFn);
      case 'inserir.assinatura': return ed(() => setAsn({ id: null, inicial: {} }));
      case 'exibir.abaGrafico': {
        const lig = prefs.abaGrafico !== false;
        setPrefs((p) => ({ ...p, abaGrafico: !lig }));
        cx.avisar(lig ? 'A aba Gráfico não aparece mais sozinha. Para ligar de novo: Exibir › Aba Gráfico.' : 'A aba Gráfico volta a aparecer quando você clica num gráfico.', { ic: 'grafico' });
        return;
      }
      case 'inserir.tirarLink': return ed(() => {
        const lk = I.linkDaCelula(aba, sel.ativa.l, sel.ativa.c);
        if (!lk) { cx.avisar('A célula ' + chave(sel.ativa.l, sel.ativa.c) + ' não tem link.', { ic: 'aviso' }); return; }
        removerLink(sel.ativa.l, sel.ativa.c);
      });
      case 'inserir.grafico': return ed(novoGraficoJanela);
      case 'grafico.imagem': case 'grafico.duplicar': case 'grafico.modelo': case 'grafico.erro': {
        const og = objs.find((x) => x.id === objSelRef.current && x.tipo === 'grafico');
        if (!og) { cx.avisar('Clique num gráfico primeiro.', { ic: 'aviso' }); return true; }
        if (id === 'grafico.imagem') { baixarImagemGrafico(og); return true; }
        if (id === 'grafico.duplicar') return ed(() => duplicarGrafico(og));
        if (og.g && og.g.t === 'cx') { cx.avisar(id === 'grafico.erro' ? 'Este tipo de gráfico não tem barras de erro (no Excel também não).' : 'Guardar estilo vale para os outros tipos de gráfico.', { ic: 'grafico' }); return true; }
        if (id === 'grafico.modelo') return ed(() => guardarModeloGrafico(og));
        setObjSel(og.id);
        setJanela({ tipo: 'grafico', id: og.id, aba: 'series', secao: 'erro' });
        return true;
      }
      case 'grafico.editar': case 'grafico.estilo': case 'grafico.cores': case 'grafico.semaforo': case 'grafico.excluir': {
        const og = objs.find((x) => x.id === objSelRef.current && x.tipo === 'grafico');
        if (!og) { cx.avisar('Clique num gráfico primeiro.', { ic: 'aviso' }); return true; }
        if (id === 'grafico.excluir') return ed(() => excluirObjeto(og));
        const sec = { 'grafico.estilo': 'estilo', 'grafico.cores': 'cores', 'grafico.semaforo': 'semaforo' }[id];
        setObjSel(og.id);
        if (og.g && og.g.t === 'cx') { abrirGrafico(og); return true; }
        setJanela(sec ? { tipo: 'grafico', id: og.id, aba: 'estilo', secao: sec } : { tipo: 'grafico', id: og.id });
        return true;
      }
      case 'arquivo.imprimir': case 'arquivo.exportarPDF': setJanela({ tipo: 'imprimir', secao: 'o-que' }); return true; /* parte 3: impressao.* foi para faixaExtra.js */
      case 'planilha.cabecalho': return ed(() => mudar({ [`conteudo.abas.${abaId}.cab`]: sel.ativa.l }, `Linha ${sel.ativa.l + 1} é o cabeçalho`));
      case 'formula.inserir': return ed(() => setJanela({ tipo: 'funcoes' }));
      case 'formula.autosoma': return ed(() => autoSoma('SOMA'));
      case 'formula.origem': setJanela({ tipo: 'origem' }); return true;
      /* v0.6.196 (R51): Auditoria de Fórmulas e Cálculo, como no Excel 365 */
      case 'formula.rastrearPrecedentes': { const { l, c: col } = sel.ativa; const ds = motor.precedentes(abaId, l, col); if (!ds.length) { cx.avisar('Esta célula não tem fórmula que use outras células.', { ic: 'info' }); return true; } const fora = ds.filter((d) => d.abaId !== abaId).length; setSetas((a) => [...a, ...ds.filter((d) => d.abaId === abaId).map((d) => ({ tipo: 'prec', de: { abaId, l1: d.l1, c1: d.c1, l2: Math.min(d.l2, d.l1 + 2000), c2: Math.min(d.c2, d.c1 + 200) }, para: { abaId, l, c: col } }))]); if (fora) cx.avisar(`${fora} ${fora === 1 ? 'parte vem' : 'partes vêm'} de outra aba (veja em De onde vem / quem usa).`, { ic: 'info' }); return true; }
      case 'formula.rastrearDependentes': { const { l, c: col } = sel.ativa; const ds = motor.dependentes(abaId, l, col); if (!ds.length) { cx.avisar('Nenhuma fórmula usa esta célula.', { ic: 'info' }); return true; } setSetas((a) => [...a, ...ds.filter((d) => d.abaId === abaId).map((d) => ({ tipo: 'dep', de: { abaId, l1: l, c1: col, l2: l, c2: col }, para: { abaId, l: d.l, c: d.c } }))]); return true; }
      case 'formula.removerSetas': setSetas([]); return true;
      case 'formula.mostrarFormulas': mudar({ [`conteudo.abas.${abaId}.verF`]: aba.verF ? undefined : 1 }, aba.verF ? 'Mostrar os valores' : 'Mostrar Fórmulas'); return true;
      case 'formula.avaliar': if (!motor.formula(abaId, sel.ativa.l, sel.ativa.c)) { cx.avisar('Escolha uma célula com fórmula para avaliar.', { ic: 'info' }); return true; } setJanela({ tipo: 'avaliar' }); return true;
      case 'formula.calcularAgora': motor.pend = null; motor.recalcularTudo(); motor.rev = (motor.rev || 0) + 1; setDensidade((n) => n + 1); cx.avisar('Planilha calculada de novo.', { ic: 'atualizar' }); return true;
      case 'formula.explicar': setJanela({ tipo: 'explicar' }); return true;
      case 'formula.fluxo': setJanela({ tipo: 'fluxo' }); return true;
      case 'formula.problemas': setProbAberto((x) => !x); return true;
      case 'formula.montar': return ed(() => setJanela({ tipo: 'montar' }));
      case 'formula.nome': return ed(darNome);
      case 'formula.nomes': setJanela({ tipo: 'nomes' }); return true;
      case 'exibir.congelar': setJanela({ tipo: 'congelar' }); return true;
      case 'exibir.grade': mudar({ [`conteudo.abas.${abaId}.semGrade`]: aba.semGrade ? undefined : 1 }, aba.semGrade ? 'Mostrar linhas de grade' : 'Esconder linhas de grade'); return true;
      case 'exibir.folhaClara': if (areaClara() && !prefs.folhaClara) { cx.setPref('areaEscura', true); cx.avisar('A grade volta a seguir o tema escuro.', { ic: 'tema' }); return true; } setPrefs((p) => ({ ...p, folhaClara: !p.folhaClara })); cx.avisar(prefs.folhaClara ? 'A grade volta a seguir o tema.' : 'Folha clara: a grade fica branca neste aparelho.', { ic: 'tema' }); return true;
      case 'exibir.zoom': setJanela({ tipo: 'zoom' }); return true;
      case 'exibir.barraFormula': if (prefs.semFx) setPrefs((p) => ({ ...p, semFx: undefined })); alternarFx(); return true;
      case 'exibir.mostrarFx': setPrefs((p) => ({ ...p, semFx: p.semFx ? undefined : 1 })); return true;
      case 'inserir.tabela': return ed(abrirTabela);
      case 'inserir.status': return ed(abrirStatus);
      case 'inserir.imagem': return ed(() => pedirImagem(null));
      case 'impressao.fundo': return ed(() => { if (!c.abas[abaId].fig) escolherFundo(abaId); else if (mudar({ [`conteudo.abas.${abaId}.fig`]: undefined }, 'Tirar o plano de fundo')) cx.avisar('Plano de fundo tirado. Ctrl+Z devolve.', { ic: 'imagem' }); }); /* v0.6.297: no lugar do Excel (Layout da Página) */
      case 'inserir.link': return ed(() => setJanela({ tipo: 'link', l: sel.ativa.l, c: sel.ativa.c }));
      case 'inserir.botao': return ed(() => setJanela({ tipo: 'botao', id: null }));
      case 'inserir.formas': return ed(() => setJanela({ tipo: 'forma', id: null, ancora: ancoraNova() }));
      case 'inserir.caixaTexto': return ed(() => setJanela({ tipo: 'forma', id: null, ancora: ancoraNova(), desenho: 'textBox' })); /* v0.6.195 (R51): Caixa de Texto, como no Excel */
      case 'exibir.titulos': return ed(() => mudar({ [`conteudo.abas.${abaId}.semCab`]: aba.semCab ? undefined : 1 }, aba.semCab ? 'Mostrar os títulos (A B C e 1 2 3)' : 'Esconder os títulos (A B C e 1 2 3)'));
      case 'dados.classificar': return ed(abrirClassificar);
      case 'dados.filtrar': return ed(alternarFiltro);
      case 'dados.reaplicar': return ed(reaplicarFiltro);
      case 'dados.duplicados': return ed(abrirDuplicados);
      case 'dados.circular': { const r = AN.celulasInvalidas(motor, c, abaId); setCirculos(r.cels.length ? { abaId, cels: r.cels } : null); cx.avisar(r.semRegra ? 'Esta aba não tem validação de dados. Crie a regra em Dados › Validação de dados.' : !r.total ? 'Nenhum valor fora da validação.' : `${r.total} célula${r.total > 1 ? 's' : ''} fora da validação${r.total > AN.LIMITE_CIRCULOS ? ` (circuladas as ${AN.LIMITE_CIRCULOS} primeiras, como no Excel)` : ''}. Corrigiu, o círculo some.`, { ic: r.total ? 'aviso' : 'validacao' }); return true; }
      case 'dados.limparCirculos': setCirculos(null); return true;
      case 'dados.estatistica': case 'dados.amostra': return ed(() => { const f = areaDeDados(); if (f.l2 - f.l1 < 1) { cx.avisar('Clique numa célula da tabela (ou escolha a área) para ' + (id === 'dados.amostra' ? 'sortear a amostra.' : 'resumir os números.'), { ic: 'aviso' }); return; } setJanela({ tipo: id.slice(6), f, cab: temCabecalho(f) }); });
      case 'revisao.travar': setJanela({ tipo: 'travar' }); return true;
      case 'revisao.ortografia':
        setPrefs((p) => ({ ...p, ortografia: !p.ortografia }));
        cx.avisar(prefs.ortografia ? 'Correção ortográfica desligada.' : 'Correção ortográfica ligada: ao escrever numa célula, o corretor do aparelho sublinha as palavras erradas (fórmulas ficam de fora).', { ic: 'ortografia' });
        return true;
      case 'dados.validacao': return ed(() => setJanela({ tipo: 'validacao' }));
      case 'formatar.condicional': return ed(() => setJanela({ tipo: 'condicional' }));
      case 'editar.comentar': return ed(() => setJanela({ tipo: 'comentario', l: sel.ativa.l, c: sel.ativa.c }));
      case 'revisao.comentarios': setJanela({ tipo: 'comentarios' }); return true;
      /* v0.6.197 (R51): Revisão e Exibir do Excel 365 */
      case 'revisao.estatisticas': setJanela({ tipo: 'estatisticas' }); return true;
      /* v0.6.198 (R51): Inserir e Excluir células e Colar Especial com as janelas do Excel */
      case 'planilha.inserirCelulas': case 'planilha.excluirCelulas': return ed(() => abrirDeslocar(id === 'planilha.inserirCelulas' ? 'inserir' : 'excluir'));
      case 'editar.colarEspecial': {
        return ed(abrirColarEspecial);
      }
      case 'revisao.comentarioAnterior': case 'revisao.comentarioProximo': { const lista = listaComentarios(aba); if (!lista.length && !c.ordem.some((x) => x !== abaId && listaComentarios(c.abas[x]).length)) { cx.avisar('A pasta não tem comentários.', { ic: 'info' }); return true; } const { l, c: col } = sel.ativa, depois = (q) => q.p.l > l || (q.p.l === l && q.p.c > col), antes = (q) => q.p.l < l || (q.p.l === l && q.p.c < col); const prox = id.endsWith('Proximo'), aqui = prox ? lista.find(depois) : [...lista].reverse().find(antes);
        if (aqui) { selecionar(aqui.p.l, aqui.p.c); setBalao({ l: aqui.p.l, c: aqui.p.c, fixo: true }); return true; }
        /* v0.6.200 (R51): acabou nesta aba: segue para a próxima (ou a de antes) que tem comentário, como no Excel; sem outra, volta ao começo desta */
        const ordem = c.ordem.filter((x) => !c.abas[x].oculta), i0 = ordem.indexOf(abaId);
        for (let k = 1; k < ordem.length; k++) { const id2 = ordem[(i0 + (prox ? k : -k) + ordem.length * k) % ordem.length]; const l2 = listaComentarios(c.abas[id2]); if (l2.length) { const q = prox ? l2[0] : l2[l2.length - 1]; irPara({ abaId: id2, l: q.p.l, c: q.p.c }); setTimeout(() => setBalao({ l: q.p.l, c: q.p.c, fixo: true }), 0); return true; } }
        const q = prox ? lista[0] : lista[lista.length - 1]; selecionar(q.p.l, q.p.c); setBalao({ l: q.p.l, c: q.p.c, fixo: true }); return true; }
      case 'revisao.excluirComentario': { const { l, c: col } = sel.ativa; if (!(aba.com && aba.com[chave(l, col)])) { cx.avisar('A célula escolhida não tem comentário.', { ic: 'info' }); return true; } return ed(() => { excluirComentario(l, col); setBalao(null); }); }
      case 'exibir.vistaNormal': setVista('normal'); return true;
      case 'exibir.vistaQuebra': setVista('quebra'); cx.avisar('Visualização da Quebra de Página: o que fica cinza não sai na impressão; os traços azuis mostram onde cada página começa.', { ic: 'quebrapag' }); return true;
      case 'exibir.vistaLayout': return verPagina(); /* v0.6.200 (R51) */
      case 'exibir.zoomSelecao': { const el = rolRef.current; if (!el) return true; const f = normalFaixa(faixa), w = colunas.pos(f.c2 + 1) - colunas.pos(f.c1), h = linhas.pos(f.l2 + 1) - linhas.pos(f.l1); const nz = Math.max(Z_MIN, Math.min(Z_MAX, Math.floor(Math.min((el.clientWidth - 60) / Math.max(1, w), (el.clientHeight - 40) / Math.max(1, h)) * 100) / 100)); zoomSelRef.current = { l: f.l1, c: f.c1, l2: f.l2, c2: f.c2 }; setZ(nz); setZoomSelN((n) => n + 1); return true; }
      case 'arquivo.exportarExcel': salvarExcel(); return true;
      case 'arquivo.salvarSenha': import('../ui/senhaArquivo.jsx').then((S) => cx.perguntar({ Componente: S.JanelaSalvarSenha, props: { oque: 'a planilha', programa: 'Excel', aoSalvar: async (s) => { setTimeout(() => salvarExcel(false, s), 0); } } })); return true; /* v0.6.248 */
      case 'arquivo.compartilharCwork': cx.compartilharCwork(async () => { /* v0.6.16 (Ponte 1): PDF de todas as abas e a planilha original (com o que veio do Excel) */
        const imp = normalizarImp(aba.imp), { r, bytes } = await pdfDe(imp, 'todas'); if (!bytes) throw new Error(r.aviso || 'Não há nada para o PDF.');
        const o = c.importado ? await lerOriginal(ficha.id) : null, x = await gravarXlsx(c, motor, { titulo: ficha.nome, original: o && o.blob ? new Uint8Array(await o.blob.arrayBuffer()) : null });
        return { pdf: bytes, paginas: r.paginas.length, papel: imp.papel, orient: imp.orient, original: { bytes: x.bytes, nome: ficha.nome + (x.macros ? '.xlsm' : '.xlsx') }, conteudo: c }; }); return true;
      case 'arquivo.baixarOriginal': (async () => {
        const o = await lerOriginal(ficha.id);
        if (!o || !o.blob) { cx.avisar(c.importado ? 'O arquivo original não está neste aparelho: só ficam guardados os arquivos abertos do Excel a partir da v0.6.0, no aparelho onde foram abertos.' : 'Esta planilha não veio de um arquivo do Excel: use Salvar como Excel.', { ic: 'info', longo: true }); return; }
        const url = URL.createObjectURL(o.blob);
        const a = document.createElement('a');
        a.href = url; a.download = o.nome || (ficha.nome + '.xlsx');
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 30000);
        cx.avisar(`Original baixado ("${o.nome}"), sem as mudanças feitas aqui.`, { ic: 'baixar' });
      })(); return true;
      case 'arquivo.relatorioExcel':
        if (c.importado) setJanela({ tipo: 'relExcel' });
        else cx.avisar('Esta planilha foi criada aqui no Vértice Docs (não veio de um arquivo do Excel).', { ic: 'info' });
        return true;
      default: return false;
    }
  };
  VIVO.estilos = c.estCel || []; VIVO.tema = c; VIVO.aba = aba; /* v0.6.333: a lista Estilos de Célula */
  const ligado = (id) => {
    if (id.startsWith('tabela.')) return tv.ligado(id);
    switch (id) {
      case 'formatar.negrito': { const tr = edit && estilosTrecho(); return tr ? tr.every((e) => e.b) : !!estiloAtivo.b; }
      case 'formatar.italico': { const tr = edit && estilosTrecho(); return tr ? tr.every((e) => e.i) : !!estiloAtivo.i; }
      case 'formatar.sublinhado': { const tr = edit && estilosTrecho(); return tr ? tr.every((e) => e.u) : !!estiloAtivo.u; }
      case 'formatar.tachado': { const tr = edit && estilosTrecho(); return tr ? tr.every((e) => e.st) : !!estiloAtivo.st; }
      case 'formatar.sobrescrito': case 'formatar.subscrito': { const tr = edit && estilosTrecho(), v = id === 'formatar.sobrescrito' ? 'super' : 'sub'; return !!tr && tr.every((e) => e.va === v); }
      case 'formatar.esquerda': return estiloAtivo.al === 'e';
      case 'formatar.centro': return estiloAtivo.al === 'c';
      case 'formatar.direita': return estiloAtivo.al === 'd';
      case 'formatar.quebrar': return !!estiloAtivo.qb;
      case 'formatar.cima': return estiloAtivo.av === 't';
      case 'formatar.meio': return estiloAtivo.av === 'm' || estiloAtivo.av === 'c';
      case 'formatar.baixo': return !estiloAtivo.av || estiloAtivo.av === 'b';
      /* o que as caixas da faixa mostram (v0.6.21) */
      case 'valor.fonte': return (((edit && estilosTrecho()) || [])[0] || estiloAtivo).fonte || '';
      case 'valor.orientacaoTexto': return String(estiloAtivo.rot || 0);
      case 'valor.tamanho': return (((edit && estilosTrecho()) || [])[0] || estiloAtivo).tam || 11;
      case 'valor.numero': { const f = FORMATOS.find((x) => x.cod === (estiloAtivo.nf || 'General')); return f ? f.id : 'outro'; }
      case 'formatar.mesclar': return !!mesclaEm(mesc, sel.ativa.l, sel.ativa.c);
      case 'formatar.moeda': return (estiloAtivo.nf || '').includes('R$');
      case 'formatar.porcentagem': return (estiloAtivo.nf || '').includes('%');
      case 'exibir.grade': return !aba.semGrade;
      case 'exibir.titulos': return !aba.semCab;
      case 'exibir.dividirVista': return !!dividida; case 'planilha.painelSelecao': return painelSel; case 'exibir.navegacaoPl': return painelL === 'nav'; case 'revisao.acessibilidadePl': return painelL === 'ac'; case 'valor.dividir': return dividida ? dividida.modo : 'nao'; /* v0.6.334 */
      case 'exibir.focoCelula': return !!prefs.foco && prefs.foco !== 'nao'; case 'valor.foco': return prefs.foco || 'nao'; case 'valor.temaPl': return nomesAtuais(c).tema; /* v0.6.336 */ case 'valor.modoPl': return aba.modoP || 'padrao'; /* v0.6.340 */ case 'formula.opcoesCalculo': return !c.calcMan; /* v0.6.333 */
      case 'exibir.folhaClara': return !!prefs.folhaClara || areaClara();
      case 'exibir.barraFormula': return fxAltura > FX_MIN + 2;
      case 'exibir.mostrarFx': return !prefs.semFx;
      case 'dados.filtrar': return !!alvoDoFiltro(c, abaId, sel.ativa.l, sel.ativa.c).fil;
      case 'grafico.semaforo': { const og = objs.find((x) => x.id === objSel && x.tipo === 'grafico'); return !!(og && og.g && (og.g.t === 'excel' ? og.g.plano && og.g.plano.semaforo : og.g.fx && og.g.fx.semaforo)); }
      case 'revisao.travar': return !!aba.prot; case 'revisao.protegerPasta': return PR.pastaProtegida(c);
      case 'revisao.ortografia': return !!prefs.ortografia;
      case 'exibir.abaGrafico': return prefs.abaGrafico !== false;
      case 'exibir.congelar': return !!(cong && (cong.l || cong.c));
      case 'editar.pincel': return !!pincel;
      case 'formula.problemas': return probAberto;
      case 'formula.mostrarFormulas': return !!aba.verF;
      case 'exibir.vistaNormal': return vista === 'normal'; case 'exibir.vistaQuebra': return vista === 'quebra'; case 'exibir.vistaLayout': return vista === 'pagina'; /* v0.6.197; v0.6.200 */
      default: return estadoFaixaExtra(id, { get imp() { return normalizarImp(aba.imp); }, cong }); /* parte 3: margens, orientação, papel, ajuste, congelar, opções de planilha */
    }
  };

  /* v0.6.285 (Grok 176.3): dentro de tabela o Excel não mescla (a tabela ficaria quebrada no arquivo) */
  const mesclaNaTabela = (f) => { const t = Object.values(c.tabelas || {}).find((r) => r && r.aba === abaId && !(f.l2 < r.l1 || f.l1 > r.l2 || f.c2 < r.c1 || f.c1 > r.c2)); if (t) cx.avisar('Dentro de uma tabela não dá para mesclar células, como no Excel. Para mesclar, use Design da Tabela › Converter em Intervalo.', { ic: 'info', longo: true }); return !!t; };
  const alternarMescla = () => {
    const f = normalFaixa(faixa);
    const m = mesclaEm(mesc, sel.ativa.l, sel.ativa.c);
    if (m && f.l1 === m.l1 && f.c1 === m.c1 && f.l2 === m.l2 && f.c2 === m.c2) { mudar(O.desmesclar(c, abaId, f), 'Desfazer mesclagem'); return; }
    if (f.l1 === f.l2 && f.c1 === f.c2) { if (m) mudar(O.desmesclar(c, abaId, m), 'Desfazer mesclagem'); else cx.avisar('Selecione duas ou mais células para mesclar.', { ic: 'info' }); return; }
    if ((f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) > 10000) { cx.avisar('Faixa grande demais para mesclar.', { ic: 'aviso' }); return; }
    if (mesclaNaTabela(f)) return; const fazer = () => aplicarLote(O.mesclar(c, abaId, f), 'Mesclar e centralizar');
    if (O.perdeValoresAoMesclar(c, abaId, f)) {
      cx.perguntar({ titulo: 'Mesclar células?', texto: 'Só o valor da primeira célula (em cima, à esquerda) fica. Os outros valores serão apagados (dá para desfazer).', confirmar: 'Mesclar', aoConfirmar: fazer });
    } else fazer();
  };

  const outrasMesclas = (qual) => { /* v0.6.176: Mesclar Através, Mesclar Células (sem centralizar) e Desfazer Mesclagem */ const f = normalFaixa(faixa); if (qual === 'formatar.desmesclar') { mudar(O.desmesclar(c, abaId, f), 'Desfazer mesclagem'); return; } if (f.l1 === f.l2 && f.c1 === f.c2) { cx.avisar('Selecione duas ou mais células para mesclar.', { ic: 'info' }); return; } if ((f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) > 10000) { cx.avisar('Faixa grande demais para mesclar.', { ic: 'aviso' }); return; } if (mesclaNaTabela(f)) return; const atraves = qual === 'formatar.mesclarAtraves'; if (atraves && f.c1 === f.c2) { cx.avisar('Mesclar Através junta as colunas de cada linha: selecione duas colunas ou mais.', { ic: 'info' }); return; } const fazer = () => aplicarLote(atraves ? mesclarAtraves(c, abaId, f) : O.mesclar(c, abaId, f, false), atraves ? 'Mesclar através' : 'Mesclar células'); if (atraves ? perdeAoMesclarAtraves(c, abaId, f) : O.perdeValoresAoMesclar(c, abaId, f)) cx.perguntar({ titulo: 'Mesclar células?', texto: atraves ? 'Em cada linha, só o valor da primeira célula fica. Os outros serão apagados (dá para desfazer).' : 'Só o valor da primeira célula (em cima, à esquerda) fica. Os outros valores serão apagados (dá para desfazer).', confirmar: 'Mesclar', aoConfirmar: fazer }); else fazer(); };
  const abrirMenuBordas = () => {
    const b = document.querySelector('[data-cmd="formatar.bordas"]');
    const r = b ? b.getBoundingClientRect() : { left: 200, bottom: 150 };
    const op = (nome, tipo) => ({ nome, ic: 'borda', fazer: () => bordear(tipo, nome) });
    setMenu({ x: r.left, y: r.bottom + 4, itens: [op('Todas as bordas', 'todas'), op('Contorno', 'contorno'), op('Contorno grosso', 'grossa'), op('Embaixo', 'baixo'), op('Em cima', 'cima'), op('À esquerda', 'esq'), op('À direita', 'dir'), '-', op('Sem bordas', 'nenhuma')] });
  };

  const copiarPorBotao = async (recortar) => {
    if (CO.copiarEscolhidos(tObj(), recortar)) return;
    const m = montarCopia(recortar);
    if (!m) return;
    const r = m.r; if (!r) await escreverDepois(m.pronto); else try {
      if (navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ 'text/plain': new Blob([r.tsv], { type: 'text/plain' }), 'text/html': new Blob([r.html], { type: 'text/html' }) })]);
      } else if (navigator.clipboard) await navigator.clipboard.writeText(r.tsv);
    } catch { /* fica só a cópia interna */ }
    cx.avisar(recortar ? 'Recortado. Escolha o destino e cole.' : 'Copiado. Cole aqui ou no Excel.', { ic: recortar ? 'recortar' : 'copiar' });
  };
  /* v0.6.317 (D-239): quem copiou aqui, foi ao Excel e copiou lá, pelo botão recebia a cópia velha daqui. Se a janela perdeu o foco depois da cópia, lê o que está na área de transferência */
  const lerDaArea = async () => {
    const N = navigator.clipboard; if (!N) return null;
    try {
      if (N.read) { let itens; try { itens = await N.read({ unsanitized: ['text/html'] }); } catch (e) { if (e && e.name === 'NotAllowedError') throw e; itens = await N.read(); } /* sem limpar: o formato do Excel vem inteiro (é lido só como texto) */
        for (const it of itens) { const de = async (t) => (it.types.includes(t) ? (await it.getType(t)).text() : ''), html = await de('text/html'), texto = await de('text/plain'); const tf = it.types.find((q) => /^image\//.test(q)), foto = tf ? new File([await it.getType(tf)], 'imagem-colada.png', { type: tf }) : null; if (html || texto || foto) return { html, texto, foto }; } }
      if (N.readText) { const texto = await N.readText(); return texto ? { html: '', texto } : null; }
    } catch { /* sem permissão */ }
    return null;
  };
  const ehDaqui = (de) => { const m = /data-efc="([^"]+)"/.exec(de.html || ''), lim = (t) => String(t || '').replace(/\r/g, '').replace(/\n+$/, ''); return !!clipInterno && (m ? m[1] === clipInterno.marca : clipInterno.txt != null && lim(de.texto) === clipInterno.txt); };
  const colarPorBotao = async (modo) => {
    if (!clipInterno && CO.temObjetos()) { const de = saiuRef.current ? await lerDaArea() : null; if (!de || CO.objetosDe(de)) { CO.colarObjetos(tObj(), CO.objetosGuardados()); return; } CO.esquecerObjetos(); }
    if (clipInterno && !clipInterno.saiu) { colarDados({ modo }); return; }
    const de = await lerDaArea(); if (de && CO.colarComoObjeto(tObj(), { ...de, files: de.foto ? [de.foto] : [] })) return; if (de && !ehDaqui(de)) { colarRef.current({ ...de, modo }); return; }
    if (clipInterno) { clipInterno.saiu = false; colarRef.current({ modo }); return; }
    cx.avisar('O navegador não deixou ler a área de transferência. Use Ctrl+V (ou segure na célula e escolha Colar).', { ic: 'info' });
  };
  const abrirColarEspecial = async () => {
    const lerClip = (de, pronto) => { const { rica, linhasTx } = lerDeFora(de.html, de.texto); if (!linhasTx || !linhasTx.length) { cx.avisar('O que foi copiado não tem texto nem tabela.', { ic: 'info' }); return; } const n = linhasTx.reduce((m, l) => m + l.length, 0); if (n > 200000) { cx.avisar('Colagem grande demais (mais de 200 mil células). Divida em partes.', { ic: 'aviso' }); return; } lerAosPoucos({ n, fazendo: 'Lendo o que foi copiado…', passos: (cc) => passosClipDeFora({ c: cc, linhasTx, rica, nfDe: nfDaRef(abaId) }), depois: (x) => x && pronto(x) }); };
    const abre = (clip) => cx.perguntar({ Componente: JanelaColarEspecial, props: { clip, lerArea: lerDaArea, lerClip: (de, pronto) => (ehDaqui(de) ? pronto(clipInterno) : lerClip(de, pronto)), aoVinculo: () => colarDados({ modo: 'vinculo' }), aoColar: (op, cl) => { const destino = normalFaixa(faixa), r = colarEspecial(c, abaId, destino, cl, op, motor); if (!r.lote.vazio && aplicarLote(r.lote, 'Colar Especial') !== false) { setSel({ ativa: { l: r.area.l1, c: r.area.c1 }, faixas: [r.area] }); avisarEscondidas(r.area, r.area.l2 - r.area.l1 + 1); } } } });
    if (clipInterno && !clipInterno.saiu) { if (clipInterno.recortar) { cx.avisar('Depois de Recortar só dá para Colar (como no Excel). Use Copiar para o Colar Especial.', { ic: 'info' }); return; } abre(clipInterno); return; }
    const de = await lerDaArea(); if (de && !ehDaqui(de)) { lerClip(de, abre); return; } if (clipInterno && !clipInterno.recortar) { clipInterno.saiu = false; abre(clipInterno); return; } abre(null);
  };
  useEffect(() => { const sai = () => { saiuRef.current = true; if (clipInterno) clipInterno.saiu = true; }; window.addEventListener('blur', sai); return () => window.removeEventListener('blur', sai); }, []);

  /* ---------- registro no app (faixa, busca Ctrl+K, status) ---------- */
  const buscar = (q) => {
    const t = String(q || '').trim();
    if (!t) return [];
    const out = [];
    const end = lerEndereco(t);
    if (end) {
      const id = end.aba ? c.ordem.find((x) => c.abas[x].nome.toLowerCase() === end.aba.toLowerCase()) : abaId;
      if (id) out.push({ id: 'ir', nome: `Ir para ${end.aba ? c.abas[id].nome + '!' : ''}${textoFaixa(end)}`, ic: 'busca', dir: 'célula', fazer: () => irPara({ abaId: id, ...end }) });
    }
    const sem = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const qn = sem(t);
    for (const n of Object.values(c.nomes || {})) {
      if (!sem(n.n).includes(qn)) continue;
      const r = motor.refDeTexto(n.n, abaId);
      out.push({ id: 'nome' + n.n, nome: `${n.n} → ${paraMostrar(n.ref)}`, ic: 'renomear', dir: 'nome', fazer: () => r && irPara({ abaId: r.abaId, l1: r.l1, c1: r.c1, l2: r.l2, c2: r.c2 }) });
    }
    for (const id of c.ordem) {
      const a = c.abas[id];
      if (sem(a.nome).includes(qn)) out.push({ id: 'aba' + id, nome: `Aba ${a.nome}`, ic: 'planilha', dir: 'aba', fazer: () => trocarAba(id) });
      const cab = linhaCabecalho(a, motor, id);
      if (cab < 0) continue;
      const idx = id === abaId ? cheias : indiceCheias(a);
      for (const col of idx.porLin.get(cab) || []) {
        const v = motor.valor(id, cab, col);
        if (typeof v === 'string' && sem(v).includes(qn)) out.push({ id: 'col' + id + col, nome: `Coluna ${v} (${letraCol(col)}) · ${a.nome}`, ic: 'planilha', dir: 'coluna', fazer: () => irPara({ abaId: id, l: cab + 1, c: col }) });
      }
    }
    return out.slice(0, 8);
  };

  /* v0.6.3: avisa a faixa quando um gráfico está selecionado (a aba "Gráfico" aparece) */
  const grafSel = !!(objSel && objs.some((x) => x.id === objSel && x.tipo === 'grafico'));
  useEffect(() => { if (cx.setContexto) cx.setContexto({ grafico: grafSel && prefs.abaGrafico !== false, painel: painelAtivo, tabela: !!tv.ativa && !painelAtivo }); }, [grafSel, prefs.abaGrafico, painelAtivo, !!tv.ativa]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => { if (cx.setContexto) cx.setContexto({}); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const maos = useRef({});
  maos.current = { objeto: (id) => { if (objs.some((o) => o.id === id && !o.oc)) setObjSel(id); }, trata, ligado, buscar, irPara: (a) => { if (c.abas[a.abaId]) { if (c.abas[a.abaId].oculta) cx.avisar(`A aba ${c.abas[a.abaId].nome} está oculta.`, { ic: 'info' }); irPara(a); setTimeout(() => maos.current.mostrar(a.l, a.c), 60); } }, mostrar: (l, col) => { mostrarCelula(l, col, { centro: true }); if (!linhas.tam(l)) cx.avisar(`A linha ${l + 1} está escondida (filtro ou linha oculta). O valor aparece na barra de fórmulas.`, { ic: 'info' }); else if (!colunas.tam(col)) cx.avisar(`A coluna ${letraCol(col)} está oculta. O valor aparece na barra de fórmulas.`, { ic: 'info' }); }, sair: () => { if (editRef.current) confirmar(null, { sair: true }); } };
  useEffect(() => {
    cx.registrarEditor({ trata: (id) => maos.current.trata(id), ligado: (id) => maos.current.ligado(id), buscar: (q) => maos.current.buscar(q), irA: (o) => { const e = o.cel && lerEndereco(o.cel); if (e && o.aba) maos.current.irPara({ abaId: o.aba, l: e.l1, c: e.c1 }); } /* v0.6.282 */ });
    /* v0.6.229: sair do arquivo (lista, Voltar, fechar a aba do Cwork, recarregar) no meio da digitação guarda o que está na célula; antes se perdia */
    const solta = antesDeSair(ficha.id, () => maos.current.sair(), () => !!cx.cel);
    return () => { cx.registrarEditor(null); solta(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  /* status: soma, média e contagem da seleção (PL06) */
  const calc = useMemo(() => {
    let soma = 0, n = 0, cont = 0, min = Infinity, max = -Infinity, celulas = 0; const some = O.filtrada(aba); /* v0.6.316: a linha que o filtro esconde não entra na conta, como no Excel */
    for (const f0 of sel.faixas) {
      const f = normalFaixa(f0);
      celulas += (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1);
      const lim = { ...f, l2: Math.min(f.l2, usado.lMax), c2: Math.min(f.c2, usado.cMax) };
      if (lim.l2 < lim.l1 || lim.c2 < lim.c1) continue;
      const area = (lim.l2 - lim.l1 + 1) * (lim.c2 - lim.c1 + 1);
      const visitar = (l, col) => {
        if (some(l)) return; const v = motor.valor(abaId, l, col);
        if (v == null || v === '') return;
        cont++;
        if (typeof v === 'number') { soma += v; n++; if (v < min) min = v; if (v > max) max = v; }
      };
      if (area <= 60000) { for (let l = lim.l1; l <= lim.l2; l++) for (let col = lim.c1; col <= lim.c2; col++) visitar(l, col); }
      else for (const [l, col] of O.existentes(aba, lim)) visitar(l, col);
    }
    if (celulas < 2 || cont < 2) return null;
    return { soma: n ? soma : 0, media: n ? soma / n : null, cont, contNum: n, min: n ? min : null, max: n ? max : null };
  }, [sel, motor, c, abaId]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const nfAtivo = estiloAtivo.nf;
    cx.setStatus({
      planilha: {
        calc, mostrar: prefs.status, faixa: normalFaixa(faixa), abaId, somenteLeitura,
        formatar: (v) => formatar(v, nfAtivo && !/%/.test(nfAtivo) ? nfAtivo : 'General').t,
        semLugar: faixa.l1 !== faixa.l2 && faixa.c1 !== faixa.c2 && false,
        dica: edit ? (ehFormula ? 'Digitando fórmula: clique nas células ou use as setas para apontar' : 'Digitando') : null,
        modo: trabalhando ? trabalhando : !edit ? (motor.pend && motor.pend.size ? 'Calcular' : estendendo ? 'Estender Seleção' : aba.modoP && modoAtual(aba) ? 'Modo: ' + modoAtual(aba).nome : 'Pronto') /* v0.6.333: no cálculo manual */ : edit.modo === 'editar' ? 'Editar' : 'Inserir', /* v0.6.193 (R51): o modo, como no canto do Excel */
        zoom: z, zMin: Z_MIN, zMax: Z_MAX, vista,
        acoes: {
          zoom: (v) => setZ(Math.max(Z_MIN, Math.min(Z_MAX, Number.isFinite(Number(v)) ? Math.round(Number(v) * 100) / 100 : 1))),
          vista: (k) => { if (k === 'pagina') { verPagina(); return; } setVista(k); /* v0.6.200 (R51): Layout da Página na tela, como no Excel */ if (k === 'quebra') cx.avisar('Visualização da Quebra de Página: o que fica cinza não sai na impressão; os traços azuis mostram onde cada página começa.', { ic: 'quebrapag' }); },
          copiar: (t) => { try { navigator.clipboard.writeText(t); cx.avisar(`Copiado: ${t}`, { ic: 'copiar' }); } catch { cx.avisar(t, { ic: 'info' }); } },
          porConta: (fn, onde) => porConta(fn, onde),
          alternar: (k) => setPrefs((p) => ({ ...p, status: p.status.includes(k) ? p.status.filter((x) => x !== k) : [...p.status, k].sort((a, b) => ESTATS.findIndex(([x]) => x === a) - ESTATS.findIndex(([x]) => x === b)) })),
        },
      },
      zoom: z,
    });
  }, [calc, prefs.status, faixa, abaId, z, edit && !!edit, edit && edit.modo, ehFormula, estiloAtivo.nf, c, vista, trabalhando, estendendo, edit && letraDoTrecho(), motor.pend && motor.pend.size, motor.rev]); // eslint-disable-line react-hooks/exhaustive-deps

  /* v0.6.4: zoom do navegador muda a densidade da tela: redesenha na hora para as letras não ficarem borradas */
  const [densidade, setDensidade] = useState(0);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia(`(resolution: ${window.devicePixelRatio || 1}dppx)`);
    const aoMudar = () => setDensidade((n) => n + 1);
    if (mq.addEventListener) mq.addEventListener('change', aoMudar); else if (mq.addListener) mq.addListener(aoMudar);
    /* v0.6.6 (Grok): nem todo navegador avisa a troca de densidade (tela de outro monitor, emulação): confere também a cada segundo e no resize */
    let ultima = window.devicePixelRatio || 1;
    const conferir = () => { const d = window.devicePixelRatio || 1; if (d !== ultima) { ultima = d; aoMudar(); } };
    const t = setInterval(conferir, 1000);
    window.addEventListener('resize', conferir);
    /* v0.6.12: a grade só é redesenhada quando algo dela muda; letra que termina de carregar e a volta para a aba pedem um desenho novo */
    const fontes = document.fonts && document.fonts.addEventListener ? document.fonts : null;
    if (fontes) fontes.addEventListener('loadingdone', aoMudar);
    document.addEventListener('visibilitychange', aoMudar);
    return () => {
      clearInterval(t); window.removeEventListener('resize', conferir);
      if (fontes) fontes.removeEventListener('loadingdone', aoMudar); document.removeEventListener('visibilitychange', aoMudar);
      if (mq.removeEventListener) mq.removeEventListener('change', aoMudar); else if (mq.removeListener) mq.removeListener(aoMudar);
    };
  }, [typeof window !== 'undefined' ? window.devicePixelRatio : 1]); // eslint-disable-line react-hooks/exhaustive-deps
  /* ---------- desenho ---------- */
  const familia = useMemo(() => familiaDa(c), [c.fonteBase]); // eslint-disable-line react-hooks/exhaustive-deps
  const setasDaAba = useMemo(() => setas.filter((s) => s.para.abaId === abaId && s.de.abaId === abaId), [setas, abaId]);
  /* v0.6.285: em tela estreita a folha não cabe: diz por que, em vez de só acender o botão */
  function verPagina() { if (cel) { cx.avisar('O Layout da Página precisa de uma tela mais larga (900 pontos ou mais). Aqui, veja as folhas em Arquivo › Imprimir.', { ic: 'pagina', longo: true }); return true; } setVista('pagina'); return true; }
  const layoutPg = useMemo(() => (vista === 'pagina' && !cel ? gerarImpressao(normalizarImp(aba.imp), 'aba') : null), [vista, cel, c, motor.rev, abaId, aba.imp]); // eslint-disable-line react-hooks/exhaustive-deps
  /* v0.6.334: Exibir › Dividir (vistaDividida.jsx); vale enquanto o arquivo está aberto */
  const dividida = !painelAtivo && !layoutPg && divs[abaId] ? divs[abaId] : null, acoesDiv = useRef({});
  const porDiv = (q) => setDivs((d) => { const n = { ...d }; if (q) n[abaId] = q; else delete n[abaId]; return n; }), areaDiv = { W: tam.W + (dividida && dividida.modo === 'lado' ? dividida.tam : 0), H: tam.H + (dividida && dividida.modo === 'cima' ? dividida.tam : 0) };
  const dividir = (modo) => { if (modo === 'nao' || !modo) { porDiv(null); return; } const a = limites(modo, areaDiv), m = (modo === 'cima' ? areaDiv.H : areaDiv.W) / 2; porDiv({ modo, tam: Math.round(Math.max(a[0], Math.min(a[1], m))) }); };
  acoesDiv.current = {
    mudarTam: (n) => { if (dividida) { const a = limites(dividida.modo, areaDiv); porDiv({ ...dividida, tam: Math.round(Math.max(20, Math.min(a[1], n))) }); } }, tirar: () => porDiv(null), rolar: (dx, dy) => { if (rolRef.current) rolRef.current.scrollBy({ left: dx, top: dy }); },
    celula: (l, col, mais) => { if (AP.estado()) { porAp({ l1: l, c1: col, l2: l, c2: col }, mais && mais.adicionar); return; } const e = editRef.current; if (e && podeApontar(e)) { apontar({ l1: l, c1: col, l2: l, c2: col }); return; } if (e && !confirmar(null)) return; selecionar(l, col, { semRolar: true, estender: mais }); if (capRef.current && !cel) capRef.current.focus({ preventScroll: true }); },
    estender: (l, col) => { if (!editRef.current) selecionar(l, col, { semRolar: true, estender: true }); }, editar: (l, col) => { if (somenteLeitura) return; mostrarCelula(l, col); setTimeout(() => comecarEdicao({ modo: 'editar', l, col }), 30); },
  };
  const quebrasVista = useMemo(() => (vista === 'quebra' && !cel ? quebrasDaAba(c, motor, abaId) : null), [vista, cel, c, motor.rev, abaId]); // eslint-disable-line react-hooks/exhaustive-deps
  const desenhado = useRef(null), pintar = useRef(() => {}), quadro = useRef(0);
  useEffect(() => { if (circulos) { const f = AN.circulosQueFicam(motor, c, circulos.abaId, circulos.cels); if (f.length !== circulos.cels.length) setCirculos(f.length ? { ...circulos, cels: f } : null); } }, [c, motor.rev]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {
    const cv = cvRef.current;
    if (!cv) return;
    const dpr = window.devicePixelRatio || 1;
    const mudouTamanho = cv.width !== Math.round(tam.W * dpr) || cv.height !== Math.round(tam.H * dpr);
    if (mudouTamanho) {
      cv.width = Math.round(tam.W * dpr); cv.height = Math.round(tam.H * dpr);
      cv.style.width = tam.W + 'px'; cv.style.height = tam.H + 'px';
    }
    const spill = motor.areaDerramada(abaId, sel.ativa.l, sel.ativa.c);
    const comum = {
      dpr, c, motor, abaId, G, cores, familia, grade: !aba.semGrade, mesclas: mesc,
      sel: edit && edit.abaId === abaId && ehFormula ? null : sel, refsFormula: refsDaFormula,
      circulos: circulos && circulos.abaId === abaId ? circulos.cels : null, copia: ap ? (ap.f && ap.aba === abaId ? ap.f : null) : copia && !edit ? copia : null, spill, celular: cel, editando: !!edit && (cel || !!aba.fil), somenteLeitura, /* a grade só muda ao editar no celular ou com filtro (as setas somem) */
      destino: arrasto && arrasto.tipo === 'alca' ? arrasto.destino : null,
      quebras: quebrasVista,
      setas: setasDaAba, foco: prefs.foco && prefs.foco !== 'nao' ? corDoFoco(prefs.foco) : null, /* v0.6.333 */
    };
    /* v0.6.12 (D-16): cada letra digitada redesenhava a grade inteira duas vezes, e um Enter, três. Agora só redesenha quando
       muda algo que a grade mostra, e uma vez só por quadro da tela (várias mudanças seguidas viram um desenho). */
    const marca = [cv, cvCongRef.current, cv.width, cv.height, densidade, motor.rev, spill && `${spill.l1},${spill.c1},${spill.l2},${spill.c2}`,
      dpr, c, abaId, G, cores, familia, comum.grade, mesc, comum.sel, refsDaFormula, comum.copia, cel, comum.editando, somenteLeitura, comum.destino, comum.foco, comum.circulos, quebrasVista, setasDaAba];
    const antes = desenhado.current;
    if (antes && antes.every((v, i) => v === marca[i])) return;
    desenhado.current = marca;
    pintar.current = () => pintarGrade(cv, cvCongRef.current, comum, tam);
    /* tela que acabou de mudar de tamanho ficou em branco: desenha já. No resto, espera o quadro (ainda antes de a tela ser pintada). */
    if (mudouTamanho || typeof requestAnimationFrame !== 'function') { cancelAnimationFrame(quadro.current); quadro.current = 0; pintar.current(); } else if (!quadro.current) quadro.current = requestAnimationFrame(() => { quadro.current = 0; pintar.current(); });
  });
  useEffect(() => () => { cancelAnimationFrame(quadro.current); quadro.current = 0; }, []);

  /* ---------- toque e mouse na grade ---------- */
  const ponto = (ev) => { const r = cvRef.current.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
  /* v0.6.9: colunas/linhas inteiras selecionadas mudam de tamanho juntas (ver operacoes.js) */
  const inteirasNaSelecao = (qual, k) => O.inteirasSelecionadas(sel.faixas, qual, k, { maxLin: MAX_LIN, maxCol: MAX_COL });

  const pertoDaAlca = (p) => {
    if (cel || somenteLeitura) return false;
    const x = G.xFim(Math.max(faixa.c1, faixa.c2)), y = G.yFim(Math.max(faixa.l1, faixa.l2));
    return Math.abs(p.x - x) <= 6 && Math.abs(p.y - y) <= 6;
  };

  const aoBaixar = (ev) => {
    if (!cvRef.current) return;
    if (pegaCorRef.current) {
      const pp = ponto(ev);
      const oo = ondeCaiu(G, pp.x, pp.y);
      if (oo.tipo !== 'cel') return;
      ev.preventDefault();
      const e = estiloVisto(c, aba.cel[chave(oo.l, oo.c)], motor, abaId, oo.l, oo.c) || {};
      const pc = pegaCorRef.current;
      setPegaCor(null);
      pc.resolve(pc.qual === 'cor' ? e.cor || null : e.fundo || null);
      return;
    }
    if (objSelRef.current) setObjSel(null);
    const p = ponto(ev);
    const o = ondeCaiu(G, p.x, p.y);
    if (o.tipo === 'contorno') { ev.preventDefault(); const r = K.tocarContorno(aba, abaId, o); if (r && !somenteLeitura) mudar(r.mud, r.rotulo); return; } /* v0.6.37: botões da margem dos grupos */
    const toqueDedo = ev.pointerType === 'touch';
    if (toqueDedo) {
      /* no dedo: decide no soltar (para não atrapalhar a rolagem) */
      toque.current = { p, o, t: Date.now(), id: ev.pointerId, longo: setTimeout(() => { toque.current = null; if (AP.estado()) return; if (!pincaRecente(pincaRef.current)) abrirMenuCelula(ev.clientX, ev.clientY, o); }, 550) };
      return;
    }
    if (AP.estado()) { /* v0.6.343 */
      ev.preventDefault(); const eixo = eixoAp(o); if (!eixo || ev.button) return; const ant = ev.shiftKey && apAntes.current && apAntes.current.eixo === eixo && apAntes.current.aba === abaId ? apAntes.current : { eixo, l: o.l, c: o.c, aba: abaId }; apAntes.current = ant;
      porAp(faixaAp(ant, o), ev.ctrlKey || ev.metaKey); setArrasto({ tipo: 'ap', ...ant, x0: p.x, y0: p.y }); try { cvRef.current.setPointerCapture(ev.pointerId); } catch { /* sem captura */ } return;
    }
    /* o pointerdown não traz o número de cliques: conta aqui (dois cliques em até 400 ms no mesmo lugar) */
    const agora = Date.now();
    const u = ultimoClique.current;
    const detalhe = u && agora - u.t < 400 && Math.abs(u.x - p.x) < 6 && Math.abs(u.y - p.y) < 6 ? 2 : 1;
    ultimoClique.current = detalhe === 2 ? null : { t: agora, x: p.x, y: p.y };
    if (ev.button === 2) {
      if (o.tipo === 'col' || o.tipo === 'lin') return; /* o menu do cabeçalho seleciona a coluna/linha */
      if (o.tipo === 'cel' && !sel.faixas.some((f) => O.normalFaixa(f).l1 <= o.l && o.l <= O.normalFaixa(f).l2 && O.normalFaixa(f).c1 <= o.c && o.c <= O.normalFaixa(f).c2)) selecionar(o.l, o.c, { semRolar: true });
      return;
    }
    const e = editRef.current;
    if (e && o.tipo === 'cel' && podeApontar(e)) {
      ev.preventDefault();
      const f = { l1: o.l, c1: o.c, l2: o.l, c2: o.c };
      const pre = e.aponta && !ev.ctrlKey ? e : { ...e, aponta: null };
      editRef.current = pre;
      apontar(f);
      setArrasto({ tipo: 'apontar', ancora: { l: o.l, c: o.c } });
      try { cvRef.current.setPointerCapture(ev.pointerId); } catch { /* sem captura */ }
      return;
    }
    if (e) { if (!confirmar(null)) return; }
    if (o.tipo === 'cel') {
      if (pertoDaAlca(p)) {
        ev.preventDefault();
        if (detalhe === 2) { preencherAteOFim(); return; }
        setArrasto({ tipo: 'alca', origem: normalFaixa(faixa), destino: null });
        try { cvRef.current.setPointerCapture(ev.pointerId); } catch { /* sem captura */ }
        return;
      }
      if (!ev.shiftKey && !ev.ctrlKey && !ev.metaKey && !pincel && caixaEm(c, abaId, motor, o.l, o.c) && naCaixa({ G, c, motor, abaId, mesclas: mesc }, o.l, o.c, p.x, p.y, 2)) { ev.preventDefault(); selecionar(o.l, o.c, { semRolar: true }); marcarCaixas([{ l1: o.l, c1: o.c, l2: o.l, c2: o.c }]); return; } /* v0.6.333 */
      if (detalhe === 2 && !ev.shiftKey) { if (!verLinhasDin(o.l, o.c)) comecarEdicao({ modo: 'editar', l: o.l, col: o.c }); return; }
      if (ev.shiftKey || estende.current) selecionar(o.l, o.c, { estender: true, semRolar: true });
      else selecionar(o.l, o.c, { adicionar: ev.ctrlKey || ev.metaKey, semRolar: true });
      setArrasto({ tipo: 'sel', ancora: ev.shiftKey || estende.current ? sel.ativa : { l: o.l, c: o.c } });
      try { cvRef.current.setPointerCapture(ev.pointerId); } catch { /* sem captura */ }
    } else if (o.tipo === 'col') {
      const f = { l1: 0, l2: MAX_LIN - 1, c1: ev.shiftKey ? sel.ativa.c : o.c, c2: o.c };
      setSel({ ativa: { l: ev.shiftKey ? sel.ativa.l : Math.max(cl, G.l0), c: ev.shiftKey ? sel.ativa.c : o.c }, faixas: [...(ev.ctrlKey ? sel.faixas : []), normalFaixa(f)] });
      setArrasto({ tipo: 'cols', ancora: o.c });
      try { cvRef.current.setPointerCapture(ev.pointerId); } catch { /* sem captura */ }
    } else if (o.tipo === 'lin') {
      const f = { c1: 0, c2: MAX_COL - 1, l1: ev.shiftKey ? sel.ativa.l : o.l, l2: o.l };
      setSel({ ativa: { l: ev.shiftKey ? sel.ativa.l : o.l, c: ev.shiftKey ? sel.ativa.c : Math.max(cc0, G.c0) }, faixas: [...(ev.ctrlKey ? sel.faixas : []), normalFaixa(f)] });
      setArrasto({ tipo: 'lins', ancora: o.l });
      try { cvRef.current.setPointerCapture(ev.pointerId); } catch { /* sem captura */ }
    } else if (o.tipo === 'canto') {
      setSel({ ativa: sel.ativa, faixas: [{ l1: 0, c1: 0, l2: MAX_LIN - 1, c2: MAX_COL - 1 }] });
    } else if (o.tipo === 'bordaCol' && !somenteLeitura) {
      if (detalhe === 2) { autoAjustar(o.c); return; }
      setArrasto({ tipo: 'largura', c: o.c, x0: p.x, w0: colunas.tam(o.c) });
      try { cvRef.current.setPointerCapture(ev.pointerId); } catch { /* sem captura */ }
    } else if (o.tipo === 'bordaLin' && !somenteLeitura) {
      if (detalhe === 2) { mudar({ [`conteudo.abas.${abaId}.alt.${o.l}`]: alturaDe()(o.l) || undefined }, `Ajustar altura da linha ${o.l + 1}`); return; }
      setArrasto({ tipo: 'altura', l: o.l, y0: p.y, h0: linhas.tam(o.l) });
      try { cvRef.current.setPointerCapture(ev.pointerId); } catch { /* sem captura */ }
    }
    setTimeout(() => { if (!editRef.current && capRef.current) capRef.current.focus({ preventScroll: true }); }, 0);
  };

  const aoMover = (ev) => {
    const p = cvRef.current ? ponto(ev) : null;
    if (!p) return;
    if (toque.current && ev.pointerId === toque.current.id) {
      if (Math.hypot(p.x - toque.current.p.x, p.y - toque.current.p.y) > 8) { clearTimeout(toque.current.longo); toque.current = null; }
      return;
    }
    if (!arrasto) {
      /* cursor do mouse: divisa de coluna/linha e alça */
      const o = ondeCaiu(G, p.x, p.y);
      const cur = o.tipo === 'bordaCol' ? 'col-resize' : o.tipo === 'bordaLin' ? 'row-resize' : pertoDaAlca(p) ? 'crosshair' : o.tipo === 'col' ? CURSOR_COL : o.tipo === 'lin' ? CURSOR_LIN : 'cell';
      if (cvRef.current._cur !== cur) { cvRef.current._cur = cur; cvRef.current.style.cursor = cur; } /* v0.6.47: o navegador reescreve o url(...), então a comparação é com o último pedido */
      const temC = o.tipo === 'cel' && aba.com && aba.com[chave(o.l, o.c)];
      setBalao((b) => (temC ? (b && b.l === o.l && b.c === o.c ? b : { l: o.l, c: o.c }) : b ? null : b));
      return;
    }
    rolarNaBorda(p);
    const l = Math.max(0, G.linEm(Math.max(G.hh + 1, Math.min(tam.H - 2, p.y))));
    const col = Math.max(0, G.colEm(Math.max(G.hw + 1, Math.min(tam.W - 2, p.x))));
    switch (arrasto.tipo) {
      case 'sel': selecionar(l, col, { estender: true, ancora: arrasto.ancora, semRolar: true }); break;
      case 'ap': if (AP.estado() && Math.hypot(p.x - arrasto.x0, p.y - arrasto.y0) > 5) { AP.arrastar(true); porAp(faixaAp(arrasto, { l, c: col })); } break;
      case 'apontar': apontar({ l1: arrasto.ancora.l, c1: arrasto.ancora.c, l2: l, c2: col }); break;
      case 'cols': setSel({ ativa: sel.ativa, faixas: [...sel.faixas.slice(0, -1), normalFaixa({ l1: 0, l2: MAX_LIN - 1, c1: arrasto.ancora, c2: col })] }); break;
      case 'lins': setSel({ ativa: sel.ativa, faixas: [...sel.faixas.slice(0, -1), normalFaixa({ c1: 0, c2: MAX_COL - 1, l1: arrasto.ancora, l2: l })] }); break;
      case 'largura': setArrasto({ ...arrasto, w: Math.max(4, Math.round(arrasto.w0 + (p.x - arrasto.x0) / z)) }); break;
      case 'altura': setArrasto({ ...arrasto, h: Math.max(6, Math.round(arrasto.h0 + (p.y - arrasto.y0) / z)) }); break;
      case 'alca': {
        const o = arrasto.origem;
        const dl = l > o.l2 ? l - o.l2 : l < o.l1 ? l - o.l1 : 0;
        const dc = col > o.c2 ? col - o.c2 : col < o.c1 ? col - o.c1 : 0;
        let destino = null, dir = null;
        if (Math.abs(dl) >= Math.abs(dc) && dl) { dir = dl > 0 ? 'b' : 'c'; destino = dl > 0 ? { ...o, l1: o.l2 + 1, l2: o.l2 + dl } : { ...o, l1: o.l1 + dl, l2: o.l1 - 1 }; }
        else if (dc) { dir = dc > 0 ? 'd' : 'e'; destino = dc > 0 ? { ...o, c1: o.c2 + 1, c2: o.c2 + dc } : { ...o, c1: o.c1 + dc, c2: o.c1 - 1 }; }
        setArrasto({ ...arrasto, destino: destino && { l1: Math.min(o.l1, destino.l1), c1: Math.min(o.c1, destino.c1), l2: Math.max(o.l2, destino.l2), c2: Math.max(o.c2, destino.c2) }, dir, alvo: destino });
        break;
      }
      default:
    }
  };

  const rolarNaBorda = (p) => {
    const el = rolRef.current;
    if (!el) return;
    const m = 24;
    if (p.y > tam.H - m) el.scrollTop += 20;
    else if (p.y < G.hh + G.fy + 4 && p.y > 0 && rol.y > 0) el.scrollTop -= 20;
    if (p.x > tam.W - m) el.scrollLeft += 30;
    else if (p.x < G.hw + G.fx + 4 && p.x > 0 && rol.x > 0) el.scrollLeft -= 30;
  };

  const aoSoltar = (ev) => {
    if (toque.current && ev.pointerId === toque.current.id) {
      clearTimeout(toque.current.longo);
      const { o, t, p: toqueP } = toque.current;
      toque.current = null;
      if (Date.now() - t > 500) return;
      if (AP.estado()) { const eixo = eixoAp(o), a = apAntes.current; if (!eixo) return; if (a && a.toque && a.eixo === eixo && a.aba === abaId) { apAntes.current = null; porAp(faixaAp(a, o)); } else { const n = { eixo, l: o.l, c: o.c, aba: abaId, toque: 1 }; apAntes.current = n; porAp(faixaAp(n, o)); } return; } /* v0.6.343: no dedo, a primeira e depois a última */
      const e = editRef.current;
      if (e && o.tipo === 'cel' && podeApontar(e)) { apontar({ l1: o.l, c1: o.c, l2: o.l, c2: o.c }); return; }
      if (e) { if (!confirmar(null)) return; }
      if (o.tipo === 'cel') {
        const dois = ultimoToque.current && Date.now() - ultimoToque.current.t < 380 && ultimoToque.current.l === o.l && ultimoToque.current.c === o.c;
        ultimoToque.current = { t: Date.now(), l: o.l, c: o.c };
        if (pincel) { aplicarPincel([{ l1: o.l, c1: o.c, l2: o.l, c2: o.c }]); return; }
        if (caixaEm(c, abaId, motor, o.l, o.c) && naCaixa({ G, c, motor, abaId, mesclas: mesc }, o.l, o.c, toqueP.x, toqueP.y, 7)) { selecionar(o.l, o.c, { semRolar: true }); marcarCaixas([{ l1: o.l, c1: o.c, l2: o.l, c2: o.c }]); return; } /* v0.6.333 */
        if (dois && verLinhasDin(o.l, o.c)) return;
        if (dois) {
          /* abre o campo já com o foco, ainda dentro do toque: o teclado do celular sobe e o primeiro dígito não se perde */
          flushSync(() => comecarEdicao({ modo: 'editar', l: o.l, col: o.c }));
          if (campoCel.current) campoCel.current.focar();
        }
        else selecionar(o.l, o.c, { semRolar: true });
      } else if (o.tipo === 'col' || o.tipo === 'bordaCol') setSel({ ativa: { l: Math.max(cl, G.l0), c: o.c }, faixas: [{ l1: 0, l2: MAX_LIN - 1, c1: o.c, c2: o.c }] });
      else if (o.tipo === 'lin' || o.tipo === 'bordaLin') setSel({ ativa: { l: o.l, c: Math.max(cc0, G.c0) }, faixas: [{ c1: 0, c2: MAX_COL - 1, l1: o.l, l2: o.l }] }); /* v0.6.275: o dedo em cima da divisa também escolhe */
      else if (o.tipo === 'canto') setSel({ ativa: sel.ativa, faixas: [{ l1: 0, c1: 0, l2: MAX_LIN - 1, c2: MAX_COL - 1 }] });
      return;
    }
    const a = arrasto;
    if (!a) return;
    setArrasto(null);
    /* v0.6.9 (Elias): com várias colunas (ou linhas) inteiras selecionadas, arrastar a divisa de uma
       muda todas, como no Excel. Fora da seleção, muda só a que foi arrastada. */
    if (a.tipo === 'largura' && a.w != null && a.w !== a.w0) {
      const alvo = inteirasNaSelecao('col', a.c);
      const mud = {};
      for (const k of alvo) mud[`conteudo.abas.${abaId}.larg.${k}`] = aba.verF ? Math.max(4, Math.round(a.w / 2)) : a.w; /* v0.6.199: com Mostrar Fórmulas a tela mostra o dobro */
      mudar(mud, alvo.length > 1 ? `Largura de ${alvo.length} colunas` : `Largura da coluna ${letraCol(a.c)}`);
    }
    if (a.tipo === 'altura' && a.h != null && a.h !== a.h0) {
      const alvo = inteirasNaSelecao('lin', a.l);
      const mud = {};
      for (const k of alvo) mud[`conteudo.abas.${abaId}.alt.${k}`] = a.h;
      mudar(mud, alvo.length > 1 ? `Altura de ${alvo.length} linhas` : `Altura da linha ${a.l + 1}`);
    }
    if (a.tipo === 'ap') { AP.arrastar(false); return; }
    if (a.tipo === 'alca' && a.alvo) {
      const n = (a.alvo.l2 - a.alvo.l1 + 1) * (a.alvo.c2 - a.alvo.c1 + 1);
      if (n > 200000) { cx.avisar('Preenchimento grande demais.', { ic: 'aviso' }); return; }
      preencherMuitas(a.origem, a.alvo, a.dir, `Preencher ${n} ${n === 1 ? 'célula' : 'células'}`, a.destino);
    }
    if (a.tipo === 'sel' && pincel) aplicarPincel(sel.faixas);
    if (a.tipo === 'apontar') { const r = (editRef.current && editRef.current.onde === 'barra' ? campoBarra : campoCel).current; if (r) r.focar(); }
  };
  const ultimoToque = useRef(null), alcaDe = useRef(null);
  const ultimoClique = useRef(null);

  const aplicarPincel = (faixas) => {
    const p0 = pincel; if (!p0.fixo) setPincel(null);
    const fs = faixas.map(normalFaixa).map((f) => ({ ...f, l2: f.l2 >= MAX_LIN - 1 ? Math.max(f.l1, usado.lMax) : f.l2, c2: f.c2 >= MAX_COL - 1 ? Math.max(f.c1, usado.cMax) : f.c2 })), r = O.pincelar(c, abaId, p0.clip, p0.clip.linhas.length * p0.clip.linhas[0].length === 1 ? faixas.map(normalFaixa) : fs); if (r.erro) { cx.avisar(r.erro, { ic: 'aviso' }); return; }
    if (aplicarLote(r.lote, 'Pincel de formatação') !== false && r.areas.length === 1) setSel({ ativa: { l: r.areas[0].l1, c: r.areas[0].c1 }, faixas: r.areas });
  };

  /** Dois toques na alça: preenche até o fim dos dados da coluna vizinha (como o Excel). */
  const preencherAteOFim = () => {
    const o = normalFaixa(faixa);
    const viz = cheias.porCol.get(o.c1 - 1) || cheias.porCol.get(o.c2 + 1) || [];
    let fim = o.l2;
    while (binTem(viz, fim + 1)) fim++;
    if (fim <= o.l2) { cx.avisar('Não achei dados na coluna ao lado para saber até onde preencher.', { ic: 'info' }); return; }
    const alvo = { ...o, l1: o.l2 + 1, l2: fim };
    preencherMuitas(o, alvo, 'b', `Preencher até a linha ${fim + 1}`, { ...o, l2: fim });
  };

  const abrirMenuCelula = (x, y, o) => {
    if (o && (o.tipo === 'col' || o.tipo === 'lin')) { abrirMenuCabecalho(x, y, o); return; }
    if (o && o.tipo === 'cel' && !sel.faixas.some((f) => { const n = normalFaixa(f); return n.l1 <= o.l && o.l <= n.l2 && n.c1 <= o.c && o.c <= n.c2; })) selecionar(o.l, o.c, { semRolar: true });
    const quemUsa = motor.dependentes(abaId, sel.ativa.l, sel.ativa.c).length;
    const ro = somenteLeitura;
    const fora = o && o.tipo === 'cel' && !sel.faixas.some((f) => { const n = normalFaixa(f); return n.l1 <= o.l && o.l <= n.l2 && n.c1 <= o.c && o.c <= n.c2; });
    const alvoCel = o && o.tipo === 'cel' ? { l: o.l, c: o.c } : sel.ativa;
    const alvoFaixas = fora ? [{ l1: o.l, c1: o.c, l2: o.l, c2: o.c }] : null;
    const temCom = !!comentarioEm(aba, alvoCel.l, alvoCel.c);
    const linhasInteiras = faixa.c1 === 0 && faixa.c2 === MAX_COL - 1;
    const colunasInteiras = faixa.l1 === 0 && faixa.l2 === MAX_LIN - 1;
    /* v0.6.194 (R51): os nomes e a ordem do menu do Excel 365, com a minibarra em cima; o que é só do Vértice fica no fim */
    const temLista = !!listaDaCelula(aba, alvoCel.l, alvoCel.c);
    const lk = I.linkDaCelula(aba, alvoCel.l, alvoCel.c);
    const colarEm = (modo) => () => colarPorBotao(modo);
    setMenu({
      x, y, topo: ro ? null : 'mini',
      itens: [
        !ro && { nome: 'Recortar', ic: 'recortar', atalho: 'Ctrl+X', fazer: () => copiarPorBotao(true) },
        { nome: 'Copiar', ic: 'copiar', atalho: 'Ctrl+C', fazer: () => copiarPorBotao(false) },
        !ro && { nome: 'Opções de Colagem:', icones: [
          { id: 'tudo', nome: 'Colar (Ctrl+V)', ic: 'colar', fazer: colarEm('tudo') },
          { id: 'valores', nome: 'Valores', ic: 'n:colarValores', fazer: colarEm('valores') },
          clipInterno && { id: 'formulas', nome: 'Fórmulas', ic: 'funcao', fazer: colarEm('formulas') },
          clipInterno && { id: 'transpor', nome: 'Transpor', ic: 'n:transpor', fazer: colarEm('transpor') },
          clipInterno && { id: 'formatos', nome: 'Formatação', ic: 'pincel', fazer: colarEm('formatos') },
          clipInterno && { id: 'vinculo', nome: 'Colar Vínculo', ic: 'link', fazer: colarEm('vinculo') },
        ] },
        !ro && clipInterno && { nome: 'Colar Especial', ic: 'colar', sub: [
          { nome: 'Valores', ic: 'n:colarValores', fazer: colarEm('valores') },
          { nome: 'Fórmulas', ic: 'funcao', fazer: colarEm('formulas') },
          { nome: 'Formatação', ic: 'pincel', fazer: colarEm('formatos') },
          { nome: 'Transpor', ic: 'n:transpor', fazer: colarEm('transpor') },
          { nome: 'Colar Vínculo', ic: 'link', fazer: colarEm('vinculo') },
          '-', { nome: 'Colar Especial…', ic: 'colar', fazer: () => trata('editar.colarEspecial') }, /* v0.6.198 (R51) */
        ] },
        '-',
        !ro && { nome: 'Inserir', ic: 'inserir', sub: [
          !colunasInteiras && !linhasInteiras && { nome: 'Células…', ic: 'inserir', fazer: () => trata('planilha.inserirCelulas') }, /* v0.6.198 (R51): deslocar células */
          !colunasInteiras && { nome: linhasSel().n > 1 ? `Linhas Inteiras (${linhasSel().n}) acima` : 'Linha Inteira acima', ic: 'inserir', fazer: inserirLinhas },
          !linhasInteiras && { nome: colsSel().n > 1 ? `Colunas Inteiras (${colsSel().n}) à esquerda` : 'Coluna Inteira à esquerda', ic: 'inserir', fazer: inserirColunas },
        ] },
        !ro && { nome: 'Excluir', ic: 'lixeira', sub: [
          !colunasInteiras && !linhasInteiras && { nome: 'Células…', ic: 'lixeira', perigo: true, fazer: () => trata('planilha.excluirCelulas') }, /* v0.6.198 (R51) */
          !colunasInteiras && { nome: linhasSel().n > 1 ? `Linhas Inteiras (${linhasSel().n})` : `Linha Inteira (${faixa.l1 + 1})`, ic: 'lixeira', perigo: true, fazer: excluirLinhas },
          !linhasInteiras && { nome: colsSel().n > 1 ? `Colunas Inteiras (${colsSel().n})` : `Coluna Inteira (${letraCol(faixa.c1)})`, ic: 'lixeira', perigo: true, fazer: excluirColunas },
        ] },
        !ro && linhasInteiras && { nome: 'Ocultar', ic: 'ver', fazer: () => ocultar('l', false) },
        !ro && colunasInteiras && { nome: 'Ocultar', ic: 'ver', fazer: () => ocultar('c', false) },
        !ro && linhasInteiras && { nome: 'Reexibir', ic: 'ver', fazer: () => ocultar('l', true) },
        !ro && colunasInteiras && { nome: 'Reexibir', ic: 'ver', fazer: () => ocultar('c', true) },
        !ro && { nome: 'Limpar Conteúdo', ic: 'x', atalho: 'Delete', fazer: apagar },
        '-',
        !ro && { nome: 'Filtrar', ic: 'filtro', sub: [
          { nome: 'Filtrar (liga ou desliga as setas)', ic: 'filtro', fazer: () => trata('dados.filtrar') },
          { nome: 'Limpar Filtro', ic: 'x', fazer: () => trata('dados.limparFiltro') },
          { nome: 'Reaplicar', ic: 'atualizar', fazer: () => trata('dados.reaplicar') },
        ] },
        !ro && { nome: 'Classificar', ic: 'classificar', sub: [
          { nome: 'Classificar de A a Z', ic: 'ordAsc', fazer: () => trata('dados.az') },
          { nome: 'Classificar de Z a A', ic: 'ordDesc', fazer: () => trata('dados.za') },
          { nome: 'Classificação Personalizada…', ic: 'classificar', fazer: () => trata('dados.classificar') },
        ] },
        '-',
        !ro && { nome: temCom ? 'Editar Comentário' : 'Novo Comentário', ic: 'comentario', fazer: () => setJanela({ tipo: 'comentario', l: alvoCel.l, c: alvoCel.c }) },
        !ro && temCom && { nome: 'Excluir Comentário', ic: 'lixeira', fazer: () => excluirComentario(alvoCel.l, alvoCel.c) },
        ro && temCom && { nome: 'Ver Comentário', ic: 'comentario', fazer: () => setJanela({ tipo: 'comentario', l: alvoCel.l, c: alvoCel.c }) },
        '-',
        !ro && ehNumeroDin(alvoCel.l, alvoCel.c) && { nome: 'Mostrar as linhas deste número', ic: 'lista', fazer: () => verLinhasDin(alvoCel.l, alvoCel.c) },
        !ro && { nome: 'Formatar Células…', ic: 'formatar', atalho: 'Ctrl+1', fazer: () => setJanela({ tipo: 'formato' }) },
        !ro && temLista && { nome: 'Escolher na Lista Suspensa…', ic: 'lista', atalho: 'Alt+↓', fazer: () => setTimeout(abrirLista, 0) },
        !ro && { nome: 'Definir Nome…', ic: 'renomear', fazer: darNome },
        lk && { nome: 'Abrir Hiperlink', ic: 'link', fazer: () => abrirLink(lk) },
        !ro && { nome: lk ? 'Editar Link…' : 'Link', ic: 'link', atalho: 'Ctrl+K', fazer: () => setJanela({ tipo: 'link', l: alvoCel.l, c: alvoCel.c }) },
        !ro && lk && { nome: 'Remover Hiperlink', ic: 'lixeira', fazer: () => removerLink(alvoCel.l, alvoCel.c) },
        '-',
        !ro && { nome: 'Validação de Dados…', ic: 'validacao', fazer: () => setJanela({ tipo: 'validacao', faixas: alvoFaixas }) },
        !ro && { nome: 'Formatação Condicional…', ic: 'condicional', fazer: () => setJanela({ tipo: 'condicional', faixas: alvoFaixas }) },
        motor.formula(abaId, sel.ativa.l, sel.ativa.c) && { nome: ehErro(motor.valor(abaId, sel.ativa.l, sel.ativa.c)) ? 'Por que deu erro?' : 'Explicar esta conta', ic: 'explicar', fazer: () => setJanela({ tipo: 'explicar' }) },
        { nome: `De onde vem / quem usa${quemUsa ? ` (${quemUsa})` : ''}`, ic: 'origem', fazer: () => setJanela({ tipo: 'origem' }) },
        !ro && { nome: `Linha ${sel.ativa.l + 1} é o cabeçalho`, ic: 'titulo', fazer: () => trata('planilha.cabecalho'), dica: 'Os títulos desta linha aparecem junto das referências nas fórmulas' },
      ],
    });
  };

  const trataRef = useRef(null); trataRef.current = trata;
  const aoMenuObjeto = (ev) => { ev.preventDefault(); const el = ev.target.closest('[data-obj]'), o = el && objs.find((q) => q.id === el.getAttribute('data-obj')); if (!o) { aoMenuContexto(ev); return; } const ja = escolhidos.has(o.id), t = { ...tObj(), ...(ja ? {} : { escolhidos: OG.comGrupo(objs, [o.id]) }) }; if (!ja) setObjSel(o.id); setMenu({ x: ev.clientX, y: ev.clientY, itens: CO.menuDoObjeto(t, o, { abrir: abrirObjeto, trata: (id) => setTimeout(() => trataRef.current(id), 0), colar: () => colarPorBotao('tudo'), excluir: excluirObjeto }) }); }; /* v0.6.341 */
  const aoMenuContexto = (ev) => {
    ev.preventDefault();
    if (editRef.current || AP.estado()) return;
    const p = ponto(ev);
    abrirMenuCelula(ev.clientX, ev.clientY, ondeCaiu(G, p.x, p.y));
  };

  const aoRoda = (ev) => { if (ev.ctrlKey || ev.metaKey) { ev.preventDefault(); setZ((zz) => { const fino = zz < 0.6 ? 50 : 20, n = Math.round(zz * (ev.deltaY < 0 ? 1.1 : 1 / 1.1) * fino) / fino; return Math.max(Z_MIN, Math.min(Z_MAX, n === zz ? zz + (ev.deltaY < 0 ? 1 : -1) / fino : n)); }); } else if (rodaDeMouse(ev) && rolRef.current) { ev.preventDefault(); const el = rolRef.current, d = deltaEmPx(ev, tam.H * 0.85), f = faltaAndar(el); if (cl > 0 && fatorY === 1 && d.dy) { const y0 = el.scrollTop + f.dy, a = divisaMaisPerto(linhas, cl, Math.max(0, y0 + d.dy), z) - y0; if (a * d.dy > 0) d.dy = a; } if (cc0 > 0 && fatorX === 1 && d.dx) { const x0 = el.scrollLeft + f.dx, a = divisaMaisPerto(colunas, cc0, Math.max(0, x0 + d.dx), z) - x0; if (a * d.dx > 0) d.dx = a; } rolarSuave(el, d.dx, d.dy); } }; /* v0.6.27: o clique da roda vira uma transição curta (com congeladas, já mira a linha inteira: um movimento só) */
  const pincaRef = useRef({ d0: 0, z0: 1 }); /* v0.6.22 (D-61): pinça de dois dedos no celular e na tela de toque; ela cancela o toque de um dedo */
  pincaRef.current.aoComecar = () => { if (toque.current) { clearTimeout(toque.current.longo); toque.current = null; } setArrasto((a) => (a && a.tipo === 'alcaCel' ? null : a)); };
  useEffect(() => {
    const el = rolRef.current;
    if (!el) return undefined;
    el.addEventListener('wheel', aoRoda, { passive: false });
    const solta = ligarPinca(el.parentElement || el, pincaRef.current, () => z, (z1, pt) => { /* na área toda: dedo em cima das alças da seleção também vale */ /* D10: aproxima no ponto entre os dedos */
      const r = el.getBoundingClientRect(), n = ancoraDaPinca({ sx: rol.x, sy: rol.y, z0: z, z1, px: pt.x - r.left - G.hw, py: pt.y - r.top - G.hh });
      setZ(z1); requestAnimationFrame(() => { el.scrollLeft = (n.sx * z1) / fatorX; el.scrollTop = (n.sy * z1) / fatorY; });
    }, Z_MIN, Z_MAX);
    return () => { el.removeEventListener('wheel', aoRoda); solta(); };
  });

  /* v0.6.305: fechar um menu tocando na Caixa de Nome (ou em outro campo) devolvia o teclado para a grade, e o que se digitava ia para a célula */
  const noutroCampo = () => { const a = document.activeElement; return !!a && a !== capRef.current && a.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select, [contenteditable="true"]'); };
  /* foco no campo escondido (recebe o teclado da grade) */
  useEffect(() => {
    if (edit || janela || menu || cx.temJanela) return undefined;
    /* espera a tecla que fechou a janela terminar (o Enter não pode virar texto na célula) */
    const t = setTimeout(() => { if (!editRef.current && capRef.current && !document.querySelector('.fundo, .pl-menu') && !noutroCampo()) capRef.current.focus({ preventScroll: true }); }, 0);
    return () => clearTimeout(t);
  }, [edit, janela, menu, cx.temJanela]);

  /* ---------- tipo da coluna (celular: teclado numérico ou calendário) ---------- */
  const tipoColuna = useMemo(() => {
    if (!edit) return 'texto';
    const ls = (cheias.porCol.get(edit.c) || []).filter((l) => l !== edit.l && l > tituloCols.cab).slice(-30);
    if (ls.length < 2) return 'texto';
    let num = 0, data = 0;
    for (const l of ls) {
      const v = motor.valor(abaId, l, edit.c);
      const x = aba.cel[chave(l, edit.c)];
      const nf = estiloDe(c, x).nf || '';
      if (typeof v === 'number') { if (ehFormatoData(nf)) data++; else num++; }
    }
    if (data >= ls.length * 0.6) return 'data';
    if (num >= ls.length * 0.6) return 'numero';
    return 'texto';
  }, [edit && edit.c, edit && edit.l, cheias, aba]); // eslint-disable-line react-hooks/exhaustive-deps

  const proximaVazia = () => {
    if (!confirmar(null)) return;
    const col = sel.ativa.c;
    let l = sel.ativa.l + 1;
    const lista = cheias.porCol.get(col) || [];
    while (binTem(lista, l)) l++;
    setTimeout(() => { selecionar(l, col); comecarEdicao({ modo: 'entrar', texto: '', l, col }); }, 0);
  };

  /* ---------- painel lateral: a célula ativa ---------- */
  const valorAtivo = motor.valor(abaId, sel.ativa.l, sel.ativa.c);
  const fmAtiva = motor.formula(abaId, sel.ativa.l, sel.ativa.c);
  usarFalaDaCelula(() => { const f = normalFaixa(faixa), k = chave(sel.ativa.l, sel.ativa.c), n = (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1), m = mesclaEm(mesc, sel.ativa.l, sel.ativa.c), so = n === 1 || !!(m && m.l1 === f.l1 && m.c1 === f.c1 && m.l2 === f.l2 && m.c2 === f.c2); return { endereco: so ? k : chave(f.l1, f.c1), texto: formatar(valorAtivo, estiloAtivo.nf).t, formula: !!fmAtiva, comentario: !!(aba.com && aba.com[k]), faixa: so ? null : { lins: f.l2 - f.l1 + 1, cols: f.c2 - f.c1 + 1 }, ate: chave(f.l2, f.c2) }; }, `${abaId}:${sel.ativa.l}:${sel.ativa.c}:${faixa.l1}:${faixa.c1}:${faixa.l2}:${faixa.c2}`); /* v0.6.281 */
  const usadaPor = motor.dependentes(abaId, sel.ativa.l, sel.ativa.c).length;
  const secaoPainel = (
    <div className="side-s pl-painel">
      <h4>Célula {chave(sel.ativa.l, sel.ativa.c)}</h4>
      <dl>
        <dt>Mostra</dt><dd>{formatar(valorAtivo, estiloAtivo.nf).t || '(vazia)'}</dd>
        {fmAtiva && <><dt>Fórmula</dt><dd><code>={paraMostrar(fmAtiva.f)}</code></dd></>}
        <dt>Formato</dt><dd>{codigoPt(estiloAtivo.nf || 'General')}</dd>
        <dt>Usada por</dt><dd>{usadaPor ? <button type="button" className="lnk" onClick={() => setJanela({ tipo: 'origem' })}>{usadaPor} {usadaPor === 1 ? 'fórmula' : 'fórmulas'}</button> : 'nenhuma fórmula'}</dd>
        {fmAtiva && fmAtiva.desc.length > 0 && <><dt>Aviso</dt><dd>O Vértice Docs ainda não calcula {fmAtiva.desc.join(', ')}. Mostra o último valor do Excel.</dd></>}
        {ehErro(valorAtivo) && <><dt>Erro</dt><dd>{valorAtivo.toString()}: {ERRO_EXPLICA[valorAtivo.cod]}</dd></>}
        {fmAtiva && <><dt>Entender</dt><dd><button type="button" className="lnk" onClick={() => setJanela({ tipo: 'explicar' })}>{ehErro(valorAtivo) ? 'Por que deu erro?' : 'Explicar esta conta'}</button></dd></>}
        {motor.circulares().some((x) => x.abaId === abaId && x.l === sel.ativa.l && x.c === sel.ativa.c) && <><dt>Aviso</dt><dd>{(causaCircular(motor, c, abaId, sel.ativa.l, sel.ativa.c) || {}).msg}</dd></>}
      </dl>
    </div>
  );

  /* conta circular: avisa uma vez quando aparece */
  const circAvisado = useRef('');
  useEffect(() => {
    const lista = motor.circulares();
    const chaves = lista.map((x) => x.abaId + chave(x.l, x.c));
    const k = chaves.join(',');
    if (k && k !== circAvisado.current) {
      /* avisa do círculo que apareceu agora (não repete o que já foi avisado) */
      const antes = new Set(circAvisado.current.split(',').filter(Boolean));
      const x = lista.find((y, i) => !antes.has(chaves[i]));
      const cc = x && causaCircular(motor, c, x.abaId, x.l, x.c);
      if (x) cx.avisar('Conta circular: ' + (cc ? cc.msg : 'uma célula usa ela mesma e fica 0.'), { ic: 'aviso' });
    }
    circAvisado.current = k;
  }, [c]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ---------- campos de edição ---------- */
  const editandoAqui = edit && edit.abaId === abaId;
  const posEditor = editandoAqui ? (() => {
    const m = mesclaEm(mesc, edit.l, edit.c);
    const x = G.xDe(edit.c), y = G.yDe(edit.l);
    const w = m ? G.xFim(m.c2) - x : colunas.tam(edit.c) * z;
    const h = m ? G.yFim(m.l2) - y : linhas.tam(edit.l) * z;
    return { x, y, w, h };
  })() : null;
  const estEdit = edit ? estiloDe(c, c.abas[edit.abaId] && c.abas[edit.abaId].cel[chave(edit.l, edit.c)]) : {};
  const largEditor = posEditor ? Math.max(posEditor.w, Math.min(tam.W - posEditor.x - 4, 12 + (edit.texto.length + 1) * 7.6 * z * (edit.rt ? Math.max(1.1, ...edit.rt.map((r) => (r.tam || 11) / 11)) : 1))) : 0;
  const ajuda = edit && ehFormula ? (
    <AjudaFormula ctxCursor={ctxCursor} sugest={sugest} selSug={selSug} aoEscolher={escolherSugestao}
      problemas={problemas} aoCorrigir={(p) => { const t = '=' + corrigir(edit.texto.slice(1), [p]); setEdit({ ...edit, texto: t, cursor: Math.min(t.length, edit.cursor + (p.troca.novo.length - (p.troca.f - p.troca.i))), mostrarErros: false }); }}
      aoCorrigirTudo={() => { const t = '=' + corrigir(edit.texto.slice(1), problemas.filter((x) => x.nivel === 'erro')); setEdit({ ...edit, texto: t, cursor: t.length, mostrarErros: false }); }}
      previa={previa} etiquetas={etiquetas}
      estilo={cel ? undefined : edit.abaId !== abaId ? { left: 8, top: tam.H, transform: 'translateY(calc(-100% - 10px))' } /* v0.6.258: apontando em outra aba, embaixo: em cima tapava as células que se quer clicar */ : edit.onde === 'barra' || !posEditor ? { left: 8, top: 4 } : { left: Math.min(Math.max(0, posEditor.x), Math.max(0, tam.W - 468)), top: posEditor.y + posEditor.h + 4 + 40 }} />
  ) : null;

  const campoProps = (onde) => ({
    valor: edit ? edit.texto : '', cursor: edit ? edit.cursor : 0,
    aoMudar: mudarTexto, aoTecla: teclaEdicao,
    aoFocar: () => { if (editRef.current && editRef.current.onde !== onde) setEdit({ ...editRef.current, onde }); },
    aoSair: () => {},
    fantasma: autoTexto,
    corretor: !!prefs.ortografia, selRef: selEd, // v0.6.3: Revisão > Ortografia
  });

  /* v0.4.7: esticar a barra de fórmula */
  const maxFxArea = () => { const h = raiz.current ? raiz.current.clientHeight : 600; return Math.max(FX_MIN, Math.floor(h * 0.45)); };
  const fxAltura = cel ? FX_MIN : (fxArr != null ? fxArr : limitaFx(prefs.fxAlt, 9999));
  const fxAberta = fxAltura > FX_MIN + 2;
  const fixarFx = (v) => setPrefs((p) => ({ ...p, fxAlt: limitaFx(v, maxFxArea()) }));
  function alternarFx() { fixarFx(fxAberta ? FX_MIN : FX_ABRIR); }
  const alcaFx = {
    onPointerDown: (ev) => {
      if (ev.button != null && ev.button !== 0) return;
      ev.preventDefault();
      ev.currentTarget.setPointerCapture(ev.pointerId);
      fxDrag.current = { y: ev.clientY, h: fxAltura };
    },
    onPointerMove: (ev) => {
      const d = fxDrag.current; if (!d) return;
      setFxArr(limitaFx(d.h + (ev.clientY - d.y), maxFxArea()));
    },
    onPointerUp: (ev) => {
      const d = fxDrag.current; if (!d) return;
      fxDrag.current = null;
      const novo = limitaFx(d.h + (ev.clientY - d.y), maxFxArea());
      setFxArr(null);
      fixarFx(novo < FX_MIN + 8 ? FX_MIN : novo);
    },
    onPointerCancel: () => { fxDrag.current = null; setFxArr(null); },
    onDoubleClick: () => alternarFx(),
    onKeyDown: (ev) => {
      if (ev.key === 'ArrowDown') { ev.preventDefault(); fixarFx(fxAltura + 18); }
      else if (ev.key === 'ArrowUp') { ev.preventDefault(); fixarFx(fxAltura - 18); }
      else if (ev.key === 'Home') { ev.preventDefault(); fixarFx(FX_MIN); }
    },
  };

  /* barra de fórmula quando não está editando: a fórmula colorida com o nome da coluna (PL09) */
  const textoBarra = textoParaEditar(celulaAtiva, estiloAtivo);
  const barraLeitura = useMemo(() => {
    if (!textoBarra.startsWith('=')) {
      /* v0.6.6 (Grok A03): texto com Alt+Enter: com a barra fechada mostra a 1ª linha e quantas faltam (antes as linhas viravam espaço) */
      const ls = textoBarra.split('\n');
      if (ls.length > 1 && !(fxAltura > FX_MIN + 2)) return <span className="pl-fx-txt" data-fx-linhas={ls.length}>{ls[0]}<span className="pl-fx-mais" title="O texto tem mais linhas: estique a barra (seta ⌄ à direita) para ver tudo">+{ls.length - 1} linha{ls.length > 2 ? 's' : ''}</span></span>;
      return <span className="pl-fx-txt">{textoBarra}</span>;
    }
    const { pedacos } = pedacosColoridos(textoBarra.slice(1));
    return (
      <span className="pl-fx-txt formula">
        <span className="tk-op">=</span>
        {pedacos.map((p, i) => {
          if (p.t === 'ref' || p.t === 'area') {
            const v = p.v;
            const titulo = p.t === 'ref' && v.aba == null && v.l > tituloCols.cab ? tituloCols.mapa.get(v.c) : null;
            const alvoAba = v.aba == null ? abaId : c.ordem.find((x) => c.abas[x].nome.toLowerCase() === String(v.aba).toLowerCase());
            return (
              <span key={i} className="tk-ref-b" style={{ color: p.cor }} title="Ctrl+clique para ir até lá (Alt+← volta)"
                onClick={(ev) => { if ((ev.ctrlKey || ev.metaKey || cel) && alvoAba) { ev.stopPropagation(); irPara({ abaId: alvoAba, ...(p.t === 'ref' ? { l: v.l, c: v.c } : normalFaixa(v)) }); } }}>
                {p.txt}{titulo && <i className="pl-inlay">‹{titulo}›</i>}
              </span>
            );
          }
          return <span key={i} className={p.cls} style={p.cor ? { color: p.cor } : undefined}>{p.txt}</span>;
        })}
      </span>
    );
  }, [textoBarra, tituloCols, abaId, c, fxAltura > FX_MIN + 2]); // eslint-disable-line react-hooks/exhaustive-deps

  const caixaNome = edit ? chave(edit.l, edit.c) : (arrasto && arrasto.tipo === 'sel' && (faixa.l1 !== faixa.l2 || faixa.c1 !== faixa.c2)
    ? `${Math.abs(faixa.l2 - faixa.l1) + 1}L × ${Math.abs(faixa.c2 - faixa.c1) + 1}C`
    : (Object.values(c.nomes || {}).find((n) => { const r = motor.refDeTexto(n.n, abaId); const f = normalFaixa(faixa); return r && r.abaId === abaId && r.l1 === f.l1 && r.c1 === f.c1 && r.l2 === f.l2 && r.c2 === f.c2; }) || {}).n || (() => { const fn = normalFaixa(faixa); const inteira = sel.faixas.length === 1 && ((fn.l1 === 0 && fn.l2 === MAX_LIN - 1) || (fn.c1 === 0 && fn.c2 === MAX_COL - 1)); return inteira ? textoFaixaCaixa(fn) : chave(sel.ativa.l, sel.ativa.c); })());
  const [caixaTexto, setCaixaTexto] = useState(null);

  const irPelaCaixa = (t) => {
    setCaixaTexto(null);
    /* v0.6.24.1 (DL01): com a célula em edição, termina a edição antes de ir (fórmula com erro é descartada, como o Esc) */
    if (editRef.current && !confirmar(null)) cancelar();
    const s = t.trim();
    if (!s) return;
    const end = lerEnderecoCaixa(s);
    if (end) {
      const id = end.aba ? c.ordem.find((x) => c.abas[x].nome.toLowerCase() === end.aba.toLowerCase()) : abaId;
      if (!id) { cx.avisar(`Não existe aba chamada "${end.aba}".`, { ic: 'aviso' }); return; }
      irPara({ abaId: id, ...end }, true, true);
      return;
    }
    const r = motor.refDeTexto(s, abaId);
    if (r) { irPara({ abaId: r.abaId, l1: r.l1, c1: r.c1, l2: r.l2, c2: r.c2 }, true, true); return; }
    /* nome novo: dá nome à seleção (como no Excel) */
    const erro = validarNomeDefinido(s, c);
    if (erro) { cx.avisar(erro, { ic: 'aviso' }); return; }
    if (mudar(O.definirNome(c, s, O.refAbsoluta(c, abaId, normalFaixa(faixa))), `Dar nome ${s}`)) cx.avisar(`Nome ${s} criado para ${textoFaixa(normalFaixa(faixa))}.`, { ic: 'check' });
  };

  /* alças do celular (aumentar a seleção sem mouse) */
  const alcaCel = (qual) => {
    const f = normalFaixa(faixa);
    const x = qual === 'a' ? G.xDe(f.c1) : G.xFim(f.c2), y = qual === 'a' ? G.yDe(f.l1) : G.yFim(f.l2);
    if (x < G.hw - 10 || y < G.hh - 10 || x > tam.W + 10 || y > tam.H + 10) return null;
    return (
      <span className={'pl-alca-cel ' + qual} style={{ left: x, top: y }} aria-label={qual === 'a' ? 'Alça do início da seleção' : 'Alça do fim da seleção'}
        onPointerDown={(ev) => { ev.preventDefault(); ev.stopPropagation(); try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* sem captura */ } const p0 = ponto(ev), cx0 = ev.clientX, cy0 = ev.clientY; alcaDe.current = { ...p0, longo: setTimeout(() => { if (!alcaDe.current) return; alcaDe.current = null; setArrasto(null); if (!pincaRecente(pincaRef.current)) abrirMenuCelula(cx0, cy0, ondeCaiu(G, p0.x, p0.y)); }, 550) }; setArrasto({ tipo: 'alcaCel', qual, fixo: qual === 'a' ? { l: f.l2, c: f.c2 } : { l: f.l1, c: f.c1 } }); }}
        onPointerMove={(ev) => {
          if (!arrasto || arrasto.tipo !== 'alcaCel') return;
          const p = ponto(ev); if (alcaDe.current && Math.hypot(p.x - alcaDe.current.x, p.y - alcaDe.current.y) < 6) return; if (alcaDe.current) clearTimeout(alcaDe.current.longo); alcaDe.current = null;
          rolarNaBorda(p);
          const l = Math.max(0, G.linEm(Math.max(G.hh + 1, Math.min(tam.H - 2, p.y)))), col = Math.max(0, G.colEm(Math.max(G.hw + 1, Math.min(tam.W - 2, p.x))));
          setSel({ ativa: sel.ativa, faixas: [normalFaixa({ l1: arrasto.fixo.l, c1: arrasto.fixo.c, l2: l, c2: col })] });
        }}
        onPointerUp={(ev) => { const p = alcaDe.current; alcaDe.current = null; setArrasto(null); if (p) { clearTimeout(p.longo); toque.current = { p, o: ondeCaiu(G, p.x, p.y), t: Date.now(), id: ev.pointerId }; aoSoltar(ev); } /* v0.6.275: tocar na alça sem arrastar vale como tocar na célula embaixo dela (dois toques escrevem) */ }} onPointerCancel={() => { if (alcaDe.current) clearTimeout(alcaDe.current.longo); alcaDe.current = null; setArrasto(null); }} />
    );
  };

  /* v0.6.275: com a coluna (ou a linha) inteira escolhida pelo dedo, a alça na divisa dela muda a largura (ou a altura), como no Excel do celular */
  const alcaTam = () => {
    const f = normalFaixa(faixa), col = f.l1 === 0 && f.l2 === MAX_LIN - 1, lin = f.c1 === 0 && f.c2 === MAX_COL - 1; if (col === lin) return null;
    const pos = col ? G.xFim(f.c2) : G.yFim(f.l2); if (pos < (col ? G.hw : G.hh) - 4 || pos > (col ? tam.W : tam.H) + 4) return null;
    return (
      <span className={'pl-alca-tam ' + (col ? 'col' : 'lin')} style={col ? { left: pos, top: G.hh / 2 } : { left: G.hw / 2, top: pos }} aria-label={col ? 'Mudar a largura da coluna' : 'Mudar a altura da linha'} data-alca-tam={col ? 'col' : 'lin'}
        onPointerDown={(ev) => { ev.preventDefault(); ev.stopPropagation(); try { ev.currentTarget.setPointerCapture(ev.pointerId); } catch { /* sem captura */ } const p = ponto(ev); setArrasto(col ? { tipo: 'largura', c: f.c2, x0: p.x, w0: colunas.tam(f.c2) } : { tipo: 'altura', l: f.l2, y0: p.y, h0: linhas.tam(f.l2) }); }}
        onPointerMove={(ev) => { if (arrasto) aoMover(ev); }} onPointerUp={aoSoltar} onPointerCancel={() => setArrasto(null)} />
    );
  };

  const temSelMulti = faixa.l1 !== faixa.l2 || faixa.c1 !== faixa.c2;

  return (
    <div className={'sup sup-planilha pl' + (somenteLeitura ? ' leitura' : '') + (prefs.folhaClara || areaClara() ? ' clara' : '') + (cel ? ' pl-cel' : '') + (painelAtivo ? ' pl-com-painel' : '')} ref={raiz}>
      {/* barra de fórmula */}
      <div className={'pl-fx' + (fxAberta ? ' aberta' : '') + (fxArr != null ? ' arrastando' : '') + (prefs.semFx && !cel ? ' fora' : '')} role="group" aria-label="Barra de fórmula" style={fxAberta ? { height: fxAltura } : undefined} data-fx-alt={fxAltura}>
        <input className="pl-nome" aria-label="Caixa de nome: endereço ou nome (digite para ir até lá ou para dar nome)" spellCheck={false}
          value={caixaTexto != null ? caixaTexto : caixaNome} onFocus={(ev) => { setCaixaTexto(caixaNome); setTimeout(() => { if (document.activeElement === ev.target) ev.target.select(); }, 0); /* v0.6.245: select() atrasado roubava o foco da grade */ }}
          onChange={(ev) => setCaixaTexto(ev.target.value)} onBlur={() => setCaixaTexto(null)}
          onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); irPelaCaixa(ev.currentTarget.value); ev.currentTarget.blur(); } if (ev.key === 'Escape') { setCaixaTexto(null); ev.currentTarget.blur(); } }} />
        {/* v0.6.193 (R51): como no Excel, a setinha da Caixa de Nome (os nomes e as tabelas) e os botões Cancelar, Inserir e fx */}
        {!cel && <button type="button" className="pl-nome-seta" data-nome-lista aria-label="Nomes e tabelas para ir até lá" title="Nomes e tabelas"
          onClick={(ev) => { const r = ev.currentTarget.getBoundingClientRect(); const ts = Object.values(c.tabelas || {}).filter((t) => t && t.nome); setMenu({ x: r.left - 110, y: r.bottom + 2, itens: [
            ...listaNomes.map((n) => ({ nome: n.n, ic: 'renomear', dica: '=' + n.mostra, fazer: () => irPelaCaixa(n.n) })),
            ...ts.map((t) => ({ nome: t.nome, ic: 'tabela', fazer: () => irPelaCaixa(t.nome) })),
            ...(listaNomes.length || ts.length ? ['-'] : [{ nome: 'Nenhum nome nem tabela neste arquivo', ic: 'info', desligado: 'Dê nome a uma faixa em Fórmulas › Definir Nome', fazer: () => {} }]),
            { nome: 'Gerenciador de Nomes…', ic: 'renomear', fazer: () => trata('formula.nomes') },
          ] }); }}><Icone n="chevronBaixo" /></button>}
        {!cel && <span className="pl-fx-sep" aria-hidden="true" />}
        {!cel && <button type="button" className="pl-fx-b pl-fx-ok" data-fx-cancelar aria-label="Cancelar" title="Cancelar (Esc)" disabled={!edit} onMouseDown={(ev) => ev.preventDefault()} onClick={() => { if (editRef.current) { cancelar(); setTimeout(voltarFocoGrade, 0); } }}><Icone n="x" /></button>}
        {!cel && <button type="button" className="pl-fx-b pl-fx-ok" data-fx-confirmar aria-label="Inserir" title="Inserir (Enter)" disabled={!edit} onMouseDown={(ev) => ev.preventDefault()} onClick={() => { if (editRef.current && confirmar(null)) setTimeout(voltarFocoGrade, 0); }}><Icone n="check" /></button>}
        <button type="button" className="pl-fx-b" title="Inserir função" aria-label="Inserir função" data-cmd="formula.inserir" onClick={() => trata('formula.inserir')}><i aria-hidden="true">fx</i></button>
        <div className="pl-fx-campo" onClick={() => { if (!edit && !somenteLeitura) comecarEdicao({ modo: 'editar', onde: cel ? 'banda' : 'barra' }); }}>
          {edit && !cel
            ? <CampoFormula ref={campoBarra} {...campoProps('barra')} classe="barra" rotulo="Conteúdo da célula" focar={edit.onde === 'barra'} />
            : barraLeitura}
        </div>
        {!cel && (
          <button type="button" className="pl-fx-exp" data-fx-exp={fxAberta ? 'recolher' : 'expandir'}
            aria-label={fxAberta ? 'Recolher a barra de fórmula (tamanho mínimo)' : 'Expandir a barra de fórmula'}
            title={fxAberta ? 'Recolher a barra de fórmula (Ctrl+Shift+U)' : 'Expandir a barra de fórmula (Ctrl+Shift+U)'}
            onClick={() => alternarFx()}>
            <Icone n={fxAberta ? 'chevronCima' : 'chevronBaixo'} />
          </button>
        )}
        {!cel && (
          <div className="pl-fx-alca" role="separator" aria-orientation="horizontal" tabIndex={0} data-fx-alca
            aria-label="Altura da barra de fórmula: arraste, ou use as setas para cima e para baixo"
            aria-valuemin={FX_MIN} aria-valuemax={FX_MAX} aria-valuenow={fxAltura}
            title="Arraste para esticar ou encolher a barra de fórmula" {...alcaFx}><i /></div>
        )}
      </div>
      {somenteLeitura && <div className="qd-modo leitura pl-leitura"><Icone n="ver" />{cx.travado && cx.travado.motivo === 'conflito' ? 'Em espera: escolha no aviso do topo o que fazer.' : cx.travado && cx.travado.motivo === 'lancado' ? 'Registro lançado: só para ler' : cx.travado ? 'Só para ver' : 'Só leitura: seu perfil de teste não edita a planilha.'}</div>}

      {dividida && <VistaDividida acoes={acoesDiv} modo={dividida.modo} tam={dividida.tam} principal={tam} junto={rol} c={c} motor={motor} abaId={abaId} linhas={linhas} colunas={colunas} z={z} cong={cong} cores={cores} familia={familia} mesclas={mesc} sel={edit && edit.abaId === abaId && ehFormula ? null : sel} foco={prefs.foco && prefs.foco !== 'nao' ? corDoFoco(prefs.foco) : null} refsFormula={refsDaFormula} extL={extL} extC={extC} rev={motor.rev + ':' + densidade} />}
      <div className="pl-area" style={dividida && dividida.modo === 'lado' ? { marginLeft: dividida.tam + 7 } : undefined}>
        {painelAtivo && (
          <PainelView painel={aba.painel} nome={aba.nome} larg={tam.W} cel={cel} somenteLeitura={somenteLeitura} sel={pecaSel} setSel={setPecaSel} aoColar={() => cx.avisar('Esta aba é um Painel: não dá para colar células aqui. Cole na aba dos dados e ponha uma Tabela no painel.', { ic: 'info' })}
            ler={{ numero: numeroDaPeca, tabela: tabelaDaPeca, grafico: (p, w, h) => svgDaPeca(p, w, h) }}
            aoMudar={(lista, rotulo) => gravarPecas(lista, rotulo)} aoAbrir={abrirPeca} aoAdicionar={adicionarPeca} aoExcluir={excluirPeca}
            aoDesfazer={() => cx.executar('editar.desfazer')} aoRefazer={() => cx.executar('editar.refazer')} />
        )}
        {layoutPg && !painelAtivo && <VistaLayoutPagina paginas={layoutPg.paginas} aviso={layoutPg.aviso} z={z} ativa={sel.ativa} comGrade={!aba.semGrade} aoCelula={(l, col) => { setVista('normal'); selecionar(l, col); setTimeout(() => mostrarCelula(l, col, { centro: true }), 0); }} aoCabecalho={() => trata('impressao.cabecalho')} />} {/* v0.6.200 (R51) */}
        <div className="pl-rol" ref={rolRef} onScroll={aoRolar} onContextMenu={aoMenuContexto}>
          <div className="pl-esp" style={{ width: espW, height: espH }}>
            <canvas ref={cvRef} className="pl-cv" role="grid" aria-label={'Planilha ' + ficha.nome + ', aba ' + aba.nome}
              aria-rowcount={MAX_LIN} aria-colcount={MAX_COL}
              onPointerDown={aoBaixar} onPointerMove={aoMover} onPointerUp={aoSoltar}
              onMouseDown={(ev) => { if (AP.estado()) { ev.preventDefault(); return; } const f = document.activeElement; if (f && (f.classList.contains('pl-cap') || f.classList.contains('ef-campo'))) ev.preventDefault(); else if (f && f.closest && f.closest('.pl-fx') && f.tagName === 'BUTTON') { ev.preventDefault(); if (!editRef.current && capRef.current) capRef.current.focus({ preventScroll: true }); } /* v0.4.7: depois dos botões da barra fx a grade volta a receber o teclado */ }}
              onPointerCancel={() => { if (toque.current) { clearTimeout(toque.current.longo); toque.current = null; } setArrasto(null); }} />
          </div>
        </div>
        {/* v0.6.9: cabeçalhos e painéis congelados por cima, fora do que rola (tela de toque) */}
        <canvas ref={cvCongRef} className="pl-cv-cong" aria-hidden="true" />
        {arrasto && (arrasto.tipo === 'largura' || arrasto.tipo === 'altura') && (
          <div className={'pl-guia ' + (arrasto.tipo === 'largura' ? 'vert' : 'horiz')} data-pl-guia style={arrasto.tipo === 'largura'
            ? { left: Math.round(G.xDe(arrasto.c) + (arrasto.w ?? arrasto.w0) * z), top: G.hh, width: 1, height: Math.max(0, tam.H - G.hh) }
            : { left: G.hw, top: Math.round(G.yDe(arrasto.l) + (arrasto.h ?? arrasto.h0) * z), height: 1, width: Math.max(0, tam.W - G.hw) }} />
        )}
        {/* assinaturas sobre a grade (v0.4.5) */}
        {objs.length > 0 && !painelAtivo && (
          <div className="pl-objs" onContextMenu={aoMenuObjeto} style={{ left: G.hw, top: G.hh, width: Math.max(0, tam.W - G.hw), height: Math.max(0, tam.H - G.hh) }}>
            {OG.visiveis(objs).flatMap((o) => pedacosDoObjeto(o, G, arrObj && (arrObj.id === o.id || (arrObj.moveu && arrObj.modo === 'mover' && escolhidos.has(o.id))))).map((o) => { /* v0.6.46 (D-75): pedaços na parte congelada */
              const base = o._r || retDoObjeto(o, G);
              const r = arrObj && arrObj.id === o.id ? { x: arrObj.x, y: arrObj.y, w: arrObj.w, h: arrObj.h } : arrObj && arrObj.moveu && arrObj.modo === 'mover' && escolhidos.has(o.id) && escolhidos.has(arrObj.id) ? { ...base, x: base.x + arrObj.x - arrObj.r0.x, y: base.y + arrObj.y - arrObj.r0.y } : base;
              const rc = o._rc || recorteDoObjeto(o, r, G);
              if (!rc.visivel) return null;
              const principal = objSel === o.id, escolhida = principal || escolhidos.has(o.id);
              if (o.tipo === 'grafico') {
                const xl = o.g.t === 'excel' || o.g.t === 'cx';
                const ld = xl ? { d: null } : lerDadosGrafico(o.g.dados.fx, !!o.g.porLinhas, o.g.dados.aba && c.abas[o.g.dados.aba] ? o.g.dados.aba : abaId, !!o.g.op.ocultos);
                return (
                  <div key={o.id + "." + (o._p || 0)} className={'pl-obj pl-obj-gr' + (xl ? ' pl-obj-xl' : '') + (escolhida ? ' sel' : '')} data-obj={o.id} data-grafico={o.g.t} role="img" aria-label={'Gráfico' + (o.g.titulo ? ': ' + o.g.titulo : '')}
                    style={{ left: r.x - G.hw, top: r.y - G.hh, width: r.w, height: r.h, zIndex: escolhida && !painelSel ? 3 : 2, clipPath: rc.semCorte ? undefined : `inset(${rc.corte.t}px ${rc.corte.r}px ${rc.corte.b}px ${rc.corte.l}px)` }}
                    onPointerDown={(ev) => aoBaixarObj(ev, o, 'mover')} onPointerMove={aoMoverObj} onPointerUp={aoSoltarObj} onPointerCancel={aoSoltarObj}
                    onDoubleClick={() => abrirObjeto(o)}
                    onWheel={(ev) => { if (rolRef.current) { const d = deltaEmPx(ev, tam.H * 0.85); if (rodaDeMouse(ev)) rolarSuave(rolRef.current, d.dx, d.dy); else rolRef.current.scrollBy({ left: d.dx, top: d.dy }); } }}>
                    <div style={{ width: r.w / z, height: r.h / z, transform: `scale(${z})`, transformOrigin: '0 0' }}>
                      <GraficoView g={o.g} dados={ld.d} w={Math.round(r.w / z)} h={Math.round(r.h / z)} tema={temaGrafico} lerFaixa={xl ? lerFaixaDoLivro(c, motor, abaId, o.g.plano && o.g.plano.soVisiveis === false) : undefined} />
                    </div>
                    {principal && !somenteLeitura && !o._semAlca && <span className="pl-obj-alca" data-alca="obj" aria-label="Mudar o tamanho" onPointerDown={(ev) => aoBaixarObj(ev, o, 'tamanho')} />}
                  </div>
                );
              }
              if (o.tipo === 'forma') {
                const comLink = temLink(o);
                const txt = textoDaForma(o);
                return (
                  <div key={o.id + "." + (o._p || 0)} className={'pl-obj pl-obj-fm' + (comLink ? ' com-link' : '') + (escolhida ? ' sel' : '')} data-obj={o.id} data-obj-tipo="forma" role={comLink ? 'button' : 'img'} aria-label={(comLink ? 'Botão' : 'Forma') + (txt ? ': ' + txt.slice(0, 80) : '')}
                    style={{ left: r.x - G.hw, top: r.y - G.hh, width: Math.max(1, r.w), height: Math.max(1, r.h), zIndex: escolhida && !painelSel ? 3 : 2, clipPath: rc.semCorte ? undefined : `inset(${rc.corte.t}px ${rc.corte.r}px ${rc.corte.b}px ${rc.corte.l}px)` }}
                    onPointerDown={(ev) => aoBaixarObj(ev, o, 'mover')} onPointerMove={aoMoverObj} onPointerUp={aoSoltarObj} onPointerCancel={aoSoltarObj}
                    onWheel={(ev) => { if (rolRef.current) { const d = deltaEmPx(ev, tam.H * 0.85); if (rodaDeMouse(ev)) rolarSuave(rolRef.current, d.dx, d.dy); else rolRef.current.scrollBy({ left: d.dx, top: d.dy }); } }}>
                    <div style={{ width: Math.max(1, o.w), height: Math.max(1, o.h), transform: `scale(${z})`, transformOrigin: '0 0' }}>
                      <FormaView o={o} w={Math.max(1, o.w)} h={Math.max(1, o.h)} lerLigado={lerLigado} valores={valoresLigados(o, lerLigado)} />
                    </div>
                    {principal && !somenteLeitura && !o._semAlca && <span className="pl-obj-alca" data-alca="obj" aria-label="Mudar o tamanho" onPointerDown={(ev) => aoBaixarObj(ev, o, 'tamanho')} />}
                  </div>
                );
              }
              if (o.tipo === 'imagem' || o.tipo === 'botao') {
                const ehImg = o.tipo === 'imagem';
                return (
                  <div key={o.id + "." + (o._p || 0)} className={'pl-obj ' + (ehImg ? 'pl-obj-img' + (o.rot ? ' pl-obj-girado' : '') : 'pl-obj-btn') + (escolhida ? ' sel' : '')} data-obj={o.id} data-obj-tipo={o.tipo}
                    role={ehImg ? 'img' : 'button'} aria-label={ehImg ? (o.nome || 'Imagem') : `${o.nome || 'Botão'}: leva para a aba ${c.abas[o.alvo] ? c.abas[o.alvo].nome : '(apagada)'}`}
                    style={{ left: r.x - G.hw, top: r.y - G.hh, width: r.w, height: r.h, zIndex: escolhida && !painelSel ? 3 : 2, clipPath: rc.semCorte ? undefined : `inset(${rc.corte.t}px ${rc.corte.r}px ${rc.corte.b}px ${rc.corte.l}px)`, ...(ehImg ? {} : { background: o.cor || '#1f6f8b', fontSize: Math.max(10, Math.min(16, r.h * 0.4)) }) }}
                    onPointerDown={(ev) => aoBaixarObj(ev, o, 'mover')} onPointerMove={aoMoverObj} onPointerUp={aoSoltarObj} onPointerCancel={aoSoltarObj}
                    onDoubleClick={() => { if (ehImg) abrirObjeto(o); }}
                    onWheel={(ev) => { if (rolRef.current) { const d = deltaEmPx(ev, tam.H * 0.85); if (rodaDeMouse(ev)) rolarSuave(rolRef.current, d.dx, d.dy); else rolRef.current.scrollBy({ left: d.dx, top: d.dy }); } }}>
                    {ehImg ? <ImagemNaGrade o={o} w={r.w} h={r.h} z={z} /> : <span className="pl-btn-t"><Icone n="seta" />{o.nome || 'Botão'}</span>}
                    <span className={ehImg && o.rot ? 'pl-obj-giro' : 'pl-obj-reto'} style={ehImg && o.rot ? { transform: `rotate(${o.rot}deg)` } : undefined}>{/* v0.6.246: na imagem girada, o contorno e a alça giram junto (como no Excel) */}
                      {principal && !somenteLeitura && !o._semAlca && <span className="pl-obj-alca" data-alca="obj" aria-label="Mudar o tamanho" onPointerDown={(ev) => aoBaixarObj(ev, o, 'tamanho')} />}
                    </span>
                  </div>
                );
              }
              return (
                <div key={o.id + "." + (o._p || 0)} className={'pl-obj' + (escolhida ? ' sel' : '')} data-obj={o.id} role="img" aria-label={'Assinatura de ' + o.nome}
                  style={{ left: r.x - G.hw, top: r.y - G.hh, width: r.w, height: r.h, zIndex: escolhida && !painelSel ? 3 : 2, clipPath: rc.semCorte ? undefined : `inset(${rc.corte.t}px ${rc.corte.r}px ${rc.corte.b}px ${rc.corte.l}px)` }}
                  onPointerDown={(ev) => aoBaixarObj(ev, o, 'mover')} onPointerMove={aoMoverObj} onPointerUp={aoSoltarObj} onPointerCancel={aoSoltarObj}
                  onDoubleClick={() => abrirAssinatura(o)}
                  onWheel={(ev) => { if (rolRef.current) { const d = deltaEmPx(ev, tam.H * 0.85); if (rodaDeMouse(ev)) rolarSuave(rolRef.current, d.dx, d.dy); else rolRef.current.scrollBy({ left: d.dx, top: d.dy }); } }}>
                  <div style={{ width: r.w / z, height: r.h / z, transform: `scale(${z})`, transformOrigin: '0 0' }}>
                    <AssinaturaView nome={o.nome} rub={o.rub} w={Math.round(r.w / z)} h={Math.round(r.h / z)} />
                  </div>
                  {principal && !somenteLeitura && !o._semAlca && <span className="pl-obj-alca" data-alca="obj" aria-label="Mudar o tamanho" onPointerDown={(ev) => aoBaixarObj(ev, o, 'tamanho')} />}
                </div>
              );
            })}
          </div>
        )}
        {(() => {
          const o = objSel && objs.find((x) => x.id === objSel);
          if (!o || (arrObj && arrObj.moveu)) return null;
          const r = retDoObjeto(o, G);
          const topo = r.y - 40 >= G.hh ? r.y - 40 : r.y + r.h + 8;
          if (o.tipo === 'imagem' || o.tipo === 'botao') {
            const rot = o.tipo === 'imagem' ? 'Imagem' : 'Botão';
            return (
              <div className="pl-obj-barra" style={{ left: Math.max(4, Math.min(tam.W - 120, r.x)), top: topo }} role="toolbar" aria-label={rot}>
                <button type="button" className="iconbtn" data-obj-ed="1" aria-label={o.tipo === 'imagem' ? 'Tamanho e texto' : 'Mudar o botão'} title={(o.tipo === 'imagem' ? 'Tamanho e texto' : 'Mudar o botão') + ' (Enter)'} onClick={() => abrirObjeto(o)}><Icone n={o.tipo === 'imagem' ? 'imagem' : 'botao'} /></button>
                {o.tipo === 'botao' && <button type="button" className="iconbtn" data-obj-ir="1" aria-label="Ir para a aba" title="Ir para a aba" onClick={() => irAoBotao(o)}><Icone n="seta" /></button>}
                {!somenteLeitura && objs.length > 1 && <button type="button" className="iconbtn" data-obj-org="1" aria-label="Organizar" title="Organizar: frente, trás, alinhar, agrupar" onClick={() => setPainelSel(true)}><Icone n="n:painelSelecao" /></button>}
                {!somenteLeitura && <button type="button" className="iconbtn" data-obj-ex="1" aria-label={'Excluir ' + rot.toLowerCase()} title="Excluir (Delete)" onClick={() => excluirObjeto(o)}><Icone n="lixeira" /></button>}
              </div>
            );
          }
          if (o.tipo === 'forma') {
            const lk = (o.partes.find((p) => p.link) || {}).link;
            return (
              <div className="pl-obj-barra" style={{ left: Math.max(4, Math.min(tam.W - 120, r.x)), top: topo }} role="toolbar" aria-label="Forma">
                <button type="button" className="iconbtn" data-obj-ed="1" aria-label="Mudar a forma" title="Mudar a forma (Enter)" onClick={() => abrirObjeto(o)}><Icone n="forma" /></button>
                {lk && <button type="button" className="iconbtn" data-obj-ir="1" aria-label="Seguir o link" title="Seguir o link" onClick={() => irAoLink(lk)}><Icone n="seta" /></button>}
                {!somenteLeitura && objs.length > 1 && <button type="button" className="iconbtn" data-obj-org="1" aria-label="Organizar" title="Organizar: frente, trás, alinhar, agrupar" onClick={() => setPainelSel(true)}><Icone n="n:painelSelecao" /></button>}
                {!somenteLeitura && <button type="button" className="iconbtn" data-obj-ex="1" aria-label="Excluir forma" title="Excluir (Delete)" onClick={() => excluirObjeto(o)}><Icone n="lixeira" /></button>}
              </div>
            );
          }
          if (o.tipo === 'grafico') return <BarraGrafico aoOrganizar={objs.length > 1 ? () => setPainelSel(true) : null} x={Math.max(4, Math.min(tam.W - 80, r.x))} y={topo} somenteLeitura={somenteLeitura} aoEditar={() => abrirGrafico(o)} aoExcluir={() => excluirObjeto(o)} />;
          return (
            <div className="pl-obj-barra" style={{ left: Math.max(4, Math.min(tam.W - 80, r.x)), top: topo }} role="toolbar" aria-label="Assinatura">
              <button type="button" className="iconbtn" data-obj-ed="1" aria-label="Nome e rubrica" title="Nome e rubrica (Enter)" onClick={() => abrirAssinatura(o)}><Icone n="assinatura" /></button>
              {!somenteLeitura && objs.length > 1 && <button type="button" className="iconbtn" data-obj-org="1" aria-label="Organizar" title="Organizar: frente, trás, alinhar, agrupar" onClick={() => setPainelSel(true)}><Icone n="n:painelSelecao" /></button>}
                {!somenteLeitura && <button type="button" className="iconbtn" data-obj-ex="1" aria-label="Excluir assinatura" title="Excluir (Delete)" onClick={() => excluirObjeto(o)}><Icone n="lixeira" /></button>}
            </div>
          );
        })()}
        <input ref={campoImagem} type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="pl-arq-img" data-arq-imagem tabIndex={-1} aria-hidden="true" onChange={receberImagem} />
        {/* campo escondido que recebe o teclado da grade (e o colar do celular) */}
        <textarea ref={capRef} className="pl-cap" aria-label={`Célula ${chave(sel.ativa.l, sel.ativa.c)}: ${formatar(valorAtivo, estiloAtivo.nf).t || 'vazia'}`}
          style={{ left: Math.max(0, Math.min(tam.W - 2, G.xDe(sel.ativa.c))), top: Math.max(0, Math.min(tam.H - 2, G.yDe(sel.ativa.l))) }}
          autoCapitalize="off" autoComplete="off" spellCheck={false} inputMode={cel ? 'none' : undefined}
          onKeyDown={teclaGrade}
          onFocus={() => { if (!editRef.current) return; setTimeout(() => { const e = editRef.current, r = e && document.activeElement === capRef.current && (e.onde === 'barra' ? campoBarra : campoCel).current; if (r) r.focar(); }, 0); }} /* v0.6.327 (D-303): com a célula sendo escrita, fechar uma janela devolvia o foco para a grade: nem o Esc nem as letras chegavam ao texto */
          onInput={(ev) => {
            const t = ev.target.value; ev.target.value = '';
            if (!t || /^[\r\n\t]+$/.test(t) || editRef.current) return;
            if (somenteLeitura) { avisarLeitura(); return; }
            /* troca o foco na mesma hora, para não perder as letras seguintes de quem digita rápido */
            flushSync(() => comecarEdicao({ texto: t, modo: 'entrar' }));
            const r = campoCel.current;
            if (r) { r.focar(); const el = r.el(); if (el) { const n = el.value.length; el.setSelectionRange(n, n); } }
          }}
          onCopy={(ev) => aoCopiar(ev, false)} onCut={(ev) => { if (somenteLeitura) return; aoCopiar(ev, true); }} onPaste={aoColar} />
        {/* edição dentro da célula (computador) */}
        {editandoAqui && !cel && posEditor && (
          <div className="pl-edcel" style={{ left: posEditor.x, top: posEditor.y, minWidth: posEditor.w, width: largEditor, minHeight: posEditor.h, font: fonteCanvas(estEdit, z, familia), background: estEdit.fundo || undefined, color: estEdit.cor ? corLegivel(estEdit.cor, estEdit.fundo || cores.fundoHex, estEdit.fundo ? null : cores.texto) : undefined }}>
            {edit.rt && !ehFormula ? <CampoRico ref={campoCel} {...campoProps('celula')} rt={rtDepois(edit.rt, edit.texto) || [{ t: edit.texto }]} est={estEdit} z={z} familia={familia} corDe={(h) => corLegivel(h, estEdit.fundo || cores.fundoHex, estEdit.fundo ? null : cores.texto)} rotulo={'Editando ' + chave(edit.l, edit.c)} focar={edit.onde === 'celula'} />
              : <CampoFormula ref={campoCel} {...campoProps('celula')} classe="celula" rotulo={'Editando ' + chave(edit.l, edit.c)} focar={edit.onde === 'celula'} />}
          </div>
        )}
        {/* v0.5.1: seta da lista suspensa, balão do aviso e balão de comentário */}
        {(() => {
          if (edit) return null;
          const { l: al, c: ac } = sel.ativa;
          const mA = mesclaEm(mesc, al, ac);
          const x0 = G.xDe(mA ? mA.c1 : ac), x1 = (mA ? G.xFim(mA.c2) : G.xFim(ac)), y0 = G.yDe(mA ? mA.l1 : al), y1 = (mA ? G.yFim(mA.l2) : G.yFim(al));
          /* D-59 (v0.6.16): célula fora do congelado que rolou para baixo dele não mostra seta, balão nem link por cima do painel congelado */
          const topoLivre = (mA ? mA.l1 : al) >= G.cl ? G.hh + G.fy : G.hh, ladoLivre = (mA ? mA.c2 : ac) >= G.cc ? G.hw + G.fx : G.hw;
          const visivel = x1 > ladoLivre + 24 && x0 < tam.W && y1 > topoLivre + 10 && y0 < tam.H;
          const reg = visivel ? validacaoEm(aba, al, ac) : null;
          const temSeta = visivel && !somenteLeitura && listaDaCelula(aba, al, ac);
          const maxX = tam.W - 8;
          const pos = (xb, yb, larg) => ({ x: Math.max(G.hw, Math.min(xb, maxX - larg)), y: Math.max(G.hh, Math.min(yb, tam.H - 90)) });
          let aviso = null;
          if (reg && reg.mi && (reg.mit || reg.mim) && !lista) { const q = pos(x0, y1 + 3, 250); aviso = <Balao x={q.x} y={q.y} tipo="aviso" titulo={reg.mit} texto={reg.mim} />; }
          let cb = null;
          const alvoBalao = balao || (cel && aba.com && aba.com[chave(al, ac)] ? { l: al, c: ac } : null);
          const cm = alvoBalao && comentarioEm(aba, alvoBalao.l, alvoBalao.c);
          if (cm && !janela) {
            const mB = mesclaEm(mesc, alvoBalao.l, alvoBalao.c);
            const q = pos((mB ? G.xFim(mB.c2) : G.xFim(alvoBalao.c)) + 6, G.yDe(alvoBalao.l), 270);
            cb = <Balao x={q.x} y={q.y} tipo="com" titulo={cm.a} texto={cm.t} respostas={cm.r} maxW={270} />;
          }
          const largLista = Math.max(120, x1 - x0);
          const abaixo = y1 + Math.min(220, ((lista && lista.itens.length) || 1) * 26 + 8) <= tam.H;
          return (
            <>
              {temSeta && (
                <button type="button" className="pl-seta-lista" data-lista-seta aria-label="Abrir a lista da célula" title="Abrir a lista (Alt+↓)" tabIndex={-1}
                  style={{ left: Math.min(x1, tam.W) - 19, top: Math.max(y0, topoLivre) + 1, height: Math.max(10, y1 - Math.max(y0, topoLivre) - 2) }}
                  onPointerDown={(ev) => { ev.preventDefault(); ev.stopPropagation(); if (lista) setLista(null); else abrirLista(); }}><span className="tri" aria-hidden="true" /></button>
              )}
              {(() => {
                const lk = visivel && !lista ? I.linkDaCelula(aba, al, ac) : null;
                if (!lk) return null;
                const q = pos(x0, y1 + 3, 220);
                return (
                  <button type="button" className="pl-link-pill" data-link-pill style={{ left: q.x, top: q.y }} aria-label={'Abrir o link: ' + I.descreverLink(lk, c)} title={I.descreverLink(lk, c)} onPointerDown={(ev) => { ev.preventDefault(); ev.stopPropagation(); abrirLink(lk); }}>
                    <Icone n="link" /><span>{I.descreverLink(lk, c)}</span><b>Abrir</b>
                  </button>
                );
              })()}
              {aviso}
              {cb}
              {lista && lista.l === al && lista.c === ac && (
                <ListaSuspensa x={Math.max(G.hw, x0)} y={abaixo ? y1 : Math.max(G.hh, y0 - Math.min(220, lista.itens.length * 26 + 8))} w={largLista} itens={lista.itens} aviso={lista.aviso}
                  atual={textoCelula(motor, c, abaId, al, ac).t}
                  aoEscolher={escolherDaLista} aoFechar={() => { setLista(null); setTimeout(voltarFocoGrade, 0); }} />
              )}
            </>
          );
        })()}
        {/* v0.6.3: setas do filtro e menu de valores; v0.6.40 (T2): o da aba e o de cada tabela (filtrosUi.jsx) */}
        {!painelAtivo && <Segmentacoes c={c} abaId={abaId} G={G} tam={tam} motor={motor} mudar={mudar} avisar={cx.avisar} perguntar={cx.perguntar} somenteLeitura={somenteLeitura} rolarPor={(dx, dy) => rolRef.current && rolRef.current.scrollBy({ left: dx / fatorX, top: dy / fatorY })} />}{!painelAtivo && (aba.din || aba.dins) && <VistaDinamica c={c} abaId={abaId} ativa={sel.ativa} selecionar={selecionar} G={G} tam={tam} motor={motor} mudar={mudar} cx={cx} somenteLeitura={somenteLeitura} cel={cel} trocarAba={trocarAba} voltarFoco={voltarFocoGrade} editando={!!edit} detalhe={detalheDin} novoGrafico={(ref) => novoGraficoJanela('', ref)} />}{!edit && <SetasDeFiltro c={c} abaId={abaId} G={G} tam={tam} motor={motor} menuFiltro={menuFiltro} setMenuFiltro={setMenuFiltro} textoDe={textoDeDados} valorDe={valorDeDados} xDados={xDados} gravar={gravarFiltro} mexerEmMuitas={mexerEmMuitas} avisar={cx.avisar} voltarFoco={voltarFocoGrade} />}
        {!cel && ajuda && <div className="pl-ajuda-ancora">{ajuda}</div>}
        {(cel || dedo) && !edit && !somenteLeitura && !painelAtivo && (<>{alcaCel('a')}{alcaCel('b')}{alcaTam()}</>)}
        {!painelAtivo && tv.alca({ G, tam, ponto, rolarNaBorda, faixa, toque: cel || dedo, editando: !!edit })}
        {!cel || !edit ? <PainelProblemas alvo={cel ? null : cx.alvoRodape} lista={listaProb} aberto={probAberto} aoAlternar={() => { if (probAberto) setTimeout(voltarFocoGrade, 0); setProbAberto(!probAberto); }} somenteLeitura={somenteLeitura}
          aoIr={(p) => { if (cel) setProbAberto(false); /* no celular a lista cobre a grade */ irPara({ abaId: p.abaId, l: p.l, c: p.c }); }} aoAcao={fazerAcao} /> : null}
        {compAberta && <CompararPlanilhas c={c} ficha={ficha} cx={cx} irPara={(a) => { irPara(a); setTimeout(() => maos.current.mostrar(a.l, a.c), 60); }} aoFechar={() => { setCompAberta(false); setTimeout(() => { if (capRef.current && document.activeElement === document.body) capRef.current.focus({ preventScroll: true }); }, 0); }} />}
        {painelL === 'nav' && (!cel || !edit) && <PainelNavegacao c={c} abaId={abaId} aoFechar={() => { setPainelL(''); setTimeout(voltarFocoGrade, 0); }} aoAba={(a) => { if (a.oculta) { cx.avisar(`A aba "${a.nome}" está oculta. Para mostrar: botão direito nas abas, Reexibir.`, { ic: 'info' }); return; } if (a.id !== abaId) trocarAba(a.id); }} aoIr={(a, i) => { if (a.oculta) { cx.avisar(`A aba "${a.nome}" está oculta.`, { ic: 'info' }); return; } irPara({ abaId: a.id, l: i.l, c: i.c }); setTimeout(() => { if (i.obj) maos.current.objeto(i.obj); else if (i.l2 != null) setSel({ ativa: { l: i.l, c: i.c }, faixas: [{ l1: i.l, c1: i.c, l2: i.l2, c2: i.c2 }] }); }, 80); }} />}
        {painelL === 'ac' && (!cel || !edit) && <PainelAcessibilidade c={c} somenteLeitura={somenteLeitura} mudar={mudar} aoFechar={() => { setPainelL(''); setTimeout(voltarFocoGrade, 0); }} aoIr={(q) => { irPara({ abaId: q.abaId, l: q.l || 0, c: q.c || 0 }); if (q.obj) setTimeout(() => maos.current.objeto(q.obj), 80); }} />}
        {painelSel && !painelAtivo && (!cel || !edit) && <PainelSelecao objs={objs} escolhidos={[...escolhidos]} somenteLeitura={somenteLeitura} aoEscolher={(ids) => { escolherObjs(ids); const o = ids.length === 1 && objs.find((q) => q.id === ids[0]); if (o && !o.oc) { const r = retDoObjeto(o, G); if (r.x > tam.W - 20 || r.y > tam.H - 20 || r.x + r.w < G.hw + 20 || r.y + r.h < G.hh + 20) mostrarCelula(o.l, o.c); } }} aoMudar={(l, rot) => { if (l !== objs) gravarObjs(l, rot); }} trata={trata} aoFechar={() => { setPainelSel(false); setTimeout(voltarFocoGrade, 0); }} />}
        {inspAberta && !painelAtivo && (!cel || !edit) && <PainelInspecao c={c} abaId={abaId} motor={motor} faixas={sel.faixas} mudar={mudar} somenteLeitura={somenteLeitura} irPara={irPara} aoFechar={() => { setInspAberta(false); setTimeout(voltarFocoGrade, 0); }} />}
        {pincel && <div className="qd-modo pl-modo"><Icone n="pincel" />{pincel.fixo ? 'Pincel ligado: toque em quantas quiser.' : 'Toque onde vai o formato.'}<button type="button" className="btn sm" onClick={() => setPincel(null)}>Cancelar</button></div>}
        {pegaCor && <div className="qd-modo pl-modo pl-modo-cor" data-pega-cor><Icone n="contagotas" />Toque na célula de onde vem a cor.<button type="button" className="btn sm" onClick={cancelarPegaCor}>Cancelar</button></div>}
      </div>

      {/* faixa de edição do celular (PL19): grande, embaixo, com os símbolos que faltam no teclado */}
      {cel && edit && (
        <div className="pl-banda" role="group" aria-label={'Editando ' + chave(edit.l, edit.c)}>
          {ajuda}
          {(ehFormula || edit.texto === '') && <BarraSimbolos aoInserir={inserirNoCursor} funcoes={FUNCOES_CEL} />}
          <div className="pl-banda-l">
            <span className="pl-banda-cel">{chave(edit.l, edit.c)}</span>
            {edit.rt && !ehFormula ? <CampoRico ref={campoCel} {...campoProps('banda')} classe="banda" rt={rtDepois(edit.rt, edit.texto) || [{ t: edit.texto }]} est={{ ...estEdit, tam: undefined }} z={1.21} familia={familia} corDe={(h) => corLegivel(h, cores.fundoHex, cores.texto)} rotulo={'Conteúdo de ' + chave(edit.l, edit.c)} focar />
              : <CampoFormula ref={campoCel} {...campoProps('banda')} classe="banda" rotulo={'Conteúdo de ' + chave(edit.l, edit.c)} focar
                modoTeclado={!ehFormula && tipoColuna === 'numero' ? 'decimal' : undefined} />}
            {tipoColuna === 'data' && !ehFormula && (
              <label className="iconbtn pl-cal" title="Escolher a data no calendário" aria-label="Calendário">
                <Icone n="data" />
                <input type="date" onChange={(ev) => { const [a, m, d] = ev.target.value.split('-'); if (a) setEdit({ ...editRef.current, texto: `${d}/${m}/${a}`, cursor: 10 }); }} />
              </label>
            )}
          </div>
          <div className="pl-banda-b">
            <button type="button" className="btn sm" onClick={cancelar}><Icone n="x" />Cancelar</button>
            <button type="button" className="btn sm" onClick={proximaVazia} title="Grava e vai para a próxima célula vazia da coluna"><Icone n="setaBaixo" />Próxima vazia</button>
            <button type="button" className="btn sm primary" onClick={() => confirmar([1, 0])}><Icone n="check" />OK</button>
          </div>
        </div>
      )}

      <BarraApontar />
      <div className="pl-rodape" onMouseDownCapture={(ev) => { if (AP.estado()) ev.preventDefault(); }}>
        <AbasPlanilha c={c} abaId={abaId} juntas={edit && ehFormula && edit.ateAba ? abasEntre(c.ordem, abaId, edit.ateAba) : null} aoTrocar={(id, ev) => { if (AP.estado()) { trocarAbaAp(id); return; } if (edit && ehFormula) { if (ev && ev.shiftKey && id !== abaId) { juntarAbas(id); return; } setEdit({ ...edit, onde: 'barra', ateAba: null }); trocarAba(id, true); } else trocarAba(id); }} aoNova={novaAbaFn} aoMenu={menuAba} somenteLeitura={somenteLeitura} />
        {/* v0.6.193 (R51): o zoom foi para a barra de status, com os modos de exibição (como no Excel) */}
      </div>

      {menu && <MenuFlutuante x={menu.x} y={menu.y} itens={menu.itens} aoFechar={() => setMenu(null)} topo={menu.topo === 'mini' ? <MiniBarra trata={trata} estilo={estiloAtivo} fechar={() => setMenu(null)} /> : null} />}
      <PortalPainel alvo={cx.alvoPainel}>{secaoPainel}</PortalPainel>

      {asn && <JanelaAssinatura inicial={asn.inicial} titulo={asn.id ? 'Editar assinatura' : 'Nova assinatura'} confirmar={asn.id ? 'Salvar' : 'Inserir'} aoConfirmar={confirmarAssinatura} aoFechar={() => { setAsn(null); setTimeout(voltarFocoGrade, 0); }} />}
      {janela && janela.tipo === 'corFonte' && <JanelaCor titulo="Cor da fonte" icone="corfonte" semCor="Automática" valor={((estilosTrecho() || [])[0] || estiloAtivo).cor} cores={coresDaPlanilha(c)} aoPegar={() => pegarCor('cor')} leitura={{ fundo: estiloAtivo.fundo }}
        trocar={{ de: estiloAtivo.cor, rotulo: estiloAtivo.cor ? 'com esta cor de letra' : 'com letra automática' }} aoTrocar={(hex) => { const r = trocarCorNaAba(O, c, abaId, 'cor', estiloAtivo.cor, hex); aplicarLote(r.lote, `Trocar a cor da letra em ${r.n} células`); }}
        aoEscolher={(hex) => formatarSel((e) => ({ ...e, cor: hex || undefined }), 'Cor da fonte')} aoFechar={() => setJanela(null)} />}
      {janela && janela.tipo === 'fundo' && <JanelaCor titulo="Cor de preenchimento" icone="balde" semCor="Sem preenchimento" valor={estiloAtivo.fundo} cores={coresDaPlanilha(c)} aoPegar={() => pegarCor('fundo')} leitura={{ letra: estiloAtivo.cor }}
        trocar={{ de: estiloAtivo.fundo, rotulo: estiloAtivo.fundo ? 'com este preenchimento' : 'sem preenchimento' }} aoTrocar={(hex) => { const r = trocarCorNaAba(O, c, abaId, 'fundo', estiloAtivo.fundo, hex); aplicarLote(r.lote, `Trocar o preenchimento em ${r.n} células`); }}
        aoEscolher={(hex) => formatarSel((e) => ({ ...e, fundo: hex || undefined }), 'Cor de preenchimento')} aoFechar={() => setJanela(null)} />}
      {janela && janela.tipo === 'corAba' && <JanelaCor titulo="Cor da aba" icone="cor" semCor="Sem cor" valor={c.abas[janela.id] && c.abas[janela.id].cor} cores={coresDaPlanilha(c)} aoEscolher={(hex) => mudar({ [`conteudo.abas.${janela.id}.cor`]: hex || undefined }, 'Cor da aba')} aoFechar={() => setJanela(null)} />}
      {janela && janela.tipo === 'formato' && <JanelaFormato estilo={estiloAtivo} abaInicial={janela.aba || 'numero'} aoEstilo={(x) => formatarSel((e) => ({ ...e, ...x }), 'Formatar células')} atual={estiloAtivo.nf} exemplo={typeof valorAtivo === 'number' ? valorAtivo : undefined} aoAplicar={(cod) => formatarSel((e) => ({ ...e, nf: /^general$/i.test(cod) ? undefined : cod }), 'Formato de número')} aoFechar={() => setJanela(null)} />}
      {janela && janela.tipo === 'fonte' && <JanelaFonte trecho={!!estilosTrecho()} estilo={(estilosTrecho() || [])[0] || estiloAtivo} aoAplicar={(x) => formatarSel((e) => ({ ...e, ...x }), 'Fonte')} aoFechar={() => setJanela(null)} />}
      {janela && janela.tipo === 'congelar' && <JanelaCongelar ativa={sel.ativa} cong={cong} aoEscolher={(v) => mudar({ [`conteudo.abas.${abaId}.cong`]: v && (v.l || v.c) ? v : undefined }, v ? 'Congelar painéis' : 'Descongelar painéis')} aoFechar={() => setJanela(null)} />}
      {janela && janela.tipo === 'funcoes' && <JanelaFuncoes catInicial={janela.cat} aoEscolher={usarFuncao} aoFechar={() => setJanela(null)} />}
      {janela && janela.tipo === 'numdata' && <JanelaNumeroData valor={janela.valor} mostra={janela.mostra} aoEscolher={janela.aoEscolher} aoFechar={janela.aoFechar} />}
      {janela && janela.tipo === 'tabela' && (
        <JanelaTabela c={c} subtitulo={`Vale em ${textoFaixa(janela.f)}`} nomeInicial={janela.nome} cabecalho0={janela.cab} aoAplicar={(op) => aplicarTabela(janela.f, op)} aoFechar={() => { setJanela(null); setTimeout(voltarFocoGrade, 0); }} />
      )}
      {tv.janela}
      {janela && janela.tipo === 'status' && (
        <JanelaStatus subtitulo={`Coluna ${letraCol(janela.col)}`} fx0={janela.fx} aoAplicar={aplicarStatus} aoFechar={() => { setJanela(null); setTimeout(voltarFocoGrade, 0); }} />
      )}
      {janela && janela.tipo === 'link' && (
        <JanelaLink c={c} celula={chave(janela.l, janela.c)} atual={I.linkDaCelula(aba, janela.l, janela.c)} texto0={(() => { const x = aba.cel[chave(janela.l, janela.c)]; return x && x.f == null && x.v != null ? String(x.v) : ''; })()} abaAtualId={abaId}
          aoSalvar={(v) => salvarLink(janela.l, janela.c, v)} aoRemover={() => removerLink(janela.l, janela.c)} aoFechar={() => { setJanela(null); setTimeout(voltarFocoGrade, 0); }} />
      )}
      {janela && janela.tipo === 'botao' && (
        <JanelaBotao c={c} atual={janela.id ? objs.find((o) => o.id === janela.id) : null} abaAtualId={abaId} aoSalvar={(v) => salvarBotao(janela.id, v)}
          aoExcluir={() => { const o = objs.find((x) => x.id === janela.id); setJanela(null); if (o) excluirObjeto(o); }} aoFechar={() => { setJanela(null); setTimeout(voltarFocoGrade, 0); }} />
      )}
      {janela && janela.tipo === 'forma' && (janela.id === null || objs.find((o) => o.id === janela.id)) && (
        <JanelaForma cel={cel} c={c} atual={janela.id ? objs.find((o) => o.id === janela.id) : null} ancora={janela.ancora} desenho={janela.desenho} abaAtualId={abaId} novoId={() => idObjeto()} lerLigado={lerLigado} cores={coresDaPlanilha(c)}
          aoSalvar={(v) => {
            if (janela.id) gravarObjs(objs.map((x) => (x.id === janela.id ? v : x)), 'Mudar a forma');
            else {
              if (objs.length >= MAX_OBJETOS) return `No máximo ${MAX_OBJETOS} objetos por aba.`;
              if (gravarObjs([...objs, v], 'Inserir forma') !== false) { setObjSel(v.id); cx.avisar('Forma inserida. ' + COMO_MOVER() + '; dois cliques para mudar.', { ic: 'forma' }); }
            }
            setJanela(null); setTimeout(voltarFocoGrade, 0);
            return '';
          }}
          aoExcluir={() => { const o = objs.find((x) => x.id === janela.id); setJanela(null); if (o) excluirObjeto(o); }} aoFechar={() => { setJanela(null); setTimeout(voltarFocoGrade, 0); }} />
      )}
      {janela && janela.tipo === 'imagem' && objs.find((o) => o.id === janela.id) && (
        <JanelaImagem atual={objs.find((o) => o.id === janela.id)}
          aoSalvar={(v) => { gravarObjs(comObjeto(objs, janela.id, v), 'Imagem'); setJanela(null); setTimeout(voltarFocoGrade, 0); }}
          aoTrocar={() => pedirImagem(janela.id)} aoExcluir={() => { const o = objs.find((x) => x.id === janela.id); setJanela(null); if (o) excluirObjeto(o); }} aoFechar={() => { setJanela(null); setTimeout(voltarFocoGrade, 0); }} />
      )}
      {janela && janela.tipo === 'classificar' && (
        <JanelaClassificar faixa={janela.f} subtitulo={`Vale em ${textoFaixa(janela.f)}`} cabecalho0={janela.cab} colInicial={janela.col} titulos={(cc) => textoDeDados(janela.f.l1, cc)}
          aoAplicar={(x) => aplicarClassificar(janela.f, x)} aoFechar={() => setJanela(null)} />
      )}
      {janela && janela.tipo === 'expandirOrdem' && <JanelaExpandirOrdem coluna={textoFaixa(janela.f)} area={textoFaixa(janela.rg)} aoFechar={() => setJanela(null)}
        aoEscolher={(exp) => { const a = exp ? janela.rg : janela.f; setJanela(null); const e = aplicarClassificar(a, { niveis: [{ col: janela.col, desc: janela.desc }], cabecalho: temCabecalho(a) }); if (e) cx.avisar(e, { ic: 'aviso' }); }} />}
      {janela && janela.tipo === 'duplicados' && (
        <JanelaDuplicados faixa={janela.f} subtitulo={`Procura em ${textoFaixa(janela.f)}`} cabecalho0={janela.cab} titulos={(cc) => textoDeDados(janela.f.l1, cc)}
          contar={(cols, cab) => D.passosAcharDuplicados(janela.f, cols, { cabecalho: cab, valorDe: valorDeDados })}
          aoAplicar={(x) => aplicarDuplicados(janela.f, x)} aoFechar={() => setJanela(null)} />
      )}
      {janela && janela.tipo === 'estatistica' && <JanelaEstatistica faixa={janela.f} subtitulo={`Resumo de ${textoFaixa(janela.f)}`} cabecalho0={janela.cab} titulos={(cc) => textoDeDados(janela.f.l1, cc)} numeros={(cc, cab) => AN.numerosDaColuna(janela.f, cc, cab, valorDeDados)} aoFechar={() => setJanela(null)} aoAplicar={(x) => { const r = AN.montarEstatistica(c, abaId, janela.f, { ...x, titulos: (cc) => textoDeDados(janela.f.l1, cc) }); if (r.erro) return r.erro; setJanela(null); if (mudar(r.mud, 'Estatística descritiva')) { setTimeout(() => trocarAba(r.id), 0); cx.avisar(`Resumo na aba "${r.nome}", com fórmulas ligadas aos dados. Dá para desfazer.`, { ic: 'grafico' }); } return null; }} />}
      {janela && janela.tipo === 'amostra' && <JanelaAmostra subtitulo={`Sorteio em ${textoFaixa(janela.f)}`} cabecalho0={janela.cab} total={(cab) => { let n = 0; for (let l = janela.f.l1 + (cab ? 1 : 0); l <= janela.f.l2; l++) if (!(aba.ocL && aba.ocL[l])) n++; return n; }} aoFechar={() => setJanela(null)} aoAplicar={(x) => { const r = AN.montarAmostra(c, abaId, janela.f, { ...x, escondida: (l) => !!(aba.ocL && aba.ocL[l]), valorDe: valorDeDados }); if (r.erro) return r.erro; setJanela(null); if (mudar(r.mud, 'Amostragem')) { setTimeout(() => trocarAba(r.id), 0); cx.avisar(`${r.sorteadas} de ${r.total} linhas sorteadas na aba "${r.nome}". Dá para desfazer.`, { ic: 'lista' }); } return null; }} />}
      {janela && janela.tipo === 'travar' && (
        <JanelaTravar travada={!!aba.prot} intervalos={(aba.inter || []).length} permitidas={aba.prot ? PR.permitidas(aba).map(([, n]) => n) : null} liberadas={D.contarLiberadas(c, aba)} selecao={nomeSel()} temSelecao
          selecaoLivre={sel.faixas.some((f0) => O.existentes(aba, normalFaixa(f0)).some(([, , k]) => D.celulaLivre(c, aba.cel[k])))} somenteLeitura={somenteLeitura}
          aoTravar={(prot) => { setJanela(null); PR.fecharIntervalos(abaId); if (mudar({ [`conteudo.abas.${abaId}.prot`]: prot }, 'Proteger a aba', 'editou', { limparHistorico: true })) cx.avisar(`Aba protegida${D.senhaDaAba({ prot }) ? ' com senha' : ''}: só as células liberadas aceitam mudança. O desfazer foi limpo; para soltar, use Revisão › Proteger planilha.`, { ic: 'cadeado' }); }}
          comSenha={!!D.senhaDaAba(aba)} conferirSenha={(t) => D.conferirSenha(D.senhaDaAba(aba), t)}
          aoDestravar={() => { setJanela(null); if (mudar({ [`conteudo.abas.${abaId}.prot`]: undefined }, 'Desproteger a aba', 'editou', { limparHistorico: true })) cx.avisar('Aba desprotegida.', { ic: 'cadeado' }); }}
          aoLiberar={liberarSelecao} aoFechar={() => setJanela(null)} />
      )}
      {janela && janela.tipo === 'validacao' && (
        <JanelaValidacao faixaTexto={textoFaixas(faixasDoAlvo(janela))} inicial={validacaoEm(aba, (janela.faixas ? janela.faixas[0].l1 : sel.ativa.l), (janela.faixas ? janela.faixas[0].c1 : sel.ativa.c))}
          aoAplicar={aplicarValidacao} aoLimpar={limparValidacao} aoFechar={() => setJanela(null)} />
      )}
      {janela && janela.tipo === 'imprimir' && (
        <JanelaImprimir {...(() => { const sg = sugestaoPainel(aba.imp, objs.some((o) => o.tipo === 'forma') ? objs.filter((o) => o.tipo === 'forma' || o.tipo === 'grafico' || o.tipo === 'imagem').map((o) => ({ x: colunas.pos(o.c) + (o.dx || 0), y: linhas.pos(o.l) + (o.dy || 0), w: o.w, h: o.h })) : []); return sg ? { imp0: sg.imp, nota: sg.nota } : { imp0: aba.imp }; })()} secao={janela.secao} selecaoTexto={textoFaixa(normalFaixa(faixa))} temVariasAbas={c.ordem.filter((x) => !c.abas[x].oculta).length > 1}
          gerar={gerarImpressao} aoSalvar={(imp) => { if (!somenteLeitura) salvarImp(imp); }} aoPdf={baixarPdf} aoImprimir={imprimirPaginas}
          aoFechar={() => { setJanela(null); setTimeout(voltarFocoGrade, 0); }} />
      )}
      {janela && janela.tipo === 'grafico' && janela.paraPainel && (() => {
        const p = janela.pecaId ? pecas.find((q) => q.id === janela.pecaId) : null;
        if (janela.pecaId && !p) return null;
        const g0 = p ? p.g : null;
        const ini = g0 ? (g0.t === 'excel' ? g0 : { ...g0, dados: { ...g0.dados, fx: (g0.dados.aba && c.abas[g0.dados.aba] ? nomeAbaNaFormula(c.abas[g0.dados.aba].nome) + '!' : '') + g0.dados.fx } }) : null;
        const abaDados = (g0 && g0.dados && g0.dados.aba) || c.ordem.find((x) => !ehPainel(c.abas[x])) || abaId;
        return (
          <JanelaGrafico cel={cel} inicial={ini} faixaPadrao={janela.fx || ''} tema={temaGrafico} modelos={modelosGrafico} aoTirarModelo={(idm) => guardarModelos(modelosGrafico.filter((x) => x.id !== idm))} tamanho={p ? { w: 520, h: 300 } : null}
            lerFaixa={lerFaixaDoLivro(c, motor, abaDados, false)}
            lerDados={(fx, pl, oc) => lerDadosGrafico(fx, pl, abaDados, oc)}
            aoAplicar={(g) => aplicarGraficoPainel(g.t === 'excel' ? g : { ...g, dados: { ...g.dados, aba: g.dados.aba || abaDados } }, janela)}
            aoFechar={() => setJanela(null)} />
        );
      })()}
      {janela && janela.tipo === 'painelGrafico' && (
        <JanelaGraficoPainel lista={graficosDaPlanilha()} aoFechar={() => setJanela(null)}
          aoNovo={() => setJanela({ tipo: 'grafico', paraPainel: true })}
          aoEscolher={(x) => aplicarGraficoPainel(graficoParaPainel(x.g, x.abaId), {})} />
      )}
      {janela && janela.tipo === 'peca' && (
        <JanelaPeca p0={janela.p} conta={contaPainel} previa={numeroDaPeca} aoAplicar={aplicarPeca} aoFechar={() => setJanela(null)} />
      )}
      {janela && janela.tipo === 'grafico' && !janela.paraPainel && (() => {
        const o = janela.id ? objs.find((x) => x.id === janela.id) : null;
        if (janela.id && !o) return null;
        const ini = o ? (o.g.t === 'excel' ? o.g : { ...o.g, dados: { ...o.g.dados, fx: (o.g.dados.aba && o.g.dados.aba !== abaId && c.abas[o.g.dados.aba] ? nomeAbaNaFormula(c.abas[o.g.dados.aba].nome) + '!' : '') + o.g.dados.fx } }) : null;
        return (
          <JanelaGrafico cel={cel} abaInicial={janela.aba} secao={janela.secao} inicial={ini} tipoInicial={janela.tipoG} modelos={modelosGrafico} aoTirarModelo={(idm) => guardarModelos(modelosGrafico.filter((x) => x.id !== idm))} faixaPadrao={janela.fx} celulaUnica={janela.celula} tema={temaGrafico} tamanho={o ? { w: o.w, h: o.h } : null}
            lerFaixa={lerFaixaDoLivro(c, motor, abaId, !!(o && o.g.plano && o.g.plano.soVisiveis === false))}
            lerDados={(fx, pl, oc) => lerDadosGrafico(fx, pl, abaId, oc)}
            aoAplicar={(g) => aplicarGrafico(g, janela)} aoTipoNovo={o ? undefined : (t, fx) => setJanela({ tipo: 'graficoCx', id: null, fx, faixa: janela.faixa, tipoG: t })}
            aoFechar={() => { setJanela(null); setTimeout(voltarFocoGrade, 0); }} />
        );
      })()}
      {janela && janela.tipo === 'graficoCx' && (() => {
        const o = janela.id ? objs.find((x) => x.id === janela.id) : null; if (janela.id && !o) return null;
        return <Suspense fallback={null}><JanelaGraficoNovo cel={cel} inicial={o ? o.g : null} tipoInicial={janela.tipoG} faixaPadrao={janela.fx} abaId={abaId} tema={temaGrafico} tamanho={o ? { w: o.w, h: o.h } : null} nomeDe={(id) => (c.abas[id] ? c.abas[id].nome : '')} lerMatriz={(t) => lerMatriz(c, motor, t, abaId)} lerFaixa={lerFaixaDoLivro(c, motor, abaId)} aoAplicar={(g) => aplicarGrafico(g, janela)} aoFechar={() => { setJanela(null); setTimeout(voltarFocoGrade, 0); }} /></Suspense>;
      })()}
      {janela && janela.tipo === 'condicional' && (
        <JanelaCondicional lista={aba.cf || []} faixaTexto={textoFaixas(faixasDoAlvo(janela))} selecao={(r) => regraToca(r, faixasDoAlvo(janela))} cores={coresDaPlanilha(c)} aoPegar={pegarCor}
          aoSalvar={salvarCondicionais} aoFechar={() => setJanela(null)} />
      )}
      {janela && janela.tipo === 'comentario' && (
        <JanelaComentario chaveCel={chave(janela.l, janela.c)} inicial={comentarioEm(aba, janela.l, janela.c)} nomeInicial={nomeDoAutor()} somenteLeitura={somenteLeitura}
          aoSalvar={(o) => salvarComentario(janela.l, janela.c, o)} aoExcluir={() => excluirComentario(janela.l, janela.c)} aoFechar={() => setJanela(null)} />
      )}
      {janela && janela.tipo === 'comentarios' && <JanelaComentarios lista={listaComentarios(aba)} aoIr={(l, col) => irPara({ abaId, l, c: col })} aoFechar={() => setJanela(null)} />}
      {janela && janela.tipo === 'valerro' && (
        <Janela titulo={janela.titulo} icone={janela.nivel === 'stop' ? 'x' : janela.nivel === 'warning' ? 'aviso' : 'info'} aoFechar={janela.aoVoltar} classe={'rg-jan rg-alerta nivel-' + janela.nivel} rodape={janela.nivel === 'stop' ? (
          <><button type="button" className="btn sm" data-valerro-cancelar onClick={janela.aoCancelar}>Cancelar</button><button type="button" className="btn sm primary" data-valerro-voltar onClick={janela.aoVoltar}>Tentar de novo</button></>
        ) : janela.nivel === 'warning' ? (
          <><button type="button" className="btn sm" data-valerro-voltar onClick={janela.aoVoltar}>Não, voltar</button><button type="button" className="btn sm primary" data-valerro-continuar onClick={janela.aoContinuar}>Sim, continuar</button></>
        ) : (
          <><button type="button" className="btn sm" data-valerro-cancelar onClick={janela.aoCancelar}>Cancelar</button><button type="button" className="btn sm primary" data-valerro-continuar onClick={janela.aoContinuar}>OK</button></>
        )}>
          <div className="janela-c rg-corpo" data-valerro={janela.nivel}>
            <p className="rg-msg">{janela.texto}</p>
            {janela.nivel === 'warning' && <p className="rg-sub">Quer continuar assim mesmo?</p>}
          </div>
        </Janela>
      )}
      {janela && janela.tipo === 'zero' && <JanelaZeros codigos={janela.codigos} colunas={janela.colunas} colar={!!janela.colar} aoEscolher={janela.aoEscolher} aoFechar={janela.aoFechar} />}
      {janela && janela.tipo === 'nomes' && (
        <JanelaNomes c={c} somenteLeitura={somenteLeitura} aoFechar={() => setJanela(null)} aoNovo={darNome}
          aoIr={(n) => { const r = motor.refDeTexto(n.n, abaId); if (r) irPara({ abaId: r.abaId, l1: r.l1, c1: r.c1, l2: r.l2, c2: r.c2 }); }}
          aoRenomear={renomearNomeDef}
          aoMudar={(n) => cx.perguntar({
            titulo: 'Mudar ' + n.n, campo: 'Vale (um número, uma célula ou uma faixa, ex.: 1,15 ou Metas!B3)', valor: paraMostrar(n.ref), confirmar: 'Mudar',
            validar: (t) => { try { paraGuardar(t.trim().replace(/^=/, '')); return ''; } catch (e) { return e.message; } },
            aoConfirmar: (t) => { if (mudar(O.definirNome(c, n.n, paraGuardar(t.trim().replace(/^=/, '')), O.chaveDoNome(c, n)), `Mudar ${n.n}`)) cx.avisar(`${n.n} agora vale ${t.trim()}. Todas as fórmulas que usam o nome acompanham.`, { ic: 'check' }); },
          })}
          aoExcluir={(n) => cx.perguntar({ titulo: 'Excluir o nome?', texto: `As fórmulas que usam ${n.n} passam a mostrar #NOME?.`, confirmar: 'Excluir', perigo: true, aoConfirmar: () => mudar(O.excluirNome(c, n.n, O.chaveDoNome(c, n)), `Excluir nome ${n.n}`) })} />
      )}
      {janela && janela.tipo === 'origem' && (() => {
        const nomeAba = (id) => (c.abas[id] ? c.abas[id].nome : '?');
        const de = motor.precedentes(abaId, sel.ativa.l, sel.ativa.c).map((d) => {
          const tx = textoFaixa(normalFaixa(d));
          const titulo = d.abaId === abaId && d.l1 === d.l2 ? tituloCols.mapa.get(d.c1) : null;
          const v = d.l1 === d.l2 && d.c1 === d.c2 ? formatar(motor.valor(d.abaId, d.l1, d.c1), estiloDe(c, c.abas[d.abaId].cel[chave(d.l1, d.c1)]).nf).t : `${(d.l2 - d.l1 + 1) * (d.c2 - d.c1 + 1) > 1e6 ? 'coluna inteira' : (d.l2 - d.l1 + 1) * (d.c2 - d.c1 + 1) + ' células'}`;
          return { abaId: d.abaId, l1: d.l1, c1: d.c1, l2: d.l2, c2: d.c2, rotulo: (d.abaId !== abaId ? nomeAba(d.abaId) + '!' : '') + tx + (titulo ? ` ‹${titulo}›` : ''), detalhe: v };
        });
        const para = motor.dependentes(abaId, sel.ativa.l, sel.ativa.c).map((d) => {
          const fm = motor.formula(d.abaId, d.l, d.c);
          return { abaId: d.abaId, l: d.l, c: d.c, rotulo: (d.abaId !== abaId ? nomeAba(d.abaId) + '!' : '') + chave(d.l, d.c), detalhe: fm ? '=' + paraMostrar(fm.f) : '' };
        });
        return <JanelaOrigem titulo={'De onde vem / quem usa · ' + chave(sel.ativa.l, sel.ativa.c)} nomeCel={chave(sel.ativa.l, sel.ativa.c)} de={de} para={para} aoIr={(x) => irPara(x)} aoFluxo={() => setJanela({ tipo: 'fluxo' })} aoFechar={() => setJanela(null)} />;
      })()}
      {janela && janela.tipo === 'estatisticas' && <JanelaEstatisticas nomeAba={aba.nome} est={estatisticasPasta(c, abaId)} linhasAtual={LINHAS_ATUAL} linhasPasta={LINHAS_PASTA} aoFechar={() => setJanela(null)} />} {/* v0.6.197 (R51) */}
      {janela && janela.tipo === 'avaliar' && (() => { /* v0.6.196 (R51): Avaliar Fórmula */
        const { l, c: col } = sel.ativa; const cel0 = aba.cel[chave(l, col)] || {};
        let f = ''; try { f = paraMostrar(cel0.f || ''); } catch { f = String(cel0.f || ''); }
        const valorDe = (ref) => { const e = lerEndereco(ref); if (!e) return null; const id = e.aba ? c.ordem.find((x) => c.abas[x].nome.toLowerCase() === e.aba.toLowerCase()) : abaId; if (!id) return null; const t = textoCelula(motor, c, id, e.l1, e.c1); const v = t.v; return v == null || v === '' ? '0' : typeof v === 'string' ? '"' + v + '"' : t.t; };
        const valorCru = (ref) => { const e = lerEndereco(ref); if (!e) return null; const id = e.aba ? c.ordem.find((x) => c.abas[x].nome.toLowerCase() === e.aba.toLowerCase()) : abaId; return id ? motor.valor(id, e.l1, e.c1) : null; };
        const passos = passosDaFormula(f, { valorDe: valorCru, calcular: (t) => motor.previa(t, abaId, l, col) }); /* v0.6.199 (R51): passo a passo */
        return <JanelaAvaliar endereco={letraCol(col) + (l + 1)} formula={f} comValores={trocarRefsPorValores(f, valorDe)} resultado={textoCelula(motor, c, abaId, l, col).t} passos={passos} aoFechar={() => setJanela(null)} />;
      })()}
      {janela && janela.tipo === 'explicar' && (() => {
        const k = chave(sel.ativa.l, sel.ativa.c);
        const dados = explicarConta(motor, c, abaId, sel.ativa.l, sel.ativa.c, tituloDe);
        const causa = dados ? causaDaConta(motor, c, abaId, sel.ativa.l, sel.ativa.c, tituloDe) : null;
        return (
          <JanelaExplicar key={abaId + k + (dados ? dados.formula : '')} nomeCel={k} dados={dados} causa={causa} somenteLeitura={somenteLeitura}
            titulo={(v) => (v.aba == null ? tituloDe(abaId, v.l, v.c) : null)} aoAcao={fazerAcao}
            aoAplicar={(t) => gravarFormula(t, { rotulo: `Editar a fórmula de ${k}` })}
            aoFluxo={() => setJanela({ tipo: 'fluxo' })} aoMontar={() => setJanela({ tipo: 'montar' })} aoFechar={() => setJanela(null)} />
        );
      })()}
      {janela && janela.tipo === 'fluxo' && (() => {
        const k = chave(sel.ativa.l, sel.ativa.c);
        const grafo = grafoDaConta(motor, c, abaId, sel.ativa.l, sel.ativa.c, tituloDe);
        return (
          <JanelaFluxo nomeCel={k} grafo={grafo} somenteLeitura={somenteLeitura} aoFechar={() => setJanela(null)}
            aoIr={(n) => { setJanela(null); irPara({ abaId: n.abaId, l1: n.l1, c1: n.c1, l2: n.l2, c2: n.c2 }); }}
            aoQuadro={() => { setJanela(null); cx.criarCom && cx.criarCom('postits', `Conta de ${k} - ${ficha.nome}`.slice(0, 120), quadroDaConta(grafo, k, ficha.nome)); }} />
        );
      })()}
      {janela && janela.tipo === 'montar' && (() => {
        const k = chave(sel.ativa.l, sel.ativa.c);
        const x = aba.cel[k];
        return (
          <JanelaMontar nomeCel={k} ocupada={!!(x && (x.v !== undefined || x.f != null))} colunas={colunasComTitulo()}
            amostras={amostrasDaPlanilha()} valorCel={valorDoEndereco}
            previa={(t, nf) => {
              const r = motor.previa(t, abaId, sel.ativa.l, sel.ativa.c);
              if (r.erro) return 'a conta ainda não está completa';
              if (r.circular) return '0 (conta circular: a célula usaria ela mesma)';
              /* no máximo 4 casas depois da vírgula na prévia (1,1667 e não 1,166666667) */
              let v = r.valor;
              if (typeof v === 'number' && Number.isFinite(v) && !Number.isInteger(v) && (!nf || /^general$/i.test(nf))) v = Math.round(v * 1e4) / 1e4;
              return (formatar(v, nf || 'General').t || '(vazio)') + (r.matriz ? ` · derrama em ${r.matriz.linhas} × ${r.matriz.colunas} células` : '');
            }}
            aoPor={(t, nf) => gravarFormula(t, { nf, rotulo: `Montar a conta em ${k}` })} aoFechar={() => setJanela(null)} />
        );
      })()}
      {janela && janela.tipo === 'localizar' && (
        <JanelaLocalizar somenteLeitura={somenteLeitura} temSelecao={contaCelulas(sel.faixas) > 1} aoFechar={() => setJanela(null)} {...localizar} aoIr={(x) => irPara({ abaId: x.id, l: x.l, c: x.c }, false, false, true)} />
      )}
      {janela && janela.tipo === 'relExcel' && (
        <Janela titulo={'O que veio do Excel' + (c.importado && c.importado.arquivo ? ` (${c.importado.arquivo})` : '')} icone="excel" aoFechar={() => setJanela(null)} classe="janela-excel"
          rodape={<button type="button" className="btn sm primary" onClick={() => setJanela(null)}>Fechar</button>}>
          <div className="janela-c"><RelatorioExcel rel={c.importado} /></div>
        </Janela>
      )}
      {janela && janela.tipo === 'zoom' && (
        <JanelaZoomExcel z={z} aoEscolher={(v) => setZ(Math.max(Z_MIN, Math.min(Z_MAX, v)))} aoAjustar={() => trata('exibir.zoomSelecao')} aoFechar={() => setJanela(null)} /> /* v0.6.199 (R51): a janela Zoom do Excel */
      )}
      {arrasto && (arrasto.tipo === 'largura' || arrasto.tipo === 'altura') && (
        <div className="pl-medida" style={arrasto.tipo === 'largura' ? { left: G.xDe(arrasto.c) + 8, top: 4 } : { left: 50, top: G.yDe(arrasto.l) + 4 }}>
          {arrasto.tipo === 'largura' ? `Largura: ${arrasto.w ?? arrasto.w0} px` : `Altura: ${arrasto.h ?? arrasto.h0} px`}
        </div>
      )}
      {temSelMulti && null}
    </div>
  );
}

