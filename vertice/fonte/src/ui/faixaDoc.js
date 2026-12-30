/* Vértice Docs · faixa do Documento (separada do faixa.jsx, que chegou ao limite de 800 linhas). */
/* v0.6.110 (0.7.0f): o Arquivo do Documento na ordem do Word (Novo, Abrir, Informações, Salvar como, Imprimir, Fechar);
   Abrir é o do Word (o do Excel continua na busca e nas outras telas) */
export const ABA_ARQUIVO_DOC = {
  id: 'arquivo', nome: 'Arquivo', grupos: [
    { nome: 'Arquivo', itens: [['g', 'arquivo.novo'], ['col', ['arquivo.novoModelo', 'arquivo.salvarModelo', 'arquivo.modelosPessoais']], ['g', 'arquivo.abrirWord'], ['g', 'arquivo.renomear'], ['g', 'arquivo.exportarWord'], ['g', 'arquivo.exportarPDF'], ['gm', 'exportarImagemDoc'] /* v0.6.209 */, ['g', 'arquivo.imprimir'], ['col', ['arquivo.imprimirMarcacoes', ['menu', 'problemasDoc']]], ['g', 'arquivo.fechar']] }, /* v0.6.161: Verificar se Há Problemas pequeno, junto do Imprimir Marcações (a aba cabe em 1366 px com o grupo Cwork) */ /* v0.6.147: Imprimir Marcações, como no Imprimir do Word */
    { nome: 'Informações', itens: [['g', 'arquivo.informacoes', 'Informações'], ['g', 'arquivo.proteger'], ['col', ['arquivo.salvarSenha', 'arquivo.historicoVersoes', ['menu', 'gerenciarDoc']]] /* v0.6.248: Salvar com Senha */] }, /* v0.6.170: Gerenciar Documento › Recuperar Documentos Não Salvos (pequeno em coluna com o Histórico de Versões, para o Cwork continuar na aba em 1366 px); v0.6.141: Proteger Documento; v0.6.147: Histórico de Versões (no lugar da linha do tempo) */
    { nome: 'Registro', itens: [['g', 'arquivo.lancar'], ['col', ['arquivo.novaRevisao', 'arquivo.cancelar']], ['g', 'arquivo.lixeira']] }, /* v0.6.184: como na Planilha e no Quadro */
    { nome: 'Cwork', itens: [['g', 'arquivo.interno'], ['g', 'arquivo.camposCwork'], ['g', 'arquivo.compartilharCwork']] },
    { nome: 'Opções', itens: [['col', ['ferramentas.opcoesDoc', 'ferramentas.personalizarFaixa', 'ferramentas.personalizarTeclado']]] }, /* v0.6.214: Opções (a janela do Word) */ /* v0.6.208: como Arquivo › Opções do Word; v0.6.209: Personalizar a Faixa */ /* v0.6.149: Campos do Cwork também no Word */
  ],
};

/* v0.6.115 (0.7.1b): aba que aparece com o cursor numa tabela do Documento, como o "Layout da Tabela" do Word */
export const ABA_LAYOUT_TABELA_DOC = {
  id: 'layoutTabela', nome: 'Layout da Tabela', contextual: true, grupos: [
    { nome: 'Tabela', itens: [['col', [['menu', 'selecionarTabDoc'], 'tabelaDoc.linhasGrade']], ['g', 'tabelaDoc.propriedades']] },
    { nome: 'Desenhar', itens: [['col', ['tabelaDoc.desenhar', 'tabelaDoc.borracha']]] }, /* v0.6.125: Desenhar Tabela e Borracha, pequenos em coluna para a aba caber em 1366 px */ /* v0.6.122: Propriedades; v0.6.123: Selecionar e Exibir Linhas de Grade pequenos, como no Word */
    /* v0.6.122: como no Word, Inserir Acima grande e Abaixo, à Esquerda e à Direita pequenos em coluna (abre lugar para Propriedades em 1366 px) */
    { nome: 'Linhas e Colunas', itens: [['gm', 'excluirTabDoc'], ['g', 'tabelaDoc.inserirAcima'], ['col', ['tabelaDoc.inserirAbaixo', 'tabelaDoc.inserirEsquerda', 'tabelaDoc.inserirDireita']]] },
    { nome: 'Mesclar', itens: [['g', 'tabelaDoc.mesclar'], ['g', 'tabelaDoc.dividir'], ['g', 'tabelaDoc.dividirTabela']] },
    /* v0.6.118: Tamanho da Célula e Dados */
    /* v0.6.119: AutoAjuste e o grupo Alinhamento em colunas de botões pequenos, para a aba caber em 1366 px sem mandar Dados para o "Mais" */
    { nome: 'Tamanho da Célula', itens: [['pilha', [[['num', 'alturaLinhaDoc']], [['num', 'larguraColDoc']]]], ['col', ['tabelaDoc.distribuirLinhas', 'tabelaDoc.distribuirColunas', ['menu', 'autoAjusteDoc']]]] },
    { nome: 'Alinhamento', itens: [['col', [['menu', 'alinharCelDoc'], 'tabelaDoc.direcao', 'tabelaDoc.margens']]] },
    { nome: 'Dados', itens: [['g', 'tabelaDoc.repetirCabecalho'], ['col', ['tabelaDoc.classificar', 'tabelaDoc.converterTexto', 'tabelaDoc.formula']]] }, /* v0.6.152: Fórmula */ /* v0.6.120: Classificar e Converter em Texto; Repetir continua grande (com nome em 1366 px) */
  ],
};

