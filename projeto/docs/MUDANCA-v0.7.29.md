# Monitoramento v0.7.29 (08/12/2026) · Números à esquerda e os botões do mapa numa barra só (ITENS 924, 926 a 928)

Respostas de 08/12 12:48: ITENS 918 a 922 Passa (v0.7.28 aprovada); 921 com o comentário do alinhamento; 923 OPÇÃO 2. Questionário: "o que tá centralizado fica centralizado, o que tá à direita vai para a esquerda"; vale nos dois apps; "Pode iniciar" (Opus 5.5 · alto).

- ITEM 921/924: td.n e th.n à esquerda (estilo geral e .tb-t); o título da coluna de número não encosta mais à direita; o menu da coluna abre no começo dela (tabela.js tbPosMenu).
- ITEM 923/926 (OPÇÃO 2): .mon-ctl vira um cartão com o relevo da Cwork (canto 10), os .ib sem fundo, separados por linha fina; ligado = quadradinho dourado clarinho (o ::after virou o quadradinho, sem o aro de 2 px) e o ícone dourado. Os ícones gps, enquadra, regua e halo redesenhados (icones.js). No PC os botões de girar entram na barra.
- ITEM 927: o botão do norte (.mon-norte) fica fora da barra, num quadrado com relevo, acima (quando é o primeiro) ou abaixo (quando é o último), alinhado; continua com a opacidade suave.
- ITEM 928: .leg, .mon-dias e .mon-med com relevo (canto 10, desfoque de 6 px atrás).
- Testes: t_v0729 novo (35 ok; com a v0.7.28, 26 falhas). Ajustado: t_v0727 (números à esquerda). Suíte: só as falhas antigas (t_v0616, t_v0714, t_v0716); t_v041 falhou com a máquina cheia e passa sozinho. Os 4 RAIZ passam.
- Não provado: celular real.
