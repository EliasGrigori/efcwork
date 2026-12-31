# Roteiro do Grok · Vértice Docs v0.6.302 (Excel: altura da linha e vista de cada aba)

Use só dados inventados. **Está no ar** (as oito, v0.6.298 a v0.6.305, foram juntas; o Cwork não mudou). Confira no rodapé do menu: Vértice Docs v0.6.305 ou mais nova.

Não precisa de login. Os códigos T são só deste roteiro: use o mesmo código no resultado. **Teste-altura-e-vista.xlsx vai junto.**

## O que foi feito
A linha cresce com o texto; cada aba volta onde estava, aqui e no Excel.

## Como conferir
- **T302-01** Teste-altura-e-vista.xlsx: abre na aba Resumo. Na aba Lotes, a linha 2 aparece com o texto inteiro.
- **T302-02** Numa célula com Quebrar Texto, digite um texto comprido: a linha cresce. Apague: volta.
- **T302-03** Mude a altura de uma linha à mão e digite: ela não muda.
- **T302-04** Vá para a célula C150, mude de aba, feche e abra o arquivo: volta na C150. Salve como Excel e abra no Excel: na mesma aba e célula.
- **T302-05** (D-223) Planilha com 100 mil linhas: Salvar como Excel e tente rolar durante a montagem.
- **T302-06** (D-224) Zoom de 80% e Salvar como .ods: o LibreOffice abre com 80%.

## Limites conhecidos
O arquivo salvo aqui e reaberto aqui abre na primeira aba.

## Outros erros para procurar
Linha escondida ou filtrada que aparece; altura errada na impressão.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
