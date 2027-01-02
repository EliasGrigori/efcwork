/* EFCdocs — topo: nome do arquivo, busca, faixa tipo Excel (opção A) e barra curta (opção B). */
import { useEffect, useLayoutEffect, useRef, useState } from 'react'; import { vizinho } from './acessivel.js';
import { createPortal } from 'react-dom';
import { GRAFICOS_NA_FAIXA } from '../planilha/biblioteca.js';
import { TEMAS, AMOSTRAS } from '../nucleo/prefs.js';
import { PorId, chegaNa, valeNoModulo, textoChega } from '../nucleo/comandos.js';
import { ABA_LEITURA_DOC, ABA_TOPICOS_DOC, ABA_ARQUIVO_DOC, ABA_LAYOUT_TABELA_DOC, ABA_DESIGN_TABELA_DOC, ABA_CABECALHO_DOC, ABA_FORMATO_IMAGEM_DOC, ABA_FORMATO_FORMA_DOC, ABA_DESIGN_GRAFICO_DOC, ABA_DESIGN_GRAFICO_Q, ABA_EQUACAO_DOC, ABA_DESIGN_SMARTART_DOC, ABA_DESENHAR_DOC, ABA_DESENVOLVEDOR_DOC, ABA_REVISAO_DOC, ABA_REFERENCIAS_DOC, ABA_CORRESPONDENCIAS_DOC } from './faixaDoc.js'; /* v0.6.110; v0.6.115; v0.6.117; v0.6.126; v0.6.131 */
import { ROTULOS, DICA_ESTILO, estiloDaFaixa } from '../nucleo/prefs.js';
import { MAPA as ICONE_FAIXA } from './iconesFaixa.js';
import { validarNome } from '../nucleo/modelo.js'; import { temaDoCwork, trocarTemaDoCwork } from '../nucleo/temaCwork.js'; /* v0.6.229 */
import { Icone, usarEsc } from './comum.jsx';
import { Letras } from './letras.jsx';
import { dicaDoComando } from '../nucleo/dicas.js';
import { MENUS_FAIXA, CAIXAS_FAIXA } from './faixaMenus.js'; import { IrNaCaixa } from './irNaCaixa.jsx';
import { CampoNumFaixa, LancadorGrupo } from './campoNumFaixa.jsx'; /* v0.6.108 */ import { GaleriaFaixa } from './galeriaFaixa.jsx'; /* v0.6.202 */ import { aplicarFaixa } from './faixaPessoal.js'; /* v0.6.209 */

/* item: ['g', id, rótulo?] botão grande · ['col', [ids]] coluna de pequenos · ['lin', [ids]] linha de ícones ·
   ['pilha', [filas]] duas linhas (v0.6.21) · dentro de col e de pilha: ['menu', chave] botão com lista; na pilha: ['v', 'comando|valor'] ícone que já leva o valor ·
   parte 3: ['gm', chave] botão grande com lista; dentro de col: ['r', id, rótulo] botão pequeno com o nome do Excel só nesta aba */
const ABA_ARQUIVO = {
  id: 'arquivo', nome: 'Arquivo', grupos: [
    { nome: 'Arquivo', itens: [['g', 'arquivo.novo'], ['g', 'arquivo.renomear'], ['g', 'arquivo.abrir'], ['g', 'arquivo.exportarExcel'], ['g', 'arquivo.exportarOds'], ['g', 'arquivo.exportarCsv'], ['g', 'arquivo.salvarSenha'], ['g', 'arquivo.baixarOriginal'], ['g', 'arquivo.relatorioExcel'], ['g', 'arquivo.exportarWord'], ['g', 'arquivo.exportarPDF'], ['g', 'arquivo.exportarImagem'], ['g', 'arquivo.imprimir'], ['g', 'arquivo.exportarQuadro'], ['g', 'arquivo.importarQuadro']] }, /* v0.6.180: o quadro editável (.vquadro) */
    { nome: 'Registro', itens: [['g', 'arquivo.versoes'], ['g', 'arquivo.lancar'], ['col', ['arquivo.novaRevisao', 'arquivo.cancelar']], ['g', 'arquivo.lixeira']] }, /* v0.6.183 */
    { nome: 'Cwork', itens: [['g', 'arquivo.interno'], ['g', 'arquivo.camposCwork'], ['g', 'arquivo.compartilharCwork']] },
  ],
};
/* v0.6.30 (D7): os quatro grupos do Vértice (barra de cima, menu lateral, layout, aparência) num grupo só, com listas, como no Inserir */
const GRUPOS_EXIBIR = [
  { nome: 'Do Vértice', itens: [['gm', 'vtBarra'], ['gm', 'vtMenu'], ['gm', 'vtLayout'], ['gm', 'vtAparencia'], ['g', 'exibir.telaCheia']] },
]; const GRUPOS_EXIBIR_DOC = [{ nome: 'Macros', itens: [['gm', 'macrosDoc']] } /* v0.6.208: como no Word, depois do Janela */, { nome: 'Do Vértice', itens: [['col', [['menu', 'vtBarra'], ['menu', 'vtMenu']]], ['col', [['menu', 'vtLayout'], ['menu', 'vtAparencia'], 'exibir.telaCheia']]] }]; /* v0.6.170: no Documento, pequenos em coluna para o Exibir caber em 1366 px com a Nova Janela, o Alternar Janelas e a Leitura Avançada */
const GRUPO_TRANSFERENCIA = { nome: 'Área de transferência', itens: [['g', 'editar.colar'], ['col', ['editar.recortar', 'editar.copiar', 'editar.pincel']]] };
const semPincel = (itens) => itens.map(([t, x]) => [t, Array.isArray(x) ? x.filter((i) => i !== 'editar.pincel') : x]); /* v0.6.105 */

/* v0.6.2: o botão principal de cada aba (um só, cheio de cor nos estilos B e E) */
const PRINCIPAL = {
  planilha: { arquivo: 'arquivo.exportarExcel', inicio: 'editar.colar', inserir: 'inserir.grafico', layout: 'impressao.configurar', formulas: 'formula.inserir', dados: 'dados.validacao', revisao: 'editar.comentar', exibir: 'exibir.congelar', grafico: 'grafico.editar' },
  docx: { arquivo: 'arquivo.exportarWord', inicio: 'editar.colar', revisao: 'editar.comentar', exibir: 'exibir.zoom100' }, /* v0.6.105; v0.6.114 (S1): o Inserir sem principal (a Quebra de página aparecia preenchida no celular) */
  postits: { arquivo: 'arquivo.exportarImagem', inicio: 'editar.colar', inserir: 'inserir.postit', layout: 'impressao.configurar', organizar: 'organizar.kanban', revisao: 'editar.comentar', exibir: 'exibir.ajustar' },
};

