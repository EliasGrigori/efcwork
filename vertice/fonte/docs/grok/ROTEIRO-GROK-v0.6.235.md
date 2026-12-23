# Roteiro do Grok · Vértice Docs v0.6.235 (Estabilidade e rapidez)

Use só dados inventados. Ramo `lote08300`, não publicada (as quatro, v0.6.234 a v0.6.237, vão juntas). No ar: v0.6.233.

## O que foi feito
1. Mexer na tela não faz mais o navegador recalcular a aparência de tudo (vale para o app inteiro).
2. Zoom do Quadro grande: a camada não é mais desfeita e refeita a cada passo.
3. Planilha pesada: escrever, inserir linha e abrir ficaram mais rápidos.
4. Achada a causa das 5 falhas antigas dos testes. Quatro eram do próprio teste (e mais um apareceu agora, da bolinha dos botões); o conserto espera o aprovado do Elias (V235-T1).

## Como conferir
- 235.1 Quadro com mais de mil post-its: zoom com Ctrl + roda, ida e volta, sem engasgar; clicar num post-it logo depois do zoom escolhe o certo.
- 235.2 Planilha com 30 mil linhas: escrever texto e número, inserir linha, rolar, Ctrl+End.
- 235.3 A sugestão de texto da coluna (escrever o começo de um nome que já existe) continua igual, com acentos e maiúsculas.
- 235.4 WordArt transformado: ao escrever nele, o desenho some e volta depois.

## Limites conhecidos
Inserir linha em planilha muito grande ainda para a tela alguns segundos em computador fraco.

## Outros erros para procurar
- Zoom com dois dedos no toque; arrastar o fundo logo depois do zoom; Quadro no Cwork.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
