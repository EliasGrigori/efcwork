/* Vértice Docs — listas e caixas da faixa igual ao Excel (só dados; quem desenha é faixa.jsx).
   v0.6.21: parte 1 (Inserir, Excluir, Formatar, Preencher, Limpar; letra, tamanho, formato), parte 2 (AutoSoma, gavetas de funções,
   outros gráficos), parte 3 (Margens, Orientação, Tamanho, Área de impressão, Quebras, Ajustar à página, Congelar painéis). */
import { FONTES, TAMANHOS_LETRA } from '../planilha/fontes.js';
import { FORMATOS } from '../planilha/formato.js';
import { GAVETAS, itensDaGaveta, CONTAS_AUTOSOMA, OUTROS_GRAFICOS } from '../planilha/biblioteca.js';
import { NOME_TIPO, NOVOS_CX } from '../planilha/graficos.js';
import { PALETAS, ESTILOS_RAPIDOS, LAYOUTS_RAPIDOS } from '../planilha/graficoPlano.js'; /* v0.6.188: cores do gráfico do quadro */
import { MARGENS, PAPEIS } from '../planilha/impressao.js';
import { AJUSTES, CONGELAR } from '../planilha/faixaExtra.js';
import { itensDosEstilos, itensDosModos, itensRecentes } from '../planilha/menusVivos.js'; import { CORES_FOCO } from '../planilha/focoCelula.js'; /* v0.6.333 */ import { ALINHAMENTOS } from '../planilha/organizar.js'; import { TEMAS_PL, WORDART } from '../planilha/menusVivos.js'; /* v0.6.336 */
import { FONTES_Q, garantirFonte } from '../quadro/fontesQ.js'; /* v0.6.57 */
import { TEXTURAS } from '../quadro/texturas.js';
import { conjuntosPessoais } from '../documento/conjuntosEstilo.js'; /* v0.6.206 */
import { estadoGravacao } from '../documento/macrosUi.js'; /* v0.6.208 */
import { etiquetasAtuais } from '../quadro/etiquetas.js'; /* v0.6.66 (N1) */
import { ALINHAR, DISTRIBUIR, IGUALAR } from '../quadro/arrumar.js'; /* v0.6.59; v0.6.71: Igualar */
import { createElement, lazy, Suspense } from 'react';
const CanetasFaixa = lazy(() => import('../documento/canetasFaixa.jsx')); /* v0.6.168 (0.8.0d): as canetas da aba Desenhar */
import { MALA_FAIXA } from '../documento/malaEstado.js'; /* v0.6.162 (0.7.9) */
import { LARGURAS, CORES_LEITURA, FOCOS } from '../documento/leituraOpcoes.js'; /* v0.6.184: sem puxar o ProseMirror */ /* v0.6.170 (0.8.1b) */
import { rotulosJanelas } from '../nucleo/janelas.js';
import { GaleriaSimbolos } from '../documento/galeriaSimbolos.jsx'; /* v0.6.132 */
import { GaleriaEquacoes, GaleriaSimbolosEq, galeriaDe } from '../documento/galeriaEquacao.jsx'; /* v0.6.165 (0.8.0a) */
import { GaleriaLayoutsSa, GaleriaCoresSa, GaleriaWordArt, GaleriaEstilosWordArt, GaleriaTransformar } from '../documento/galeriaSmartArt.jsx'; /* v0.6.167 (0.8.0c) */
import { GradeTabela, GaleriaEstilosTab, PaletaSombreamento, GradeAlinhar } from '../documento/janelaTabela.jsx';
import { GaleriaCorrecoes, GaleriaCor, GaleriaTransparencia, GaleriaEstilosImg, GradePosicao, GaleriaArtisticos } from '../documento/galeriaImagem.jsx'; /* v0.6.133 (0.7.3c) */
import { GaleriaFormas, GaleriaAlterarForma, GaleriaCaixaTexto, GaleriaEstilosForma, GaleriaGradiente, GaleriaEfeitosForma } from '../documento/galeriaFormas.jsx'; /* v0.6.134 (0.7.3d) */ /* v0.6.113; v0.6.117; v0.6.118; v0.6.119 */
import { FONTES_DOC, TAMANHOS_DOC, CORES_DOC, REALCES_DOC, ESPACAMENTOS, MARGENS_DOC, PAPEIS_DOC, REALCES, MARCAS_DOC, NUMEROS_DOC } from '../documento/listasDoc.js'; /* v0.6.105; v0.6.108: bibliotecas de listas */

