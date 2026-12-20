# Cwork v0.6.101 · Início, varredura versão 2 (ITENS 1027 a 1033), aprovados em 19/12/2026

Página `aprovacao-inicio-1027-a-1033.html`: os 7 itens Passa; "pode publicar e iniciar a próxima etapa". O Vértice e o Monitoramento não foram mexidos. Firebase: nada novo.

## O que mudou
1. **ITEM 1027** Pede atenção: o número sem caixinha, na cor do aviso (vermelho, dourado ou normal). `moderno.css`
2. **ITEM 1028** O total ao lado do nome dos painéis do Início (Pede atenção, Minhas tarefas, Próximas coletas) sem caixinha, como os totais das tabelas. `inicio.css`
3. **ITEM 1029** Próximas coletas: o dia sem caixinha; hoje em dourado só pela cor da letra. `moderno.css`
4. **ITEM 1030** Minhas tarefas no celular: o nome da tarefa inteiro (quebra a linha); a situação continua à direita. No PC não muda. `tarefas.css`
5. **ITEM 1031** Tarefa sem prazo: sem a pílula "no prazo" (estava errada); em andamento e para conferir continuam aparecendo. `tarefas.js`
6. **ITEM 1032** Nova tarefa ou rotina: a explicação da rotina ("Depois de..., a próxima será em...") saiu de baixo do campo e foi para o ícone de informação ao lado de "Repete" (tocar mostra, tocar de novo esconde). `tarefas.js`, `lanca.css`
7. **ITEM 1033** Atalhos: sem nenhum atalho ainda, o painel some (no lugar da frase). `inicio.js`

## Testes
- Novo `t_v06101.js`: 27 ok (PC e celular); falha na v0.6.100.
- t_html_seg acusou uma variável nova dentro do HTML (o painel Atalhos): reescrito sem a variável; passa.
- Bateria: 138 de 138 (t_v0686v fora, depende do Vértice); t_v034, t_v0415, t_v0634 e t_v0671 falharam só com vários testes ao mesmo tempo e passam sozinhos.
- Medidor estrito: 0 defeitos, 88 ajustes (igual à v0.6.100). Só nas telas do Início, antes da mudança: 0 defeitos.
- Fotos e proposta: `projeto/tools/visual/v1027` (semear-ini.js só com nomes de teste, cap-ini.js, proposta-ini.js, monta-ini.py, medir-inicio.json).
