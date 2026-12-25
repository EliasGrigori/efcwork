# Roteiro do Grok · Vértice Docs v0.6.250 (Documento ligado à Planilha)

Use só dados inventados. Ramo `lote08460`, não publicada (as quatro, v0.6.250 a v0.6.253, vão juntas). No ar: v0.6.249.

## O que foi feito
A tabela e o gráfico de uma Planilha do Vértice entram no Documento e se atualizam quando a planilha muda. Arquivo de apoio: `Teste-word-ligado-v0.6.253.docx`.

## Como conferir
- 250.1 Crie uma planilha pequena com um gráfico de colunas. No Documento: Inserir › Tabela › Planilha, escolha a planilha, deixe "Ligar à planilha" marcado e insira. Repita com a opção Gráfico.
- 250.2 Mude um número e ponha uma linha nova embaixo na planilha. Volte ao Documento: a barra diz o que mudou. Clique em Atualizar. Ctrl+Z desfaz os dois de uma vez; Ctrl+Y refaz.
- 250.3 Inserir › Tabela › Ligações com Planilhas: troque para "Atualizar sozinha", mude a planilha e volte: atualiza sem perguntar. "Tirar a ligação" deixa a tabela parada.
- 250.4 Mude a cor de uma coluna da tabela no Documento, atualize e veja o que fica e o que volta ao da planilha.
- 250.5 Exclua a planilha: a janela diz "Planilha não encontrada" e a tabela continua no documento.
- 250.6 Abra o `Teste-word-ligado-v0.6.253.docx` no **Word de verdade**: tabela e gráfico normais; clique com o direito no gráfico › Editar Dados.

## Limites conhecidos
Ver L-163 na memória.

## Outros erros para procurar
- duas abas do navegador, uma com a planilha e outra com o documento; duas ligações com planilhas diferentes; planilha com filtro; tabela ligada dentro de cabeçalho; documento protegido; planilha renomeada; celular.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
