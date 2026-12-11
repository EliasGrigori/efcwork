# Roteiro do Grok · Vértice Docs v0.6.172 (documento grande)

Use só dados inventados. Ramo `lote0820`, não publicada. Para ter um Word grande: `python3 scripts/gerar-doc-grande.py grande.docx 100` (dá umas 96 páginas, tudo inventado), ou um Word seu com 80 páginas ou mais, sem dado real.

## O que foi feito
1. Escrever no meio de um documento grande não trava mais: enquanto você escreve letras, as folhas esperam a pausa (até 1,2 s) e são refeitas quando você para.
2. Abrir um Word de 100 páginas caiu de uns 3,9 s para uns 1,8 s (no navegador freado); salvar como Word ficou mais rápido.
3. O parágrafo que não cabe no fim da folha agora quebra no lugar da linha e continua na folha seguinte (antes ficava inteiro na folha de cima, por cima do rodapé).

## Como conferir
- Abra o Word grande e anote quanto tempo leva até dar para escrever.
- Vá para o meio (página 40 a 50) e escreva uma frase longa sem parar: as letras aparecem sem atraso; ao parar, as folhas se arrumam (o número de páginas da barra de baixo pode mudar).
- Procure um parágrafo que passa de uma folha para a outra: o fim da folha não tem texto por cima do rodapé; o resto do parágrafo está no começo da folha seguinte.
- Escreva bastante num parágrafo do fim de uma folha até ele passar para a seguinte: a quebra acompanha.
- Enter, Ctrl+Z e Salvar como Word no documento grande; abra o salvo no Word e no LibreOffice: mesmas páginas, nada sumiu.

## Outros erros para procurar
- Escrever dentro de uma tabela, de um comentário e de uma nota de rodapé no documento grande.
- Escrever e logo em seguida rolar ou clicar em outra página (antes de as folhas se arrumarem).
- Imprimir e exportar PDF logo depois de escrever.
- Documento pequeno (1 a 3 páginas): tudo continua na hora, como antes.
- Celular (390 px) com o documento grande.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
