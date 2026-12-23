# Roteiro do Grok · Vértice Docs v0.6.165 (0.8.0a Equação com botões e símbolos)

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V165-01 · Inserir › Símbolos › Equação (com as prontas)
- O botão Equação fica antes de Símbolo, como no Word. Clicar põe uma equação nova; a setinha abre as 13 prontas: as do Word (Área do Círculo, Teorema Binomial, Expansão de uma Soma, Série de Fourier, Teorema de Pitágoras, Fórmula Quadrática (Bhaskara), Série de Taylor e duas Identidades Trigonométricas) e as de qualidade (Média, Desvio Padrão da amostra, Coeficiente de Variação e Erro Relativo), cada uma desenhada na lista. No fim da lista, Inserir Nova Equação.

### V165-02 · Escrever a equação: Alt+= e a aba Equação
- Alt+= (ou o botão) põe a caixa da equação com "Digite a equação aqui." e abre a aba Equação sozinha; clicar fora volta para a aba de antes. Escreve-se com o cursor dentro da equação: as setas andam pelos lugares (numerador, denominador, expoente), Backspace apaga, o hífen vira sinal de menos. As 11 Estruturas do Word: Fração, Índice, Radical, Integral, Operador Grande, Colchete, Função, Destaque (acento), Limite e Log, Operador e Matriz, cada lista desenhada. Com algo escolhido, a estrutura entra em volta dele (a+b vira a raiz de a+b), como no Word.

### V165-03 · Símbolos da equação
- Os 8 grupos do Word (Matemática Básica, Letras Gregas, Símbolos Semelhantes a Letras, Operadores, Setas, Relações Negadas, Scripts, Geometria), escolhidos na lista de cima.

### V165-04 · Exibição ou Em Linha, Justificação e Comandos de Estrutura
- Exibição: a equação fica sozinha no parágrafo, centralizada (com texto em volta, ela vai para um parágrafo só dela). Em Linha: dentro da frase (A = πr² no meio do texto). Justificação: Esquerda, Direita, Centralizado, Centralizado como Grupo. O botão direito dentro da equação (ou o botão da caixa) abre o menu do Word: Profissional/Linear, Em Linha/Exibição, Número da Equação, Justificação e os comandos da estrutura (trocar o tipo da fração, inserir ou excluir linha e coluna da matriz, e assim por diante).

### V165-05 · Gravada como a equação do Word
- A equação vai para o .docx em OMML, o formato do Word (m:oMath em linha, m:oMathPara em exibição), e volta igual ao abrir de novo; equação feita no Word (somatório, colchetes que crescem, acento, matriz, função) aparece certa. O LibreOffice abre e desenha (foto na página da v0.6.166). Na tela e na impressão, a letra é a Cambria Math do aparelho; sem ela, a STIX Two Math (livre, licença OFL, nos créditos), que só carrega quando o documento tem equação.

### V165-06 · Números e limites
- Suíte nova testar-equacao-doc (21 casos desta versão); 13 regras novas da equação (contando as da v0.6.166). Limites novos: L-97 (a equação é desenhada pelo navegador, em MathML; o espaçamento pode ficar um pouco diferente do Word, o arquivo é o mesmo). L-98 (Tinta para Matemática, a equação escrita à mão, não faz parte deste lote).

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
