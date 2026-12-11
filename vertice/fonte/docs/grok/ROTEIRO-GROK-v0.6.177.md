# Roteiro do Grok · Vértice Docs v0.6.177 (limites da Planilha e abas)

Use só dados inventados. Ramo `lote0830`, não publicada.

## O que foi feito
1. A aba abre onde estava no Excel (célula do canto, célula escolhida e zoom) e o arquivo salvo leva a vista de volta. Também com painel congelado.
2. Os ícones da formatação condicional saem na prévia de Imprimir e no PDF.
3. As 8 abas da Planilha conferidas em 1366, 1920 e 390 px, claro e escuro.
4. Lista de funções (docs/features.csv) com 19 linhas antigas atualizadas.

## Como conferir
- No Excel, faça uma planilha com 100 linhas, role até a linha 40, escolha B45:C47, ponha zoom 80% e salve. Abra no app: aparece a linha 40 em cima, B45:C47 escolhidas e 80%.
- Salve no app como Excel e abra no Excel: abre na mesma vista.
- Faça o mesmo com a linha 1 congelada.
- Abra `testes/amostras/amostra-v06176.xlsx`, Arquivo › Imprimir: a prévia mostra a escala de cor e as setas. Baixar PDF: o PDF também.
- Passe pelas 8 abas da Planilha em 1366 px, tema claro e escuro: nada no "Mais", nada cortado. No celular (390 px) as abas abrem sem passar da tela.

## Outros erros para procurar
- Planilha do Excel com várias abas, cada uma com vista e zoom diferentes: trocar de aba.
- Vista apontando para além do fim da planilha.
- Abrir, rolar no app, salvar: a vista que vai para o arquivo é a que veio (limite L-118, de propósito).
- Impressão com "Mostrar só o ícone" e com a página em paisagem.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
