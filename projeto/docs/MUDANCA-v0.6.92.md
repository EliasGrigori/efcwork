# Cwork v0.6.92 · Uma parte por vez nas tabelas com partes (ITENS 854 a 862), aprovados em 07/12/2026

Página de aprovação `aprovacao-partes-854-a-862.html` (fotos do app de verdade v0.6.91 com dados inventados; a proposta era maquete). Respostas de 07/12 11:1x: todos PASSAM, sem comentário. Pedido do Elias no comentário do ITEM 841. Firebase: nada a mudar.

## O que mudou
1. **ITEM 854** As tabelas com partes mostram só a parte escolhida. A aba aberta mostra o nome da parte com a setinha (ex.: "Formulários"); o nome da página continua no alto. A conta da tabela é da parte (trocar de parte não conta como filtro).
2. **ITEM 855** Tocar na aba já aberta abre a lista das partes: cada parte com o seu número, bolinha vermelha onde há vencido (ou não lida, nas Conversas) e o visto na escolhida. Tocar numa parte troca a tabela e fecha a lista. Esc, o voltar do celular e tocar fora fecham só a lista (tocar fora não abre a linha nem troca de aba: fecha uma camada).
3. **ITEM 856** "Todos" no fim da lista, com o total: mostra a tabela como antes, com as faixas das partes.
4. **ITEM 857** Ao voltar, a tabela abre na última parte escolhida, guardada NESTE APARELHO (`cw-tbparte-<tabela>`, como a largura das colunas). Nada vai para o Firebase. Sem escolha guardada, abre na primeira parte que tem algo.
5. **ITEM 858** Caixas d’água: Ativas (sem faixa na tabela) e Desativadas.
6. **ITEM 859** Impressos: uma parte por pasta e os Obsoletos. Pasta que só tem impresso obsoleto não vira parte vazia (o obsoleto fica em Obsoletos).
7. **ITEM 860** Treinamentos: Programados, Realizados e Cancelados. "Ver os treinamentos de uma pessoa" (na janela do treinamento) procura em todas as partes, sem mudar a escolha guardada.
8. **ITEM 861** Pessoas: Com acesso e Bloqueados.
9. **ITEM 862** Não conformidades (Vencidas, Abertas, Fechadas; bolinha nas Vencidas) e Conversas (Não lidas, Lidas; bolinha nas Não lidas).

## Onde está no código
- `tabela.js`: `tbParte`, `tbBase`, `tbPdLista`, `tbPdAba`, `tbPdAbre`, `tbPdFechou`; `tbFiltrar` corta pela parte (`semParte` para as contas da lista); a faixa da parte só aparece em "Todos"; `ddFecha` também fecha a lista das partes e devolve a camada.
- `casca.js`: depois de desenhar, a aba aberta recebe o nome da parte (antes do traço da aba ser medido).
- Configurações das tabelas: `grupos.alerta` (bolinha) em Documentos, Caixas, NC e Conversas; `grupos.nomes` (Ativas) nas Caixas.
- `tabela.css`: setinha da aba e a lista (`.tb-pdd`), com movimento reduzido.

## Testes
- Novo `tools/testes/t_v0692.js`: 46 ok no PC e 46 no celular.
- Testes de antes das partes, consertados para abrir as tabelas em "Todos" (como eram) ou ler o nome da aba em `data-tbpa`: t_v050, t_v0615f, t_v0616, t_v0626, t_v0647, t_v0648, t_v0651, t_v0652, t_v069; t_v0691 aceita a versão seguinte (não envelhece mais). A ferramenta `visual/moderno-v0615/pagina/lib.js` ganhou a opção `todas`.
- Bateria: 130 de 130 passam (t_v0634, t_v0635f e t_v0671 falharam só com a máquina carregada e passaram sozinhos); t_v0686v continua fora (depende do Vértice).
- `medir.js --estrito`: 0 defeitos, 88 ajustes (igual).
- Ferramentas da página: `tools/visual/v0854`.

Não provado: celular de verdade e Firebase de verdade.
