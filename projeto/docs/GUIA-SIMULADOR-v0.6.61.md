# Roteiro curto · regras [R9] e [R9b] Restaurar backup (v0.6.61)

O emulador do Firestore não baixa aqui; a prova é no console do Firebase, aba Regras. A parte que o Simulador consegue provar são as **negativas** (o que NÃO pode). A parte que pode (criar e apagar com a marca) se prova com o próprio app, no passo 8, porque o Simulador não sabe pôr "a hora do servidor" no registro.

## Antes
1. Copie as regras de hoje para um arquivo (volta em segundos, se precisar).
2. Cole `REGRAS-FIRESTORE-EFCwork-v0.6.61-PROPOSTA.txt` inteiro no editor (ele substitui o da v0.6.60; se você já colou o da v0.6.60, cole este por cima). Não publique ainda. Se aparecer X vermelho em alguma linha, mande o print.

## Preparo (2 documentos à mão, no Firestore)
- `sv2_users/teste_colab`: `perfil: "secundario"`, `estrela: false`, `atrib: { almox: true }`.
- Um Principal de verdade (o seu uid). No Simulador, use "Autenticado" com o uid indicado em cada teste.

## Simulador (o resultado esperado está entre colchetes)
1. Com o uid `teste_colab`: create em `sv2_tarefas/x1` com `restauradoPor: "teste_colab"`, `restauradoLote: "rs-t"` [Negado: só o Principal restaura].
2. Com o **seu uid**: create em `sv2_chat/x1` com `porId: "outro"`, `texto: "x"` e **sem** `restauradoPor` [Negado: a regra da conversa pede autor = você e a [R9] pede a marca].
3. Com o seu uid: create em `sv2_audit/x1` com `restauradoPor: "<seu uid>"` e `restauradoLote: "rs-t"` [Negado: a auditoria não é restaurável].
4. Com o seu uid: create em `sv2_inventada/x1` com `restauradoPor: "<seu uid>"` e `restauradoLote: "rs-t"` [Negado: coleção fora da lista].
5. Com o seu uid: delete em `sv2_tarefas/qualquer` de um registro **comum** (sem `restauradoPor`) [Negado: ninguém apaga o que não foi restaurado].
6. Com o uid `teste_colab`: delete em qualquer registro [Negado].

### Novos da v0.6.61 · a marca de restauração não se põe nem se muda numa edição
Para estes, crie à mão `sv2_tarefas/teste_marca` com `titulo: "TESTE marca"` (sem marca nenhuma) e `sv2_tarefas/teste_marca2` com `titulo: "TESTE marca 2"`, `restauradoPor: "<seu uid>"`, `restauradoLote: "rs-t"` e `restauradoEm` = um carimbo de data (timestamp) de agora.
7a. Com o seu uid: update em `sv2_tarefas/teste_marca` mudando só `titulo` para "TESTE marca mudado" [Permitido: edição normal].
7b. Com o seu uid: update em `sv2_tarefas/teste_marca` acrescentando `restauradoPor: "<seu uid>"` [Negado: não se põe a marca numa edição].
7c. Com o seu uid: update em `sv2_tarefas/teste_marca2` mudando só `titulo` (a marca fica igual) [Permitido].
7d. Com o seu uid: update em `sv2_tarefas/teste_marca2` trocando `restauradoLote` para "rs-outro" [Negado: não se muda a marca].
7e. Com o seu uid: delete em `sv2_tarefas/teste_marca` [Negado: nunca teve marca].

## Prova de verdade, com o app (precisa do Firebase real e da v0.6.61 no ar)
7. Administração › Sobre mostra 0.6.61.
8. **Restaurar e Desfazer com 2 registros de teste:**
   - a. Em Tarefas, crie 2 tarefas chamadas "TESTE restaurar 1" e "TESTE restaurar 2".
   - b. Administração › Backup › **Salvar backup** (sem fotos). Guarde o arquivo.
   - c. No console do Firebase, Firestore, coleção `sv2_tarefas`: apague à mão esses 2 documentos.
   - d. Administração › Backup › **Restaurar um backup** › Abrir (senha) › escolha o arquivo › na prévia deixe marcada **só** Tarefas (deve mostrar 2 novos) › Restaurar (senha de novo).
   - e. Esperado: baixa uma cópia de segurança; "entraram 2 registros"; as 2 tarefas voltam a aparecer; no console, cada documento tem `restauradoPor`, `restauradoEm` e `restauradoLote`.
   - f. Toque em **Desfazer a restauração** › Desfazer. Esperado: as 2 tarefas somem de novo (apagadas), e nenhuma outra tarefa some.
9. **Conflito:** restaure o mesmo arquivo de novo, só Tarefas. Esperado: 0 novos (as outras tarefas já existem) e nada é alterado.
10. Se o passo 8 der "o Firebase negou", **não repita**: diga o texto do aviso e confira se as regras novas foram publicadas (passo 2). Se aparecer "too many document access calls", diga: o app grava 10 por vez e eu reduzo o número.

Se todos baterem, publique as regras. Depois apague o que sobrar de teste (`sv2_users/teste_colab`, `sv2_tarefas/teste_marca`, `sv2_tarefas/teste_marca2` e as tarefas de teste).

**Atenção (Simulador):** se o Simulador tratar o "update" como gravar o documento inteiro, o 7c pode precisar de todos os campos do documento (inclusive a marca igual). Se algum resultado vier diferente do esperado, mande o print com o número.

**Sem provar aqui:** as regras no Firebase real (só o Simulador e o passo 8 provam) e o limite de consultas por lote com a regra nova.
