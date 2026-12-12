# Roteiro do Grok · Vértice Docs v0.6.187 (Gráfico ligado a uma Planilha)

Use só dados inventados. Ramo `lote0860`, não publicada.

## O que foi feito
1. Na janela do gráfico, Dados › Planilha: escolhe a planilha e a aba; a faixa vem sugerida (do A1 até a última célula usada) e pode ser escrita (A1:C6).
2. As contas são as da Planilha (fórmulas viram o resultado). 1ª linha = séries; 1ª coluna = categorias.
3. Atualiza sozinho ao abrir o quadro e quando a planilha é salva em outra janela do Vértice (com o quadro aberto).
4. Design do Gráfico › Atualizar da Planilha e Usar Dados Próprios.
5. Planilha que vai para a lixeira ou some: o gráfico fica com os últimos dados, marca vermelha no canto e aviso ao abrir o quadro.

## Como conferir
- Crie uma planilha inventada com Mês e Coletas (4 meses) e uma linha de Total com SOMA; ligue um gráfico a ela.
- Abra a planilha em outra aba do navegador, mude um número, espere salvar: o gráfico do quadro muda.
- Mande a planilha para a lixeira e abra o quadro.

## Outros erros para procurar
- Faixa escrita errada (ZZ, A1:A900) e aba renomeada depois de ligar.
- Planilha com datas na 1ª coluna (devem aparecer como data).
- Ctrl+Z depois de uma atualização automática.
- Registro lançado (só para ler) com gráfico ligado: não deve dar erro nem avisos repetidos.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