/* v0.6.117 (0.7.1c): aba que aparece com o cursor numa tabela do Documento, como o "Design da Tabela" do Word */
export const ABA_DESIGN_TABELA_DOC = {
  id: 'designTabela', nome: 'Design da Tabela', contextual: true, grupos: [
    { nome: 'Opções de Estilo de Tabela', itens: [['col', ['tabelaDoc.cabecalho', 'tabelaDoc.total', 'tabelaDoc.tirasLinhas']], ['col', ['tabelaDoc.primeiraCol', 'tabelaDoc.ultimaCol', 'tabelaDoc.tirasColunas']]] },
    { nome: 'Estilos de Tabela', itens: [['gm', 'estilosTabDoc'], ['gm', 'sombreamentoDoc']] },
    { nome: 'Bordas', itens: [['col', [['menu', 'estiloCanetaDoc'], ['menu', 'espessuraDoc'], ['menu', 'corCanetaDoc']]], ['gm', 'bordasTabDoc'], ['g', 'tabelaDoc.pincel']] }, /* v0.6.123: a caneta e o Pincel de Bordas, como no Word */
  ],
};

/* v0.6.126 (0.7.2a): aba que aparece enquanto o cabeçalho ou o rodapé está aberto, como a "Cabeçalho e Rodapé" do Word */
/* v0.6.160 (0.7.8b): aba Estrutura de Tópicos (aparece no modo de Estrutura de Tópicos, antes da Página Inicial, como no Word) */
/* v0.6.170 (0.8.1b): aba Leitura Avançada (aparece com a Leitura Avançada aberta, antes da Página Inicial, como no Word) */
export const ABA_LEITURA_DOC = {
  id: 'leituraAvancada', nome: 'Leitura Avançada', contextual: true, grupos: [
    { nome: 'Leitura Avançada', itens: [['gm', 'larguraColunaIA'], ['gm', 'corPaginaIA'], ['gm', 'focoLinhaIA'], ['g', 'leitura.espaco'], ['g', 'leitura.silabas']] },
    { nome: 'Ler em Voz Alta', itens: [['g', 'revisao.lerVoz']] },
    { nome: 'Fechar', itens: [['g', 'leitura.fechar']] },
  ],
};
export const ABA_TOPICOS_DOC = {
  id: 'topicos', nome: 'Estrutura de Tópicos', contextual: true, grupos: [
    { nome: 'Ferramentas de Estrutura de Tópicos', itens: [['col', ['topicos.titulo1', 'topicos.promover', 'topicos.rebaixar']], ['col', ['topicos.corpo', ['menu', 'nivelTopicosDoc'], 'topicos.subir']], ['col', ['topicos.descer', 'topicos.expandir', 'topicos.recolher']],
      ['col', [['menu', 'mostrarNivelDoc'], ['r', 'topicos.formatacao', 'Mostrar Formatação do Texto'], ['r', 'topicos.primeiraLinha', 'Mostrar Somente a Primeira Linha']]]] },
    { nome: 'Fechar', itens: [['g', 'topicos.fechar']] },
  ],
};
export const ABA_CABECALHO_DOC = {
  id: 'cabecalhoRodape', nome: 'Cabeçalho e Rodapé', contextual: true, grupos: [
    { nome: 'Cabeçalho e Rodapé', itens: [['gm', 'cabecalhoDoc'], ['gm', 'rodapeDoc'], ['gm', 'numeroPaginaDoc']] },
    { nome: 'Inserir', itens: [['g', 'inserir.imagem', 'Imagens']] }, /* v0.6.293: o logotipo no cabeçalho, como no Word */
    { nome: 'Navegação', itens: [['col', ['cabecalho.irCabecalho', 'cabecalho.irRodape']], ['col', ['cabecalho.secaoAnterior', 'cabecalho.secaoProxima', 'cabecalho.vincular']]] }, /* v0.6.139: Anterior, Próxima e Vincular ao Anterior, como no Word */
    { nome: 'Opções', itens: [['col', ['cabecalho.primeira', 'cabecalho.paresImpares']]] }, /* v0.6.129: as duas opções em coluna, como no Word */ /* v0.6.128: botão grande que fica pressionado (o crítico: o pequeno sozinho deixava um vão) */
    { nome: 'Posição', itens: [['pilha', [[['num', 'distCabDoc']], [['num', 'distRodDoc']]]]] },
    { nome: 'Fechar', itens: [['g', 'cabecalho.fechar']] },
  ],
};

