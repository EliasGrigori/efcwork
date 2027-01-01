/* Vértice Docs · catálogo (v0.6.180 e v0.6.181, 0.8.4 "Revisão do Quadro"), à parte para o comandos.js não passar de 800 linhas. */
const V6180 = 'v0.6.180', V6181 = 'v0.6.181';
const C = (id, nome, ic, extra = {}) => ({ id, nome, ic, sin: [], mods: ['postits'], ...extra });
export const COMANDOS_084 = [
  /* v0.6.180 (0.8.4b): o quadro editável num arquivo próprio do Vértice (.vquadro), com as imagens dentro */
  C('arquivo.exportarQuadro', 'Exportar quadro editável (.vquadro)', 'baixar', { chega: V6180, acao: 'exportar', sin: ['salvar quadro', 'baixar quadro', 'backup do quadro', 'cópia do quadro', 'vquadro', 'mandar o quadro para outra pessoa'] }),
  C('arquivo.importarQuadro', 'Importar quadro (.vquadro)', 'abrir', { chega: V6180, acao: 'arquivo.criar', sin: ['abrir quadro', 'carregar quadro', 'vquadro', 'abrir backup do quadro'] }),
  /* v0.6.181 (0.8.4c): Agrupar, Organizar e Recolher ramos */
  C('organizar.agrupar', 'Agrupar', 'n:agruparQ', { chega: V6181, atalho: 'Ctrl+G', sin: ['juntar itens', 'grupo', 'mover junto', 'agrupar post-its'] }),
  C('organizar.desagrupar', 'Desagrupar', 'n:desagruparQ', { chega: V6181, atalho: 'Ctrl+Shift+G', sin: ['separar grupo', 'desfazer grupo'] }),
  C('organizar.arvore', 'Organizar em árvore', 'n:organizarArvore', { chega: V6181, sin: ['arrumar mapa mental', 'organizar mapa', 'árvore', 'hierarquia'] }),
  C('organizar.grade', 'Organizar em grade', 'n:organizarGrade', { chega: V6181, sin: ['arrumar em grade', 'alinhar em grade', 'organizar post-its', 'linhas e colunas'] }),
  C('organizar.recolher', 'Recolher ramo', 'n:recolherRamo', { chega: V6181, sin: ['esconder ramo', 'fechar ramo', 'recolher mapa'] }),
  C('organizar.expandir', 'Abrir ramo', 'n:expandirRamo', { chega: V6181, sin: ['mostrar ramo', 'abrir ramo', 'expandir mapa'] }),
  /* v0.6.183 (0.8.5b): Nova revisão de um registro lançado (cópia para editar; o lançado vira Obsoleto quando a revisão é lançada) */
  C('arquivo.novaRevisao', 'Nova revisão', 'revisao', { chega: 'v0.6.183', acao: 'arquivo.criar', mods: ['planilha', 'docx', 'postits'], sin: ['revisar registro', 'revisão do lançamento', 'mudar registro lançado', 'rev'] }),
  /* v0.6.186 a v0.6.188 (0.8.6, F159): Gráfico no Quadro e a aba Design do Gráfico (só com um gráfico escolhido) */
  C('grafQ.dados', 'Editar Dados', 'n:editarDados', { chega: 'v0.6.186', sin: ['dados do gráfico', 'mudar os números do gráfico', 'editar gráfico do quadro'] }),
  C('grafQ.tipo', 'Alterar Tipo de Gráfico', 'n:alterarTipoGraf', { chega: 'v0.6.188', sin: ['tipo do gráfico', 'trocar o gráfico', 'pareto', 'carta de controle', 'histograma'] }),
  C('grafQ.titulo', 'Título do Gráfico', 'n:tituloGraf', { chega: 'v0.6.188', sin: ['título do gráfico'] }),
  C('grafQ.legenda', 'Legenda', 'n:legendaGraf', { chega: 'v0.6.188', sin: ['legenda do gráfico'] }),
  C('grafQ.rotulos', 'Rótulos de Dados', 'n:rotulosGraf', { chega: 'v0.6.188', sin: ['valores no gráfico', 'números nas barras'] }),
  C('grafQ.cores', 'Cores do Gráfico', 'grafico', { chega: 'v0.6.188', sin: ['paleta do gráfico', 'cores das barras', 'estilo do gráfico'] }),
  C('grafQ.formatar', 'Formatar Gráfico', 'n:formatarGraf', { chega: 'v0.6.264', sin: ['formatar gráfico do quadro', 'cores das séries', 'eixos do gráfico', 'fundo do gráfico', 'linha de tendência'] }),
  C('grafQ.estilo', 'Estilos Rápidos de Gráfico', 'grafico', { chega: 'v0.6.264', sin: ['estilo pronto do gráfico', 'gráfico escuro', 'semáforo da qualidade'] }),
  C('grafQ.layout', 'Layout Rápido de Gráfico', 'n:legendaGraf', { chega: 'v0.6.264', sin: ['layout do gráfico', 'onde fica a legenda'] }),
  C('grafQ.limpar', 'Tirar a Formatação', 'n:limparGraf', { chega: 'v0.6.264', sin: ['formato padrão do gráfico', 'desfazer as cores do gráfico'] }),
  C('grafQ.atualizar', 'Atualizar da Planilha', 'atualizar', { chega: 'v0.6.187', sin: ['atualizar gráfico', 'dados da planilha', 'recarregar gráfico'] }),
  C('grafQ.desligar', 'Usar Dados Próprios', 'n:editarDados', { chega: 'v0.6.187', sin: ['desligar da planilha', 'parar de atualizar', 'congelar dados do gráfico'] }),
  /* v0.6.194 (0.8.8c, R51): Página Inicial da Planilha com os grupos do Excel 365 (Orientação, Recuo, Estilos de Célula, Localizar e Selecionar) */
  C('formatar.orientacao', 'Orientação', 'n:orientacaoTexto', { chega: 'v0.6.194', mods: ['planilha'], sin: ['girar texto', 'texto inclinado', 'texto vertical', 'texto em pé', 'rotação do texto'] }),
  C('formatar.diminuirRecuo', 'Diminuir Recuo', 'n:diminuirRecuo', { chega: 'v0.6.194', mods: ['planilha'], sin: ['tirar recuo', 'menos recuo', 'afastar menos'] }),
  C('formatar.aumentarRecuo', 'Aumentar Recuo', 'n:aumentarRecuo', { chega: 'v0.6.194', mods: ['planilha'], sin: ['recuo', 'afastar da borda', 'mais recuo', 'indentar'] }),
  C('formatar.estiloCelula', 'Estilos de Célula', 'n:estilosCelula', { chega: 'v0.6.194', mods: ['planilha'], sin: ['bom ruim neutro', 'estilo da célula', 'título 1', 'célula de verificação', 'total'] }),
  /* v0.6.195 (0.8.9a, R51): Layout da Página do Excel 365 (Dimensionar para Ajustar e Títulos) */
  C('impressao.largura', 'Largura', 'n:ajustar', { chega: 'v0.6.195', mods: ['planilha'], sin: ['caber na largura', 'páginas de largura', 'dimensionar'] }),
  C('impressao.altura', 'Altura', 'n:ajustar', { chega: 'v0.6.195', mods: ['planilha'], sin: ['caber na altura', 'páginas de altura'] }),
  C('impressao.escalaPct', 'Escala', 'n:ajustar', { chega: 'v0.6.195', mods: ['planilha'], sin: ['porcentagem da impressão', 'diminuir a impressão', 'zoom da impressão'] }),
  C('exibir.titulos', 'Títulos', 'n:titulosPl', { chega: 'v0.6.195', mods: ['planilha'], sin: ['cabeçalhos', 'letras das colunas', 'números das linhas', 'esconder a b c'] }),
  C('exibir.mostrarFx', 'Barra de fórmula: mostrar ou esconder', 'barraFormula', { chega: 'v0.6.285', mods: ['planilha'], sin: ['esconder a barra de fórmulas', 'barra de fórmulas', 'ocultar fx'] }),
  /* v0.6.196 (0.8.9b, R51): Fórmulas do Excel 365 (Auditoria de Fórmulas e Cálculo) */
  C('formula.rastrearPrecedentes', 'Rastrear Precedentes', 'n:rastrearPrec', { chega: 'v0.6.196', mods: ['planilha'], sin: ['de onde vem a conta', 'setas das células usadas', 'precedentes'] }),
  C('formula.rastrearDependentes', 'Rastrear Dependentes', 'n:rastrearDep', { chega: 'v0.6.196', mods: ['planilha'], sin: ['quem usa a célula', 'setas para as fórmulas', 'dependentes'] }),
  C('formula.removerSetas', 'Remover Setas', 'n:removerSetas', { chega: 'v0.6.196', mods: ['planilha'], sin: ['tirar setas', 'apagar setas'] }),
  C('formula.mostrarFormulas', 'Mostrar Fórmulas', 'n:mostrarFormulas', { chega: 'v0.6.196', mods: ['planilha'], atalho: 'Ctrl+`', sin: ['ver as fórmulas', 'fórmulas nas células', 'exibir fórmulas'] }),
  C('formula.avaliar', 'Avaliar Fórmula', 'explicar', { chega: 'v0.6.196', mods: ['planilha'], sin: ['passo a passo da conta', 'valores da fórmula', 'avaliar'] }),
  /* v0.6.198 (0.8.10a, R51): Inserir e Excluir células com a janela do Excel */
  C('planilha.inserirCelulas', 'Inserir Células…', 'inserir', { chega: 'v0.6.198', mods: ['planilha'], atalho: 'Ctrl++', sin: ['deslocar células', 'empurrar células para baixo', 'inserir células'] }),
  C('planilha.excluirCelulas', 'Excluir Células…', 'lixeira', { chega: 'v0.6.198', mods: ['planilha'], atalho: 'Ctrl+-', sin: ['deslocar células para cima', 'excluir células', 'puxar células'] }),
  /* v0.6.197 (0.8.9c, R51): Revisão e Exibir do Excel 365 */
  C('revisao.estatisticas', 'Estatísticas da Pasta de Trabalho', 'n:estatPasta', { chega: 'v0.6.197', mods: ['planilha'], sin: ['estatísticas', 'quantas células', 'quantas fórmulas', 'resumo da pasta', 'contar planilhas'] }),
  C('exibir.vistaNormal', 'Normal', 'grade', { chega: 'v0.6.197', mods: ['planilha'], sin: ['modo normal', 'vista normal'] }),
  C('exibir.vistaQuebra', 'Visualização da Quebra de Página', 'quebrapag', { chega: 'v0.6.197', mods: ['planilha'], sin: ['quebra de página', 'ver páginas', 'onde a página quebra'] }),
  C('exibir.vistaLayout', 'Layout da Página', 'pagina', { chega: 'v0.6.197', mods: ['planilha'], sin: ['ver como sai impresso', 'layout de impressão'] }),
  C('exibir.zoomSelecao', 'Zoom na Seleção', 'n:zoomSel', { chega: 'v0.6.197', mods: ['planilha'], sin: ['ampliar seleção', 'caber a seleção', 'zoom no que escolhi'] }),
  C('formula.iterativo', 'Cálculo Iterativo', 'n:iterativo', { chega: 'v0.6.258', mods: ['planilha'], sin: ['conta circular', 'referência circular', 'iterativo', 'opções de cálculo'] }),
  C('formula.calcularAgora', 'Calcular Agora', 'atualizar', { chega: 'v0.6.196', mods: ['planilha'], atalho: 'F9', sin: ['recalcular', 'f9', 'calcular tudo'] }),
  /* v0.6.208 (0.8.13b): Exibir › Macros e Personalizar Teclado, como no Word (ficam neste aparelho) */
  C('exibir.macros', 'Exibir Macros', 'n:macros', { chega: 'v0.6.208', mods: ['docx'], sin: ['macro', 'macros', 'executar macro', 'automatizar'] }),
  C('exibir.gravarMacro', 'Gravar Macro…', 'n:macroGravar', { chega: 'v0.6.208', mods: ['docx'], sin: ['gravar macro', 'parar gravação', 'gravador de macro', 'automatizar'] }),
  C('exibir.pausarMacro', 'Pausar Gravação', 'n:macroPausar', { chega: 'v0.6.208', mods: ['docx'], sin: ['pausar macro', 'continuar gravação'] }),
  C('ferramentas.personalizarTeclado', 'Personalizar Teclado…', 'n:teclado', { chega: 'v0.6.208', mods: ['docx'], sin: ['atalhos de teclado', 'tecla de atalho', 'meus atalhos', 'personalizar atalhos'] }),
  /* v0.6.213 (0.8.15a): Mostrar Comentários Contextual ou Lista e Exibir › Alternar Modos, como no Word */
  C('revisao.comentariosVista', 'Comentários: Contextual ou Lista', 'n:mostrarCom', { chega: 'v0.6.213', mods: ['docx'], sin: ['lista de comentários', 'painel de comentários', 'comentários ao lado', 'balões'] }),
  C('exibir.alternarModos', 'Alternar Modos', 'n:alternarModos', { chega: 'v0.6.213', mods: ['docx'], sin: ['folha escura', 'página escura', 'modo escuro', 'fundo preto', 'folha branca'] }),
  /* v0.6.215 (0.8.15c): Linha de Assinatura completa, como no Word (Assinar e Configuração da Assinatura) */
  C('inserir.assinar', 'Assinar…', 'assinatura', { chega: 'v0.6.215', mods: ['docx'], sin: ['assinar a linha', 'assinar documento', 'rubricar', 'pôr a assinatura'] }),
  C('inserir.configurarAssinatura', 'Configuração da Assinatura…', 'assinatura', { chega: 'v0.6.215', mods: ['docx'], sin: ['mudar a linha de assinatura', 'signatário', 'instruções para assinar'] }),
  /* v0.6.214 (0.8.15b): Arquivo › Opções do Documento, como no Word */
  C('ferramentas.opcoesDoc', 'Opções', 'n:opcoesDoc', { chega: 'v0.6.214', mods: ['docx'], sin: ['opções do word', 'configurações do documento', 'nome de usuário', 'iniciais', 'preferências'] }),
  /* v0.6.209 (0.8.13c): Personalizar a Faixa de Opções e Exportar como Imagem, no Documento */
  C('ferramentas.personalizarFaixa', 'Personalizar a Faixa de Opções…', 'n:personalizarFaixa', { chega: 'v0.6.209', mods: ['docx'], sin: ['personalizar faixa', 'minha aba', 'nova guia', 'esconder aba', 'esconder grupo', 'faixa de opções'] }),
  C('arquivo.exportarImagemDoc', 'Exportar como Imagem', 'n:imagemArq', { chega: 'v0.6.209', mods: ['docx'], sin: ['png', 'imagem da página', 'foto da página', 'print da página'] }),
  /* v0.6.206 (0.8.12c): Design › Conjunto de Estilos, como no Word */
  C('design.redefinirConjunto', 'Redefinir para o Conjunto de Estilos Padrão', 'n:conjuntoEstilos', { chega: 'v0.6.206', mods: ['docx'], sin: ['voltar os títulos ao padrão', 'conjunto padrão', 'títulos do word'] }),
  C('design.salvarConjunto', 'Salvar como um Novo Conjunto de Estilos…', 'n:conjuntoEstilos', { chega: 'v0.6.206', mods: ['docx'], sin: ['guardar o jeito dos títulos', 'meu conjunto de estilos', 'salvar conjunto'] }),
  /* v0.6.231 (Excel, parte 3): Minigráficos, Preenchimento Relâmpago, Consolidar e Janela de Inspeção */
  C('inserir.linhaTempo', 'Linha do tempo', 'n:linhaDeDatas', { chega: 'v0.6.233', mods: ['planilha'], acao: 'planilha.editar', sin: ['timeline', 'filtrar por data', 'período', 'filtro de data', 'tabela dinâmica'] }),
  C('mini.linha', 'Minigráfico de Linha', 'n:miniLinha', { chega: 'v0.6.231', mods: ['planilha'], sin: ['sparkline', 'minigráfico', 'gráfico na célula', 'gráfico pequeno', 'tendência'] }),
  C('mini.coluna', 'Minigráfico de Coluna', 'n:miniColuna', { chega: 'v0.6.231', mods: ['planilha'], sin: ['sparkline', 'minigráfico', 'barrinhas na célula', 'gráfico na célula'] }),
  C('mini.ganho', 'Minigráfico de Ganhos/Perdas', 'n:miniGanho', { chega: 'v0.6.231', mods: ['planilha'], sin: ['sparkline', 'ganhos e perdas', 'positivo e negativo', 'minigráfico'] }),
  C('mini.editar', 'Editar Minigráfico', 'n:miniLinha', { chega: 'v0.6.231', mods: ['planilha'], sin: ['mudar o minigráfico', 'dados do minigráfico', 'cor do minigráfico'] }),
  C('mini.limpar', 'Limpar Minigráficos', 'n:limparFormato', { chega: 'v0.6.231', mods: ['planilha'], sin: ['apagar minigráfico', 'tirar minigráfico', 'excluir sparkline'] }),
  C('dados.relampago', 'Preenchimento Relâmpago', 'n:relampago', { chega: 'v0.6.231', mods: ['planilha'], atalho: 'Ctrl+E', sin: ['flash fill', 'preencher pelo exemplo', 'separar nome', 'juntar colunas', 'ctrl e'] }),
  C('dados.consolidar', 'Consolidar', 'n:consolidar', { chega: 'v0.6.231', mods: ['planilha'], sin: ['juntar abas', 'somar várias abas', 'consolidar planilhas', 'unir dados'] }),
  C('formula.inspecao', 'Janela de Inspeção', 'n:inspecao', { chega: 'v0.6.231', mods: ['planilha'], sin: ['vigiar célula', 'watch', 'ver valor de outra aba', 'inspecionar célula'] }),
  C('planilha.tema', 'Tema da Planilha', 'n:temasDoc', { chega: 'v0.6.336', mods: ['planilha'], acao: 'planilha.editar', sin: ['temas', 'trocar as cores', 'tema do office', 'aparência da planilha'] }),
  C('planilha.temaCores', 'Cores do Tema', 'n:coresTema', { chega: 'v0.6.336', mods: ['planilha'], acao: 'planilha.editar', sin: ['paleta', 'cores da planilha', 'trocar cores'] }),
  C('planilha.temaFontes', 'Fontes do Tema', 'n:fontesTema', { chega: 'v0.6.336', mods: ['planilha'], acao: 'planilha.editar', sin: ['letra da planilha toda', 'fonte padrão', 'trocar a letra'] }),
  C('dados.solver', 'Solver', 'n:solver', { chega: 'v0.6.335', mods: ['planilha'], acao: 'planilha.editar', sin: ['otimizar', 'melhor resultado', 'maior lucro', 'menor custo', 'programação linear', 'restrições', 'quanto plantar'] }),
  /* v0.6.333 (Excel, parte 4): Caixa de Seleção, Opções de Cálculo, Célula em Foco, Limpar e outros */
  C('inserir.caixaSelecao', 'Caixa de Seleção', 'n:caixaCelula', { chega: 'v0.6.333', mods: ['planilha'], acao: 'planilha.editar', sin: ['checkbox', 'caixinha', 'marcar feito', 'lista de verificação', 'checklist', 'tarefa feita'] }),
  C('formula.opcoesCalculo', 'Opções de Cálculo', 'n:opcoesCalculo', { chega: 'v0.6.333', mods: ['planilha'], sin: ['cálculo manual', 'cálculo automático', 'parar de calcular', 'planilha lenta'] }),
  C('formula.calcularPlanilha', 'Calcular Planilha', 'n:calcularPlanilha', { chega: 'v0.6.333', mods: ['planilha'], atalho: 'Shift+F9', sin: ['recalcular a aba', 'calcular só esta aba'] }),
  C('exibir.focoCelula', 'Célula em Foco', 'n:focoCelula', { chega: 'v0.6.333', mods: ['planilha'], sin: ['destacar linha e coluna', 'linha ativa', 'realçar a linha', 'não se perder na planilha'] }),
  C('exibir.dividirVista', 'Dividir', 'n:dividirVista', { chega: 'v0.6.334', mods: ['planilha'], sin: ['dividir janela', 'duas vistas', 'ver começo e fim', 'split', 'tela dividida'] }),
  C('editar.copiarImagem', 'Copiar como Imagem', 'n:copiarImagem', { chega: 'v0.6.333', mods: ['planilha'], sin: ['foto da planilha', 'print das células', 'imagem das células', 'mandar no whatsapp'] }),
  C('formatar.novoEstilo', 'Novo Estilo de Célula', 'n:novoEstiloCel', { chega: 'v0.6.333', mods: ['planilha'], acao: 'planilha.editar', sin: ['criar estilo', 'meu estilo de célula', 'guardar a formatação'] }),
  C('planilha.larguraPadrao', 'Largura Padrão', 'n:larguraPadrao', { chega: 'v0.6.333', mods: ['planilha'], acao: 'planilha.editar', sin: ['largura de todas as colunas', 'coluna padrão'] }),
  C('planilha.limparTudo', 'Limpar Tudo', 'n:limparTudo', { chega: 'v0.6.333', mods: ['planilha'], acao: 'planilha.editar', sin: ['apagar tudo da célula', 'zerar células'] }),
  C('planilha.limparComentarios', 'Limpar Comentários', 'n:limparComentario', { chega: 'v0.6.333', mods: ['planilha'], acao: 'planilha.editar', sin: ['apagar comentários', 'tirar anotações'] }),
  C('planilha.limparLinks', 'Limpar Hiperlinks', 'n:limparLink', { chega: 'v0.6.333', mods: ['planilha'], acao: 'planilha.editar', sin: ['tirar link e manter a cor'] }),
  C('planilha.tirarLinks', 'Remover Hiperlinks', 'n:limparLink', { chega: 'v0.6.333', mods: ['planilha'], acao: 'planilha.editar', sin: ['tirar todos os links', 'remover links'] }),
  /* v0.6.331 (Excel, parte 4): Filtro Avançado e Análise de Dados */
  C('dados.avancado', 'Filtro Avançado', 'n:filtroAvancado', { chega: 'v0.6.331', mods: ['planilha'], acao: 'planilha.editar', sin: ['filtro avançado', 'critérios', 'copiar filtrado', 'registros exclusivos', 'sem repetir', 'advanced filter'] }),
  C('dados.analise', 'Análise de Dados', 'n:analiseDados', { chega: 'v0.6.331', mods: ['planilha'], acao: 'planilha.editar', sin: ['anova', 'regressão', 'correlação', 'covariância', 'teste t', 'teste f', 'teste z', 'histograma', 'média móvel', 'ferramentas de análise', 'toolpak', 'estatística'] }),
  /* v0.6.240: Revisão › Proteger */
  C('revisao.protegerPasta', 'Proteger Pasta de Trabalho', 'n:protegerPasta', { chega: 'v0.6.240', mods: ['planilha'], sin: ['proteger as abas', 'proteger estrutura', 'senha', 'travar abas', 'workbook'] }),
  C('revisao.intervalos', 'Permitir Edição de Intervalos', 'n:intervalos', { chega: 'v0.6.240', mods: ['planilha'], sin: ['liberar células', 'intervalo com senha', 'permitir que usuários editem', 'proteger', 'allow edit ranges'] }),
  /* v0.6.239: Teste de Hipóteses e Planilha de Previsão */
  C('dados.cenarios', 'Gerenciador de Cenários', 'n:cenarios', { chega: 'v0.6.239', mods: ['planilha'], sin: ['cenário', 'e se', 'comparar valores', 'teste de hipóteses', 'what if', 'simulação'] }),
  C('dados.atingirMeta', 'Atingir Meta', 'n:atingirMeta', { chega: 'v0.6.239', mods: ['planilha'], sin: ['goal seek', 'qual valor dá', 'chegar no resultado', 'meta', 'teste de hipóteses', 'descobrir o valor'] }),
  C('dados.tabelaDados', 'Tabela de Dados', 'n:tabelaDados', { chega: 'v0.6.239', mods: ['planilha'], sin: ['data table', 'testar vários valores', 'sensibilidade', 'teste de hipóteses', 'simular'] }),
  C('dados.previsao', 'Planilha de Previsão', 'n:previsao', { chega: 'v0.6.239', mods: ['planilha'], sin: ['prever', 'forecast', 'próximos meses', 'tendência', 'futuro', 'previsão de colheita'] }),
  /* v0.6.232 (Arquivos e fotos) */
  C('arquivo.exportarOds', 'Salvar como .ods', 'n:salvarOds', { chega: 'v0.6.243', mods: ['planilha'], acao: 'exportar', sin: ['ods', 'libreoffice', 'openoffice', 'opendocument', 'calc', 'google planilhas', 'baixar ods'] }),
  C('inserir.planilhaDoc', 'Planilha no Documento', 'n:planilhaNoDoc', { chega: 'v0.6.248', mods: ['docx'], acao: 'planilha.editar', sin: ['planilha do excel', 'tabela do excel', 'inserir planilha', 'colar planilha', 'excel no word', 'trazer da planilha'] }),
  C('arquivo.ligacoes', 'Ligações com Planilhas', 'n:ligacoes', { chega: 'v0.6.250', mods: ['docx'], acao: 'planilha.editar', sin: ['editar links para arquivos', 'atualizar tabela', 'atualizar da planilha', 'vínculo', 'planilha ligada', 'tabela ligada', 'gráfico ligado'] }),
  C('inserir.instantaneo', 'Instantâneo de Tela', 'n:instantaneo', { chega: 'v0.6.248', mods: ['docx'], acao: 'planilha.editar', sin: ['print', 'print da tela', 'captura de tela', 'recorte de tela', 'screenshot', 'foto da tela'] }),
  C('formatar.brilho', 'Brilho no Texto', 'n:efeitoBrilho', { chega: 'v0.6.248', mods: ['docx'], acao: 'planilha.editar', sin: ['glow', 'texto brilhante', 'luz em volta da letra', 'efeitos de texto'] }),
  C('formatar.reflexo', 'Reflexo no Texto', 'n:efeitoReflexo', { chega: 'v0.6.248', mods: ['docx'], acao: 'planilha.editar', sin: ['reflection', 'espelhado', 'espelho do texto', 'efeitos de texto'] }),
  C('arquivo.salvarSenha', 'Salvar com Senha', 'n:salvarSenha', { chega: 'v0.6.248', mods: ['planilha', 'docx'], acao: 'exportar', sin: ['criptografar com senha', 'senha para abrir', 'proteger arquivo', 'arquivo com senha', 'trancar arquivo', 'encriptar'] }),
  C('arquivo.exportarCsv', 'Salvar como CSV', 'n:salvarCsv', { chega: 'v0.6.232', mods: ['planilha'], acao: 'exportar', sin: ['csv', 'texto separado', 'exportar csv', 'ponto e vírgula', 'baixar csv'] }),
  /* v0.6.316 */
  C('editar.irEspecial', 'Ir Para Especial', 'n:irEspecial', { chega: 'v0.6.316', mods: ['planilha'], sin: ['células em branco', 'selecionar vazias', 'células visíveis', 'selecionar fórmulas', 'constantes', 'região atual', 'última célula'] }),
  C('editar.preencherCima', 'Preencher para cima', 'setaCima', { chega: 'v0.6.316', mods: ['planilha'], acao: 'planilha.editar', sin: ['copiar para cima'] }),
  C('editar.preencherEsquerda', 'Preencher para a esquerda', 'setaEsq', { chega: 'v0.6.316', mods: ['planilha'], acao: 'planilha.editar', sin: ['copiar para a esquerda'] }),
  C('editar.preencherSerie', 'Preencher Série', 'n:preencherSerie', { chega: 'v0.6.316', mods: ['planilha'], acao: 'planilha.editar', sin: ['sequência', 'progressão', 'de 5 em 5', 'datas seguidas', 'dias úteis', 'série'] }),
  C('formula.nomesDaSelecao', 'Criar a partir da Seleção', 'n:nomesSel', { chega: 'v0.6.316', mods: ['planilha'], acao: 'planilha.editar', sin: ['criar nomes', 'nomes pelos títulos', 'nome da seleção'] }),
  C('formula.usarNome', 'Usar em Fórmula', 'n:usarNome', { chega: 'v0.6.316', mods: ['planilha'], acao: 'planilha.editar', atalho: 'F3', sin: ['colar nome', 'usar nome', 'lista de nomes'] }),
  C('editar.irParaPl', 'Ir para', 'n:irPara', { chega: 'v0.6.194', mods: ['planilha'], atalho: 'F5', sin: ['ir para célula', 'ir até', 'f5', 'endereço'] }),
];