const FAIXAS = {
  planilha: [ABA_ARQUIVO,
    /* v0.6.21 (R25): Página Inicial nos lugares do Excel — mesma ordem de grupos, mesma posição dos botões dentro de cada grupo */
    { id: 'inicio', nome: 'Página Inicial', grupos: [{ ...GRUPO_TRANSFERENCIA, itens: [['gm', 'colarPl'], ['col', ['editar.recortar', ['menu', 'copiarPl'], 'editar.pincel']]] }, /* v0.6.198 (R51): Colar com a setinha do Excel */
      { nome: 'Fonte', itens: [['pilha', [
        [['cx', 'fonte'], ['cx', 'tamanho'], 'formatar.aumentarFonte', 'formatar.diminuirFonte'],
        ['formatar.negrito', 'formatar.italico', 'formatar.sublinhado', '|', 'formatar.bordas', '|', 'formatar.preenchimento', 'formatar.corFonte']]]] },
      { nome: 'Alinhamento', itens: [['pilha', [
        ['formatar.cima', 'formatar.meio', 'formatar.baixo', '|', ['menu', 'orientacaoPl'], '|', ['t', 'formatar.quebrar']],
        ['formatar.esquerda', 'formatar.centro', 'formatar.direita', '|', 'formatar.diminuirRecuo', 'formatar.aumentarRecuo', '|', ['menuT', 'mesclarPl']]]]] }, /* v0.6.176: Mesclar com as opções do Excel; v0.6.194 (R51): Orientação e Recuo */
      { nome: 'Número', itens: [['pilha', [
        [['cx', 'numero']],
        ['formatar.moeda', 'formatar.porcentagem', 'formatar.milhar', '|', 'formatar.maisCasas', 'formatar.menosCasas']]]] },
      { nome: 'Estilos', itens: [['g', 'formatar.condicional'], ['g', 'inserir.tabela', 'Formatar como Tabela'], ['gm', 'estilosCelula']] }, /* parte 2 (D1): os nomes do Excel; v0.6.194: Estilos de Célula */
      { nome: 'Células', itens: [['col', [['menu', 'inserir'], ['menu', 'excluir'], ['menu', 'formatar']]]] },
      { nome: 'Edição', itens: [['col', ['formula.autosoma', ['menu', 'preencher'], ['menu', 'limpar']]], ['gm', 'classificarFiltrar'], ['gm', 'localizarSelecionar']] }] }, /* v0.6.30 (D4); v0.6.194: Localizar e Selecionar */
    /* v0.6.21 parte 2 (R25): Inserir nos lugares do Excel (Tabelas, Ilustrações, Gráficos, Links, Comentários, Texto); o que o Excel não tem fica no fim, em "Do Vértice".
       Nova aba, Inserir linha e Inserir coluna moram em Página Inicial › Células › Inserir, como no Excel. */
    { id: 'inserir', nome: 'Inserir', grupos: [
      { nome: 'Tabelas', itens: [['g', 'dados.dinamica'], ['g', 'inserir.tabela']] }, /* v0.6.333: Caixa de Seleção */
      { nome: 'Ilustrações', itens: [['g', 'inserir.imagem'], ['g', 'inserir.formas'], ['col', ['inserir.iconePl', 'inserir.smartArtPl', 'inserir.caixaSelecao']]] }, /* v0.6.338: Ícones */
      { nome: 'Gráficos', itens: [['g', 'inserir.grafico'], ['pilha', [
        [['v', 'inserir.grafico|colunas'], ['v', 'inserir.grafico|linha'], ['v', 'inserir.grafico|pizza'], ['v', 'inserir.grafico|rosca'], ['menu', 'graficosBolsa']], /* v0.6.332: Radar, Bolhas e Ações */
        [['v', 'inserir.grafico|barras'], ['v', 'inserir.grafico|area'], ['v', 'inserir.grafico|dispersao'], ['menu', 'outrosGraficos']]]]] },
      { nome: 'Minigráficos', itens: [['col', [['r', 'mini.linha', 'Linha'], ['r', 'mini.coluna', 'Coluna'], ['r', 'mini.ganho', 'Ganhos/Perdas']]]] }, { nome: 'Filtros', itens: [['g', 'inserir.segmentacao', 'Segmentação de Dados'], ['g', 'inserir.linhaTempo', 'Linha do Tempo']] }, /* v0.6.42 (S2); v0.6.63: depois de Gráficos, como no Excel */
      { nome: 'Links', itens: [['g', 'inserir.link'], ['col', ['inserir.tirarLink']]] },
      { nome: 'Comentários', itens: [['g', 'editar.comentar']] },
      { nome: 'Texto', itens: [['g', 'inserir.caixaTexto'], ['g', 'impressao.cabecalho', 'Cabeçalho e Rodapé'], ['col', ['inserir.assinatura', ['menu', 'wordArtPl']]]] }, { nome: 'Símbolos', itens: [['col', ['inserir.equacaoPl', ['menu', 'simboloPl']]]] }, /* v0.6.195 (R51): Texto e Símbolos do Excel 365 */
      { nome: 'Do Vértice', itens: [['g', 'inserir.painel'], ['col', ['inserir.status', 'inserir.botao', 'inserir.foto']]] }] },
    /* v0.6.21 parte 3 (R25): Layout da Página nos lugares do Excel (Configurar página, Dimensionar para ajustar, Opções de planilha) */
    { id: 'layout', nome: 'Layout da Página', grupos: [
      { nome: 'Configurar Página', itens: [['gm', 'temaPl'], ['gm', 'margens'], ['gm', 'orientacao'], ['gm', 'papel'], ['gm', 'areaImp'], ['gm', 'quebras'], ['g', 'impressao.fundo'], ['g', 'impressao.titulos']], janela: 'impressao.configurar' }, /* v0.6.195 (R51): nomes e grupos do Excel 365 */
      { nome: 'Dimensionar para Ajustar', itens: [['pilha', [[['cx', 'larguraPag'], ['cx', 'alturaPag']], [['num', 'escalaPag']]]]], janela: 'impressao.ajustar' }, /* duas linhas: a faixa do PC fica com 28 px (R50) */
      { nome: 'Opções de Planilha', itens: [['col', [['r', 'exibir.grade', 'Exibir linhas de grade'], ['r', 'impressao.grade', 'Imprimir linhas de grade']]], ['col', [['r', 'exibir.titulos', 'Exibir títulos'], ['r', 'impressao.titulosLC', 'Imprimir títulos']]]] },
      { nome: 'Do Vértice', itens: [['gm', 'ajustarPag'], ['col', ['arquivo.exportarPDF', ['menu', 'organizarPl'], ['r', 'planilha.larguraPadrao', 'Largura Padrão']]]] }] },
    /* v0.6.21 parte 2 (R25): Fórmulas nos lugares do Excel (Biblioteca de funções, Nomes definidos, Auditoria de fórmulas) */
    { id: 'formulas', nome: 'Fórmulas', grupos: [
      { nome: 'Biblioteca de Funções', itens: [['gm', 'fnRec'], ['col', [['menu', 'autosoma'], ['menu', 'fnEst'], ['menu', 'fnFin']]], /* v0.6.196 (R51): nomes e ordem do Excel 365; Estatística no lugar de Usadas Recentemente */
        ['col', [['menu', 'fnLogica'], ['menu', 'fnTexto'], ['menu', 'fnData']]],
        ['col', [['menu', 'fnBusca'], ['menu', 'fnMat'], ['menu', 'fnMais']]]] },
      { nome: 'Nomes Definidos', itens: [['g', 'formula.nomes'], ['col', ['formula.nome', 'formula.usarNome', 'formula.nomesDaSelecao']]] },
      { nome: 'Auditoria de Fórmulas', itens: [['col', ['formula.rastrearPrecedentes', 'formula.rastrearDependentes', 'formula.removerSetas']], ['col', ['formula.mostrarFormulas', 'formula.problemas', 'formula.avaliar']], ['g', 'formula.inspecao']] },
      { nome: 'Cálculo', itens: [['col', [['r', 'formula.opcoesCalculo', 'Automático'], 'formula.calcularAgora', 'formula.calcularPlanilha']], ['g', 'formula.iterativo']] }, /* v0.6.333: como no Excel */
      { nome: 'Do Vértice', itens: [['col', ['formula.origem', 'formula.fluxo', 'formula.explicar']], ['col', ['formula.montar', 'planilha.cabecalho']]] }] },
    /* v0.6.21 parte 3 (R25): Dados, Revisão e Exibir nos lugares do Excel; o que é só do Vértice fica no fim */
    { id: 'dados', nome: 'Dados', grupos: [
      { nome: 'Classificar e Filtrar', itens: [['col', ['dados.az', 'dados.za', ['r', 'dados.obter', 'Obter Dados']]] /* v0.6.338 */, ['g', 'dados.classificar'], ['g', 'dados.filtrar', 'Filtro'], ['col', [['r', 'dados.limparFiltro', 'Limpar'], ['r', 'dados.reaplicar', 'Reaplicar'], ['r', 'dados.avancado', 'Avançado']]]] }, /* v0.6.331: Avançado, como no Excel */
      { nome: 'Ferramentas de Dados', itens: [['g', 'dados.textoColunas', 'Texto para Colunas'], ['col', ['dados.relampago', ['r', 'dados.duplicados', 'Remover Duplicatas'], ['menu', 'validacaoPl']]], ['g', 'dados.consolidar']] }, /* v0.6.196 (R51): como no Excel, Remover Duplicatas e Validação de Dados pequenos; Circular e Limpar na setinha */
      { nome: 'Previsão', itens: [['gm', 'hipoteses'], ['g', 'dados.previsao']] }, /* v0.6.239 */ { nome: 'Estrutura de Tópicos', itens: [['g', 'dados.agrupar', 'Agrupar'], ['g', 'dados.desagrupar', 'Desagrupar'], ['g', 'dados.subtotal', 'Subtotal'], ['col', [['r', 'dados.mostrarDetalhe', 'Mostrar Detalhe'], ['r', 'dados.ocultarDetalhe', 'Ocultar Detalhe'], ['r', 'dados.limparEstrutura', 'Limpar Estrutura de Tópicos']]]] }, /* v0.6.37: Estrutura de tópicos, como no Excel; v0.6.38: Subtotal */
      /* v0.6.25: no lugar do grupo Análise do Excel (Análise de Dados) */
      { nome: 'Análise', itens: [['g', 'dados.analise'], ['g', 'dados.solver'], ['g', 'dados.estatistica', 'Estatística Descritiva'], ['g', 'dados.amostra', 'Amostragem']] }] },
    { id: 'revisao', nome: 'Revisão', grupos: [
      { nome: 'Revisão de Texto', itens: [['g', 'revisao.ortografia', 'Ortografia'], ['g', 'revisao.estatisticas', 'Estatísticas da Pasta'], ['col', [['r', 'revisao.sinonimosPl', 'Sinônimos'], ['r', 'revisao.acessibilidadePl', 'Acessibilidade']]]] }, /* v0.6.188: na Planilha o nome do Excel (o Word diz Ortografia e Gramática); v0.6.197 (R51): Estatísticas */
      { nome: 'Comentários', itens: [['g', 'editar.comentar', 'Novo Comentário'], ['g', 'revisao.excluirComentario', 'Excluir'], ['col', [['r', 'revisao.comentarioAnterior', 'Anterior'], ['r', 'revisao.comentarioProximo', 'Próximo']]], ['g', 'revisao.comentarios', 'Mostrar Comentários']] },
      { nome: 'Proteger', itens: [['g', 'revisao.travar', 'Proteger Planilha'], ['g', 'revisao.protegerPasta'], ['g', 'revisao.intervalos']] },
      { nome: 'Do Vértice', itens: [['g', 'arquivo.versoes', 'Versões e revisões'], ['g', 'revisao.compararPlanilha', 'Comparar']] }] }, /* v0.6.283 */
    { id: 'exibir', nome: 'Exibir', grupos: [
      { nome: 'Modos de Exibição de Pasta de Trabalho', itens: [['g', 'exibir.vistaNormal'], ['g', 'exibir.vistaQuebra', 'Quebra de Página'], ['g', 'exibir.vistaLayout'], ['col', [['menu', 'modosPl']]]] }, /* v0.6.197 (R51): grupos e nomes do Excel 365 */
      { nome: 'Mostrar', itens: [['col', [['r', 'exibir.grade', 'Linhas de Grade'], ['r', 'exibir.mostrarFx', 'Barra de Fórmulas'], ['r', 'exibir.titulos', 'Títulos']]], ['col', [['r', 'exibir.barraFormula', 'Barra alta'], ['menu', 'foco'], ['r', 'exibir.navegacaoPl', 'Navegação']]]] },
      { nome: 'Zoom', itens: [['g', 'exibir.zoom'], ['g', 'exibir.zoom100', '100%'], ['g', 'exibir.zoomSelecao', 'Zoom na Seleção']] },
      { nome: 'Janela', itens: [['g', 'exibir.novaJanela'], ['gm', 'congelar'], ['col', [['menu', 'dividirPl'], 'exibir.organizarTudo', ['menu', 'alternarJanelasDoc']]]] }, { nome: 'Do Vértice', itens: [['col', ['exibir.abaGrafico', 'exibir.folhaClara']], ...GRUPOS_EXIBIR_DOC[1].itens] }] },
  ],
  /* v0.6.105 (2ª parte da v0.7.0): o Documento ganha as abas do Word com o que já funciona; o resto continua guardado em docxFuturo */
  docx: [ABA_ARQUIVO_DOC,
    { id: 'inicio', nome: 'Página Inicial', grupos: [{ ...GRUPO_TRANSFERENCIA, itens: [['gm', 'colarDoc'], ...GRUPO_TRANSFERENCIA.itens.slice(1)], janela: 'editar.painelTransferencia' }, /* v0.6.154: o Pincel de Formatação e o painel (a setinha do grupo), como no Word; v0.6.108: Colar com "Manter somente texto" */
      { nome: 'Fonte', itens: [['pilha', [
        [['cx', 'fonteDoc'], ['cx', 'tamanhoDoc'], 'formatar.aumentarFonte', 'formatar.diminuirFonte', '|', 'formatar.limpar'],
        ['formatar.negrito', 'formatar.italico', 'formatar.sublinhado', 'formatar.tachado', 'formatar.subscrito', 'formatar.sobrescrito', '|', ['menu', 'efeitosTextoDoc'], ['menu', 'caixaDoc'], ['menu', 'realceDoc'], ['menu', 'corFonteDoc']]]]], janela: 'formatar.janelaFonte' }, /* v0.6.154: Efeitos de Texto e a janela Fonte (a setinha do grupo) */
      { nome: 'Parágrafo', itens: [['pilha', [
        [['menu', 'marcadoresDoc'], ['menu', 'numeradaDoc'], ['menu', 'niveisDoc'], '|', 'formatar.menosRecuo', 'formatar.maisRecuo', '|', 'formatar.classificarTexto', 'exibir.marcas'], /* v0.6.155: Classificar */
        ['formatar.esquerda', 'formatar.centro', 'formatar.direita', 'formatar.justificar', '|', ['menu', 'espacamentoDoc'], '|', ['menu', 'sombreamentoParDoc'], ['menu', 'bordasParDoc']]]]], janela: 'formatar.paragrafo' }, /* v0.6.155: Sombreamento e Bordas, como no Word */
      { nome: 'Estilos', itens: [['gal', 'estilosDoc']], janela: 'estilos.painel' }, /* v0.6.156: a setinha abre o painel de Estilos, como no Word; v0.6.202 (R52): a galeria */
      { nome: 'Edição', itens: [['col', [['menu', 'localizarDoc'], 'editar.substituir', ['menu', 'selecionarDoc']]]] }, { nome: 'Editor', itens: [['g', 'revisao.editor']] }] }, /* v0.6.107; v0.6.135: Selecionar (Tudo, Objetos, Painel de Seleção); v0.6.146: Editor, como no Word 365 */
    { id: 'inserir', nome: 'Inserir', grupos: [
      { nome: 'Páginas', itens: [['gm', 'folhaRostoDoc'], ['col', ['inserir.paginaBranco', 'pagina.quebra']]] }, /* v0.6.157: Folha de Rosto */
      { nome: 'Tabelas', itens: [['gm', 'tabelaDoc']] }, { nome: 'Ilustrações', itens: [['gm', 'imagensDoc'], ['gm', 'formasDoc'], ['col', ['inserir.icone', 'inserir.smartArt', 'inserir.grafico']]] }, /* v0.6.113; v0.6.131: Imagens; v0.6.134: Formas; v0.6.136: Ícones e Gráfico */
      { nome: 'Links', itens: [['g', 'inserir.link'], ['col', ['inserir.indicador', 'referencias.referenciaCruzada']]] }, { nome: 'Comentários', itens: [['g', 'editar.comentar']] }, /* v0.6.144; v0.6.150: Indicador e Referência Cruzada, como no Word */ { nome: 'Cabeçalho e Rodapé', itens: [['gm', 'cabecalhoDoc'], ['gm', 'rodapeDoc'], ['gm', 'numeroPaginaDoc']] }, { nome: 'Texto', itens: [['gm', 'caixaTextoDoc'], ['gm', 'partesRapidasDoc'], ['col', [['menu', 'wordArtDoc'], ['menu', 'capitularDoc'], 'inserir.textoArquivo']], /* v0.6.155; v0.6.167: WordArt */ ['col', ['inserir.assinatura', 'inserir.dataHora']]] }, /* v0.6.152: Partes Rápidas e Texto de Arquivo */ { nome: 'Símbolos', itens: [['gm', 'equacaoDoc'], ['gm', 'simboloDoc']] }] }, /* v0.6.126; v0.6.132: Texto e Símbolos */
    ABA_DESENHAR_DOC, { id: 'design', nome: 'Design', grupos: [{ nome: 'Formatação do Documento', itens: [['gm', 'temasDoc'], ['gal', 'conjuntoEstilosDoc'], ['col', [['menu', 'coresTemaDoc'], ['menu', 'fontesTemaDoc'], ['menu', 'espacamentoParDoc']]], ['col', [['menu', 'efeitosTemaDoc'], 'design.padrao']]] }, { nome: 'Plano de Fundo da Página', itens: [['gm', 'marcaDaguaDoc'], ['gm', 'corPaginaDoc'], ['g', 'design.bordasPagina']] }] }, /* v0.6.130 (0.7.2d): como no Word 365; v0.6.156 (0.7.7c): Formatação do Documento, Cor da Página e Bordas da Página */
    { id: 'layout', nome: 'Layout', grupos: [
      { nome: 'Configurar Página', itens: [['gm', 'margensDoc'], ['gm', 'orientacaoDoc'], ['gm', 'papelDoc'], ['gm', 'colunasDoc'], ['col', [['menu', 'quebrasDoc'], ['menu', 'numerosLinhaDoc'], ['menu', 'hifenizacaoDoc']]], ['gm', 'direcaoTextoDoc']], janela: 'pagina.configurar' }, /* v0.6.157: Números de Linha, Hifenização e Direção do Texto, como no Word */
      /* v0.6.108: Recuo (cm) e Espaçamento (pt) em números, como no Word */
      { nome: 'Parágrafo', itens: [['pilha', [[['tit', 'Recuar'], ['tit', 'Espaçamento']], [['num', 'recuoEsq'], ['num', 'espAntes']], [['num', 'recuoDir'], ['num', 'espDepois']]]]], janela: 'formatar.paragrafo' } /* v0.6.204: os títulos Recuar e Espaçamento, como no Word */, { nome: 'Organizar', itens: [['gm', 'posicaoImgDoc'], ['gm', 'quebraImgDoc'], ['col', [['menu', 'avancarImgDoc'], ['menu', 'recuarImgDoc'], 'objetos.painel']], ['col', [['menu', 'alinharObjDoc'], ['menu', 'agruparObjDoc'], ['menu', 'girarImgDoc']]]] }] }, /* v0.6.133: Organizar (com uma imagem escolhida); v0.6.135: Painel, Alinhar e Agrupar */
    ABA_REFERENCIAS_DOC, ABA_CORRESPONDENCIAS_DOC, ABA_REVISAO_DOC, { id: 'exibir', nome: 'Exibir', grupos: [ /* v0.6.144: a aba Revisão antes do Exibir, como no Word */
      /* v0.6.159 (0.7.8a): os grupos do Exibir do Word (v0.6.160: Estrutura de Tópicos) */ { nome: 'Modos de Exibição', itens: [['g', 'exibir.leitura'], ['g', 'exibir.impressao'], ['g', 'exibir.web'], ['col', ['exibir.topicos', 'exibir.rascunho']]] }, { nome: 'Imersivo', itens: [['g', 'exibir.foco'], ['g', 'exibir.leituraAvancada']] }, { nome: 'Movimento de Página', itens: [['g', 'exibir.vertical'], ['g', 'exibir.ladoALado']] }, { nome: 'Modo Escuro', itens: [['g', 'exibir.alternarModos']] }, /* v0.6.213 */
      { nome: 'Mostrar', itens: [['col', [['ck', 'exibir.regua', 'Régua'], ['ck', 'exibir.grade', 'Linhas de Grade'], ['ck', 'exibir.navegacao', 'Painel de Navegação']]], ['col', ['exibir.desenvolvedor']]] }, /* v0.6.140: liga a aba Desenvolvedor; v0.6.205: caixas de marcar, como no Word */ { nome: 'Zoom', itens: [['gm', 'zoomDoc'], ['g', 'exibir.zoom100', '100%'], ['col', ['exibir.umaPagina', 'exibir.variasPaginas', 'exibir.larguraPagina']], ['col', ['exibir.ampliar', 'exibir.reduzir']]] }, { nome: 'Janela', itens: [['g', 'exibir.novaJanela'], ['col', ['exibir.organizarTudo', 'exibir.dividir']], ['col', ['exibir.verLadoALado', 'exibir.rolagemSincronizada', 'exibir.redefinirPosicao']], ['gm', 'alternarJanelasDoc']] }, ...GRUPOS_EXIBIR_DOC] }, /* v0.6.161: Janela; v0.6.170: Nova Janela, Organizar Tudo e Alternar Janelas, como no Word */
  ],
  docxFuturo: [
    { id: 'inicio', nome: 'Página Inicial', grupos: [GRUPO_TRANSFERENCIA,
      { nome: 'Fonte', itens: [['lin', ['formatar.negrito', 'formatar.italico', 'formatar.sublinhado', 'formatar.corFonte']]] },
      { nome: 'Parágrafo', itens: [['lin', ['formatar.lista', 'formatar.numerada', 'formatar.esquerda', 'formatar.centro', 'formatar.direita']]] },
      { nome: 'Estilos', itens: [['g', 'formatar.titulo']] },
      { nome: 'Edição', itens: [['g', 'editar.localizar']] }] },
    { id: 'inserir', nome: 'Inserir', grupos: [
      { nome: 'Inserir', itens: [['g', 'inserir.tabela'], ['g', 'inserir.imagem'], ['g', 'inserir.grafico'], ['g', 'inserir.link']] },
      { nome: 'Formulário', itens: [['g', 'inserir.campo'], ['g', 'inserir.checklist'], ['g', 'inserir.assinatura']] }] },
    { id: 'layout', nome: 'Layout', grupos: [
      { nome: 'Página', itens: [['g', 'pagina.orientacao'], ['g', 'pagina.margens'], ['g', 'pagina.quebra']] },
      { nome: 'Documento', itens: [['g', 'pagina.cabecalho'], ['g', 'pagina.sumario']] }] },
    { id: 'revisao', nome: 'Revisão', grupos: [
      { nome: 'Revisão', itens: [['g', 'revisao.ortografia'], ['g', 'editar.comentar'], ['g', 'revisao.controlar']] },
      { nome: 'Revisões do documento', itens: [['g', 'revisao.concluir'], ['g', 'revisao.comparar'], ['g', 'arquivo.versoes']] }] },
    { id: 'exibir', nome: 'Exibir', grupos: [{ nome: 'Documento', itens: [['g', 'exibir.leitura'], ['g', 'exibir.zoom']] }, ...GRUPOS_EXIBIR] },
  ],
  postits: [ABA_ARQUIVO,
    { id: 'inicio', nome: 'Página Inicial', grupos: [GRUPO_TRANSFERENCIA,
      { nome: 'Editar', itens: [['lin', ['editar.duplicar', 'editar.excluir', 'editar.selecionarTudo', 'editar.localizar', 'editar.historico'], 3]] },
      { nome: 'Fonte', itens: [['pilha', [[['cx', 'fonteQ']], ['formatar.negrito', 'formatar.italico', 'formatar.sublinhado', '|', 'formatar.corFonte', 'formatar.preenchimento']]]] }, /* v0.6.57: caixa Letra, como na Planilha */
      { nome: 'Alinhamento', itens: [['lin', ['formatar.esquerda', 'formatar.centro', 'formatar.direita']]] },
      { nome: 'Post-it', itens: [['col', ['formatar.tituloPostit', ['menu', 'texturaQ'], ['menu', 'etiquetaQ']]]] }] }, /* v0.6.66: Etiqueta */
    { id: 'inserir', nome: 'Inserir', grupos: [
      { nome: 'Quadro', itens: [['g', 'inserir.postit'], ['g', 'inserir.seta'], ['g', 'inserir.proximo'], ['g', 'inserir.irmao'], ['g', 'inserir.texto'], ['g', 'inserir.pagina'], ['g', 'inserir.legenda']] }, /* v0.6.71: + Irmão */
      { nome: 'Fluxograma', itens: [['g', 'inserir.forma'], ['col', ['inserir.processo', 'inserir.decisao', 'inserir.inicio']], ['col', ['inserir.dados']], ['g', 'inserir.modelo']] },
      { nome: 'Objetos', itens: [['g', 'inserir.imagem'], ['g', 'inserir.assinatura'], ['g', 'inserir.link'], ['gm', 'inserirGrafQ']] }] }, /* v0.6.186: Gráfico com a lista dos tipos */
    /* v0.6.55: Layout da Página no Quadro, igual à da Planilha (proposta 2 aprovada em 25/11) */
    { id: 'layout', nome: 'Layout da Página', grupos: [
      { nome: 'Configurar página', itens: [['gm', 'margens'], ['gm', 'orientacao'], ['gm', 'papel'], ['gm', 'areaImpQ'], ['g', 'exibir.quebras']] },
      { nome: 'Dimensionar para ajustar', itens: [['gm', 'ajustarPagQ']] },
      { nome: 'Do Vértice', itens: [['col', [['r', 'impressao.configurar', 'Configurar página…'], 'impressao.cabecalho', 'arquivo.exportarPDF']]] }] },
    { id: 'organizar', nome: 'Organizar', grupos: [
      { nome: 'Visões', itens: [['g', 'organizar.quadro'], ['g', 'organizar.kanban'], ['g', 'organizar.raias']] },
      { nome: 'Ordem', itens: [['col', ['organizar.frente', 'organizar.tras']]] },
      { nome: 'Arrumar', itens: [['col', [['menu', 'alinharQ'], ['menu', 'distribuirQ'], ['menu', 'igualarQ']]], ['g', 'organizar.travar']] }, { nome: 'Grupo', itens: [['col', ['organizar.agrupar', 'organizar.desagrupar']]] }, { nome: 'Mapa', itens: [['col', ['organizar.arvore', 'organizar.grade']], ['col', ['organizar.recolher', 'organizar.expandir']]] }, /* v0.6.59; v0.6.71: Igualar; v0.6.181: Grupo e Mapa */
      { nome: 'Prioridade', itens: [['g', 'organizar.ordenarGut']] },
      { nome: 'Reunião', itens: [['g', 'organizar.temporizador']] }] },
    { id: 'revisao', nome: 'Revisão', grupos: [
      { nome: 'Revisão', itens: [['g', 'revisao.ortografia'], ['g', 'editar.comentar']] }] },
    { id: 'exibir', nome: 'Exibir', grupos: [{ nome: 'Quadro', itens: [['g', 'exibir.ajustar'], ['g', 'exibir.zoom'], ['g', 'exibir.minimapa'], ['g', 'exibir.codigos'], ['g', 'exibir.caixas'], ['g', 'exibir.fundo'], ['g', 'exibir.quebras'], ['g', 'exibir.ferramentas'], ['g', 'exibir.assistente']] }, { nome: 'Janela', itens: [['g', 'exibir.novaJanela'], ['col', ['exibir.organizarTudo', ['menu', 'alternarJanelasDoc']]]] }, ...GRUPOS_EXIBIR] },
  ],
};

