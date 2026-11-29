# Roteiro · gravação em lote no Firebase de verdade (v0.6.58 e v0.6.59)

**Para que serve:** até hoje só o teste do computador provou que o Almoxarifado grava várias coisas de uma vez (ou entra tudo, ou nada). Aqui você prova no site de verdade, com o Firebase de verdade. Se tudo passar, o limite de 10 gravações por vez pode subir depois (a decisão é sua).

**O que é "lote":** em vez de gravar um por um, o app manda um pacote com até 10 gravações. O Firebase aceita o pacote inteiro ou recusa o pacote inteiro. Isso evita estoque pela metade quando a internet cai.

**Antes de começar**
- Rode DEPOIS que a v0.6.59 estiver no ar (Administração › Sobre mostra 0.6.59; se mostrar outra, feche o app e abra de novo, ou use "Atualizar o app" no pé do menu).
- Use uma conta de teste, se tiver, e materiais de teste (por exemplo "Luva (teste)"). Se não tiver, crie 3 materiais de teste no Almoxarifado e, no fim, dê baixa neles. Não use material real.
- Faça no celular (é onde o app é usado) ou no computador. Anote onde fez.

## Parte A · lote da v0.6.58
1. **Entrada de 3 materiais de uma vez** (Almoxarifado › Entrada, com 3 materiais de teste, cada um com lote e quantidade). Esperado: aparece "Entrada registrada (3 itens)" e os 3 estão no saldo. Se der "negado", diga em qual passo.
2. **Saída que pega 2 lotes:** dê entrada de 5 unidades em dois lotes do mesmo material (5 + 5) e peça uma saída de 7. Esperado: Movimentações mostra 2 saídas ligadas (5 do primeiro lote e 2 do segundo), saldo final 3.
3. **Ajuste de saldo em 2 lotes:** ajuste os dois lotes de uma vez (um para mais, outro para menos). Esperado: 2 ajustes em Movimentações e os saldos novos certos.
4. **Entrada com 10 materiais** (o limite de um lote): esperado entrar tudo. Anote se aceitou.
5. **Entrada com 11 materiais** (passa do limite, o app divide em 2 pacotes): esperado entrar tudo. Anote se aceitou.

## Parte B · contagem da v0.6.59
6. Abra uma contagem só com 3 materiais de teste (um deles com 2 lotes). Quem conta digita valores diferentes do sistema nos 3.
7. Na conferência, decida: um como **Perda**, um como **Saída esquecida** (com data de ontem) e o de 2 lotes como **Quebra**.
8. **Concluir contagem.** Esperado: "concluída"; em Movimentações, **um lançamento por diferença** (o de 2 lotes gera 2 ajustes); saldos certos; o resumo da contagem lista os 3 materiais.
9. Abra a mesma contagem concluída e confira que o botão Concluir não aparece de novo (não dá para lançar em dobro).

## Como responder
Cole de volta, uma linha por passo:
- Passo 1: passou / não passou (e a mensagem de erro, se houve)
- Passo 2, 3, 4, 5, 8, 9: o mesmo
- Aparelho usado (celular ou computador) e a versão em Administração › Sobre

**Se algum passo der "negado" ou erro:** não repita; me diga o número do passo e o texto do aviso.

**Se os passos 4 e 5 passarem:** eu preparo uma versão de teste com o limite maior e outro roteiro, só se você quiser.
