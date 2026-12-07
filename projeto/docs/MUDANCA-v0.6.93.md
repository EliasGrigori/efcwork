# Cwork v0.6.93 · Varredura versão 2 · Qualidade (ITENS 863 a 875), aprovados em 07/12/2026

Página de aprovação `aprovacao-qualidade-863-a-875.html` (fotos do app de verdade v0.6.92 com dados inventados, só nomes de teste). Respostas de 07/12 12:52: todos PASSAM, e "Aprovado pode publicar". Firebase: nada a mudar.

## O que mudou
1. **ITEM 863** Análise de problemas na tabela padrão (menu em cada coluna, colunas, planilha e impressora), com as partes na aba: Em aberto, Concluídas, Canceladas e Todos; bolinha vermelha onde há prazo vencido. Saíram os cartões e o filtro separado.
2. **ITEM 864** Bugs e sugestões: Em aberto e Finalizados são partes na aba. Saíram o botão do visto e o nome "· Finalizados". Como antes: em Em aberto aparecem Prioridade e Data; em Finalizados, "Finalizado em" (em Todos, as três).
3. **ITEM 865** Ícone de informação com um número por linha, cada um com o seu nome: Não conformidades (Em aberto, Vencidas, Fechadas), Análise (Em aberto, Com prazo vencido, Total), Treinamentos (Programados, Realizados em 2026, Horas em 2026), Bugs (Em aberto, Novos para ver, Finalizados). Zero aparece como zero.
   **Pedido do Elias no comentário:** "tem item sem valor nenhum". Era um defeito do app: no celular a janelinha passava da borda da direita e os números ficavam fora da tela. Agora ela fica sempre dentro da tela (vale em todas as páginas).
4. **ITEM 866** Bugs e sugestões no celular: "Reportar ou sugerir" com a largura do nome, à direita.
5. **ITEM 867** Rodapé das janelas (apontamento com NC, NC da auditoria, relato de Bugs e os outros com a mesma peça): cada botão com a largura do nome, mesma altura; o principal à direita. **Pedido do comentário:** "Mudar gravidade" virou "Gravidade".
6. **ITEM 868** DEFEITO: o texto pequeno embaixo do nome da janela não começa mais com "·" quando desce para a linha de baixo.
7. **ITEM 869** DEFEITO: "Registrado por" sem o nome mostra só a data.
8. **ITEM 870** DEFEITO: "Abertas (inclui as vencidas)" virou "Abertas e vencidas" (cabe inteiro).
9. **ITEM 871** Análise: o quadro do problema sem caixa.
10. **ITEM 872** Análise: Planejar, Fazer, Checar e Agir com a peça das abas, numa linha, sem o texto pequeno.
11. **ITEM 873** Análise: uma linha só com "Falta: ..." em amarelo; o que a análise pede fica atrás do ícone de informação.
12. **ITEM 874** Formulários da Qualidade: as explicações longas saíram de baixo dos campos e ficam atrás do ícone de informação ao lado do nome da janela (Reportar ou sugerir, Nova análise, Novo treinamento, Folha por pessoa). Os avisos de situação continuam.
13. **ITEM 875** Tema claro conferido.

Também: no celular, a aba aberta (agora com o nome da parte) aparece sempre na faixa das abas; antes, mover a faixa zerava a rolagem e ela ficava escondida à direita.

## Onde está no código
- `anp.js` (863), `bugs.js` (864, 874), `nc.js` (865, 870, 874), `treino.js` (865, 869, 874), `apont.js` e `apont.css` (867), `analise.js` e `analise.css` (871 a 873).
- `tabela.js`: `metaN` (linha do ícone com nome e número), `ajuda` na janela (ícone ao lado do nome), `gvDetLinha` (868), coluna com `partes` (só aparece nessas partes).
- `cabpad.js`: `hpDentro` (a janelinha dentro da tela) e as linhas com `data-rot`/`data-val`. `casca.js`: `csAbaCentra`.

## Testes
- Novo `tools/testes/t_v0693.js`: 47 ok no PC e 48 no celular; na v0.6.92 no ar, 23 falhas.
- Atualizados às regras aprovadas: t_v061, t_v06141, t_v06142 (rodapé com a largura do nome, "Gravidade"), t_v0612 e t_v0616 (o ícone de informação), t_v0616 (Finalizados como parte), t_v063 (a tabela da Análise), t_v0692 (aceita a versão seguinte); base do t_html_seg com `regra` e `o.ajuda` (montados só com esc() e textos fixos).
- Bateria: 131 de 131 passam (t_v034 e t_v0671 falharam só com a máquina carregada e passaram sozinhos); t_v0686v continua fora (depende do Vértice).
- `medir.js --estrito`: 0 defeitos, 88 ajustes (igual). Pego pelo medidor e consertado antes: o ícone de informação da janela com 30 px.
- Ferramentas da página: `tools/visual/v0863`.

Não provado: celular de verdade e Firebase de verdade.
