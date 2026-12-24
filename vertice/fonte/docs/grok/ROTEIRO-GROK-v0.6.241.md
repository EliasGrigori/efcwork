# Roteiro do Grok · Vértice Docs v0.6.241 (Planilha gigante sem travar)

Use só dados inventados. Ramo `lote08340`, não publicada (as quatro, v0.6.238 a v0.6.241, vão juntas). No ar: v0.6.237. Arquivo de apoio: `Teste-excel-v0.6.241.xlsx` (senha de tudo: **teste**).

## O que foi feito
Inserir, excluir e desfazer linhas, abrir, guardar e salvar como Excel ficaram mais rápidos, e os trabalhos longos vão em pedaços. O aviso de #REF! ao excluir voltou a aparecer.

## Como conferir
- 241.1 Gere uma planilha com 30 mil linhas (dados inventados). Meça abrir, inserir linha, Ctrl+Z, excluir linha e salvar; compare com a v0.6.237 no ar, no mesmo computador.
- 241.2 Depois de inserir e excluir no meio, confira totais, SOMASE, PROCV e fórmulas de outras abas com o Excel.
- 241.3 Inserir, desfazer, refazer, mudar uma célula, desfazer: os números voltam certos.
- 241.4 Enquanto salva como Excel, role e digite: a tela responde e o arquivo sai com o conteúdo certo.
- 241.5 Exclua uma linha usada por uma fórmula: aparece o aviso de #REF!.

## Limites conhecidos
Com 30 mil linhas, inserir ou excluir ainda para a tela cerca de 1 s num computador bom e uns 5 s num fraco.

## Outros erros para procurar
- Inserir e excluir com: tabela do Excel, filtro ligado, mescladas, fórmula que derrama (FILTRO, ÚNICO), DESLOC e INDIRETO, nomes definidos, formatação condicional, gráfico e tabela dinâmica. Fechar a página no meio do salvamento.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
