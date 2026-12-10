# Monitoramento v0.7.34 (10/12/2026) · Armadilha da mosca-das-frutas como ponto fixo e a leitura (ideia 890; ITEM 952 da proposta; aprovação nos ITENS 960 a 962)

Questionário de 10/12 19:4x: ordem 1) esta versão, 2) Cwork: limites do MAD por cultura e relatório da mosca em Relatórios › Monitoramento, 3) o MAD na situação (ITEM 953 OPÇÃO 1). "Pode publicar e iniciar prx etapa" (19:28).

- armadilha.js novo (prefixo ar): arSugestao (nome por tipo), arLeitura (folha: dia, moscas; dias desde a coleta anterior e MAD na hora; últimas 5), arSalva (grava em moscas: fixoId, data, moscas, dias, mad, autor; não deixa duas coletas da mesma armadilha no mesmo dia), arVolta.
- telas3.js: a folha do tipo vira pfxTipoFolha (Pluviômetro, Armadilha, Ponto genérico; o modelo só na Armadilha); PFX_TOCA abre a Leitura na armadilha.
- app.js: ptipo troca o nome sugerido (se a pessoa não escreveu outro) e mostra o modelo; salvaFixo grava o modelo; arSalva e arVolta.
- telas1.js: iconeFixo com a armadilha. icones.js: P.armadilha.
- dados.js, ui.js, nuvem.js, limpeza.js: coleção moscas (como a chuva). seed.js: AR-01, AR-02 (TD07), AR-03 (TD08) e 9 leituras inventadas.
- Cwork v0.6.97 junto: a porta aceita mon_moscas; REGRAS-FIRESTORE-EFCwork-v0.6.97-PROPOSTA.txt (substitui a v0.6.95).
- Testes: t_v0734 novo (42 ok; falha na 0.7.33); Cwork t_v0697 (12 ok; falha na 0.6.96).
