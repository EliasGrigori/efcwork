/* Vértice Docs · Documento (v0.6.104, 1ª parte da v0.7.0): a tela do Documento.
   O editor (ProseMirror e a paginação) carrega à parte, só quando um Documento abre. Aqui ficam as folhas de fundo
   (cabeçalho, rodapé e número da página), o salvar no aparelho e o "Exportar Word". */
import { ACEITA_DOC, semExtensaoDoc } from '../nucleo/formatosDoc.js'; /* v0.6.274 */
import { erroClaro } from '../nucleo/erroClaro.js';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { documentoDeAntigo, ehDocumentoNovo, docxDoConteudo, conteudoDoDocx, avisoDoWord } from './conteudo.js';
import { baixar } from '../quadro/exportar.js';
import { imprimirFolhas } from './imprimirDoc.js';
import { IA_IDS, acaoLeitura, ligadoLeitura, lerEscolhas, guardarEscolhas } from './leituraOpcoes.js'; /* v0.6.184: sem puxar o ProseMirror na abertura do app */
import { antesDeSair } from '../nucleo/voltar.js'; /* v0.6.229 */ import { minhaJanela, definirDocJanela, ouvirJanelas, tituloJanela, emJanelasDoMesmo, tomada } from '../nucleo/janelas.js'; import { comandoDeJanela } from '../ui/usarJanelas.js';
import { guardarCopia, corpoTemConteudo } from '../nucleo/recuperar.js';
import { PainelBusca, JanelaLink } from './janelasDoc.jsx';
import { acaoMacro, comecarGravacao, rodar as rodarMacroDoc, renomearMacro, excluirMacro, ouvirTeclado, ouvirGravacao } from './macrosUi.js'; /* v0.6.208 (0.8.13b): Macros e Personalizar Teclado */
import { JanelaParagrafo, JanelaPagina, JanelaValorLista } from './janelasDoc2.jsx';
import { JanelaInfo } from './janelaInfo.jsx';
import { JanelaNovoMarcador, JanelaNovoNumero, JanelaNovaNiveis } from './janelasListas.jsx';
import { JanelaInserirTabela, JanelaDividirCelulas, JanelaMargensCelula } from './janelaTabela.jsx';
import { JanelaClassificar, JanelaConverterTexto, JanelaTextoEmTabela } from './janelaDadosTabela.jsx'; /* v0.6.120 */
import { JanelaExcluirCelulas, JanelaPropriedadesTabela } from './janelaPropriedades.jsx'; /* v0.6.122 */
import { JanelaTabelasRapidas } from './janelaTabelasRapidas.jsx'; /* v0.6.124 */
import { MenuDoc, itensMenuDoc } from './menuDoc.jsx'; /* v0.6.201 (R52): o botão direito do Word */
/* v0.6.128: Formatar Números de Página; v0.6.130: Marca D'água Personalizada. As duas janelas só carregam quando abrem (o Documento não cresce) */
const janelasCab = () => import('./janelaCabecalho.jsx');
const JanelaNumeroPagina = lazy(() => janelasCab().then((m) => ({ default: m.JanelaNumeroPagina })));
const JanelaMarcaDagua = lazy(() => janelasCab().then((m) => ({ default: m.JanelaMarcaDagua })));
const JanelaTextoAlt = lazy(() => import('./janelaImagem.jsx').then((m) => ({ default: m.JanelaTextoAlt }))); /* v0.6.131 */
const JanelaLayoutImagem = lazy(() => import('./janelaImagem.jsx').then((m) => ({ default: m.JanelaLayoutImagem }))); /* v0.6.133 */
const JanelaCompactar = lazy(() => import('./janelaImagem.jsx').then((m) => ({ default: m.JanelaCompactar })));
const JanelaGrafico = lazy(() => import('./janelaGrafico.jsx').then((m) => ({ default: m.JanelaGrafico }))); /* v0.6.136 */
const JanelaIcones = lazy(() => import('./janelaGrafico.jsx').then((m) => ({ default: m.JanelaIcones })));
const PainelControle = lazy(() => import('./janelaControles.jsx').then((m) => ({ default: m.PainelControle }))); /* v0.6.140 */
const JanelaPropsControle = lazy(() => import('./janelaControles.jsx').then((m) => ({ default: m.JanelaPropsControle })));
const JanelaRestringir = lazy(() => import('./janelaRestringir.jsx').then((m) => ({ default: m.JanelaRestringir }))); /* v0.6.141 */
const lerDev = () => { try { return localStorage.getItem('efcdocs-desenvolvedor') === '1'; } catch { return false; } };
const JanelaColunas = lazy(() => import('./janelaColunas.jsx').then((m) => ({ default: m.JanelaColunas }))); /* v0.6.138 */
const PainelSelecao = lazy(() => import('./painelSelecao.jsx').then((m) => ({ default: m.PainelSelecao }))); /* v0.6.135 */
const PainelComentarios = lazy(() => import('./painelComentarios.jsx').then((m) => ({ default: m.PainelComentarios }))); const ListaComentarios = lazy(() => import('./painelComentarios.jsx').then((m) => ({ default: m.ListaComentarios }))); /* v0.6.144: os balões dos comentários */
const PainelRevisao = lazy(() => import('./painelRevisao.jsx').then((m) => ({ default: m.PainelRevisao }))); /* v0.6.145 */
const JanelaOpcoesRevisao = lazy(() => import('./painelRevisao.jsx').then((m) => ({ default: m.JanelaOpcoesRevisao })));
const painelOrto = () => import('./painelOrtografia.jsx'); /* v0.6.146: Editor, Sinônimos, Contar Palavras, Idioma e AutoCorreção */
const PainelEditor = lazy(() => painelOrto().then((m) => ({ default: m.PainelEditor })));
const PainelCamposWord = lazy(() => import('./painelCamposWord.jsx').then((m) => ({ default: m.PainelCamposWord }))); /* v0.6.149: Campos do Cwork no Word */
const PainelSinonimos = lazy(() => painelOrto().then((m) => ({ default: m.PainelSinonimos })));
const JanelaContarPalavras = lazy(() => painelOrto().then((m) => ({ default: m.JanelaContarPalavras })));
const JanelaIdioma = lazy(() => painelOrto().then((m) => ({ default: m.JanelaIdioma })));
const JanelaAutoCorrecao = lazy(() => painelOrto().then((m) => ({ default: m.JanelaAutoCorrecao })));
const janelasRef = () => import('./janelasReferencias.jsx'); /* v0.6.148 (0.7.6a): Notas de Rodapé e Sumário */
const JanelaOpcoesNotas = lazy(() => janelasRef().then((m) => ({ default: m.JanelaOpcoesNotas })));
const janelasMac = () => import('./janelasMacros.jsx'); /* v0.6.208 */
const JanelaGravarMacro = lazy(() => janelasMac().then((m) => ({ default: m.JanelaGravarMacro })));
const JanelaMacros = lazy(() => janelasMac().then((m) => ({ default: m.JanelaMacros })));
const JanelaTeclado = lazy(() => janelasMac().then((m) => ({ default: m.JanelaTeclado })));
const JanelaFaixa = lazy(() => import('./janelaFaixa.jsx').then((m) => ({ default: m.JanelaFaixa }))); /* v0.6.209 */
const JanelaSumario = lazy(() => janelasRef().then((m) => ({ default: m.JanelaSumario })));
const JanelaAtualizarSumario = lazy(() => janelasRef().then((m) => ({ default: m.JanelaAtualizarSumario })));
const JanelaLegenda = lazy(() => janelasRef().then((m) => ({ default: m.JanelaLegenda }))); /* v0.6.150 (0.7.6b) */
const JanelaIndiceIlustracoes = lazy(() => janelasRef().then((m) => ({ default: m.JanelaIndiceIlustracoes })));
const JanelaIndicador = lazy(() => janelasRef().then((m) => ({ default: m.JanelaIndicador })));
const JanelaReferenciaCruzada = lazy(() => janelasRef().then((m) => ({ default: m.JanelaReferenciaCruzada })));
const JanelaCitacao = lazy(() => janelasRef().then((m) => ({ default: m.JanelaCitacao }))); /* v0.6.151 (0.7.6c) */
const JanelaFonte = lazy(() => janelasRef().then((m) => ({ default: m.JanelaFonte })));
const JanelaFontes = lazy(() => janelasRef().then((m) => ({ default: m.JanelaFontes })));
const JanelaCampo = lazy(() => janelasRef().then((m) => ({ default: m.JanelaCampo }))); /* v0.6.152 (0.7.6d) */
const JanelaFormula = lazy(() => janelasRef().then((m) => ({ default: m.JanelaFormula })));
const JanelaEntrada = lazy(() => janelasRef().then((m) => ({ default: m.JanelaEntrada })));
const JanelaPartes = lazy(() => janelasRef().then((m) => ({ default: m.JanelaPartes })));
const JanelaSalvarParte = lazy(() => janelasRef().then((m) => ({ default: m.JanelaSalvarParte })));
const janelasFonte = () => import('./janelasFonte.jsx'); /* v0.6.154 (0.7.7a): janela Fonte, Colar Especial e a Área de Transferência */
const janelasPar = () => import('./janelasParagrafo.jsx'); /* v0.6.155 (0.7.7b): Tabulação, Bordas e Sombreamento, Classificar, Letra Capitular */
const janelasEst = () => import('./janelasEstilos.jsx'); /* v0.6.156 (0.7.7c): painel de Estilos, Criar/Modificar, Gerenciar e Aplicar */
const PainelEstilos = lazy(() => janelasEst().then((m) => ({ default: m.PainelEstilos })));
const JanelaEstiloDoc = lazy(() => janelasEst().then((m) => ({ default: m.JanelaEstiloDoc })));
const JanelaGerenciarEstilos = lazy(() => janelasEst().then((m) => ({ default: m.JanelaGerenciarEstilos })));
const JanelaAplicarEstilos = lazy(() => janelasEst().then((m) => ({ default: m.JanelaAplicarEstilos })));
const VistaPaginas = lazy(() => import('./vistasDoc.jsx').then((m) => ({ default: m.VistaPaginas }))); /* v0.6.159 (0.7.8a): Exibir */
const ModoLeitura = lazy(() => import('./vistasDoc.jsx').then((m) => ({ default: m.ModoLeitura })));
const ReguaDoc = lazy(() => import('./reguaDoc.jsx').then((m) => ({ default: m.ReguaDoc })));
const PainelNavegacao = lazy(() => import('./navegacaoDoc.jsx').then((m) => ({ default: m.PainelNavegacao })));
const CHAVE_EXIBIR = 'vertice-exibir-doc';
const lerExibir = () => { try { const o = JSON.parse(localStorage.getItem(CHAVE_EXIBIR) || '{}'); return { regua: !!o.regua, nav: !!o.nav }; } catch { return { regua: false, nav: false }; } };
const guardarExibir = (o) => { try { localStorage.setItem(CHAVE_EXIBIR, JSON.stringify({ regua: !!o.regua, nav: !!o.nav })); } catch { /* sem espaço */ } };
const EXIBIR_IDS = new Set(['exibir.topicos', 'exibir.leitura', 'exibir.impressao', 'exibir.web', 'exibir.rascunho', 'exibir.foco', 'exibir.vertical', 'exibir.ladoALado', 'exibir.variasPaginas', 'exibir.regua', 'exibir.grade', 'exibir.navegacao', 'exibir.alternarModos']);
function acaoExibir(id, o) {
  switch (id) {
    case 'exibir.leitura': return { leitura: true };
    case 'exibir.impressao': return { modo: 'impressao', vista: null };
    case 'exibir.web': return { modo: 'web', vista: null };
    case 'exibir.rascunho': return { modo: 'rascunho', vista: null };
    case 'exibir.topicos': return { modo: 'topicos', vista: null }; /* v0.6.160 */
    case 'exibir.foco': return { foco: !o.foco };
    case 'exibir.vertical': return { vista: null };
    case 'exibir.ladoALado': return { vista: o.vista === 'lado' ? null : 'lado', modo: 'impressao' };
    case 'exibir.variasPaginas': return { vista: 'varias', modo: 'impressao' };
    case 'exibir.regua': return { regua: !o.regua };
    case 'exibir.grade': return { grade: !o.grade };
    case 'exibir.navegacao': return { nav: !o.nav };
    case 'exibir.alternarModos': return { folhaEscura: !o.folhaEscura }; /* v0.6.213: só a tela, no tema escuro */
    default: return {};
  }
}
function exibirLigado(id, o) {
  return { 'exibir.alternarModos': !!o.folhaEscura, 'exibir.leitura': o.leitura, 'exibir.impressao': o.modo === 'impressao', 'exibir.web': o.modo === 'web', 'exibir.rascunho': o.modo === 'rascunho', 'exibir.topicos': o.modo === 'topicos', 'exibir.foco': o.foco, 'exibir.vertical': o.vista !== 'lado', 'exibir.ladoALado': o.vista === 'lado', 'exibir.variasPaginas': o.vista === 'varias', 'exibir.regua': !!o.regua, 'exibir.grade': o.grade, 'exibir.navegacao': !!o.nav }[id] || false;
}
/** Foco: some com a faixa, o menu e a barra de status; Esc ou o botão volta */
function FocoDoc({ aoSair }) {
  useEffect(() => { const app = document.querySelector('.app'); if (app) app.classList.add('dc-foco'); return () => { if (app) app.classList.remove('dc-foco'); }; }, []);
  usarEsc(aoSair, true);
  return <button type="button" className="dc-foco-sair" data-foco-sair onClick={aoSair} title="Sair do Foco (Esc)"><Icone n="x" />Sair do Foco</button>;
}
const BarraVoz = lazy(() => import('./falaDoc.jsx').then((m) => ({ default: m.BarraVoz }))); /* v0.6.161 (0.7.8c): Ler em Voz Alta */
/* v0.6.170 (0.8.1b): Leitura Avançada, Recuperar Documentos Não Salvos e as janelas (Nova Janela, Organizar Tudo, Alternar Janelas) */
const CamadaLeitura = lazy(() => import('./camadaLeitura.jsx').then((m) => ({ default: m.CamadaLeitura })));
const JanelaRecuperar = lazy(() => import('./recuperarDoc.jsx').then((m) => ({ default: m.JanelaRecuperar })));
const JanelaRemoverFundo = lazy(() => import('./removerFundoDoc.jsx').then((m) => ({ default: m.JanelaRemoverFundo }))); /* v0.6.171 (0.8.1c) */
const verif = () => import('./verificarDoc.jsx'); /* v0.6.161: Acessibilidade, Inspecionar e Compatibilidade */
const PainelAcessibilidade = lazy(() => verif().then((m) => ({ default: m.PainelAcessibilidade })));
const JanelaInspecionar = lazy(() => verif().then((m) => ({ default: m.JanelaInspecionar })));
import { focarEquacao } from './equacaoVista.js';
const JanelaSmartArt = lazy(() => import('./smartArtJanelas.jsx').then((m) => ({ default: m.JanelaSmartArt }))); /* v0.6.167 (0.8.0c) */
const PainelSmartArt = lazy(() => import('./smartArtJanelas.jsx').then((m) => ({ default: m.PainelSmartArt })));
const BarraRepeticao = lazy(() => import('./repeticaoTinta.jsx').then((m) => ({ default: m.BarraRepeticao }))); /* v0.6.168 (0.8.0d): Repetição da Tinta */
const MenuEquacao = lazy(() => import('./equacaoMenu.jsx').then((m) => ({ default: m.MenuEquacao }))); /* v0.6.165 (0.8.0a) */
const JanelaCompatibilidade = lazy(() => verif().then((m) => ({ default: m.JanelaCompatibilidade })));
const janDoc = () => import('./janelaDoc.jsx'); /* v0.6.161: Exibir › Janela (Dividir e Lado a Lado) */
const DivisaoDoc = lazy(() => janDoc().then((m) => ({ default: m.DivisaoDoc })));
const LadoALado = lazy(() => janDoc().then((m) => ({ default: m.LadoALado })));
const JanelaLadoALado = lazy(() => janDoc().then((m) => ({ default: m.JanelaLadoALado })));
const i2 = (n) => lazy(() => import('./janelasInserir2.jsx').then((m) => ({ default: m[n] }))), JanelaPlanilhaDoc = i2('JanelaPlanilhaDoc'), JanelaInstantaneo = i2('JanelaInstantaneo'), JanelaBrilhoReflexo = i2('JanelaBrilhoReflexo'), li = (n) => lazy(() => import('./ligacoesUi.jsx').then((m) => ({ default: m[n] }))), BarraLigacoes = li('BarraLigacoes'), JanelaLigacoes = li('JanelaLigacoes'); /* v0.6.248 */
const JanelaMala = lazy(() => import('./janelasMala.jsx').then((m) => ({ default: m.JanelaMala }))); /* v0.6.162 a v0.6.164 (0.7.9): Mala Direta */
const JANELA_IDS = new Set(['revisao.lerVoz', 'exibir.dividir', 'exibir.verLadoALado', 'exibir.rolagemSincronizada', 'exibir.redefinirPosicao']);
const JanelaLocalizarAvancado = lazy(() => import('./janelaLocalizar.jsx').then((m) => ({ default: m.JanelaLocalizarAvancado }))); /* v0.6.160 (0.7.8b) */
const janelasMod = () => import('./janelasModelos.jsx'); /* v0.6.157 (0.7.7d): Modelos, Números de Linha, Hifenização e Estilo de Tabela */
const JanelaModelos = lazy(() => janelasMod().then((m) => ({ default: m.JanelaModelos }))); const JanelaNovoDoc = lazy(() => janelasMod().then((m) => ({ default: m.JanelaNovoDoc }))); const JanelaOpcoesDoc = lazy(() => import('./janelaOpcoesDoc.jsx').then((m) => ({ default: m.JanelaOpcoesDoc }))); const JanelaAssinar = lazy(() => import('./janelaAssinar.jsx').then((m) => ({ default: m.JanelaAssinar }))); /* v0.6.214 */
const JanelaSalvarModelo = lazy(() => janelasMod().then((m) => ({ default: m.JanelaSalvarModelo })));
const JanelaNumerosLinha = lazy(() => janelasMod().then((m) => ({ default: m.JanelaNumerosLinha })));
const JanelaHifenizacao = lazy(() => janelasMod().then((m) => ({ default: m.JanelaHifenizacao })));
const JanelaEstiloTabela = lazy(() => janelasMod().then((m) => ({ default: m.JanelaEstiloTabela })));
const JanelaTabulacoes = lazy(() => janelasPar().then((m) => ({ default: m.JanelaTabulacoes })));
const JanelaBordasSombreamento = lazy(() => janelasPar().then((m) => ({ default: m.JanelaBordasSombreamento })));
const JanelaClassificarTexto = lazy(() => janelasPar().then((m) => ({ default: m.JanelaClassificarTexto })));
const JanelaCapitular = lazy(() => janelasPar().then((m) => ({ default: m.JanelaCapitular })));
const JanelaFonteDoc = lazy(() => janelasFonte().then((m) => ({ default: m.JanelaFonteDoc })));
const JanelaColarEspecial = lazy(() => janelasFonte().then((m) => ({ default: m.JanelaColarEspecial })));
const PainelTransferencia = lazy(() => janelasFonte().then((m) => ({ default: m.PainelTransferencia })));
const JanelaEditarCampo = lazy(() => janelasRef().then((m) => ({ default: m.JanelaEditarCampo }))); /* v0.6.153 (0.7.6e) */
const JanelaMarcarCitacao = lazy(() => janelasRef().then((m) => ({ default: m.JanelaMarcarCitacao })));
const JanelaIndiceAutoridades = lazy(() => janelasRef().then((m) => ({ default: m.JanelaIndiceAutoridades })));
const janelasVer = () => import('./janelasVersoes.jsx'); /* v0.6.147: Comparar, Combinar e Histórico de Versões */
const JanelaComparar = lazy(() => janelasVer().then((m) => ({ default: m.JanelaComparar })));
const PainelVersoes = lazy(() => janelasVer().then((m) => ({ default: m.PainelVersoes })));
const lerImpMarc = () => { try { return localStorage.getItem('efcdocs-imprimir-marcacoes') !== '0'; } catch { return true; } };
const LARG_BALOES = 300;
const LARG_PAINEL = 324; /* v0.6.145: os painéis (Revisão à esquerda; Editor, Sinônimos e Versões à direita) abrem ao lado da folha, sem tapar o texto (crítico visual) */ /* px da margem dos balões, à direita da folha (PC) */
const JanelaFormatarForma = lazy(() => import('./janelaImagem.jsx').then((m) => ({ default: m.JanelaFormatarForma }))); /* v0.6.134 */
const janelasIns = () => import('./janelaInserir.jsx'); /* v0.6.132: Símbolo, Data e Hora e Linha de Assinatura */
const JanelaSimbolo = lazy(() => janelasIns().then((m) => ({ default: m.JanelaSimbolo })));
const JanelaDataHora = lazy(() => janelasIns().then((m) => ({ default: m.JanelaDataHora })));
const JanelaAssinatura = lazy(() => janelasIns().then((m) => ({ default: m.JanelaAssinatura })));
import { lerPropriedades, comPropriedades } from './docx/propriedades.js';
import { guardarNomeDoAparelho, nomeDoAparelho, loginDoCwork } from '../nucleo/quem.js';
import { novaVersao, comVersao, precisaAuto, conteudoDaVersao, quandoVersao } from './versoesDoc.js'; /* v0.6.147 */
import { definirModoRev } from './revisaoModo.js';
import { molduraDaFolha } from './estilos.js'; /* v0.6.156: Bordas da Página */
import { desenharNumeros } from './numerosLinha.js'; /* v0.6.157 */
import { Icone, usarEsc } from '../ui/comum.jsx'; /* v0.6.159: o botão Sair do Foco */
const numLinhasAssin = (ed, n) => { if (!ed || !ed.numerosDaFolha) return ''; let s = ''; for (let k = 0; k < (n || 0); k++) { const l = ed.numerosDaFolha(k); if (!l.length && !s) continue; s += k + ':' + l.length + ':' + (l.length ? Math.round(l[l.length - 1].y) : 0) + ';'; } return s; };
import './documento.css';
import { noDedo } from '../nucleo/dedo.js'; /* v0.6.275 */
import './exibir.css'; /* v0.6.159 (0.7.8a) */
import './equacao.css'; /* v0.6.165 (0.8.0a) */
import './tinta.css'; /* v0.6.168 (0.8.0d): Desenhar */

