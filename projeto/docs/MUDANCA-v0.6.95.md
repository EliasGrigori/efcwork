# Cwork v0.6.95 (08/12/2026) · A porta do Monitoramento aceita aplicações e chuva (Monitoramento v0.7.30, ITENS 930 e 931)

- monitora.js: MN_COLS ganhou 'aplicacoes' e 'chuva' (mon_aplicacoes e mon_chuva). Como as anotações: quem tem o Monitoramento lê o de todos e grava o seu (porUid carimbado); não é só do Líder.
- docs/REGRAS-FIRESTORE-EFCwork-v0.6.95-PROPOSTA.txt: o bloco [R13] com as duas coleções (lê quem tem acesso; cria e muda o seu; o Líder ★ e o Administrador mudam o de qualquer um; não se apaga, só a limpeza dos dados de teste). Substitui o da v0.6.74: COLAR NO FIREBASE (Firestore › Regras) antes de usar as aplicações e a chuva na conta real.
- base.js: VERSAO 0.6.95.
- Testes: t_v0695 novo (12 ok; com a v0.6.94, 8 falhas).
