# Guia do Simulador de Regras · v0.6.73 (o desenho do talhão em sv2_talhoes)

Não há regra nova: estes 3 testes só conferem que a regra de talhões que já está publicada aceita o desenho do jeito que o Cwork grava. Firestore › Regras › Simulador, tipo **update**, caminho `sv2_talhoes/<id de um talhão de TESTE>`, Autenticado, e nos dados do documento:
`{ "geo": "_ibE_ibE_ibE", "geoHa": 1.2, "geoFonte": "cantos", "pivoGeo": null }` (se a conta for de teste, inclua `"testeConta": true`).

1. Com o seu UID (Administrador): **permitido**.
2. Com o UID de um Colaborador (sem a estrela de Líder): **negado**.
3. Com o UID de um Líder ★ que está "só ver" em Coletas (Administração › Pessoas): **negado**.

Responda OK/FALHOU em cada um. Se o 1 der negado, me mande a mensagem: o desenho ficaria esperando no celular (nada se perde).