const PT = 4 / 3;

/* v0.6.105: zoom do Exibir (como o do Word): 'auto' cabe na largura no celular e fica em 100% no PC */
const ZOOMS = [50, 75, 100, 125, 150, 200];

function Folhas({ ed, n, geo, lc, grade, numerais }) {
  const ref = useRef(null);
  useEffect(() => {
    const caixa = ref.current;
    if (!caixa || !ed) return;
    caixa.textContent = '';
    for (let k = 0; k < n; k++) {
      const fi = ed.folhaInfo(k), { pag, largura } = fi.g; /* v0.6.139: cada folha com o tamanho e as margens da sua seção */
      const f = document.createElement('div');
      f.className = 'dc-folha';
      f.setAttribute('data-folha', String(k + 1));
      if (ed.geometria.papel) f.setAttribute('data-secao', String(fi.sec + 1));
      f.style.cssText = `top:${fi.top}pt;left:${fi.left}pt;width:${pag.largura}pt;height:${pag.altura}pt`;
      const c = ed.desenharCabRod('header', k); c.className = 'dc-cab'; /* v0.6.128: o da primeira página e o número no formato da seção */ c.style.cssText = `left:${pag.esq}pt;top:${pag.cab}pt;width:${largura}pt`;
      const r = ed.desenharCabRod('footer', k); r.className = 'dc-rod'; r.style.cssText = `left:${pag.esq}pt;bottom:${pag.rod}pt;width:${largura}pt`;
      const m = ed.desenharMarca(k); /* v0.6.130: a marca d'água, atrás do cabeçalho e do texto */
      if (m) f.appendChild(m);
      for (const ln of ed.linhasDaFolha(k)) { const d = document.createElement('div'); d.className = 'dc-linha-col'; d.style.cssText = `position:absolute;left:${pag.esq + ln.x}pt;top:${fi.g.topo + ln.y0}pt;height:${ln.y1 - ln.y0}pt;border-left:0.5pt solid #000`; f.appendChild(d); } /* v0.6.138: linha entre colunas */
      const mold = molduraDaFolha(document, pag); if (mold) f.appendChild(mold); /* v0.6.156: Bordas da Página */
      if (ed.numerosDaFolha && pag.numLinha) f.appendChild(desenharNumeros(document, ed.numerosDaFolha(k), pag, fi.g.topo, pag.numLinha)); /* v0.6.157: Números de Linha */
      const fundo = ed.antes && /<w:background\b[^>]*w:color="([0-9A-Fa-f]{6})"/.exec(ed.antes()); if (fundo) f.style.background = '#' + fundo[1]; /* v0.6.156: Cor da Página (só na tela, como o Word) */
      if (grade) { const gd = document.createElement('div'); gd.className = 'dc-grade-folha'; const g = pag.grade || 18; gd.style.cssText = `left:${pag.esq}pt;top:${pag.cima}pt;width:${largura}pt;height:${Math.max(0, pag.altura - pag.cima - pag.baixo)}pt;background-image:repeating-linear-gradient(to bottom,transparent 0,transparent calc(${g}pt - 1px),rgba(70,110,170,.38) calc(${g}pt - 1px),rgba(70,110,170,.38) ${g}pt)`; f.appendChild(gd); } /* v0.6.159: Linhas de Grade */
      f.append(c, r);
      caixa.appendChild(f);
    }
    if (numerais && numerais !== 'arabe') import('./numeraisDoc.js').then((N) => { if (ref.current === caixa) for (const el of caixa.querySelectorAll('.dc-cab, .dc-rod')) N.numeraisNaFolha(el, numerais); }); /* v0.6.178 (Grok 169.11): o número da página e a data no cabeçalho e rodapé */
  }, [ed, n, geo, lc, grade, numerais]);
  return <div ref={ref} aria-hidden="true" />;
}