export const BARRA_CURTA = {
  planilha: ['editar.desfazer', 'editar.refazer', 'editar.historico', '|', 'formatar.negrito', 'formatar.italico', 'formatar.preenchimento', 'formatar.moeda', 'formatar.porcentagem', '|', 'formula.inserir', 'formula.autosoma', 'exibir.congelar'],
  docx: ['editar.desfazer', 'editar.refazer', 'editar.repetir', 'editar.historico', '|', 'formatar.negrito', 'formatar.italico', 'formatar.sublinhado', '|', 'formatar.lista', 'formatar.numerada', '|', 'formatar.esquerda', 'formatar.centro', '|', 'pagina.quebra'], /* v0.6.105 */
  postits: ['editar.desfazer', 'editar.refazer', 'editar.historico', '|', 'inserir.postit', 'inserir.forma', 'inserir.seta', 'inserir.proximo', '|', 'formatar.preenchimento', 'editar.excluir', '|', 'organizar.kanban', 'exibir.ajustar'],
};

/** v0.6.3: aba que só aparece com um gráfico selecionado (como no Excel) */
export const ABA_GRAFICO = { id: 'grafico', nome: 'Gráfico', contextual: true, grupos: [
  { nome: 'Gráfico', itens: [['g', 'grafico.editar'], ['g', 'grafico.estilo'], ['g', 'grafico.cores'], ['g', 'grafico.semaforo'], ['g', 'grafico.erro']] },
  { nome: 'Usar de novo', itens: [['g', 'grafico.duplicar'], ['g', 'grafico.modelo'], ['g', 'grafico.imagem']] }, /* v0.6.7 */
  { nome: 'Remover', itens: [['g', 'grafico.excluir']] },
  { nome: 'Faixa', itens: [['g', 'exibir.abaGrafico']] }] };