/* v0.6.148 (0.7.6a): a aba Referências, como a do Word 365 (os grupos chegam por partes: Sumário e Notas de Rodapé na 0.7.6a) */
export const ABA_REFERENCIAS_DOC = {
  id: 'referencias', nome: 'Referências', grupos: [
    { nome: 'Sumário', itens: [['gm', 'sumarioDoc'], ['col', [['menu', 'addTextoDoc'], ['r', 'referencias.atualizarSumario', 'Atualizar Sumário']]] /* v0.6.204: a ordem e o nome do Word */] },
    { nome: 'Notas de Rodapé', itens: [['g', 'referencias.nota', 'Inserir Nota de Rodapé'], ['col', [['r', 'referencias.notaFim', 'Inserir Nota de Fim'], ['menu', 'proximaNotaDoc'], ['r', 'referencias.mostrarNotas', 'Mostrar Notas']]]], janela: 'referencias.opcoesNotas' },
    { nome: 'Citações e Bibliografia', itens: [['g', 'referencias.inserirCitacao', 'Inserir Citação'], ['col', [['r', 'referencias.gerenciarFontes', 'Gerenciar Fontes'], ['menu', 'estiloBibDoc'], ['menu', 'bibliografiaDoc']]]] }, /* v0.6.151 (0.7.6c) */
    { nome: 'Legendas', itens: [['g', 'referencias.legenda', 'Inserir Legenda'], ['col', [['r', 'referencias.indiceIlustracoes', 'Inserir Índice de Ilustrações'], ['r', 'referencias.atualizarIndice', 'Atualizar Tabela'], ['r', 'referencias.referenciaCruzada', 'Referência Cruzada']]]] }, /* v0.6.150 (0.7.6b) */
    { nome: 'Índice de Autoridades', itens: [['g', 'referencias.marcarCitacao', 'Marcar Citação'], ['col', [['r', 'referencias.indiceAutoridades', 'Inserir Índice de Autoridades'], ['r', 'referencias.atualizarAutoridades', 'Atualizar Tabela']]]] }, /* v0.6.153 (0.7.6e) */
    { nome: 'Índice', itens: [['g', 'referencias.marcarEntrada', 'Marcar Entrada'], ['col', [['r', 'referencias.inserirIndice', 'Inserir Índice'], ['r', 'referencias.atualizarIndiceRem', 'Atualizar Índice']]]] }, /* v0.6.152 (0.7.6d) */
  ],
};