/* Botões que abrem uma lista de comandos (Inserir, Excluir, Formatar, Preencher, Limpar), como no Excel */
/* v0.6.117: as cores claras do sombreamento (as que mais se usam em formulário) */
const CORES_CLARAS_TAB = [['F2F2F2', 'Cinza claro'], ['D9D9D9', 'Cinza 15%'], ['DEEAF6', 'Azul claro'], ['D9E2F3', 'Azul acinzentado claro'], ['E2EFD9', 'Verde claro'], ['FFF2CC', 'Amarelo claro'], ['FBE4D5', 'Laranja claro'], ['EDEDED', 'Cinza 7%']];
const GRAF_BOLSA = ['radar', 'bolhas', 'acoes', 'superficie'];
export const MENUS_FAIXA = {
  inserir: { nome: 'Inserir', ic: 'inserir', dica: 'Inserir|Põe uma linha, uma coluna ou uma aba nova na planilha.', itens: ['planilha.inserirCelulas', 'planilha.inserirLinha', 'planilha.inserirColuna', '-', 'planilha.novaAba'] }, /* v0.6.198 (R51): Inserir Células… primeiro, como no Excel */
  /* v0.6.194 (0.8.8c, R51): Orientação, Estilos de Célula e Localizar e Selecionar, como no Excel 365 */
  validacaoPl: { nome: 'Validação de Dados', ic: 'validacao', direto: 'dados.validacao', seta: 'Mais opções de Validação de Dados', dica: 'Validação de Dados|Regra para o que pode entrar na célula; na setinha, Circular Dados Inválidos e Limpar Círculos.', /* v0.6.196 (R51) */
    itens: [{ id: 'dados.validacao', nome: 'Validação de Dados…' }, { id: 'dados.circular', nome: 'Circular Dados Inválidos' }, { id: 'dados.limparCirculos', nome: 'Limpar Círculos de Validação' }] },
  hipoteses: { nome: 'Teste de Hipóteses', ic: 'n:hipoteses', dica: 'Teste de Hipóteses|E se o preço subir? E se a colheita cair? Cenários, Atingir Meta e Tabela de Dados.', /* v0.6.239 */
    itens: [{ id: 'dados.cenarios', nome: 'Gerenciador de Cenários…' }, { id: 'dados.atingirMeta', nome: 'Atingir Meta…' }, { id: 'dados.tabelaDados', nome: 'Tabela de Dados…' }] },
  orientacaoPl: { nome: 'Orientação', ic: 'n:orientacaoTexto', valor: 'valor.orientacaoTexto', dica: 'Orientação|Gira o texto: inclinado, para cima, para baixo ou com as letras em pé.',
    itens: [[45, 'Inclinar no Sentido Anti-Horário'], [135, 'Inclinar no Sentido Horário'], [255, 'Texto Vertical'], [90, 'Girar Texto para Cima'], [180, 'Girar Texto para Baixo'], [0, 'Sem Orientação']].map(([k, n]) => ({ id: 'formatar.orientacao|' + k, v: String(k), nome: n })).concat(['-', { id: 'formatar.formatoNumero|alinhamento', nome: 'Formatar Alinhamento da Célula' }]) },
  estilosCelula: { nome: 'Estilos de Célula', ic: 'n:estilosCelula', dica: 'Estilos de Célula|Estilos prontos do Excel: Bom, Ruim, Neutro, Título, Total, Cálculo, Nota e outros.', fim: { id: 'formatar.novoEstilo', nome: 'Novo Estilo de Célula…' },
    itens: () => itensDosEstilos().concat([['normal', 'Normal'], ['bom', 'Bom'], ['ruim', 'Ruim'], ['neutro', 'Neutro'], ['calculo', 'Cálculo'], ['verificacao', 'Célula de Verificação'], ['explicativo', 'Texto Explicativo'], ['entrada', 'Entrada'], ['vinculada', 'Célula Vinculada'], ['nota', 'Nota'], ['saida', 'Saída'], ['aviso', 'Texto de Aviso'], ['titulo', 'Título'], ['titulo1', 'Título 1'], ['titulo2', 'Título 2'], ['titulo3', 'Título 3'], ['titulo4', 'Título 4'], ['total', 'Total']].map(([k, n]) => ({ id: 'formatar.estiloCelula|' + k, v: k, nome: n, classe: 'pl-ec pl-ec-' + k }))) },
  localizarSelecionar: { nome: 'Localizar e Selecionar', ic: 'localizar', dica: 'Localizar e Selecionar|Procura e troca textos, vai até uma célula, escolhe as células em branco, as fórmulas e outras.',
    itens: [{ id: 'editar.localizar', nome: 'Localizar…' }, { id: 'editar.localizar', nome: 'Substituir…' }, { id: 'editar.irParaPl', nome: 'Ir para…' }, { id: 'editar.irEspecial', nome: 'Especial…' }, '-', { id: 'editar.irEspecial|branco', nome: 'Células em Branco' }, { id: 'editar.irEspecial|formulas', nome: 'Fórmulas' }, { id: 'editar.irEspecial|comentarios', nome: 'Comentários' }, { id: 'editar.irEspecial|condicional', nome: 'Formatação Condicional' }, { id: 'editar.irEspecial|constantes', nome: 'Constantes' }, { id: 'editar.irEspecial|validacao', nome: 'Validação de Dados' }, '-', { id: 'editar.selecionarTudo', nome: 'Selecionar Tudo' }] },
  mesclarPl: { nome: 'Mesclar e Centralizar', ic: 'mesclar', direto: 'formatar.mesclar', seta: 'Opções de mesclagem', dica: 'Mesclar e Centralizar|Junta as células escolhidas numa só e põe o texto no meio; na setinha, Mesclar Através e Desfazer Mesclagem.', itens: ['formatar.mesclar', 'formatar.mesclarAtraves', 'formatar.mesclarCelulas', 'formatar.desmesclar'] }, /* v0.6.176 */
  excluir: { nome: 'Excluir', ic: 'lixeira', dica: 'Excluir|Tira a linha ou a coluna da célula escolhida.', itens: ['planilha.excluirCelulas', 'planilha.excluirLinha', 'planilha.excluirColuna'] }, /* v0.6.198 (R51) */
  /* parte 2 (D2): altura da linha, largura da coluna e os ajustes, na ordem do Excel */
  formatar: { nome: 'Formatar', ic: 'ver', dica: 'Formatar|Muda a altura das linhas e a largura das colunas; esconde e mostra de novo.', itens: ['planilha.alturaLinha', 'planilha.ajustarLinha', '-', 'planilha.larguraColuna', 'planilha.ajustarColuna', '-', 'planilha.ocultarLinha', 'planilha.ocultarColuna', '-', 'planilha.reexibir', 'planilha.reexibirColuna'] },
  preencher: { nome: 'Preencher', ic: 'setaBaixo', dica: 'Preencher|Copia a célula vizinha para as escolhidas, para qualquer lado, ou continua uma série.', itens: ['editar.preencherBaixo', 'editar.preencherDireita', 'editar.preencherCima', 'editar.preencherEsquerda', '-', { id: 'editar.preencherSerie', nome: 'Série…' }, 'dados.relampago'] },
  /* v0.6.21 parte 2: AutoSoma com a seta (as contas do Excel), as gavetas da Biblioteca de funções e os outros gráficos */
  autosoma: { nome: 'AutoSoma', ic: 'n:soma', direto: 'formula.autosoma', seta: 'Outras contas da AutoSoma', dica: 'Outras contas|Média, contar números, máximo e mínimo dos números acima ou ao lado.', itens: CONTAS_AUTOSOMA, fim: { id: 'formula.inserir', nome: 'Mais funções…' } },
  ...Object.fromEntries(GAVETAS.map((g) => [g.chave, { nome: g.nome, curto: g.curto, ic: g.ic, dica: g.dica, itens: () => itensDaGaveta(g.chave), classe: 'fn' }])),
  graficosBolsa: { nome: 'Radar, Bolhas, Ações e Superfície', ic: 'n:gRadar', dica: 'Radar, Bolhas, Ações e Superfície|Comparar várias medidas em teia, mostrar três números por ponto, acompanhar máximo, mínimo e fechamento, e ver um valor como relevo.', itens: GRAF_BOLSA.map((t) => ({ id: 'inserir.grafico|' + t, nome: NOME_TIPO[t] })) },
  outrosGraficos: { nome: 'Outros gráficos', ic: 'n:gMais', dica: 'Outros gráficos|Cascata, funil, mapa de árvore, explosão solar, caixa estreita, Pareto, histograma e outros.', itens: [...OUTROS_GRAFICOS.filter((t) => !GRAF_BOLSA.includes(t)).map((t) => ({ id: 'inserir.grafico|' + t, nome: NOME_TIPO[t] })), ...NOVOS_CX.map(([t, nome]) => ({ id: 'inserir.grafico|cx:' + t, nome }))], fim: { id: 'inserir.grafico', nome: 'Escolher pelos dados…' } },
  /* v0.6.21 parte 3: listas do Layout da Página e o Congelar painéis do Excel; "valor" marca na lista o que vale hoje */
  margens: { nome: 'Margens', ic: 'n:margens', valor: 'valor.margens', dica: 'Margens|Normal, estreita, larga ou do seu jeito.',
    itens: Object.entries(MARGENS).map(([k, m]) => ({ id: 'impressao.margens|' + k, v: k, nome: m.nome, dica: `${m.nome}|Em cima ${String(m.t).replace('.', ',')} cm, nos lados ${String(m.l).replace('.', ',')} cm.` })), fim: { id: 'impressao.margens', nome: 'Margens personalizadas…' } },
  orientacao: { nome: 'Orientação', ic: 'n:orientacao', valor: 'valor.orientacao', dica: 'Orientação|Página em pé (retrato) ou deitada (paisagem).',
    itens: [{ id: 'impressao.orientacao|retrato', v: 'retrato', nome: 'Retrato' }, { id: 'impressao.orientacao|paisagem', v: 'paisagem', nome: 'Paisagem' }] },
  papel: { nome: 'Tamanho', ic: 'n:papel', valor: 'valor.papel', dica: 'Tamanho|O tamanho da folha impressa.',
    itens: Object.entries(PAPEIS).map(([k, p]) => ({ id: 'impressao.papel|' + k, v: k, nome: p.nome })), fim: { id: 'impressao.papel', nome: 'Mais opções de página…' } },
  areaImp: { nome: 'Área de Impressão', ic: 'n:area', dica: 'Área de Impressão|Imprime só as células escolhidas, ou volta a imprimir tudo.', itens: ['impressao.area', 'impressao.limparArea'] },
  quebras: { nome: 'Quebras', ic: 'n:quebraPag', dica: 'Quebras|Começa uma página nova antes da célula escolhida, ou tira as quebras.', itens: ['impressao.quebra', 'impressao.semQuebras'] },
  ajustarPag: { nome: 'Ajustar à página', ic: 'n:ajustar', valor: 'valor.ajustar', dica: 'Ajustar à página|Encolhe a impressão para caber na folha.',
    itens: Object.entries(AJUSTES).map(([k, nome]) => ({ id: 'impressao.ajustar|' + k, v: k, nome })), fim: { id: 'impressao.ajustar', nome: 'Mais opções de ajuste…' } },
  /* v0.6.55: Quadro › Layout da Página: Área de impressão (itens escolhidos) e Ajustar à página com as opções do quadro */
  alinharQ: { nome: 'Alinhar', ic: 'n:alinharQ', dica: 'Alinhar|Põe os itens escolhidos na mesma linha (dois ou mais).', /* v0.6.59 (arrumar.js) */
    itens: ALINHAR.map((a) => ({ id: 'organizar.alinhar|' + a.id, nome: a.nome })) },
  distribuirQ: { nome: 'Distribuir', ic: 'n:distribuirQ', dica: 'Distribuir|Mesmo espaço entre três ou mais itens escolhidos.',
    itens: DISTRIBUIR.map((a) => ({ id: 'organizar.distribuir|' + a.id, nome: a.nome })) },
  igualarQ: { nome: 'Igualar', ic: 'n:igualarQ', dica: 'Igualar tamanho|Deixa os itens escolhidos (dois ou mais) do tamanho do maior: largura, altura ou os dois.', /* v0.6.71 (Q1, F513) */
    itens: IGUALAR.map((a) => ({ id: 'organizar.igualar|' + a.id, nome: a.nome })) },
  texturaQ: { nome: 'Textura', ic: 'n:texturaQ', valor: 'valor.textura', dica: 'Textura|Dá ao post-it escolhido cara de papel: ponta dobrada, amassado ou mancha de café.', /* v0.6.57 */
    itens: TEXTURAS.map((t) => ({ id: 'formatar.textura|' + t.id, v: t.id, nome: t.nome })) },
  etiquetaQ: { nome: 'Etiqueta', ic: 'n:etiquetaQ', valor: 'valor.etiqueta', dica: 'Etiqueta|A frente de trabalho do post-it (com cor). Aparece no Quadro, no Kanban e no PDF, e o Kanban filtra por ela.', /* v0.6.66 (N1) */
    itens: () => [{ id: 'formatar.etiqueta|', v: '', nome: 'Sem etiqueta' }, ...etiquetasAtuais().map((e) => ({ id: 'formatar.etiqueta|' + e.id, v: e.id, nome: e.nome, cor: e.cor }))], fim: { id: 'formatar.etiquetaNova', nome: 'Nova etiqueta…' } },
  areaImpQ: { nome: 'Área de impressão', ic: 'n:area', dica: 'Área de impressão|Imprime só a parte do quadro com os itens escolhidos, ou volta a imprimir tudo.', itens: ['impressao.area', 'impressao.limparArea'] },
  ajustarPagQ: { nome: 'Ajustar à página', ic: 'n:ajustar', valor: 'valor.ajusteQ', dica: 'Ajustar à página|O quadro enche uma folha ou sai no tamanho real.',
    itens: [{ id: 'impressao.ajustar|pagina', v: 'pagina', nome: 'Ajustar a 1 página' }, { id: 'impressao.ajustar|real', v: 'real', nome: 'Tamanho real (100%)' }], fim: { id: 'impressao.ajustar', nome: 'Mais opções de ajuste…' } },
  congelar: { nome: 'Congelar painéis', ic: 'n:congelar', valor: 'valor.congelar', dica: 'Congelar painéis|Deixa linhas e colunas paradas enquanto o resto rola.',
    itens: [
      { id: 'exibir.congelar|ativa', v: 'ativa', nome: CONGELAR.ativa, dica: 'Congelar painéis|Linhas acima e colunas à esquerda da célula escolhida ficam paradas.' },
      { id: 'exibir.congelar|linha', v: 'linha', nome: CONGELAR.linha, dica: 'Congelar linha superior|A primeira linha fica parada ao rolar para baixo.' },
      { id: 'exibir.congelar|coluna', v: 'coluna', nome: CONGELAR.coluna, dica: 'Congelar primeira coluna|A coluna A fica parada ao rolar para o lado.' },
      '-', { id: 'exibir.congelar|nada', nome: CONGELAR.nada, dica: 'Descongelar painéis|Tudo volta a rolar.' }] },
  /* v0.6.30 (D4): Página Inicial › Edição › Classificar e filtrar, como no Excel; marcaLigado: o item ligado (Filtro) ganha a marca */
  classificarFiltrar: { nome: 'Classificar e Filtrar', ic: 'n:filtro', marcaLigado: true, dica: 'Classificar e filtrar|Põe em ordem de A a Z ou de Z a A, liga o filtro nos títulos, limpa ou reaplica.',
    itens: ['dados.az', 'dados.za', { id: 'dados.classificar', nome: 'Personalizar classificação…', ic: 'n:classificar' }, '-', 'dados.filtrar', 'dados.limparFiltro', 'dados.reaplicar'] },
  /* v0.6.30 (D7): os quatro grupos do Vértice no Exibir viram listas de um grupo só (Planilha, Documento e Quadro) */
  vtBarra: { nome: 'Barra de cima', ic: 'n:topoCompleto', marcaLigado: true, dica: 'Barra de cima e faixa|A barra de cima completa ou compacta; a faixa inteira, só as abas ou escondida.',
    itens: [{ cab: 'Barra de cima' }, 'exibir.topoCompleto', 'exibir.topoCompacto', '-', { cab: 'Faixa' }, 'exibir.faixaTudo', 'exibir.faixaAbas', 'exibir.faixaOculta'] },
  vtMenu: { nome: 'Menu lateral', ic: 'n:menuCompleto', marcaLigado: true, dica: 'Menu lateral|Completo, só com os ícones ou escondido.', itens: ['exibir.menuCompleto', 'exibir.menuIcones', 'exibir.menuOculto'] },
  vtLayout: { nome: 'Layout', ic: 'n:layoutA', marcaLigado: true, dica: 'Layout|O painel do lado e os dois jeitos de arrumar a tela.', itens: ['exibir.painel', '-', 'exibir.layoutA', 'exibir.layoutB'] },
  vtAparencia: { nome: 'Aparência', ic: 'n:tema', marcaLigado: true, dica: 'Aparência|Tema claro ou escuro, área de trabalho, relevo e mesa.', itens: ['exibir.tema', 'exibir.areaEscura', 'exibir.relevo', 'exibir.mesa'] },
  /* v0.6.105: Documento, nos lugares do Word (Página Inicial › Fonte e Parágrafo, Estilos, Layout › Configurar Página, Exibir › Zoom) */
  corFonteDoc: { nome: 'Cor da fonte', ic: 'n:corfonte', direto: 'formatar.corFonte', seta: 'Escolher a cor da fonte', valor: 'valor.corFonte', dica: 'Cor da fonte|Muda a cor do texto escolhido.',
    itens: [{ id: 'formatar.corFonte|auto', v: '', nome: 'Automática' }, '-', { cab: 'Cores padrão' }, ...CORES_DOC.map(([h, nome]) => ({ id: 'formatar.corFonte|' + h, v: '#' + h, nome, cor: '#' + h }))] },
  realceDoc: { nome: 'Cor de realce', ic: 'n:realce', direto: 'formatar.realce', seta: 'Escolher a cor de realce', dica: 'Cor de realce do texto|Pinta o fundo do texto, como um marca-texto.',
    itens: [...REALCES_DOC.map(([k, nome]) => ({ id: 'formatar.realce|' + k, nome, cor: REALCES[k] })), '-', { id: 'formatar.realce|nenhum', nome: 'Sem cor' }] },
  caixaDoc: { nome: 'Maiúsculas e minúsculas', ic: 'n:caixaLetras', dica: 'Maiúsculas e minúsculas|Muda as letras do texto escolhido (Shift+F3 troca em volta).',
    itens: [{ id: 'formatar.caixa|frase', nome: 'Primeira letra da frase em maiúscula.' }, { id: 'formatar.caixa|minusculas', nome: 'minúsculas' }, { id: 'formatar.caixa|maiusculas', nome: 'MAIÚSCULAS' },
      { id: 'formatar.caixa|palavras', nome: 'Colocar Cada Palavra Em Maiúscula' }, { id: 'formatar.caixa|alternar', nome: 'aLTERNAR mAIÚSC./mINÚSC.' }] },
  /* v0.6.108: Biblioteca de Marcadores e de Numeração, como no Word */
  marcadoresDoc: { nome: 'Marcadores', ic: 'lista', direto: 'formatar.lista', seta: 'Biblioteca de marcadores', dica: 'Marcadores|Põe um marcador em cada parágrafo; na setinha, escolha o desenho.',
    itens: [{ cab: 'Biblioteca de Marcadores' }, ...MARCAS_DOC.map(([m, nome]) => ({ id: 'formatar.lista|' + m, nome: `${m}   ${nome}` })), '-', 'formatar.novoMarcador'] },
  numeradaDoc: { nome: 'Numeração', ic: 'numerada', direto: 'formatar.numerada', seta: 'Biblioteca de numeração', dica: 'Numeração|Lista 1, 2, 3; na setinha, outros números, recomeçar e definir o valor.',
    itens: [{ cab: 'Biblioteca de Numeração' }, ...NUMEROS_DOC.map(([fmt, txt, nome]) => ({ id: `formatar.numerada|${fmt}|${txt}`, nome })), '-', 'formatar.listaNiveis', '-', 'formatar.novoFormatoNumero', 'formatar.reiniciarNumeracao', 'formatar.valorNumeracao'] },
  /* v0.6.112: Lista de Vários Níveis com a setinha, como no Word */
  niveisDoc: { nome: 'Lista de Vários Níveis', ic: 'numerada', direto: 'formatar.listaNiveis', seta: 'Lista de vários níveis', dica: 'Lista de Vários Níveis|Lista 1 / 1.1 / 1.1.1; na setinha, defina uma lista sua.',
    itens: [{ cab: 'Biblioteca de Listas' }, { id: 'formatar.listaNiveis', nome: '1.  1.1.  1.1.1.' }, '-', 'formatar.novaListaNiveis'] },
  colarPl: { nome: 'Colar', ic: 'colar', principal: true, direto: 'editar.colar', seta: 'Opções de Colagem', dica: 'Colar|Cola o que foi copiado; na setinha, Fórmulas, Transpor, Valores, Formatação, Colar Vínculo e Colar Especial.', /* v0.6.198 (R51): como o Colar do Excel 365 */
    itens: [{ id: 'editar.colar', nome: 'Colar' }, { id: 'editar.colar|formulas', nome: 'Fórmulas', ic: 'funcao' }, { id: 'editar.colar|transpor', nome: 'Transpor', ic: 'n:transpor' }, { id: 'editar.colarValores', nome: 'Valores', ic: 'n:colarValores' }, { id: 'editar.colar|formatos', nome: 'Formatação', ic: 'pincel' }, { id: 'editar.colar|vinculo', nome: 'Colar Vínculo', ic: 'link' }, '-', { id: 'editar.colarEspecial', nome: 'Colar Especial…' }] },
  colarDoc: { nome: 'Colar', ic: 'colar', direto: 'editar.colar', seta: 'Opções de colagem', dica: 'Colar|Cola o que foi copiado; na setinha, cola só o texto.',
    itens: [{ id: 'editar.colar', nome: 'Manter Formatação Original' }, { id: 'editar.colarMesclar', nome: 'Mesclar Formatação' }, { id: 'editar.colarTexto', nome: 'Manter Somente Texto' }, '-', { id: 'editar.colarEspecial', nome: 'Colar Especial…' }] }, /* v0.6.154: Mesclar e Colar Especial, como no Word */
  temasDoc: { nome: 'Temas', ic: 'n:temasDoc', dica: 'Temas|As cores e as fontes do documento de uma vez, com os temas do Office.', itens: ['Office', 'Office 2013 - 2022', 'Office 2007 - 2010', 'Faceta', 'Íon', 'Retrospectiva', 'Integral'].map((t) => ({ id: 'design.tema|' + t, nome: t })) }, /* v0.6.156 (0.7.7c) */
  conjuntoEstilosDoc: { nome: 'Conjunto de Estilos', ic: 'n:conjuntoEstilos', dica: 'Conjunto de Estilos|O jeito dos Títulos 1, 2 e 3 do documento todo.', itens: ['Padrão (Word 2013+)', 'Básico (Simples)', 'Linhas (Simples)', 'Centralizado', 'Sombreado', 'Minimalista', 'Word 2010', 'Word 2003'].map((t) => ({ id: 'design.conjunto|' + t, nome: t })).concat(['-', 'design.redefinirConjunto', 'design.salvarConjunto']), extra: () => conjuntosPessoais().map((c) => ({ id: 'design.conjunto|' + c.nome, nome: c.nome, pessoal: true })), comando: 'design.conjunto' }, /* v0.6.206: galeria na faixa, como no Word */
  coresTemaDoc: { nome: 'Cores', ic: 'n:coresTema', dica: 'Cores|As cores do tema (as dos estilos e das formas que usam o tema).', itens: ['Office', 'Office 2013 - 2022', 'Office 2007 - 2010', 'Escala de Cinza', 'Azul', 'Verde', 'Laranja', 'Vermelho', 'Faceta', 'Íon', 'Retrospectiva', 'Integral'].map((t) => ({ id: 'design.cores|' + t, nome: t })) },
  fontesTemaDoc: { nome: 'Fontes', ic: 'n:fontesTema', dica: 'Fontes|A fonte dos títulos e a do corpo do tema.', itens: [['Office', 'Aptos Display / Aptos'], ['Office 2013 - 2022', 'Calibri Light / Calibri'], ['Office 2007 - 2010', 'Cambria / Calibri'], ['Calibri', 'Calibri'], ['Arial', 'Arial'], ['Times New Roman', 'Times New Roman'], ['Georgia', 'Georgia'], ['Verdana', 'Verdana'], ['Trebuchet MS', 'Trebuchet MS'], ['Century Gothic', 'Century Gothic'], ['Garamond', 'Garamond'], ['Cambria', 'Cambria']].map(([k, n]) => ({ id: 'design.fontes|' + k, nome: k === n ? k : `${k} (${n})` })) },
  efeitosTemaDoc: { nome: 'Efeitos', ic: 'n:efeitosTema', dica: 'Efeitos|O jeito das formas que usam o efeito do tema: sombra, brilho, reflexo (como o Design › Efeitos do Word).', /* v0.6.169 (0.8.1a) */
    itens: ['Office', 'Office 2007 - 2010', 'Sutil Sólido', 'Sombra Superior', 'Brilho na Borda', 'Reflexo', 'Sombra Extrema', 'Interno'].map((t) => ({ id: 'design.efeitos|' + t, nome: t })) },
  /* v0.6.170 (0.8.1b): Exibir › Janela › Alternar Janelas, a aba Leitura Avançada e Arquivo › Gerenciar Documento */
  alternarJanelasDoc: { nome: 'Alternar Janelas', ic: 'n:alternarJanelas', valor: 'valor.janelaAtual', dica: 'Alternar Janelas|As janelas abertas do Vértice; a escolhida vem para a frente.',
    itens: () => rotulosJanelas().map((j) => ({ id: 'exibir.alternarJanelas|' + j.id, v: j.id, nome: j.nome })) },
  larguraColunaIA: { nome: 'Largura da Coluna', ic: 'n:larguraColunaLeitura', valor: 'valor.larguraLeitura', dica: 'Largura da Coluna|A largura do texto enquanto lê.',
    itens: Object.entries(LARGURAS).map(([k, [n]]) => ({ id: 'leitura.largura|' + k, v: k, nome: n })) },
  corPaginaIA: { nome: 'Cor da Página', ic: 'n:corPagina', valor: 'valor.corLeitura', dica: 'Cor da Página|O fundo enquanto lê (Sépia e Inverter mudam também a letra).',
    itens: CORES_LEITURA.map(([k, n, c]) => ({ id: 'leitura.cor|' + k, v: k, nome: n, ...(c ? { cor: c } : {}) })) },
  focoLinhaIA: { nome: 'Foco de Linha', ic: 'n:focoLinha', valor: 'valor.focoLeitura', dica: 'Foco de Linha|Só 1, 3 ou 5 linhas claras; as setas mudam a linha.',
    itens: FOCOS.map(([n, nome]) => ({ id: 'leitura.foco|' + n, v: String(n), nome })) },
  gerenciarDoc: { nome: 'Gerenciar Documento', ic: 'n:gerenciarDoc', dica: 'Gerenciar Documento|Recuperar Documentos Não Salvos: como cada documento estava ao abrir, guardado 4 dias neste aparelho.',
    itens: [{ id: 'arquivo.recuperarNaoSalvos', nome: 'Recuperar Documentos Não Salvos', ic: 'n:recuperarDoc' }] },
  espacamentoParDoc: { nome: 'Espaçamento entre Parágrafos', ic: 'n:espacoPar', dica: 'Espaçamento entre Parágrafos|O espaço entre os parágrafos e entre as linhas do documento todo.', itens: [['nenhum', 'Nenhum espaçamento entre parágrafos'], ['compacto', 'Compacto'], ['apertado', 'Apertado'], ['aberto', 'Aberto'], ['relaxado', 'Relaxado'], ['duplo', 'Duplo'], ['padrao', 'Padrão do Word']].map(([k, n]) => ({ id: 'design.espacamento|' + k, nome: n })) },
  corPaginaDoc: { nome: 'Cor da Página', ic: 'n:corPagina', dica: 'Cor da Página|O fundo das folhas na tela (como no Word, não sai na impressão).', itens: [...[['FFFFFF', 'Branco'], ['FFF2CC', 'Amarelo claro'], ['DEEAF6', 'Azul claro'], ['E2EFD9', 'Verde claro'], ['FBE4D5', 'Laranja claro'], ['EDEDED', 'Cinza claro'], ['F2E6D9', 'Pergaminho']].map(([c, n]) => ({ id: 'design.corPagina|' + c, nome: n, cor: '#' + c })), '-', { id: 'design.corPagina|', nome: 'Sem Cor' }] },
  bordasParDoc: { marcaLigado: 1, marcaItem: 1, /* v0.6.285 (Grok 265.4): a lista marca as bordas que o parágrafo tem */ nome: 'Bordas', ic: 'n:bordaInfPar', direto: 'paragrafo.borda', seta: 'Escolher a borda', dica: 'Bordas|Linhas em volta do parágrafo escolhido; na setinha, os lados, a Linha Horizontal e a janela Bordas e Sombreamento.', /* v0.6.155 (0.7.7b) */
    itens: [{ id: 'paragrafo.borda|inferior', nome: 'Borda Inferior', ic: 'n:bordaInfPar' }, { id: 'paragrafo.borda|superior', nome: 'Borda Superior', ic: 'n:bordaSupPar' }, { id: 'paragrafo.borda|esquerda', nome: 'Borda Esquerda', ic: 'n:bordaEsqPar' }, { id: 'paragrafo.borda|direita', nome: 'Borda Direita', ic: 'n:bordaDirPar' }, '-', { id: 'paragrafo.borda|nenhuma', nome: 'Nenhuma Borda', ic: 'n:semBordaPar' }, { id: 'paragrafo.borda|todas', nome: 'Todas as Bordas', ic: 'n:todasBordasPar' }, { id: 'paragrafo.borda|externas', nome: 'Bordas Externas', ic: 'n:bordasExtPar' }, { id: 'paragrafo.borda|internas', nome: 'Bordas Internas', ic: 'n:bordasIntPar' }, '-', { id: 'paragrafo.linhaHorizontal', nome: 'Linha Horizontal', ic: 'n:linhaHorizontal' }, { id: 'paragrafo.bordasSombreamento', nome: 'Bordas e Sombreamento…', ic: 'n:bordasSombreamento' }] },
  sombreamentoParDoc: { nome: 'Sombreamento', ic: 'n:sombreamentoPar', direto: 'paragrafo.sombreamento|D9D9D9', seta: 'Escolher a cor do sombreamento', dica: 'Sombreamento|Pinta o fundo do parágrafo escolhido.',
    itens: [...[['D9D9D9', 'Cinza claro'], ['BFBFBF', 'Cinza'], ['FFF2CC', 'Amarelo claro'], ['DEEAF6', 'Azul claro'], ['E2EFD9', 'Verde claro'], ['FBE4D5', 'Laranja claro'], ['FFC7CE', 'Vermelho claro'], ['EDE7F6', 'Lilás claro']].map(([c, n]) => ({ id: 'paragrafo.sombreamento|' + c, nome: n, cor: '#' + c })), '-', { id: 'paragrafo.sombreamento|', nome: 'Sem Cor' }, { id: 'paragrafo.bordasSombreamento|sombreamento', nome: 'Mais Cores…' }] },
  capitularDoc: { nome: 'Letra Capitular', ic: 'n:capitular', dica: 'Letra Capitular|A primeira letra do parágrafo grande, ocupando várias linhas (no texto ou na margem).', /* v0.6.155 (0.7.7b) */
    itens: [{ id: 'inserir.capitular|none', nome: 'Nenhuma' }, { id: 'inserir.capitular|drop', nome: 'Capitular', ic: 'n:capitular' }, { id: 'inserir.capitular|margin', nome: 'Na Margem', ic: 'n:capitularMargem' }, '-', { id: 'inserir.opcoesCapitular', nome: 'Opções de Letra Capitular…' }] },
  efeitosTextoDoc: { nome: 'Efeitos de Texto e Tipografia', ic: 'n:efeitosTexto', dica: 'Efeitos de Texto e Tipografia|Contorno, sombra, relevo, brilho e reflexo; sombreamento e borda do caractere.', itens: ['formatar.contorno', 'formatar.sombra', 'formatar.relevo', 'formatar.baixoRelevo', { id: 'formatar.brilho', nome: 'Brilho…', ic: 'n:efeitoBrilho' }, { id: 'formatar.reflexo', nome: 'Reflexo…', ic: 'n:efeitoReflexo' } /* v0.6.248 */, '-', 'formatar.sombreamentoCaractere', 'formatar.bordaCaractere', '-', { id: 'formatar.janelaFonte', nome: 'Opções de Fonte…' }] }, /* v0.6.154 (0.7.7a) */
  espacamentoDoc: { nome: 'Espaçamento', ic: 'n:espacamento', valor: 'valor.espacamento', dica: 'Espaçamento de linha e parágrafo|O espaço entre as linhas e antes ou depois do parágrafo.',
    itens: [...ESPACAMENTOS.map((v) => ({ id: 'formatar.espacamento|' + v, v, nome: String(v.toFixed(v === 1.15 ? 2 : 1)).replace('.', ',') })), '-', 'formatar.espacoAntes', 'formatar.espacoDepois'] },
  estilosDoc: { nome: 'Estilos', ic: 'n:estilosDoc', valor: 'valor.estiloDoc', dica: 'Estilos|Normal para o texto; Título 1, 2 e 3 para as seções (aparecem no sumário).',
    itens: [{ id: 'formatar.estilo|normal', v: 'normal', nome: 'Normal' }, { id: 'estilos.rapido|No Spacing', nome: 'Sem Espaçamento' }, { id: 'formatar.estilo|t1', v: 't1', nome: 'Título 1' }, { id: 'formatar.estilo|t2', v: 't2', nome: 'Título 2' }, { id: 'formatar.estilo|t3', v: 't3', nome: 'Título 3' }, /* v0.6.156: os estilos rápidos do Word */ ...[['Title', 'Título'], ['Subtitle', 'Subtítulo'], ['Subtle Emphasis', 'Ênfase Sutil'], ['Emphasis', 'Ênfase'], ['Intense Emphasis', 'Ênfase Intensa'], ['Strong', 'Forte'], ['Quote', 'Citação'], ['Intense Quote', 'Citação Intensa'], ['Subtle Reference', 'Referência Sutil'], ['Intense Reference', 'Referência Intensa'], ['Book Title', 'Título do Livro'], ['List Paragraph', 'Parágrafo da Lista']].map(([k, n]) => ({ id: 'estilos.rapido|' + k, nome: n })), '-', { id: 'estilos.novo', nome: 'Criar um Estilo…' }, { id: 'formatar.limpar', nome: 'Limpar Formatação' }, { id: 'estilos.aplicarJanela', nome: 'Aplicar Estilos…' }] },
  margensDoc: { nome: 'Margens', ic: 'n:margens', valor: 'valor.margensDoc', dica: 'Margens|O espaço em branco em volta do texto, em todas as páginas.',
    itens: [...Object.entries(MARGENS_DOC).map(([k, m]) => ({ id: 'pagina.margens|' + k, v: k, nome: m.nome, dica: `${m.nome}|${m.dica}` })), '-', { id: 'pagina.reduzir', nome: 'Reduzir uma Página', ic: 'n:reduzirPagina', dica: 'Reduzir uma Página|Diminui um pouco a letra do documento todo para ele ficar com uma página a menos (Ctrl+Z desfaz).' }], fim: { id: 'pagina.configurar|margens', nome: 'Margens Personalizadas…' } },
  orientacaoDoc: { nome: 'Orientação', ic: 'n:orientacao', valor: 'valor.orientacaoDoc', dica: 'Orientação|Página em pé (retrato) ou deitada (paisagem).',
    itens: [{ id: 'pagina.orientacao|retrato', v: 'retrato', nome: 'Retrato' }, { id: 'pagina.orientacao|paisagem', v: 'paisagem', nome: 'Paisagem' }] },
  papelDoc: { nome: 'Tamanho', ic: 'n:tamanhoPapel', valor: 'valor.papelDoc', dica: 'Tamanho|O tamanho da folha.',
    itens: Object.entries(PAPEIS_DOC).map(([k, p]) => ({ id: 'pagina.tamanho|' + k, v: k, nome: p.nome, dica: `${p.nome}|${p.dica}` })), fim: { id: 'pagina.configurar|papel', nome: 'Mais Tamanhos de Papel…' } },
  /* v0.6.113 (0.7.1a): Inserir › Tabela, como no Word: a grade em cima e Inserir Tabela… embaixo */
  imagensDoc: { nome: 'Imagens', ic: 'imagem', direto: 'inserir.imagem', seta: 'De onde vem a imagem', dica: 'Imagens|Do aparelho ou uma foto da tela.', itens: [{ id: 'inserir.imagem', nome: 'Deste Dispositivo…', ic: 'imagem' }, { id: 'inserir.instantaneo', nome: 'Instantâneo de Tela…', ic: 'n:instantaneo' }] }, /* v0.6.248 */
  tabelaDoc: { nome: 'Tabela', ic: 'tabela', dica: 'Tabela|Escolha na grade quantas colunas e linhas; ou Inserir Tabela… para dizer o número.',
    topo: (p) => createElement(GradeTabela, p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 320 : 232), itens: [{ id: 'inserir.tabela', nome: 'Inserir Tabela…', ic: 'tabela' }, { id: 'tabelaDoc.desenhar', nome: 'Desenhar Tabela', ic: 'n:lapisTabela' } /* v0.6.207: como no Word */, { id: 'inserir.textoEmTabela', nome: 'Converter Texto em Tabela…', ic: 'n:textoEmTabela' }, { id: 'inserir.planilhaDoc', nome: 'Planilha…', ic: 'n:planilhaNoDoc' } /* v0.6.248: no Word, Planilha do Excel */, { id: 'arquivo.ligacoes', nome: 'Ligações com Planilhas…', ic: 'n:ligacoes' } /* v0.6.250 */, { id: 'inserir.tabelaRapida', nome: 'Tabelas Rápidas…', ic: 'n:tabelaRapida' }] }, /* v0.6.120; v0.6.124: Tabelas Rápidas */
  /* v0.6.209 (0.8.13c): Arquivo › Exportar como Imagem (PNG): a página do cursor ou todas (um .zip) */
  exportarImagemDoc: { nome: 'Exportar como Imagem', ic: 'n:imagemArq', dica: 'Exportar como Imagem|Salva a página como imagem PNG, sem cursor e sem balões.',
    itens: [{ id: 'arquivo.exportarImagemDoc|atual', nome: 'Esta Página (PNG)', ic: 'n:imagemArq' }, { id: 'arquivo.exportarImagemDoc|todas', nome: 'Todas as Páginas (.zip com PNG)', ic: 'n:imagemArq' }] },
  /* v0.6.208 (0.8.13b): Exibir › Macros, como no Word; gravando, Gravar Macro vira Parar Gravação e aparece Pausar/Continuar */
  macrosDoc: { nome: 'Macros', ic: 'n:macros', dica: 'Macros|Grave o que você faz e repita com um clique ou um atalho.',
    itens: () => (estadoGravacao.gravando ? ['exibir.macros', { id: 'exibir.gravarMacro', nome: 'Parar Gravação', ic: 'n:macroParar' }, { id: 'exibir.pausarMacro', nome: estadoGravacao.pausado ? 'Continuar Gravação' : 'Pausar Gravação', ic: 'n:macroPausar' }] : ['exibir.macros', 'exibir.gravarMacro']) },
  /* v0.6.115 (0.7.1b): Layout da Tabela › Selecionar e Excluir, como no Word */
  selecionarTabDoc: { nome: 'Selecionar', ic: 'n:selCelula', dica: 'Selecionar|Escolhe a célula, a coluna, a linha ou a tabela inteira do cursor.',
    itens: [{ id: 'tabelaDoc.selecionar|celula', nome: 'Selecionar Célula', ic: 'n:selCelula' }, { id: 'tabelaDoc.selecionar|coluna', nome: 'Selecionar Coluna', ic: 'n:selColuna' }, { id: 'tabelaDoc.selecionar|linha', nome: 'Selecionar Linha', ic: 'n:selLinha' }, { id: 'tabelaDoc.selecionar|tabela', nome: 'Selecionar Tabela', ic: 'tabela' }] },
  excluirTabDoc: { nome: 'Excluir', ic: 'n:excluirTab', dica: 'Excluir|Tira as colunas, as linhas ou a tabela inteira do cursor.',
    itens: [{ id: 'tabelaDoc.excluir|celulas', nome: 'Excluir Células…', ic: 'n:selCelula' }, { id: 'tabelaDoc.excluir|colunas', nome: 'Excluir Colunas', ic: 'n:colunaMenos' }, { id: 'tabelaDoc.excluir|linhas', nome: 'Excluir Linhas', ic: 'n:linhaMenos' }, { id: 'tabelaDoc.excluir|tabela', nome: 'Excluir Tabela', ic: 'n:excluirTab' }] },
  /* v0.6.117 (0.7.1c): Design da Tabela › Estilos (galeria), Sombreamento e Bordas, como no Word */
  estilosTabDoc: { nome: 'Estilos de Tabela', ic: 'n:tabEstilos', valor: 'valor.estiloTabDoc', dica: 'Estilos de Tabela|Cabeçalho, tiras e bordas prontos; ligue e desligue as partes em Opções de Estilo.',
    topo: (p) => createElement(GaleriaEstilosTab, p), larga: () => 300, itens: [{ id: 'tabelaDoc.modificarEstilo', nome: 'Modificar Estilo de Tabela…', ic: 'n:estiloTabela' }, { id: 'tabelaDoc.estilo|nenhum', nome: 'Limpar estilo da tabela' }, { id: 'tabelaDoc.novoEstilo', nome: 'Novo Estilo de Tabela…', ic: 'n:estiloTabela' }, { id: 'tabelaDoc.excluirEstilo', nome: 'Excluir Estilo de Tabela', ic: 'lixeira' }] }, /* v0.6.157: criar, modificar e excluir, como no Word */
  sombreamentoDoc: { nome: 'Sombreamento', ic: 'n:balde', dica: 'Sombreamento|Pinta o fundo das células escolhidas.',
    topo: (p) => createElement(PaletaSombreamento, { ...p, cores: [['Cores claras', CORES_CLARAS_TAB], ['Cores padrão', CORES_DOC]] }), larga: () => 260,
    itens: [{ id: 'tabelaDoc.sombrear|auto', nome: 'Sem Cor' }] },
  /* v0.6.123: Design da Tabela › Bordas: a caneta (estilo, espessura, cor), como no Word */
  estiloCanetaDoc: { nome: 'Estilo da Caneta', ic: 'n:estiloCaneta', valor: 'valor.estiloCaneta', dica: 'Estilo da Caneta|O tipo de linha das bordas: simples, tracejada, pontilhada, dupla.',
    itens: [['single', 'Linha simples'], ['dashed', 'Tracejada'], ['dotted', 'Pontilhada'], ['double', 'Dupla'], ['dotDash', 'Traço e ponto']].map(([k, n]) => ({ id: 'tabelaDoc.estiloCaneta|' + k, v: k, nome: n, classe: 'dc-caneta-' + k })) },
  espessuraDoc: { nome: 'Espessura da Caneta', curto: 'Espessura', ic: 'n:espessura', valor: 'valor.espessura', dica: 'Espessura da Caneta|A grossura das bordas, de ¼ a 3 pt.',
    itens: [[2, '¼ pt'], [4, '½ pt'], [6, '¾ pt'], [8, '1 pt'], [12, '1 ½ pt'], [18, '2 ¼ pt'], [24, '3 pt']].map(([k, n]) => ({ id: 'tabelaDoc.espessura|' + k, v: String(k), nome: n, classe: 'dc-esp-' + k })) },
  corCanetaDoc: { nome: 'Cor da Caneta', curto: 'Cor', ic: 'n:corCaneta', valor: 'valor.corCaneta', dica: 'Cor da Caneta|A cor das bordas que você põe com Bordas ou com o Pincel.',
    topo: (p) => createElement(PaletaSombreamento, { ...p, cmd: 'tabelaDoc.corCaneta', rotulo: 'Cor da caneta', cores: [['Cores padrão', CORES_DOC]] }), larga: () => 260,
    itens: [{ id: 'tabelaDoc.corCaneta|auto', v: '', nome: 'Automática' }] },
  bordasTabDoc: { nome: 'Bordas', ic: 'n:bordas', dica: 'Bordas|Põe ou tira as bordas das células escolhidas, com a caneta escolhida (estilo, espessura e cor).',
    itens: [{ id: 'tabelaDoc.bordas|inferior', nome: 'Borda Inferior', ic: 'n:bdInf' }, { id: 'tabelaDoc.bordas|superior', nome: 'Borda Superior', ic: 'n:bdSup' }, { id: 'tabelaDoc.bordas|esquerda', nome: 'Borda Esquerda', ic: 'n:bdEsq' }, { id: 'tabelaDoc.bordas|direita', nome: 'Borda Direita', ic: 'n:bdDir' }, '-', { id: 'tabelaDoc.bordas|nenhuma', nome: 'Sem Borda', ic: 'n:bdNenhuma' }, { id: 'tabelaDoc.bordas|todas', nome: 'Todas as Bordas', ic: 'n:bdTodas' }, { id: 'tabelaDoc.bordas|externas', nome: 'Bordas Externas', ic: 'n:bdExternas' }, { id: 'tabelaDoc.bordas|internas', nome: 'Bordas Internas', ic: 'n:bdInternas' }, '-', { id: 'tabelaDoc.bordas|horizInterna', nome: 'Borda Horizontal Interna', ic: 'n:bdHoriz' }, { id: 'tabelaDoc.bordas|vertInterna', nome: 'Borda Vertical Interna', ic: 'n:bdVert' }] },
  /* v0.6.119 (0.7.1d): Layout da Tabela › Alinhamento (as 9 posições) e AutoAjuste */
  alinharCelDoc: { nome: 'Alinhamento', ic: 'n:alinharCel', dica: 'Alinhamento|Põe o texto das células escolhidas em cima, no meio ou embaixo, e à esquerda, no centro ou à direita.',
    topo: (p) => createElement(GradeAlinhar, p), cmd: 'tabelaDoc.alinhar', valor: 'valor.alinhCelDoc', itens: [] },
  autoAjusteDoc: { nome: 'AutoAjuste', ic: 'n:autoAjuste', dica: 'AutoAjuste|Colunas do tamanho do texto, da largura da folha, ou largura fixa.',
    itens: [{ id: 'tabelaDoc.autoajuste|conteudo', nome: 'AutoAjuste do Conteúdo' }, { id: 'tabelaDoc.autoajuste|janela', nome: 'AutoAjuste da Janela' }, { id: 'tabelaDoc.autoajuste|fixa', nome: 'Largura Fixa da Coluna' }] },
  /* v0.6.136 (0.7.3f): Design do Gráfico, como no Word */
  tipoGrafDoc: { nome: 'Alterar Tipo de Gráfico', curto: 'Alterar Tipo', ic: 'n:alterarTipoGraf', dica: 'Alterar Tipo|Colunas, barras, linha, área, pizza, rosca ou dispersão, com os mesmos dados.',
    itens: [['colunas', 'Colunas'], ['barras', 'Barras'], ['linha', 'Linha'], ['area', 'Área'], ['pizza', 'Pizza'], ['rosca', 'Rosca'], ['dispersao', 'Dispersão (X Y)'], ['combinado', 'Colunas + Linha']].map(([k, n]) => ({ id: 'graficoDoc.tipo|' + k, nome: n })) },
  tituloGrafDoc: { nome: 'Título do Gráfico', curto: 'Título', ic: 'n:tituloGraf', dica: 'Título do Gráfico|Mostra ou esconde o título em cima do gráfico (o texto muda em Editar Dados).',
    itens: [{ id: 'graficoDoc.titulo|nenhum', nome: 'Nenhum' }, { id: 'graficoDoc.titulo|acima', nome: 'Acima do Gráfico' }] },
  legendaGrafDoc: { nome: 'Legenda', ic: 'n:legendaGraf', dica: 'Legenda|Onde fica a lista das séries com as cores.',
    itens: [['nao', 'Nenhuma'], ['dir', 'Direita'], ['cima', 'Superior'], ['esq', 'Esquerda'], ['baixo', 'Inferior']].map(([k, n]) => ({ id: 'graficoDoc.legenda|' + k, nome: n })) },
  rotulosGrafDoc: { nome: 'Rótulos de Dados', curto: 'Rótulos', ic: 'n:rotulosGraf', dica: 'Rótulos de Dados|Mostra o valor em cima de cada barra, ponto ou fatia.',
    itens: [{ id: 'graficoDoc.rotulos|nao', nome: 'Nenhum' }, { id: 'graficoDoc.rotulos|sim', nome: 'Mostrar' }] },
  /* v0.6.186 a v0.6.188 (0.8.6): Gráfico no Quadro (Inserir › Gráfico e a aba Design do Gráfico) */
  inserirGrafQ: { nome: 'Gráfico', ic: 'grafico', dica: 'Gráfico|Colunas, barras, linha, pizza e os da qualidade (Pareto, Carta de controle, Histograma, Velocímetro). Os dados ficam numa tabelinha, vêm de uma planilha ou são contados dos post-its.',
    itens: [['colunas', 'Colunas'], ['barras', 'Barras'], ['linha', 'Linha'], ['area', 'Área'], ['pizza', 'Pizza'], ['rosca', 'Rosca'], ['dispersao', 'Dispersão (X Y)'], ['combinado', 'Colunas + Linha'], ['pareto', 'Pareto'], ['controle', 'Carta de controle'], ['histograma', 'Histograma'], ['velocimetro', 'Velocímetro']].map(([k, n]) => ({ id: 'inserir.grafico|' + k, nome: n })) },
  tipoGrafQ: { nome: 'Alterar Tipo de Gráfico', curto: 'Alterar Tipo', ic: 'n:alterarTipoGraf', dica: 'Alterar Tipo|Os 8 do Word e os da qualidade, com os mesmos dados.',
    itens: [['colunas', 'Colunas'], ['barras', 'Barras'], ['linha', 'Linha'], ['area', 'Área'], ['pizza', 'Pizza'], ['rosca', 'Rosca'], ['dispersao', 'Dispersão (X Y)'], ['combinado', 'Colunas + Linha'], ['pareto', 'Pareto'], ['controle', 'Carta de controle'], ['histograma', 'Histograma'], ['velocimetro', 'Velocímetro']].map(([k, n]) => ({ id: 'grafQ.tipo|' + k, nome: n })) },
  tituloGrafQ: { nome: 'Título do Gráfico', curto: 'Título', ic: 'n:tituloGraf', dica: 'Título do Gráfico|Mostra ou esconde o título em cima do gráfico (o texto muda em Editar Dados).',
    itens: [{ id: 'grafQ.titulo|nenhum', nome: 'Nenhum' }, { id: 'grafQ.titulo|acima', nome: 'Acima do Gráfico' }] },
  legendaGrafQ: { nome: 'Legenda', ic: 'n:legendaGraf', dica: 'Legenda|Onde fica a lista das séries com as cores.',
    itens: [['nao', 'Nenhuma'], ['dir', 'Direita'], ['cima', 'Superior'], ['esq', 'Esquerda'], ['baixo', 'Inferior']].map(([k, n]) => ({ id: 'grafQ.legenda|' + k, nome: n })) },
  rotulosGrafQ: { nome: 'Rótulos de Dados', curto: 'Rótulos', ic: 'n:rotulosGraf', dica: 'Rótulos de Dados|Mostra o valor em cima de cada barra, ponto ou fatia.',
    itens: [{ id: 'grafQ.rotulos|nao', nome: 'Nenhum' }, { id: 'grafQ.rotulos|sim', nome: 'Mostrar' }] },
  estiloGrafQ: { nome: 'Estilos Rápidos de Gráfico', curto: 'Estilos Rápidos', ic: 'n:estiloForma', dica: 'Estilos Rápidos|O visual inteiro de uma vez: Clássico, Limpo, Apresentação, Escuro, Semáforo da qualidade e Mínimo.', /* v0.6.264 */
    itens: ESTILOS_RAPIDOS.map(([k, n, d]) => ({ id: 'grafQ.estilo|' + k, nome: n, dica: d })) },
  layoutGrafQ: { nome: 'Layout Rápido de Gráfico', curto: 'Layout Rápido', ic: 'n:legendaGraf', dica: 'Layout Rápido|Onde ficam o título, a legenda, os valores e o nome dos eixos.',
    itens: LAYOUTS_RAPIDOS.map(([k, n]) => ({ id: 'grafQ.layout|' + k, nome: n })) },
  coresGrafQ: { nome: 'Cores do Gráfico', curto: 'Cores', ic: 'grafico', dica: 'Cores do Gráfico|Paletas prontas (a Semáforo e a Cinza com destaque são boas para metas).',
    itens: PALETAS.map(([k, n]) => ({ id: 'grafQ.cores|' + k, nome: n })) },
  /* v0.6.135 (0.7.3e): Página Inicial › Selecionar e Organizar › Alinhar e Agrupar, como no Word */
  /* v0.6.160 (0.7.8b): Localizar (Localizar, Localização Avançada, Ir para), os níveis da Estrutura de Tópicos */
  iniciarMalaDoc: { nome: 'Iniciar Mala Direta', curto: 'Iniciar', ic: 'n:iniciarMala', dica: 'Iniciar Mala Direta|Cartas, diretório ou de volta a documento normal.',
    itens: [{ id: 'mala.tipo|cartas', nome: 'Cartas' }, { id: 'mala.tipo|envelopes', nome: 'Envelopes…' }, { id: 'mala.tipo|etiquetas', nome: 'Etiquetas…' }, { id: 'mala.tipo|diretorio', nome: 'Diretório' }, { id: 'mala.tipo|normal', nome: 'Documento Normal do Word' }] }, /* v0.6.162 (0.7.9) */
  destinatariosMalaDoc: { nome: 'Selecionar Destinatários', curto: 'Destinatários', ic: 'n:destinatariosMala', dica: 'Selecionar Destinatários|Uma lista nova ou uma existente (Planilha do Vértice, .xlsx ou .csv).', itens: ['mala.novaLista', 'mala.usarLista'] },
  campoMalaDoc: { nome: 'Inserir Campo de Mesclagem', curto: 'Campo', ic: 'n:campoMala', direto: 'mala.campo', seta: 'Os campos da lista', dica: 'Inserir Campo de Mesclagem|Põe um campo da lista no texto; na setinha, cada campo.',
    itens: () => (MALA_FAIXA.campos.length ? MALA_FAIXA.campos.map((c) => ({ id: 'mala.campo|' + c, nome: c, ic: 'n:campoMala' })) : [{ cab: 'Escolha os destinatários primeiro' }]) },
  regrasMalaDoc: { nome: 'Regras', ic: 'n:regrasMala', dica: 'Regras|Os campos do Word para a mala direta.',
    itens: [{ id: 'mala.regra|perguntar', nome: 'Perguntar…' }, { id: 'mala.regra|preencher', nome: 'Preencher…' }, { id: 'mala.regra|se', nome: 'Se...Então...Senão…' }, { id: 'mala.regra|registro', nome: 'Mesclar Número do Registro' }, { id: 'mala.regra|sequencia', nome: 'Mesclar Número da Sequência' }, { id: 'mala.regra|proximo', nome: 'Próximo Registro' }, { id: 'mala.regra|proximoSe', nome: 'Próximo Registro Se…' }, { id: 'mala.regra|indicador', nome: 'Definir Indicador…' }, { id: 'mala.regra|ignorarSe', nome: 'Ignorar Registro Se…' }] }, /* v0.6.163 */
  concluirMalaDoc: { nome: 'Concluir e Mesclar', curto: 'Concluir', ic: 'n:concluirMala', dica: 'Concluir e Mesclar|Um documento com todas as cartas, ou imprimir e salvar em PDF.',
    itens: [{ id: 'mala.concluir|documento', nome: 'Editar Documentos Individuais…' }, { id: 'mala.concluir|pdf', nome: 'Imprimir Documentos (ou PDF)…' }] },
  acessibilidadeDoc: { nome: 'Verificar Acessibilidade', curto: 'Acessibilidade', ic: 'n:acessibilidade', direto: 'revisao.acessibilidade', seta: 'Mais opções de Acessibilidade', dica: 'Verificar Acessibilidade|Procura o que atrapalha quem usa leitor de tela; na setinha, o Texto Alternativo.',
    itens: ['revisao.acessibilidade', 'imagemDoc.textoAlt'] }, /* v0.6.161 (0.7.8c) */
  problemasDoc: { nome: 'Verificar se Há Problemas', curto: 'Problemas', ic: 'n:inspecionar', dica: 'Verificar se Há Problemas|Antes de mandar o arquivo: inspecionar o que vai escondido, a acessibilidade e a compatibilidade com o Word antigo.',
    itens: ['arquivo.inspecionar', 'revisao.acessibilidade', 'arquivo.compatibilidade'] },
  localizarDoc: { nome: 'Localizar', ic: 'localizar', direto: 'editar.localizar', seta: 'Mais opções de Localizar', dica: 'Localizar|Procura um texto; na setinha, a Localização Avançada (com opções, formato e caracteres especiais) e o Ir para.',
    itens: ['editar.localizar', 'editar.localizacaoAvancada', 'editar.irPara'] },
  nivelTopicosDoc: { nome: 'Nível do Tópico', curto: 'Nível', ic: 'n:nivelTopico', valor: 'valor.nivelTopico', dica: 'Nível do Tópico|Título 1 a 9 ou Corpo de Texto, para o parágrafo do cursor.',
    itens: [...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: 'topicos.nivel|' + n, v: String(n), nome: 'Nível ' + n })), { id: 'topicos.nivel|corpo', v: '10', nome: 'Corpo de Texto' }] },
  mostrarNivelDoc: { nome: 'Mostrar Nível', ic: 'n:mostrarNivel', valor: 'valor.mostrarNivel', dica: 'Mostrar Nível|Mostra só os Títulos até o nível escolhido.',
    itens: [...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: 'topicos.mostrarNivel|' + n, v: String(n), nome: 'Nível ' + n })), { id: 'topicos.mostrarNivel|todos', v: 'todos', nome: 'Todos os Níveis' }] },
  selecionarDoc: { nome: 'Selecionar', ic: 'n:selecionarObj', acende: 'editar.selecionarObjetos', marcaLigado: true, /* v0.6.143 (Grok 6): acende com o laço ligado, como no Word */ dica: 'Selecionar|Todo o texto, só as formas e imagens (Selecionar Objetos) ou o Painel de Seleção.',
    itens: [{ id: 'editar.selecionarTudo', nome: 'Selecionar Tudo', ic: 'selecionarTudo' }, { id: 'editar.selecionarObjetos', nome: 'Selecionar Objetos', ic: 'n:selecionarObj' }, { id: 'editar.selecionarSemelhante', nome: 'Selecionar Texto com Formatação Semelhante', ic: 'n:selSemelhante' }, { id: 'objetos.painel', nome: 'Painel de Seleção…', ic: 'n:painelSel' }] }, /* v0.6.160: Formatação Semelhante */
  alinharObjDoc: { nome: 'Alinhar', ic: 'n:alinharObj', valor: 'valor.refAlinhar', dica: 'Alinhar|Alinha a forma ou imagem na página ou na margem; com várias escolhidas (Ctrl + clique), umas com as outras.',
    itens: [...[['esq', 'Alinhar à Esquerda'], ['centro', 'Centralizar'], ['dir', 'Alinhar à Direita'], ['topo', 'Alinhar Parte Superior'], ['meio', 'Alinhar ao Meio'], ['base', 'Alinhar Parte Inferior']].map(([k, n]) => ({ id: 'objetos.alinhar|' + k, nome: n })),
      '-', { id: 'objetos.alinhar|distH', nome: 'Distribuir Horizontalmente' }, { id: 'objetos.alinhar|distV', nome: 'Distribuir Verticalmente' },
      '-', { id: 'objetos.alinhar|ref:pagina', v: 'pagina', nome: 'Alinhar à Página' }, { id: 'objetos.alinhar|ref:margem', v: 'margem', nome: 'Alinhar à Margem' }, { id: 'objetos.alinhar|ref:objetos', v: 'objetos', nome: 'Alinhar Objetos Selecionados' }] },
  /* v0.6.145 (0.7.5b): Revisão › Controle e Alterações, como no Word */
  partesRapidasDoc: { nome: 'Partes Rápidas', ic: 'n:partesRapidas', dica: 'Partes Rápidas|Trechos guardados neste aparelho, AutoTexto e Campos.', itens: ['partes.galeria', 'partes.autotexto', 'inserir.campoWord', 'partes.salvarSelecao', '-', 'campos.editar', 'campos.alternarTodos', 'campos.desvincular', 'campos.travar', 'campos.destravar', 'campos.proximo', 'campos.anterior'] }, /* v0.6.153: os códigos de campo (no Word ficam no botão direito) */ /* v0.6.152 (0.7.6d) */
  estiloBibDoc: { nome: 'Estilo', ic: 'n:estiloBib', dica: 'Estilo|O jeito das citações e da bibliografia: ABNT, APA ou Vancouver.', itens: ['referencias.estiloABNT', 'referencias.estiloAPA', 'referencias.estiloVancouver'] }, /* v0.6.151 (0.7.6c) */
  bibliografiaDoc: { nome: 'Bibliografia', ic: 'n:bibliografiaDoc', dica: 'Bibliografia|Lista as fontes do documento no estilo escolhido.', itens: ['referencias.referenciasBib', 'referencias.bibliografia', 'referencias.inserirBibliografia'] },
  sumarioDoc: { nome: 'Sumário', ic: 'n:sumarioDoc', dica: 'Sumário|Monta o sumário do documento a partir dos Títulos, com os números de página e links.', itens: ['referencias.sumario1', 'referencias.sumario2', 'referencias.sumarioManual', 'referencias.sumarioPersonalizado', 'referencias.removerSumario'] }, /* v0.6.148 (0.7.6a) */
  addTextoDoc: { nome: 'Adicionar Texto', ic: 'n:addTexto', dica: 'Adicionar Texto|Põe o parágrafo no sumário como Título 1, 2 ou 3, ou tira dele.', itens: ['referencias.addTexto0', 'referencias.addTexto1', 'referencias.addTexto2', 'referencias.addTexto3'] },
  proximaNotaDoc: { direto: 'referencias.proximaNota', seta: 'Mais opções de Próxima Nota', nome: 'Próxima Nota de Rodapé', ic: 'n:proximaNota', dica: 'Próxima Nota de Rodapé|Vai para a próxima nota de rodapé; no menu, a anterior e as notas de fim.', itens: ['referencias.proximaNota', 'referencias.notaAnterior', 'referencias.proximaNotaFim', 'referencias.notaFimAnterior'] },
  compararDoc: { nome: 'Comparar', ic: 'n:compararDoc', dica: 'Comparar|Compara duas versões ou junta as alterações de duas pessoas num documento novo.', itens: [{ id: 'revisao.comparar', nome: 'Comparar…', ic: 'n:compararDoc' }, { id: 'revisao.combinar', nome: 'Combinar…', ic: 'n:combinarDoc' }] }, /* v0.6.147 (0.7.5d) */
  idiomaDoc: { nome: 'Idioma', ic: 'n:idioma', dica: 'Idioma|O idioma do texto escolhido para o corretor, ou não verificar a ortografia.', itens: [{ id: 'revisao.idioma', nome: 'Definir Idioma de Revisão…', ic: 'n:idioma' }, { id: 'revisao.autocorrecao', nome: 'Opções de AutoCorreção…', ic: 'n:autocorrecao' }] }, /* v0.6.146 (0.7.5c) */
  mostrarComDoc: { nome: 'Mostrar Comentários', ic: 'n:mostrarCom', direto: 'revisao.mostrarComentarios', seta: 'Contextual ou Lista', valor: 'valor.comentariosVista', dica: 'Mostrar Comentários|Contextual: os balões na margem, ao lado do texto. Lista: todos os comentários num painel ao lado.', itens: [{ id: 'revisao.comentariosVista|contextual', v: 'contextual', nome: 'Contextual', ic: 'n:mostrarCom' }, { id: 'revisao.comentariosVista|lista', v: 'lista', nome: 'Lista', ic: 'n:comLista' }] }, /* v0.6.213 (0.8.15a): como no Word */
  mostrarMarcacaoDoc: { nome: 'Mostrar Marcação', ic: 'n:mostrarMarc', marcaLigado: true, dica: 'Mostrar Marcação|Escolha o que aparece: comentários, inserções e exclusões, formatação.', itens: ['revisao.mostrarComentarios', 'revisao.mostrarInsercoes', 'revisao.mostrarFormatacao'] },
  aceitarDoc: { direto: 'revisao.aceitar', seta: 'Mais opções de Aceitar', nome: 'Aceitar', ic: 'n:aceitar', dica: 'Aceitar|Mantém a alteração e vai para a próxima; no menu, só esta ou todas.',
    itens: ['revisao.aceitar', 'revisao.aceitarEsta', 'revisao.aceitarMostradas', 'revisao.aceitarTodas', 'revisao.aceitarTodasParar'] },
  rejeitarDoc: { direto: 'revisao.rejeitar', seta: 'Mais opções de Rejeitar', nome: 'Rejeitar', ic: 'n:rejeitar', dica: 'Rejeitar|Desfaz a alteração e vai para a próxima; no menu, só esta ou todas.',
    itens: ['revisao.rejeitar', 'revisao.rejeitarEsta', 'revisao.rejeitarMostradas', 'revisao.rejeitarTodas', 'revisao.rejeitarTodasParar'] },
  excluirComDoc: { direto: 'revisao.excluirComentario', seta: 'Mais opções de Excluir', nome: 'Excluir', ic: 'n:excluirCom', dica: 'Excluir|Exclui o comentário escolhido; no menu, os resolvidos ou todos do documento.', /* v0.6.144 (0.7.5a) */
    itens: [{ id: 'revisao.excluirComentario', nome: 'Excluir', ic: 'n:excluirCom' }, { id: 'revisao.excluirResolvidos', nome: 'Excluir Todos os Comentários Resolvidos' }, { id: 'revisao.excluirTodos', nome: 'Excluir Todos os Comentários do Documento' }] },
  agruparObjDoc: { nome: 'Agrupar', ic: 'n:agruparObj', dica: 'Agrupar|Junta as formas e imagens escolhidas (Ctrl + clique) numa só, que move e muda de tamanho junto.',
    itens: [{ id: 'objetos.agrupar|agrupar', nome: 'Agrupar' }, { id: 'objetos.agrupar|desagrupar', nome: 'Desagrupar' }] },
  /* v0.6.134 (0.7.3d): Inserir › Formas e Caixa de Texto; Formato da Forma */
  formasDoc: { cmd: 'inserir.formaDoc', nome: 'Formas', ic: 'n:formasDoc', dica: 'Formas|Linhas, setas, retângulos, fluxograma, estrelas e balões: escolha e arraste na folha.',
    topo: (p) => createElement(GaleriaFormas, p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 340 : 330), itens: [] },
  caixaTextoDoc: { nome: 'Caixa de Texto', ic: 'n:caixaTexto', dica: 'Caixa de Texto|Um quadro com texto que fica onde você puser: prontos (aviso, destaque, citação) ou desenhado.',
    topo: (p) => createElement(GaleriaCaixaTexto, p), larga: () => 320, itens: [{ id: 'inserir.caixaTexto|desenhar', nome: 'Desenhar Caixa de Texto', ic: 'n:caixaTexto' }] },
  alterarFormaDoc: { cmd: 'formaDoc.trocar', nome: 'Alterar Forma', curto: 'Alterar', ic: 'n:alterarForma', dica: 'Alterar Forma|Troca o desenho da forma, mantendo tamanho, cores e texto.',
    topo: (p) => createElement(GaleriaAlterarForma, p), larga: () => 330, itens: [] },
  estilosFormaDoc: { cmd: 'formaDoc.estilo', nome: 'Estilos de Forma', curto: 'Estilos', ic: 'n:estiloForma', dica: 'Estilos de Forma|Cor de fundo, contorno e letra prontos, nas cores do tema.',
    topo: (p) => createElement(GaleriaEstilosForma, p), larga: () => 312, itens: [] },
  preenchimentoFormaDoc: { nome: 'Preenchimento da Forma', curto: 'Preenchimento', ic: 'n:balde', valor: 'valor.formaDoc', dica: 'Preenchimento|A cor de dentro da forma, lisa ou em gradiente.',
    topo: (p) => createElement('div', null, createElement(PaletaSombreamento, { ...p, cmd: 'formaDoc.preenchimento', rotulo: 'Cor de preenchimento', cores: [['Neutras', [['000000', 'Preto'], ['595959', 'Cinza-escuro'], ['D9D9D9', 'Cinza-claro'], ['FFFFFF', 'Branco']]], ['Cores padrão', CORES_DOC]] }), createElement(GaleriaGradiente, p)), larga: () => 260,
    itens: [{ id: 'formaDoc.preenchimento|nenhum', nome: 'Sem Preenchimento' }], fim: { id: 'formaDoc.painel', nome: 'Mais Gradientes…' } }, /* v0.6.158: Gradiente */
  efeitosFormaDoc: { cmd: 'formaDoc.sombra', nome: 'Efeitos de Forma', curto: 'Efeitos', ic: 'n:efeitosForma', valor: 'valor.formaDoc', dica: 'Efeitos de Forma|Sombra, brilho em volta e bisel (relevo nas bordas), como no Word.',
    topo: (p) => createElement(GaleriaEfeitosForma, p), larga: () => 280, itens: [] }, /* v0.6.158 */
  contornoFormaDoc: { nome: 'Contorno da Forma', curto: 'Contorno', ic: 'n:contornoForma', dica: 'Contorno|A cor da linha em volta da forma (ou da linha).',
    topo: (p) => createElement(PaletaSombreamento, { ...p, cmd: 'formaDoc.contorno', rotulo: 'Cor do contorno', cores: [['Neutras', [['000000', 'Preto'], ['595959', 'Cinza-escuro'], ['A6A6A6', 'Cinza'], ['FFFFFF', 'Branco']]], ['Cores padrão', CORES_DOC]] }), larga: () => 260,
    itens: [{ id: 'formaDoc.contorno|nenhum', nome: 'Sem Contorno' }] },
  espessuraFormaDoc: { nome: 'Espessura do Contorno', curto: 'Espessura', ic: 'n:espessura', valor: 'valor.contornoFormaPeso', dica: 'Espessura|A grossura da linha.',
    itens: [[0.25, '¼ pt', 2], [0.5, '½ pt', 4], [0.75, '¾ pt', 6], [1, '1 pt', 8], [1.5, '1 ½ pt', 12], [3, '3 pt', 24], [6, '6 pt', 24]].map(([k, n, c]) => ({ id: 'formaDoc.espessura|' + k, v: String(k), nome: n, classe: 'dc-esp-' + c })) },
  tracoFormaDoc: { nome: 'Traços do Contorno', curto: 'Traços', ic: 'n:tracos', valor: 'valor.contornoFormaTraco', dica: 'Traços|Linha contínua, tracejada ou pontilhada.',
    itens: [['solid', 'Contínuo', 'single'], ['dash', 'Tracejado', 'dashed'], ['sysDot', 'Pontilhado', 'dotted'], ['dashDot', 'Traço e ponto', 'dotDash']].map(([k, n, c]) => ({ id: 'formaDoc.traco|' + k, v: k, nome: n, classe: 'dc-caneta-' + c })) },
  setasFormaDoc: { nome: 'Setas', ic: 'n:setasLinha', valor: 'valor.setasForma', dica: 'Setas|Ponta de seta no começo, no fim ou nos dois lados da linha.',
    itens: [['nenhuma', 'Sem Setas'], ['fim', 'Seta no Fim'], ['inicio', 'Seta no Início'], ['ambas', 'Setas nos Dois Lados']].map(([k, n]) => ({ id: 'formaDoc.setas|' + k, v: k, nome: n })) },
  direcaoFormaDoc: { nome: 'Direção do Texto', curto: 'Direção', ic: 'n:direcaoTexto', valor: 'valor.direcaoForma', dica: 'Direção do Texto|Texto deitado, ou em pé (de cima para baixo ou de baixo para cima).',
    itens: [['horz', 'Horizontal'], ['vert', 'Girar Todo o Texto 90°'], ['vert270', 'Girar Todo o Texto 270°']].map(([k, n]) => ({ id: 'formaDoc.direcao|' + k, v: k, nome: n })) },
  alinharFormaDoc: { nome: 'Alinhar Texto', ic: 'n:alinharCel', valor: 'valor.alinharForma', dica: 'Alinhar Texto|O texto em cima, no meio ou embaixo da forma.',
    itens: [['t', 'Em Cima'], ['ctr', 'No Meio'], ['b', 'Embaixo']].map(([k, n]) => ({ id: 'formaDoc.alinharTexto|' + k, v: k, nome: n })) },
  /* v0.6.133 (0.7.3c): Formato da Imagem › Ajustar, Estilos de Imagem e Organizar (também em Layout › Organizar), como no Word */
  correcoesImgDoc: { cmd: 'imagemDoc.correcoes', nome: 'Correções', ic: 'n:correcoes', valor: 'valor.figuraDoc', dica: 'Correções|Deixa a imagem mais clara ou mais escura, com mais ou menos contraste.',
    topo: (p) => createElement(GaleriaCorrecoes, p), larga: () => 300, itens: [] },
  artisticosImgDoc: { cmd: 'imagemDoc.artistico', nome: 'Efeitos Artísticos', ic: 'n:artisticos', valor: 'valor.figuraDoc', dica: 'Efeitos Artísticos|Lápis, aquarela, desfoque, mosaico e outros: a imagem fica parecendo desenho ou pintura.',
    topo: (p) => createElement(GaleriaArtisticos, p), larga: () => 360, itens: [] }, /* v0.6.158 (0.7.7e) */
  corImgDoc: { cmd: 'imagemDoc.cor', nome: 'Cor', ic: 'n:corImagem', valor: 'valor.figuraDoc', dica: 'Cor|Tons de cinza, preto e branco ou desbotada (boa para marca no fundo).',
    topo: (p) => createElement(GaleriaCor, p), larga: () => 300, itens: [] },
  transparenciaImgDoc: { cmd: 'imagemDoc.transparencia', nome: 'Transparência', ic: 'n:transparencia', valor: 'valor.figuraDoc', dica: 'Transparência|Deixa a imagem mais clarinha, deixando ver o que está atrás.',
    topo: (p) => createElement(GaleriaTransparencia, p), larga: () => 300, itens: [] },
  estilosImgDoc: { cmd: 'imagemDoc.estilo', nome: 'Estilos de Imagem', curto: 'Estilos', ic: 'n:estiloImagem', valor: 'valor.figuraDoc', dica: 'Estilos de Imagem|Moldura, sombra, cantos arredondados ou oval, prontos.',
    topo: (p) => createElement(GaleriaEstilosImg, p), larga: () => 300, itens: [] },
  bordaImgDoc: { nome: 'Borda da Imagem', curto: 'Borda', ic: 'n:bordaImagem', dica: 'Borda da Imagem|A cor da linha em volta da imagem (a espessura e o traço ficam nos botões de baixo).',
    topo: (p) => createElement(PaletaSombreamento, { ...p, cmd: 'imagemDoc.borda', rotulo: 'Cor da borda', cores: [['Neutras', [['000000', 'Preto'], ['595959', 'Cinza-escuro'], ['A6A6A6', 'Cinza'], ['FFFFFF', 'Branco']]], ['Cores padrão', CORES_DOC]] }), larga: () => 260,
    itens: [{ id: 'imagemDoc.borda|nenhuma', nome: 'Sem Contorno' }] },
  espessuraImgDoc: { nome: 'Espessura da Borda', curto: 'Espessura', ic: 'n:espessura', valor: 'valor.bordaPesoImg', dica: 'Espessura|A grossura da linha em volta da imagem.',
    itens: [[0.25, '¼ pt', 2], [0.5, '½ pt', 4], [1, '1 pt', 8], [1.5, '1 ½ pt', 12], [3, '3 pt', 24], [6, '6 pt', 24]].map(([k, n, c]) => ({ id: 'imagemDoc.borda|peso:' + k, v: String(k), nome: n, classe: 'dc-esp-' + c })) },
  tracoImgDoc: { nome: 'Traço da Borda', curto: 'Traços', ic: 'n:tracos', valor: 'valor.bordaTracoImg', dica: 'Traços|Linha contínua, tracejada, pontilhada ou de traço e ponto.',
    itens: [['solid', 'Contínuo', 'single'], ['dash', 'Tracejado', 'dashed'], ['sysDot', 'Pontilhado', 'dotted'], ['dashDot', 'Traço e ponto', 'dotDash']].map(([k, n, c]) => ({ id: 'imagemDoc.borda|traco:' + k, v: k, nome: n, classe: 'dc-caneta-' + c })) },
  posicaoImgDoc: { nome: 'Posição', ic: 'n:posicaoObj', valor: 'valor.figuraDoc', dica: 'Posição|Põe a imagem num canto, no meio ou na borda da página, com o texto em volta.',
    topo: (p) => createElement(GradePosicao, p), larga: () => 236, itens: [{ id: 'imagemDoc.layout', nome: 'Mais Opções de Layout…', ic: 'n:posicaoObj' }] },
  quebraImgDoc: { nome: 'Quebra de Texto Automática', curto: 'Quebra de Texto', ic: 'n:quebraTexto', valor: 'valor.quebraImgDoc', dica: 'Quebra de Texto|Como o texto fica em volta da imagem: na linha, em volta, em cima e embaixo, atrás ou na frente.',
    itens: [['inline', 'Alinhado com o Texto', 'qbInline'], ['quadrado', 'Quadrado', 'qbQuadrado'], ['comprimido', 'Comprimido', 'qbComprimido'], ['atraves', 'Através', 'qbAtraves'], ['superior', 'Superior e Inferior', 'qbSuperior'], ['atras', 'Atrás do Texto', 'qbAtras'], ['frente', 'Na Frente do Texto', 'qbFrente']]
      .map(([k, n, ic]) => ({ id: 'imagemDoc.quebra|' + k, v: k, nome: n, ic: 'n:' + ic })).concat(['-', { id: 'imagemDoc.layout', nome: 'Mais Opções de Layout…', ic: 'n:posicaoObj' }]) },
  avancarImgDoc: { nome: 'Avançar', ic: 'n:avancar', dica: 'Avançar|Põe a imagem por cima das outras (ou na frente do texto).',
    itens: [{ id: 'imagemDoc.avancar|avancar', nome: 'Avançar', ic: 'n:avancar' }, { id: 'imagemDoc.avancar|frente', nome: 'Trazer para a Frente', ic: 'n:avancar' }, { id: 'imagemDoc.avancar|frenteTexto', nome: 'Trazer para a Frente do Texto', ic: 'n:qbFrente' }] },
  recuarImgDoc: { nome: 'Recuar', ic: 'n:recuar', dica: 'Recuar|Põe a imagem por baixo das outras (ou atrás do texto).',
    itens: [{ id: 'imagemDoc.recuar|recuar', nome: 'Recuar', ic: 'n:recuar' }, { id: 'imagemDoc.recuar|tras', nome: 'Enviar para Trás', ic: 'n:recuar' }, { id: 'imagemDoc.recuar|trasTexto', nome: 'Enviar para Trás do Texto', ic: 'n:qbAtras' }] },
  girarImgDoc: { nome: 'Girar', ic: 'n:girarObj', dica: 'Girar|Gira 90° ou espelha a imagem. A bolinha em cima da imagem gira à mão (Shift: de 15 em 15°).',
    itens: [{ id: 'imagemDoc.girar|direita', nome: 'Girar 90° à Direita', ic: 'n:gir90d' }, { id: 'imagemDoc.girar|esquerda', nome: 'Girar 90° à Esquerda', ic: 'n:gir90e' }, { id: 'imagemDoc.girar|vertical', nome: 'Inverter Verticalmente', ic: 'n:invV' }, { id: 'imagemDoc.girar|horizontal', nome: 'Inverter Horizontalmente', ic: 'n:invH' }, '-', { id: 'imagemDoc.layout', nome: 'Mais Opções de Rotação…', ic: 'n:girarObj' }] },
  /* v0.6.126 (0.7.2a): Inserir › Cabeçalho e Rodapé, como no Word */
  cabecalhoDoc: { nome: 'Cabeçalho', ic: 'n:cabecalho', dica: 'Cabeçalho|O texto que se repete no alto de todas as páginas. Duplo clique no alto da folha também abre.',
    itens: [{ id: 'inserir.cabecalho|branco', nome: 'Em branco' }, { id: 'inserir.cabecalho|tres', nome: 'Em branco (três partes)' }, '-', { id: 'cabecalho.editar', nome: 'Editar Cabeçalho' }, { id: 'cabecalho.remover', nome: 'Remover Cabeçalho' }] },
  rodapeDoc: { nome: 'Rodapé', ic: 'n:rodape', dica: 'Rodapé|O texto que se repete no pé de todas as páginas. Duplo clique no pé da folha também abre.',
    itens: [{ id: 'inserir.rodape|branco', nome: 'Em branco' }, { id: 'inserir.rodape|tres', nome: 'Em branco (três partes)' }, '-', { id: 'rodape.editar', nome: 'Editar Rodapé' }, { id: 'rodape.remover', nome: 'Remover Rodapé' }] },
  /* v0.6.132 (0.7.3b): Inserir › Símbolo: os 20 mais usados e Mais Símbolos… (a janela com as categorias e os Caracteres Especiais) */
  /* v0.6.165 (0.8.0a): Inserir › Equação (a seta: as prontas) e a aba Equação (Símbolos, as 11 estruturas e Justificação), como no Word */
  equacaoDoc: { nome: 'Equação', ic: 'n:equacao', direto: 'equacao.nova', dica: 'Equação (Alt+=)|Põe uma equação para escrever com os botões da aba Equação. Na seta: as prontas do Word e as de controle de qualidade.',
    topo: (p) => createElement(GaleriaEquacoes, p), larga: () => 340, itens: [{ id: 'equacao.nova', nome: 'Inserir Nova Equação', ic: 'n:equacao' }] },
  simbolosEq: { nome: 'Símbolos', ic: 'n:simbolosEq', dica: 'Símbolos|Letras gregas, operadores, setas, relações e outros símbolos de matemática.', topo: (p) => createElement(GaleriaSimbolosEq, p), larga: () => 300, cmd: 'equacao.simbolo', itens: [] },
  fracaoEq: { nome: 'Fração', ic: 'n:fracaoEq', dica: 'Fração|Fração empilhada, inclinada, linear ou sem barra, e as frações comuns.', topo: (p) => createElement(galeriaDe('fracao'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  indiceEq: { nome: 'Índice', ic: 'n:indiceEq', dica: 'Índice|Sobrescrito (expoente), subscrito e os dois juntos.', topo: (p) => createElement(galeriaDe('indice'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  radicalEq: { nome: 'Radical', ic: 'n:radicalEq', dica: 'Radical|Raiz quadrada, raiz com grau e raiz cúbica.', topo: (p) => createElement(galeriaDe('radical'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  integralEq: { nome: 'Integral', ic: 'n:integralEq', dica: 'Integral|Integrais simples, duplas, triplas e de contorno, com ou sem limites.', topo: (p) => createElement(galeriaDe('integral'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  operadorGrandeEq: { nome: 'Operador Grande', ic: 'n:operadorGrandeEq', dica: 'Operador Grande|Somatório, produto, união, interseção e outros, com ou sem limites.', topo: (p) => createElement(galeriaDe('operadorGrande'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  colcheteEq: { nome: 'Colchete', ic: 'n:colcheteEq', dica: 'Colchete|Parênteses, colchetes, chaves e barras que crescem com o conteúdo, e os casos.', topo: (p) => createElement(galeriaDe('colchete'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  funcaoEq: { nome: 'Função', ic: 'n:funcaoEq', dica: 'Função|Seno, cosseno, tangente e as outras funções, com o nome em pé.', topo: (p) => createElement(galeriaDe('funcao'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  acentoEq: { nome: 'Destaque', ic: 'n:acentoEq', dica: 'Destaque|Acentos sobre a letra (barra, ponto, seta, chapéu), chaves e fórmula em caixa.', topo: (p) => createElement(galeriaDe('acento'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  limiteEq: { nome: 'Limite e Log', ic: 'n:limiteEq', dica: 'Limite e Log|Limite, logaritmo, mínimo e máximo.', topo: (p) => createElement(galeriaDe('limite'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  operadorEq: { nome: 'Operador', ic: 'n:operadorEq', dica: 'Operador|Operadores como ≔ e setas com texto em cima ou embaixo.', topo: (p) => createElement(galeriaDe('operador'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  matrizEq: { nome: 'Matriz', ic: 'n:matrizEq', dica: 'Matriz|Matrizes vazias, identidade e com colchetes, e as reticências.', topo: (p) => createElement(galeriaDe('matriz'), p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 360 : 340), cmd: 'equacao.estrutura', itens: [] },
  converterEq: { nome: 'Converter', ic: 'n:converterEq', dica: 'Converter|Troca entre Profissional (montada) e Linear (numa linha), nesta equação ou em todas.', /* v0.6.166 */
    itens: [{ id: 'equacao.converter|atualProf', nome: 'Atual – Profissional' }, { id: 'equacao.converter|atualLin', nome: 'Atual – Linear' }, '-', { id: 'equacao.converter|tudoProf', nome: 'Tudo – Profissional' }, { id: 'equacao.converter|tudoLin', nome: 'Tudo – Linear' }] },
  justificarEq: { nome: 'Justificação', ic: 'n:justificarEq', valor: 'valor.jcEq', dica: 'Justificação|Alinha a equação em exibição (a que fica sozinha no parágrafo).',
    itens: [['left', 'Esquerda'], ['right', 'Direita'], ['center', 'Centralizado'], ['centerGroup', 'Centralizado como Grupo']].map(([v, n]) => ({ id: 'equacao.justificar|' + v, v, nome: n })) },
  /* v0.6.168 (0.8.0d): a aba Desenhar (as canetas são um grupo de botões que a faixa desenha com o componente "comp") */
  canetasDoc: { nome: 'Canetas', ic: 'n:canetaTinta', comp: (p) => createElement(Suspense, { fallback: null }, createElement(CanetasFaixa, p)), itens: [] },
  borrachaDoc: { nome: 'Borracha', ic: 'n:borrachaTinta', direto: 'desenhar.borracha', dica: 'Borracha|Apaga a tinta: o traço inteiro (Borracha de Traço) ou só por onde passa (Borracha de Ponto).',
    itens: [['traco', 'Borracha de Traço'], ['ponto', 'Borracha de Ponto'], ['pontoPequena', 'Borracha de Ponto Pequena']].map(([k, n]) => ({ id: 'desenhar.borracha|' + k, nome: n, ic: 'n:borrachaTinta' })) },
  adicionarCanetaDoc: { nome: 'Adicionar Caneta', curto: 'Adicionar Caneta', ic: 'n:adicionarCaneta', dica: 'Adicionar Caneta|Mais uma caneta, lápis ou marca-texto nas Ferramentas de Desenho.',
    itens: [['caneta', 'Caneta', 'n:canetaTinta'], ['lapis', 'Lápis', 'n:lapisTinta'], ['marca', 'Marca-texto', 'n:marcaTexto']].map(([k, n, ic]) => ({ id: 'desenhar.adicionarCaneta|' + k, nome: n, ic })) },
  /* v0.6.167 (0.8.0c): SmartArt (aba Design do SmartArt) e WordArt (Inserir e Formato da Forma › Estilos de WordArt) */
  adicionarFormaSa: { nome: 'Adicionar Forma', ic: 'n:adicionarFormaSa', direto: 'smartArt.adicionar', dica: 'Adicionar Forma|Mais uma forma junto da forma clicada.',
    itens: [['depois', 'Adicionar Forma Depois'], ['antes', 'Adicionar Forma Antes'], ['acima', 'Adicionar Forma Acima'], ['abaixo', 'Adicionar Forma Abaixo']].map(([k, n]) => ({ id: 'smartArt.adicionar|' + k, nome: n, ic: 'n:adicionarFormaSa' })) },
  layoutsSa: { nome: 'Layouts', ic: 'n:layoutsSa', dica: 'Layouts|Troca o desenho do SmartArt sem perder o texto.', topo: (p) => createElement(GaleriaLayoutsSa, p), larga: () => 300, cmd: 'smartArt.layout', itens: [] },
  coresSa: { nome: 'Alterar Cores', ic: 'n:coresSa', dica: 'Alterar Cores|As cores do SmartArt, pelas do tema do documento.', topo: (p) => createElement(GaleriaCoresSa, p), larga: () => 300, cmd: 'smartArt.cores', itens: [] },
  wordArtDoc: { nome: 'WordArt', ic: 'n:wordArt', dica: 'WordArt|Um texto grande e decorado numa caixa que dá para mover.', topo: (p) => createElement(GaleriaWordArt, p), larga: () => 280, cmd: 'inserir.wordArt', itens: [] },
  estilosWordArtDoc: { nome: 'Estilos Rápidos', ic: 'n:wordArt', dica: 'Estilos Rápidos de WordArt|Cor, contorno, sombra e brilho de uma vez no texto da forma.', topo: (p) => createElement(GaleriaEstilosWordArt, p), larga: () => 280, cmd: 'wordArt.estilo', itens: [] },
  preenchimentoTextoDoc: { nome: 'Preenchimento do Texto', curto: 'Preenchimento', ic: 'n:preenchimentoTexto', dica: 'Preenchimento do Texto|A cor das letras do texto da forma.',
    topo: (p) => createElement(PaletaSombreamento, { ...p, cmd: 'wordArt.preenchimento', rotulo: 'Cor do texto', cores: [['Neutras', [['000000', 'Preto'], ['595959', 'Cinza-escuro'], ['A6A6A6', 'Cinza'], ['FFFFFF', 'Branco']]], ['Cores padrão', CORES_DOC]] }), larga: () => 260, itens: [{ id: 'wordArt.preenchimento|nenhum', nome: 'Sem Preenchimento' }] },
  contornoTextoDoc: { nome: 'Contorno do Texto', curto: 'Contorno', ic: 'n:contornoTexto', dica: 'Contorno do Texto|A borda das letras: cor e grossura.',
    topo: (p) => createElement(PaletaSombreamento, { ...p, cmd: 'wordArt.contorno', rotulo: 'Cor do contorno', cores: [['Neutras', [['000000', 'Preto'], ['595959', 'Cinza-escuro'], ['A6A6A6', 'Cinza'], ['FFFFFF', 'Branco']]], ['Cores padrão', CORES_DOC]] }), larga: () => 260,
    itens: [{ id: 'wordArt.contorno|nenhum', nome: 'Sem Contorno' }, '-', ...[[0.25, '¼ pt'], [0.5, '½ pt'], [0.75, '¾ pt'], [1, '1 pt'], [1.5, '1 ½ pt'], [2.25, '2 ¼ pt']].map(([k, n]) => ({ id: 'wordArt.espessura|' + k, nome: 'Espessura ' + n }))] },
  efeitosTextoWaDoc: { nome: 'Efeitos de Texto', curto: 'Efeitos', ic: 'n:transformarWa', dica: 'Efeitos de Texto|Transformar: entorta o texto da forma (arco, círculo, onda...).', topo: (p) => createElement(GaleriaTransformar, p), larga: () => 290, cmd: 'wordArt.transformar', itens: [] },
  simboloPl: { nome: 'Símbolo', ic: 'n:simbolo', dica: 'Símbolo|Grau, mais ou menos, setas, marcas de verificação e outros que não estão no teclado; entra na célula.', /* v0.6.195 (R51) */
    topo: (p) => createElement(GaleriaSimbolos, p), larga: () => 232, itens: [{ id: 'inserir.simbolo|✓', nome: 'Marca de verificação (✓)' }, { id: 'inserir.simbolo|✗', nome: 'Xis (✗)' }] },
  simboloDoc: { nome: 'Símbolo', ic: 'n:simbolo', dica: 'Símbolo|Grau, mais ou menos, setas, marcas de verificação e outros que não estão no teclado.',
    topo: (p) => createElement(GaleriaSimbolos, p), larga: () => (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 300 : 232), itens: [{ id: 'inserir.maisSimbolos', nome: 'Mais Símbolos…', ic: 'n:simbolo' }] },
  /* v0.6.130 (0.7.2d): Design › Marca D'água (os textos de controle de qualidade e os do Word em português) */
  marcaDaguaDoc: { nome: "Marca D'água", ic: 'n:marcaDagua', dica: "Marca D'água|Um texto clarinho (ou uma imagem) atrás do texto, em todas as folhas.",
    itens: [{ cab: 'Controle de qualidade' }, { id: 'design.marca|copia', nome: 'CÓPIA NÃO CONTROLADA' }, { id: 'design.marca|obsoleto', nome: 'OBSOLETO' }, { id: 'design.marca|rascunho', nome: 'RASCUNHO' }, { id: 'design.marca|confidencial', nome: 'CONFIDENCIAL' }, { id: 'design.marca|modelo', nome: 'MODELO' },
      { cab: 'Do Word' }, { id: 'design.marca|naoCopiar', nome: 'NÃO COPIAR' }, { id: 'design.marca|urgente', nome: 'URGENTE' }, { id: 'design.marca|exemplo', nome: 'EXEMPLO' },
      '-', { id: 'design.marcaPersonalizada', nome: "Marca D'água Personalizada…" }, { id: 'design.removerMarca', nome: "Remover Marca D'água" }] },
  numeroPaginaDoc: { nome: 'Número de Página', ic: 'n:numeroPagina', dica: 'Número de Página|Numera as páginas no alto ou no pé; troca o que havia ali.',
    itens: [{ cab: 'Início da Página' }, { id: 'inserir.numeroPagina|alto-esquerda', nome: 'À esquerda' }, { id: 'inserir.numeroPagina|alto-centro', nome: 'No centro' }, { id: 'inserir.numeroPagina|alto-direita', nome: 'À direita' },
      { cab: 'Fim da Página' }, { id: 'inserir.numeroPagina|pe-esquerda', nome: 'À esquerda' }, { id: 'inserir.numeroPagina|pe-centro', nome: 'No centro' }, { id: 'inserir.numeroPagina|pe-direita', nome: 'À direita' }, { id: 'inserir.numeroPagina|pe-xy', nome: 'Página X de Y' },
      '-', { id: 'inserir.formatarNumeros', nome: 'Formatar Números de Página…' }, { id: 'inserir.removerNumeros', nome: 'Remover Números de Página' }] }, /* v0.6.128: Formatar */
  /* v0.6.157 (0.7.7d): Folha de Rosto (as do Word e as de qualidade), Números de Linha, Hifenização e Direção do Texto */
  folhaRostoDoc: { nome: 'Folha de Rosto', ic: 'n:folhaRosto', dica: 'Folha de Rosto|Uma capa pronta na primeira página: troque os textos entre colchetes.', itens: [{ cab: 'Do Word' },
    ...[['simples', 'Simples'], ['faixa', 'Faixa'], ['linhas', 'Linhas'], ['moldura', 'Moldura']].map(([k, n]) => ({ id: 'inserir.folhaRosto|' + k, v: k, nome: n, ic: 'n:folhaRosto' })), { cab: 'Qualidade' },
    { id: 'inserir.folhaRosto|pop', v: 'pop', nome: 'POP (Procedimento Operacional Padrão)', ic: 'n:folhaRosto' }, { id: 'inserir.folhaRosto|relatorio', v: 'relatorio', nome: 'Relatório Técnico', ic: 'n:folhaRosto' }, { id: 'inserir.folhaRosto|laudo', v: 'laudo', nome: 'Laudo de Análise', ic: 'n:folhaRosto' },
    '-', { id: 'inserir.removerFolhaRosto', nome: 'Remover Folha de Rosto Atual', ic: 'lixeira' }] },
  numerosLinhaDoc: { nome: 'Números de Linha', ic: 'n:numerosLinha', dica: 'Números de Linha|Numera as linhas na margem esquerda, para citar trechos com precisão.',
    itens: [['nenhum', 'Nenhum'], ['continuo', 'Contínuo'], ['pagina', 'Reiniciar Cada Página'], ['secao', 'Reiniciar Cada Seção'], ['suprimir', 'Suprimir no Parágrafo Atual']].map(([k, n]) => ({ id: 'pagina.numerosLinha|' + k, v: k, nome: n })), fim: { id: 'pagina.opcoesNumerosLinha', nome: 'Opções de Numeração de Linha…' } },
  hifenizacaoDoc: { nome: 'Hifenização', ic: 'n:hifenizacao', dica: 'Hifenização|Divide as palavras longas no fim da linha, com hífen.',
    itens: [{ id: 'pagina.hifenizacao|nenhuma', v: 'nenhuma', nome: 'Nenhuma' }, { id: 'pagina.hifenizacao|auto', v: 'auto', nome: 'Automática' }], fim: { id: 'pagina.opcoesHifenizacao', nome: 'Opções de Hifenização…' } },
  direcaoTextoDoc: { nome: 'Direção do Texto', ic: 'n:direcaoTexto', dica: 'Direção do Texto|Gira o texto da caixa ou da célula da tabela do cursor.',
    itens: [['horz', 'Horizontal'], ['vert', 'Girar Todo o Texto 90°'], ['vert270', 'Girar Todo o Texto 270°']].map(([k, n]) => ({ id: 'pagina.direcaoTexto|' + k, v: k, nome: n })) },
  /* v0.6.138 (0.7.2e): Quebras como no Word (de página e de seção) e Colunas */
  quebrasDoc: { nome: 'Quebras', ic: 'n:quebraPag', dica: 'Quebras|Página, coluna ou seção nova no lugar do cursor.', itens: [{ cab: 'Quebras de Página' },
    { id: 'pagina.quebra', nome: 'Página', ic: 'n:quebraPag', dica: 'Página|Marca o ponto em que termina uma página e começa a outra.' },
    { id: 'pagina.quebraColuna', nome: 'Coluna', ic: 'n:quebraCol', dica: 'Coluna|O texto depois da quebra começa na próxima coluna.' },
    { id: 'pagina.quebraTexto', nome: 'Quebra Automática de Texto', ic: 'n:quebraTxtAuto', dica: 'Quebra Automática de Texto|Separa o texto em volta das imagens, como a legenda do corpo.' },
    { cab: 'Quebras de Seção' },
    { id: 'pagina.quebraSecao|proxima', nome: 'Próxima Página', ic: 'n:quebraSecao', dica: 'Próxima Página|Insere uma quebra de seção e começa a nova seção na página seguinte.' },
    { id: 'pagina.quebraSecao|continua', nome: 'Contínua', ic: 'n:quebraSecao', dica: 'Contínua|Insere uma quebra de seção e começa a nova seção na mesma página.' },
    { id: 'pagina.quebraSecao|par', nome: 'Página Par', ic: 'n:quebraSecao', dica: 'Página Par|Insere uma quebra de seção e começa a nova seção na próxima página par.' },
    { id: 'pagina.quebraSecao|impar', nome: 'Página Ímpar', ic: 'n:quebraSecao', dica: 'Página Ímpar|Insere uma quebra de seção e começa a nova seção na próxima página ímpar.' }] },
  colunasDoc: { nome: 'Colunas', ic: 'n:colunas', valor: 'valor.colunasDoc', dica: 'Colunas|Divide o texto da seção em duas ou mais colunas.',
    itens: [['uma', 'Uma'], ['duas', 'Duas'], ['tres', 'Três'], ['esquerda', 'Esquerda'], ['direita', 'Direita']].map(([k, n]) => ({ id: 'pagina.colunas|' + k, v: k, nome: n, ic: 'n:colunas' })), fim: { id: 'pagina.maisColunas', nome: 'Mais Colunas…' } },
  zoomDoc: { nome: 'Zoom', ic: 'n:zoom', valor: 'valor.zoomDoc', dica: 'Zoom|Aproxima ou afasta a folha na tela (não muda o documento).',
    itens: [...[50, 75, 100, 125, 150, 200].map((z) => ({ id: 'exibir.zoom|' + z, v: String(z), nome: z + '%' })), '-', { id: 'exibir.zoom|pagina', v: 'pagina', nome: 'Uma página' }, { id: 'exibir.zoom|largura', v: 'largura', nome: 'Largura da página' }] },
  limpar: { nome: 'Limpar', ic: 'n:limparFormato', dica: 'Limpar|Apaga só o que está escrito ou só a aparência da célula.', itens: ['planilha.limparTudo', 'formatar.limpar', 'planilha.limparConteudo', 'planilha.limparComentarios', 'planilha.limparLinks', '-', 'planilha.tirarLinks', 'mini.limpar'] }, /* v0.6.333: a lista do Excel */
  copiarPl: { nome: 'Copiar', ic: 'copiar', direto: 'editar.copiar', seta: 'Outras formas de copiar', dica: 'Copiar|Copia as células; na setinha, Copiar como Imagem.', itens: [{ id: 'editar.copiar', nome: 'Copiar' }, { id: 'editar.copiarImagem', nome: 'Copiar como Imagem' }] },
  fnRec: { nome: 'Inserir Função', ic: 'n:fnRec', direto: 'formula.inserir', principal: true, lado: true, seta: 'Usadas Recentemente', dica: 'Usadas Recentemente|As dez últimas funções que você escolheu.', itens: () => [{ cab: 'Usadas Recentemente' }, ...itensRecentes()], classe: 'fn' },
  modosPl: { nome: 'Modos', ic: 'n:modosPl', valor: 'valor.modoPl', dica: 'Modos de Exibição|Filtros com nome, que não mexem na vista normal, e vistas guardadas da pasta inteira.', itens: itensDosModos }, /* v0.6.340 */
  wordArtPl: { nome: 'WordArt', ic: 'n:wordArt', dica: 'WordArt|Um título grande e colorido por cima das células.', itens: WORDART.map(([k, n, cor]) => ({ id: 'inserir.wordArtPl|' + k, nome: n, cor })) }, /* v0.6.338 */
  /* v0.6.337: Organizar os objetos, como no Excel */
  organizarPl: { nome: 'Organizar', ic: 'n:frente', dica: 'Organizar|Qual objeto fica por cima, alinhar, agrupar e o Painel de Seleção.', itens: [{ id: 'planilha.objFrente', nome: 'Trazer para a Frente', ic: 'n:frente' }, { id: 'planilha.objAvancar', nome: 'Avançar', ic: 'n:frente' }, { id: 'planilha.objRecuar', nome: 'Recuar', ic: 'n:tras' }, { id: 'planilha.objTras', nome: 'Enviar para Trás', ic: 'n:tras' }, '-', ...ALINHAMENTOS.map(([k, n]) => ({ id: 'planilha.objAlinhar|' + k, nome: n, ic: k.startsWith('dist') ? 'n:distribuirQ' : 'n:alinharQ' })), '-', { id: 'planilha.objAgrupar', nome: 'Agrupar', ic: 'n:agruparQ' }, { id: 'planilha.objDesagrupar', nome: 'Desagrupar', ic: 'n:desagruparQ' }, '-', { id: 'planilha.painelSelecao', nome: 'Painel de Seleção', ic: 'n:painelSelecao' }] },
  /* v0.6.336: Temas, Cores e Fontes da planilha */
  temaPl: { nome: 'Temas', ic: 'n:temasDoc', valor: 'valor.temaPl', dica: 'Temas|As cores e as fontes da planilha de uma vez, com os temas do Office.', itens: () => [...TEMAS_PL.map((t) => ({ id: 'planilha.tema|' + t.nome, v: t.nome, nome: t.nome, cor: t.cor })), '-', { id: 'planilha.temaCores', nome: 'Cores…' }, { id: 'planilha.temaFontes', nome: 'Fontes…' }, { id: 'planilha.temaEfeitos', nome: 'Efeitos…' }] },
  dividirPl: { nome: 'Dividir', ic: 'n:dividirVista', direto: 'exibir.dividirVista', seta: 'Como dividir', valor: 'valor.dividir', dica: 'Dividir|Duas vistas da mesma aba, cada uma com a rolagem dela: dá para ver o começo e o fim ao mesmo tempo.',
    itens: [{ id: 'exibir.dividirVista|cima', v: 'cima', nome: 'Em cima e embaixo' }, { id: 'exibir.dividirVista|lado', v: 'lado', nome: 'Lado a lado' }, '-', { id: 'exibir.dividirVista|nao', v: 'nao', nome: 'Tirar a divisão' }] },
  foco: { nome: 'Célula em Foco', ic: 'n:focoCelula', direto: 'exibir.focoCelula', seta: 'Cor do foco', valor: 'valor.foco', dica: 'Célula em Foco|Pinta de leve a linha e a coluna da célula escolhida, para não se perder numa planilha larga.',
    itens: CORES_FOCO.map(([k, n, cor]) => ({ id: 'exibir.focoCelula|' + k, v: k, nome: n, cor })).concat(['-', { id: 'exibir.focoCelula|nao', v: 'nao', nome: 'Desligado' }]) },
};

/* Caixas que mostram o valor da célula ativa (letra, tamanho, formato do número) e abrem a lista para trocar */
/* v0.6.108: campos de número com setinhas (Layout › Parágrafo do Word) */
export const NUMEROS_FAIXA = {
  escalaPag: { nome: 'Escala', rotulo: 'Escala', cmd: 'impressao.escalaPct', valor: 'valor.escalaPag', unidade: '%', passo: 5, casas: 0, min: 10, max: 400, dica: 'Escala|Aumenta ou diminui a impressão (em %). Vale quando Largura e Altura estão em Automático.' }, /* v0.6.195 */
  /* v0.6.126: Cabeçalho e Rodapé › Posição */
  distCabDoc: { nome: 'Distância do cabeçalho', rotulo: 'Cabeçalho', cmd: 'cabecalho.distCab', valor: 'valor.distCabDoc', unidade: 'cm', passo: 0.1, casas: 2, min: 0, max: 20, dica: 'Distância do cabeçalho|Do alto da folha até o cabeçalho (em cm).' },
  distRodDoc: { nome: 'Distância do rodapé', rotulo: 'Rodapé', cmd: 'cabecalho.distRod', valor: 'valor.distRodDoc', unidade: 'cm', passo: 0.1, casas: 2, min: 0, max: 20, dica: 'Distância do rodapé|Do pé da folha até o rodapé (em cm).' },
  /* v0.6.131: Formato da Imagem › Tamanho (a proporção fica travada, como no Word) */
  alturaImgDoc: { nome: 'Altura da imagem', rotulo: 'Altura', cmd: 'imagemDoc.altura', valor: 'valor.alturaImgDoc', unidade: 'cm', passo: 0.1, casas: 2, min: 0.2, max: 55, dica: 'Altura|A altura da imagem (em cm); a largura acompanha.' },
  larguraImgDoc: { nome: 'Largura da imagem', rotulo: 'Largura', cmd: 'imagemDoc.largura', valor: 'valor.larguraImgDoc', unidade: 'cm', passo: 0.1, casas: 2, min: 0.2, max: 55, dica: 'Largura|A largura da imagem (em cm); a altura acompanha.' },
  /* v0.6.118: Layout da Tabela › Tamanho da Célula */
  alturaLinhaDoc: { nome: 'Altura da linha', rotulo: 'Altura', cmd: 'tabelaDoc.altura', valor: 'valor.alturaLinhaDoc', unidade: 'cm', passo: 0.1, casas: 2, min: 0, max: 55, dica: 'Altura|A altura mínima das linhas escolhidas (em cm; 0 volta ao automático).' },
  larguraColDoc: { nome: 'Largura da coluna', rotulo: 'Largura', cmd: 'tabelaDoc.largura', valor: 'valor.larguraColDoc', unidade: 'cm', passo: 0.1, casas: 2, min: 0.1, max: 55, dica: 'Largura|A largura das colunas escolhidas (em cm).' },
  recuoEsq: { nome: 'Recuo à esquerda', rotulo: 'Esquerda', cmd: 'formatar.recuoEsq', valor: 'valor.recuoEsq', unidade: 'cm', passo: 0.1, casas: 2, min: -10, max: 50, dica: 'Recuo à esquerda|Afasta o parágrafo da margem esquerda (em cm).' },
  recuoDir: { nome: 'Recuo à direita', rotulo: 'Direita', cmd: 'formatar.recuoDir', valor: 'valor.recuoDir', unidade: 'cm', passo: 0.1, casas: 2, min: -10, max: 50, dica: 'Recuo à direita|Afasta o parágrafo da margem direita (em cm).' },
  espAntes: { nome: 'Espaçamento antes', rotulo: 'Antes', cmd: 'formatar.espAntes', valor: 'valor.espAntes', unidade: 'pt', passo: 6, casas: 1, min: 0, max: 1584, dica: 'Espaçamento antes|O espaço em cima do parágrafo (em pontos).' },
  espDepois: { nome: 'Espaçamento depois', rotulo: 'Depois', cmd: 'formatar.espDepois', valor: 'valor.espDepois', unidade: 'pt', passo: 6, casas: 1, min: 0, max: 1584, dica: 'Espaçamento depois|O espaço embaixo do parágrafo (em pontos).' },
};

export const CAIXAS_FAIXA = {
  /* v0.6.195 (R51): Layout da Página › Dimensionar para Ajustar, como no Excel (Automático ou 1 a 9 páginas) */
  larguraPag: { nome: 'Largura', cmd: 'impressao.largura', valor: 'valor.larguraPag', largura: 152, dica: 'Largura|Em quantas páginas de largura a impressão cabe (Automático = sem encolher).',
    mostra: (v) => 'Largura: ' + (!v || v === '0' ? 'Automático' : v + (v === '1' ? ' página' : ' páginas')),
    opcoes: () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: 'impressao.largura|' + n, v: String(n), nome: n ? n + (n === 1 ? ' página' : ' páginas') : 'Automático' })) },
  alturaPag: { nome: 'Altura', cmd: 'impressao.altura', valor: 'valor.alturaPag', largura: 152, dica: 'Altura|Em quantas páginas de altura a impressão cabe (Automático = sem encolher).',
    mostra: (v) => 'Altura: ' + (!v || v === '0' ? 'Automático' : v + (v === '1' ? ' página' : ' páginas')),
    opcoes: () => [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => ({ id: 'impressao.altura|' + n, v: String(n), nome: n ? n + (n === 1 ? ' página' : ' páginas') : 'Automático' })) },
  /* v0.6.163 (0.7.9b): o registro da Visualização de Resultados */
  registroMalaDoc: { nome: 'Registro', cmd: 'mala.ir', valor: 'valor.registroMala', largura: 64, digitar: true, dica: 'Registro|O destinatário que a Visualização mostra.',
    mostra: (v) => (v ? String(v) : '—'), opcoes: () => MALA_FAIXA.registros.map((nome, i) => ({ id: 'mala.ir|' + (i + 1), v: String(i + 1), nome: `${i + 1} · ${nome}` })) },
  /* v0.6.145 (0.7.5b): Revisão › Exibir para Revisão */
  exibirRevDoc: { nome: 'Exibir para Revisão', cmd: 'revisao.exibir', valor: 'valor.exibirRev', largura: 150, dica: 'Exibir para Revisão|Como as alterações aparecem no texto.',
    mostra: (v) => ({ simples: 'Marcação Simples', todas: 'Todas as Marcações', nenhuma: 'Sem Marcação', original: 'Original' }[v] || 'Marcação Simples'),
    opcoes: () => [['simples', 'Marcação Simples'], ['todas', 'Todas as Marcações'], ['nenhuma', 'Sem Marcação'], ['original', 'Original']].map(([v, nome]) => ({ id: 'revisao.exibir|' + v, v, nome })) },
  fonteQ: { /* v0.6.57: letra do item no quadro (fontesQ.js); cada letra aparece escrita nela mesma e só é baixada ao abrir a lista */
    nome: 'Letra', cmd: 'formatar.fonteQ', valor: 'valor.fonteQ', largura: 150, dica: 'Letra|O tipo de letra do post-it, da forma ou do texto escolhido.',
    mostra: (v) => (v === null ? 'Várias' : (FONTES_Q.find((f) => f.id === (v || '')) || FONTES_Q[0]).nome.split(' · ')[0]),
    aoAbrir: () => FONTES_Q.forEach((f) => garantirFonte(f.id)),
    opcoes: () => FONTES_Q.map((f) => ({ id: 'formatar.fonteQ|' + f.id, v: f.id, nome: f.nome, estilo: f.id ? { fontFamily: `"${f.id}", var(--f)`, fontSize: Math.round(14 * f.k) } : undefined })),
  },
  fonte: {
    nome: 'Letra', cmd: 'formatar.fonte', valor: 'valor.fonte', largura: 124, dica: 'Letra|O tipo de letra da célula escolhida.',
    mostra: (v) => v || 'Padrão',
    opcoes: () => FONTES.map((f) => ({ id: 'formatar.fonte|f:' + f, v: f, nome: f || 'Padrão', estilo: f ? { fontFamily: `'${f}', var(--f)` } : undefined })),
    fim: { id: 'formatar.fonte', nome: 'Mais opções de letra…' },
  },
  tamanho: {
    nome: 'Tamanho da letra', cmd: 'formatar.fonte', valor: 'valor.tamanho', largura: 50, estreita: true, dica: 'Tamanho da letra|O tamanho da letra da célula escolhida.',
    mostra: (v) => String(v || 11),
    opcoes: () => TAMANHOS_LETRA.map((t) => ({ id: 'formatar.fonte|t:' + t, v: t, nome: String(t) })),
  },
  /* v0.6.105: Documento (fonte e tamanho do texto escolhido; cada fonte aparece escrita nela mesma) */
  fonteDoc: {
    nome: 'Fonte', cmd: 'formatar.fonteDoc', valor: 'valor.fonteDoc', largura: 140, dica: 'Fonte|O tipo de letra do texto escolhido.',
    mostra: (v) => v || 'Calibri',
    opcoes: () => FONTES_DOC.map((f) => ({ id: 'formatar.fonteDoc|' + f, v: f, nome: f, estilo: { fontFamily: `'${f}', var(--f)` } })),
  },
  tamanhoDoc: {
    nome: 'Tamanho da fonte', cmd: 'formatar.tamanhoDoc', valor: 'valor.tamanhoDoc', largura: 52, estreita: true, dica: 'Tamanho da fonte|O tamanho da letra do texto escolhido.',
    mostra: (v) => String(v || 11).replace('.', ','),
    opcoes: () => TAMANHOS_DOC.map((t) => ({ id: 'formatar.tamanhoDoc|' + t, v: t, nome: String(t).replace('.', ',') })),
  },
  numero: {
    nome: 'Formato do número', cmd: 'formatar.formatoNumero', valor: 'valor.numero', largura: 150, dica: 'Formato do número|Como o número aparece: moeda, data, porcentagem e outros.',
    mostra: (v) => (FORMATOS.find((f) => f.id === v) || { nome: 'Personalizado' }).nome,
    opcoes: () => FORMATOS.map((f) => ({ id: 'formatar.formatoNumero|' + f.id, v: f.id, nome: f.nome })),
    fim: { id: 'formatar.formatoNumero', nome: 'Mais formatos de número…' },
  },
};

