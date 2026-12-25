# Roteiro do Grok · Vértice Docs v0.6.257 (Revisão geral de defeitos)

Use só dados inventados. Ramo `lote08500`, não publicada (as quatro, v0.6.254 a v0.6.257, vão juntas). No ar: v0.6.253.

## O que foi feito
Passei pela Planilha, pelo Documento, pelo Quadro e pelo celular. Foram 16 defeitos corrigidos (D-126 a D-141 na memória).

## Como conferir
- 257.1 Some horas: 7:15, 7:30 e 7:15 com o formato [h]:mm dá 22:00 (antes 21:00). Tente várias combinações e compare com o Excel.
- 257.2 `=CONT.SE(A:A;">3%")`, `=SOMASE(A:A;">=R$ 5,00";B:B)` e `=CONT.SE(A:A;"10:30")` iguais ao Excel.
- 257.3 `=SOMA(INDIRETO("B:B"))`, `=SOMARPRODUTO(LIN(INDIRETO("1:10")))` (dá 55) e `=INDIRETO("L2C1";FALSO)`.
- 257.4 PROCV sem o último argumento, numa lista fora de ordem: mesma resposta do Excel.
- 257.5 Cabeçalho e rodapé com três pedaços (esquerda, centro e direita): no lugar certo, também ao editar.
- 257.6 Comentário feito no Word: mesma hora nos dois. Comentário feito no Vértice e aberto no Word: também.
- 257.7 Abra um .docx estragado (corte o arquivo no meio): aparece aviso, o app não fica em branco.
- 257.8 Inspetor de Documento no celular; Inserir gráfico com uma célula vazia escolhida.
- 257.9 Abra planilhas .xls antigas, tecle F9 e veja se algum resultado muda para erro.

## Limites conhecidos
Ver L-171 na memória.

## Outros erros para procurar
- contas que davam certo e agora mudaram; documentos com muitas tabulações; planilha do LibreOffice com minigráficos; tabela dinâmica com coluna inteira.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