/* v0.6.144 (0.7.5a): a aba Revisão, como a do Word 365 (os grupos chegam por partes: Comentários na 0.7.5a) */
/* v0.6.162 a v0.6.164 (0.7.9): Correspondências (Mala Direta), como no Word */
/* v0.6.165 (0.8.0a): aba que aparece com uma equação escolhida, como a "Equação" do Word (v0.6.166: Conversões e Número da Equação) */
export const ABA_EQUACAO_DOC = {
  id: 'equacao', nome: 'Equação', contextual: true, grupos: [
    { nome: 'Ferramentas', itens: [['gm', 'equacaoDoc']] },
    { nome: 'Conversões', itens: [['col', ['equacao.unicode', 'equacao.latex']], ['col', [['menu', 'converterEq'], 'equacao.textoNormal']]] }, /* v0.6.166 */
    { nome: 'Símbolos', itens: [['gm', 'simbolosEq']] },
    { nome: 'Estruturas', itens: [['gm', 'fracaoEq'], ['gm', 'indiceEq'], ['gm', 'radicalEq'], ['gm', 'integralEq'], ['gm', 'operadorGrandeEq'], ['gm', 'colcheteEq'], ['gm', 'funcaoEq'], ['gm', 'acentoEq'], ['gm', 'limiteEq'], ['gm', 'operadorEq'], ['gm', 'matrizEq']] },
    { nome: 'Opções', itens: [['col', ['equacao.exibicao', ['menu', 'justificarEq'], ['r', 'equacao.numero', 'Número']]]] }, /* Comandos de Estrutura: botão direito e o botão da caixa, como no Word */
  ],
};
/* v0.6.167 (0.8.0c): aba que aparece com um SmartArt escolhido, como o "Design do SmartArt" do Word */
export const ABA_DESIGN_SMARTART_DOC = {
  id: 'designSmartArt', nome: 'Design do SmartArt', contextual: true, grupos: [
    { nome: 'Criar Elemento Gráfico', itens: [['gm', 'adicionarFormaSa'], ['col', ['smartArt.promover', 'smartArt.rebaixar']], ['g', 'smartArt.painelTexto']] },
    { nome: 'Layouts', itens: [['gm', 'layoutsSa']] },
    { nome: 'Estilos de SmartArt', itens: [['gm', 'coresSa']] },
    { nome: 'Redefinir', itens: [['g', 'smartArt.redefinir']] },
    { nome: 'Organizar', itens: [['gm', 'posicaoImgDoc'], ['gm', 'quebraImgDoc']] },
    { nome: 'Tamanho', itens: [['pilha', [[['num', 'alturaImgDoc']], [['num', 'larguraImgDoc']]]]] },
  ],
};
export const ABA_CORRESPONDENCIAS_DOC = {
  id: 'correspondencias', nome: 'Correspondências', grupos: [
    { nome: 'Criar', itens: [['g', 'mala.envelopes'], ['g', 'mala.etiquetas']] }, /* v0.6.164 */
    { nome: 'Iniciar Mala Direta', itens: [['gm', 'iniciarMalaDoc'], ['gm', 'destinatariosMalaDoc'], ['g', 'mala.editarLista']] },
    { nome: 'Gravar e Inserir Campos', itens: [['g', 'mala.realcar'], ['g', 'mala.blocoEndereco'], ['g', 'mala.saudacao'], ['gm', 'campoMalaDoc'], ['col', [['menu', 'regrasMalaDoc'], 'mala.coincidir', 'mala.atualizarEtiquetas']]] },
    { nome: 'Visualizar Resultados', itens: [['g', 'mala.visualizar'], ['pilha', [['mala.primeiro', 'mala.anterior', ['cx', 'registroMalaDoc'], 'mala.proximo', 'mala.ultimo'], [['s', 'mala.localizar']], [['s', 'mala.verificar']]]]] }, /* v0.6.206: o número do registro entre as setas e, embaixo, Localizar Destinatário e Verificar Erros, como no Word */
    { nome: 'Concluir', itens: [['gm', 'concluirMalaDoc']] },
  ],
};
/* v0.6.168 (0.8.0d): a aba Desenhar, como a do Word (entre Inserir e Design) */
export const ABA_DESENHAR_DOC = {
  id: 'desenhar', nome: 'Desenhar', grupos: [
    { nome: 'Ferramentas de Desenho', itens: [['g', 'desenhar.selecionar'], ['col', ['desenhar.laco']], ['gm', 'borrachaDoc'], ['gm', 'canetasDoc'], ['gm', 'adicionarCanetaDoc']] },
    { nome: 'Converter', itens: [['g', 'desenhar.tintaParaForma']] },
    { nome: 'Inserir', itens: [['g', 'desenhar.tela']] },
    { nome: 'Repetição', itens: [['g', 'desenhar.repeticao']] },
  ],
};
export const ABA_REVISAO_DOC = {
  id: 'revisao', nome: 'Revisão', grupos: [
    { nome: 'Revisão de Texto', itens: [['g', 'revisao.ortografia', 'Ortografia e Gramática'], ['col', ['revisao.sinonimos', 'revisao.contarPalavras']]] }, /* v0.6.146 (0.7.5c) */
    { nome: 'Fala', itens: [['col', ['revisao.lerVoz']]] }, { nome: 'Acessibilidade', itens: [['col', [['menu', 'acessibilidadeDoc']]]] }, /* pequenos: a aba cabe em 1366 px com o Comparar e o Proteger */ /* v0.6.161 (0.7.8c) */
    { nome: 'Idioma', itens: [['gm', 'idiomaDoc']] },
    { nome: 'Comentários', itens: [['g', 'editar.comentar', 'Novo Comentário'], ['gm', 'excluirComDoc'], ['col', [['r', 'revisao.comentarioAnterior', 'Anterior'], ['r', 'revisao.comentarioProximo', 'Próximo']]], ['gm', 'mostrarComDoc']] }, /* v0.6.213: Contextual ou Lista */
    { nome: 'Controle', itens: [['g', 'revisao.controlar'], ['pilha', [[['cx', 'exibirRevDoc']]]], ['col', [['menu', 'mostrarMarcacaoDoc'], ['r', 'revisao.painel', 'Painel de Revisão']]]], janela: 'revisao.opcoes' }, /* v0.6.145 (0.7.5b) */
    { nome: 'Alterações', itens: [['gm', 'aceitarDoc'], ['gm', 'rejeitarDoc'], ['col', [['r', 'revisao.alteracaoAnterior', 'Anterior'], ['r', 'revisao.alteracaoProxima', 'Próxima']]]] },
    { nome: 'Comparar', itens: [['gm', 'compararDoc']] }, /* v0.6.147 (0.7.5d) */
    { nome: 'Tinta', itens: [['col', ['revisao.ocultarTinta']]] }, /* v0.6.168 (0.8.0d): pequeno, como a Fala, para a aba caber em 1366 px */
    { nome: 'Proteger', itens: [['g', 'dev.restringir']] },
  ],
};