/** v0.6.7: aba que aparece quando a aba da planilha é um Painel */
export const ABA_PAINEL = { id: 'painel', nome: 'Painel', contextual: true, grupos: [
  { nome: 'Pôr no painel', itens: [['g', 'painel.grafico'], ['g', 'painel.numero'], ['g', 'painel.texto'], ['g', 'painel.tabela']] },
  { nome: 'Peça', itens: [['g', 'painel.mudar'], ['g', 'painel.excluir']] },
  { nome: 'Painel', itens: [['g', 'painel.arrumar'], ['g', 'painel.pdf']] }] };

/** v0.6.19: aba que aparece com a célula dentro de uma tabela (como a "Design da Tabela" do Excel; não abre sozinha) */
export const ABA_TABELA = { id: 'tabela', nome: 'Design da Tabela', contextual: true, grupos: [
  { nome: 'Propriedades', itens: [['g', 'tabela.nome'], ['g', 'tabela.redimensionar']] },
  { nome: 'Ferramentas', itens: [['g', 'inserir.segmentacao', 'Inserir Segmentação de Dados'], ['g', 'tabela.converter']] },
  { nome: 'Opções de estilo', itens: [['col', ['tabela.totais', 'tabela.listras', 'tabela.listrasCol']], ['col', ['tabela.primeira', 'tabela.ultima', 'tabela.filtro']]] },
  { nome: 'Totais', itens: [['g', 'tabela.totalColuna']] },
  { nome: 'Estilos', itens: [['g', 'tabela.estilos']] }] };

/** Abas da faixa do módulo, só com o que vale nele. ctx.grafico: há um gráfico selecionado; ctx.painel: a aba é um Painel. */
export function abasDoModulo(mod, ctx = {}) {
  const vale = (id) => PorId[id] && valeNoModulo(PorId[id], mod);
  const base = [...(mod === 'docx' && ctx.topicosDoc ? [ABA_TOPICOS_DOC] : []), ...(FAIXAS[mod] || []).flatMap((x, i) => (i === 0 && mod === 'docx' && ctx.leituraDoc ? [x, ABA_LEITURA_DOC] : [x])) /* v0.6.178 (Grok 170.4): a Leitura Avançada logo depois do Arquivo, como no Word */, ...(mod === 'docx' && ctx.desenvolvedor ? [ABA_DESENVOLVEDOR_DOC] : []), ...(mod === 'planilha' && ctx.painel ? [ABA_PAINEL] : []), ...(mod === 'planilha' && ctx.tabela && !ctx.grafico ? [ABA_TABELA] : []), ...(mod === 'planilha' && ctx.grafico ? [ABA_GRAFICO] : []), ...(mod === 'docx' && ctx.tabelaDoc ? [ABA_DESIGN_TABELA_DOC, ABA_LAYOUT_TABELA_DOC] : []), ...(mod === 'docx' && ctx.cabecalhoDoc ? [ABA_CABECALHO_DOC] : []), ...(mod === 'docx' && ctx.imagemDoc ? [ABA_FORMATO_IMAGEM_DOC] : []), ...(mod === 'docx' && ctx.formaDoc ? [ABA_FORMATO_FORMA_DOC] : []), ...(mod === 'docx' && ctx.graficoDoc ? [ABA_DESIGN_GRAFICO_DOC] : []), ...(mod === 'postits' && ctx.graficoQ ? [ABA_DESIGN_GRAFICO_Q] : []), ...(mod === 'docx' && ctx.equacaoDoc ? [ABA_EQUACAO_DOC] : []), ...(mod === 'docx' && ctx.smartArtDoc ? [ABA_DESIGN_SMARTART_DOC] : [])]; /* v0.6.165: Equação */ /* v0.6.134: Formato da Forma; v0.6.136: Design do Gráfico */ /* v0.6.126; v0.6.131: Formato da Imagem */
  return (ctx.cru ? base : aplicarFaixa(mod, base)).map((aba) => ({ /* v0.6.209: com a Personalização da Faixa (ctx.cru: sem, para a janela) */
    ...aba,
    grupos: aba.grupos.map((g) => ({
      ...g,
      itens: g.itens.map(([tipo, x, r]) => [tipo, tipo === 'pilha'
        ? x.map((fila) => fila.filter((i) => i === '|' || (typeof i === 'string' ? vale(i) : i[0] === 'cx' || i[0] === 'menu' || i[0] === 'menuT' || i[0] === 'num' || i[0] === 'tit' || vale(i[1].split('|')[0])))).filter((fila) => fila.length)
        : Array.isArray(x) ? x.filter((i) => (typeof i === 'string' ? vale(i) : i[0] === 'r' || i[0] === 'ck' ? vale(i[1]) : true)) : x, tipo === 'g' ? r : undefined])
        .filter(([tipo, x]) => (tipo === 'gm' || tipo === 'gal' ? !!MENUS_FAIXA[x] : Array.isArray(x) ? x.length : vale(x))),
    })).filter((g) => g.itens.length),
  }));
}

/* Rótulos curtos na faixa (o nome completo fica no "title" e na busca) */
export const ROTULO_CURTO = {
  'formatar.quebrar': 'Quebrar Texto Automaticamente', 'formatar.mesclar': 'Mesclar', 'editar.pincel': 'Pincel',
  'exibir.abaGrafico': 'Aba Gráfico',
  'inserir.tirarLink': 'Tirar link',
  'grafico.editar': 'Editar', 'grafico.estilo': 'Estilo rápido', 'grafico.cores': 'Cores', 'grafico.semaforo': 'Semáforo', 'grafico.excluir': 'Excluir',
  'grafico.imagem': 'Baixar imagem', 'grafico.duplicar': 'Duplicar', 'grafico.modelo': 'Guardar estilo', 'grafico.erro': 'Barras de erro',
  'tabela.nome': 'Nome', 'tabela.redimensionar': 'Redimensionar', 'tabela.converter': 'Converter em intervalo', 'tabela.totalColuna': 'Total da coluna', 'tabela.estilos': 'Estilos',
  'inserir.painel': 'Painel', 'painel.grafico': 'Gráfico', 'painel.numero': 'Número', 'painel.texto': 'Texto', 'painel.tabela': 'Tabela',
  'painel.arrumar': 'Arrumar', 'painel.pdf': 'PDF', 'painel.mudar': 'Mudar', 'painel.excluir': 'Excluir',
  'exibir.faixaTudo': 'Mostrar tudo', 'exibir.faixaAbas': 'Só as abas', 'exibir.faixaOculta': 'Esconder',
  'exibir.topoCompleto': 'Completa', 'exibir.topoCompacto': 'Só as abas', 'exibir.barraFormula': 'Barra fx',
  'exibir.menuCompleto': 'Completo', 'exibir.menuIcones': 'Só ícones', 'exibir.menuOculto': 'Esconder',
  'exibir.layoutA': 'Faixa Excel', 'exibir.layoutB': 'Barra e painel', 'exibir.painel': 'Painel lateral',
  'arquivo.lixeira': 'Lixeira', 'arquivo.versoes': 'Versões', 'arquivo.cancelar': 'Cancelar',
  'formula.origem': 'De onde vem / quem usa', 'formula.explicar': 'Explicar conta', 'formula.fluxo': 'Desenhar a conta', 'formula.problemas': 'Verificação de Erros', 'formula.montar': 'Montar a conta', 'inserir.botao': 'Botão de aba',
  'inserir.formas': 'Formas', 'inserir.status': 'Coluna de status', 'inserir.foto': 'Foto na célula', 'inserir.assinatura': 'Linha de assinatura', 'inserir.imagem': 'Imagens',
  'inserir.proximo': 'Próximo passo', 'inserir.irmao': 'Irmão', 'dados.dinamica': 'Tabela dinâmica', 'dados.duplicados': 'Duplicados',
  'dados.validacao': 'Validação', 'dados.textoColunas': 'Texto para colunas', 'dados.agrupar': 'Agrupar', 'dados.desagrupar': 'Desagrupar', 'dados.subtotal': 'Subtotal', 'inserir.segmentacao': 'Segmentação de dados', 'dados.mostrarDetalhe': 'Mostrar detalhe', 'dados.ocultarDetalhe': 'Ocultar detalhe', 'dados.limparEstrutura': 'Limpar estrutura', 'dados.circular': 'Circular inválidos', 'dados.limparCirculos': 'Limpar círculos', 'dados.estatistica': 'Estatística', 'dados.amostra': 'Amostragem', 'formatar.condicional': 'Formatação Condicional', 'editar.localizar': 'Localizar',
  'arquivo.exportarPDF': 'Exportar PDF', 'arquivo.interno': 'Documento interno', 'arquivo.camposCwork': 'Campos do Cwork', 'arquivo.compartilharCwork': 'Compartilhar com o Cwork', 'arquivo.exportarImagem': 'Exportar PNG', 'arquivo.lancar': 'Lançar na pasta',
  'arquivo.abrir': 'Abrir Excel', 'arquivo.abrirWord': 'Abrir', 'arquivo.informacoes': 'Informações', 'arquivo.fechar': 'Fechar', 'editar.repetir': 'Repetir', 'arquivo.exportarExcel': 'Salvar como Excel', 'arquivo.relatorioExcel': 'O que veio do Excel', 'arquivo.baixarOriginal': 'Baixar original',
  'editar.comentar': 'Comentário', 'revisao.comentarios': 'Comentários', 'organizar.temporizador': 'Temporizador', 'revisao.comparar': 'Comparar',
  'revisao.concluir': 'Concluir revisão', 'pagina.cabecalho': 'Cabeçalho do POP', 'pagina.orientacao': 'Orientação',
  'exibir.congelar': 'Congelar', 'exibir.grade': 'Linhas de grade', 'exibir.leitura': 'Modo de Leitura',
  'dev.formatado': 'Texto Formatado', 'dev.texto': 'Texto Simples', 'dev.imagem': 'Imagem', 'dev.galeria': 'Galeria de Blocos', 'dev.caixa': 'Caixa de Seleção', 'dev.combinacao': 'Caixa de Combinação', 'dev.lista': 'Lista Suspensa', 'dev.data': 'Seletor de Data', 'dev.repetida': 'Seção Repetida', 'exibir.relevo': 'Relevo', 'exibir.mesa': 'Mesa', 'exibir.areaEscura': 'Área escura', 'exibir.telaCheia': 'Tela cheia', 'formatar.titulo': 'Título', 'inserir.campo': 'Campo',
  'editar.colar': 'Colar', 'inserir.processo': 'Atividade', 'inserir.decisao': 'Decisão', 'inserir.inicio': 'Início/Fim',
  'inserir.dados': 'Entrada/Saída', 'inserir.pagina': 'Página', 'inserir.legenda': 'Legenda', 'inserir.modelo': 'Modelos', 'organizar.ordenarGut': 'Ordenar GUT', 'exibir.ferramentas': 'Barra de ferramentas', 'exibir.assistente': 'Assistente', 'organizar.quadro': 'Quadro livre', 'organizar.frente': 'Para a frente',
  'organizar.tras': 'Para trás', 'exibir.ajustar': 'Ajustar à tela', 'exibir.codigos': 'Códigos Q', 'exibir.fundo': 'Fundo', 'exibir.caixas': 'Caixinhas', 'exibir.quebras': 'Quebras de página', 'formatar.tituloPostit': 'Título',
  'editar.excluir': 'Excluir', 'editar.selecionarTudo': 'Selecionar tudo', 'formatar.preenchimento': 'Cor',
  'editar.duplicar': 'Duplicar', 'inserir.texto': 'Texto solto',
  'editar.historico': 'Linha do tempo', 'planilha.inserirLinha': 'Inserir linha', 'planilha.inserirColuna': 'Inserir coluna',
  'planilha.excluirLinha': 'Excluir linha', 'planilha.excluirColuna': 'Excluir coluna', 'planilha.limparConteudo': 'Limpar conteúdo',
  'formatar.limpar': 'Limpar formatos', 'planilha.novaAba': 'Nova aba', 'formula.nome': 'Definir Nome', 'formula.nomes': 'Gerenciador de Nomes',
  'planilha.cabecalho': 'Linha de títulos', 'exibir.folhaClara': 'Folha clara', 'planilha.ocultarLinha': 'Ocultar linhas',
  'planilha.ocultarColuna': 'Ocultar colunas', 'planilha.reexibir': 'Reexibir linhas', 'planilha.reexibirColuna': 'Reexibir colunas', 'formula.inserir': 'Inserir Função', 'formula.autosoma': 'AutoSoma',
};

