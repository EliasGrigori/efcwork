# Roteiro do Grok · Vértice Docs v0.6.231 (Excel, parte 3)

Use só dados inventados. Ramo `lote08270`, não publicada (vai junto com a v0.6.230 a v0.6.233). No ar: v0.6.229.

## O que foi feito
1. **Minigráficos** (Inserir › Minigráficos): Linha, Coluna e Ganhos/Perdas dentro da célula, com cores e pontos em destaque.
2. **Preenchimento Relâmpago** (Dados, ou Ctrl+E): escreva um exemplo e o resto da coluna se preenche.
3. **Consolidar** (Dados): junta listas de várias abas pelos nomes, com Soma, Média, Contagem, Maior e Menor; pode criar vínculo (fórmula).
4. **Janela de Inspeção** (Fórmulas): fica de olho em células de qualquer aba.
Minigráficos e Inspeção vão e voltam no arquivo do Excel.

## Como conferir
- Abra `amostra-excel3.xlsx` (em `testes/amostras`): minigráficos do Excel em Janeiro!F2:F4.
- Escolha B2:E4 em Fevereiro › Inserir › Coluna. Mude a cor, o ponto alto, os dados. Copie a célula para outra linha: os dados andam junto?
- Aba Nomes: escreva Ana em C2 e aperte Ctrl+E em C3. Tente e-mail, iniciais, sobrenome, só os números de um código.
- Consolidar Janeiro e Fevereiro na aba Resumo, com linhas em outra ordem e um produto que só existe numa delas. Com vínculo, mude um número e veja o resumo mudar.
- Inspeção: junte células de abas diferentes e mude os números delas.
- Salve como Excel e abra no Excel de verdade.

## Outros erros para procurar
- Inserir e excluir linhas e colunas com minigráficos; ordenar; imprimir; excluir a aba dos dados.
- Relâmpago com exemplo ambíguo (deve explicar, nunca inventar).
- Celular: as janelas cabem e os botões têm 44 px?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
