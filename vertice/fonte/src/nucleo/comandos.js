/* EFCdocs — catálogo único de comandos.
   A faixa, a barra curta, o painel e a busca "O que você quer fazer?" usam este mesmo catálogo.
   chega: em que versão o comando passa a funcionar (texto, ou por módulo { planilha, docx, postits }).
   Quando a versão do app alcança a do "chega", o comando liga sozinho. */

import { VERSAO } from './modelo.js';
import { COMANDOS_TINTA } from './comandosTinta.js'; /* v0.6.168 (0.8.0d): a aba Desenhar */
import { COMANDOS_081 } from './comandos081.js'; /* v0.6.169 a v0.6.171 (0.8.1) */ import { COMANDOS_084 } from './comandos084.js'; /* v0.6.180 e v0.6.181 (0.8.4) */

const V4 = 'v0.4.0', V5 = 'v0.5.0', V51 = 'v0.5.1', V6 = 'v0.6.0', V61 = 'v0.6.3', V625 = 'v0.6.25', V7 = 'v0.7.0', V8 = 'v0.8.0';
const V605 = 'v0.6.105'; /* 2ª parte da v0.7.0: formatação do Documento */
const V606 = 'v0.6.106'; /* 3ª parte da v0.7.0: imprimir e PDF do Documento */
const V608 = 'v0.6.108'; /* 5ª parte da v0.7.0: parágrafo e página em números, bibliotecas de listas */
const V612 = 'v0.6.112'; /* fecha a v0.7.0: janelas de listas do Word */
const V613 = 'v0.6.113'; /* 0.7.1a: tabela editável e Inserir › Tabela */
const V615 = 'v0.6.115'; /* 0.7.1b: Layout da Tabela */
const V617 = 'v0.6.117'; /* 0.7.1c: Design da Tabela */
const V618 = 'v0.6.118'; /* 0.7.1c: Tamanho da Célula e Repetir Cabeçalho */
const V619 = 'v0.6.119'; /* 0.7.1d: Alinhamento, Direção do Texto, Margens da Célula, AutoAjuste */
const V6132 = 'v0.6.132'; /* 0.7.3b: Símbolo, Data e Hora e Linha de Assinatura */
const V6136 = 'v0.6.136'; /* 0.7.3f: Gráfico e Ícones */
const V6138 = 'v0.6.138'; /* 0.7.2e: Quebras e Colunas */
const V6139 = 'v0.6.139'; /* 0.7.2f: seções diferentes */
const V6140 = 'v0.6.140'; /* 0.7.4a: aba Desenvolvedor e Controles de Conteúdo */
const V6141 = 'v0.6.141'; /* 0.7.4b: Restringir Edição e Proteger Documento */
const V6144 = 'v0.6.144'; /* 0.7.5a: Revisão › Comentários */
const V6145 = 'v0.6.145'; /* 0.7.5b: Revisão › Controlar Alterações */
const V6156 = 'v0.6.156'; /* 0.7.7c: Estilos e aba Design */
const V6162 = 'v0.6.162'; /* 0.7.9a: Mala Direta (destinatários, campos, bloco de endereço, saudação) */
const V6163 = 'v0.6.163'; /* 0.7.9b: Regras, Visualizar Resultados, Concluir e Mesclar */
const V6164 = 'v0.6.164'; /* 0.7.9c: Envelopes e Etiquetas (Pimaco e Personalizada) */
const V6165 = 'v0.6.165'; /* 0.8.0a: Equação com botões e símbolos */
const V6176 = 'v0.6.176'; /* 0.8.3b: Mesclar Através e as opções de mesclagem */ const V6167 = 'v0.6.167'; /* 0.8.0c: SmartArt e WordArt */
const V6166 = 'v0.6.166'; /* 0.8.0b: Equação por LaTeX e Unicode, Converter, Texto Normal e número */
const V6161 = 'v0.6.161'; /* 0.7.8c: Dividir, Lado a Lado, Ler em Voz Alta, Acessibilidade, Inspecionar, Compatibilidade, Alt+arrastar */
const V6160 = 'v0.6.160'; /* 0.7.8b: Estrutura de Tópicos, Localização Avançada, Ir Para, Formatação Semelhante, Alt+X, F8, Shift+F5 */
const V6159 = 'v0.6.159'; /* 0.7.8a: Exibir (modos, Leitura, Foco, Várias Páginas, Lado a Lado, Régua, Linhas de Grade, Navegação) */
const V6158 = 'v0.6.158'; /* 0.7.7e: Efeitos Artísticos, Gradiente e Efeitos de Forma */
const V6157 = 'v0.6.157'; /* 0.7.7d: Modelos, Folha de Rosto, Números de Linha, Hifenização, estilos de tabela, caixas ligadas */
const V6155 = 'v0.6.155'; /* 0.7.7b: Parágrafo (Bordas, Sombreamento, Tabulações, Classificar) e Letra Capitular */
const V6154 = 'v0.6.154'; /* 0.7.7a: janela Fonte e Área de Transferência */
const V6153 = 'v0.6.153'; /* 0.7.6e: códigos de campo e Índice de Autoridades */
const V6152 = 'v0.6.152'; /* 0.7.6d: Índice remissivo, Campos, Fórmula e Partes Rápidas */
const V6151 = 'v0.6.151'; /* 0.7.6c: Citações e Bibliografia (ABNT, APA, Vancouver) */
const V6150 = 'v0.6.150'; /* 0.7.6b: Legendas, Índice de Ilustrações, Indicador e Referência Cruzada */
const V6149 = 'v0.6.149'; /* Campos do Cwork no Word e o pedido de preencher do Cwork */
const V6148 = 'v0.6.148'; /* 0.7.6a: Referências › Sumário e Notas de Rodapé */
const V6147 = 'v0.6.147'; /* 0.7.5d: Comparar, Combinar, Imprimir Marcações e Histórico de Versões */
const V6146 = 'v0.6.146'; /* 0.7.5c: Ortografia, Sinônimos, Idioma, AutoCorreção, Contar Palavras e Editor */
const V6135 = 'v0.6.135'; /* 0.7.3e: Selecionar Objetos, Painel de Seleção, Alinhar e Agrupar */
const V6134 = 'v0.6.134'; /* 0.7.3d: Formas e Caixa de Texto */
const V6133 = 'v0.6.133'; /* 0.7.3c: imagem flutuante, girar, cortar, cores, borda e estilos */
const V6131 = 'v0.6.131'; /* 0.7.3a: Imagens e Formato da Imagem */
const V6130 = 'v0.6.130'; /* 0.7.2d: Marca d'água */
const V6129 = 'v0.6.129'; /* 0.7.2c: Páginas Pares e Ímpares Diferentes */
const V6128 = 'v0.6.128'; /* 0.7.2b: Primeira Página Diferente e Formatar Números de Página */
const V6126 = 'v0.6.126'; /* 0.7.2a: Cabeçalho, Rodapé e Número de Página */
const V6125 = 'v0.6.125'; /* 0.7.1i: Desenhar Tabela e Borracha */
const V624 = 'v0.6.124'; /* 0.7.1h: Tabelas Rápidas */
const V623 = 'v0.6.123'; /* 0.7.1g: Pincel de Bordas, caneta e Exibir Linhas de Grade */
const V622 = 'v0.6.122'; /* 0.7.1f: Propriedades da Tabela e Excluir Células com deslocar */
const V620 = 'v0.6.120'; /* 0.7.1e: Classificar e Converter (tabela em texto, texto em tabela) */
const V610 = 'v0.6.110'; /* 0.7.0f: Arquivo do Documento (Abrir do Word, Informações, Versões, Fechar) e Repetir */
const V607 = 'v0.6.107'; /* 4ª parte da v0.7.0: edição do Documento (localizar, link, maiúsculas, teclado) */
const porModulo = (planilha, docx, postits) => ({ planilha, docx, postits });
const C = (id, nome, ic, extra = {}) => ({ id, nome, ic, sin: [], mods: ['*'], ...extra });