/** Botão de comando. tipo: g grande · s pequeno · i só ícone · t ícone e texto.
    prim = botão principal da aba · soIcone = estilo E (o nome fica só na dica, mas continua para quem usa leitor de tela) */
export function BotaoCmd({ id, tipo = 'g', cx, rotulo, prim, soIcone, marca }) { /* marca: v0.6.205, caixa de marcar do Word (Exibir › Mostrar) */
  const cmd = PorId[id];
  if (!cmd) return null;
  const chega = chegaNa(cmd, cx.mod);
  const bloq = cx.bloqueado(id);
  const ligado = cx.ligado(id);
  const info = dicaDoComando(cmd, cx.mod);
  const nota = [chega ? textoChega(chega).replace(/^c/, 'C') + '.' : '', bloq || ''].filter(Boolean).join(' ');
  const titulo = cmd.nome + (info.atalho ? ` (${info.atalho})` : '') + (nota ? ` — ${nota}` : '');
  const classe = { g: 'rbb', s: 'rbs', i: 'rbi', t: 'tlab' }[tipo] + (ligado ? ' on' : '') + (chega ? ' futuro' : '');
  const ic = ICONE_FAIXA[id] ? 'n:' + ICONE_FAIXA[id] : cmd.ic;
  return (
    <button type="button" className={classe} aria-label={tipo === 'i' ? titulo : undefined} data-nota={nota || undefined} title={soIcone && tipo !== 'i' ? titulo : undefined}
      aria-pressed={typeof ligado === 'boolean' ? ligado : undefined} disabled={!!bloq} data-cmd={id} data-fam={id.split('.')[0]} data-prim={prim ? '' : undefined} data-marca={marca ? '' : undefined} onClick={() => cx.executar(id)}>
      {tipo === 'g' ? <span className="q"><Icone n={ic} /></span> : <Icone n={marca ? (ligado ? 'n:caixaSim' : 'n:caixaNao') : ic} />}
      {tipo !== 'i' && <span className="rot">{rotulo || cmd.nome}</span>}
    </button>
  );
}

/* ---------- v0.6.21 (R25): peças da faixa igual ao Excel ---------- */

/* As listas e as caixas da faixa (só dados) ficam em faixaMenus.js (v0.6.21 parte 3: faixa.jsx não passa de 800 linhas) */

/** Lista que nasce do botão (cresce a partir dele e fecha encolhendo — regra de fluidez, letra c).
    Fecha com Esc (uma camada), com clique fora e ao escolher; as setas do teclado andam pelos itens. */
function ListaFaixa({ ancora, fechar, rotulo, estreita, larga, children }) {
  const ref = useRef(null);
  const [pos, setPos] = useState(null);
  useLayoutEffect(() => {
    const a = ancora.current;
    if (!a) return;
    const r = a.getBoundingClientRect(), larg = estreita ? 76 : larga || 232; /* v0.6.113: lista mais larga (a grade da Tabela no toque) */
    const left = Math.max(8, Math.min(r.left, innerWidth - larg - 8));
    setPos({ left, top: r.bottom + 4, minWidth: Math.max(larg, estreita ? 0 : r.width), maxHeight: Math.max(160, innerHeight - r.bottom - 16), origem: (r.left - left + 12) + 'px 0' });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!pos || !ref.current) return undefined;
    const focar = () => { const alvo = ref.current && (ref.current.querySelector('[data-foco-lista]') || ref.current.querySelector('[aria-checked=true]') || ref.current.querySelector('button:not(:disabled)')); if (alvo) { alvo.focus({ preventScroll: true }); if (alvo.scrollIntoView) alvo.scrollIntoView({ block: 'nearest' }); } return !!alvo; };
    if (focar()) return undefined; const ob = new MutationObserver(() => { if (focar()) ob.disconnect(); }); ob.observe(ref.current, { childList: true, subtree: true }); return () => ob.disconnect(); /* v0.6.281: a lista que chega depois (Formas, WordArt) também recebe o teclado */
  }, [pos]);
  useEffect(() => {
    const fora = (ev) => { if (!ev.target.closest('.rb-lista') && !(ancora.current && ancora.current.contains(ev.target))) fechar(); };
    const some = () => fechar();
    addEventListener('mousedown', fora); addEventListener('resize', some);
    return () => { removeEventListener('mousedown', fora); removeEventListener('resize', some); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  usarEsc(() => { fechar(); if (ancora.current) ancora.current.focus(); }, true);
  const tecla = (ev) => {
    if (!/^(Arrow\w+|Home|End|Tab)$/.test(ev.key) || ev.defaultPrevented || (ev.key !== 'Tab' && ev.target.matches('input,textarea,select'))) return;
    const bs = [...ref.current.querySelectorAll('button:not(:disabled),input,select,[tabindex="0"]')].filter((b) => b.tabIndex >= 0 && b.getClientRects().length), i = bs.indexOf(document.activeElement); /* v0.6.281: nas listas em grade a seta anda na direção dela, e o Tab não sai da lista */
    const vai = ev.key === 'Tab' ? (ev.shiftKey ? (i <= 0 ? bs[bs.length - 1] : null) : i === bs.length - 1 ? bs[0] : null) : ev.key === 'Home' ? bs[0] : ev.key === 'End' ? bs[bs.length - 1] : vizinho(bs, document.activeElement, ev.key);
    if (ev.key !== 'Tab' || vai) ev.preventDefault();
    if (vai) vai.focus();
  };
  if (!pos) return null;
  return createPortal(
    <div ref={ref} className={'rb-lista' + (estreita ? ' estreita' : '')} role="menu" aria-label={rotulo} onKeyDown={tecla}
      style={{ left: pos.left, top: pos.top, minWidth: pos.minWidth, maxHeight: pos.maxHeight, transformOrigin: pos.origem }}>{children}</div>,
    document.querySelector('.app') || document.body);
}

/* Botão pequeno com seta: abre a lista de comandos de um grupo.
   Item da lista: id de comando · '-' separador · { cab } título de seção · { id: 'comando|valor', nome, dica? } escolha que já leva o valor.
   soIcone: dentro da pilha (só o desenho). direto (AutoSoma): o botão faz a conta e a seta ao lado abre a lista, como no Excel. */
function BotaoMenuFaixa({ chave, cx, soIcone, grande, prim }) { /* prim: v0.6.198, o Colar da Planilha continua o botão principal da aba */
  const m = MENUS_FAIXA[chave];
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);
  const itens = (typeof m.itens === 'function' ? m.itens() : m.itens).concat(m.fim ? ['-', { ...m.fim, fim: true }] : []);
  const base = (x) => (typeof x === 'string' ? x : x.id).split('|')[0];
  const cmds = itens.filter((x) => x !== '-' && !x.cab).concat(m.cmd && !itens.length ? [m.cmd] : []); /* v0.6.119: menu só com o topo (grade) diz o comando dele */
  const todosBloq = cmds.every((x) => cx.bloqueado(base(x)));
  const fam = (m.direto || (cmds[0] ? base(cmds[0]) : '')).split('.')[0] || undefined; /* v0.6.31: cor da família pelo 1º comando da lista */
  const atual = m.valor && cx.valorDe ? cx.valorDe(m.valor) : undefined; /* parte 3: a lista marca o que vale hoje (margens, papel, congelado...) */
  const lista = aberto && (
    <ListaFaixa ancora={ref} fechar={() => setAberto(false)} rotulo={m.nome} larga={m.larga && m.larga()}>
      {m.topo && m.topo({ fechar: () => setAberto(false), executar: cx.executar, bloq: cx.bloqueado(base(cmds[0])), valor: m.valor && cx.valorDe ? cx.valorDe(m.valor) : undefined })}
      {itens.map((x, i) => {
        if (x === '-') return <span className="rb-lista-sep" key={'s' + i} />;
        if (x.cab) return <span className="rb-lista-cab" key={'c' + i}>{x.cab}</span>;
        const id = typeof x === 'string' ? x : x.id;
        const cmd = PorId[base(x)];
        if (!cmd) return null;
        const bloq = cx.bloqueado(base(x)), info = dicaDoComando(cmd, cx.mod), puro = typeof x === 'string';
        const ic = puro ? (ICONE_FAIXA[id] ? 'n:' + ICONE_FAIXA[id] : cmd.ic) : x.ic;
        const ligado = m.marcaLigado && cx.ligado ? cx.ligado(m.marcaItem ? id : base(x)) === true : false; /* v0.6.30: lista de opções que ligam e desligam */
        const marcado = (!puro && x.v !== undefined && x.v === atual) || ligado;
        return (
          <button key={id} type="button" data-fam={base(x).split('.')[0]} role={!puro && x.v !== undefined ? 'menuitemradio' : m.marcaLigado ? 'menuitemcheckbox' : 'menuitem'} aria-checked={(!puro && x.v !== undefined) || m.marcaLigado ? marcado : undefined}
            className={'rb-lista-it' + (m.classe ? ' ' + m.classe : '') + (x.classe ? ' ' + x.classe : '') + (x.fim ? ' fim' : '') + (marcado ? ' on' : '')} data-cmd={id} data-dica={x.dica} disabled={!!bloq} title={bloq || undefined}
            onClick={() => { setAberto(false); cx.executar(id); }}>
            {ic && <Icone n={ic} />}{!puro && x.cor && <i className="rb-cor-ponto" style={{ background: x.cor }} aria-hidden="true" />}<span>{puro ? cmd.nome : x.nome}</span>{(puro || id === m.direto) && info.atalho && <kbd>{info.atalho}</kbd>}{marcado && <Icone n="check" className="ok" />}
          </button>
        );
      })}
    </ListaFaixa>
  );
  if (m.comp) return m.comp({ cx }); /* v0.6.168: um grupo desenhado pelo componente (as canetas da aba Desenhar) */ if (m.direto) {
    return (
      <span className={'rb-duplo' + (grande ? ' grande' : '') + (m.lado ? ' lado' : '')}>
        {grande ? <BotaoCmd id={m.direto} cx={cx} rotulo={m.nome} prim={prim} /> : <BotaoCmd id={m.direto} tipo={soIcone ? 'i' : 's'} cx={cx} rotulo={m.nome} />}
        <button ref={ref} type="button" className={'rbs rb-abre rb-so-seta' + (aberto ? ' aberto' : '')} data-menu-faixa={chave} data-fam={fam} data-dica={m.dica} aria-label={m.seta || 'Opções de ' + m.nome} aria-haspopup="menu" aria-expanded={aberto}
          disabled={todosBloq} onClick={() => setAberto(!aberto)}><Icone n="chevronBaixo" className="rb-seta" /></button>
        {lista}
      </span>
    );
  }
  if (grande) {
    return (
      <>
        <button ref={ref} type="button" className={'rbb rb-abre' + (aberto ? ' aberto' : '')} data-menu-faixa={chave} data-fam={fam} data-dica={m.dica} aria-haspopup="menu" aria-expanded={aberto}
          disabled={todosBloq} title={todosBloq ? cx.bloqueado(base(cmds[0])) : undefined} onClick={() => setAberto(!aberto)}>
          <span className="q"><Icone n={m.ic} /></span><span className="rot">{m.nome.includes(' ') ? m.nome.slice(0, m.nome.lastIndexOf(' ') + 1) : ''}<span className="rb-nw">{m.nome.slice(m.nome.lastIndexOf(' ') + 1)}<Icone n="chevronBaixo" className="rb-seta" /></span></span>
        </button>
        {lista}
      </>
    );
  }
  return (
    <>
      <button ref={ref} type="button" className={(soIcone ? 'rbi rb-abre' : 'rbs rb-abre') + (aberto ? ' aberto' : '') + (m.acende && cx.ligado && cx.ligado(m.acende) === true ? ' on' : '')} data-menu-faixa={chave} data-fam={fam} data-dica={m.dica} aria-haspopup="menu" aria-expanded={aberto}
        aria-label={m.nome} disabled={todosBloq} title={todosBloq ? cx.bloqueado(base(cmds[0])) : undefined} onClick={() => setAberto(!aberto)}>
        <Icone n={m.ic} />{!soIcone && <span className="rot">{m.curto || m.nome}</span>}{!soIcone && <Icone n="chevronBaixo" className="rb-seta" />}
      </button>
      {lista}
    </>
  );
}

/* Ícone que já leva o valor (os tipos de gráfico do grupo Gráficos): "comando|valor" */
function BotaoValor({ id, cx }) {
  const [cmd, v] = id.split('|');
  const g = GRAFICOS_NA_FAIXA[v];
  if (!g || !PorId[cmd]) return null;
  const bloq = cx.bloqueado(cmd);
  return (
    <button type="button" className="rbi" data-cmd={id} data-dica={g.dica} aria-label={'Gráfico de ' + g.nome.toLowerCase()} disabled={!!bloq} title={bloq || undefined} onClick={() => cx.executar(id)}>
      <Icone n={g.ic} />
    </button>
  );
}

/* Caixa com o valor da célula ativa; a lista troca o valor na hora */
function CaixaFaixa({ chave, cx }) {
  const c = CAIXAS_FAIXA[chave];
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);
  const bloq = cx.bloqueado(c.cmd);
  const v = cx.valorDe ? cx.valorDe(c.valor) : undefined;
  const texto = c.mostra(v);
  return (
    <>
      <button ref={ref} type="button" className={'rb-cx' + (aberto ? ' aberto' : '')} data-cx={chave} data-dica={c.dica} style={{ width: c.largura }}
        aria-haspopup="menu" aria-expanded={aberto} aria-label={c.nome + ': ' + texto} disabled={!!bloq} title={bloq || undefined} onClick={() => { if (!aberto && c.aoAbrir) c.aoAbrir(); setAberto(!aberto); }}>
        <span className="rb-cx-v" key={texto}>{texto}</span><Icone n="chevronBaixo" className="rb-seta" />
      </button>
      {aberto && (
        <ListaFaixa ancora={ref} fechar={() => setAberto(false)} rotulo={c.nome} estreita={c.estreita}>{c.digitar && <IrNaCaixa c={c} ir={(id) => { setAberto(false); cx.executar(id); }} />}
          {c.opcoes().map((o) => (
            <button key={o.id} type="button" role="menuitemradio" aria-checked={o.v === (v ?? '')} className={'rb-lista-it' + (o.v === (v ?? '') ? ' on' : '')} data-valor={o.id} style={o.estilo}
              onClick={() => { setAberto(false); cx.executar(o.id); }}>
              <span>{o.nome}</span>{o.v === (v ?? '') && <Icone n="check" className="ok" />}
            </button>
          ))}
          {c.fim && <span className="rb-lista-sep" />}
          {c.fim && <button type="button" role="menuitem" className="rb-lista-it fim" data-cmd={c.fim.id} onClick={() => { setAberto(false); cx.executar(c.fim.id); }}><span>{c.fim.nome}</span></button>}
        </ListaFaixa>
      )}
    </>
  );
}

