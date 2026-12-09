/* Vértice Docs · catálogo (v0.6.168, 0.8.0d): os comandos da aba Desenhar e o Ocultar Tinta (Revisão), à parte para o comandos.js
   não passar de 800 linhas. */
const V6168 = 'v0.6.168';
const C = (id, nome, ic, extra = {}) => ({ id, nome, ic, sin: [], mods: ['docx'], chega: V6168, ...extra });
export const COMANDOS_TINTA = [
  C('desenhar.selecionar', 'Selecionar', 'n:selecionarTinta', { sin: ['parar de desenhar', 'cursor normal', 'sair da caneta', 'seta'] }),
  C('desenhar.laco', 'Seleção a Laço', 'n:lacoTinta', { sin: ['laço', 'laco', 'selecionar tinta', 'escolher traços', 'mover desenho'] }),
  C('desenhar.borracha', 'Borracha', 'n:borrachaTinta', { sin: ['apagar tinta', 'apagar desenho', 'apagar traço', 'borracha de ponto'] }),
  C('desenhar.caneta', 'Caneta', 'n:canetaTinta', { sin: ['desenhar', 'escrever à mão', 'tinta', 'rabiscar', 'caneta', 'lápis', 'marca-texto', 'assinar à mão'] }),
  C('desenhar.adicionarCaneta', 'Adicionar Caneta', 'n:adicionarCaneta', { sin: ['nova caneta', 'mais uma caneta', 'novo lápis', 'novo marca-texto'] }),
  C('desenhar.corCaneta', 'Cor da Caneta', 'n:canetaTinta', {}),
  C('desenhar.espessura', 'Espessura da Caneta', 'n:canetaTinta', {}),
  C('desenhar.excluirCaneta', 'Excluir Caneta', 'n:canetaTinta', {}),
  C('desenhar.tintaParaForma', 'Tinta para Forma', 'n:tintaParaForma', { sin: ['desenho vira forma', 'converter em forma', 'reconhecer forma', 'círculo perfeito', 'retângulo à mão'] }),
  C('desenhar.tela', 'Tela de Desenho', 'n:telaDesenho', { sin: ['área de desenho', 'quadro para desenhar', 'canvas', 'nova tela de desenho'] }),
  C('desenhar.repeticao', 'Repetição da Tinta', 'n:repeticaoTinta', { sin: ['repetir o desenho', 'ver o desenho de novo', 'animação da tinta', 'replay'] }),
  C('revisao.ocultarTinta', 'Ocultar Tinta', 'n:ocultarTinta', { sin: ['esconder tinta', 'esconder desenho', 'mostrar tinta', 'sem rabiscos'] }),
];