export function Documento({ arquivo, cx }) {
  const c = arquivo.conteudo;
  const novo = ehDocumentoNovo(c);
  const alvo = useRef(null);
  const [ed, setEd] = useState(null);
  const [n, setN] = useState(1);
  const [escala, setEscala] = useState(1);
  const [geo, setGeo] = useState(0);
  const [lc, setLc] = useState(''); /* v0.6.138: as linhas entre as colunas */
  const [zoom, setZoom] = useState('auto');
  const [painelSel, setPainelSel] = useState(false); /* v0.6.135: Painel de Seleção */
  const [painelRev, setPainelRev] = useState(false); /* v0.6.145: Painel de Revisão */
  const [painelDir, setPainelDir] = useState(null); /* v0.6.146: o painel da direita (Editor ou Sinônimos): { tipo, dados, k } */
  const painelDirRef = useRef(null); painelDirRef.current = painelDir;
  const painelRevRef = useRef(false); painelRevRef.current = painelRev;
  const [comLista, setComLista] = useState(false); /* v0.6.213: comentários em Lista (painel da direita) */
  useEffect(() => { setPainelDir((x) => (comLista ? (x && x.tipo === 'comentarios' ? x : { tipo: 'comentarios', k: Date.now() }) : (x && x.tipo === 'comentarios' ? null : x))); }, [comLista]); /* v0.6.217: a Lista abre mesmo com outro painel da direita aberto (ele dá a vez, como no Word) */
  const [baloes, setBaloes] = useState(false); /* v0.6.144: há comentários à mostra (a folha abre espaço à direita para os balões) */
  const molduraRef = useRef(null);
  const [janela, setJanela] = useState(null); /* v0.6.107: { tipo: 'localizar' | 'link', dados } */
  const zoomRef = useRef(zoom); zoomRef.current = zoom;
  /* v0.6.159 (0.7.8a): Exibir como no Word: modos (Impressão, Web, Rascunho), Leitura, Foco, Várias Páginas e Lado a Lado, Régua, Linhas de Grade e Painel de Navegação */
  const [ex, setEx] = useState(() => ({ modo: 'impressao', vista: null, leitura: false, foco: false, grade: false, ...lerExibir() }));
  const exRef = useRef(ex); exRef.current = ex;
  const mudarEx = (m) => setEx((o) => { const n = { ...o, ...(typeof m === 'function' ? m(o) : m) }; guardarExibir(n); return n; });
  const [pagAtual, setPagAtual] = useState(1), [tique, setTique] = useState(0); const pagRef = useRef(1); pagRef.current = pagAtual; /* v0.6.209: Exportar como Imagem da página do cursor */
  /* v0.6.161 (0.7.8c): Ler em Voz Alta, Dividir (fração da parte de baixo) e Lado a Lado ({ outro, fracao, sinc }) */
  const [jw, setJw] = useState({ voz: false, divisao: 0, lado: null });
  const jwRef = useRef(jw); jwRef.current = jw;
  const mudarJw = (m) => setJw((o) => ({ ...o, ...(typeof m === 'function' ? m(o) : m) }));
  const [ia, setIa] = useState(null); /* v0.6.170: Leitura Avançada ({ largura, cor, foco, espaco, silabas } ou null) */
  const iaRef = useRef(ia); iaRef.current = ia;
  useEffect(() => { cxRef.current.setStatus((st) => ({ ...(st || {}), janelaDoc: [jw.voz, jw.divisao, !!jw.lado, jw.lado && jw.lado.sinc, JSON.stringify(ia)].join() })); }, [jw, ia]);
  useEffect(() => { if (cxRef.current.setContexto && !!(cxRef.current.contexto || {}).leituraDoc !== !!ia) cxRef.current.setContexto({ ...(cxRef.current.contexto || {}), leituraDoc: !!ia }); if (ia && exRef.current.vista) mudarEx({ vista: null }); }, [!!ia]); // eslint-disable-line react-hooks/exhaustive-deps
  /* v0.6.170: esta janela se apresenta às outras (Alternar Janelas) e o título ganha ":2" com o mesmo documento em duas janelas */
  const nomeDoc = arquivo.ficha.nome || 'Documento';
  useEffect(() => {
    const antes = document.title, pintar = () => { document.title = tituloJanela(nomeDoc) + ' · Vértice Docs'; };
    definirDocJanela(arquivo.ficha.id, nomeDoc); pintar();
    const parar = ouvirJanelas(pintar);
    return () => { parar(); definirDocJanela('', ''); document.title = antes; };
  }, [arquivo.ficha.id, nomeDoc]);
  useEffect(() => { cxRef.current.setStatus((st) => ({ ...(st || {}), exibir: JSON.stringify(ex) })); }, [ex]);
  useEffect(() => { if (!ed) return undefined; let des = null, vivo = true; import('./blocoDoc.js').then((B) => { if (vivo) des = B.ligarBloco(ed.view, { aoAviso: (t) => cxRef.current.avisar(t, { ic: 'info' }) }); }); return () => { vivo = false; if (des) des(); }; }, [ed]); /* v0.6.161: Alt + arrastar = bloco */
  useEffect(() => { if (!ed) return undefined; let des = null, vivo = true; import('./arrastarTabela.js').then((T) => { if (vivo) des = T.ligarArrastarTabela(ed.view, { podeEditar: () => ed.view.editable, aviso: (t) => cxRef.current.avisar(t, { ic: 'info' }), comDedo: noDedo }); }).catch(() => null); return () => { vivo = false; if (des) des(); }; }, [ed]); /* v0.6.275: arrastar a borda da tabela */ /* a faixa acende o modo de agora */
  /* v0.6.160 (0.7.8b): Estrutura de Tópicos: liga os níveis no editor e mostra a aba Estrutura de Tópicos */
  const topicosAntes = useRef(false);
  useEffect(() => {
    const e = edRef.current, on = ex.modo === 'topicos';
    if (e && on !== topicosAntes.current) { e.comando(on ? 'topicos.ligar' : 'topicos.desligar'); topicosAntes.current = on; }
    if (cxRef.current.setContexto) cxRef.current.setContexto({ ...(cxRef.current.contexto || {}), topicosDoc: on, desenvolvedor: lerDev() }); /* o setContexto do app recebe o objeto inteiro */
  }, [ex.modo, ed]);
  /* v0.6.160: Shift+F5 volta aos últimos lugares em que se mexeu (os três últimos, como o Word) */
  /* v0.6.174 (0.8.2c, fecha o L-83): os 4 últimos lugares do Shift+F5 ficam guardados neste aparelho; ao abrir de novo, o Shift+F5 volta aonde você parou, como no Word */
  const CHAVE_LUGARES = 'vertice-lugares:' + arquivo.ficha.id;
  const lugaresEdicao = useRef((() => { try { const l = JSON.parse(localStorage.getItem(CHAVE_LUGARES) || '[]'); return Array.isArray(l) ? l.filter((x) => Number.isInteger(x) && x >= 0).slice(0, 4) : []; } catch { return []; } })()), voltaK = useRef(0);
  const rolagemAntes = useRef(null);
  useEffect(() => { const a = area.current; if (!a) return; if (ex.vista) { if (rolagemAntes.current == null) rolagemAntes.current = a.scrollTop; a.scrollTop = 0; } else if (rolagemAntes.current != null) { a.scrollTop = rolagemAntes.current; rolagemAntes.current = null; } }, [ex.vista]); /* Várias Páginas e Lado a Lado ficam no alto da área */
  const area = useRef(null);
  const ultimo = useRef(c && c.corpo);
  const ultimasPartes = useRef(c && c.partes); /* v0.6.110: desfazer só das Propriedades troca as partes sem mexer no texto */
  const campoWord = useRef(null);
  const edRef = useRef(null);
  const cxRef = useRef(cx); cxRef.current = cx;
  /* v0.6.208: a gravação de macro (o nome aparece na barra de baixo) e o que as macros usam do Documento */
  const [grav, setGrav] = useState(null), gravRef = useRef(null), macroApi = useRef(null);
  macroApi.current = { gravRef, setGrav, setJanela: (j) => setJanela(j), aviso: (t) => cxRef.current.avisar(t, { ic: 'info' }), executar: (id) => cxRef.current.executar(id), view: () => edRef.current && edRef.current.view };
  useEffect(() => ouvirTeclado({ get gravRef() { return macroApi.current.gravRef; }, executar: (id) => macroApi.current.executar(id), aviso: (t) => macroApi.current.aviso(t), view: () => macroApi.current.view() }), []);
  useEffect(() => (ed && grav ? ouvirGravacao(ed.view.dom, macroApi.current) : undefined), [ed, !!grav]); // eslint-disable-line react-hooks/exhaustive-deps
  const conteudoRef = useRef(c); conteudoRef.current = c; /* v0.6.147: as versões guardadas no documento */
  /* v0.6.162 (0.7.9): a Mala Direta do documento (conteudo.mala): a faixa sabe os campos e os registros */
  const mala = c.mala || null;
  useEffect(() => {
    import('./malaEstado.js').then((E) => import('./malaDireta.js').then((M) => { E.definirMalaFaixa(mala ? mala.campos : [], mala ? M.registrosAtivos(mala).map((r) => String(r.rec[mala.campos[0]] || '').slice(0, 30) || 'Registro ' + (r.i + 1)) : []); cxRef.current.setStatus((st) => ({ ...(st || {}), mala: mala ? [mala.campos.length, mala.linhas.length, mala.ver, mala.registro, mala.realcar, (mala.fora || []).length, JSON.stringify(mala.filtro || [])].join() : '' })); }));
  }, [mala]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!ed) return; const m = cx.numerais || 'arabe'; if (m === 'arabe' && !ed.__numerais) return; ed.__numerais = m; import('./numeraisDoc.js').then((N) => N.ligarNumerais(ed.view, m)); }, [ed, cx.numerais]); /* v0.6.169 (0.8.1a): Opções › Numerais */
  useEffect(() => { if (!ed) return; if (!(mala && mala.realcar) && !ed.__realce) return; ed.__realce = !!(mala && mala.realcar); import('./malaDoc.js').then((D) => D.ligarRealce(ed, ed.__realce)); }, [ed, mala && mala.realcar]); // eslint-disable-line react-hooks/exhaustive-deps
  const apiMala = () => ({ destravar,
    ed: edRef.current, banco: cxRef.current.banco, nome: arquivo.ficha.nome || 'Documento', mala: () => conteudoRef.current.mala || null,
    gravarMala: (m, rot) => { cxRef.current.aplicar({ 'conteudo.mala': m }, rot); conteudoRef.current = { ...conteudoRef.current, mala: m }; import('./malaDoc.js').then((D) => m && D.aplicarPrevia(edRef.current, m)); },
    gravar: (m, rot) => { cxRef.current.aplicar({ 'conteudo.mala': m }, rot); conteudoRef.current = { ...conteudoRef.current, mala: m }; },
    janela: (sub, dados) => setJanela({ tipo: 'mala', sub, dados, k: Date.now() }),
    acao: (id, v) => import('./malaDoc.js').then((D) => D.acaoMala(id, v, apiMala())),
    avisar: (t) => cxRef.current.avisar(t, { ic: 'info' }),
    criarDoc: (nome, conteudo, aviso) => cxRef.current.criarCom('docx', nome, conteudo, aviso),
    aplicarConteudo: (mud, rot) => { cxRef.current.aplicar(mud, rot); if (mud['conteudo.mala'] !== undefined) conteudoRef.current = { ...conteudoRef.current, mala: mud['conteudo.mala'] }; },
    conteudoCom: (miolo) => ({ v: 1, partes: edRef.current.partes(), corpo: malaDocRef.current.corpoCom(edRef.current, miolo) }),
    trocarCorpo: (miolo, m, rot) => { const corpo = malaDocRef.current.corpoCom(edRef.current, miolo); cxRef.current.aplicar({ 'conteudo.corpo': corpo, 'conteudo.mala': m }, rot); conteudoRef.current = { ...conteudoRef.current, mala: m }; },
    envelopeNoComeco: (miolo) => cxRef.current.aplicar({ 'conteudo.corpo': malaDocRef.current.corpoComAntes(edRef.current, miolo) }, 'Adicionar Envelope ao Documento'),
  });
  const malaDocRef = useRef(null); /* v0.6.164: o malaDoc.js já carregado (as janelas de envelope e etiqueta usam) */
  const [falha, setFalha] = useState(null); if (falha) throw falha; /* quem mostra o aviso é ui/protecao.jsx */
  const versaoFeita = useRef(false), copiaFeita = useRef(false); /* v0.6.170: a cópia de como estava ao abrir (Recuperar Documentos Não Salvos) */
  const fichaRef = useRef(arquivo.ficha); fichaRef.current = arquivo.ficha;

  /* documento criado antes da v0.6.104 ({ blocos }): vira um documento do Word, com o texto que houver em parágrafos */
  useEffect(() => { if (!novo) cx.aplicar({ conteudo: documentoDeAntigo(c) }, 'Documento do Word', undefined, { limparHistorico: true }); }, [novo]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!novo || !alvo.current) return undefined;
    let vivo = true, e = null;
    import('./editor.js').then((m) => Promise.all([m.prepararFormas(c), import('./fontesDoc.js').then((F) => F.prepararFontes(c)), import('./aquecer.js')]).then(([, , A]) => A.aquecer(m.criarEditor, alvo.current, c, () => vivo && !!alvo.current)).then((prontas) => [m, prontas])).then(([m, prontas]) => { /* v0.6.143 (Grok 7): as letras de mesmas medidas, quando faltam no aparelho */ /* v0.6.134: as formas do Word (geometria) antes de desenhar */
      if (!vivo) return;
      e = m.criarEditor(alvo.current, c, { prontas, /* v0.6.262: já medido aos poucos */
        aoMudar: (corpo, partes, rotulo) => {
          try { const u = edRef.current && edRef.current.ultimaEdicao(), h = u != null ? u : edRef.current && edRef.current.view.state.selection.head /* v0.6.230 (Grok 160.14): onde foi a mudança, não onde o cursor está quando ela é gravada */, l = lugaresEdicao.current; if (h != null && !(l.length && Math.abs(l[0] - h) < 25)) { l.unshift(h); l.length = Math.min(l.length, 4); } voltaK.current = 0; try { localStorage.setItem(CHAVE_LUGARES, JSON.stringify(l)); } catch { /* sem espaço */ } } catch { /* sem editor */ } /* v0.6.160: Shift+F5; v0.6.174: guardado */
          /* v0.6.147: antes da primeira mudança desta vez, uma versão automática do que estava (no máximo uma a cada 10 minutos) */
          const cc = conteudoRef.current, vs = !versaoFeita.current && precisaAuto(cc.versoes) ? comVersao(cc.versoes, novaVersao({ corpo: ultimo.current, partes: ultimasPartes.current }, { por: (cxRef.current.eu && cxRef.current.eu().nome) || '', auto: true })) : null;
          versaoFeita.current = true;
          if (!copiaFeita.current && !cxRef.current.travado) { copiaFeita.current = true; /* a janela só para ver não guarda cópia */ const f = fichaRef.current; if (corpoTemConteudo(ultimo.current)) guardarCopia({ arq: f.id, nome: f.nome || 'Documento', conteudo: { v: 1, corpo: ultimo.current, partes: ultimasPartes.current } }); }
          ultimo.current = corpo; if (partes) ultimasPartes.current = partes;
          cxRef.current.aplicar({ 'conteudo.corpo': corpo, ...(partes ? { 'conteudo.partes': partes } : {}), ...(vs ? { 'conteudo.versoes': vs } : {}) }, rotulo || 'Texto');
        },
        podeEditar: () => !cxRef.current.travado && cxRef.current.pode('planilha.editar') && !iaRef.current, /* v0.6.170: na Leitura Avançada o texto fica só para ler, como no Word */
        aoFolhas: (info) => { setN(info.paginas); setPagAtual(info.pagina || 1); if (exRef.current.regua) setTique((t) => t + 1); /* v0.6.159: a Régua acompanha o parágrafo do cursor */ setGeo(info.geo); setLc((info.linhasCol || '') + numLinhasAssin(edRef.current, info.paginas)); /* v0.6.157: os Números de Linha mudam com o texto */ cxRef.current.setStatus({ documento: { ...info, zoomPct: Math.round(escalaRef.current * 100), modo: exRef.current.modo, foco: !!exRef.current.foco, leitura: !!exRef.current.leitura, gravando: gravRef.current ? gravRef.current.nome : null } }); /* v0.6.203: o zoom e o modo na barra de baixo */ if (cxRef.current.setContexto) cxRef.current.setContexto({ tabelaDoc: !!info.naTabela, cabecalhoDoc: !!info.cabecalho, topicosDoc: exRef.current.modo === 'topicos', leituraDoc: !!iaRef.current, /* v0.6.170 */ imagemDoc: !!info.imagem && !info.forma && !info.grafico && !info.smartart && !info.tinta, /* v0.6.168: a tinta não tem Formato da Imagem */ formaDoc: !!info.forma, graficoDoc: !!info.grafico, smartArtDoc: !!info.smartart, equacaoDoc: !!info.equacao, desenvolvedor: lerDev() }); /* v0.6.165 */ }, /* v0.6.126: a aba Cabeçalho e Rodapé */
        aoAtalho: (id) => cxRef.current.executar(id),
        aoAviso: (t) => cxRef.current.avisar(t, { ic: 'info' }), aoDestravar: (f) => import('../ui/senhaArquivo.jsx').then((S) => S.destravar(f, cxRef.current)), aoPerguntar: (o) => (cxRef.current.perguntar ? cxRef.current.perguntar(o) : null), /* v0.6.206: Salvar como Novo Conjunto */
        aoJanela: (tipo, dados) => (tipo === 'painelSelecao' ? setPainelSel((x) => !x) : tipo === 'painelTransferencia' ? setPainelDir((x) => (x && x.tipo === 'transferencia' ? null : { tipo: 'transferencia', k: Date.now() })) : /* v0.6.154 */ tipo === 'painelEstilos' ? setPainelDir((x) => (x && x.tipo === 'estilos' ? null : { tipo: 'estilos', k: Date.now() })) : /* v0.6.156 */ tipo === 'painelRevisao' ? setPainelRev((x) => !x) : tipo === 'painelEditor' ? setPainelDir((x) => (x && x.tipo === 'editor' ? null : { tipo: 'editor', k: Date.now() })) : tipo === 'painelSinonimos' ? setPainelDir({ tipo: 'sinonimos', dados, k: Date.now() }) : setJanela({ tipo, dados, k: Date.now() })), /* v0.6.145: o Painel de Revisão; v0.6.146: Editor e Sinônimos */
        autor: () => { const q = cxRef.current.eu ? cxRef.current.eu() : null; return (q && q.nome) || 'Autor'; }, guardarNome: guardarNomeDoAparelho, /* v0.6.144: quem comenta */
      });
      e.vao = m.VAO;
      edRef.current = e;
      if (e.revisao) { let vb = null, vl = null; const ver = () => { const nb = e.revisao.mostrar() && e.revisao.lista().some((x) => x.pos !== Infinity), nl = e.revisao.vista() === 'lista' && e.revisao.mostrar(); if (nb !== vb) { vb = nb; setBaloes(nb); } if (nl !== vl) { vl = nl; setComLista(nl); } /* v0.6.287: só quando muda (era a cada letra) */ }; ver(); e.revisao.ouvir(ver); } /* v0.6.213: Lista = painel ao lado */
      setEd(e);
      if (!cxRef.current.cel && !cxRef.current.travado && cxRef.current.pode('planilha.editar')) /* v0.6.285: todo documento aberto já recebe o teclado, como no Word (antes, só o em branco) */ { let n = 0; const por = () => { if (!vivo || e.view.isDestroyed || document.activeElement !== document.body) return; if (e.view.dom.offsetParent) e.view.focus(); else if (n++ < 20) setTimeout(por, 60); }; setTimeout(por, 60); } /* v0.6.229: documento em branco abre com o cursor, como no Word (no celular não, para o teclado não subir sozinho) */
    }).catch((er) => { if (vivo) setFalha(er || new Error('o documento não abriu')); }); /* v0.6.257 (D-136): antes ficava "Abrindo o documento..." para sempre */
    return () => { vivo = false; if (e) { e.descarregar(); e.destruir(); } edRef.current = null; };
  }, [novo, arquivo.ficha.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* o corpo mudou por fora (desfazer do app, linha do tempo, outra aba): o editor recebe o novo */
  useEffect(() => {
    if (!ed || !novo || (c.corpo === ultimo.current && c.partes === ultimasPartes.current)) return;
    ultimo.current = c.corpo; ultimasPartes.current = c.partes; ed.trocar(c.corpo, c.partes);
  }, [ed, novo, c && c.corpo, c && c.partes]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (ed) ed.view.setProps({}); }, [ed, cx.travado, !!ia]);
  const histVindo = useRef(null); useEffect(() => { const h = histVindo.current; if (ed && h && !cx.travado) { histVindo.current = null; ed.trazerHistorico(h); } }, [ed, cx.travado, c && c.corpo]); /* v0.6.291: o Desfazer veio junto da outra janela */
  /* v0.6.174 (0.8.2c): na janela só para ver (a da Nova Janela ou outra aba), clicar no texto passa a edição para esta janela, como no
     Word, onde as duas editam; a outra grava o que faltava, fica só para ver e acompanha. O cursor vai para onde foi o clique. */
  const cliqueRef = useRef(null);
  useEffect(() => {
    const el = area.current;
    if (!el || !cx.travado || cx.travado.motivo !== 'outraAba' || !cxRef.current.editarAqui) return undefined;
    const clique = (ev) => { if (ev.button !== 0 || !ev.target.closest || !ev.target.closest('.dc-texto') || !emJanelasDoMesmo()) return; el.removeEventListener('pointerdown', clique); cliqueRef.current = { x: ev.clientX, y: ev.clientY }; tomada.cursor = true; setTimeout(() => { tomada.cursor = false; }, 4000); (cxRef.current.tomar || cxRef.current.editarAqui)(true); };
    el.addEventListener('pointerdown', clique);
    return () => el.removeEventListener('pointerdown', clique);
  }, [cx.travado, ed]);
  useEffect(() => {
    const c = cliqueRef.current;
    if (cx.travado || !c || !ed) return;
    cliqueRef.current = null;
    import('prosemirror-state').then(({ TextSelection }) => { let n = 0; const por = () => { const v = edRef.current && edRef.current.view; if (!v || v.isDestroyed) { tomada.cursor = false; return; } if (!v.editable && n++ < 20) { setTimeout(por, 60); return; } const p = v.posAtCoords({ left: c.x, top: c.y }); if (p) v.dispatch(v.state.tr.setSelection(TextSelection.create(v.state.doc, p.pos))); v.focus(); tomada.cursor = false; }; setTimeout(por, 60); }); /* espera o texto ficar editável antes de pôr o cursor */
  }, [cx.travado, ed]);

  useEffect(() => {
    const exportar = async (senha) => {
      if (edRef.current) edRef.current.descarregar();
      const atual = edRef.current ? { ...c, partes: edRef.current.partes(), corpo: edRef.current.corpo() } : c;
      let bytes = await docxDoConteudo(atual); if (senha) bytes = await (await import('../nucleo/cofre.js')).fecharCofre(bytes, senha); /* v0.6.248 */
      baixar(new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }), String(arquivo.ficha.nome || 'documento').replace(/[\\/:*?"<>|]/g, '_') + '.docx');
      if (senha) { cxRef.current.avisar('Word com senha pronto. Só abre com a senha que você escolheu.', { ic: 'cadeado' }); return; }
      cxRef.current.avisar(c.comSenha ? 'Documento salvo como Word (.docx), sem senha. O arquivo de origem tinha: use Salvar com Senha para pôr uma.' : 'Documento salvo como Word (.docx). O que o Vértice ainda não edita foi junto, como veio.', { ic: 'check', longo: !!c.comSenha });
    };
    cx.registrarEditor({
      historico: { levar: () => (edRef.current ? edRef.current.levarHistorico() : null), trazer: (h) => { histVindo.current = h; } }, /* v0.6.291 */
      irA: (o) => { if (o.texto && o.q) setJanela({ tipo: 'localizar', dados: { substituir: false, q: o.q }, k: Date.now() }); }, /* v0.6.282 */
      trata: (id) => {
        if (acaoMacro(id, macroApi.current)) return true;
        if (id === 'ferramentas.personalizarFaixa') { import('../ui/faixaPessoal.js').then((F) => setJanela({ tipo: 'faixa', dados: { cfg: F.lerFaixa() }, k: Date.now() })); return true; } /* v0.6.209 (0.8.13c) */ /* v0.6.208: grava o comando (se estiver gravando) e trata os de Macros */
        if (id === 'arquivo.exportarWord') { exportar(); return true; }
        if (id === 'arquivo.salvarSenha') { import('../ui/senhaArquivo.jsx').then((S) => cxRef.current.perguntar({ Componente: S.JanelaSalvarSenha, props: { oque: 'o documento', programa: 'Word', aoSalvar: exportar } })); return true; }
        if (id.startsWith('arquivo.exportarImagemDoc')) { const e = edRef.current; if (!e) return true; e.descarregar(); const todas = id.endsWith('|todas'); cxRef.current.avisar(todas ? 'Preparando as imagens das páginas…' : 'Preparando a imagem da página…', { ic: 'info' }); import('./exportarImagemDoc.js').then((M) => M.exportarImagens(e, { todas, pagina: pagRef.current, nome: arquivo.ficha.nome })).then((n) => cxRef.current.avisar(n > 1 ? `${n} páginas salvas como PNG (num .zip).` : 'Página salva como imagem PNG.', { ic: 'check' })).catch(() => cxRef.current.avisar('Não deu para montar a imagem da página.', { ic: 'aviso' })); return true; } /* v0.6.209 (0.8.13c) */
        if (IA_IDS.has(id.split('|')[0])) { setIa((o) => { const n = acaoLeitura(id, o, lerEscolhas()); if (n) guardarEscolhas(n); return n; }); return true; } /* v0.6.170 (0.8.1b) */
        if (id === 'arquivo.recuperarNaoSalvos') { setJanela({ tipo: 'recuperar', k: Date.now() }); return true; }
        if (/^exibir\.(novaJanela|organizarTudo|alternarJanelas)/.test(id)) { if (id === 'exibir.novaJanela' && edRef.current) edRef.current.descarregar(); return comandoDeJanela(id, cxRef.current.avisar); }
        if (id === 'arquivo.camposCwork') { setPainelDir((x) => (x && x.tipo === 'campos' ? null : { tipo: 'campos', k: Date.now() })); return true; } /* v0.6.149 */
        /* v0.6.110 (0.7.0f): Arquivo › Abrir do Word (cópia como documento novo) e Informações e Propriedades */
        if (id === 'arquivo.abrirWord') { if (campoWord.current) campoWord.current.click(); return true; }
        if (id === 'arquivo.novoModelo' || id === 'arquivo.modelosPessoais') { import('./modelosDoc.js').then((M) => setJanela({ tipo: 'modelos', dados: { prontos: M.MODELOS_PRONTOS.map(({ k, nome, dica }) => ({ k, nome, dica })), pessoais: M.modelosPessoais().map(({ id: i, nome, quando }) => ({ id: i, nome, quando })), aba: id === 'arquivo.modelosPessoais' ? 'pessoais' : 'todos' }, k: Date.now() })); return true; } /* v0.6.157 (0.7.7d): Modelos */
        if (id === 'arquivo.novoPagina') { import('./modelosDoc.js').then((M) => setJanela({ tipo: 'novo', dados: { prontos: M.MODELOS_PRONTOS.map(({ k, nome, dica }) => ({ k, nome, dica })), pessoais: M.modelosPessoais().map(({ id: i, nome, quando }) => ({ id: i, nome, quando })) }, k: Date.now() })); return true; } /* v0.6.214 (0.8.15b): Arquivo › Novo, como no Word */
        if (id === 'ferramentas.opcoesDoc' || id.startsWith('ferramentas.opcoesDoc|')) { import('./ortografiaVista.js').then((O) => { const l = (x) => !!(cxRef.current.ligado && cxRef.current.ligado(x)); const q = loginDoCwork() && cxRef.current.eu ? cxRef.current.eu() : null; setJanela({ tipo: 'opcoesDoc', dados: { cat: id.split('|')[1], nome: nomeDoAparelho() || '', login: q && q.nome ? q.nome : '', lig: { regua: !!exRef.current.regua, grade: !!exRef.current.grade, marcas: l('exibir.marcas'), areaEscura: l('exibir.areaEscura'), ortografia: O.ortografiaLigada() } }, k: Date.now() }); }); return true; } /* v0.6.214: Arquivo › Opções */
        if (id === 'arquivo.salvarModelo') { setJanela({ tipo: 'salvarModelo', dados: { nome: arquivo.ficha.nome || 'Modelo' }, k: Date.now() }); return true; }
        if (id === 'arquivo.informacoes') {
          const e = edRef.current;
          if (!e) return true;
          e.descarregar();
          setJanela({ tipo: 'info', dados: { est: e.estatisticas(), props: lerPropriedades(e.partes()) }, k: Date.now() });
          return true;
        }
        /* v0.6.106: imprimir e PDF com as mesmas folhas da tela; o PDF sai pela janela de imprimir ("Salvar como PDF") */
        if (id === 'arquivo.imprimir' || id === 'arquivo.exportarPDF') {
          const e = edRef.current;
          if (!e) return true;
          if (id === 'arquivo.exportarPDF') cxRef.current.avisar('Na janela de imprimir, em "Destino", escolha "Salvar como PDF".', { ic: 'pdf' });
          if (e.titulosEscondidos()) cxRef.current.avisar('Há títulos recolhidos: o texto escondido não sai, como no Word. Para sair tudo, botão direito num título › Expandir Todos os Títulos.', { ic: 'info', longo: true }); /* v0.6.236 */
          /* v0.6.147 (W006): Imprimir Marcações ligado sai como está na tela, com uma folha dos comentários no fim; desligado sai o texto final */
          const marc = lerImpMarc(), m0 = e.alteracoes ? e.alteracoes.modo() : null;
          if (!marc && e.alteracoes && m0 !== 'nenhuma') e.alteracoes.definirModo('nenhuma');
          const f = e.folhasParaImprimir();
          if (!marc && e.alteracoes && m0 !== 'nenhuma') e.alteracoes.definirModo(m0);
          const coms = marc && e.revisao ? e.revisao.lista().filter((x) => x.pos !== Infinity) : [];
          if (coms.length) {
            janelasVer().then((M) => {
              const d = e.view.state.doc, trecho = (x) => { const a = x.ancora; try { return a.ini != null && a.fim != null ? d.textBetween(a.ini + 1, a.fim, ' ', '') : ''; } catch { return ''; } };
              for (const pg of M.folhasDeComentarios(document, coms.map((x) => ({ ...x, trecho: trecho(x) })), f)) f.raiz.appendChild(pg);
              imprimirFolhas({ ...f, folhas: f.folhas + 1 }, arquivo.ficha.nome || 'Documento');
            });
            return true;
          }
          imprimirFolhas(f, arquivo.ficha.nome || 'Documento');
          return true;
        }
        if (id === 'arquivo.imprimirMarcacoes') { try { localStorage.setItem('efcdocs-imprimir-marcacoes', lerImpMarc() ? '0' : '1'); } catch { /* sem guardar */ } cxRef.current.avisar(lerImpMarc() ? 'Imprimir Marcações ligado: a impressão sai com as alterações e os comentários.' : 'Imprimir Marcações desligado: a impressão sai com o texto final, sem marcas.', { ic: 'info' }); if (edRef.current) edRef.current.view.dispatch(edRef.current.view.state.tr); return true; }
        if (id === 'arquivo.historicoVersoes') { setPainelDir((x) => (x && x.tipo === 'versoes' ? null : { tipo: 'versoes', k: Date.now() })); return true; }
        if (id === 'revisao.comparar' || id === 'revisao.combinar') { setJanela({ tipo: 'comparar', dados: { modo: id === 'revisao.combinar' ? 'combinar' : 'comparar', versoes: conteudoRef.current.versoes || [], autor: (cxRef.current.eu && cxRef.current.eu().nome) || '' }, k: Date.now() }); return true; }
        if (id === 'arquivo.salvar') { if (edRef.current) edRef.current.descarregar(); return false; }
        /* zoom: 'exibir.zoom|100', 'exibir.zoom|pagina', 'exibir.zoom|largura', 'exibir.zoom|mais', 'exibir.zoom|menos' */
        if (id === 'exibir.desenvolvedor') { try { localStorage.setItem('efcdocs-desenvolvedor', lerDev() ? '0' : '1'); } catch { /* sem guardar */ } if (edRef.current) edRef.current.view.dispatch(edRef.current.view.state.tr); return true; } /* v0.6.140: a aba Desenvolvedor, ligada uma vez (fica neste aparelho) */
        if (/^exibir\.(zoom|umaPagina|larguraPagina|ampliar|reduzir)/.test(id) && exRef.current.vista === 'varias') mudarEx({ vista: null }); /* v0.6.159: o zoom de uma folha sai do Várias Páginas */
        if (EXIBIR_IDS.has(id)) { if (id === 'exibir.alternarModos' && document.body.dataset.theme !== 'dark' && !exRef.current.folhaEscura) { cxRef.current.avisar('Alternar Modos vale com o tema escuro: a folha fica escura e a letra clara (só na tela). Ligue o tema escuro no botão da lua, em cima.', { ic: 'info' }); return true; } mudarEx((o) => acaoExibir(id, o)); return true; } /* v0.6.159 (0.7.8a); v0.6.213: Alternar Modos, como no Word, só no tema escuro */
        if (JANELA_IDS.has(id)) { acaoJanela(id); return true; } /* v0.6.161 (0.7.8c) */
        if (id.startsWith('mala.')) { const [b, ...vv] = id.split('|'); if (edRef.current) edRef.current.descarregar(); import('./malaDoc.js').then((D) => { malaDocRef.current = D; D.acaoMala(b, vv.join('|'), apiMala()); }); return true; } /* v0.6.162 a v0.6.164 (0.7.9) */
        if (id === 'revisao.acessibilidade') { setPainelDir((x) => (x && x.tipo === 'acessibilidade' ? null : { tipo: 'acessibilidade', k: Date.now() })); return true; }
        if (id === 'arquivo.inspecionar' || id === 'arquivo.compatibilidade') { if (edRef.current) edRef.current.descarregar(); setJanela({ tipo: id === 'arquivo.inspecionar' ? 'inspecionar' : 'compatibilidade', k: Date.now() }); return true; }
        if (id === 'editar.voltarEdicao') { if (edRef.current) edRef.current.descarregar(); const l = lugaresEdicao.current, e = edRef.current; if (!e || !l.length) { cxRef.current.avisar('Ainda não há onde voltar: o Shift+F5 volta aos últimos lugares em que você mexeu.', { ic: 'info' }); return true; } if (!voltaK.current && l.length > 1 && Math.abs(l[0] - e.view.state.selection.head) < 3) voltaK.current = 1; /* já está na última: vai para a de antes, como o Word */ const p = Math.min(l[voltaK.current % l.length], e.view.state.doc.content.size); voltaK.current++; import('./vistasDoc.jsx').then((m) => m.irParaPosicao(e, p)); return true; } /* v0.6.160 */
        if (id === 'exibir.zoom100') { setZoom(100); return true; }
        if (id === 'exibir.umaPagina') { setZoom('pagina'); return true; }
        if (id === 'exibir.ampliar' || id === 'exibir.reduzir') { const atual = Math.round(escalaRef.current * 100); setZoom(id === 'exibir.ampliar' ? (ZOOMS.find((z) => z > atual) || 500) : ([...ZOOMS].reverse().find((z) => z < atual) || 10)); return true; }
        if (id === 'exibir.larguraPagina') { setZoom('largura'); return true; }
        if (id.startsWith('exibir.zoom')) {
          const v = id.split('|')[1] || 'mais', atual = Math.round(escalaRef.current * 100);
          setZoom(v === 'mais' ? (ZOOMS.find((z) => z > atual) || 500) : v === 'menos' ? ([...ZOOMS].reverse().find((z) => z < atual) || 10) : /^\d+$/.test(v) ? Number(v) : v);
          return true;
        }
        return edRef.current ? edRef.current.comando(id) : false;
      },
      ligado: (id) => {
        if (IA_IDS.has(id) || /^valor\.(largura|cor|foco)Leitura$/.test(id)) return ligadoLeitura(id, iaRef.current); /* v0.6.170 */
        if (id === 'valor.janelaAtual') return minhaJanela().id;
        if (id === 'valor.zoomDoc') return typeof zoomRef.current === 'number' ? String(zoomRef.current) : zoomRef.current;
        if (EXIBIR_IDS.has(id)) return exibirLigado(id, exRef.current); /* v0.6.159 */
        if (id === 'mala.realcar' || id === 'mala.visualizar' || id === 'valor.registroMala') { const m = conteudoRef.current.mala; return id === 'valor.registroMala' ? (m && m.ver ? String(m.registro || 1) : '') : !!(m && (id === 'mala.realcar' ? m.realcar : m.ver)); } /* v0.6.162 */
        if (JANELA_IDS.has(id)) { const w = jwRef.current; return id === 'revisao.lerVoz' ? w.voz : id === 'exibir.dividir' ? !!w.divisao : id === 'exibir.verLadoALado' ? !!w.lado : id === 'exibir.rolagemSincronizada' ? !!(w.lado && w.lado.sinc) : false; } /* v0.6.161 */
        if (id === 'revisao.acessibilidade') return !!(painelDirRef.current && painelDirRef.current.tipo === 'acessibilidade');
        if (id === 'exibir.umaPagina') return zoomRef.current === 'pagina';
        if (id === 'exibir.desenvolvedor') return lerDev();
        if (id === 'exibir.larguraPagina') return zoomRef.current === 'largura';
        if (id === 'revisao.painel') return painelRevRef.current; /* v0.6.145 */
        if (id === 'arquivo.imprimirMarcacoes') return lerImpMarc(); /* v0.6.147 */
        if (id === 'arquivo.historicoVersoes') return !!(painelDirRef.current && painelDirRef.current.tipo === 'versoes');
        if (id === 'revisao.ortografia' || id === 'revisao.editor') return !!(painelDirRef.current && painelDirRef.current.tipo === 'editor'); /* v0.6.146 */
        if (id === 'estilos.painel') return !!(painelDirRef.current && painelDirRef.current.tipo === 'estilos'); /* v0.6.156 */
        if (id === 'editar.painelTransferencia') return !!(painelDirRef.current && painelDirRef.current.tipo === 'transferencia'); /* v0.6.154 */
        if (id === 'revisao.sinonimos') return !!(painelDirRef.current && painelDirRef.current.tipo === 'sinonimos');
        return edRef.current ? edRef.current.ligado(id) : undefined;
      },
    });
    const solta = antesDeSair(arquivo.ficha.id, () => { if (edRef.current) edRef.current.descarregar(); }); /* v0.6.229: sair pela lista ou pelo Voltar perdia o que foi digitado no último meio segundo */
    return () => { cx.registrarEditor(null); solta(); };
  }, [arquivo.ficha.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* celular e janela estreita: a folha inteira cabe na largura (como o Word no celular), sem rolar para o lado */
  useEffect(() => {
    const a = area.current;
    if (!a || !ed) return undefined;
    const ajustar = () => {
      const pag = ed.geometria.pag, cabe = (a.clientWidth - 24 - (baloes && !comLista && !cx.cel ? LARG_BALOES : 0) - (painelRev && !cx.cel ? LARG_PAINEL : 0) - (painelDir && !cx.cel ? LARG_PAINEL : 0)) / (((ed.geometria.papel && ed.geometria.papel.largura) || pag.largura) * PT); /* v0.6.139: a folha mais larga; v0.6.144: com os balões à direita */
      const e = ia ? (typeof zoom === 'number' ? zoom / 100 : 1) /* v0.6.178 (Grok 170.12): na Leitura Avançada a letra fica do tamanho de verdade (a coluna é que cabe na tela) */ : zoom === 'auto' ? Math.min(1, cabe) : zoom === 'largura' ? cabe : zoom === 'pagina' ? Math.min(cabe, (a.clientHeight - 44) / (pag.altura * PT)) : zoom / 100;
      setEscala(Math.min(5, Math.max(0.1, e)));
    };
    ajustar();
    const ro = new ResizeObserver(ajustar); ro.observe(a);
    return () => ro.disconnect();
  }, [ed, zoom, geo, baloes, comLista, cx.cel, painelRev, !!painelDir, !!ia]);
  const escalaRef = useRef(escala); escalaRef.current = escala;
  useEffect(() => { cxRef.current.setStatus((s) => (s && s.documento ? { ...s, documento: { ...s.documento, zoomPct: Math.round(escala * 100), modo: ex.modo, foco: !!ex.foco, leitura: !!ex.leitura, gravando: grav ? grav.nome : null, pausado: !!(grav && grav.pausado) } } : s)); }, [escala, ex.modo, ex.foco, ex.leitura, grav]); // eslint-disable-line react-hooks/exhaustive-deps
  const g = ed && ed.geometria;
  const alturaTotal = g ? (g.papel ? g.papel.altura : n * (g.pag.altura + ed.vao) - ed.vao) : 842; /* v0.6.139 */
  const larguraPapel = g ? (g.papel ? g.papel.largura : g.pag.largura) : 595;
  const raiz = g ? g.raiz || { left: g.pag.esq, top: g.topo, largura: g.largura } : null;
  const podeEditar = !cx.travado && cx.pode('planilha.editar');
  const fecharJanela = () => { setJanela(null); if (ed) ed.view.focus(); };
  /* v0.6.161 (0.7.8c): Exibir › Janela e Revisão › Ler em Voz Alta */
  const acaoJanela = (id) => {
    const w = jwRef.current, avisar = (t) => cxRef.current.avisar(t, { ic: 'info' });
    if (id === 'revisao.lerVoz') return mudarJw({ voz: !w.voz });
    if (id === 'exibir.dividir') return mudarJw({ divisao: w.divisao ? 0 : 0.45 });
    if (id === 'exibir.rolagemSincronizada') return w.lado ? mudarJw({ lado: { ...w.lado, sinc: !w.lado.sinc } }) : avisar('A Rolagem Sincronizada vale com o Exibir Lado a Lado ligado.');
    if (id === 'exibir.redefinirPosicao') { if (!w.lado && !w.divisao) return avisar('Redefinir Posição da Janela vale com o Exibir Lado a Lado (ou o Dividir) ligado.'); return mudarJw({ ...(w.lado ? { lado: { ...w.lado, fracao: 0.5 } } : {}), ...(w.divisao ? { divisao: 0.5 } : {}) }); }
    if (id === 'exibir.verLadoALado') {
      if (w.lado) return mudarJw({ lado: null });
      const vs = (conteudoRef.current.versoes || []).map((v) => ({ id: v.id, nome: 'Versão de ' + quandoVersao(v.em) + (v.motivo ? ' · ' + v.motivo : '') })).reverse();
      Promise.resolve(cxRef.current.banco ? cxRef.current.banco.fichas() : []).catch(() => []).then((fs) => setJanela({ tipo: 'ladoEscolher', dados: { docs: fs.filter((f) => f.tipo === 'docx' && f.status !== 'lixeira' && f.id !== arquivo.ficha.id).sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR')), versoes: vs }, k: Date.now() }));
    }
    return undefined;
  };
  const abrirLado = async (x) => {
    setJanela(null);
    try {
      let conteudo = null;
      if (x.tipo === 'ficha') { const r = await cx.banco.abrir(x.id); conteudo = r && r.conteudo; if (conteudo && !ehDocumentoNovo(conteudo)) conteudo = documentoDeAntigo(conteudo); }
      else if (x.tipo === 'versao') { const v = (c.versoes || []).find((y) => y.id === x.id); if (v) conteudo = { v: 1, ...conteudoDaVersao(v, { partes: ed.partes() }) }; }
      else { const f = await destravar(x.arquivo); if (!f) return; conteudo = await conteudoDoDocx(new Uint8Array(await f.arrayBuffer()), { nome: f.name }); }
      if (!conteudo) throw new Error('O documento não abriu.');
      mudarJw({ lado: { outro: { nome: x.nome || 'Documento', conteudo }, fracao: 0.5, sinc: true } });
    } catch (e) { cx.avisar('Não deu para abrir ao lado: ' + erroClaro(e, 'o arquivo está quebrado ou não é do Word.'), { ic: 'alerta' }); }
  };
  /* v0.6.126 (0.7.2a): duplo clique no alto (ou no pé) da folha abre o cabeçalho (ou rodapé) ali, como no Word; no texto, fecha.
     O clique no alto ou no pé não chega ao texto (senão o cursor pula e a tela rola antes do segundo clique) */
  const abriuCab = useRef(0);
  const zonaDoCabecalho = (ev, papel) => {
    const folha = [...papel.querySelectorAll('.dc-folha')].find((f) => { const r = f.getBoundingClientRect(); return ev.clientY >= r.top && ev.clientY <= r.bottom; });
    if (!folha || !g) return null;
    const k = Number(folha.getAttribute('data-folha')) - 1, dentro = (ev.clientY - folha.getBoundingClientRect().top) / escala / PT, fg = ed.folhaInfo(k).g;
    return { k, tipo: dentro < fg.topo ? 'header' : dentro > fg.pag.altura - fg.base ? 'footer' : null };
  };
  const cabecalhoNoClique = (ev) => {
    if (!ed || !podeEditar || ev.button !== 0 || ev.target.closest('.dc-cr-edicao') || exRef.current.modo !== 'impressao') return; /* v0.6.160: na Web, no Rascunho e nos Tópicos não há cabeçalho na tela */
    const z = zonaDoCabecalho(ev, ev.currentTarget);
    if (!z || !z.tipo) return;
    ev.preventDefault(); ev.stopPropagation();
    if (ev.detail >= 2) { abriuCab.current = Date.now(); ed.editarCabecalho(z.tipo, z.k); }
  };
  /* v0.6.229: clicar no branco da folha (margem ou embaixo do texto) põe o cursor no ponto mais perto, como no Word */
  const cursorNoBranco = (ev) => {
    if (!ed || ev.defaultPrevented || ev.button !== 0 || ed.editandoCabecalho() || ev.target !== ev.currentTarget) return; /* o branco é a própria folha: textos, objetos e botões têm o clique deles */
    ev.preventDefault();
    const v = ed.view, r = v.dom.getBoundingClientRect(), x = Math.max(r.left + 1, Math.min(r.right - 2, ev.clientX)), y = ev.clientY;
    const q = y >= r.bottom ? null : v.posAtCoords({ left: x, top: Math.max(r.top + 2, y) });
    import('prosemirror-state').then(({ TextSelection, Selection }) => { if (v.isDestroyed) return; v.dispatch(v.state.tr.setSelection(q ? TextSelection.near(v.state.doc.resolve(q.pos)) : Selection.findFrom(v.state.doc.resolve(v.state.doc.content.size), -1, true) || Selection.atEnd(v.state.doc))); v.focus(); });
  };
  const cabecalhoNoDuploClique = (ev) => {
    if (!ed || !podeEditar || ev.target.closest('.dc-cr-edicao') || Date.now() - abriuCab.current < 800 || exRef.current.modo !== 'impressao') return; /* v0.6.129: o duplo clique que acabou de abrir (a tela pode ter rolado até o cabeçalho) não fecha */
    const z = zonaDoCabecalho(ev, ev.currentTarget);
    if (!z) return;
    if (z.tipo && ed.editandoCabecalho() !== z.tipo) ed.editarCabecalho(z.tipo, z.k); /* toque duplo no celular */
    else if (!z.tipo && ed.editandoCabecalho()) ed.fecharCabecalho();
  };
  const destravar = async (f) => (await import('../ui/senhaArquivo.jsx')).destravar(f, cx); /* v0.6.248 e v0.6.252: com senha, pergunta */
  const lerWord = async (f) => {
    if (!f) return;
    try {
      f = await destravar(f); if (!f) return;
      const op = { nome: f.name }, novoC = await conteudoDoDocx(new Uint8Array(await f.arrayBuffer()), op); if (f.vtSenha) novoC.comSenha = true;
      cx.criarCom('docx', semExtensaoDoc(f.name), novoC, avisoDoWord(op)); /* v0.6.121 (S3): aviso curto, de uma linha, que some antes e não cobre a folha */
    } catch (e) { cx.avisar('Não deu para abrir: ' + erroClaro(e, 'o arquivo está quebrado ou não é do Word.'), { ic: 'aviso' }); }
  };
  /* v0.6.147 (W309, W310): Comparar e Combinar abrem um documento novo com as diferenças em alterações controladas */
  const fazerComparacao = async (v) => {
    setJanela(null);
    try {
      const [M, C] = await Promise.all([janelasVer(), import('./comparar.js')]);
      const a = await M.lerOrigem(v.original, { ed, conteudo: c, destravar }), b = a && await M.lerOrigem(v.revisado, { ed, conteudo: c, destravar }); if (!b) return; /* desistiu da senha */
      const data = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
      const r = v.modo === 'combinar' ? C.combinarDocumentos({ corpoA: a.corpo, partesA: a.partes, corpoB: b.corpo, partesB: b.partes, autor: v.rotulo, data, formato: v.formato !== false }) : C.compararDocumentos({ corpoA: a.corpo, partesA: a.partes, corpoB: b.corpo, partesB: b.partes, autor: v.rotulo, data, formato: v.formato !== false });
      const nome = (v.modo === 'combinar' ? 'Combinado - ' : 'Comparação - ') + M.nomeDaOrigem(v.original, arquivo.ficha.nome || 'Documento', c) + ' e ' + M.nomeDaOrigem(v.revisado, arquivo.ficha.nome || 'Documento', c);
      definirModoRev('todas'); /* o resultado abre com todas as marcações, como no Word */
      cx.criarCom('docx', nome.slice(0, 120), { v: 1, partes: r.partes, corpo: r.corpo }, (v.modo === 'combinar' ? 'Documentos combinados: "{nome}".' : 'Documentos comparados: "{nome}".') + (r.semMarca ? ` Atenção: ${r.semMarca === 1 ? 'uma tabela que mudou tem' : r.semMarca + ' tabelas que mudaram têm'} campos de formulário do Word entre as linhas e entrou sem marca. Confira à mão.`.replace(/têm(.*)entrou/, 'têm$1entraram') : ''));
    } catch (e) { cx.avisar('Não deu para comparar: ' + erroClaro(e, 'o arquivo está quebrado ou não é do Word.'), { ic: 'aviso' }); }
  };
  /* v0.6.201 (R52): o botão direito do Word; Shift + botão direito deixa o menu do navegador (ortografia) */
  const [temLig, setTemLig] = useState(false); useEffect(() => { if (ed) setTemLig(/\[vtc1\|/.test(JSON.stringify(c.corpo))); }, [ed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [menuDoc, setMenuDoc] = useState(null);
  const menuNoClique = (ev) => {
    if (ev.defaultPrevented || ev.shiftKey || !ed || cx.cel || !ed.view.dom.contains(ev.target)) return;
    ev.preventDefault();
    const x = ev.clientX, y = ev.clientY, alvoEl = ev.target;
    import('./contextoMenuDoc.js').then((M) => setMenuDoc({ x, y, ...M.prepararMenu(ed.view, x, y, alvoEl), k: Date.now() }));
  };
  const salvarVersao = (motivo) => { if (!ed) return; ed.descarregar(); cx.aplicar({ 'conteudo.versoes': comVersao(c.versoes, novaVersao({ corpo: ed.corpo(), partes: ed.partes() }, { por: (cx.eu && cx.eu().nome) || '', motivo })) }, 'Salvar versão'); cx.avisar('Versão salva.', { ic: 'check' }); };
  const restaurarVersao = (vv) => { if (!ed) return; ed.descarregar(); const vs = comVersao(c.versoes, novaVersao({ corpo: ed.corpo(), partes: ed.partes() }, { por: (cx.eu && cx.eu().nome) || '', motivo: 'Antes de restaurar a de ' + quandoVersao(vv.em) })); const cc = conteudoDaVersao(vv, { partes: ed.partes() }); cx.aplicar({ 'conteudo.corpo': cc.corpo, 'conteudo.partes': cc.partes, 'conteudo.versoes': vs }, 'Restaurar versão'); cx.avisar('Versão de ' + quandoVersao(vv.em) + ' restaurada. A de antes ficou guardada no histórico.', { ic: 'check' }); };
  const compararVersao = (vv) => fazerComparacao({ modo: 'comparar', original: { tipo: 'versao', id: vv.id }, revisado: { tipo: 'atual' }, rotulo: (cx.eu && cx.eu().nome) || 'Autor' });
  /** v0.6.159: vai para a página k (Várias Páginas, Lado a Lado e as Páginas do Painel de Navegação) */
  const irPagina = (k) => { import('./vistasDoc.jsx').then((m) => requestAnimationFrame(() => m.irParaPagina(edRef.current, area.current, k))); };
  /** v0.6.157: Novo a partir de Modelo: em branco, um dos prontos (POP, relatório, ata) ou um pessoal deste aparelho */
  const criarDoModelo = async (o) => {
    const M = await import('./modelosDoc.js'), { documentoEmBranco } = await import('./conteudo.js');
    if (o.tipo === 'pessoal') { const m = M.modelosPessoais().find((x) => String(x.id) === String(o.id)); if (m) cx.criarCom('docx', m.nome, JSON.parse(JSON.stringify(m.conteudo)), '"{nome}" criado a partir do modelo.'); return; }
    const c = documentoEmBranco();
    if (o.tipo === 'pronto') {
      const { lerCorpo } = await import('./docx/lerDocx.js'), p = M.MODELOS_PRONTOS.find((x) => x.k === o.k);
      if (p) { const blocos = lerCorpo('<w:document><w:body>' + p.corpo().join('') + '</w:body></w:document>').blocos; c.corpo = { ...c.corpo, blocos: [...blocos, c.corpo.blocos[c.corpo.blocos.length - 1]] }; }
      cx.criarCom('docx', p ? p.nome.replace(/ \(.*\)$/, '') : 'Documento', c, '"{nome}" criado a partir do modelo.'); return;
    }
    cx.criarCom('docx', 'Documento', c, '"{nome}" criado.');
  };
  const copiaVersao = (vv) => { const cc = conteudoDaVersao(vv, { partes: ed ? ed.partes() : c.partes }); cx.criarCom('docx', ((arquivo.ficha.nome || 'Documento') + ' (versão de ' + quandoVersao(vv.em) + ')').replace(/[/:]/g, '-').slice(0, 120), { v: 1, partes: cc.partes, corpo: cc.corpo }, 'Cópia da versão aberta: "{nome}".'); };
  const salvarProps = (valores) => {
    setJanela(null);
    const quem = arquivo.ficha.alteradoPor || '';
    if (ed && ed.gravarPartes((p) => comPropriedades(p, valores, { quem }), 'Propriedades')) cx.avisar('Propriedades salvas. Elas vão dentro do arquivo no Salvar como Word.', { ic: 'check' });
    if (ed) ed.view.focus();
  };
  return (
    <>
    {ed && temLig && <Suspense fallback={null}><BarraLigacoes ed={ed} cx={cx} id={arquivo.ficha.id} /></Suspense>}
    <div ref={area} className={'sup sup-docx dc-area' + (ex.folhaEscura ? ' folha-escura' : '') + ((painelRev || ex.nav) && !cx.cel ? ' com-painel-esq' : '') + (painelDir && !cx.cel ? ' com-painel-dir' : '') + ' modo-' + ex.modo + (ex.vista ? ' com-vista' : '') + (ex.regua && !cx.cel ? ' com-regua' : '') + (jw.divisao && !ex.vista ? ' com-divisao' : '') + (jw.lado ? ' com-lado' : '') + (jw.voz ? ' com-voz' : '')} style={{ ...(jw.divisao && !ex.vista ? { flex: 'none', height: ((1 - jw.divisao) * 100) + '%' } : {}), ...(jw.lado ? { marginRight: (jw.lado.fracao * 100) + '%' } : {}) }} data-documento data-modo-exibir={ex.modo}>
      {/* encolhe só o desenho (transform): as linhas quebram igual às do medidor, que mede sem encolher */}
      <div ref={molduraRef} onContextMenu={menuNoClique} className={'dc-moldura' + (baloes && !comLista && !cx.cel ? ' com-baloes' : '')} style={g ? { width: larguraPapel * PT * escala + (baloes && !comLista && !cx.cel ? LARG_BALOES : 0), height: alturaTotal * PT * escala } : undefined}>
      <div className="dc-papel" onMouseDownCapture={cabecalhoNoClique} onMouseDown={cursorNoBranco} onDoubleClick={cabecalhoNoDuploClique} style={g ? { width: larguraPapel * PT, height: alturaTotal * PT, transform: escala !== 1 ? `scale(${escala})` : undefined, transformOrigin: '0 0', '--dc-inv': String(1 / escala) } : { width: 794, height: 1123 }}>
        {ed && <Folhas ed={ed} n={n} geo={geo} lc={lc} grade={ex.grade} numerais={cx.numerais || 'arabe'} />}
        <div ref={alvo} data-dc-editor style={g ? { position: 'absolute', left: raiz.left * PT, top: raiz.top * PT, width: raiz.largura * PT } : { display: 'none' }} />
        {!ed && <div className="dc-carregando">Abrindo o documento...</div>}
      </div>
      {ed && baloes && !comLista && !cx.cel && <Suspense fallback={null}><PainelComentarios ed={ed} moldura={molduraRef.current} larguraPx={larguraPapel * PT * escala} podeComentar={!!(ed.podeComentar && ed.podeComentar())} /></Suspense>}
      </div>
      {ed && ex.vista && <Suspense fallback={null}><VistaPaginas ed={ed} modo={ex.vista} versao={geo + ':' + lc + ':' + n} aoAbrir={(k) => { mudarEx({ vista: null }); irPagina(k); }} /></Suspense>}
    </div>
    {ed && janela && janela.tipo === 'grafico' && <Suspense fallback={null}><JanelaGrafico key={janela.k} dados={janela.dados.dados} G={janela.dados.G} novo={janela.dados.novo} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando((janela.dados.novo ? 'inserir.grafico|' : 'graficoDoc.editarDados|') + v); }} /></Suspense>}
    {ed && janela && janela.tipo === 'icones' && <Suspense fallback={null}><JanelaIcones key={janela.k} I={janela.dados.I} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('inserir.icone|' + v); }} /></Suspense>}
    {ed && ex.regua && !cx.cel && !ex.vista && <Suspense fallback={null}><ReguaDoc ed={ed} area={area.current} pagina={pagAtual} versao={geo + ':' + lc + ':' + n + ':' + escala + ':' + ex.modo + ':' + tique} vertical={ex.modo === 'impressao'} /></Suspense>}
    {ed && ex.nav && <Suspense fallback={null}><PainelNavegacao ed={ed} versao={geo + ':' + lc + ':' + n} pagina={pagAtual} aoIrPagina={irPagina} aoFechar={() => mudarEx({ nav: false })} /></Suspense>}
    {ed && ex.leitura && <Suspense fallback={null}><ModoLeitura ed={ed} titulo={arquivo.ficha.nome || 'Documento'} aoFechar={() => { mudarEx({ leitura: false }); ed.view.focus(); }} /></Suspense>}
    {ed && ex.foco && <FocoDoc aoSair={() => mudarEx({ foco: false })} />}
    {ed && ia && <Suspense fallback={null}><CamadaLeitura ed={ed} area={area.current} ia={ia} /></Suspense>} {/* v0.6.170 (0.8.1b) */}
    {janela && janela.tipo === 'removerFundo' && <Suspense fallback={null}><JanelaRemoverFundo key={janela.k} dados={janela.dados} aoFechar={fecharJanela} /></Suspense>}
    {ed && menuDoc && <MenuDoc key={menuDoc.k} x={menuDoc.x} y={menuDoc.y} exec={(id) => cxRef.current.executar(id)} valor={(k) => (cx.valorDe ? cx.valorDe(k) : ed.ligado ? ed.ligado(k) : undefined)} aoFechar={() => { setMenuDoc(null); ed.view.focus(); }}
      itens={itensMenuDoc({ tipo: menuDoc.tipo, assinatura: menuDoc.assinatura, titulo: menuDoc.titulo, achados: menuDoc.achados, temSelecao: menuDoc.temSelecao, podeEditar, exec: (id) => cxRef.current.executar(id), comando: (id) => ed.comando(id) })} />} {/* v0.6.201 (R52) */}
    {janela && janela.tipo === 'recuperar' && <Suspense fallback={null}><JanelaRecuperar key={janela.k} aoFechar={fecharJanela} aoAbrir={(nome, conteudo) => { setJanela(null); cx.criarCom('docx', nome, conteudo, '"{nome}" foi criado com a cópia recuperada.'); }} /></Suspense>}
    {ed && jw.voz && <Suspense fallback={null}><BarraVoz ed={ed} aoFechar={() => { mudarJw({ voz: false }); ed.view.focus(); }} aoAviso={(t) => cx.avisar(t, { ic: 'info' })} /></Suspense>} {/* v0.6.161 (0.7.8c) */}
    {ed && !!jw.divisao && !ex.vista && <Suspense fallback={null}><DivisaoDoc ed={ed} fracao={jw.divisao} aoFracao={(f) => mudarJw({ divisao: f })} aoFechar={() => mudarJw({ divisao: 0 })} /></Suspense>}
    {ed && jw.lado && <Suspense fallback={null}><LadoALado area={area.current} outro={jw.lado.outro} fracao={jw.lado.fracao} sinc={jw.lado.sinc} aoFracao={(f) => mudarJw((o) => ({ lado: o.lado && { ...o.lado, fracao: f } }))} aoFechar={() => mudarJw({ lado: null })} /></Suspense>}
    {ed && painelDir && painelDir.tipo === 'acessibilidade' && <Suspense fallback={null}><PainelAcessibilidade ed={ed} aoFechar={() => setPainelDir(null)} /></Suspense>}
    {ed && janela && janela.tipo === 'smartArt' && <Suspense fallback={null}><JanelaSmartArt key={janela.k} aoFechar={fecharJanela} aoOk={(k) => ed.comando('smartArt.inserir|' + k)} /></Suspense>} {/* v0.6.167 */}
    {ed && janela && janela.tipo === 'repeticaoTinta' && <Suspense fallback={null}><BarraRepeticao key={janela.k} controle={janela.dados.controle} aoFechar={() => setJanela(null)} /></Suspense>}
    {ed && janela && janela.tipo === 'painelSmartArt' && <Suspense fallback={null}><PainelSmartArt key={janela.k} ed={ed} aoFechar={() => setJanela(null)} /></Suspense>}
    {ed && janela && janela.tipo === 'menuEquacao' && <Suspense fallback={null}><MenuEquacao key={janela.k} x={janela.dados.x} y={janela.dados.y} itens={janela.dados.itens} aoFechar={() => { setJanela(null); if (!focarEquacao()) ed.view.focus(); }} executar={(id) => ed.comando(id)} /></Suspense>} {/* v0.6.165 */}
    {ed && janela && janela.tipo === 'inspecionar' && <Suspense fallback={null}><JanelaInspecionar key={janela.k} ed={ed} versoes={() => (conteudoRef.current.versoes || []).length} tirarVersoes={() => { if ((conteudoRef.current.versoes || []).length) cx.aplicar({ 'conteudo.versoes': [] }, 'Remover Versões'); }} aoFechar={fecharJanela} /></Suspense>}
    {ed && janela && janela.tipo === 'compatibilidade' && <Suspense fallback={null}><JanelaCompatibilidade key={janela.k} ed={ed} aoFechar={fecharJanela} /></Suspense>}
    {ed && janela && janela.tipo === 'mala' && <Suspense fallback={null}><JanelaMala key={janela.k} sub={janela.sub} dados={janela.dados} api={apiMala()} aoFechar={fecharJanela} /></Suspense>}
    {ed && janela && janela.tipo === 'ladoEscolher' && <Suspense fallback={null}><JanelaLadoALado key={janela.k} docs={janela.dados.docs} versoes={janela.dados.versoes} aoEscolher={abrirLado} aoFechar={fecharJanela} /></Suspense>}
    {ed && painelSel && <Suspense fallback={null}><PainelSelecao ed={ed} n={geo} aoFechar={() => setPainelSel(false)} /></Suspense>}
    {ed && baloes && cx.cel && <Suspense fallback={null}><PainelComentarios ed={ed} cel podeComentar={!!(ed.podeComentar && ed.podeComentar())} /></Suspense>}
    {ed && painelRev && ed.alteracoes && <Suspense fallback={null}><PainelRevisao ed={ed} n={geo} aoFechar={() => setPainelRev(false)} /></Suspense>}
    {ed && painelDir && painelDir.tipo === 'comentarios' && !cx.cel && <Suspense fallback={null}><ListaComentarios ed={ed} podeComentar={!!(ed.podeComentar && ed.podeComentar())} aoFechar={() => { setPainelDir(null); ed.revisao.definirMostrar(false); }} /></Suspense>} {/* v0.6.213 */}
    {ed && painelDir && painelDir.tipo === 'estilos' && <Suspense fallback={null}><PainelEstilos ed={ed} aoFechar={() => setPainelDir(null)} /></Suspense>} {/* v0.6.156 */}
    {ed && painelDir && painelDir.tipo === 'transferencia' && <Suspense fallback={null}><PainelTransferencia ed={ed} aoFechar={() => setPainelDir(null)} /></Suspense>} {/* v0.6.154 */}
    {ed && painelDir && painelDir.tipo === 'editor' && <Suspense fallback={null}><PainelEditor ed={ed} aoFechar={() => setPainelDir(null)} /></Suspense>}
    {ed && painelDir && painelDir.tipo === 'campos' && <Suspense fallback={null}><PainelCamposWord ed={ed} conteudo={c} podeEditar={!cx.travado && cx.pode('planilha.editar')} aoFechar={() => setPainelDir(null)} /></Suspense>}
    {ed && painelDir && painelDir.tipo === 'sinonimos' && <Suspense fallback={null}><PainelSinonimos key={painelDir.k} ed={ed} inicial={painelDir.dados && painelDir.dados.palavra} aoFechar={() => setPainelDir(null)} /></Suspense>}
    {ed && painelDir && painelDir.tipo === 'versoes' && <Suspense fallback={null}><PainelVersoes conteudo={c} podeEditar={podeEditar} aoSalvar={salvarVersao} aoRestaurar={restaurarVersao} aoComparar={compararVersao} aoCopia={copiaVersao} aoFechar={() => setPainelDir(null)} /></Suspense>}
    {ed && janela && janela.tipo === 'comparar' && <Suspense fallback={null}><JanelaComparar key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={fazerComparacao} /></Suspense>}
    {ed && janela && janela.tipo === 'contarPalavras' && <Suspense fallback={null}><JanelaContarPalavras key={janela.k} dados={janela.dados} aoFechar={fecharJanela} /></Suspense>}
    {ed && janela && janela.tipo === 'idioma' && <Suspense fallback={null}><JanelaIdioma key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('idioma.aplicar|' + JSON.stringify(v)); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'autocorrecao' && <Suspense fallback={null}><JanelaAutoCorrecao key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('autocorrecao.salvar|' + JSON.stringify(v)); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'opcoesRevisao' && <Suspense fallback={null}><JanelaOpcoesRevisao key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('revisao.aplicarOpcoes|' + JSON.stringify(v)); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'gravarMacro' && <Suspense fallback={null}><JanelaGravarMacro key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); comecarGravacao(v, macroApi.current); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'macros' && <Suspense fallback={null}><JanelaMacros key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoExecutar={(n) => { setJanela(null); ed.view.focus(); rodarMacroDoc(n, macroApi.current); }} aoRenomear={renomearMacro} aoExcluir={excluirMacro} aoGravar={() => { setJanela(null); cxRef.current.executar('exibir.gravarMacro'); }} /></Suspense>}
    {ed && janela && janela.tipo === 'faixa' && <Suspense fallback={null}><JanelaFaixa key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoTeclado={() => { setJanela(null); cxRef.current.executar('ferramentas.personalizarTeclado'); }} aoOk={(c) => { import('../ui/faixaPessoal.js').then((F) => { F.gravarFaixa(c); setJanela(null); cxRef.current.setStatus((s) => ({ ...(s || {}), faixaV: Date.now() })); cxRef.current.avisar('A faixa do Documento ficou do seu jeito neste aparelho. Para voltar: Arquivo › Personalizar a Faixa › Redefinir.', { ic: 'check' }); ed.view.focus(); }); }} /></Suspense>}
    {ed && janela && janela.tipo === 'teclado' && <Suspense fallback={null}><JanelaTeclado key={janela.k} dados={janela.dados} aoFechar={fecharJanela} /></Suspense>}
    {ed && janela && janela.tipo === 'opcoesNotas' && <Suspense fallback={null}><JanelaOpcoesNotas key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('referencias.aplicarOpcoesNotas|' + JSON.stringify(v)); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'sumario' && <Suspense fallback={null}><JanelaSumario key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('referencias.aplicarSumario|' + JSON.stringify(v)); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'atualizarSumario' && <Suspense fallback={null}><JanelaAtualizarSumario key={janela.k} aoFechar={fecharJanela} aoOk={(m) => { setJanela(null); ed.comando(m === 'tudo' ? 'referencias.atualizarSumarioTudo' : 'referencias.atualizarSumarioNumeros'); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'legenda' && <Suspense fallback={null}><JanelaLegenda key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('referencias.aplicarLegenda|' + JSON.stringify(v)); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'indiceIlustracoes' && <Suspense fallback={null}><JanelaIndiceIlustracoes key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('referencias.aplicarIndice|' + JSON.stringify(v)); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'indicador' && <Suspense fallback={null}><JanelaIndicador key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoAdicionar={(n) => { setJanela(null); ed.view.focus(); ed.comando('indicador.adicionar|' + n); }} aoIr={(n) => { setJanela(null); ed.comando('indicador.ir|' + n); }} aoExcluir={(n) => ed.comando('indicador.excluir|' + n)} /></Suspense>}
    {ed && janela && janela.tipo === 'referenciaCruzada' && <Suspense fallback={null}><JanelaReferenciaCruzada key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('referencias.aplicarReferencia|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'citacao' && <Suspense fallback={null}><JanelaCitacao key={janela.k} dados={janela.dados} cmd={(c) => ed.comando(c)} aoNova={() => setJanela({ tipo: 'fonte', dados: { ...janela.dados, citar: true }, k: Date.now() })} aoFechar={() => { fecharJanela(); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'fonte' && <Suspense fallback={null}><JanelaFonte key={janela.k} dados={janela.dados} aoFechar={() => (janela.dados.volta ? setJanela({ tipo: 'fontes', dados: janela.dados, k: Date.now() }) : fecharJanela())} aoOk={(v) => { const volta = janela.dados.volta; ed.comando('referencias.salvarFonte|' + JSON.stringify(v)); if (volta) setTimeout(() => setJanela({ tipo: 'fontes', dados: janela.dados, k: Date.now() }), 80); else { setJanela(null); ed.view.focus(); } }} /></Suspense>}
    {ed && janela && janela.tipo === 'fontes' && <Suspense fallback={null}><JanelaFontes key={janela.k} dados={janela.dados} cmd={(c) => ed.comando(c)} aoEditar={(f, lista) => setJanela({ tipo: 'fonte', dados: { ...janela.dados, fonte: f, lista, volta: true, citar: false }, k: Date.now() })} aoFechar={fecharJanela} /></Suspense>}
    {ed && janela && janela.tipo === 'campo' && <Suspense fallback={null}><JanelaCampo key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('campo.inserir|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'formula' && <Suspense fallback={null}><JanelaFormula key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('formula.inserir|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'entrada' && <Suspense fallback={null}><JanelaEntrada key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('entrada.marcar|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'localizarAvancado' && <Suspense fallback={null}><JanelaLocalizarAvancado key={janela.k} ed={ed} dados={janela.dados} area={area.current} pagina={pagAtual} aoFechar={fecharJanela} /></Suspense>}
    {ed && janela && janela.tipo === 'novo' && <Suspense fallback={null}><JanelaNovoDoc key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoCriar={(o) => { setJanela(null); criarDoModelo(o); }} /></Suspense>} {/* v0.6.214 */}
    {ed && janela && janela.tipo === 'opcoesDoc' && <Suspense fallback={null}><JanelaOpcoesDoc key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoAbrir={(c) => { setJanela(null); cxRef.current.executar(c); }} aoOk={(m) => { setJanela(null); if (m.nome) guardarNomeDoAparelho(m.nome); for (const c of m.alternar) { if (c === 'ortografia.aoDigitar') ed.comando(c); else cxRef.current.executar(c); } }} /></Suspense>} {/* v0.6.214 */}
    {ed && janela && janela.tipo === 'modelos' && <Suspense fallback={null}><JanelaModelos key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoCriar={(o) => { setJanela(null); criarDoModelo(o); }} /></Suspense>}
    {ed && janela && janela.tipo === 'salvarModelo' && <Suspense fallback={null}><JanelaSalvarModelo key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(nome) => { setJanela(null); import('./modelosDoc.js').then((M) => { const erro = M.guardarModelo(nome, { partes: ed.partes(), corpo: ed.corpo() }); cx.avisar(erro || `Modelo "${nome}" guardado neste aparelho. Use Arquivo › Novo a partir de Modelo.`, { ic: erro ? 'aviso' : 'check' }); }); }} /></Suspense>}
    {ed && janela && janela.tipo === 'numerosLinha' && <Suspense fallback={null}><JanelaNumerosLinha key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('pagina.aplicarNumerosLinha|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'hifenizacao' && <Suspense fallback={null}><JanelaHifenizacao key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('pagina.aplicarHifenizacao|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'estiloTabela' && <Suspense fallback={null}><JanelaEstiloTabela key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('tabelaDoc.salvarEstilo|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'estiloDoc' && <Suspense fallback={null}><JanelaEstiloDoc key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('estilos.salvar|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'gerenciarEstilos' && <Suspense fallback={null}><JanelaGerenciarEstilos key={janela.k} dados={janela.dados} aoFechar={fecharJanela} cmd={(c) => { setJanela(null); ed.comando(c); }} /></Suspense>}
    {ed && janela && janela.tipo === 'aplicarEstilos' && <Suspense fallback={null}><JanelaAplicarEstilos key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(id) => { setJanela(null); ed.view.focus(); ed.comando('estilos.aplicar|' + id); }} aoModificar={(id) => { setJanela(null); ed.comando('estilos.modificar|' + id); }} /></Suspense>}
    {ed && janela && janela.tipo === 'tabulacoes' && <Suspense fallback={null}><JanelaTabulacoes key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('paragrafo.aplicarTabs|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'bordasSombreamento' && <Suspense fallback={null}><JanelaBordasSombreamento key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('paragrafo.aplicarBordas|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'classificarTexto' && <Suspense fallback={null}><JanelaClassificarTexto key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('classificar.aplicar|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'capitular' && <Suspense fallback={null}><JanelaCapitular key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('capitular.aplicar|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'planilhaDoc' && <Suspense fallback={null}><JanelaPlanilhaDoc key={janela.k} dados={janela.dados} banco={cx.banco} cx={cx} aoFechar={() => { fecharJanela(); setTemLig(true); /* v0.6.250 */ }} aoOk={(xml) => { setTemLig(true); setJanela(null); ed.view.focus(); ed.comando('inserir.planilhaDoc|' + xml); }} /></Suspense>}
    {ed && janela && janela.tipo === 'ligacoes' && <Suspense fallback={null}><JanelaLigacoes key={janela.k} dados={janela.dados} ed={ed} cx={cx} aoFechar={fecharJanela} /></Suspense>}
    {ed && janela && janela.tipo === 'instantaneo' && <Suspense fallback={null}><JanelaInstantaneo key={janela.k} dados={janela.dados} aoFechar={fecharJanela} /></Suspense>}
    {ed && janela && janela.tipo === 'brilhoReflexo' && <Suspense fallback={null}><JanelaBrilhoReflexo key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(o) => { setJanela(null); ed.view.focus(); if (o) ed.comando('efeito.brilhoReflexo|' + JSON.stringify(o)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'fonteDoc' && <Suspense fallback={null}><JanelaFonteDoc key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('fonte.aplicar|' + JSON.stringify(v)); }} aoPadrao={(v) => { setJanela(null); ed.view.focus(); ed.comando('fonte.padrao|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'colarEspecial' && <Suspense fallback={null}><JanelaColarEspecial key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(f) => { setJanela(null); ed.view.focus(); ed.comando('colar.como|' + f); }} /></Suspense>}
    {ed && janela && janela.tipo === 'editarCampo' && <Suspense fallback={null}><JanelaEditarCampo key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('campos.aplicarEdicao|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'marcarCitacao' && <Suspense fallback={null}><JanelaMarcarCitacao key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('citacaoTA.marcar|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'indiceAutoridades' && <Suspense fallback={null}><JanelaIndiceAutoridades key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('autoridades.inserir|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'salvarParte' && <Suspense fallback={null}><JanelaSalvarParte key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.view.focus(); ed.comando('partes.salvar|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'partes' && <Suspense fallback={null}><JanelaPartes key={janela.k} dados={janela.dados} cmd={(c) => ed.comando(c)} aoFechar={() => { fecharJanela(); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'localizar' && <PainelBusca busca={ed.busca} substituir={janela.dados.substituir} inicial={janela.dados.q} podeEditar={podeEditar} n={geo} aoFechar={fecharJanela} key="busca" />}
    {ed && janela && janela.tipo === 'link' && (
      <JanelaLink dados={janela.dados} key={janela.k} aoFechar={fecharJanela}
        aoOk={(t, u) => { setJanela(null); ed.porLink(t, u); }}
        aoRemover={() => { setJanela(null); ed.comando('inserir.removerLink'); }} />
    )}
    {ed && janela && janela.tipo === 'paragrafo' && <JanelaParagrafo par={janela.dados} key={janela.k} aoFechar={fecharJanela} aoOk={(m) => { setJanela(null); ed.porParagrafo(m); ed.view.focus(); }} aoTabs={() => { setJanela(null); ed.comando('paragrafo.tabulacoes'); }} aoPadrao={(m) => { setJanela(null); ed.porParagrafo(m); ed.comando('paragrafo.padrao|' + JSON.stringify(m)); ed.view.focus(); }} />}
    {ed && janela && janela.tipo === 'controle' && <Suspense fallback={null}><PainelControle key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando(v.acao === 'imagem' ? 'controle.imagem|' + JSON.stringify({ pos: v.pos, ...v.valor }) : 'controle.preencher|' + JSON.stringify(v)); }} /></Suspense>}
    {ed && janela && janela.tipo === 'propsControle' && <Suspense fallback={null}><JanelaPropsControle key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('controle.props|' + JSON.stringify(v)); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'restringir' && <Suspense fallback={null}><JanelaRestringir key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoAplicar={(v) => { setJanela(null); ed.comando('protecao.aplicar|' + JSON.stringify(v)); }} aoParar={(s) => { setJanela(null); ed.comando('protecao.parar|' + s); }} /></Suspense>}
    {ed && janela && janela.tipo === 'colunas' && <Suspense fallback={null}><JanelaColunas key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.porColunas(v); ed.view.focus(); }} /></Suspense>}
    {ed && janela && janela.tipo === 'pagina' && <JanelaPagina pg={janela.dados} key={janela.k} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.porPagina(v); ed.view.focus(); }} />}
    {ed && janela && janela.tipo === 'info' && <JanelaInfo key={janela.k} ficha={arquivo.ficha} est={janela.dados.est} props={janela.dados.props} podeEditar={podeEditar} dataHora={cx.dataHora} aoFechar={fecharJanela} aoOk={salvarProps} />}
    <input ref={campoWord} type="file" accept={ACEITA_DOC} hidden data-word-arquivo-doc onChange={(ev) => { const f = ev.target.files && ev.target.files[0]; ev.target.value = ''; lerWord(f); }} />
    {ed && janela && ['novoMarcador', 'novoNumero', 'novaNiveis'].includes(janela.tipo) && (() => {
      /* v0.6.112: as três janelas de listas do Word; OK aplica a lista nos parágrafos escolhidos (um passo no Desfazer) */
      const J = { novoMarcador: JanelaNovoMarcador, novoNumero: JanelaNovoNumero, novaNiveis: JanelaNovaNiveis }[janela.tipo];
      return <J dados={janela.dados} key={janela.k} aoFechar={fecharJanela} aoOk={({ tipo, niveis }) => { setJanela(null); ed.porListaPropria(tipo, niveis); ed.view.focus(); }} />;
    })()}
    {ed && janela && janela.tipo === 'inserirTabela' && <JanelaInserirTabela key={janela.k} aoFechar={fecharJanela} aoOk={(c, l) => { setJanela(null); ed.porTabela(c, l); ed.view.focus(); }} />}
    {ed && janela && janela.tipo === 'dividirCelulas' && <JanelaDividirCelulas key={janela.k} aoFechar={fecharJanela} aoOk={(c, l) => { setJanela(null); ed.porDividir(c, l); ed.view.focus(); }} />}
    {ed && janela && janela.tipo === 'margensCelula' && <JanelaMargensCelula key={janela.k} margens={janela.dados.margens} aoFechar={fecharJanela} aoOk={(m) => { setJanela(null); ed.porMargens(m); ed.view.focus(); }} />}
    {ed && janela && janela.tipo === 'simbolo' && <Suspense fallback={null}><JanelaSimbolo key={janela.k} aoFechar={fecharJanela} aoInserir={(s) => ed.comando('inserir.simbolo|' + s)} /></Suspense>}
    {ed && janela && janela.tipo === 'dataHora' && <Suspense fallback={null}><JanelaDataHora key={janela.k} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('inserir.dataHora|' + v); }} /></Suspense>}
    {ed && janela && janela.tipo === 'assinatura' && <Suspense fallback={null}><JanelaAssinatura key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { const ed2 = janela.dados && janela.dados.editar; setJanela(null); ed.comando((ed2 ? 'inserir.configurarAssinatura|' : 'inserir.assinatura|') + v); }} /></Suspense>}
    {ed && janela && janela.tipo === 'assinar' && <Suspense fallback={null}><JanelaAssinar key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(o) => { setJanela(null); ed.comando('inserir.assinar|' + JSON.stringify(o)); }} /></Suspense>} {/* v0.6.215 */}
    {ed && janela && janela.tipo === 'textoAlt' && <Suspense fallback={null}><JanelaTextoAlt key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('imagemDoc.textoAlt|' + v); }} /></Suspense>}
    {ed && janela && janela.tipo === 'layoutImagem' && <Suspense fallback={null}><JanelaLayoutImagem key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('imagemDoc.layout|' + v); }} /></Suspense>}
    {ed && janela && janela.tipo === 'formatarForma' && <Suspense fallback={null}><JanelaFormatarForma key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('formaDoc.painel|' + v); }} /></Suspense>}
    {ed && janela && janela.tipo === 'compactar' && <Suspense fallback={null}><JanelaCompactar key={janela.k} simular={ed.simularCompactar} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('imagemDoc.compactar|' + v); }} /></Suspense>}
    {ed && janela && janela.tipo === 'marcaDagua' && <Suspense fallback={null}><JanelaMarcaDagua key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('design.marca|' + v); }} /></Suspense>}
    {ed && janela && janela.tipo === 'numeroPagina' && <Suspense fallback={null}><JanelaNumeroPagina key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('inserir.formatarNumeros|' + v); }} /></Suspense>}
    {ed && janela && janela.tipo === 'tabelasRapidas' && <JanelaTabelasRapidas key={janela.k} aoFechar={fecharJanela} aoOk={(k) => { setJanela(null); ed.comando('inserir.tabelaRapida|' + k); ed.view.focus(); }} />}
    {ed && janela && janela.tipo === 'excluirCelulas' && <JanelaExcluirCelulas key={janela.k} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('tabelaDoc.excluir|' + v); ed.view.focus(); }} />}
    {ed && janela && janela.tipo === 'propriedadesTabela' && <JanelaPropriedadesTabela key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando('tabelaDoc.propriedades|' + v); ed.view.focus(); }} />}
    {ed && janela && ['classificar', 'converterTexto', 'textoEmTabela'].includes(janela.tipo) && (() => { /* v0.6.120: Dados da tabela; OK manda o comando com o valor (um passo no Desfazer) */
      const [J, id] = { classificar: [JanelaClassificar, 'tabelaDoc.classificar'], converterTexto: [JanelaConverterTexto, 'tabelaDoc.converterTexto'], textoEmTabela: [JanelaTextoEmTabela, 'inserir.textoEmTabela'] }[janela.tipo];
      return <J key={janela.k} dados={janela.dados} aoFechar={fecharJanela} aoOk={(v) => { setJanela(null); ed.comando(id + '|' + v); ed.view.focus(); }} />;
    })()}
    {ed && janela && janela.tipo === 'valorLista' && <JanelaValorLista dados={janela.dados} key={janela.k} aoFechar={fecharJanela} aoOk={(o) => { setJanela(null); ed.definirValor(o); ed.view.focus(); }} />}
    </>
  );
}
