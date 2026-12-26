# Roteiro do Grok · Vértice Docs v0.6.258 (Somar várias abas e contas que faltavam)

Use só dados inventados. **Está no ar** (as oito, v0.6.258 a v0.6.265, foram juntas). Confira no rodapé do menu: Vértice Docs v0.6.265.

## O que foi feito
`=SOMA(Jan:Dez!C1)` calcula de verdade, com MÉDIA, CONT.NÚM, MÁXIMO e outras. Cálculo iterativo para a conta que depende dela mesma. Conta com outro arquivo mantém o vínculo. `mar/2026` vira data.

## Como conferir
- 258.1 Faça abas Jan, Fev, Mar e Total. Em Total, escreva `=SOMA(Jan:Mar!B2)`. Mude um valor em Fev: o total muda.
- 258.2 Digite `=SOMA(`, clique na aba Jan, segure Shift, clique em Mar e na célula B2: a conta se monta sozinha.
- 258.3 Arraste uma aba para dentro e para fora do intervalo; renomeie e exclua a da ponta. Compare com o Excel.
- 258.4 Fórmulas > Cálculo Iterativo: ligue e faça uma conta que depende dela mesma. Desligado, avisa e dá 0.
- 258.5 Digite `mar/2026` e `15 de março`: viram data. `R-2026` continua texto.
- 258.6 Salve como .xlsx e .ods e abra no **Excel de verdade** e no LibreOffice.

## Limites conhecidos
Ver L-172 na memória.

## Outros erros para procurar
- nome de aba com espaço, acento e aspas; aba escondida no meio; conta com várias abas dentro de SE.

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos). O que não der para testar, diga por quê.