/* Uma linha da pilha: ícones, separadores, caixas de valor e botões com nome */
function LinhaPilha({ itens, b }) {
  return (
    <div className="rb-fila">
      {itens.map((x, k) => x === '|'
        ? <span className="rb-div" key={k} aria-hidden="true" />
        : typeof x === 'string'
          ? <BotaoCmd key={x} id={x} tipo="i" {...b} />
          : x[0] === 'cx'
            ? <CaixaFaixa key={x[1]} chave={x[1]} cx={b.cx} />
            : x[0] === 'v'
              ? <BotaoValor key={x[1]} id={x[1]} cx={b.cx} />
              : x[0] === 'menu' || x[0] === 'menuT' /* v0.6.176: menuT = com o nome (Mesclar), como o botão que ele substitui */
                ? <BotaoMenuFaixa key={x[1]} chave={x[1]} cx={b.cx} soIcone={x[0] === 'menu'} />
                : x[0] === 'num' ? <CampoNumFaixa key={x[1]} chave={x[1]} cx={b.cx} /> : x[0] === 'tit' ? <span className="rb-pcab" key={k}>{x[1]}</span>
                : <BotaoCmd key={x[1]} id={x[1]} tipo="s" {...b} rotulo={ROTULO_CURTO[x[1]]} />)}
    </div>
  );
}

function GrupoFaixa({ g, cx, prim, soIcone, ultimo, curto }) {
  const b = { cx, prim: undefined, soIcone };
  return (
    <div className="rb-g" role="group" aria-label={g.nome} data-ultimo={ultimo ? '' : undefined} data-curto={curto ? '' : undefined}>
      <div className="rb-i">
        {g.itens.map(([tipo, x, colunas], j) => tipo === 'g'
          ? <BotaoCmd key={j} id={x} {...b} prim={x === prim} rotulo={colunas || ROTULO_CURTO[x]} /> : tipo === 'gal' ? <GaleriaFaixa key={j} chave={x} cx={cx} Lista={ListaFaixa} /> /* v0.6.202 (R52): galeria de Estilos */
          : tipo === 'gm'
            ? <BotaoMenuFaixa key={j} chave={x} cx={cx} grande prim={!!MENUS_FAIXA[x].principal && MENUS_FAIXA[x].direto === prim} />
          : tipo === 'pilha'
            ? <div className="rb-pilha" key={j}>{x.map((fila, k) => <LinhaPilha key={k} itens={fila} b={b} />)}</div>
            : tipo === 'col'
              ? <div className="rb-col" key={j}>{x.map((id) => (typeof id === 'string'
                ? <BotaoCmd key={id} id={id} tipo="s" {...b} rotulo={ROTULO_CURTO[id]} />
                : id[0] === 'r' || id[0] === 'ck'
                  ? <BotaoCmd key={id[1]} id={id[1]} tipo="s" {...b} rotulo={id[2]} marca={id[0] === 'ck'} />
                  : <BotaoMenuFaixa key={id[1]} chave={id[1]} cx={cx} />))}</div>
              : <div className="rb-lin" key={j} style={{ gridTemplateColumns: `repeat(${colunas || (x.length <= 4 ? x.length : Math.ceil(x.length / 2))}, 28px)` }}>
                {x.map((id) => <BotaoCmd key={id} id={id} tipo="i" {...b} />)}
              </div>)}
      </div>
      <div className="rb-n">{g.nome}</div>
      {g.janela && <LancadorGrupo id={g.janela} nome={g.nome + ': mais opções'} cx={cx} />}
    </div>
  );
}

/* A faixa nunca passa da tela: o que não cabe vai para "Mais" (as larguras dos grupos são medidas e guardadas) */
function Faixa({ aba, cx, flutua, cel, estilo }) {
  const abas = abasDoModulo(cx.mod, cx.contexto);
  const atual = abas.find((a) => a.id === aba) || abas[1] || abas[0]; /* v0.6.94: o Documento só tem Arquivo até a v0.7.0 */
  const prim = (PRINCIPAL[cx.mod] || {})[atual.id];
  const ref = useRef(null);
  const larguras = useRef({});
  const [larg, setLarg] = useState(0);
  const [est, setEst] = useState({ corte: null, medir: true, aperto: 0, curtos: 0 }); /* v0.6.21: aperto 1 = antes de mandar grupo para o "Mais", os botões de linha ficam só com o ícone (o Excel faz igual) */
  const [maisAberto, setMaisAberto] = useState(false);
  /* tela estreita (celular ou janela pequena): a faixa rola de lado; setas mostram que tem mais */
  const [lados, setLados] = useState({ esq: false, dir: false }), ladosR = useRef(lados); ladosR.current = lados;
  const medirLados = () => {
    const el = ref.current;
    const esq = !!el && cel && el.scrollLeft > 4, dir = !!el && cel && el.scrollLeft + el.clientWidth < el.scrollWidth - 4;
    if (ladosR.current.esq !== esq || ladosR.current.dir !== dir) setLados({ esq, dir }); /* v0.6.287 (L-201): só mexe quando muda; pedir de novo a cada letra deixava o React com trabalho atrasado */
  };
  useEffect(() => { medirLados(); }); // eslint-disable-line react-hooks/exhaustive-deps
  const rolar = (d) => { const el = ref.current; if (el) el.scrollBy({ left: d * Math.max(160, el.clientWidth * 0.6), behavior: 'smooth' }); };
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => { setLarg(el.clientWidth); medirLados(); });
    ro.observe(el);
    return () => ro.disconnect();
  }, [flutua]);
  useLayoutEffect(() => { setEst({ corte: null, medir: true, aperto: 0, curtos: 0 }); setMaisAberto(false); }, [atual.id, cx.mod, larg, cel, estilo]);
  useLayoutEffect(() => {
    if (!est.medir || !ref.current) return;
    if (cel) { setEst({ corte: null, medir: false, aperto: 0, curtos: 0 }); return; }
    const gs = [...ref.current.querySelectorAll(':scope > .rb-g')];
    const ch = atual.id + ':' + estilo + ':' + est.aperto + ':' + est.curtos + ':';
    gs.forEach((g, i) => { larguras.current[ch + i] = g.offsetWidth; });
    const w = gs.map((_, i) => larguras.current[ch + i] || 0);
    /* v0.6.21: o espaço entre os grupos também conta (antes ficava de fora e o último grupo podia passar da tela) */
    const vao = (parseFloat(getComputedStyle(ref.current).columnGap) || 0) * Math.max(0, gs.length - 1);
    const disp = ref.current.clientWidth - 16 - vao;
    let corte = null;
    /* parte 2: três degraus antes do "Mais": 1 = as filas ficam só com o ícone; 2 = a coluna do último grupo também; 3 = todas as colunas */
    if (w.reduce((a, b) => a + b, 0) > disp && est.aperto < 3 && ref.current.querySelector('.rb-pilha, .rb-col')) { setEst(est.aperto === 2 && cx.mod === 'docx' && est.curtos < gs.length - 1 ? { corte: null, medir: true, aperto: 2, curtos: est.curtos + 1 } /* v0.6.204 (R51/R52): no Documento, como no Word, os grupos ficam só com o ícone um por vez, da direita para a esquerda */ : { corte: null, medir: true, aperto: est.aperto + 1, curtos: est.curtos }); return; }
    if (w.reduce((a, b) => a + b, 0) > disp) {
      let acc = 0, n = 0;
      for (const x of w) { if (acc + x > disp - 100) break; /* v0.6.4 (R02): sobra lugar para o "Mais" e para o botão de recolher, também no estilo E */ acc += x; n++; }
      corte = Math.max(1, n);
    }
    setEst({ corte, medir: false, aperto: est.aperto, curtos: est.curtos });
  }, [est.medir, est.aperto, est.curtos]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!maisAberto) return undefined;
    const fora = (ev) => { if (!ev.target.closest('.rb-mais-area')) setMaisAberto(false); };
    addEventListener('mousedown', fora);
    return () => removeEventListener('mousedown', fora);
  }, [maisAberto]);
  usarEsc(() => setMaisAberto(false), maisAberto);
  const corte = est.medir ? null : est.corte;
  const naFaixa = corte == null ? atual.grupos : atual.grupos.slice(0, corte);
  const noMais = corte == null ? [] : atual.grupos.slice(corte);
  return (
    <div className={'ribbon' + (flutua ? ' flutua' : '') + (cel ? '' : ' ajustada')} data-estilo={estilo} data-aperto={est.aperto || undefined} data-mod={cx.mod} role="toolbar" aria-label={'Faixa ' + atual.nome} data-aba={atual.id} ref={ref} onScroll={cel ? medirLados : undefined}>
      {cel && lados.esq && <button type="button" className="rb-rolar esq" aria-label="Ver os botões anteriores" onClick={() => rolar(-1)}><Icone n="setaEsq" /></button>}
      {naFaixa.map((g, i) => <GrupoFaixa g={g} cx={cx} prim={prim} soIcone={estilo === 'E'} ultimo={i === atual.grupos.length - 1} curto={est.aperto === 2 && i >= atual.grupos.length - 1 - est.curtos} key={atual.id + i} />)}
      {cel && lados.dir && <button type="button" className="rb-rolar dir" aria-label="Tem mais botões: ver os próximos" data-dica="Tem mais|Arraste a faixa para o lado ou toque aqui para ver os outros botões." onClick={() => rolar(1)}><Icone n="setaDir" /></button>}
      {!cel && (
        <button type="button" className="rb-recolher" data-faixa-recolher={flutua ? 'fixar' : 'recolher'}
          aria-label={flutua ? 'Fixar a faixa (mostrar sempre)' : 'Recolher a faixa (só as abas)'} title={flutua ? 'Fixar a faixa' : 'Recolher a faixa'}
          onClick={() => cx.executar(flutua ? 'exibir.faixaTudo' : 'exibir.faixaAbas')}>
          <Icone n={flutua ? 'alfinete' : 'chevronCima'} />
        </button>
      )}
      {noMais.length > 0 && (
        <div className="rb-mais-area">
          <button type="button" className="rbb rb-mais" aria-expanded={maisAberto} aria-label="Mais comandos" data-dica="Mais comandos|Os grupos que não cabem na largura da tela ficam aqui." onClick={() => setMaisAberto(!maisAberto)}>
            <Icone n="mais" /><span>Mais</span>
          </button>
          {maisAberto && <div className="rb-mais-painel card" role="group" aria-label="Mais comandos">{noMais.map((g, i) => <GrupoFaixa g={g} cx={cx} prim={prim} soIcone={estilo === 'E'} key={'m' + i} />)}</div>}
        </div>
      )}
    </div>
  );
}

