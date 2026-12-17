# Cwork v0.6.100 · Inspeções, varredura versão 2 (ITENS 1017 a 1026), aprovados em 17/12/2026

Página `aprovacao-inspecoes-1017-a-1026.html`: os 10 itens Passa; "Pode publicar e iniciar a próxima etapa". O Vértice e o Monitoramento não foram mexidos. Firebase: nada novo.

## O que mudou
1. **ITEM 1017** Cloro: o número do A fazer sem caixinha.
2. **ITEM 1018** Cloro no celular: o nome do A fazer inteiro; os botões descem para a linha de baixo.
3. **ITEM 1019** As explicações saem de baixo dos campos e vão para o ícone de informação (lcDica): Foto da Nova verificação e de Medir de novo; Foto e Gravidade do Novo apontamento (o texto da Gravidade é o de antes, das quatro gravidades); nota de Bebedouros e de Setores (no ícone do título da janela).
4. **ITEM 1020** Tirar foto com o ícone da câmera (novo) e Galeria com o de imagem.
5. **ITEM 1021** Apontamentos no celular: Pareto e Setores só com o ícone; os três botões numa linha.
6. **ITEM 1022** Apontamentos na tabela padrão com partes na aba: Em aberto, Resolvidos, Não procede, Todos; urgente em aberto acende a bolinha. Colunas: Categoria (clipe se tem foto), Setor, O que foi visto, Gravidade, Situação (com NC e reincidência, como no cartão), Origem, Data (com a hora), Quem, Encarregado. "Esta semana" e "Meus" ficam nos filtros das colunas.
7. **ITEM 1023** Pareto no celular: o nome inteiro, em cima da barra.
8. **ITEM 1024** Auditoria: Agrupar e Dentro num botão só, com painel (Esc fecha).
9. **ITEM 1025** Auditoria: número do grupo sem caixinha; Apresentar como ícone, junto do imprimir.
10. **ITEM 1026** Auditoria: a escolha da RNC vai para a aba (abre na última escolhida); no celular, Apresentar só com o ícone.

Depois da aprovação, ao rodar os testes antigos, apareceu que a tabela tinha deixado de fora a reincidência, a origem e a hora que o cartão mostrava: entraram nas colunas Situação, Origem e Data, sem mudar o desenho aprovado.

## Testes
- Novo `t_v06100.js`: 51 ok (PC e celular); falha na v0.6.99.
- Testes que ficaram velhos e foram consertados: 19 aceitavam só versões de dois números no fim (agora aceitam 0.6.100 em diante); t_v061, t_v06141 e t_v06142 conferiam os cartões dos Apontamentos (agora conferem o mesmo na tabela); t_v061 conferia a explicação da Gravidade embaixo do campo (agora no ícone).
- Bateria: 139 de 139 (t_v0686v fora, depende do Vértice); t_v0415 e t_v0634 falharam só com vários testes ao mesmo tempo e passam sozinhos.
- Medidor estrito: 0 defeitos, 88 ajustes (igual à v0.6.99); o giro da setinha do Agrupar respeita o "movimento reduzido".
