/* Vértice Docs · catálogo (v0.6.169 a v0.6.171, 0.8.1): as funções do Word que faltavam (Fechar o Word), à parte para o comandos.js
   não passar de 800 linhas. */
const V6169 = 'v0.6.169', V6170 = 'v0.6.170', V6171 = 'v0.6.171';
const C = (id, nome, ic, extra = {}) => ({ id, nome, ic, sin: [], mods: ['docx'], ...extra });
export const COMANDOS_081 = [
  C('pagina.reduzir', 'Reduzir uma Página', 'n:reduzirPagina', { chega: V6169, sin: ['caber em uma página', 'diminuir uma página', 'encolher o texto', 'ajustar a uma página', 'sobrou uma linha na outra página'] }),
  C('design.efeitos', 'Efeitos', 'n:efeitosTema', { chega: V6169, sin: ['efeitos do tema', 'sombra das formas', 'brilho das formas', 'estilo das formas do tema'] }),
  /* v0.6.170 (0.8.1b): janelas e leitura */
  C('exibir.novaJanela', 'Nova Janela', 'n:novaJanela', { chega: V6170, mods: ['docx', 'planilha', 'postits'], sin: ['abrir em outra janela', 'segunda janela', 'mesmo documento em duas janelas', 'duplicar janela'] }),
  C('exibir.organizarTudo', 'Organizar Tudo', 'n:organizarTudo', { chega: V6170, mods: ['docx', 'planilha', 'postits'], sin: ['organizar janelas', 'janelas uma embaixo da outra', 'lado a lado janelas'] }),
  C('exibir.alternarJanelas', 'Alternar Janelas', 'n:alternarJanelas', { chega: V6170, mods: ['docx', 'planilha', 'postits'], sin: ['trocar de janela', 'ir para outra janela', 'janelas abertas'] }),
  C('exibir.leituraAvancada', 'Leitura Avançada', 'n:leituraAvancada', { chega: V6170, sin: ['leitura imersiva', 'immersive reader', 'ler melhor', 'leitura com foco', 'dislexia'] }),
  C('leitura.largura', 'Largura da Coluna', 'n:larguraColunaLeitura', { chega: V6170, sin: ['coluna mais estreita', 'texto mais estreito'] }),
  C('leitura.cor', 'Cor da Página da Leitura', 'n:corPagina', { chega: V6170, sin: ['sépia', 'inverter cores', 'fundo da leitura'] }),
  C('leitura.foco', 'Foco de Linha', 'n:focoLinha', { chega: V6170, sin: ['uma linha por vez', 'três linhas', 'cinco linhas', 'régua de leitura'] }),
  C('leitura.espaco', 'Espaçamento de Texto', 'n:espacoTexto', { chega: V6170, sin: ['letras mais espaçadas', 'espaço entre letras'] }),
  C('leitura.silabas', 'Sílabas', 'n:silabas', { chega: V6170, sin: ['separar sílabas', 'dividir em sílabas', 'mostrar sílabas'] }),
  C('leitura.fechar', 'Fechar Leitura Avançada', 'n:fecharLeitura', { chega: V6170, sin: ['sair da leitura avançada'] }),
  C('arquivo.recuperarNaoSalvos', 'Recuperar Documentos Não Salvos', 'n:recuperarDoc', { chega: V6170, sin: ['recuperar documento', 'documento perdido', 'como estava antes', 'cópia de recuperação', 'gerenciar documento'] }),
  /* v0.6.171 (0.8.1c): Remover Plano de Fundo e o acumulador */
  C('imagemDoc.removerFundo', 'Remover Plano de Fundo', 'n:removerFundo', { chega: V6171, mods: ['docx'], acao: 'planilha.editar', soImagem: true, sin: ['tirar o fundo', 'apagar fundo da imagem', 'fundo transparente', 'recortar pessoa da foto', 'remover fundo'] }),
  C('editar.acumulador', 'Recortar para o Acumulador', 'recortar', { chega: V6171, mods: ['docx'], acao: 'planilha.editar', atalho: 'Ctrl+F3', sin: ['acumulador', 'spike', 'juntar vários trechos', 'recortar vários pedaços'] }),
  C('editar.inserirAcumulador', 'Colar do Acumulador', 'colar', { chega: V6171, mods: ['docx'], acao: 'planilha.editar', atalho: 'Ctrl+Shift+F3', sin: ['acumulador', 'spike', 'colar os pedaços juntados'] }),
];