/* v0.6.140 (0.7.4a): a aba Desenvolvedor, como a do Word (ligada uma vez em Exibir, escondida para quem só escreve) */
export const ABA_DESENVOLVEDOR_DOC = {
  id: 'desenvolvedor', nome: 'Desenvolvedor', grupos: [
    { nome: 'Controles', itens: [['col', ['dev.formatado', 'dev.texto', 'dev.imagem']], ['col', ['dev.galeria', 'dev.caixa', 'dev.combinacao']], ['col', ['dev.lista', 'dev.data', 'dev.repetida']], ['col', ['dev.design', 'dev.propriedades']]] },
    { nome: 'Proteger', itens: [['g', 'dev.restringir']] }, /* v0.6.141 (0.7.4b) */
  ],
};

/* v0.6.131 (0.7.3a): aba que aparece com uma imagem selecionada no Documento, como o "Formato da Imagem" do Word */
export const ABA_FORMATO_IMAGEM_DOC = {
  id: 'formatoImagem', nome: 'Formato da Imagem', contextual: true, grupos: [
    /* v0.6.133 (0.7.3c): Correções, Cor e Transparência; Estilos e Borda; Organizar; Cortar */
    { nome: 'Ajustar', itens: [['g', 'imagemDoc.removerFundo'], ['gm', 'correcoesImgDoc'], ['gm', 'corImgDoc'], ['gm', 'artisticosImgDoc'], ['gm', 'transparenciaImgDoc'], ['col', ['imagemDoc.compactar', 'imagemDoc.alterar', 'imagemDoc.redefinir']]] }, /* v0.6.158: Efeitos Artísticos */
    { nome: 'Estilos de Imagem', itens: [['gm', 'estilosImgDoc'], ['col', [['menu', 'bordaImgDoc'], ['menu', 'espessuraImgDoc'], ['menu', 'tracoImgDoc']]]] },
    { nome: 'Acessibilidade', itens: [['g', 'imagemDoc.textoAlt']] },
    { nome: 'Organizar', itens: [['gm', 'posicaoImgDoc'], ['gm', 'quebraImgDoc'], ['col', [['menu', 'avancarImgDoc'], ['menu', 'recuarImgDoc'], 'objetos.painel']], ['col', [['menu', 'alinharObjDoc'], ['menu', 'agruparObjDoc'], ['menu', 'girarImgDoc']]]] }, /* v0.6.135: Painel de Seleção, Alinhar e Agrupar, como no Word */
    { nome: 'Tamanho', itens: [['g', 'imagemDoc.cortar'], ['pilha', [[['num', 'alturaImgDoc']], [['num', 'larguraImgDoc']]]]] },
  ],
};

