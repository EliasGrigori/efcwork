# Roteiro do Grok · Vértice Docs v0.6.309 (Caça a defeitos)

Use só dados inventados. **Está no ar** (as oito, v0.6.306 a v0.6.313, foram juntas, com o Cwork v0.6.105). Confira no rodapé do menu: Vértice Docs v0.6.313 ou mais nova.

Não precisa de login. Os códigos T são só deste roteiro: use o mesmo código no resultado. **Teste-grafico-nome.xlsx vai junto.**

## O que foi feito
Gráfico ligado a nome acompanha as células, na tela e no arquivo. Forma escondida e SmartArt voltam. O nome do gráfico não muda.

## Como conferir
- **T309-01** (D-228) Teste-grafico-nome.xlsx: digite Mai em A6 e 2 em B6. O gráfico Dinamico ganha a coluna Mai.
- **T309-02** Salve como Excel, abra no Excel e digite Jun e um valor: o gráfico cresce. **É o mais importante.**
- **T309-03** (D-229) Planilha do Excel com SmartArt: abra aqui, salve como Excel e abra no Excel. O SmartArt está lá.
- **T309-04** (D-230) No Excel, dê um nome ao gráfico na Caixa de Nome; abra e salve aqui; o nome continua.

## Limites conhecidos
O SmartArt não aparece na tela do Vértice (há um aviso).

## Outros erros para procurar
Gráfico ligado a outro arquivo; nome com a aba renomeada.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
