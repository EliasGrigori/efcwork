# Roteiro do Grok · Vértice Docs v0.6.175 (planilha grande)

Use só dados inventados. Ramo `lote0830`, não publicada.

## O que foi feito
1. Digitar numa planilha grande: as colunas que as contas (SOMA, SOMASE, PROCV...) leem ficam guardadas entre uma conta e outra; quando um número muda, só ele é lido de novo. Numa planilha de 24 mil linhas, digitar um número caiu de uns 411 ms para uns 136 ms.
2. Inserir linha ou coluna: as fórmulas que não mudam de resultado (SOMA, SOMASE, MÉDIA, SE, contas da linha, PROCV exato) ficam com o valor que tinham, só levado para o lugar novo; as outras (LIN, ÍNDICE, CORRESP, DESLOC, INDIRETO, CONT.SE, matriz que derrama, nomes) são refeitas. Inserir linha na planilha de 24 mil linhas caiu de 4,2 s para 2,9 s.
3. Excluir linha continua refazendo tudo (de propósito).

## Como conferir
- Gere uma planilha grande de teste: `python3 scripts/gerar-planilha-grande.py /tmp/grande.xlsx 24000` e passe pelo LibreOffice para vir com as contas feitas (ou abra no Excel e salve).
- Abra no app. Na aba Resumo, anote os totais. Na aba Leituras, digite um número numa célula de Caixas: os totais mudam na hora, com o valor certo (confira com uma conta de cabeça).
- Clique numa linha no meio e Inserir › Linhas da Planilha: os totais continuam iguais; as fórmulas da linha de baixo apontam para a linha nova certa (clique e veja a barra de fórmula).
- Ctrl+Z e Ctrl+Y depois de inserir: tudo volta e vai de novo.
- Salvar como Excel e abrir no Excel ou LibreOffice: as fórmulas e os totais iguais.

## Outros erros para procurar
- Inserir linha acima de um PROCV, de um ÍNDICE/CORRESP e de uma fórmula com LIN(): os valores devem acompanhar.
- Inserir coluna numa planilha com PROCV (o número da coluna do PROCV não muda sozinho, igual ao Excel).
- Fórmula que derrama (SEQUÊNCIA, FILTRO) perto da linha inserida.
- Nome definido que aponta para a faixa onde se inseriu.
- Digitar muito rápido em várias células seguidas, depois Ctrl+Z várias vezes.
- Planilha com mais de 300 mil células numa aba: deve avisar que parou de ler (limite L-07).

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
