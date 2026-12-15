# Cwork v0.6.98 · Impressos com documento renovado no Vértice (ITENS 1006 a 1008), aprovados em 14/12/2026

Pedido V184-SUG do Vértice, aprovado pelo Elias em 12/12. Página `aprovacao-impressos-renovado-1006-a-1008.html` (fotos da v0.6.97 no ar, três PDFs inventados só na memória). Respostas de 14/12 09:33: 1006 OPÇÃO 1, 1007 e 1008 Passa; "Pode publicar". O Vértice não foi mexido. Firebase: nada a mudar.

## O que mudou
1. **ITEM 1006 OPÇÃO 1** Quando o Vértice renova um PDF externo (o antigo ganha `substituido`, o novo `renovaDe`), o antigo vai para a parte **Obsoletos** dos Impressos com a situação **Substituído**; a pasta mostra só o vigente. Antes os dois apareciam como Vigente.
2. **ITEM 1007** Na janela: o novo tem a linha **Renova** (código, nome e data do antigo); o antigo tem o aviso vermelho "Substituído em ... por ...: este PDF não imprime mais. Use o vigente.", a linha **Vigente** e, no rodapé, **Baixar** e **Abrir o vigente** (sem Imprimir e sem o lápis de trocar). O antigo também não imprime se chamado por outro caminho.
3. **ITEM 1008** O papel do kit (Coletas › Envio › Laboratórios) e o documento ligado a um treinamento seguem a renovação e imprimem/abrem o vigente sozinhos (`ivVigente`); a ligação guardada não muda; sem o novo na lista, vale o ligado; renovação em círculo não trava. O PDF substituído não aparece mais para anexar no kit.

## Onde está no código
- `vertice.js`: `vtnSubst` e o resumo com `renovaDe` e `substituido` (vêm da ficha guardada em `vtd_arquivos`).
- `impvt.js`: `ivLinhas` (status obsoleto), `ivVigente`, a janela (`ivGaveta`), `ivImprimir` barra o substituído, ação `iv-vigente`.
- `impressos.js` (`ipSit`: Substituído), `kit.js` (`ktDoc` e a lista para anexar), `treino.js` (`trDocDe`).

## Testes
- Novo `tools/testes/t_v0698.js`: 17 ok no PC e 17 no celular (usa a coleção vtd_arquivos da demonstração); falha na v0.6.97.
- Consertado `t_v0647` (ficou velho pelo Vértice v0.6.182 em diante, que pede a validade do documento externo ao importar: o teste marca "Não vence"); ele falhava também na v0.6.97 no ar.
- Bateria: 135 de 135 (t_v0686v continua fora, depende do Vértice).

Não provado: um PDF renovado de verdade no Vértice chegando pela nuvem ao Cwork.
