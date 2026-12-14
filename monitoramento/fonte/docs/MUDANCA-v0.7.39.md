# v0.7.39 · toque no mapa (13/12/2026) · ITEM 972

**Correção da Fase 0.** A Fase 0 disse que os 4 botões da barra do mapa (medir, halos, ver todos, onde estou) tinham 34 px no celular. Estava errado. A barra já tem 44 px. Os "4 abaixo do mínimo" que a auditoria contava em 8 telas eram as **etiquetas das áreas** no mapa (TD01, TD02...), com 34 px.

As etiquetas não respondem ao toque: o toque passa para a área embaixo, que é grande. Mas o Leaflet as marcava como botão (`role="button"` e `tabindex="0"`). Então o leitor de tela e o Tab do teclado no PC paravam em cada etiqueta: eram 12 paradas antes de chegar aos botões do mapa.

## O que muda
- As etiquetas do mapa geral, de Talhões e do editor do pivô ganharam `keyboard: false`. Não são mais botão: o Tab vai direto para os botões do mapa. Na tela, nada muda.
- Com isso, a auditoria visual passa a ter **0 botão abaixo de 44 px** no Mapa, no Filtro, em Monitorar e em Talhões, no celular e nos dois temas.
- Sobre a sua resposta "Só a barra do mapa": a barra já estava certa, então não mudei nada nela. As opções da lista do filtro, quando aberta, têm 41 a 42 px. Elas ficaram como estão, porque não estavam no pedido.

## Ferramenta (não muda o app)
- `montar.py`: com a lista do dono e sem o kit em `scripts/sabia/`, a montagem **para com erro** (resposta do dono, 13/12). Antes, montava sem conferir e sem avisar: provado com a `montar.py` da v0.7.38, que saiu com código 0.

## Provas
- Teste novo `a_toque.mjs`: falha na v0.7.38 ("12 etiquetas marcadas como botão") e passa na v0.7.39. Usa o mesmo critério do kit para "o que aparece na tela".
- Teste novo em `u_sensivel.mjs`: a montagem sem o kit para com erro.
- Print do foco do teclado no PC: na v0.7.38 o 11º Tab cai na etiqueta do TD02; na v0.7.39 cai no botão de girar o mapa.
