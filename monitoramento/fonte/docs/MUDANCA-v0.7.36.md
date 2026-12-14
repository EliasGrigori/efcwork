# v0.7.36 · estádio da área (13/12/2026) · ITEM 965

Assunto único: o estádio fenológico passa a ser **da área, um por visita** (regra do dono, 11/12: "o estádio fenológico não é por planta, é por área"). Trazido da linha paralela (v0.6.27, ITEM 518 de lá), com o "Trocar" valendo para a visita toda (resposta do dono, 13/12).

## O que muda na tela
- **Ponto 1:** o campo se chama "Estádio da área", com a linha "Toque em um. Vale para todos os pontos desta visita." e os 4 botões. Sem escolher, o ponto não salva ("Toque no estádio da área antes de salvar"), como antes.
- **Ponto 2 em diante:** em vez dos 4 botões, uma linha com o estádio escolhido e o botão **Trocar**.
- **Trocar:** abre os 4 botões. O estádio novo vale para a visita toda. Se já há pontos marcados, aparece o aviso "Estádio da área: Floração. Vale também para os 2 pontos já marcados".
- **Ficha do ponto (visita salva):** "Estádio da área" nas visitas novas; "Estádio da planta" nas antigas, que têm o estádio em cada ponto.
- **Resumo da área:** o estádio aparece na linha de baixo do título ("Média de cada indicador · visita 19/11 · Frutificação").
- **Mapa › Pintar por › Estádio:** usa o estádio da visita. A legenda passa a dizer "Estádio da área na última visita" (antes, "Estádio mais marcado na última visita").

## Dados
- A visita ganha o campo `estadio` (0 a 3). Os pontos novos não têm mais `estadio`.
- **Visitas antigas** (estádio em cada ponto): continuam abrindo. A ficha do ponto mostra o do ponto; o Resumo e o mapa usam o mais anotado nos pontos (`estVisita`).
- **Visita em aberto de antes da versão** (rascunho com `estPadrao`): o estádio só passa para a visita se todos os pontos já marcados tiverem o mesmo; senão a pessoa escolhe de novo.
- Nuvem: a regra de `mon_visitas` não limita campos; o campo novo entra sem mudar as regras (conferido só lendo as regras v0.6.97). O Cwork não lê o estádio das visitas do Monitoramento (o estádio que ele usa é o das coletas), então nada muda lá.

## Peças mexidas
`telas2.js` (estHTML, estDoRascunho, estVisita, rascunho, ponto novo, salvar ponto, salvar visita), `app.js` (est, estTroca), `telas11.js` (Nada encontrado pede o estádio da área), `telas1.js` (ficha do ponto e Resumo), `camadas.js` (Pintar por Estádio), `estilo.css` (linha com Trocar; sem tamanho de letra novo).

## Provas
- Teste novo `testes/app/a_estadio.mjs` (3 testes), escrito antes: **falha nos 3 na v0.7.35** e passa na v0.7.36.
- A suíte inteira passa (12 testes), inclusive a ida e volta da cópia, que agora leva o estádio na visita em aberto.

## Revisor novo (resposta a cada achado)
| Achado | Gravidade | Resposta |
|---|---|---|
| Dia com 2 visitas na mesma área (`Sev.juntaDia`) perdia o estádio: mapa "Sem estádio", Resumo sem estádio | Bloqueante | **Corrigido**: o dia leva o estádio da última visita com estádio. Testes novos (`u_sev`, e no `a_estadio` o dia com 2 visitas pela tela), que falham na versão sem o conserto |
| O teste não provava o Resumo e o "Pintar por" com visita nova; a legenda passava com null | Importante | **Corrigido**: o teste do dia com 2 visitas confere o Resumo, o `camGrupo` e a legenda exata; o da visita antiga também confere o `camGrupo` |
| Rascunho antigo com estádios diferentes: escolher apagava sem aviso o de cada ponto | Importante | **Corrigido**: o aviso "Vale também para os N pontos já marcados" aparece sempre que já há pontos. Apagar segue a resposta do dono (Trocar vale para a visita toda) |
| Rascunho "igual" deixava os pontos com estádio; rascunho sem `estPadrao` perdia o do último ponto | Detalhe | **Corrigido**: o estádio passa para a visita e sai dos pontos; sem `estPadrao`, vale o do último ponto (se todos iguais). Teste novo |
| Bateria a 5% salva o ponto sem estádio; a visita pode ir sem estádio | Detalhe | **Anotado** (igual à v0.7.35): a bateria salva como está, de propósito. A visita sem estádio aparece como "Sem estádio" no mapa |
| Prints do "Pintar por" iguais | Detalhe | **Corrigido** |
| Planilha e GeoJSON não levam o estádio | Detalhe | **Anotado** para o plano (nunca levaram) |
| Classe `est-falta` sem regra | Detalhe | **Corrigido**: a classe saiu (o destaque continua pelo `.est.falta`, ao tentar salvar) |