/* v0.6.134 (0.7.3d): aba que aparece com uma forma ou caixa de texto escolhida, como o "Formato da Forma" do Word */
export const ABA_FORMATO_FORMA_DOC = {
  id: 'formatoForma', nome: 'Formato da Forma', contextual: true, grupos: [
    { nome: 'Inserir Formas', itens: [['gm', 'formasDoc'], ['col', [['menu', 'alterarFormaDoc'], ['menu', 'caixaTextoDoc'], 'formaDoc.editarTexto']]] },
    { nome: 'Estilos de Forma', itens: [['gm', 'estilosFormaDoc'], ['col', [['menu', 'preenchimentoFormaDoc'], ['menu', 'contornoFormaDoc'], ['menu', 'efeitosFormaDoc']]], ['col', [['menu', 'espessuraFormaDoc'], ['menu', 'tracoFormaDoc'], ['menu', 'setasFormaDoc']]]], janela: 'formaDoc.painel' }, /* v0.6.161 (V158-05): Efeitos de Forma embaixo de Contorno, como no Word; Formatar Forma na setinha do grupo e no fim do Preenchimento */
    { nome: 'Estilos de WordArt', itens: [['gm', 'estilosWordArtDoc'], ['col', [['menu', 'preenchimentoTextoDoc'], ['menu', 'contornoTextoDoc'], ['menu', 'efeitosTextoWaDoc']]]] }, /* v0.6.167 (0.8.0c) */
    { nome: 'Texto', itens: [['col', [['menu', 'direcaoFormaDoc'], ['menu', 'alinharFormaDoc']]], ['col', ['formaDoc.criarVinculo', 'formaDoc.quebrarVinculo']]] }, /* v0.6.157: Criar Vínculo, como no Word */
    { nome: 'Acessibilidade', itens: [['g', 'imagemDoc.textoAlt']] },
    { nome: 'Organizar', itens: [['gm', 'posicaoImgDoc'], ['gm', 'quebraImgDoc'], ['col', [['menu', 'avancarImgDoc'], ['menu', 'recuarImgDoc'], 'objetos.painel']], ['col', [['menu', 'alinharObjDoc'], ['menu', 'agruparObjDoc'], ['menu', 'girarImgDoc']]]] }, /* v0.6.135: Painel de Seleção, Alinhar e Agrupar, como no Word */
    { nome: 'Tamanho', itens: [['pilha', [[['num', 'alturaImgDoc']], [['num', 'larguraImgDoc']]]]] },
  ],
};

/* v0.6.136 (0.7.3f): aba que aparece com um gráfico escolhido, como o "Design do Gráfico" do Word */
export const ABA_DESIGN_GRAFICO_DOC = {
  id: 'designGrafico', nome: 'Design do Gráfico', contextual: true, grupos: [
    { nome: 'Dados', itens: [['g', 'graficoDoc.editarDados']] },
    { nome: 'Tipo', itens: [['gm', 'tipoGrafDoc']] },
    { nome: 'Layouts de Gráfico', itens: [['col', [['menu', 'tituloGrafDoc'], ['menu', 'legendaGrafDoc'], ['menu', 'rotulosGrafDoc']]]] },
    { nome: 'Acessibilidade', itens: [['g', 'imagemDoc.textoAlt']] },
    { nome: 'Organizar', itens: [['gm', 'posicaoImgDoc'], ['gm', 'quebraImgDoc'], ['col', [['menu', 'avancarImgDoc'], ['menu', 'recuarImgDoc'], 'objetos.painel']], ['col', [['menu', 'alinharObjDoc'], ['menu', 'girarImgDoc']]]] },
    { nome: 'Tamanho', itens: [['pilha', [[['num', 'alturaImgDoc']], [['num', 'larguraImgDoc']]]]] },
  ],
};

/** v0.6.188 (0.8.6c): aba Design do Gráfico no Quadro (só com um gráfico escolhido), como a do Documento */
export const ABA_DESIGN_GRAFICO_Q = {
  id: 'designGraficoQ', nome: 'Design do Gráfico', contextual: true, grupos: [
    { nome: 'Dados', itens: [['g', 'grafQ.dados'], ['col', ['grafQ.atualizar', 'grafQ.desligar']]] },
    { nome: 'Tipo', itens: [['gm', 'tipoGrafQ']] },
    { nome: 'Layouts de Gráfico', itens: [['col', [['menu', 'tituloGrafQ'], ['menu', 'legendaGrafQ'], ['menu', 'rotulosGrafQ']]]] },
    { nome: 'Estilos', itens: [['gm', 'estiloGrafQ'], ['gm', 'coresGrafQ']] },
    { nome: 'Formatar', itens: [['g', 'grafQ.formatar'], ['col', [['menu', 'layoutGrafQ'], 'grafQ.limpar']]] }], /* v0.6.264 */
};