/* v0.4.9 (L07): no celular, uma barra só com o que mais se usa (como no Excel do Android); o botão "Abas" abre as abas e a faixa completa */
const BARRA_CEL = {
  planilha: ['formatar.negrito', 'formatar.italico', 'formatar.sublinhado', 'formatar.corFonte', 'formatar.preenchimento', '|', 'formatar.centro', 'formatar.moeda', 'formula.autosoma', '|', 'editar.desfazer', 'editar.refazer'],
  docx: ['formatar.negrito', 'formatar.italico', 'formatar.sublinhado', '|', 'formatar.lista', 'formatar.numerada', 'formatar.centro', '|', 'editar.desfazer', 'editar.refazer'], /* v0.6.105 */
  postits: ['inserir.postit', 'inserir.forma', 'inserir.seta', 'inserir.proximo', '|', 'formatar.preenchimento', 'editar.excluir', '|', 'editar.desfazer', 'editar.refazer'],
};
function BarraCurta({ cx, soIcones, cel, abasAbertas, aoAbas }) {
  const lista = cel ? (BARRA_CEL[cx.mod] || []) : (BARRA_CURTA[cx.mod] || []);
  /* v0.5.1: no celular, desfazer, refazer e Abas ficam fixos na ponta direita; só o resto rola */
  const fixos = cel ? lista.filter((id) => id === 'editar.desfazer' || id === 'editar.refazer') : [];
  const rola = cel ? lista.filter((id) => !fixos.includes(id)) : lista;
  while (cel && rola.length && rola[rola.length - 1] === '|') rola.pop();
  const itens = rola.map((id, i) => (id === '|' ? <span className="sep" key={i} /> : <BotaoCmd key={id} id={id} tipo="i" cx={cx} />));
  return (
    <div className={'tbar' + (soIcones ? ' so-icones' : '') + (cel ? ' cel-rapida' : '')} role="toolbar" aria-label="Barra de ferramentas">
      {cel ? <div className="tbar-rola">{itens}</div> : itens}
      {!cel && <span className="sp" />}
      {cel
        ? (
          <div className="tbar-fixo">
            {fixos.map((id) => <BotaoCmd key={id} id={id} tipo="i" cx={cx} />)}
            <button type="button" className={'tlab abas-cel' + (abasAbertas ? ' on' : '')} aria-expanded={abasAbertas} aria-label="Abas da faixa" onClick={aoAbas}><Icone n={abasAbertas ? 'chevronCima' : 'chevronBaixo'} /><span>Abas</span></button>
          </div>
        )
        : <BotaoCmd id="exibir.painel" tipo="t" cx={cx} rotulo="Painel" />}
    </div>
  );
}

/** v0.6.1: um botão só, como as "Opções de exibição da faixa" do Excel (o menu flutua por cima de tudo:
    antes ele ficava preso dentro da linha das abas e não aparecia, e a faixa não voltava). Ctrl+F1 também mostra/esconde. */
function OpcoesFaixa({ prefs, cx, cel, compacto }) {
  const [aberto, setAberto] = useState(null);
  const ref = useRef(null);
  const menu = useRef(null);
  usarEsc(() => setAberto(null), !!aberto, menu);
  useEffect(() => {
    if (!aberto) return undefined;
    const fora = (ev) => { if (ref.current && !ref.current.contains(ev.target) && menu.current && !menu.current.contains(ev.target)) setAberto(null); };
    const fechar = () => setAberto(null);
    addEventListener('mousedown', fora);
    addEventListener('resize', fechar);
    return () => { removeEventListener('mousedown', fora); removeEventListener('resize', fechar); };
  }, [aberto]);
  const nomes = prefs.layout === 'B' ? ROTULOS.faixaB : { tudo: 'Mostrar a faixa sempre', abas: 'Só as abas (a faixa aparece ao clicar numa aba)', oculta: 'Esconder a faixa e as abas' };
  const cmd = { tudo: 'exibir.faixaTudo', abas: 'exibir.faixaAbas', oculta: 'exibir.faixaOculta' };
  const ic = { tudo: 'faixaTudo', abas: 'faixaAbas', oculta: 'faixaOculta' };
  const abrir = () => {
    if (aberto) { setAberto(null); return; }
    const r = ref.current.getBoundingClientRect();
    setAberto({ top: Math.round(r.bottom + 6), right: Math.max(8, Math.round(innerWidth - r.right)) });
  };
  return (
    <>
      <button ref={ref} type="button" className="iconbtn modo" data-opcoes-faixa aria-label="Opções de exibição da faixa" aria-expanded={!!aberto} aria-haspopup="menu" title="Opções de exibição da faixa" onClick={abrir}>
        {/* v0.6.6 (Grok): não repete a setinha do "Recolher" da faixa: mostra o desenho do modo de agora */}
        <Icone n={ic[prefs.faixa] || 'faixaTudo'} />
      </button>
      {aberto && (
        <div ref={menu} className="faixa-menu" role="menu" aria-label="Opções de exibição da faixa" style={{ position: 'fixed', top: aberto.top, right: aberto.right, maxHeight: Math.max(160, innerHeight - aberto.top - 8), overflowY: 'auto' }} data-esc-local>
          <span className="faixa-menu-cab">Faixa de cima</span>
          {['tudo', 'abas', 'oculta'].map((m) => (
            <button key={m} type="button" role="menuitemradio" aria-checked={prefs.faixa === m} data-faixa-modo={m} className={'faixa-menu-it' + (prefs.faixa === m ? ' on' : '')}
              onClick={() => { cx.executar(cmd[m]); setAberto(null); }}>
              <Icone n={ic[m]} /><span>{nomes[m]}</span>{prefs.faixa === m && <Icone n="check" className="ok" />}
            </button>
          ))}
          {!cel && <>
            <span className="faixa-menu-sep" />
            <button type="button" role="menuitemcheckbox" aria-checked={!compacto} data-topo-alterna className="faixa-menu-it" onClick={() => { cx.executar(compacto ? 'exibir.topoCompleto' : 'exibir.topoCompacto'); setAberto(null); }}>
              <Icone n={compacto ? 'topoCompleto' : 'topoCompacto'} /><span>{compacto ? 'Mostrar a linha do título' : 'Juntar o título com as abas (mais espaço)'}</span>
            </button>
          </>}
          {prefs.faixa !== 'oculta' && prefs.layout === 'A' && cx.setPref && <>
            <span className="faixa-menu-sep" />
            <span className="faixa-menu-cab">Estilo da faixa</span>
            {['auto', 'B', 'C', 'D', 'E'].map((e) => (
              <button key={e} type="button" role="menuitemradio" aria-checked={(prefs.estilo || 'auto') === e} data-faixa-estilo={e} className={'faixa-menu-it' + ((prefs.estilo || 'auto') === e ? ' on' : '')} title={e === 'auto' ? 'B no computador, E no celular' : DICA_ESTILO[e]}
                onClick={() => { cx.setPref('estilo', e); setAberto(null); }}>
                <span className="faixa-menu-letra">{e === 'auto' ? 'Auto' : e}</span><span>{ROTULOS.estilo[e]}</span>{(prefs.estilo || 'auto') === e && <Icone n="check" className="ok" />}
              </button>
            ))}
          </>}
          {cx.setPref && (
            <>
              <span className="faixa-menu-sep" />
              <span className="faixa-menu-cab">Tema</span>
              <div className="faixa-temas" role="group" aria-label="Tema">
                {TEMAS.map(([id]) => {
                  const t = TEMAS.find(([x]) => x === id);
                  if (!t || !AMOSTRAS[id]) return null;
                  return (
                    <button key={id} type="button" className={'faixa-tema' + (prefs.tema === id ? ' on' : '')} data-faixa-tema={id} aria-pressed={prefs.tema === id} title={t[1]} aria-label={'Tema ' + t[1]}
                      onClick={() => { cx.setPref('tema', id); setAberto(null); }}><i style={{ '--tb': AMOSTRAS[id][0], '--ta': AMOSTRAS[id][1] }} /><span>{t[1]}</span></button>
                  );
                })}
                <button type="button" className="faixa-tema-mais" data-faixa-temas-mais onClick={() => { setAberto(null); cx.executar('app.opcoes'); }}>Mais opções de tela…</button>
              </div>
            </>
          )}
          <span className="faixa-menu-dica">Ctrl+F1 mostra ou esconde a faixa</span>
        </div>
      )}
    </>
  );
}

function NomeArquivo({ ficha, cx }) {
  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState(ficha.nome);
  const [erro, setErro] = useState('');
  useEffect(() => { setNome(ficha.nome); }, [ficha.nome]);
  const bloq = cx.bloqueado('arquivo.renomear');
  if (!editando) {
    return <button type="button" className="nome" title={bloq || 'Toque para renomear'} disabled={!!bloq} onClick={() => setEditando(true)}>{ficha.nome}</button>;
  }
  const terminar = (salvar) => {
    if (salvar) {
      const e = validarNome(nome);
      if (e) { setErro(e); return; }
      cx.renomear(nome.trim());
    }
    setEditando(false);
    setErro('');
    setNome(ficha.nome);
  };
  return (
    <span style={{ display: 'grid', flex: 1, minWidth: 0 }}>
      <input className="nome" aria-label="Nome do arquivo" autoFocus value={nome} maxLength={120}
        onChange={(ev) => { setNome(ev.target.value); setErro(''); }}
        onKeyDown={(ev) => { if (ev.key === 'Enter') terminar(true); if (ev.key === 'Escape') { ev.stopPropagation(); terminar(false); } }}
        onBlur={() => terminar(true)} />
      {erro && <span className="erro-t" role="alert">{erro}</span>}
    </span>
  );
}

