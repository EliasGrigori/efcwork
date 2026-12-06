# Testes aposentados

**v0.6.87 (06/12/2026), ITEM 767.** O Elias decidiu acabar com o preenchimento automático dos papéis do laboratório. Agora a ficha abre no Vértice para preencher à mão, e o Resumo do envio fica por cima. Os testes abaixo provavam o pedido ao Vértice e a ficha preenchida sozinha, que não existem mais:

| Teste | O que provava |
|---|---|
| t_v0633 | pedido e resposta pela caixa de troca, via preenchida e PDF guardado |
| t_v0644 | os papéis do Vértice abrindo "já preenchidos" |
| t_v0645 | uma folha por análise, e "Como preencher" |
| t_v0646 | o kit da água preenchido |
| t_v0649 | o PDF preenchido devolvido pelo Vértice |
| t_v0653v | um PDF preenchido por folha do pedido |
| t_v0681v | o pedido numa planilha com duas abas |

O fluxo novo é provado pelo `t_v0687.js`. O kit (rótulo, marcar os papéis, gaveta da remessa) continua no `t_v0610.js`.

Eles ficam guardados aqui, sem rodar na bateria, para consulta.
