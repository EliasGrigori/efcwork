# Guia do Simulador de Regras · v0.6.74 (limpeza dos dados de teste, regra [R12])

Antes: cole pelo PC o arquivo `REGRAS-FIRESTORE-EFCwork-v0.6.74-PROPOSTA.txt` (substitui a v0.6.72; leva tudo dela). Depois, em Firestore › Regras › Simulador, tipo **delete**, Autenticado. Use só registros de TESTE.

Prepare no console dois registros em `mon_visitas` (ou escolha dois que já existam): um com o campo `testeConta` = true (gravado por uma conta de teste) e um sem esse campo.

1. Seu UID (Administrador), apagar `mon_visitas/<o que TEM testeConta>`: **permitido**.
2. Seu UID (Administrador), apagar `mon_visitas/<o que NÃO tem testeConta>`: **negado**.
3. UID de um Líder ★ que não é Administrador, apagar `mon_visitas/<o que TEM testeConta>`: **negado**.
4. UID de um Colaborador, apagar o mesmo: **negado**.
5. Seu UID, apagar `mon_historico/<um com testeConta>` (se houver): **permitido**. E `update` no mesmo: **negado** (o histórico nunca muda).
6. Seu UID, apagar `sv2_talhoes/<qualquer talhão>`: **negado** (talhão não se apaga; desativa em Coletas › Cadastros).

Responda OK/FALHOU em cada um. Sem a regra colada, a tela Dados de teste mostra "a nuvem recusou (falta colar as regras v0.6.74 no Firebase)" e nada some.
