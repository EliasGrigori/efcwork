# Guia do Simulador · regras do Monitoramento na nuvem (Cwork v0.6.70 + Monitoramento v0.7.2)

**Para que serve:** as regras são o "porteiro" do Firebase. Elas dizem quem pode ler e gravar cada coisa. Sem as regras novas, o
Firebase recusa o Monitoramento: o app avisa "A nuvem ainda não liberou" e guarda tudo no celular, sem perder nada.
**Precisa de computador** (pelo celular não dá para copiar o arquivo inteiro). Leva uns 15 minutos.

## Antes
- Arquivo: `REGRAS-FIRESTORE-EFCwork-v0.6.70-PROPOSTA.txt`. Ele já leva tudo das versões anteriores (v0.6.60 e v0.6.61): cole só ele.
- Anote dois UIDs (Firebase › Authentication › Usuários, coluna "UID do usuário"):
  - **UID-A**: a conta de teste do Grok, com a atribuição Monitoramento em Pessoas.
  - **UID-B**: uma conta de Colaborador SEM a atribuição Monitoramento.
  - Se a conta de teste tiver "conta de teste" marcada, nos testes de gravar inclua `"testeConta": true` no documento.

## Colar
1. Firebase › Firestore Database › aba **Regras**.
2. Apague tudo o que está na caixa, cole o arquivo inteiro e toque em **Publicar**.
3. Se aparecer erro em vermelho, não publique: copie a mensagem e me mande.

## Testar no Simulador (botão "Playground das regras" ou "Simulador", na mesma aba)
Em cada teste: escolha o tipo, escreva o caminho, ligue **Autenticado**, cole o UID e toque em **Executar**.

| # | Tipo | Caminho | UID | Dados do documento | Esperado |
|---|---|---|---|---|---|
| 1 | get | `mon_pragas/qualquer` | UID-A | — | Permitido |
| 2 | get | `mon_pragas/qualquer` | UID-B | — | **Negado** |
| 3 | create | `mon_notas/teste1` | UID-A | `{"porUid": "UID-A", "assunto": "teste"}` | Permitido |
| 4 | create | `mon_notas/teste2` | UID-A | `{"porUid": "outro", "assunto": "teste"}` | **Negado** |
| 5 | create | `mon_pragas/teste3` | UID-A | `{"porUid": "UID-A", "nome": "teste"}` | **Negado** (só Líder ou Administrador) |
| 6 | create | `mon_pragas/teste3` | o seu UID (Administrador) | `{"porUid": "seu UID", "nome": "teste"}` | Permitido |
| 7 | delete | `mon_visitas/qualquer` | o seu UID | — | **Negado** (visita nunca se apaga) |

(No lugar de "UID-A" dentro dos dados, escreva o UID de verdade.)

## Depois
- Os 7 deram o esperado: me mande "regras ok" e passe o `ROTEIRO-GROK-Monitoramento-v0.7.2.md` ao Grok.
- Algum deu diferente: me mande o número do teste e o que apareceu. Para voltar atrás: na aba Regras, "Histórico" mostra a versão
  anterior; dá para restaurar com um toque.
