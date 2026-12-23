# Roteiro do Grok · Vértice Docs v0.6.204 (Faixa com os nomes do Word: Inserir, Referências e Layout (0.8.12a))

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V204-01 · Os botões pequenos com o nome, como no Word
- Antes, quando a faixa apertava um pouco, todos os botões pequenos da aba ficavam só com o ícone de uma vez. Agora, como no Word, os grupos encolhem um por vez, da direita para a esquerda, e só o que não cabe fica sem o nome. Em tela larga aparecem Página em Branco, Quebra de Página, Ícones, SmartArt, Gráfico, Indicador, Referência Cruzada, Adicionar Texto, Atualizar Sumário e os outros. Nada vai para o "Mais" em 1366 com o menu aberto.
- Limite: a ordem de encolher é sempre da direita para a esquerda; o Word tem uma ordem própria em cada aba.

### V204-02 · Referências › Sumário: Adicionar Texto e Atualizar Sumário
- Na ordem e com os nomes do Word (antes era Atualizar Tabela em cima). Com o menu aberto em 1366, os grupos da direita (Índice, Índice de Autoridades) encolhem primeiro e o Sumário fica com os nomes.

### V204-03 · Layout › Parágrafo com os títulos Recuar e Espaçamento
- Em cima das duas colunas, como no Word: Recuar (Esquerda e Direita, em cm) e Espaçamento (Antes e Depois, em pt).

### V204-04 · Defeitos achados e corrigidos
- (1) Na aba Layout a faixa tinha 112 px (o nome "Quebra de Texto Automática" ia para 3 linhas): voltou a 110, com o nome em 2 linhas. (2) Na aba Correspondências a faixa tinha 138 px (nomes em 3 linhas): agora 124, com os nomes em 2 linhas. (3) Na primeira montagem, o título novo do Parágrafo usava a mesma letra de um tipo de botão da Planilha e quebrou o Alinhamento da Planilha (o teste da faixa achou): trocado e conferido, faixa 62/62.
- O que ainda falta (L-129): em Correspondências a faixa continua 14 px mais alta (124), por causa do botão dividido "Inserir Campo de Mesclagem" (nome em 2 linhas mais a setinha de 28 px embaixo, regra R50). Se quiser, numa próxima etapa ponho a setinha ao lado do nome, como no Word.

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
