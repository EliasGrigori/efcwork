# Roteiro do Grok · Vértice Docs v0.6.233 (Tabela dinâmica, parte 2)

Use só dados inventados. Ramo `lote08270`, não publicada (vai junto com a v0.6.230 a v0.6.233). No ar: v0.6.229.

## O que foi feito
1. **Campo calculado** (três pontos do painel › Campo calculado): uma conta com os nomes dos campos, como `Receita - Custo`. Usa a **soma** de cada campo em cada linha e no total, como o Excel. Mudar: o "fx" ao lado do campo.
2. **Mais de uma na mesma aba** (três pontos › Mais uma nesta aba) e **Mudar de lugar**. O painel mostra a da célula escolhida.
3. **Linha do tempo** (Inserir › Linha do Tempo, ou três pontos): filtra por ano, trimestre, mês ou dia. Clicar escolhe um; arrastar ou Shift+clique, vários; as pontas esticam.
4. Os três vão e voltam no arquivo do Excel.

## Como conferir
- Abra `amostra-dinamica.xlsx`. Na aba Colheitas: Inserir › Tabela dinâmica, Talhão e Peso (kg).
- Campo calculado Caixas = 'Peso (kg)' / 20: o total é 2.647,50. Escreva um campo que não existe, falte um parêntese, divida por zero.
- Mais uma em A10, com Produto. Clique numa e na outra: o painel troca? Ponha Data na primeira: avisa que passaria por cima da outra?
- Linha do tempo na segunda: a primeira não muda. Novembro dá 17.310.
- Botões de filtro, gráfico, estilo e excluir na segunda.
- **No Excel de verdade (2013 ou mais novo), o mais importante:** o arquivo abre sem pedir reparo? As duas tabelas, o campo calculado e a linha do tempo funcionam?

## Outros erros para procurar
- Inserir e excluir linhas e colunas com duas tabelas; duplicar a aba; Ctrl+Z em cada passo; trocar o título da coluna usada na conta.
- Celular: três pontos, janela da conta, tocar e rolar a linha do tempo.
- Um arquivo do Excel com linha do tempo ligada a duas tabelas (continua só guardado, com o motivo).

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