/** v0.6.20 (fluidez, item j): botão de tema na barra de cima; o ícone novo entra no lugar do antigo. */
function BotaoTema({ prefs, cx }) {
  const doCwork = temaDoCwork(), escuro = (doCwork || prefs.tema) === 'dark'; /* v0.6.229: dentro do Cwork o tema é o dele */
  const [troca, setTroca] = useState(0);
  const rot = escuro ? 'Mudar para o tema Claro' : 'Mudar para o tema Escuro';
  return (
    <button type="button" className={'iconbtn' + (troca ? ' fz-tema' : '')} data-tema-botao={escuro ? 'dark' : 'papel'} aria-label={rot} title={rot}
      onClick={() => { if (doCwork) { if (!trocarTemaDoCwork(!escuro)) { cx.avisar('Aqui dentro o tema é o do Cwork: troque pelo botão de tema dele.', { ic: 'tema' }); return; } } else cx.setPref('tema', escuro ? 'papel' : 'dark'); setTroca((n) => n + 1); }}>
      <Icone key={troca} n={escuro ? 'sol' : 'lua'} />
    </button>
  );
}

export function Topo({ titulo, trilha, ficha, salvo, prefs, cx, cel, aba, setAba, faixaTemp, setFaixaTemp, abrirGaveta }) {
  const temArquivo = !!ficha;
  /* v0.6.3: a aba "Gráfico" abre sozinha quando um gráfico é selecionado e volta para a anterior quando deixa de ser */
  const temGrafico = !!(cx.contexto && cx.contexto.grafico);
  const temPainel = !!(cx.contexto && cx.contexto.painel); // v0.6.7
  const temTabela = !!(cx.contexto && cx.contexto.tabela); // v0.6.19
  const antesDoGrafico = useRef('inicio');
  const abaAtual = useRef(aba);
  abaAtual.current = aba;
  useEffect(() => {
    if (temGrafico) { if (abaAtual.current !== 'grafico') { antesDoGrafico.current = abaAtual.current; setAba('grafico'); } }
    else if (abaAtual.current === 'grafico') setAba(temPainel ? 'painel' : antesDoGrafico.current || 'inicio');
  }, [temGrafico]); // eslint-disable-line react-hooks/exhaustive-deps
  /* v0.6.19: a aba "Design da Tabela" não abre sozinha; ao sair da tabela com ela aberta, volta para a Página Inicial */
  useEffect(() => { if (!temTabela && abaAtual.current === 'tabela') setAba(temPainel ? 'painel' : 'inicio'); }, [temTabela]); const emEq = !!(cx.contexto && cx.contexto.equacaoDoc), antesDaEq = useRef('inicio'); useEffect(() => { if (emEq) { if (abaAtual.current !== 'equacao') { antesDaEq.current = abaAtual.current; setAba('equacao'); } } else if (abaAtual.current === 'equacao') setAba(antesDaEq.current || 'inicio'); }, [emEq]); /* v0.6.165: a aba Equação abre sozinha e volta para a anterior, como no Word */ const emTopicos = !!(cx.contexto && cx.contexto.topicosDoc); useEffect(() => { if (emTopicos) setAba('topicos'); else if (abaAtual.current === 'topicos') setAba('exibir'); }, [emTopicos]); /* v0.6.160: a aba Estrutura de Tópicos abre junto com o modo */ const emLeitura = !!(cx.contexto && cx.contexto.leituraDoc); useEffect(() => { if (emLeitura) setAba('leituraAvancada'); else if (abaAtual.current === 'leituraAvancada') setAba('exibir'); }, [emLeitura]); /* v0.6.170: a aba Leitura Avançada abre e fecha junto */ const editaCab = !!(cx.contexto && cx.contexto.cabecalhoDoc); useEffect(() => { if (editaCab) setAba('cabecalhoRodape'); else if (abaAtual.current === 'cabecalhoRodape') setAba('inicio'); }, [editaCab]); // eslint-disable-line react-hooks/exhaustive-deps
  /* v0.6.7: na aba Painel a faixa abre a aba "Painel"; ao sair dela volta para a anterior */
  const antesDoPainel = useRef('inicio');
  useEffect(() => {
    if (temPainel) { if (abaAtual.current !== 'painel' && abaAtual.current !== 'grafico') { antesDoPainel.current = abaAtual.current; setAba('painel'); } }
    else if (abaAtual.current === 'painel') setAba(antesDoPainel.current || 'inicio');
  }, [temPainel]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const ids = abasDoModulo(cx.mod, cx.contexto).map((a) => a.id); if (ids.length && !ids.includes(aba)) { setAba(aba === 'equacao' && ids.includes(antesDaEq.current) ? antesDaEq.current : aba === 'leituraAvancada' && ids.includes('exibir') ? 'exibir' : ids.includes('inicio') ? 'inicio' : ids[0]); return; } const n = document.querySelector('nav.tabs'), t = n && (n.querySelector('.tab.active') || n.querySelector('.tab')); if (t && (t.offsetLeft < n.scrollLeft || t.offsetLeft + t.offsetWidth > n.scrollLeft + n.clientWidth)) n.scrollLeft = Math.max(0, t.offsetLeft - 8); const c = n && [...n.querySelectorAll('.tab.ctx')].pop(); if (c && c.offsetLeft + c.offsetWidth > n.scrollLeft + n.clientWidth) n.scrollLeft = c.offsetLeft + c.offsetWidth - n.clientWidth + 8; }, [abasDoModulo(cx.mod, cx.contexto).length, aba]); /* v0.6.121 (S2): a aba ativa à vista quando as abas da tabela somem; v0.6.134 (crítico): e a aba de contexto que acabou de aparecer */
  const mostraMenu = cel || prefs.menu === 'oculto';
  const layoutA = prefs.layout === 'A';
  /* v0.4.9 (L07): no celular as abas ficam escondidas atrás do botão "Abas" da barra rápida */
  const [celAbas, setCelAbas] = useState(() => !!(typeof globalThis !== 'undefined' && globalThis.EFC_CEL_ABAS));
  const celRapida = cel && temArquivo && layoutA;
  const abasLiberadas = !celRapida || celAbas;
  const mostraAbas = temArquivo && layoutA && abasLiberadas && (prefs.faixa !== 'oculta' || faixaTemp);
  const mostraFaixa = temArquivo && layoutA && abasLiberadas && (prefs.faixa === 'tudo' || faixaTemp);
  /* v0.4.7: barra de cima compacta (como no Excel com a faixa recolhida): a linha do título some e o nome, o desfazer e a busca vão para a linha das abas */
  const compacto = mostraAbas && !cel && prefs.topo === 'compacto';
  const abasNav = mostraAbas && (
    <nav className={'tabs' + (compacto ? ' compacta' : '')} aria-label="Abas da faixa">
      {compacto && (
        <span className="tb-mini">
          {mostraMenu && <button type="button" className="iconbtn" aria-label="Abrir menu" onClick={abrirGaveta}><Icone n="menu" /></button>}
          <NomeArquivo ficha={ficha} cx={cx} />
          <span className={'salvo' + (salvo.sujo ? ' sujo' : '') + (salvo.falhou ? ' falhou' : '')} aria-live="polite" title={salvo.texto}><i /></span>
        </span>
      )}
      {abasDoModulo(cx.mod, cx.contexto).map((a) => (
        <button key={a.id} type="button" data-aba-ctx={a.contextual ? '' : undefined} className={'tab' + (a.contextual ? ' ctx' : '') + (aba === a.id && mostraFaixa ? ' active' : '')} aria-pressed={aba === a.id && mostraFaixa}
          onClick={() => {
            if (prefs.faixa !== 'tudo') setFaixaTemp(!(faixaTemp && aba === a.id));
            setAba(a.id);
          }}>
          {a.nome}
        </button>
      ))}
      <span className="sp" />
      {compacto && (
        <span className="tb-mini-dir">
          <BotaoCmd id="editar.desfazer" tipo="i" cx={cx} />
          <BotaoCmd id="editar.refazer" tipo="i" cx={cx} />
          <BotaoCmd id="editar.historico" tipo="i" cx={cx} />
          <button type="button" className="iconbtn" aria-label="O que você quer fazer? (Alt Q)" title="O que você quer fazer? (Alt Q)" onClick={() => cx.executar('app.buscar')}><Icone n="busca" /></button>
          <BotaoCmd id="exibir.painel" tipo="i" cx={cx} />
          <button type="button" className="iconbtn" aria-label="Opções" title="Opções" onClick={() => cx.executar('app.opcoes')}><Icone n="gear" /></button>
        </span>
      )}
      <OpcoesFaixa prefs={prefs} cx={cx} cel={cel} compacto={compacto} />
    </nav>
  );
  return (
    <header className={'topbar' + (compacto ? ' compacto' : '')}>
      {!compacto && (
      <div className="topbar-row">
        {mostraMenu && <button type="button" className="iconbtn" aria-label="Abrir menu" onClick={abrirGaveta}><Icone n="menu" /></button>}
        <div className="tb-tit">
          {temArquivo ? <NomeArquivo ficha={ficha} cx={cx} /> : trilha !== undefined && !cel ? <p className="tb-trilha" data-trilha>{trilha ? <span>{trilha} / </span> : null}<b><Letras texto={titulo} canal="topo" /></b></p> : <h1><Letras texto={titulo} canal="topo" /></h1>}
          {temArquivo && <span className={'salvo' + (salvo.sujo ? ' sujo' : '') + (salvo.falhou ? ' falhou' : '')} aria-live="polite"><i />{salvo.texto}</span>}
        </div>
        {temArquivo && <BotaoCmd id="editar.desfazer" tipo="i" cx={cx} />}
        {temArquivo && !cel && <BotaoCmd id="editar.refazer" tipo="i" cx={cx} />}
        {temArquivo && !cel && <BotaoCmd id="editar.historico" tipo="i" cx={cx} />}
        <button type="button" className="busca" onClick={() => cx.executar('app.buscar')}>
          <Icone n="busca" />O que você quer fazer?<kbd>Alt Q</kbd>{/* v0.6.63: o mesmo atalho em todas as telas, como no Excel (Ctrl K continua abrindo fora da Planilha) */}
        </button>
        {cel && <button type="button" className="iconbtn" aria-label="O que você quer fazer?" onClick={() => cx.executar('app.buscar')}><Icone n="busca" /></button>}
        {temArquivo && layoutA && prefs.faixa === 'oculta' && !faixaTemp && (
          <button type="button" className="iconbtn" aria-label="Mostrar a faixa por um momento" title="Mostrar a faixa" onClick={() => setFaixaTemp(true)}><Icone n="faixaTudo" /></button>
        )}
        {temArquivo && (layoutA || prefs.faixa === 'oculta') && <BotaoCmd id="exibir.painel" tipo="i" cx={cx} />}
        <BotaoTema prefs={prefs} cx={cx} />
        <button type="button" className="iconbtn" aria-label="Opções" title="Opções" onClick={() => cx.executar('app.opcoes')}><Icone n="gear" /></button>
      </div>
      )}
      {celRapida && <BarraCurta cx={cx} cel abasAbertas={celAbas} aoAbas={() => setCelAbas(!celAbas)} />}
      {abasNav}
      {mostraFaixa && <Faixa aba={aba} cx={cx} flutua={prefs.faixa !== 'tudo'} cel={cel} estilo={estiloDaFaixa(prefs, cel)} />}
      {temArquivo && !layoutA && prefs.faixa !== 'oculta' && <BarraCurta cx={cx} soIcones={prefs.faixa === 'abas'} />}
    </header>
  );
}