export const COMANDOS = [
  C('app.inicio', 'Ir para o início', 'casa', { sin: ['home', 'tela inicial', 'voltar'] }),
  C('app.buscar', 'O que você quer fazer?', 'busca', { sin: ['procurar comando', 'ajuda', 'pesquisar'], atalho: 'Ctrl+K' }),
  C('app.opcoes', 'Opções', 'gear', { sin: ['configurações', 'preferências', 'ajustes'] }),
  C('app.copia', 'Cópia de segurança', 'baixar', { chega: 'v0.6.278', sin: ['backup', 'becape', 'guardar tudo', 'salvar tudo', 'restaurar', 'trazer de volta', 'onedrive', 'trocar de computador'] }), C('app.procurar', 'Procurar nos arquivos', 'busca', { chega: 'v0.6.282', sin: ['procurar dentro', 'buscar em todos', 'achar texto', 'pesquisar conteúdo', 'onde está escrito'] }), C('app.atalhos', 'Atalhos do teclado', 'teclado', { chega: 'v0.6.281', sin: ['teclas', 'atalho', 'só com o teclado', 'acessibilidade', 'leitor de tela'] }),

  C('arquivo.novo', 'Novo', 'novo', { sin: ['criar', 'novo arquivo', 'em branco'], acao: 'arquivo.criar' }),
  C('arquivo.novaPlanilha', 'Nova planilha', 'planilha', { sin: ['criar planilha', 'excel'], acao: 'arquivo.criar' }),
  C('arquivo.novoDocumento', 'Novo documento', 'docx', { sin: ['criar documento', 'word', 'pop', 'formulário'], acao: 'arquivo.criar' }),
  C('arquivo.novoQuadro', 'Novo quadro de post-its', 'postits', { sin: ['criar quadro', 'kanban', 'fluxograma', 'post-it'], acao: 'arquivo.criar' }),
  C('arquivo.renomear', 'Renomear', 'renomear', { sin: ['mudar nome', 'trocar nome', 'título'], acao: 'arquivo.renomear', ed: true }),
  C('arquivo.lixeira', 'Mandar para a lixeira', 'lixeira', { sin: ['apagar arquivo', 'excluir arquivo', 'deletar', 'remover rascunho'], acao: 'arquivo.lixeira', ed: true }),
  C('arquivo.abrir', 'Abrir arquivo do Excel', 'abrir', { sin: ['importar', 'abrir arquivo', 'xlsx', 'xlsm', 'excel', 'carregar planilha'], mods: ['*'], acao: 'arquivo.criar' }), /* v0.6.73: abrir do Excel cria arquivo; v0.6.110: no Documento o Arquivo mostra o Abrir do Word, e este (pela busca) abre o Excel como planilha nova */
  C('arquivo.abrirWord', 'Abrir do Word', 'abrir', { sin: ['abrir documento', 'abrir arquivo', 'docx', 'word', 'importar word'], chega: V610, mods: ['docx'], acao: 'arquivo.criar' }), /* v0.6.110 */
  C('arquivo.informacoes', 'Informações e Propriedades', 'info', { sin: ['propriedades', 'título do documento', 'autor', 'palavras-chave', 'estatísticas', 'contar palavras', 'quantas páginas', 'detalhes do arquivo'], chega: V610, mods: ['docx'] }), /* v0.6.110 */
  C('arquivo.fechar', 'Fechar', 'fechar', { sin: ['fechar documento', 'sair do arquivo', 'voltar para a lista'], chega: V610, mods: ['docx'] }), /* v0.6.110 */
  C('arquivo.exportarExcel', 'Salvar como Excel', 'excel', { sin: ['exportar excel', 'xlsx', 'baixar planilha', 'baixar excel'], chega: V5, mods: ['planilha'], acao: 'exportar' }),
  C('arquivo.baixarOriginal', 'Baixar o original', 'baixar', { sin: ['arquivo original', 'excel original', 'como veio', 'devolver original'], mods: ['planilha'], acao: 'exportar' }),
  C('arquivo.relatorioExcel', 'O que veio do Excel', 'info', { sin: ['relatório da importação', 'compatibilidade', 'o que ficou de fora'], mods: ['planilha'] }),
  C('arquivo.salvar', 'Salvar agora', 'check', { sin: ['gravar', 'salvar'], mods: ['planilha', 'docx', 'postits'] }), /* v0.6.23: Ctrl+B do Excel em português */
  C('arquivo.exportarWord', 'Salvar como Word', 'docx', { sin: ['exportar word', 'salvar como word', 'docx', 'baixar word', 'baixar documento'], chega: 'v0.6.104', mods: ['docx'] }), /* v0.6.104 */
  C('arquivo.exportarPDF', 'Exportar PDF', 'pdf', { sin: ['pdf', 'baixar pdf', 'gerar pdf', 'paisagem'], chega: porModulo(V6, V606, null), acao: 'exportar' }),
  C('arquivo.exportarImagem', 'Exportar imagem (PNG)', 'imagem', { sin: ['png', 'jpg', 'foto do quadro', 'print'], mods: ['postits'], acao: 'exportar' }),
  C('arquivo.imprimir', 'Imprimir', 'imprimir', { sin: ['impressora'], chega: porModulo(V6, V606, null), acao: 'exportar' }),
  /* v0.6.8 (Grok): na planilha já abre a linha do tempo (o que foi feito, para voltar a um passo); versões salvas chegam na v0.7.0 */
  C('arquivo.versoes', 'Versões e revisões', 'historico', { sin: ['histórico', 'revisão antiga', 'versão anterior', 'linha do tempo'], chega: porModulo(null, V610, null), mods: ['docx', 'planilha'] }), /* v0.6.110: no Documento abre a linha do tempo, como na Planilha (versões salvas: v0.7.5) */
  /* v0.6.16 (Ponte 1): documentos internos e compartilhar com o EFCwork pela caixa de troca do aparelho */
  C('arquivo.interno', 'Documento interno', 'pasta', { sin: ['sub-aba', 'código do documento', 'etiqueta', 'ficha', 'formulário', 'fluxograma', 'pop'], mods: ['planilha', 'postits', 'docx'], acao: 'arquivo.renomear', ed: true }),
  C('arquivo.camposCwork', 'Campos do Cwork', 'tabela', { sin: ['preencher sozinho', 'campos', 'nome de célula', 'efc_', 'marcar campo', 'cwork'], mods: ['planilha', 'docx'], chega: porModulo(null, V6149, null), acao: 'planilha.editar', ed: true }), /* v0.6.149: também no Word */
  C('arquivo.compartilharCwork', 'Compartilhar com o Cwork', 'externo', { sin: ['cwork', 'efcwork', 'mandar para o cwork', 'impressos', 'enviar'], mods: ['planilha', 'postits', 'docx'], chega: porModulo(null, V7, null), acao: 'exportar', ed: true }),
  C('arquivo.lancar', 'Lançar na pasta', 'pasta', { sin: ['lançamento', 'registrar', 'enviar para pasta'], chega: 'v0.6.183', acao: 'lancar' }),
  C('arquivo.cancelar', 'Cancelar com motivo', 'arquivar', { sin: ['cancelar lançamento', 'anular'], chega: 'v0.6.183', acao: 'lancamento.cancelar' }),

  C('editar.desfazer', 'Desfazer', 'desfazer', { sin: ['voltar', 'ctrl z'], atalho: 'Ctrl+Z', ed: true }),
  C('editar.refazer', 'Refazer', 'refazer', { sin: ['ctrl y'], atalho: 'Ctrl+Y', ed: true }),
  C('editar.repetir', 'Repetir', 'repetir', { sin: ['repetir formatação', 'fazer de novo', 'f4', 'repetir última ação'], atalho: 'F4', chega: V610, mods: ['docx', 'planilha'], acao: 'planilha.editar' }), /* v0.6.110 (0.7.0f), como no Word */
  C('editar.colar', 'Colar', 'colar', { sin: ['ctrl v'], atalho: 'Ctrl+V', chega: porModulo(V4, V605, null), acao: 'quadro.editar' }),
  C('editar.recortar', 'Recortar', 'recortar', { sin: ['ctrl x'], atalho: 'Ctrl+X', chega: porModulo(V4, V605, null), acao: 'quadro.editar' }),
  C('editar.copiar', 'Copiar', 'copiar', { sin: ['ctrl c'], atalho: 'Ctrl+C', chega: porModulo(V4, V605, null) }),
  C('editar.pincel', 'Pincel de Formatação', 'pincel', { sin: ['copiar formato', 'copiar cor', 'pincel'], chega: porModulo(V4, V6154, null), /* v0.6.154: e no Documento (era v0.7.0 no plano) */ acao: 'quadro.editar' }),
  C('editar.localizar', 'Localizar e substituir', 'busca', { sin: ['procurar', 'achar', 'substituir'], chega: porModulo(V4, V607, null) }),
  C('editar.comentar', 'Comentário', 'comentario', { sin: ['comentar', 'nota', 'observação', 'novo comentário'], chega: porModulo(V51, V6144, null), acao: 'quadro.editar' }), /* v0.6.144: no Documento, Novo Comentário */
  C('revisao.comentarios', 'Comentários da aba', 'comentario', { sin: ['ver comentários', 'lista de notas', 'anotações'], chega: V51, mods: ['planilha'] }),
  C('editar.duplicar', 'Duplicar', 'dupl', { sin: ['cópia', 'ctrl d'], atalho: 'Ctrl+D', mods: ['postits'], acao: 'quadro.editar' }),
  C('editar.excluir', 'Excluir a seleção', 'lixeira', { sin: ['apagar post-it', 'apagar seta', 'delete', 'remover'], atalho: 'Delete', mods: ['postits'], acao: 'quadro.editar' }),
  C('editar.selecionarTudo', 'Selecionar tudo', 'selecao', { sin: ['ctrl a', 'marcar tudo'], atalho: 'Ctrl+A', mods: ['postits', 'planilha', 'docx'] }),
  C('editar.historico', 'Linha do tempo do desfazer', 'historico', { sin: ['voltar vários passos', 'histórico de ações', 'desfazer até'], ed: true }),
  C('editar.colarValores', 'Colar só os valores', 'colar', { sin: ['colar especial', 'colar valor', 'sem fórmula'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('editar.preencherBaixo', 'Preencher para baixo', 'setaBaixo', { sin: ['ctrl d', 'copiar para baixo'], atalho: 'Ctrl+D', mods: ['planilha'], acao: 'planilha.editar' }),
  C('editar.preencherDireita', 'Preencher para a direita', 'setaDir', { sin: ['ctrl r', 'copiar para o lado'], atalho: 'Ctrl+R', mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.limparConteudo', 'Limpar conteúdo', 'x', { sin: ['apagar células', 'delete', 'limpar'], atalho: 'Delete', mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.inserirLinha', 'Inserir linha acima', 'inserir', { sin: ['nova linha', 'adicionar linha'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.inserirColuna', 'Inserir coluna à esquerda', 'inserir', { sin: ['nova coluna', 'adicionar coluna'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.excluirLinha', 'Excluir linha', 'lixeira', { sin: ['apagar linha', 'remover linha'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.excluirColuna', 'Excluir coluna', 'lixeira', { sin: ['apagar coluna', 'remover coluna'], mods: ['planilha'], acao: 'planilha.editar' }),
  /* v0.6.21 parte 2 (D2 da faixa): os comandos do botão Formatar do Excel */
  C('planilha.alturaLinha', 'Altura da linha', 'setaBaixo', { sin: ['altura', 'tamanho da linha', 'linha mais alta'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.ajustarLinha', 'Ajustar a altura da linha', 'setaBaixo', { sin: ['autoajuste da altura', 'altura automática', 'altura padrão'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.larguraColuna', 'Largura da coluna', 'setaDir', { sin: ['largura', 'tamanho da coluna', 'coluna mais larga'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.ajustarColuna', 'Ajustar a largura da coluna', 'setaDir', { sin: ['autoajuste da largura', 'largura automática', 'caber o texto'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.ocultarLinha', 'Ocultar linhas', 'ver', { sin: ['esconder linha'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.ocultarColuna', 'Ocultar colunas', 'ver', { sin: ['esconder coluna'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.reexibir', 'Reexibir linhas', 'ver', { sin: ['mostrar linhas ocultas'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.reexibirColuna', 'Reexibir colunas', 'ver', { sin: ['mostrar colunas ocultas', 'desocultar coluna'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.novaAba', 'Nova aba', 'plus', { sin: ['nova folha', 'adicionar aba', 'nova planilha dentro'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('planilha.cabecalho', 'Esta linha é o cabeçalho', 'titulo', { sin: ['títulos das colunas', 'linha de títulos'], mods: ['planilha'], acao: 'planilha.editar' }),

  C('formatar.negrito', 'Negrito', 'negrito', { sin: ['ctrl n', 'grosso'], chega: porModulo(V4, V605, null), acao: 'quadro.editar' }),
  C('formatar.italico', 'Itálico', 'italico', { sin: ['ctrl i', 'inclinado'], chega: porModulo(V4, V605, null), acao: 'quadro.editar' }),
  C('formatar.sublinhado', 'Sublinhado', 'sublinhado', { sin: ['ctrl s', 'grifar'], chega: porModulo(V4, V605, null), acao: 'quadro.editar' }),
  C('formatar.tachado', 'Tachado', 'sublinhado', { sin: ['riscado', 'risco no meio', 'strike'], mods: ['planilha', 'docx'], acao: 'quadro.editar' }), /* v0.6.23: Ctrl+5 */
  C('formatar.corFonte', 'Cor da fonte', 'corfonte', { sin: ['cor do texto', 'letra colorida'], chega: porModulo(V4, V605, null), acao: 'quadro.editar' }),
  C('formatar.preenchimento', 'Cor de preenchimento', 'balde', { sin: ['fundo', 'pintar célula', 'cor do post-it'], chega: porModulo(V4, null, null), mods: ['planilha', 'postits'], acao: 'quadro.editar' }),
  C('formatar.bordas', 'Bordas', 'borda', { sin: ['linha da célula', 'contorno'], chega: V4, mods: ['planilha'] }),
  C('formatar.esquerda', 'Alinhar à esquerda', 'aesq', { chega: porModulo(V4, V605, null), acao: 'quadro.editar' }),
  C('formatar.centro', 'Centralizar', 'acen', { sin: ['meio'], chega: porModulo(V4, V605, null), acao: 'quadro.editar' }),
  C('formatar.direita', 'Alinhar à direita', 'adir', { chega: porModulo(V4, V605, null), acao: 'quadro.editar' }),
  /* v0.6.21 (faixa igual ao Excel): alinhamento na vertical e o tamanho da letra direto na faixa */
  C('formatar.cima', 'Alinhar em cima', 'acima', { sin: ['alinhar no topo', 'vertical'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('formatar.meio', 'Alinhar no meio', 'ameio', { sin: ['centralizar na vertical', 'vertical'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('formatar.baixo', 'Alinhar embaixo', 'abaixo', { sin: ['alinhar na base', 'vertical'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('formatar.aumentarFonte', 'Aumentar o tamanho da letra', 'letraMais', { sin: ['fonte maior', 'letra maior'], mods: ['planilha', 'docx'], acao: 'planilha.editar' }),
  C('formatar.diminuirFonte', 'Diminuir o tamanho da letra', 'letraMenos', { sin: ['fonte menor', 'letra menor'], mods: ['planilha', 'docx'], acao: 'planilha.editar' }),
  C('formatar.quebrar', 'Quebrar Texto Automaticamente', 'quebra', { sin: ['várias linhas na célula'], chega: V4, mods: ['planilha'] }),
  C('formatar.mesclar', 'Mesclar e Centralizar', 'mesclar', { sin: ['juntar células', 'unir', 'mesclar células'], chega: V4, mods: ['planilha'] }),
  C('formatar.mesclarAtraves', 'Mesclar Através', 'mesclar', { sin: ['mesclar cada linha', 'juntar por linha'], chega: V6176, mods: ['planilha'] }), /* v0.6.176 */
  C('formatar.mesclarCelulas', 'Mesclar Células', 'mesclar', { sin: ['juntar sem centralizar'], chega: V6176, mods: ['planilha'] }),
  C('formatar.desmesclar', 'Desfazer Mesclagem', 'mesclar', { sin: ['separar células', 'desmesclar'], chega: V6176, mods: ['planilha'] }),
  C('formatar.moeda', 'Formato moeda (R$)', 'moeda', { sin: ['dinheiro', 'reais', 'contábil'], chega: V4, mods: ['planilha'] }),
  C('formatar.porcentagem', 'Formato porcentagem (%)', 'pct', { sin: ['percentual', 'por cento'], chega: V4, mods: ['planilha'] }),
  C('formatar.milhar', 'Separador de milhares', 'milhar', { sin: ['número com ponto', '1.000,00'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('formatar.maisCasas', 'Mais casas decimais', 'maisdec', { sin: ['aumentar casas', 'mais decimais'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('formatar.menosCasas', 'Menos casas decimais', 'menosdec', { sin: ['diminuir casas', 'menos decimais', 'arredondar visual'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('formatar.formatoNumero', 'Formato de número', 'formatar', { sin: ['formatar células', 'ctrl 1', 'data', 'hora', 'código de formato'], atalho: 'Ctrl+1', mods: ['planilha'], acao: 'planilha.editar' }),
  C('formatar.fonte', 'Fonte e tamanho', 'titulo', { sin: ['tamanho da letra', 'tipo de letra', 'arial', 'calibri'], mods: ['planilha'], acao: 'planilha.editar' }),
  C('formatar.limpar', 'Limpar formatos', 'x', { sin: ['tirar formatação', 'apagar formato'], mods: ['planilha', 'docx'], acao: 'planilha.editar' }),
  C('formatar.condicional', 'Formatação Condicional', 'condicional', { sin: ['formatação condicional', 'destacar regra', 'pintar se', 'cor automática'], chega: V51, mods: ['planilha'], acao: 'planilha.editar' }),
  C('formatar.lista', 'Lista com marcadores', 'lista', { sin: ['tópicos', 'bolinhas'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.numerada', 'Lista numerada', 'numerada', { sin: ['numeração'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.titulo', 'Estilo título', 'titulo', { sin: ['cabeçalho', 'título 1', 'heading'], chega: V7, mods: ['docx'] }),
  /* v0.6.105 (2ª parte da v0.7.0): o resto da Página Inicial do Word no Documento */
  C('formatar.justificar', 'Justificar', 'aesq', { sin: ['ctrl j', 'alinhar dos dois lados', 'justificado'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.subscrito', 'Subscrito', 'letraMenos', { sin: ['índice embaixo', 'h2o'], chega: V605, mods: ['docx', 'planilha'], acao: 'planilha.editar' }),
  C('formatar.sobrescrito', 'Sobrescrito', 'letraMais', { sin: ['expoente', 'índice em cima', 'm²'], chega: V605, mods: ['docx', 'planilha'], acao: 'planilha.editar' }),
  C('formatar.realce', 'Cor de realce do texto', 'balde', { sin: ['marca-texto', 'grifar', 'destacar', 'amarelo'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.fonteDoc', 'Fonte', 'titulo', { sin: ['tipo de letra', 'letra', 'calibri', 'arial', 'times'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.tamanhoDoc', 'Tamanho da fonte', 'titulo', { sin: ['tamanho da letra', 'letra maior', 'letra menor'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.listaNiveis', 'Lista de vários níveis', 'numerada', { sin: ['1.1', 'subitem', 'lista 1 1.1 1.1.1', 'níveis', 'tópicos numerados'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.reiniciarNumeracao', 'Reiniciar em 1', 'numerada', { sin: ['recomeçar numeração', 'voltar para 1', 'reiniciar numeração'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.maisRecuo', 'Aumentar recuo', 'aesq', { sin: ['recuo', 'tab', 'descer nível da lista', 'afastar da margem'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.menosRecuo', 'Diminuir recuo', 'aesq', { sin: ['recuo', 'shift tab', 'subir nível da lista', 'aproximar da margem'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.espacamento', 'Espaçamento entre linhas', 'aesq', { sin: ['entrelinhas', 'espaço entre linhas', '1,5', 'espaço duplo'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.espacoAntes', 'Espaço antes do parágrafo', 'aesq', { sin: ['espaço em cima', 'adicionar espaço antes', 'remover espaço antes'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.espacoDepois', 'Espaço depois do parágrafo', 'aesq', { sin: ['espaço embaixo', 'adicionar espaço depois', 'remover espaço depois'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.estilo', 'Estilos', 'titulo', { sin: ['normal', 'título 1', 'título 2', 'título 3', 'heading', 'cabeçalho'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('inserir.paginaBranco', 'Página em Branco', 'quebrapag', { sin: ['folha em branco', 'página nova'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('pagina.tamanho', 'Tamanho do papel', 'margens', { sin: ['a4', 'carta', 'ofício', 'a5', 'tamanho da folha'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('editar.substituir', 'Substituir', 'busca', { sin: ['trocar', 'substituir tudo', 'ctrl u', 'trocar palavra'], chega: V607, mods: ['docx'], acao: 'planilha.editar' }),
  C('inserir.removerLink', 'Remover link', 'link', { sin: ['tirar link', 'desfazer link', 'tirar hiperlink'], chega: V607, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.caixa', 'Maiúsculas e minúsculas', 'titulo', { sin: ['caixa alta', 'tudo maiúsculo', 'tudo minúsculo', 'shift f3', 'primeira letra maiúscula'], chega: V607, mods: ['docx'], acao: 'planilha.editar' }),
  C('exibir.marcas', 'Mostrar tudo', 'titulo', { sin: ['¶', 'marcas de parágrafo', 'mostrar ocultar', 'pilcrow', 'quebras'], chega: V607, mods: ['docx'] }),
  C('exibir.ampliar', 'Ampliar', 'ajustar', { sin: ['zoom mais', 'aumentar zoom', 'aproximar'], chega: V607, mods: ['docx'] }),
  C('exibir.reduzir', 'Reduzir', 'ajustar', { sin: ['zoom menos', 'diminuir zoom', 'afastar'], chega: V607, mods: ['docx'] }),
  C('formatar.recuoEsq', 'Recuo à esquerda', 'aesq', { sin: ['recuo esquerdo', 'afastar da margem', 'cm'], chega: V608, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.recuoDir', 'Recuo à direita', 'aesq', { sin: ['recuo direito', 'margem direita do parágrafo'], chega: V608, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.espAntes', 'Espaçamento antes', 'aesq', { sin: ['espaço antes', 'espaço em cima', 'pt antes'], chega: V608, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.espDepois', 'Espaçamento depois', 'aesq', { sin: ['espaço depois', 'espaço embaixo', 'pt depois'], chega: V608, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.paragrafo', 'Parágrafo…', 'aesq', { sin: ['configurações de parágrafo', 'recuo primeira linha', 'deslocamento', 'entre linhas exatamente', 'manter com o próximo', 'órfãs e viúvas'], chega: V608, mods: ['docx'], acao: 'planilha.editar' }),
  C('pagina.configurar', 'Configurar Página…', 'margens', { sin: ['margens personalizadas', 'tamanho personalizado', 'mais tamanhos de papel', 'distância do cabeçalho'], chega: V608, mods: ['docx'], acao: 'planilha.editar' }),
  /* v0.6.112 (fecha a v0.7.0): as três janelas de listas do Word */
  C('formatar.novoMarcador', 'Definir Novo Marcador…', 'lista', { sin: ['marcador novo', 'símbolo do marcador', 'mudar a bolinha', 'marcador personalizado'], chega: V612, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.novoFormatoNumero', 'Definir Novo Formato de Número…', 'numerada', { sin: ['formato de número', 'etapa 1', 'número personalizado', 'item 1'], chega: V612, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.novaListaNiveis', 'Definir Nova Lista de Vários Níveis…', 'numerada', { sin: ['lista de níveis nova', 'níveis personalizados', '1.1.1 personalizado', 'recuo dos níveis'], chega: V612, mods: ['docx'], acao: 'planilha.editar' }),
  C('formatar.valorNumeracao', 'Definir Valor de Numeração…', 'numerada', { sin: ['começar em', 'continuar numeração', 'continuar lista anterior', 'número inicial'], chega: V608, mods: ['docx'], acao: 'planilha.editar' }),
  C('editar.colarTexto', 'Manter somente texto', 'colar', { sin: ['colar sem formatação', 'colar só o texto', 'ctrl shift v'], chega: V608, mods: ['docx'], acao: 'planilha.editar' }),
  C('exibir.umaPagina', 'Uma página', 'ajustar', { sin: ['ver a página inteira', 'zoom página'], chega: V605, mods: ['docx'] }),
  C('exibir.larguraPagina', 'Largura da página', 'ajustar', { sin: ['zoom largura', 'encher a tela'], chega: V605, mods: ['docx'] }),

  C('inserir.tabela', 'Tabela', 'tabela', { sin: ['formatar como tabela', 'grade'], chega: porModulo(V61, V613, null), mods: ['planilha', 'docx'] }),
  /* v0.6.115 (0.7.1b): Layout da Tabela do Documento (aparece com o cursor numa tabela) */
  C('tabelaDoc.selecionar', 'Selecionar na tabela', 'tabela', { sin: ['selecionar célula', 'selecionar coluna', 'selecionar linha', 'selecionar tabela', 'escolher coluna'], chega: V615, mods: ['docx'] }),
  C('tabelaDoc.inserirAcima', 'Inserir Acima', 'tabela', { sin: ['linha acima', 'nova linha em cima', 'inserir linha'], chega: V615, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.inserirAbaixo', 'Inserir Abaixo', 'tabela', { sin: ['linha abaixo', 'nova linha embaixo', 'inserir linha'], chega: V615, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.inserirEsquerda', 'Inserir à Esquerda', 'tabela', { sin: ['coluna à esquerda', 'nova coluna', 'inserir coluna'], chega: V615, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.inserirDireita', 'Inserir à Direita', 'tabela', { sin: ['coluna à direita', 'nova coluna', 'inserir coluna'], chega: V615, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.excluir', 'Excluir na tabela', 'tabela', { sin: ['excluir linha', 'excluir coluna', 'apagar tabela', 'tirar linha', 'tirar coluna'], chega: V615, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.mesclar', 'Mesclar Células', 'tabela', { sin: ['juntar células', 'unir células', 'mesclar'], chega: V615, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.dividir', 'Dividir Células', 'tabela', { sin: ['separar células', 'desmesclar', 'dividir célula'], chega: V615, mods: ['docx'], acao: 'planilha.editar' }),
  /* v0.6.117 (0.7.1c): Design da Tabela do Documento */
  C('tabelaDoc.estilo', 'Estilo de tabela', 'tabela', { sin: ['estilos de tabela', 'tabela colorida', 'cabeçalho azul', 'tabela com tiras'], chega: V617, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.sombrear', 'Sombreamento', 'tabela', { sin: ['cor de fundo da célula', 'pintar célula', 'fundo da tabela'], chega: V617, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.bordas', 'Bordas da tabela', 'tabela', { sin: ['borda', 'tirar borda', 'linha da tabela', 'sem borda'], chega: V617, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.cabecalho', 'Linha de Cabeçalho', 'tabela', { sin: ['cabeçalho da tabela', 'primeira linha'], chega: V617, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.total', 'Linha de Total', 'tabela', { sin: ['última linha', 'linha de totais'], chega: V617, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.tirasLinhas', 'Linhas em Tiras', 'tabela', { sin: ['linhas listradas', 'zebrado'], chega: V617, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.primeiraCol', 'Primeira Coluna', 'tabela', { sin: ['coluna em negrito'], chega: V617, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.ultimaCol', 'Última Coluna', 'tabela', { sin: ['coluna final'], chega: V617, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.tirasColunas', 'Colunas em Tiras', 'tabela', { sin: ['colunas listradas'], chega: V617, mods: ['docx'], acao: 'planilha.editar' }),
  /* v0.6.118: Layout da Tabela › Tamanho da Célula e Dados */
  C('tabelaDoc.altura', 'Altura da linha', 'tabela', { sin: ['altura da linha', 'linha mais alta'], chega: V618, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.largura', 'Largura da coluna', 'tabela', { sin: ['largura da coluna', 'coluna mais larga'], chega: V618, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.distribuirLinhas', 'Distribuir Linhas', 'tabela', { sin: ['linhas iguais', 'mesma altura'], chega: V618, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.distribuirColunas', 'Distribuir Colunas', 'tabela', { sin: ['colunas iguais', 'mesma largura'], chega: V618, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.repetirCabecalho', 'Repetir Linhas de Cabeçalho', 'tabela', { sin: ['repetir cabeçalho', 'cabeçalho em todas as páginas', 'título da tabela em cada folha'], chega: V618, mods: ['docx'], acao: 'planilha.editar' }),
  /* v0.6.119: Layout da Tabela › Alinhamento e AutoAjuste */
  /* v0.6.120: Layout da Tabela › Dados e Inserir › Tabela › Converter Texto em Tabela */
  /* v0.6.126 (0.7.2a): Cabeçalho, Rodapé e Número de Página */
  C('inserir.cabecalho', 'Cabeçalho', 'n:cabecalho', { sin: ['cabeçalho', 'topo da página', 'título em todas as páginas'], chega: V6126, mods: ['docx'], acao: 'planilha.editar' }),
  C('inserir.rodape', 'Rodapé', 'n:rodape', { sin: ['rodapé', 'pé da página'], chega: V6126, mods: ['docx'], acao: 'planilha.editar' }),
  C('inserir.numeroPagina', 'Número de Página', 'n:numeroPagina', { sin: ['número de página', 'numerar páginas', 'página x de y', 'paginação'], chega: V6126, mods: ['docx'], acao: 'planilha.editar' }),
  C('cabecalho.editar', 'Editar Cabeçalho', 'n:cabecalho', { sin: ['mudar cabeçalho'], chega: V6126, mods: ['docx'], acao: 'planilha.editar' }),
  C('rodape.editar', 'Editar Rodapé', 'n:rodape', { sin: ['mudar rodapé'], chega: V6126, mods: ['docx'], acao: 'planilha.editar' }),
  C('cabecalho.remover', 'Remover Cabeçalho', 'n:cabecalho', { sin: ['apagar cabeçalho', 'tirar cabeçalho'], chega: V6126, mods: ['docx'], acao: 'planilha.editar' }),
  C('rodape.remover', 'Remover Rodapé', 'n:rodape', { sin: ['apagar rodapé', 'tirar rodapé'], chega: V6126, mods: ['docx'], acao: 'planilha.editar' }),
  C('inserir.removerNumeros', 'Remover Números de Página', 'n:numeroPagina', { sin: ['tirar número de página'], chega: V6126, mods: ['docx'], acao: 'planilha.editar' }),
  C('cabecalho.fechar', 'Fechar Cabeçalho e Rodapé', 'n:fecharCabRod', { sin: ['voltar ao texto', 'sair do cabeçalho'], chega: V6126, mods: ['docx'] }),
  C('cabecalho.irCabecalho', 'Ir para Cabeçalho', 'n:irCabecalho', { sin: ['ir para o cabeçalho'], chega: V6126, mods: ['docx'] }),
  C('cabecalho.secaoAnterior', 'Anterior', 'n:secaoAnterior', { sin: ['seção anterior', 'cabeçalho da seção de cima'], chega: V6139, mods: ['docx'] }),
  C('cabecalho.secaoProxima', 'Próxima', 'n:secaoProxima', { sin: ['próxima seção', 'cabeçalho da seção de baixo'], chega: V6139, mods: ['docx'] }),
  C('cabecalho.vincular', 'Vincular ao Anterior', 'n:vincular', { sin: ['igual ao anterior', 'cabeçalho diferente por seção', 'desvincular'], chega: V6139, mods: ['docx'], acao: 'planilha.editar' }),
  C('cabecalho.irRodape', 'Ir para Rodapé', 'n:irRodape', { sin: ['ir para o rodapé'], chega: V6126, mods: ['docx'] }),
  C('cabecalho.distCab', 'Distância do Cabeçalho', 'n:cabecalho', { sin: ['altura do cabeçalho', 'margem do cabeçalho'], chega: V6126, mods: ['docx'], acao: 'planilha.editar' }),
  C('cabecalho.primeira', 'Primeira Página Diferente', 'n:primeiraPagina', { sin: ['capa sem cabeçalho', 'primeira página diferente', 'cabeçalho só na capa'], chega: V6128, mods: ['docx'], acao: 'planilha.editar' }), /* v0.6.128 */
  /* v0.6.136 (0.7.3f): Inserir › Gráfico e Ícones; Design do Gráfico */
  C('inserir.icone', 'Ícones', 'n:iconesDoc', { sin: ['ícone', 'figura pronta', 'desenho pronto', 'símbolo de segurança', 'pictograma'], chega: V6136, mods: ['docx'], acao: 'planilha.editar' }),
  C('graficoDoc.editarDados', 'Editar Dados', 'n:editarDados', { sin: ['dados do gráfico', 'mudar os números do gráfico'], chega: V6136, mods: ['docx'], acao: 'planilha.editar' }),
  C('graficoDoc.tipo', 'Alterar Tipo de Gráfico', 'n:alterarTipoGraf', { sin: ['tipo do gráfico', 'trocar o gráfico'], chega: V6136, mods: ['docx'], acao: 'planilha.editar' }),
  C('graficoDoc.titulo', 'Título do Gráfico', 'n:tituloGraf', { sin: ['título do gráfico'], chega: V6136, mods: ['docx'], acao: 'planilha.editar' }),
  C('graficoDoc.legenda', 'Legenda', 'n:legendaGraf', { sin: ['legenda do gráfico'], chega: V6136, mods: ['docx'], acao: 'planilha.editar' }),
  C('graficoDoc.rotulos', 'Rótulos de Dados', 'n:rotulosGraf', { sin: ['valores no gráfico', 'números nas barras'], chega: V6136, mods: ['docx'], acao: 'planilha.editar' }),
  /* v0.6.135 (0.7.3e): Selecionar Objetos, Painel de Seleção, Alinhar e Agrupar */
  C('editar.selecionarObjetos', 'Selecionar Objetos', 'n:selecionarObj', { sin: ['escolher várias formas', 'laço', 'selecionar imagens', 'escolher imagem atrás do texto'], chega: V6135, mods: ['docx'] }),
  C('objetos.painel', 'Painel de Seleção', 'n:painelSel', { sin: ['lista de formas', 'ocultar imagem', 'mostrar imagem', 'nome da forma', 'ordem das formas'], chega: V6135, mods: ['docx'] }),
  C('objetos.alinhar', 'Alinhar', 'n:alinharObj', { sin: ['alinhar formas', 'distribuir', 'centralizar imagem', 'alinhar à página'], chega: V6135, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('objetos.agrupar', 'Agrupar', 'n:agruparObj', { sin: ['juntar formas', 'desagrupar', 'grupo'], chega: V6135, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  /* v0.6.134 (0.7.3d): Inserir › Formas e Caixa de Texto; aba Formato da Forma */
  C('inserir.formaDoc', 'Formas', 'n:formasDoc', { sin: ['desenhar forma', 'retângulo', 'círculo', 'seta', 'linha', 'fluxograma', 'estrela', 'balão', 'texto explicativo'], chega: V6134, mods: ['docx'], acao: 'planilha.editar' }),
  C('inserir.caixaTexto', 'Caixa de Texto', 'n:caixaTexto', { sin: ['quadro de texto', 'citação', 'destaque', 'barra lateral', 'caixa de aviso'], chega: V6134, mods: ['docx', 'planilha'], acao: 'planilha.editar' }),
  C('formaDoc.trocar', 'Alterar Forma', 'n:alterarForma', { sin: ['trocar forma', 'mudar o formato da forma'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.estilo', 'Estilos de Forma', 'n:estiloForma', { sin: ['cor da forma', 'estilo da forma'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.gradiente', 'Gradiente', 'n:balde', { sin: ['degradê', 'degrade', 'preenchimento gradiente', 'cor que vai clareando'], chega: V6158, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.sombra', 'Sombra da Forma', 'n:efeitosForma', { sin: ['efeitos de forma', 'sombra externa', 'sombra interna'], chega: V6158, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.brilho', 'Brilho da Forma', 'n:efeitosForma', { sin: ['brilho em volta', 'aura', 'glow'], chega: V6158, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.bisel', 'Bisel', 'n:efeitosForma', { sin: ['relevo nas bordas', 'efeito 3d', 'chanfro'], chega: V6158, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.preenchimento', 'Preenchimento da Forma', 'n:balde', { sin: ['cor de fundo da forma', 'sem preenchimento'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.contorno', 'Contorno da Forma', 'n:contornoForma', { sin: ['cor da linha', 'borda da forma', 'sem contorno'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.espessura', 'Espessura do Contorno', 'n:espessura', { sin: ['grossura da linha', 'linha grossa'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.traco', 'Traços do Contorno', 'n:tracos', { sin: ['linha tracejada', 'linha pontilhada'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.setas', 'Setas', 'n:setasLinha', { sin: ['ponta de seta', 'seta na linha'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.direcao', 'Direção do Texto', 'n:direcaoTexto', { sin: ['texto em pé', 'girar o texto da caixa'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.alinharTexto', 'Alinhar Texto', 'n:alinharCel', { sin: ['texto no meio da caixa', 'texto embaixo da forma'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.editarTexto', 'Editar Texto', 'n:editarTextoForma', { sin: ['escrever na forma', 'texto dentro da caixa'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  C('formaDoc.painel', 'Formatar Forma', 'n:painelForma', { sin: ['painel formatar forma', 'margens da caixa de texto', 'transparência da forma'], chega: V6134, mods: ['docx'], acao: 'planilha.editar', soForma: true }),
  /* v0.6.133 (0.7.3c): Formato da Imagem › Ajustar, Estilos, Organizar e Tamanho; Layout › Organizar */
  C('imagemDoc.correcoes', 'Correções', 'n:correcoes', { sin: ['brilho', 'contraste', 'clarear imagem', 'escurecer imagem'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.artistico', 'Efeitos Artísticos', 'n:artisticos', { sin: ['efeito de lápis', 'aquarela', 'desfocar imagem', 'mosaico', 'esboço', 'granulado', 'fotocópia', 'efeito de pintura'], chega: V6158, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.cor', 'Cor', 'n:corImagem', { sin: ['tons de cinza', 'preto e branco', 'desbotar', 'recolorir'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.transparencia', 'Transparência', 'n:transparencia', { sin: ['imagem transparente', 'opacidade'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.compactar', 'Compactar Imagens', 'n:compactar', { sin: ['diminuir o arquivo', 'reduzir imagem', 'resolução da imagem', 'arquivo pesado'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.estilo', 'Estilos de Imagem', 'n:estiloImagem', { sin: ['moldura', 'sombra na imagem', 'imagem redonda', 'cantos arredondados'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.borda', 'Borda da Imagem', 'n:bordaImagem', { sin: ['contorno da imagem', 'moldura da imagem'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.posicao', 'Posição', 'n:posicaoObj', { sin: ['posição da imagem', 'imagem no canto', 'centralizar imagem na página'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.quebra', 'Quebra de Texto Automática', 'n:quebraTexto', { sin: ['texto em volta da imagem', 'atrás do texto', 'na frente do texto', 'imagem flutuante', 'quadrado'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.avancar', 'Avançar', 'n:avancar', { sin: ['trazer para a frente', 'ordem da imagem', 'por cima'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.recuar', 'Recuar', 'n:recuar', { sin: ['enviar para trás', 'ordem da imagem', 'por baixo'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.girar', 'Girar', 'n:girarObj', { sin: ['rodar imagem', 'virar imagem', 'espelhar', 'inverter imagem'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.cortar', 'Cortar', 'n:cortar', { sin: ['recortar imagem', 'aparar imagem', 'tirar a borda da foto'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('imagemDoc.layout', 'Mais Opções de Layout', 'n:posicaoObj', { sin: ['posição exata da imagem', 'distância do texto', 'rotação da imagem'], chega: V6133, mods: ['docx'], acao: 'planilha.editar', soImagem: true }),
  C('inserir.simbolo', 'Símbolo', 'n:simbolo', { sin: ['grau', 'caractere especial', 'mais ou menos', 'seta', 'ômega', 'travessão'], chega: V6132, mods: ['docx', 'planilha'], acao: 'planilha.editar' }), /* v0.6.132 */
  C('inserir.maisSimbolos', 'Mais Símbolos', 'n:simbolo', { sin: ['espaço não separável', 'hífen não separável', 'hífen opcional', 'caracteres especiais'], chega: V6132, mods: ['docx'], acao: 'planilha.editar' }),
  C('inserir.dataHora', 'Data e Hora', 'n:dataHora', { sin: ['data de hoje', 'hora', 'data atual', 'data automática'], chega: V6132, mods: ['docx'], acao: 'planilha.editar' }),
  C('imagemDoc.alterar', 'Alterar Imagem', 'n:trocarImagem', { sin: ['trocar imagem', 'trocar foto', 'substituir imagem'], chega: V6131, mods: ['docx'], acao: 'planilha.editar' }), /* v0.6.131 */
  C('imagemDoc.redefinir', 'Redefinir Imagem e Tamanho', 'n:redefinirImagem', { sin: ['tamanho original da imagem', 'voltar a imagem'], chega: V6131, mods: ['docx'], acao: 'planilha.editar' }),
  C('imagemDoc.textoAlt', 'Texto Alternativo', 'n:textoAlt', { sin: ['descrição da imagem', 'acessibilidade', 'leitor de tela'], chega: V6131, mods: ['docx'], acao: 'planilha.editar' }),
  C('imagemDoc.altura', 'Altura da Imagem', 'imagem', { sin: ['tamanho da imagem'], chega: V6131, mods: ['docx'], acao: 'planilha.editar' }),
  C('imagemDoc.largura', 'Largura da Imagem', 'imagem', { sin: ['tamanho da imagem'], chega: V6131, mods: ['docx'], acao: 'planilha.editar' }),
  C('design.marca', "Marca D'água", 'n:marcaDagua', { sin: ['marca d agua', 'marca dágua', 'cópia não controlada', 'obsoleto', 'rascunho', 'confidencial', 'carimbo no fundo'], chega: V6130, mods: ['docx'], acao: 'planilha.editar' }), /* v0.6.130 */
  C('design.marcaPersonalizada', "Marca D'água Personalizada", 'n:marcaDagua', { sin: ['marca d agua com imagem', 'logotipo no fundo', 'marca d agua com texto'], chega: V6130, mods: ['docx'], acao: 'planilha.editar' }),
  C('design.removerMarca', "Remover Marca D'água", 'n:marcaDagua', { sin: ['tirar marca d agua', 'apagar marca d agua'], chega: V6130, mods: ['docx'], acao: 'planilha.editar' }),
  C('cabecalho.paresImpares', 'Páginas Pares e Ímpares Diferentes', 'n:paresImpares', { sin: ['frente e verso', 'página par', 'página ímpar', 'número espelhado'], chega: V6129, mods: ['docx'], acao: 'planilha.editar' }), /* v0.6.129 */
  C('inserir.formatarNumeros', 'Formatar Números de Página', 'n:numeroPagina', { sin: ['algarismo romano', 'começar a numeração em', 'numeração das páginas'], chega: V6128, mods: ['docx'], acao: 'planilha.editar' }),
  C('cabecalho.distRod', 'Distância do Rodapé', 'n:rodape', { sin: ['altura do rodapé', 'margem do rodapé'], chega: V6126, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.desenhar', 'Desenhar Tabela', 'tabela', { sin: ['lápis', 'desenhar tabela', 'dividir célula com traço'], chega: V6125, mods: ['docx'], acao: 'planilha.editar' }), /* v0.6.125 */
  C('tabelaDoc.borracha', 'Borracha', 'tabela', { sin: ['apagar linha da tabela', 'juntar células', 'borracha'], chega: V6125, mods: ['docx'], acao: 'planilha.editar' }),
  C('inserir.tabelaRapida', 'Tabelas Rápidas', 'tabela', { sin: ['tabela pronta', 'modelo de tabela', 'calendário', 'lista de verificação', 'checklist'], chega: V624, mods: ['docx'], acao: 'planilha.editar' }), /* v0.6.124 */
  C('tabelaDoc.pincel', 'Pincel de Bordas', 'tabela', { sin: ['pincel', 'pintar bordas', 'desenhar borda'], chega: V623, mods: ['docx'], acao: 'planilha.editar' }), /* v0.6.123 */
  C('tabelaDoc.linhasGrade', 'Exibir Linhas de Grade', 'tabela', { sin: ['linhas de grade', 'grade da tabela', 'tabela sem borda'], chega: V623, mods: ['docx'] }),
  C('tabelaDoc.estiloCaneta', 'Estilo da Caneta', 'tabela', { sin: ['borda tracejada', 'borda dupla', 'borda pontilhada'], chega: V623, mods: ['docx'] }),
  C('tabelaDoc.espessura', 'Espessura da Caneta', 'tabela', { sin: ['grossura da borda', 'borda grossa'], chega: V623, mods: ['docx'] }),
  C('tabelaDoc.corCaneta', 'Cor da Caneta', 'tabela', { sin: ['cor da borda'], chega: V623, mods: ['docx'] }),
  C('tabelaDoc.propriedades', 'Propriedades da Tabela', 'tabela', { sin: ['propriedades', 'alinhar tabela', 'centralizar tabela', 'texto alternativo', 'quebra de linha entre páginas'], chega: V622, mods: ['docx'], acao: 'planilha.editar' }), /* v0.6.122 */
  C('tabelaDoc.classificar', 'Classificar', 'classificar', { sin: ['ordenar tabela', 'ordem alfabética', 'classificar tabela'], chega: V620, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.converterTexto', 'Converter em Texto', 'tabela', { sin: ['tabela em texto', 'tirar a tabela', 'desfazer tabela'], chega: V620, mods: ['docx'], acao: 'planilha.editar' }),
  C('inserir.textoEmTabela', 'Converter Texto em Tabela', 'tabela', { sin: ['texto em tabela', 'transformar em tabela'], chega: V620, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.alinhar', 'Alinhamento na célula', 'tabela', { sin: ['centralizar na célula', 'alinhar no meio da célula', 'texto no meio da célula'], chega: V619, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.direcao', 'Direção do Texto', 'tabela', { sin: ['texto em pé', 'texto vertical', 'girar texto'], chega: V619, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.margens', 'Margens da Célula', 'tabela', { sin: ['espaço dentro da célula', 'margem da célula'], chega: V619, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.autoajuste', 'AutoAjuste', 'tabela', { sin: ['ajustar ao conteúdo', 'ajustar à janela', 'largura fixa'], chega: V619, mods: ['docx'], acao: 'planilha.editar' }),
  C('tabelaDoc.dividirTabela', 'Dividir Tabela', 'tabela', { sin: ['partir tabela', 'separar tabela', 'duas tabelas'], chega: V615, mods: ['docx'], acao: 'planilha.editar' }),
  C('inserir.imagem', 'Imagem', 'imagem', { sin: ['foto', 'figura', 'logotipo', 'logo'], chega: porModulo(V61, V6131, null), acao: 'quadro.editar' }), /* v0.6.131: no Documento também */
  /* v0.6.19 (Tabelas vivas): aba contextual "Design da Tabela" (aparece com a célula dentro de uma tabela) */
  C('tabela.nome', 'Nome da tabela', 'renomear', { sin: ['renomear tabela', 'mudar nome da tabela'], mods: ['planilha'], ed: true }),
  C('tabela.redimensionar', 'Redimensionar tabela', 'tabela', { sin: ['aumentar tabela', 'mudar tamanho da tabela', 'esticar tabela'], mods: ['planilha'], ed: true }),
  C('tabela.converter', 'Converter em intervalo', 'tabela', { sin: ['desfazer tabela', 'tirar tabela', 'virar células comuns'], mods: ['planilha'], ed: true }),
  C('tabela.totais', 'Linha de totais', 'soma', { sin: ['total da tabela', 'somar tabela', 'subtotal'], mods: ['planilha'], ed: true }),
  C('tabela.totalColuna', 'Total da coluna', 'soma', { sin: ['média da coluna', 'contagem da coluna', 'função do total'], mods: ['planilha'], ed: true }),
  C('tabela.listras', 'Linhas em tiras', 'tabela', { sin: ['linhas alternadas', 'zebrado', 'listras'], mods: ['planilha'], ed: true }),
  C('tabela.listrasCol', 'Colunas em tiras', 'tabela', { sin: ['colunas alternadas'], mods: ['planilha'], ed: true }),
  C('tabela.primeira', 'Primeira coluna', 'tabela', { sin: ['destacar primeira coluna'], mods: ['planilha'], ed: true }),
  C('tabela.ultima', 'Última coluna', 'tabela', { sin: ['destacar última coluna'], mods: ['planilha'], ed: true }),
  C('tabela.filtro', 'Botão de filtro', 'filtro', { sin: ['setas da tabela', 'filtro da tabela'], mods: ['planilha'], ed: true }),
  C('tabela.estilos', 'Estilos de tabela', 'tabela', { sin: ['cor da tabela', 'mudar estilo da tabela', 'galeria de tabela'], mods: ['planilha'], ed: true }),
  /* v0.6.3: aba contextual "Gráfico" (aparece quando um gráfico está selecionado) */
  C('grafico.editar', 'Editar gráfico', 'grafico', { sin: ['mudar gráfico', 'dados do gráfico', 'tipo de gráfico'], mods: ['planilha'], ed: true }),
  C('grafico.estilo', 'Estilo rápido', 'grafico', { sin: ['estilo do gráfico', 'layout do gráfico', 'visual do gráfico'], mods: ['planilha'], ed: true }),
  C('grafico.cores', 'Cores do gráfico', 'grafico', { sin: ['paleta do gráfico', 'cores das barras'], mods: ['planilha'], ed: true }),
  C('grafico.semaforo', 'Semáforo', 'grafico', { sin: ['verde amarelo vermelho', 'meta do gráfico', 'qualidade'], mods: ['planilha'], ed: true }),
  C('grafico.excluir', 'Excluir gráfico', 'lixeira', { sin: ['apagar gráfico', 'remover gráfico'], mods: ['planilha'], ed: true }),
  /* v0.6.7: aba Gráfico */
  C('grafico.imagem', 'Baixar imagem do gráfico', 'baixar', { sin: ['exportar gráfico', 'png do gráfico', 'salvar gráfico como imagem', 'figura do gráfico'], mods: ['planilha'] }),
  C('grafico.duplicar', 'Duplicar gráfico', 'copiar', { sin: ['copiar gráfico', 'clonar gráfico', 'gráfico igual'], mods: ['planilha'], ed: true }),
  C('grafico.modelo', 'Guardar estilo como modelo', 'grafico', { sin: ['modelo de gráfico', 'meu estilo', 'salvar estilo do gráfico', 'reaproveitar formatação'], mods: ['planilha'], ed: true }),
  C('grafico.erro', 'Barras de erro', 'grafico', { sin: ['margem de erro', 'desvio padrão no gráfico', 'incerteza', 'barras de erro'], mods: ['planilha'], ed: true }),
  /* v0.6.7: Painel */
  C('inserir.painel', 'Painel', 'painel', { sin: ['dashboard', 'novo painel', 'painel de indicadores', 'quadro de gráficos', 'indicadores', 'kpi'], mods: ['planilha'], ed: true }),
  C('painel.grafico', 'Gráfico no painel', 'grafico', { sin: ['pôr gráfico no painel', 'adicionar gráfico ao painel'], mods: ['planilha'], ed: true }),
  C('painel.numero', 'Número grande', 'grafico', { sin: ['cartão', 'indicador', 'kpi', 'número do painel', 'total grande'], mods: ['planilha'], ed: true }),
  C('painel.texto', 'Texto no painel', 'texto', { sin: ['título do painel', 'observação no painel'], mods: ['planilha'], ed: true }),
  C('painel.tabela', 'Tabela no painel', 'tabela', { sin: ['pedaço da planilha no painel', 'células no painel'], mods: ['planilha'], ed: true }),
  C('painel.arrumar', 'Arrumar o painel', 'grade', { sin: ['alinhar peças', 'organizar painel', 'tirar buracos'], mods: ['planilha'], ed: true }),
  C('painel.mudar', 'Mudar a peça', 'renomear', { sin: ['editar peça', 'mudar número', 'mudar texto'], mods: ['planilha'], ed: true }),
  C('painel.excluir', 'Excluir a peça', 'lixeira', { sin: ['apagar peça', 'tirar do painel'], mods: ['planilha'], ed: true }),
  C('painel.pdf', 'PDF do painel', 'pdf', { sin: ['imprimir painel', 'baixar painel', 'pdf de uma página'], mods: ['planilha'] }),
  C('inserir.grafico', 'Gráfico', 'grafico', { sin: ['inserir gráfico', 'novo gráfico', 'velocímetro', 'chart', 'colunas', 'pizza', 'barras', 'linhas', 'dashboard', 'colocar gráfico no documento'], chega: porModulo(V6, V6136, 'v0.6.186') }), /* v0.6.136: no Documento também; v0.6.186: no Quadro */
  C('inserir.link', 'Link', 'link', { sin: ['hiperlink', 'endereço', 'ir para aba'], chega: porModulo(V61, V607, null), acao: 'quadro.editar' }),
  C('inserir.tirarLink', 'Tirar o link', 'lixeira', { sin: ['remover link', 'remover hiperlink', 'apagar link', 'desfazer link'], mods: ['planilha'], ed: true }),
  C('inserir.formas', 'Forma', 'forma', { sin: ['formas', 'seta', 'retângulo', 'caixa de texto', 'painel', 'desenho', 'shape', 'círculo', 'balão'], chega: V61, mods: ['planilha'] }),
  C('inserir.botao', 'Botão que leva a outra aba', 'botao', { sin: ['botão', 'navegação', 'macro', 'atalho de aba'], chega: V61, mods: ['planilha'] }),
  C('inserir.foto', 'Foto na célula', 'foto', { sin: ['evidência', 'câmera', 'imagem na célula', 'colocar na célula'], chega: 'v0.6.232', mods: ['planilha'] }),
  C('inserir.status', 'Coluna de status', 'status', { sin: ['ok não ok', 'situação'], chega: V61, mods: ['planilha'] }),
  C('inserir.campo', 'Campo do formulário', 'campo', { sin: ['campo travado', 'preencher'], chega: V7, mods: ['docx'] }),
  C('inserir.checklist', 'Checklist', 'validacao', { sin: ['lista de verificação', 'caixa de marcar'], chega: V7, mods: ['docx'] }),
  C('inserir.assinatura', 'Assinatura', 'assinatura', { sin: ['assinar', 'aprovar', 'rubrica', 'linha de assinatura', 'visto'], chega: porModulo(null, V6132, null), mods: ['planilha', 'docx', 'postits'], acao: 'quadro.editar' }), /* v0.6.132: Linha de Assinatura do Documento */
  C('inserir.postit', 'Post-it', 'postit', { sin: ['nota adesiva', 'cartão', 'adicionar post-it'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.forma', 'Formas', 'forma', { sin: ['retângulo', 'losango', 'decisão', 'fluxograma', 'círculo'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.processo', 'Forma: atividade (etapa)', 'processo', { sin: ['retângulo', 'etapa', 'processo', 'atividade', 'fluxograma'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.decisao', 'Forma: decisão (sim/não)', 'decisao', { sin: ['losango', 'pergunta', 'condição', 'fluxograma'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.inicio', 'Forma: início ou fim', 'inicio', { sin: ['oval', 'terminal', 'começo', 'fluxograma'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.dados', 'Forma: entrada/saída', 'dados', { sin: ['paralelogramo', 'registro', 'dados', 'documento', 'fluxograma'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.seta', 'Seta', 'seta', { sin: ['conector', 'ligação', 'linha', 'ligar'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.proximo', 'Próximo passo (já ligado)', 'conector', { sin: ['adicionar etapa', 'mais', 'continuar fluxo'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.irmao', 'Cartão irmão (mesmo cartão de cima)', 'irmao', { sin: ['irmão', 'mapa mental', 'mesmo nível', 'ramo ao lado'], mods: ['postits'], acao: 'quadro.editar' }), /* v0.6.71 (Q1, F516) */
  C('inserir.pagina', 'Página do quadro', 'pagina', { sin: ['folha', 'dividir o quadro', 'página do pdf', 'moldura'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.legenda', 'Legenda do fluxograma', 'legenda', { sin: ['significado das formas', 'chave', 'símbolos'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.modelo', 'Modelo de quadro da qualidade', 'modelo', { sin: ['rnc', 'ishikawa', '5w2h', 'gut', 'pdca', 'modelo pronto', 'mapa mental', 'linha do tempo'], mods: ['postits'], acao: 'quadro.editar' }),
  C('inserir.texto', 'Texto solto', 'texto', { sin: ['caixa de texto', 'título do quadro'], mods: ['postits'], acao: 'quadro.editar' }),

  C('formula.inserir', 'Inserir Função', 'funcao', { sin: ['fórmula', 'função', 'calcular', 'fx'], chega: V4, mods: ['planilha'] }),
  C('formula.autosoma', 'AutoSoma', 'soma', { sin: ['somar', 'total', 'soma'], chega: V4, mods: ['planilha'] }),
  C('formula.explicar', 'Explicar esta conta', 'explicar', { sin: ['entender fórmula', 'por que deu erro', 'erro na fórmula', 'avaliar fórmula'], chega: 'v0.4.3', mods: ['planilha'] }),
  C('formula.fluxo', 'Desenhar a conta (fluxograma)', 'fluxoConta', { sin: ['fluxograma da conta', 'de onde vem', 'mapa da fórmula', 'diagrama'], chega: 'v0.4.3', mods: ['planilha'] }),
  C('formula.problemas', 'Verificação da planilha', 'lampada', { sin: ['verificação de erros', 'erros', 'pendências', 'verificar planilha', 'revisar', 'assistente'], chega: 'v0.4.3', mods: ['planilha'] }),
  C('formula.montar', 'Montar a conta por pergunta', 'pergunta', { sin: ['receita', 'como faço', 'contar quantos', 'somar quando', 'quero calcular', 'assistente de fórmula'], chega: 'v0.4.3', mods: ['planilha'], acao: 'planilha.editar' }),
  C('formula.origem', 'De onde vem / quem usa esta célula', 'origem', { sin: ['rastrear precedentes', 'dependentes', 'referências', 'quem usa', 'para onde vai'], chega: V4, mods: ['planilha'] }),
  C('formula.nome', 'Definir Nome', 'renomear', { sin: ['definir nome', 'nome definido', 'meta', 'gerenciador de nomes', 'apelido da célula'], chega: V4, mods: ['planilha'], acao: 'planilha.editar' }),
  C('formula.nomes', 'Gerenciador de Nomes', 'lista', { sin: ['gerenciador de nomes', 'renomear nome', 'nomes definidos'], chega: V4, mods: ['planilha'] }),

  C('dados.classificar', 'Classificar', 'classificar', { sin: ['ordenar', 'a-z', 'organizar'], chega: V61, mods: ['planilha'] }),
  C('dados.filtrar', 'Filtrar', 'filtro', { sin: ['filtro', 'mostrar só'], chega: V61, mods: ['planilha'] }),
  C('dados.reaplicar', 'Reaplicar filtro', 'filtro', { sin: ['atualizar filtro', 'refazer filtro'], chega: V61, mods: ['planilha'] }),
  C('dados.validacao', 'Validação de dados', 'validacao', { sin: ['lista suspensa', 'limite de valor', 'regra de entrada'], chega: V51, mods: ['planilha'], acao: 'planilha.editar' }),
  C('dados.duplicados', 'Remover duplicados', 'dupl', { sin: ['repetidos'], chega: V61, mods: ['planilha'] }),
  /* v0.6.21 parte 3 (R25): Classificar de A a Z e de Z a A, e Limpar (tira os critérios e deixa o filtro), como no Excel */
  C('dados.az', 'Classificar de A a Z', 'classificar', { sin: ['ordem crescente', 'menor para o maior', 'alfabética'], chega: V61, mods: ['planilha'] }),
  C('dados.za', 'Classificar de Z a A', 'classificar', { sin: ['ordem decrescente', 'maior para o menor'], chega: V61, mods: ['planilha'] }),
  C('dados.limparFiltro', 'Limpar filtro', 'filtro', { sin: ['tirar critério', 'mostrar todas as linhas', 'limpar'], chega: V61, mods: ['planilha'] }),
  /* v0.6.25 (ideias do Grok aprovadas em 18/11): circular dados inválidos, estatística descritiva e amostragem */
  C('dados.textoColunas', 'Texto para colunas', 'n:textoColunas', { sin: ['separar colunas', 'dividir texto', 'quebrar coluna', 'separador', 'ponto e vírgula', 'largura fixa', 'split'], chega: V625, mods: ['planilha'], acao: 'planilha.editar' }),
  C('dados.agrupar', 'Agrupar', 'n:agrupar', { sin: ['agrupar linhas', 'agrupar colunas', 'estrutura de tópicos', 'tópicos', 'recolher', 'outline'], atalho: 'Shift+Alt+→', chega: V625, mods: ['planilha'], acao: 'planilha.editar' }),
  C('dados.desagrupar', 'Desagrupar', 'n:desagrupar', { sin: ['desagrupar linhas', 'tirar grupo'], atalho: 'Shift+Alt+←', chega: V625, mods: ['planilha'], acao: 'planilha.editar' }),
  C('dados.subtotal', 'Subtotal', 'n:subtotal', { sin: ['subtotais', 'total por grupo', 'somar por categoria', 'total geral', 'soma por fruta'], chega: V625, mods: ['planilha'], acao: 'planilha.editar' }),
  C('inserir.segmentacao', 'Segmentação de dados', 'n:segmentacao', { sin: ['segmentação', 'slicer', 'botões de filtro', 'filtro com botões', 'painel de filtro'], chega: V625, mods: ['planilha'], acao: 'planilha.editar' }),
  C('dados.mostrarDetalhe', 'Mostrar detalhe', 'n:mostrarDetalhe', { sin: ['expandir grupo', 'abrir grupo'], chega: V625, mods: ['planilha'], acao: 'planilha.editar' }),
  C('dados.ocultarDetalhe', 'Ocultar detalhe', 'n:ocultarDetalhe', { sin: ['recolher grupo', 'fechar grupo'], chega: V625, mods: ['planilha'], acao: 'planilha.editar' }),
  C('dados.limparEstrutura', 'Limpar estrutura de tópicos', 'n:limparEstrutura', { sin: ['tirar todos os grupos', 'remover agrupamento'], chega: V625, mods: ['planilha'], acao: 'planilha.editar' }),
  C('dados.circular', 'Circular dados inválidos', 'validacao', { sin: ['marcar inválidos', 'fora da validação', 'valores errados', 'círculo vermelho'], chega: V625, mods: ['planilha'] }),
  C('dados.limparCirculos', 'Limpar círculos de validação', 'validacao', { sin: ['tirar círculos', 'apagar círculos'], chega: V625, mods: ['planilha'] }),
  C('dados.estatistica', 'Estatística descritiva', 'grafico', { sin: ['média', 'desvio padrão', 'resumo estatístico', 'análise de dados', 'coeficiente de variação'], chega: V625, mods: ['planilha'], acao: 'planilha.editar' }),
  C('dados.amostra', 'Amostragem', 'lista', { sin: ['sortear linhas', 'amostra aleatória', 'sorteio', 'inspeção por amostra'], chega: V625, mods: ['planilha'], acao: 'planilha.editar' }),
  C('dados.dinamica', 'Tabela dinâmica', 'tabela', { sin: ['pivot', 'resumo', 'agrupar', 'resumir', 'cruzar dados', 'total por'], mods: ['planilha'], acao: 'planilha.editar' }),

  C('revisao.ortografia', 'Ortografia e Gramática', 'ortografia', { sin: ['corretor', 'erros de escrita', 'ortografia', 'gramática', 'verificar ortografia'], chega: porModulo(V61, V6146, null) }), /* v0.6.146: no Documento, o painel Editor */
  C('revisao.editor', 'Editor', 'n:editorRev', { sin: ['sugestões de escrita', 'revisar texto', 'corrigir texto'], chega: V6146, mods: ['docx'] }),
  C('revisao.sinonimos', 'Dicionário de Sinônimos', 'n:sinonimos', { sin: ['sinônimo', 'outra palavra', 'thesaurus', 'palavra parecida'], chega: V6146, mods: ['docx'] }),
  C('revisao.contarPalavras', 'Contar Palavras', 'n:contarPalavras', { sin: ['número de palavras', 'quantas palavras', 'caracteres', 'estatísticas'], chega: V6146, mods: ['docx'] }),
  C('revisao.autocorrecao', 'Opções de AutoCorreção', 'n:autocorrecao', { sin: ['correção automática', 'substituir ao digitar', 'maiúscula automática'], chega: V6146, mods: ['docx'] }),
  C('revisao.idioma', 'Definir Idioma de Revisão', 'n:idioma', { sin: ['idioma', 'língua do texto', 'não verificar ortografia', 'inglês', 'espanhol'], chega: V6146, mods: ['docx'] }),
  C('revisao.controlar', 'Controlar Alterações', 'revisao', { sin: ['marcas de revisão', 'controlar mudanças', 'rastrear alterações'], chega: V6145, mods: ['docx'] }), /* v0.6.145 */
  C('revisao.exibir', 'Exibir para Revisão', 'n:exibirRev', { sin: ['marcação simples', 'todas as marcações', 'sem marcação', 'original', 'ver alterações'], chega: V6145, mods: ['docx'] }), /* v0.6.145 (0.7.5b) */
  C('revisao.mostrarInsercoes', 'Inserções e Exclusões', 'n:mostrarMarc', { sin: ['mostrar alterações', 'ver o que mudou'], chega: V6145, mods: ['docx'] }),
  C('revisao.mostrarFormatacao', 'Formatação', 'n:mostrarMarc', { sin: ['mostrar formatação controlada'], chega: V6145, mods: ['docx'] }),
  C('revisao.painel', 'Painel de Revisão', 'n:painelRev', { sin: ['lista de alterações', 'revisões', 'resumo das alterações'], chega: V6145, mods: ['docx'] }),
  C('revisao.opcoes', 'Opções de Controle de Alterações', 'n:opcoesRev', { sin: ['nome de usuário', 'como mostrar alterações'], chega: V6145, mods: ['docx'] }),
  C('revisao.aceitar', 'Aceitar e Avançar para a Próxima', 'n:aceitar', { sin: ['aceitar alteração', 'aprovar mudança'], chega: V6145, mods: ['docx'] }),
  C('revisao.aceitarEsta', 'Aceitar Esta Alteração', 'n:aceitar', { sin: ['aceitar só esta'], chega: V6145, mods: ['docx'] }),
  C('revisao.aceitarMostradas', 'Aceitar Todas as Alterações Mostradas', 'n:aceitar', { sin: ['aceitar as mostradas'], chega: V6145, mods: ['docx'] }),
  C('revisao.aceitarTodas', 'Aceitar Todas as Alterações', 'n:aceitar', { sin: ['aceitar tudo', 'aprovar todas as mudanças'], chega: V6145, mods: ['docx'] }),
  C('revisao.aceitarTodasParar', 'Aceitar Todas as Alterações e Parar o Controle', 'n:aceitar', { sin: ['aceitar tudo e desligar controle'], chega: V6145, mods: ['docx'] }),
  C('revisao.rejeitar', 'Rejeitar e Avançar para a Próxima', 'n:rejeitar', { sin: ['rejeitar alteração', 'recusar mudança', 'desfazer alteração'], chega: V6145, mods: ['docx'] }),
  C('revisao.rejeitarEsta', 'Rejeitar Esta Alteração', 'n:rejeitar', { sin: ['rejeitar só esta'], chega: V6145, mods: ['docx'] }),
  C('revisao.rejeitarMostradas', 'Rejeitar Todas as Alterações Mostradas', 'n:rejeitar', { sin: ['rejeitar as mostradas'], chega: V6145, mods: ['docx'] }),
  C('revisao.rejeitarTodas', 'Rejeitar Todas as Alterações', 'n:rejeitar', { sin: ['rejeitar tudo', 'recusar todas as mudanças'], chega: V6145, mods: ['docx'] }),
  C('revisao.rejeitarTodasParar', 'Rejeitar Todas as Alterações e Parar o Controle', 'n:rejeitar', { sin: ['rejeitar tudo e desligar controle'], chega: V6145, mods: ['docx'] }),
  C('revisao.alteracaoAnterior', 'Alteração Anterior', 'n:altAnterior', { sin: ['voltar alteração', 'mudança de cima'], chega: V6145, mods: ['docx'] }),
  C('revisao.alteracaoProxima', 'Próxima Alteração', 'n:altProxima', { sin: ['seguinte alteração', 'mudança de baixo'], chega: V6145, mods: ['docx'] }),
  C('revisao.concluir', 'Concluir revisão', 'assinatura', { sin: ['nova revisão', 'mandar para aprovação'], chega: V7, mods: ['docx'], acao: 'revisao.concluir' }),
  C('revisao.compararPlanilha', 'Comparar planilhas', 'n:compararDoc', { sin: ['diferença entre planilhas', 'o que mudou', 'comparar versões', 'duas planilhas'], chega: 'v0.6.283', mods: ['planilha'] }), C('revisao.comparar', 'Comparar', 'comparar', { sin: ['diferença entre versões', 'o que mudou', 'comparar documentos', 'comparar revisões'], chega: V6147, mods: ['docx'] }), /* v0.6.147 (0.7.5d) */
  C('revisao.combinar', 'Combinar', 'n:combinarDoc', { sin: ['juntar revisões', 'combinar documentos', 'juntar alterações de duas pessoas'], chega: V6147, mods: ['docx'] }),
  C('arquivo.historicoVersoes', 'Histórico de Versões', 'historico', { sin: ['versões salvas', 'versão anterior', 'restaurar versão', 'histórico'], chega: V6147, mods: ['docx'] }),
  C('arquivo.imprimirMarcacoes', 'Imprimir Marcações', 'n:imprimirMarc', { sin: ['imprimir com alterações', 'imprimir comentários', 'imprimir sem marcas'], chega: V6147, mods: ['docx'] }),
  C('referencias.nota', 'Inserir Nota de Rodapé', 'n:notaRodape', { sin: ['nota de rodapé', 'rodapé', 'nota', 'citação no pé da página', 'footnote'], chega: V6148, mods: ['docx'] }),
  C('referencias.notaFim', 'Inserir Nota de Fim', 'n:notaFim', { sin: ['nota de fim', 'nota no final', 'endnote', 'notas finais'], chega: V6148, mods: ['docx'] }),
  C('referencias.proximaNota', 'Próxima Nota de Rodapé', 'n:proximaNota', { sin: ['ir para nota', 'próxima nota', 'navegar notas'], chega: V6148, mods: ['docx'] }),
  C('referencias.notaAnterior', 'Nota de Rodapé Anterior', 'n:notaAnterior', { sin: ['nota anterior', 'voltar nota'], chega: V6148, mods: ['docx'] }),
  C('referencias.proximaNotaFim', 'Próxima Nota de Fim', 'n:proximaNota', { sin: ['próxima nota final'], chega: V6148, mods: ['docx'] }),
  C('referencias.notaFimAnterior', 'Nota de Fim Anterior', 'n:notaAnterior', { sin: ['nota final anterior'], chega: V6148, mods: ['docx'] }),
  C('referencias.mostrarNotas', 'Mostrar Notas', 'n:mostrarNotas', { sin: ['ver notas', 'ir para a nota', 'editar nota'], chega: V6148, mods: ['docx'] }),
  C('referencias.opcoesNotas', 'Notas de Rodapé e Notas de Fim', 'n:opcoesNotas', { sin: ['formato das notas', 'numeração das notas', 'converter notas', 'opções de notas'], chega: V6148, mods: ['docx'] }),
  C('referencias.sumario1', 'Tabela Automática 1', 'n:sumarioDoc', { sin: ['sumário', 'índice', 'sumário automático', 'tabela de conteúdo', 'toc'], chega: V6148, mods: ['docx'] }),
  C('referencias.sumario2', 'Tabela Automática 2', 'n:sumarioDoc', { sin: ['sumário conteúdo', 'índice automático'], chega: V6148, mods: ['docx'] }),
  C('referencias.sumarioManual', 'Tabela Manual', 'n:sumarioManual', { sin: ['sumário manual', 'índice manual'], chega: V6148, mods: ['docx'] }),
  C('referencias.sumarioPersonalizado', 'Sumário Personalizado…', 'n:sumarioDoc', { sin: ['níveis do sumário', 'líder do sumário', 'personalizar sumário'], chega: V6148, mods: ['docx'] }),
  C('referencias.atualizarSumario', 'Atualizar Tabela', 'n:atualizarSumario', { sin: ['atualizar sumário', 'atualizar índice', 'atualizar números de página'], chega: V6148, mods: ['docx'] }),
  C('referencias.removerSumario', 'Remover Sumário', 'n:removerSumario', { sin: ['tirar sumário', 'apagar sumário'], chega: V6148, mods: ['docx'] }),
  C('referencias.addTexto0', 'Não Mostrar no Sumário', 'n:addTexto', { sin: ['tirar do sumário'], chega: V6148, mods: ['docx'] }),
  C('referencias.addTexto1', 'Nível 1', 'n:addTexto', { sin: ['título 1 no sumário'], chega: V6148, mods: ['docx'] }),
  C('referencias.addTexto2', 'Nível 2', 'n:addTexto', { sin: ['título 2 no sumário'], chega: V6148, mods: ['docx'] }),
  C('referencias.addTexto3', 'Nível 3', 'n:addTexto', { sin: ['título 3 no sumário'], chega: V6148, mods: ['docx'] }),
  C('referencias.legenda', 'Inserir Legenda', 'n:legendaDoc', { sin: ['legenda', 'figura', 'número da figura', 'legenda de tabela', 'caption'], chega: V6150, mods: ['docx'] }),
  C('referencias.indiceIlustracoes', 'Inserir Índice de Ilustrações', 'n:indiceIlustracoes', { sin: ['índice de figuras', 'lista de figuras', 'lista de tabelas', 'lista de ilustrações'], chega: V6150, mods: ['docx'] }),
  C('referencias.atualizarIndice', 'Atualizar Índice de Ilustrações', 'n:atualizarSumario', { sin: ['atualizar lista de figuras', 'atualizar índice de figuras'], chega: V6150, mods: ['docx'] }),
  C('referencias.referenciaCruzada', 'Referência Cruzada', 'n:referenciaCruzada', { sin: ['ver figura', 'referência', 'remissão', 'ver página', 'cross reference'], chega: V6150, mods: ['docx'] }),
  C('referencias.atualizarCampos', 'Atualizar Campos', 'n:atualizarSumario', { sin: ['F9', 'atualizar números', 'atualizar referências', 'atualizar legendas'], chega: V6150, mods: ['docx'] }),
  C('referencias.inserirCitacao', 'Inserir Citação', 'n:citacao', { sin: ['citação', 'citar', 'autor e ano', 'referência no texto'], chega: V6151, mods: ['docx'] }),
  C('referencias.novaFonte', 'Adicionar Nova Fonte', 'n:fonteBib', { sin: ['fonte', 'livro', 'artigo', 'cadastrar referência'], chega: V6151, mods: ['docx'] }),
  C('referencias.gerenciarFontes', 'Gerenciar Fontes', 'n:gerenciarFontes', { sin: ['lista mestra', 'fontes', 'referências bibliográficas'], chega: V6151, mods: ['docx'] }),
  C('referencias.estiloABNT', 'ABNT (NBR 6023)', 'n:estiloBib', { sin: ['estilo abnt', 'norma abnt', 'nbr 6023'], chega: V6151, mods: ['docx'] }),
  C('referencias.estiloAPA', 'APA (7ª edição)', 'n:estiloBib', { sin: ['estilo apa'], chega: V6151, mods: ['docx'] }),
  C('referencias.estiloVancouver', 'Vancouver', 'n:estiloBib', { sin: ['estilo vancouver', 'citação numerada'], chega: V6151, mods: ['docx'] }),
  C('referencias.referenciasBib', 'Referências (com título)', 'n:bibliografiaDoc', { sin: ['referências', 'lista de referências', 'bibliografia abnt'], chega: V6151, mods: ['docx'] }),
  C('referencias.bibliografia', 'Bibliografia (com título)', 'n:bibliografiaDoc', { sin: ['bibliografia'], chega: V6151, mods: ['docx'] }),
  C('referencias.inserirBibliografia', 'Inserir Bibliografia', 'n:bibliografiaDoc', { sin: ['bibliografia sem título'], chega: V6151, mods: ['docx'] }),
  C('referencias.atualizarBibliografia', 'Atualizar Citações e Bibliografia', 'n:atualizarSumario', { sin: ['atualizar bibliografia', 'atualizar citações'], chega: V6151, mods: ['docx'] }),
  C('inserir.campoWord', 'Campo', 'n:campoWord', { sin: ['campo', 'field', 'data automática', 'autor', 'número de páginas', 'código de campo'], chega: V6152, mods: ['docx'] }),
  C('tabelaDoc.formula', 'Fórmula', 'n:formulaTab', { sin: ['soma na tabela', 'somar coluna', 'média na tabela', '=SUM', 'conta na tabela'], chega: V6152, mods: ['docx'] }),
  C('referencias.marcarEntrada', 'Marcar Entrada', 'n:marcarEntrada', { sin: ['entrada de índice', 'índice remissivo', 'marcar palavra'], chega: V6152, mods: ['docx'] }),
  C('referencias.inserirIndice', 'Inserir Índice', 'n:indiceRem', { sin: ['índice remissivo', 'índice de palavras', 'index'], chega: V6152, mods: ['docx'] }),
  C('referencias.atualizarIndiceRem', 'Atualizar Índice', 'n:atualizarSumario', { sin: ['atualizar índice remissivo'], chega: V6152, mods: ['docx'] }),
  C('partes.galeria', 'Galeria de Partes Rápidas', 'n:partesRapidas', { sin: ['partes rápidas', 'blocos de construção', 'trechos guardados'], chega: V6152, mods: ['docx'] }),
  C('partes.autotexto', 'AutoTexto', 'n:partesRapidas', { sin: ['autotexto', 'texto automático'], chega: V6152, mods: ['docx'] }),
  C('partes.salvarSelecao', 'Salvar Seleção na Galeria de Partes Rápidas', 'n:partesRapidas', { sin: ['guardar trecho', 'salvar bloco'], chega: V6152, mods: ['docx'] }),
  C('inserir.textoArquivo', 'Texto de Arquivo', 'n:textoArquivo', { sin: ['inserir arquivo', 'juntar documento', 'texto de outro arquivo'], chega: V6152, mods: ['docx'] }),
  C('estilos.rapido', 'Estilo da Galeria', 'n:estilosDoc', { sin: ['citação', 'ênfase', 'forte', 'subtítulo', 'sem espaçamento', 'título do livro', 'referência intensa'], chega: V6156, mods: ['docx'] }),
  C('design.cores', 'Cores do Tema', 'n:coresTema', { sin: ['paleta do documento', 'cores do office'], chega: V6156, mods: ['docx'] }),
  C('design.fontes', 'Fontes do Tema', 'n:fontesTema', { sin: ['fonte dos títulos', 'fonte do corpo'], chega: V6156, mods: ['docx'] }),
  C('design.conjunto', 'Conjunto de Estilos', 'n:conjuntoEstilos', { sin: ['jeito dos títulos', 'estilo dos títulos'], chega: V6156, mods: ['docx'] }),
  C('design.espacamento', 'Espaçamento entre Parágrafos', 'n:espacoPar', { sin: ['espaço entre parágrafos', 'compacto', 'duplo', 'relaxado'], chega: V6156, mods: ['docx'] }),
  C('estilos.painel', 'Painel de Estilos', 'n:estilosDoc', { sin: ['Ctrl+Alt+Shift+S', 'lista de estilos', 'estilos do documento'], chega: V6156, mods: ['docx'] }),
  C('estilos.novo', 'Criar um Estilo', 'n:novoEstilo', { sin: ['novo estilo', 'estilo próprio'], chega: V6156, mods: ['docx'] }),
  C('estilos.modificar', 'Modificar Estilo', 'n:novoEstilo', { sin: ['mudar estilo', 'editar estilo'], chega: V6156, mods: ['docx'] }),
  C('estilos.atualizar', 'Atualizar Estilo para Corresponder à Seleção', 'n:atualizarEstilo', { sin: ['atualizar estilo', 'estilo igual à seleção'], chega: V6156, mods: ['docx'] }),
  C('estilos.gerenciar', 'Gerenciar Estilos', 'n:gerenciarEstilos', { sin: ['excluir estilo', 'organizar estilos'], chega: V6156, mods: ['docx'] }),
  C('estilos.aplicarJanela', 'Aplicar Estilos', 'n:estilosDoc', { sin: ['Ctrl+Shift+S', 'escolher estilo pelo nome'], chega: V6156, mods: ['docx'] }),
  C('design.padrao', 'Definir como Padrão', 'n:definirPadrao', { sin: ['padrão dos documentos novos', 'salvar estilo padrão'], chega: V6156, mods: ['docx'] }),
  C('design.bordasPagina', 'Bordas da Página', 'n:bordasPagina', { sin: ['moldura da página', 'borda da folha', 'contorno da página'], chega: V6156, mods: ['docx'] }),
  C('design.tema', 'Temas', 'n:temasDoc', { sin: ['tema', 'tema do office', 'cores e fontes'], chega: V6156, mods: ['docx'] }),
  C('design.corPagina', 'Cor da Página', 'n:corPagina', { sin: ['fundo da página', 'cor de fundo da folha'], chega: V6156, mods: ['docx'] }),
  C('arquivo.novoModelo', 'Novo a partir de Modelo', 'n:modelo', { sin: ['modelo', 'template', 'documento a partir de modelo', 'modelo de pop', 'modelo de ata'], chega: V6157, mods: ['docx'], acao: 'arquivo.criar' }),
  C('arquivo.salvarModelo', 'Salvar como Modelo', 'n:salvarModelo', { sin: ['guardar modelo', 'salvar template', 'virar modelo'], chega: V6157, mods: ['docx'] }),
  C('arquivo.modelosPessoais', 'Modelos Pessoais', 'n:modelo', { sin: ['meus modelos', 'modelos guardados', 'templates pessoais'], chega: V6157, mods: ['docx'], acao: 'arquivo.criar' }),
  C('inserir.folhaRosto', 'Folha de Rosto', 'n:folhaRosto', { sin: ['capa', 'página de rosto', 'capa do pop', 'capa do relatório', 'capa do laudo'], chega: V6157, mods: ['docx'] }),
  C('inserir.removerFolhaRosto', 'Remover Folha de Rosto', 'n:folhaRosto', { sin: ['tirar a capa', 'apagar folha de rosto'], chega: V6157, mods: ['docx'] }),
  C('pagina.numerosLinha', 'Números de Linha', 'n:numerosLinha', { sin: ['numerar linhas', 'número na margem', 'linhas numeradas'], chega: V6157, mods: ['docx'] }),
  C('pagina.opcoesNumerosLinha', 'Opções de Numeração de Linha', 'n:numerosLinha', { sin: ['intervalo de numeração', 'iniciar numeração de linha'], chega: V6157, mods: ['docx'] }),
  C('pagina.hifenizacao', 'Hifenização', 'n:hifenizacao', { sin: ['hífen', 'dividir palavras', 'separação de sílabas', 'hifenizar'], chega: V6157, mods: ['docx'] }),
  C('pagina.opcoesHifenizacao', 'Opções de Hifenização', 'n:hifenizacao', { sin: ['zona de hifenização', 'hifens consecutivos'], chega: V6157, mods: ['docx'] }),
  C('pagina.direcaoTexto', 'Direção do Texto', 'n:direcaoTexto', { sin: ['texto vertical', 'girar texto', 'texto em pé na tabela'], chega: V6157, mods: ['docx'] }),
  C('tabelaDoc.novoEstilo', 'Novo Estilo de Tabela', 'n:estiloTabela', { sin: ['criar estilo de tabela', 'estilo de tabela próprio'], chega: V6157, mods: ['docx'] }),
  C('tabelaDoc.modificarEstilo', 'Modificar Estilo de Tabela', 'n:estiloTabela', { sin: ['mudar estilo de tabela', 'editar estilo da tabela'], chega: V6157, mods: ['docx'] }),
  C('tabelaDoc.excluirEstilo', 'Excluir Estilo de Tabela', 'n:estiloTabela', { sin: ['apagar estilo de tabela'], chega: V6157, mods: ['docx'] }),
  C('formaDoc.criarVinculo', 'Criar Vínculo', 'n:vincular', { sin: ['ligar caixas de texto', 'texto continua na outra caixa', 'vincular caixa'], chega: V6157, mods: ['docx'] }),
  C('formaDoc.quebrarVinculo', 'Quebrar Vínculo', 'n:desvincular', { sin: ['desligar caixas de texto', 'separar caixas'], chega: V6157, mods: ['docx'] }),
  C('paragrafo.borda', 'Bordas', 'n:bordaInfPar', { sin: ['borda do parágrafo', 'linha embaixo', 'caixa em volta do parágrafo', 'borda inferior'], chega: V6155, mods: ['docx'] }),
  C('paragrafo.linhaHorizontal', 'Linha Horizontal', 'n:linhaHorizontal', { sin: ['linha separadora', 'traço horizontal', 'risco'], chega: V6155, mods: ['docx'] }),
  C('paragrafo.sombreamento', 'Sombreamento', 'n:sombreamentoPar', { sin: ['fundo do parágrafo', 'cor de fundo', 'sombrear parágrafo'], chega: V6155, mods: ['docx'] }),
  C('paragrafo.bordasSombreamento', 'Bordas e Sombreamento', 'n:bordasSombreamento', { sin: ['janela de bordas', 'caixa', 'sombra na borda'], chega: V6155, mods: ['docx'] }),
  C('paragrafo.tabulacoes', 'Tabulação', 'n:tabulacoes', { sin: ['tabulações', 'paradas de tabulação', 'tab', 'pontinhos até o número', 'alinhar à direita com tab'], chega: V6155, mods: ['docx'] }),
  C('formatar.classificarTexto', 'Classificar', 'n:classificarTexto', { sin: ['ordem alfabética', 'ordenar parágrafos', 'ordenar lista', 'A a Z'], chega: V6155, mods: ['docx'] }),
  C('formatar.distribuido', 'Distribuído', 'n:distribuido', { sin: ['Ctrl+Shift+J', 'justificar tudo', 'distribuir letras'], chega: V6155, mods: ['docx'] }),
  C('formatar.rtl', 'Texto da Direita para a Esquerda', 'n:rtl', { sin: ['árabe', 'hebraico', 'direita para a esquerda'], chega: V6155, mods: ['docx'] }),
  C('formatar.ltr', 'Texto da Esquerda para a Direita', 'n:ltr', { sin: ['esquerda para a direita'], chega: V6155, mods: ['docx'] }),
  C('inserir.capitular', 'Letra Capitular', 'n:capitular', { sin: ['capitular', 'letra grande no começo', 'drop cap', 'capitulo'], chega: V6155, mods: ['docx'] }),
  C('inserir.opcoesCapitular', 'Opções de Letra Capitular', 'n:capitular', { sin: ['letra capitular na margem', 'linhas da capitular'], chega: V6155, mods: ['docx'] }),
  C('formatar.janelaFonte', 'Fonte', 'n:janelaFonte', { sin: ['Ctrl+D', 'janela fonte', 'opções de fonte', 'versalete', 'sublinhado duplo', 'tachado duplo', 'espaçamento entre caracteres', 'oculto', 'escala do caractere'], chega: V6154, mods: ['docx'] }),
  C('formatar.contorno', 'Contorno', 'n:efeitoContorno', { sin: ['letra vazada', 'contorno do texto', 'outline'], chega: V6154, mods: ['docx'] }),
  C('formatar.sombra', 'Sombra', 'n:efeitoSombra', { sin: ['sombra no texto', 'shadow'], chega: V6154, mods: ['docx'] }),
  C('formatar.relevo', 'Relevo', 'n:efeitoRelevo', { sin: ['alto relevo', 'emboss'], chega: V6154, mods: ['docx'] }),
  C('formatar.baixoRelevo', 'Baixo-relevo', 'n:efeitoBaixo', { sin: ['entalhado', 'imprint', 'engrave'], chega: V6154, mods: ['docx'] }),
  C('formatar.bordaCaractere', 'Borda do Caractere', 'n:bordaCaractere', { sin: ['caixa em volta da letra', 'borda na palavra'], chega: V6154, mods: ['docx'] }),
  C('formatar.sombreamentoCaractere', 'Sombreamento do Caractere', 'n:sombreamentoCar', { sin: ['fundo cinza na palavra', 'sombrear texto'], chega: V6154, mods: ['docx'] }),
  C('editar.colarEspecial', 'Colar Especial', 'colar', { sin: ['Ctrl+Alt+V', 'colar como', 'colar html', 'colar imagem'], chega: porModulo('v0.6.198', V6154, null), mods: ['docx', 'planilha'], acao: 'planilha.editar' }),
  C('editar.colarMesclar', 'Mesclar Formatação', 'colar', { sin: ['colar com a letra daqui', 'colar mesclando'], chega: V6154, mods: ['docx'], acao: 'planilha.editar' }),
  C('editar.painelTransferencia', 'Área de Transferência', 'n:areaTransf', { sin: ['itens copiados', 'histórico de copiar', 'painel de copiados'], chega: V6154, mods: ['docx'] }),
  C('formatar.copiarFormato', 'Copiar Formatação', 'pincel', { sin: ['Ctrl+Shift+C'], chega: V6154, mods: ['docx'] }),
  C('formatar.colarFormato', 'Colar Formatação', 'pincel', { sin: ['Ctrl+Shift+V'], chega: V6154, mods: ['docx'], acao: 'planilha.editar' }),
  C('campos.alternarTodos', 'Alternar Códigos de Campo', 'n:codigoCampo', { sin: ['Alt+F9', 'mostrar códigos de campo', 'ver código do campo', 'código de campo'], chega: V6153, mods: ['docx'] }),
  C('campos.alternar', 'Alternar Código deste Campo', 'n:codigoCampo', { sin: ['Shift+F9', 'código do campo do cursor'], chega: V6153, mods: ['docx'] }),
  C('campos.editar', 'Editar Campo', 'n:campoWord', { sin: ['editar código do campo', 'trocar código do campo'], chega: V6153, mods: ['docx'] }),
  C('campos.desvincular', 'Desvincular Campos', 'n:desvincularCampo', { sin: ['Ctrl+Shift+F9', 'campo vira texto', 'tirar campo', 'converter campo em texto'], chega: V6153, mods: ['docx'] }),
  C('campos.travar', 'Bloquear Campos', 'n:travarCampo', { sin: ['Ctrl+F11', 'travar campo', 'campo não atualiza'], chega: V6153, mods: ['docx'] }),
  C('campos.destravar', 'Desbloquear Campos', 'n:destravarCampo', { sin: ['Ctrl+Shift+F11', 'destravar campo'], chega: V6153, mods: ['docx'] }),
  C('campos.proximo', 'Próximo Campo', 'n:proximoCampo', { sin: ['F11', 'ir ao próximo campo'], chega: V6153, mods: ['docx'] }),
  C('campos.anterior', 'Campo Anterior', 'n:campoAnterior', { sin: ['Shift+F11', 'ir ao campo anterior'], chega: V6153, mods: ['docx'] }),
  C('referencias.marcarCitacao', 'Marcar Citação', 'n:marcarCitacao', { sin: ['índice de autoridades', 'citar lei', 'citação jurídica', 'marcar lei'], chega: V6153, mods: ['docx'] }),
  C('referencias.indiceAutoridades', 'Inserir Índice de Autoridades', 'n:indiceAutoridades', { sin: ['índice de autoridades', 'lista de leis', 'tabela de autoridades', 'table of authorities'], chega: V6153, mods: ['docx'] }),
  C('referencias.atualizarAutoridades', 'Atualizar Índice de Autoridades', 'n:atualizarSumario', { sin: ['atualizar índice de autoridades'], chega: V6153, mods: ['docx'] }),
  C('inserir.indicador', 'Indicador', 'n:indicador', { sin: ['marcador', 'bookmark', 'âncora', 'ir para lugar'], chega: V6150, mods: ['docx'] }),
  C('revisao.travar', 'Proteger planilha', 'cadeado', { sin: ['travar modelo', 'travar', 'bloquear', 'senha', 'desproteger'], /* v0.6.30 (D8): nome do Excel */ chega: V61, mods: ['planilha'] }),

  C('organizar.kanban', 'Kanban', 'kanban', { sin: ['colunas de status', 'a fazer', 'fazendo', 'feito'], mods: ['postits'] }),
  C('organizar.quadro', 'Quadro livre', 'quadro', { sin: ['voltar ao quadro', 'tela livre', 'fluxograma'], mods: ['postits'] }),
  C('organizar.raias', 'Raias por setor', 'raias', { sin: ['swimlane', 'fluxograma por setor', 'faixas'], mods: ['postits'], acao: 'quadro.editar' }),
  C('organizar.alinhar', 'Alinhar itens', 'alinharQ', { sin: ['alinhar', 'alinhar à esquerda', 'centralizar itens', 'alinhar em cima', 'pôr em linha'], mods: ['postits'], acao: 'quadro.editar' }), /* v0.6.59 */
  C('organizar.distribuir', 'Distribuir itens', 'distribuirQ', { sin: ['distribuir', 'espaço igual', 'espaçar igualmente'], mods: ['postits'], acao: 'quadro.editar' }),
  C('organizar.igualar', 'Igualar tamanho', 'igualarQ', { sin: ['igualar', 'mesmo tamanho', 'mesma largura', 'mesma altura', 'padronizar tamanho'], mods: ['postits'], acao: 'quadro.editar' }), /* v0.6.71 (Q1, F513) */
  C('organizar.travar', 'Travar item', 'cadeado', { sin: ['travar', 'trancar', 'bloquear item', 'fixar no lugar', 'destravar'], mods: ['postits'], acao: 'quadro.editar' }),
  C('organizar.frente', 'Trazer para a frente', 'frente', { sin: ['por cima', 'ordem'], mods: ['postits'], acao: 'quadro.editar' }),
  C('organizar.tras', 'Mandar para trás', 'tras', { sin: ['por baixo', 'ordem', 'fundo'], mods: ['postits'], acao: 'quadro.editar' }),
  C('organizar.ordenarGut', 'Ordenar pelo GUT', 'classificar', { sin: ['prioridade', 'gravidade urgência tendência', 'priorizar'], mods: ['postits'], acao: 'quadro.editar' }),
  C('organizar.temporizador', 'Temporizador de reunião', 'temporizador', { sin: ['cronômetro', 'tempo', 'relógio'], mods: ['postits'] }),

  /* v0.6.0: Layout da Página da planilha (como no Excel) */
  C('impressao.configurar', 'Configurar página', 'imprimir', { sin: ['visualizar impressão', 'prévia', 'página'], mods: ['planilha', 'postits'], acao: 'exportar' }),
  C('impressao.margens', 'Margens', 'margens', { sin: ['margem'], mods: ['planilha', 'postits'], acao: 'exportar' }),
  C('impressao.orientacao', 'Orientação', 'orientacao', { sin: ['retrato', 'paisagem', 'deitada', 'em pé'], mods: ['planilha', 'postits'] }),
  C('impressao.area', 'Definir área de impressão', 'selecao', { sin: ['área de impressão', 'imprimir só'], mods: ['planilha', 'postits'] }),
  C('impressao.limparArea', 'Limpar área de impressão', 'x', { sin: ['área de impressão'], mods: ['planilha', 'postits'] }),
  C('impressao.quebra', 'Inserir quebra de página', 'quebrapag', { sin: ['quebra', 'página nova'], mods: ['planilha'] }),
  C('impressao.semQuebras', 'Remover quebras de página', 'quebrapag', { sin: ['quebra'], mods: ['planilha'] }),
  C('impressao.fundo', 'Plano de Fundo', 'imagem', { sin: ['imagem de fundo', 'foto atrás da aba', 'marca d\'água'], mods: ['planilha'] }),
  C('impressao.titulos', 'Imprimir Títulos', 'titulo', { sin: ['repetir linhas', 'cabeçalho em toda página', 'títulos de impressão'], mods: ['planilha'], acao: 'exportar' }),
  C('impressao.ajustar', 'Ajustar à página', 'ajustar', { sin: ['escala', 'caber numa página', 'reduzir'], mods: ['planilha', 'postits'], acao: 'exportar' }),
  /* v0.6.21 parte 3 (R25): Tamanho do papel e as Opções de planilha (imprimir a grade e as letras e números) */
  C('impressao.papel', 'Tamanho do papel', 'imprimir', { sin: ['papel', 'a4', 'carta', 'ofício', 'tamanho da folha'], mods: ['planilha', 'postits'], acao: 'exportar' }),
  C('impressao.grade', 'Imprimir linhas de grade', 'grade', { sin: ['grade no papel', 'imprimir grade'], mods: ['planilha'] }),
  C('impressao.titulosLC', 'Imprimir letras e números', 'titulo', { sin: ['imprimir títulos', 'a b c no papel', 'cabeçalhos de linha e coluna'], mods: ['planilha'] }),
  C('impressao.cabecalho', 'Cabeçalho e Rodapé', 'cabecalho', { sin: ['rodapé', 'número da página'], mods: ['planilha', 'postits'], acao: 'exportar' }),
  C('pagina.orientacao', 'Orientação da página', 'orientacao', { sin: ['retrato', 'paisagem'], chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('pagina.margens', 'Margens', 'margens', { chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('pagina.quebra', 'Quebra de Página', 'quebrapag', { chega: V605, mods: ['docx'], acao: 'planilha.editar' }),
  C('exibir.desenvolvedor', 'Desenvolvedor', 'n:desenvolvedor', { sin: ['guia desenvolvedor', 'aba desenvolvedor', 'controles de conteúdo', 'formulário'], chega: V6140, mods: ['docx'] }),
  C('dev.formatado', 'Controle de Conteúdo de Texto Formatado', 'n:ccFormatado', { sin: ['campo de texto formatado', 'campo de formulário'], chega: V6140, mods: ['docx'], acao: 'planilha.editar' }),
  C('dev.texto', 'Controle de Conteúdo de Texto Simples', 'n:ccTexto', { sin: ['campo de texto', 'campo para preencher'], chega: V6140, mods: ['docx'], acao: 'planilha.editar' }),
  C('dev.imagem', 'Controle de Conteúdo de Imagem', 'n:ccImagem', { sin: ['campo de foto', 'campo de imagem'], chega: V6140, mods: ['docx'], acao: 'planilha.editar' }),
  C('dev.galeria', 'Controle de Conteúdo da Galeria de Blocos de Construção', 'n:ccGaleria', { sin: ['bloco pronto', 'partes rápidas'], chega: V6140, mods: ['docx'], acao: 'planilha.editar' }),
  C('dev.caixa', 'Controle de Conteúdo de Caixa de Seleção', 'n:ccCaixa', { sin: ['caixinha de marcar', 'checkbox', 'conforme não conforme'], chega: V6140, mods: ['docx'], acao: 'planilha.editar' }),
  C('dev.combinacao', 'Controle de Conteúdo de Caixa de Combinação', 'n:ccCombinacao', { sin: ['lista com texto livre'], chega: V6140, mods: ['docx'], acao: 'planilha.editar' }),
  C('dev.lista', 'Controle de Conteúdo de Lista Suspensa', 'n:ccLista', { sin: ['lista suspensa', 'escolher de uma lista'], chega: V6140, mods: ['docx'], acao: 'planilha.editar' }),
  C('dev.data', 'Controle de Conteúdo do Seletor de Data', 'n:ccData', { sin: ['campo de data', 'calendário'], chega: V6140, mods: ['docx'], acao: 'planilha.editar' }),
  C('dev.repetida', 'Controle de Conteúdo de Seção Repetida', 'n:ccRepetida', { sin: ['linhas que repetem', 'lista de participantes'], chega: V6140, mods: ['docx'], acao: 'planilha.editar' }),
  C('revisao.excluirComentario', 'Excluir Comentário', 'n:excluirCom', { sin: ['apagar comentário', 'tirar comentário', 'excluir'], chega: porModulo('v0.6.197', V6144, null), mods: ['docx', 'planilha'] }), /* v0.6.144 (0.7.5a) */
  C('revisao.excluirResolvidos', 'Excluir Todos os Comentários Resolvidos', 'n:excluirCom', { sin: ['apagar resolvidos', 'limpar comentários resolvidos'], chega: V6144, mods: ['docx'] }),
  C('revisao.excluirTodos', 'Excluir Todos os Comentários do Documento', 'n:excluirCom', { sin: ['apagar todos os comentários', 'limpar comentários'], chega: V6144, mods: ['docx'] }),
  C('revisao.comentarioAnterior', 'Comentário Anterior', 'n:comAnterior', { sin: ['voltar comentário', 'comentário de cima'], chega: porModulo('v0.6.197', V6144, null), mods: ['docx', 'planilha'] }),
  C('revisao.comentarioProximo', 'Próximo Comentário', 'n:comProximo', { sin: ['seguinte comentário', 'comentário de baixo'], chega: porModulo('v0.6.197', V6144, null), mods: ['docx', 'planilha'] }),
  C('revisao.mostrarComentarios', 'Mostrar Comentários', 'n:mostrarCom', { sin: ['ver comentários', 'esconder comentários', 'balões'], chega: V6144, mods: ['docx'] }),
  C('dev.restringir', 'Restringir Edição', 'n:restringir', { sin: ['proteger documento', 'só leitura', 'senha', 'bloquear edição', 'só preencher campos'], chega: V6141, mods: ['docx'] }),
  C('arquivo.proteger', 'Proteger Documento', 'n:restringir', { sin: ['restringir edição', 'senha no documento', 'somente leitura'], chega: V6141, mods: ['docx'] }),
  C('dev.design', 'Modo de Design', 'n:modoDesign', { sin: ['ver os controles', 'editar os campos'], chega: V6140, mods: ['docx'] }),
  C('dev.propriedades', 'Propriedades', 'n:propsControle', { sin: ['propriedades do controle', 'título do campo', 'itens da lista'], chega: V6140, mods: ['docx'], acao: 'planilha.editar' }),
  C('pagina.quebraColuna', 'Quebra de Coluna', 'n:quebraCol', { sin: ['coluna seguinte', 'pular coluna'], chega: V6138, mods: ['docx'], acao: 'planilha.editar' }),
  C('pagina.quebraTexto', 'Quebra Automática de Texto', 'n:quebraTxtAuto', { sin: ['passar para baixo da imagem', 'quebra de linha da imagem'], chega: V6138, mods: ['docx'], acao: 'planilha.editar' }),
  C('pagina.quebraSecao', 'Quebra de Seção', 'n:quebraSecao', { sin: ['seção nova', 'próxima página', 'contínua', 'página par', 'página ímpar'], chega: V6138, mods: ['docx'], acao: 'planilha.editar' }),
  C('pagina.colunas', 'Colunas', 'n:colunas', { sin: ['duas colunas', 'três colunas', 'texto em colunas', 'jornal'], chega: V6138, mods: ['docx'], acao: 'planilha.editar' }),
  C('pagina.maisColunas', 'Mais Colunas…', 'n:colunas', { sin: ['linha entre colunas', 'largura da coluna', 'espaçamento entre colunas'], chega: V6138, mods: ['docx'], acao: 'planilha.editar' }),
  C('pagina.cabecalho', 'Cabeçalho do POP', 'cabecalho', { sin: ['código', 'revisão', 'elaborado por'], chega: V7, mods: ['docx'] }),
  C('pagina.sumario', 'Sumário', 'sumario', { sin: ['índice'], chega: V7, mods: ['docx'] }),

  C('exibir.faixaTudo', 'Faixa: mostrar tudo', 'faixaTudo', { sin: ['mostrar faixa', 'mostrar ferramentas', 'ribbon'] }),
  C('exibir.faixaAbas', 'Faixa: só as abas', 'faixaAbas', { sin: ['recolher faixa', 'esconder botões', 'compacta'], atalho: 'Ctrl+F1' }),
  C('exibir.faixaOculta', 'Faixa: esconder (tela cheia)', 'faixaOculta', { sin: ['esconder faixa', 'mais espaço', 'ocultar barra'] }),
  C('exibir.menuCompleto', 'Menu lateral: completo', 'menuCompleto', { sin: ['mostrar menu'] }),
  C('exibir.menuIcones', 'Menu lateral: só ícones', 'menuIcones', { sin: ['recolher menu', 'menu pequeno'] }),
  C('exibir.menuOculto', 'Menu lateral: esconder', 'menuOculto', { sin: ['esconder menu', 'ocultar menu'] }),
  C('exibir.topoCompleto', 'Barra de cima: completa (título e busca)', 'topoCompleto', { sin: ['mostrar título', 'mostrar busca'] }),
  C('exibir.topoCompacto', 'Barra de cima: compacta (só as abas)', 'topoCompacto', { sin: ['esconder título', 'mais espaço', 'recolher barra de cima'] }),
  C('exibir.barraFormula', 'Barra de fórmula: expandir ou recolher', 'barraFormula', { sin: ['fx', 'aumentar barra de fórmula', 'barra de fórmulas', 'expandir fx'], mods: ['planilha'] }),
  C('exibir.painel', 'Mostrar ou fechar o painel lateral', 'painel', { sin: ['propriedades', 'painel', 'detalhes'] }),
  C('exibir.layoutA', 'Layout: faixa tipo Excel', 'layoutA', { sin: ['ribbon', 'faixa completa', 'opção a'] }),
  C('exibir.layoutB', 'Layout: barra curta e painel', 'layoutB', { sin: ['barra simples', 'opção b'] }),
  C('exibir.tema', 'Tema', 'tema', { sin: ['cor', 'escuro', 'claro', 'aparência', 'dourado', 'marfim'] }),
  C('exibir.areaEscura', 'Área de trabalho escura (no tema escuro)', 'tema', { sin: ['fundo escuro', 'planilha escura', 'quadro escuro', 'área de trabalho', 'fundo branco'] }),
  C('exibir.mesa', 'Papel sobre a mesa (sombras e contorno)', 'relevo', { sin: ['sombra', 'contorno', 'moldura', 'borda', 'sombreamento', 'acabamento'] }),
  C('exibir.relevo', 'Relevo nas barras', 'relevo', { sin: ['sombra', 'efeito 3d', 'destaque'] }),
  C('exibir.topicos', 'Estrutura de Tópicos', 'n:topicos', { sin: ['modo de tópicos', 'estrutura', 'esquema do documento', 'outline'], chega: V6160, mods: ['docx'] }),
  C('topicos.titulo1', 'Promover para Título 1', 'n:topTitulo1', { sin: ['virar título 1'], chega: V6160, mods: ['docx'] }),
  C('topicos.promover', 'Promover', 'n:topPromover', { sin: ['subir de nível', 'aumentar nível do título'], chega: V6160, mods: ['docx'] }),
  C('topicos.rebaixar', 'Rebaixar', 'n:topRebaixar', { sin: ['descer de nível', 'diminuir nível do título'], chega: V6160, mods: ['docx'] }),
  C('topicos.corpo', 'Rebaixar para Corpo de Texto', 'n:topCorpo', { sin: ['virar texto normal', 'corpo de texto'], chega: V6160, mods: ['docx'] }),
  C('topicos.nivel', 'Nível do Tópico', 'n:nivelTopico', { sin: ['nível do título'], chega: V6160, mods: ['docx'] }),
  C('topicos.subir', 'Mover para Cima', 'n:topSubir', { sin: ['subir parágrafo'], chega: V6160, mods: ['docx'] }),
  C('topicos.descer', 'Mover para Baixo', 'n:topDescer', { sin: ['descer parágrafo'], chega: V6160, mods: ['docx'] }),
  C('topicos.expandir', 'Expandir', 'n:topExpandir', { sin: ['abrir tópico', 'mostrar o que tem embaixo'], chega: V6160, mods: ['docx'] }),
  C('topicos.recolher', 'Recolher', 'n:topRecolher', { sin: ['fechar tópico', 'esconder o que tem embaixo'], chega: V6160, mods: ['docx'] }),
  C('topicos.mostrarNivel', 'Mostrar Nível', 'n:mostrarNivel', { sin: ['ver só os títulos'], chega: V6160, mods: ['docx'] }),
  C('topicos.formatacao', 'Mostrar Formatação do Texto', 'n:topicos', { chega: V6160, mods: ['docx'] }),
  C('topicos.primeiraLinha', 'Mostrar Somente a Primeira Linha', 'n:topicos', { chega: V6160, mods: ['docx'] }),
  C('topicos.fechar', 'Fechar Modo de Estrutura de Tópicos', 'n:topFechar', { sin: ['sair da estrutura de tópicos'], chega: V6160, mods: ['docx'] }),
  C('editar.localizacaoAvancada', 'Localização Avançada', 'n:localizarMais', { sin: ['procurar com opções', 'localizar com formato', 'curinga', 'caracteres especiais', 'localizar e substituir'], chega: V6160, mods: ['docx'] }),
  C('editar.irPara', 'Ir para', 'n:irPara', { sin: ['ir para página', 'ir para linha', 'ir para indicador', 'ir para tabela', 'f5'], chega: V6160, mods: ['docx'] }),
  C('editar.selecionarSemelhante', 'Selecionar Texto com Formatação Semelhante', 'n:selSemelhante', { sin: ['selecionar parecido', 'selecionar mesmo formato', 'formatação semelhante'], chega: V6160, mods: ['docx'] }),
  C('mala.tipo', 'Iniciar Mala Direta', 'n:iniciarMala', { sin: ['mala direta', 'cartas em série', 'mail merge', 'diretório'], chega: V6162, mods: ['docx'] }),
  C('mala.novaLista', 'Digitar uma Nova Lista…', 'n:novaListaMala', { sin: ['nova lista de endereços', 'lista de destinatários'], chega: V6162, mods: ['docx'] }),
  C('mala.usarLista', 'Usar uma Lista Existente…', 'n:usarListaMala', { sin: ['destinatários da planilha', 'excel', 'csv', 'fonte de dados'], chega: V6162, mods: ['docx'] }),
  C('mala.editarLista', 'Editar Lista de Destinatários', 'n:editarListaMala', { sin: ['filtrar destinatários', 'classificar destinatários', 'duplicatas'], chega: V6162, mods: ['docx'] }),
  C('mala.realcar', 'Realçar Campos de Mesclagem', 'n:realcarMala', { sin: ['mostrar campos', 'campos em cinza'], chega: V6162, mods: ['docx'] }),
  C('mala.blocoEndereco', 'Bloco de Endereço', 'n:blocoEndereco', { sin: ['endereço do destinatário', 'address block'], chega: V6162, mods: ['docx'] }),
  C('mala.saudacao', 'Linha de Saudação', 'n:saudacaoMala', { sin: ['prezado', 'saudação', 'greeting line'], chega: V6162, mods: ['docx'] }),
  C('mala.campo', 'Inserir Campo de Mesclagem', 'n:campoMala', { sin: ['campo da mala', 'mergefield', 'campo do destinatário'], chega: V6162, mods: ['docx'] }),
  C('mala.coincidir', 'Coincidir Campos', 'n:coincidirMala', { sin: ['corresponder campos', 'mapear colunas'], chega: V6162, mods: ['docx'] }),
  C('mala.regra', 'Regras', 'n:regrasMala', { sin: ['se então senão', 'próximo registro', 'ignorar registro', 'perguntar', 'preencher'], chega: V6163, mods: ['docx'] }),
  C('mala.visualizar', 'Visualizar Resultados', 'n:visualizarMala', { sin: ['ver as cartas', 'prévia da mala direta'], chega: V6163, mods: ['docx'] }),
  C('mala.primeiro', 'Primeiro Registro', 'n:primeiroMala', { sin: ['primeiro destinatário'], chega: V6163, mods: ['docx'] }),
  C('mala.anterior', 'Registro Anterior', 'n:anteriorMala', { sin: ['destinatário anterior'], chega: V6163, mods: ['docx'] }),
  C('mala.proximo', 'Próximo Registro', 'n:proximoMala', { sin: ['próximo destinatário'], chega: V6163, mods: ['docx'] }),
  C('mala.ultimo', 'Último Registro', 'n:ultimoMala', { sin: ['último destinatário'], chega: V6163, mods: ['docx'] }),
  C('mala.ir', 'Ir para o Registro', 'n:visualizarMala', { chega: V6163, mods: ['docx'] }),
  C('mala.localizar', 'Localizar Destinatário', 'n:localizarMala', { sin: ['procurar destinatário'], chega: V6163, mods: ['docx'] }),
  C('mala.verificar', 'Verificar Erros', 'n:verificarMala', { sin: ['erros da mala direta', 'simular mesclagem'], chega: V6163, mods: ['docx'] }),
  C('mala.concluir', 'Concluir e Mesclar', 'n:concluirMala', { sin: ['mesclar', 'gerar as cartas', 'pdf das cartas', 'imprimir cartas'], chega: V6163, mods: ['docx'] }),
  C('mala.envelopes', 'Envelopes', 'n:envelopesMala', { sin: ['envelope', 'endereçar envelope', 'remetente'], chega: V6164, mods: ['docx'] }),
  C('mala.etiquetas', 'Etiquetas', 'n:etiquetasMala', { sin: ['etiqueta', 'pimaco', 'etiquetas de endereço'], chega: V6164, mods: ['docx'] }),
  C('mala.atualizarEtiquetas', 'Atualizar Etiquetas', 'n:atualizarEtiquetas', { sin: ['copiar a primeira etiqueta', 'repetir etiqueta'], chega: V6164, mods: ['docx'] }),
  C('equacao.nova', 'Equação', 'n:equacao', { sin: ['inserir equação', 'fórmula', 'fórmula matemática', 'matemática', 'alt =', 'nova equação'], chega: V6165, mods: ['docx'] }),
  C('equacao.pronta', 'Equação Pronta', 'n:equacao', { sin: ['bhaskara', 'pitágoras', 'área do círculo', 'média', 'desvio padrão', 'coeficiente de variação', 'erro relativo'], chega: V6165, mods: ['docx'] }),
  C('equacao.simbolo', 'Símbolos da Equação', 'n:simbolosEq', { sin: ['letras gregas', 'pi', 'infinito', 'mais ou menos', 'setas', 'símbolo matemático'], chega: V6165, mods: ['docx'] }),
  C('equacao.estrutura', 'Estrutura da Equação', 'n:fracaoEq', { sin: ['fração', 'raiz', 'radical', 'expoente', 'índice', 'integral', 'somatório', 'matriz', 'limite', 'logaritmo', 'parênteses'], chega: V6165, mods: ['docx'] }),
  C('equacao.exibicao', 'Exibição', 'n:exibicaoEq', { sin: ['em linha', 'equação em exibição', 'equação no parágrafo', 'alterar para em linha'], chega: V6165, mods: ['docx'] }),
  C('equacao.justificar', 'Justificação', 'n:justificarEq', { sin: ['alinhar equação', 'centralizar equação', 'centralizado como grupo'], chega: V6165, mods: ['docx'] }),
  C('equacao.comandos', 'Comandos de Estrutura', 'n:comandosEq', { sin: ['inserir argumento', 'ocultar grau', 'inserir linha na matriz', 'tipo de fração', 'remover estrutura'], chega: V6165, mods: ['docx'] }),
  C('equacao.acao', 'Comando de Estrutura', 'n:comandosEq', { chega: V6165, mods: ['docx'] }),
  C('equacao.unicode', 'Unicode', 'n:unicodeEq', { sin: ['formato linear', 'unicodemath', 'digitar a/b', 'x^2'], chega: V6166, mods: ['docx'] }),
  C('equacao.latex', 'LaTeX', 'n:latexEq', { sin: ['latex', 'frac', 'tex', 'digitar em latex'], chega: V6166, mods: ['docx'] }),
  C('equacao.converter', 'Converter', 'n:converterEq', { sin: ['profissional', 'linear', 'converter equação', 'montar equação'], chega: V6166, mods: ['docx'] }),
  C('equacao.textoNormal', 'Texto Normal', 'n:textoNormalEq', { sin: ['texto comum na equação', 'palavra na equação', 'abc'], chega: V6166, mods: ['docx'] }),
  C('equacao.numero', 'Número da Equação', 'n:numeroEq', { sin: ['numerar equação', 'número à direita', 'equação (1)', 'jogo da velha'], chega: V6166, mods: ['docx'] }),
  C('inserir.smartArt', 'SmartArt', 'n:smartArt', { sin: ['diagrama', 'fluxograma', 'organograma', 'ciclo pdca', 'processo', 'pirâmide', 'matriz', 'lista de blocos'], chega: V6167, mods: ['docx'] }),
  C('smartArt.inserir', 'Inserir SmartArt', 'n:smartArt', { chega: V6167, mods: ['docx'] }),
  C('smartArt.adicionar', 'Adicionar Forma', 'n:adicionarFormaSa', { sin: ['nova forma no smartart', 'mais uma caixa', 'adicionar caixa'], chega: V6167, mods: ['docx'] }),
  C('smartArt.promover', 'Promover', 'n:promoverSa', { sin: ['subir nível', 'nível acima'], chega: V6167, mods: ['docx'] }),
  C('smartArt.rebaixar', 'Rebaixar', 'n:rebaixarSa', { sin: ['descer nível', 'nível abaixo'], chega: V6167, mods: ['docx'] }),
  C('smartArt.painelTexto', 'Painel de Texto', 'n:painelTextoSa', { sin: ['texto do smartart', 'editar o texto do diagrama'], chega: V6167, mods: ['docx'] }),
  C('smartArt.layout', 'Layouts', 'n:layoutsSa', { sin: ['trocar o layout', 'mudar o tipo do diagrama'], chega: V6167, mods: ['docx'] }),
  C('smartArt.cores', 'Alterar Cores', 'n:coresSa', { sin: ['cores do smartart', 'colorido'], chega: V6167, mods: ['docx'] }),
  C('smartArt.redefinir', 'Redefinir Elemento Gráfico', 'n:redefinirSa', { sin: ['voltar ao padrão', 'resetar smartart'], chega: V6167, mods: ['docx'] }),
  C('inserir.wordArt', 'WordArt', 'n:wordArt', { sin: ['texto artístico', 'letra decorada', 'título bonito', 'word art'], chega: V6167, mods: ['docx'] }),
  C('wordArt.estilo', 'Estilos Rápidos de WordArt', 'n:wordArt', { sin: ['estilo do wordart'], chega: V6167, mods: ['docx'] }),
  C('wordArt.preenchimento', 'Preenchimento do Texto', 'n:preenchimentoTexto', { sin: ['cor do texto da forma', 'cor do wordart'], chega: V6167, mods: ['docx'] }),
  C('wordArt.contorno', 'Contorno do Texto', 'n:contornoTexto', { sin: ['borda das letras', 'contorno das letras'], chega: V6167, mods: ['docx'] }),
  C('wordArt.espessura', 'Espessura do Contorno do Texto', 'n:contornoTexto', { chega: V6167, mods: ['docx'] }),
  C('wordArt.transformar', 'Transformar', 'n:transformarWa', { sin: ['arco', 'círculo', 'onda', 'texto curvo', 'texto em arco', 'efeitos de texto'], chega: V6167, mods: ['docx'] }),
  C('exibir.dividir', 'Dividir', 'n:dividir', { sin: ['dividir a tela', 'duas partes', 'split', 'remover divisão'], chega: V6161, mods: ['docx'] }),
  C('exibir.verLadoALado', 'Exibir Lado a Lado', 'n:verLadoALado', { sin: ['comparar lado a lado', 'dois documentos', 'outro documento ao lado'], chega: V6161, mods: ['docx'] }),
  C('exibir.rolagemSincronizada', 'Rolagem Sincronizada', 'n:rolagemSinc', { sin: ['rolar junto', 'rolar os dois'], chega: V6161, mods: ['docx'] }),
  C('exibir.redefinirPosicao', 'Redefinir Posição da Janela', 'n:redefinirJanela', { sin: ['metades iguais', 'mesmo tamanho'], chega: V6161, mods: ['docx'] }),
  C('revisao.lerVoz', 'Ler em Voz Alta', 'n:lerVoz', { sin: ['ler alto', 'falar o texto', 'voz', 'leitura em voz alta', 'narrar'], chega: V6161, mods: ['docx'] }),
  C('revisao.acessibilidade', 'Verificar Acessibilidade', 'n:acessibilidade', { sin: ['acessibilidade', 'leitor de tela', 'texto alternativo ausente', 'contraste'], chega: V6161, mods: ['docx'] }),
  C('arquivo.inspecionar', 'Inspecionar Documento', 'n:inspecionar', { sin: ['inspetor de documento', 'informações pessoais', 'remover metadados', 'dados ocultos'], chega: V6161, mods: ['docx'] }),
  C('arquivo.compatibilidade', 'Verificar Compatibilidade', 'n:compatibilidade', { sin: ['verificador de compatibilidade', 'word antigo', 'versões anteriores'], chega: V6161, mods: ['docx'] }),
  C('editar.altX', 'Alternar Código Unicode (Alt+X)', 'n:unicode', { sin: ['alt x', 'código do caractere', 'unicode'], chega: V6160, mods: ['docx'] }),
  C('editar.estender', 'Estender Seleção (F8)', 'n:estender', { sin: ['f8', 'modo de extensão', 'aumentar seleção'], chega: V6160, mods: ['docx'] }),
  C('editar.encolher', 'Reduzir Seleção (Shift+F8)', 'n:estender', { sin: ['shift f8', 'diminuir seleção'], chega: V6160, mods: ['docx'] }),
  C('editar.voltarEdicao', 'Voltar à Última Edição (Shift+F5)', 'n:irPara', { sin: ['shift f5', 'onde eu estava', 'última alteração'], chega: V6160, mods: ['docx'] }),
  C('exibir.leitura', 'Modo de Leitura', 'n:leitura', { sin: ['ler', 'só ler', 'leitura em tela cheia', 'modo leitura'], chega: V6159, mods: ['docx'] }),
  C('exibir.impressao', 'Layout de Impressão', 'n:impressao', { sin: ['ver as folhas', 'modo normal', 'layout de página'], chega: V6159, mods: ['docx'] }),
  C('exibir.web', 'Layout da Web', 'n:web', { sin: ['sem folhas', 'como site', 'página da internet'], chega: V6159, mods: ['docx'] }),
  C('exibir.rascunho', 'Rascunho', 'n:rascunho', { sin: ['modo rascunho', 'só o texto', 'sem cabeçalho'], chega: V6159, mods: ['docx'] }),
  C('exibir.foco', 'Foco', 'n:foco', { sin: ['modo foco', 'sem distração', 'esconder a faixa'], chega: V6159, mods: ['docx'] }),
  C('exibir.vertical', 'Vertical', 'n:vertical', { sin: ['rolar para baixo', 'uma folha embaixo da outra'], chega: V6159, mods: ['docx'] }),
  C('exibir.ladoALado', 'Lado a Lado', 'n:ladoALado', { sin: ['páginas lado a lado', 'como livro', 'virar página'], chega: V6159, mods: ['docx'] }),
  C('exibir.variasPaginas', 'Várias Páginas', 'n:variasPaginas', { sin: ['ver todas as páginas', 'duas páginas', 'páginas pequenas'], chega: V6159, mods: ['docx'] }),
  C('exibir.regua', 'Régua', 'n:regua', { sin: ['mostrar régua', 'recuo na régua', 'tabulação na régua'], chega: V6159, mods: ['docx'] }),
  C('exibir.navegacao', 'Painel de Navegação', 'n:navegacao', { sin: ['navegação', 'títulos ao lado', 'ir para título', 'miniaturas das páginas', 'pesquisar no documento'], chega: V6159, mods: ['docx'] }),
  C('exibir.telaCheia', 'Tela cheia', 'tela', { sin: ['maximizar', 'esconder tudo'] }),
  C('exibir.zoom', 'Zoom', 'zoommais', { sin: ['aumentar', 'diminuir', 'ampliar', '100%'], chega: porModulo(V4, V605, null) }),
  C('exibir.ajustar', 'Ajustar à tela', 'ajustar', { sin: ['ver tudo', 'caber na tela', 'enquadrar'], mods: ['postits'] }),
  C('exibir.codigos', 'Mostrar códigos (Q-001)', 'codigo', { sin: ['número do post-it', 'q-001', 'código'], mods: ['postits'] }),
  C('formatar.fonteQ', 'Letra do item (quadro)', 'fonte', { sin: ['fonte', 'letra', 'tipo de letra', 'caveat', 'manuscrita', 'letra à mão', 'serifa', 'máquina de escrever'], mods: ['postits'] }), /* v0.6.57 */
  C('formatar.textura', 'Textura do post-it', 'texturaQ', { sin: ['papel', 'ponta dobrada', 'canto dobrado', 'amassado', 'mancha de café', 'café'], mods: ['postits'] }),
  C('formatar.etiqueta', 'Etiqueta do post-it', 'etiquetaQ', { sin: ['frente', 'setor', 'categoria', 'marcador', 'tag'], mods: ['postits'] }), /* v0.6.66 (N1) */
  C('formatar.etiquetaNova', 'Nova etiqueta', 'etiquetaQ', { sin: ['criar etiqueta', 'nova frente', 'novo setor'], mods: ['postits'] }),
  C('formatar.tituloPostit', 'Título do post-it', 'titulo', { sin: ['cabeçalho do post-it', 'nome do post-it', 'título'], mods: ['postits'] }),
  C('exibir.caixas', 'Caixinhas de feito', 'check', { sin: ['feito', 'concluído', 'checklist', 'marcar tarefa'], mods: ['postits'] }),
  C('exibir.quebras', 'Quebras de página', 'quebrapag', { sin: ['quebra', 'folha', 'tracejado da impressão', 'área de impressão'], mods: ['postits'] }),
  C('exibir.fundo', 'Fundo do quadro', 'grade', { sin: ['bolinhas', 'quadriculado', 'linhas', 'cor do fundo', 'papel de fundo'], mods: ['postits'] }),
  C('exibir.zoom100', 'Zoom 100%', 'zoommais', { sin: ['tamanho real', 'voltar o zoom', '100%'], mods: ['planilha', 'docx'] }),
  C('exibir.congelar', 'Congelar painéis', 'congelar', { sin: ['fixar linha', 'travar cabeçalho', 'congelar cabeçalho'], chega: V4, mods: ['planilha'] }),
  C('exibir.abaGrafico', 'Aba Gráfico', 'grafico', { sin: ['aba do gráfico', 'faixa do gráfico', 'aba automática', 'esconder aba gráfico'], mods: ['planilha'], chega: V4 }),
  C('exibir.folhaClara', 'Folha clara', 'tema', { sin: ['grade branca', 'fundo branco', 'planilha clara'], chega: V4, mods: ['planilha'] }),
  C('exibir.grade', 'Linhas de grade', 'grade', { chega: porModulo(V4, V6159, null), mods: ['planilha', 'docx'], sin: ['grade', 'quadriculado', 'linhas do caderno'] }), /* v0.6.159: também no Documento (Exibir › Linhas de Grade) */
  C('exibir.ferramentas', 'Barra de ferramentas do quadro', 'barraLat', { sin: ['ferramentas', 'barra lateral', 'formas à mão'], mods: ['postits'] }),
  C('exibir.assistente', 'Assistente do quadro', 'lampada', { sin: ['revisar fluxograma', 'pendências', 'erros do fluxo', 'verificar'], mods: ['postits'] }),
  C('exibir.minimapa', 'Minimapa', 'mapa', { sin: ['mapa do quadro', 'visão geral'], mods: ['postits'] }),
  ...COMANDOS_TINTA,
  ...COMANDOS_081, ...COMANDOS_084,
];

export const PorId = Object.fromEntries(COMANDOS.map((c) => [c.id, c]));

/** Compara versões "v0.3.0". Texto que não é versão (ex.: "depois da v1.0.0") conta como futuro. */
export function versaoMaior(a, b) {
  const p = (v) => { const m = /^v(\d+)\.(\d+)\.(\d+)(?:\.(\d+))?$/.exec(v); return m ? [m[1], m[2], m[3], m[4] || 0].map(Number) : []; };
  const x = p(a), y = p(b);
  if (x.length !== 4) return true;
  for (let i = 0; i < 4; i++) if (x[i] !== y[i]) return x[i] > y[i];
  return false;
}

/** "chega na v0.5.0" ou "chega depois da v1.0.0" (para as frases de aviso). */
export const textoChega = (v) => (/^v/.test(v) ? 'chega na ' + v : 'chega ' + v);

/** Em que versão o comando chega neste módulo; null = já funciona. */
export function chegaNa(cmd, mod, versao = VERSAO) {
  if (!cmd || !cmd.chega) return null;
  const v = typeof cmd.chega === 'string' ? cmd.chega : (cmd.chega[mod] || null);
  if (!v) return null;
  return versaoMaior(v, versao) ? v : null;
}

/** O comando aparece neste módulo? (mod null = fora de um arquivo) */
export function valeNoModulo(cmd, mod) {
  return mod ? cmd.mods.includes('*') || cmd.mods.includes(mod) : cmd.mods.includes('*') && !cmd.ed;
}

const normal = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
/* v0.6.63: plural e singular contam igual na busca ("Excluir linhas" acha "Excluir linha"): cada palavra perde o plural
   (ões → ão, ais → al, eis → el, s no fim), dos dois lados, então "células", "colunas" e "ações" também casam */
const singular = (t) => t.split(' ').map((w) => (w.length < 4 ? w : w.replace(/oes$/, 'ao').replace(/aes$/, 'ao').replace(/ais$/, 'al').replace(/eis$/, 'el').replace(/([^s])s$/, '$1'))).join(' ');
const buscavel = (t) => singular(normal(t));

export function buscarComandos(texto, mod, max = 8) {
  const q = buscavel(texto);
  const validos = COMANDOS.filter((c) => valeNoModulo(c, mod));
  if (!q) return validos.filter((c) => !chegaNa(c, mod)).slice(0, max);
  const palavras = q.split(' ');
  const nota = (c) => {
    const nome = buscavel(c.nome);
    const sin = c.sin.map(buscavel);
    let s = 0;
    if (nome === q) s += 100;
    if (nome.startsWith(q)) s += 50;
    if (nome.includes(q)) s += 30;
    if (sin.some((x) => x === q)) s += 40;
    if (sin.some((x) => x.includes(q))) s += 20;
    if (palavras.length > 1 && palavras.every((p) => nome.includes(p) || sin.some((x) => x.includes(p)))) s += 15;
    if (s && c.cede && nome !== q && !sin.includes(q)) s = Math.max(1, s - 50); /* v0.6.338: comando novo não passa na frente do de sempre ("Filtro" abre o Filtro, não o Filtro Avançado) */
    if (s && !chegaNa(c, mod)) s += 5;
    return s;
  };
  return validos.map((c) => [nota(c), c]).filter(([s]) => s > 0).sort((a, b) => b[0] - a[0]).slice(0, max).map(([, c]) => c);
}
