# Roteiro do Grok · Vértice Docs v0.6.249 (Planilha gigante: inserir linha sem travar)

Use só dados inventados. Ramo `lote08420`, não publicada (as quatro, v0.6.246 a v0.6.249, vão juntas). No ar: v0.6.245. Use uma planilha de 20 mil linhas ou mais, com contas (dados inventados).

## O que foi feito
Inserir e excluir linha numa planilha gigante é feito aos poucos, com a tela livre. O Desfazer logo depois é na hora.

## Como conferir
- 249.1 Insira uma linha pelo atalho, pelo botão da faixa e pelo menu do número da linha: entra no lugar certo e as contas descem.
- 249.2 Enquanto a barra de baixo diz "Inserindo…", role a planilha: ela anda.
- 249.3 Insira e, sem esperar, digite um texto e Enter: ele cai inteiro na linha nova.
- 249.4 Ctrl+Z e Ctrl+Y várias vezes seguidas: tudo volta e vai igual.
- 249.5 Insira duas linhas uma logo depois da outra; exclua e insira em seguida.
- 249.6 Troque de página ou feche no meio e abra de novo: a linha está lá.
- 249.7 Célula com `=B2:B4*2`: insira uma linha acima; os três resultados continuam.

## Limites conhecidos
Ver L-162 na memória.

## Outros erros para procurar
- inserir com filtro ligado, com tabela do Excel, com nomes definidos, com tabela dinâmica, com linhas escondidas; aba protegida; planilha aberta em duas abas do navegador; excluir linha usada por outra aba (#REF!).

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
