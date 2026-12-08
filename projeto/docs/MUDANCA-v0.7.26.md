# Monitoramento v0.7.26 (08/12/2026) · Semana no PC e ordem por prioridade (ITENS 904 e 905)

- Semana no PC usando a largura (ITEM 885, OPÇÃO 2): semanapc.js novo (prefixo sem). No PC (900 px ou mais), a lista vira a tabela esticada (Talhão, Situação, Pior praga, Última visita, Vence) separada em Atrasados, Hoje e Próximos dias; do lado, o mapa da semana (cada talhão pela cor do vencimento; tocar abre a área; desmontado ao sair, n._fim), a situação dos talhões (Dano, Controle, Equilíbrio, Sem situação, Sem visita) e as pragas acima do limite. No celular nada muda (as linhas de sempre; a tabela e o lado ficam escondidos).
- Ordem por prioridade (ITEM 889): dentro de cada grupo, Dano, Controle, o resto; empate pelo mais atrasado. "Prioridade | Vencimento" no cabeçalho (data-act semOrd), guardado em localStorage monitoramento-semana-ordem. Vencimento = a ordem de antes.
- semRef() atualiza a lista, o resumo e as cores do mapa (o toque no dia e a atualização dos dados passam por ele, app.js).
- telas2.js: T.semana com .sem-pc/.sem-esq/.sem-lado; semLista devolve .sem-rows (celular) e .sem-tw (PC). montar.py: semanapc depois de telas2.
- Cantos da Semana no PC: os cartões usam var(--rs) (7 px) e a legenda é redonda: 2 tipos de canto (antes 3).
- Testes: t_v0726 novo (21 ok; falha na v0.7.25). Ajustado: t_v0631 (a regra 478 "Semana estreita e centralizada no PC" foi trocada pelo ITEM 885).
- Suíte inteira (74) e os 20 testes da Cwork que abrem o Monitoramento: só as falhas que já existiam na 0.7.24 (t_v0616, t_v0714, t_v0716; Cwork t_v0666 "guardadores"). Os 4 testes dentro da Cwork (RAIZ) passam.
- Auditoria visual (Semana, Mapa, Atividades e Talhões, celular e PC, claro e escuro): 0 botão pequeno, 0 contraste, 0 erro, sem rolagem para o lado, até 6 tamanhos de letra, até 3 tipos de canto.
- Não provado: celular real; tela de PC muito larga (acima de 1500 px o lado tem 400 px, só olhado na foto de 1280).
