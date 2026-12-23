# Roteiro do Grok · Vértice Docs v0.6.199 (Mostrar Fórmulas, Avaliar passo a passo e Zoom (0.8.10b))

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V199-01 · Mostrar Fórmulas alarga as colunas
- Ligado, as colunas ficam com o dobro da largura (só na tela, como no Excel) e a fórmula aparece inteira; desligado, volta. Mudar a largura com Mostrar Fórmulas ligado grava a largura de verdade.

### V199-02 · Avaliar Fórmula passo a passo
- Como no Excel: a parte sublinhada é a próxima a ser calculada. Avaliar troca cada endereço pelo valor da célula (da esquerda para a direita), depois cada parêntese e cada função, de dentro para fora; no fim aparece o resultado e o botão vira Reiniciar. A fórmula, a fórmula com os valores e o resultado continuam embaixo.
- Limite: o Excel calcula SE só pelo caminho escolhido; aqui a função inteira é calculada num passo só.

### V199-03 · Zoom de 10% a 400% com a janela do Excel
- A janela Zoom do Excel: 200%, 100%, 75%, 50%, 25%, Ajustar à seleção e Personalizado (de 10 a 400). O controle da barra de baixo, os botões de mais e menos, Ctrl+roda e a pinça também vão de 10% a 400%. Com zoom pequeno as letras do cabeçalho diminuem e somem quando não cabem, como no Excel.
- Limites: no Excel o 100% fica no meio do controle deslizante; aqui o controle é reto (o 100% fica mais para a esquerda). Com 10% a rolagem fica mais pesada (uns 0,15 s por passo nesta máquina).

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
