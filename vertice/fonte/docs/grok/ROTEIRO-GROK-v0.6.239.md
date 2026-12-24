# Roteiro do Grok · Vértice Docs v0.6.239 (Teste de Hipóteses e Planilha de Previsão)

Use só dados inventados. Ramo `lote08340`, não publicada (as quatro, v0.6.238 a v0.6.241, vão juntas). No ar: v0.6.237. Arquivo de apoio: `Teste-excel-v0.6.241.xlsx` (senha de tudo: **teste**).

## O que foi feito
Dados › Previsão: Teste de Hipóteses (Gerenciador de Cenários, Atingir Meta, Tabela de Dados) e Planilha de Previsão. Vão e voltam no Excel.

## Como conferir
- 239.1 Aba Hipóteses do arquivo de apoio (antes, desproteja a pasta): Atingir Meta com Resultado B6, Precisa dar 20000, Mudando B1: dá 39,33. Ctrl+Z volta.
- 239.2 Mude B3: a tabela D1:G4 muda sozinha. Crie outra com uma entrada só.
- 239.3 Cenários: Mostrar Safra boa e Safra ruim; Resumo com resultado B6.
- 239.4 Aba Colheita, clique em B5, Planilha de Previsão até 01/12/2026: aba nova com 12 meses e gráfico.
- 239.5 Salvar como Excel e abrir no **Excel de verdade**: Teste de Hipóteses mostra os cenários, a tabela recalcula, sem mensagem de reparo.
- 239.6 Celular (390 px): as quatro janelas cabem.

## Limites conhecidos
Tabela de Dados precisa da célula de entrada na mesma aba (como no Excel). O resumo dos cenários não muda sozinho (como no Excel). Previsão pode diferir um pouco da do Excel.

## Outros erros para procurar
- Atingir Meta sem resposta (B1*B1 = -5); célula com fórmula em Mudando; Tabela de Dados com linha inserida no meio; cenário depois de excluir a linha da célula; previsão com datas repetidas ou faltando.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
