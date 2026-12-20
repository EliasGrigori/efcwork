# Cwork v0.6.99 + Monitoramento v0.7.43 · Mosca na Cwork (ITENS 1009 a 1016), aprovados em 15/12/2026

Decisões do Elias por questionário (15/12): limite com dois níveis (Controle e Dano); a mosca entra na cor do talhão; com várias armadilhas vale o maior MAD; tela dos limites em Relatórios › Monitoramento; período "a que você sugerir" (Claude sugeriu a coleta mais nova de cada armadilha); texto para o WhatsApp; a leitura vale pelo mesmo Limite de dias das visitas.
Página `aprovacao-mosca-1009-a-1016.html`: os 8 itens Passa; "Aprovado pode publicar". O Vértice não foi mexido. Firebase: nada novo (os limites vão em mon_config/geral, que o Líder já grava; mon_moscas e mon_fixos já estão nas regras v0.6.97).

## Cwork (Relatórios › Monitoramento)
1. **ITEM 1009** A aba vira a lista das partes: Resumo do dia e Mosca-das-frutas (sem Todos e sem números); abre na última escolhida neste aparelho (cw-tbparte-mr-pt).
2. **ITEM 1010** Tabela com a coleta mais nova de cada armadilha: Armadilha, Talhão (pelo desenho), Cultura, Última coleta, Moscas, Dias, MAD, Situação (Equilíbrio, Controle, Dano, Vencida, Sem limite, Primeira coleta). Totais no ícone de informação.
3. **ITEM 1011** Tocar na armadilha abre a janela com o limite e as últimas 12 coletas.
4. **ITEM 1012** Botão Limites (Líder ★ ou Administrador): Controle e Dano por cultura dos talhões; vazio = sem limite; Controle maior que o Dano é recusado; grava madLimites em mon_config/geral; linha na Auditoria.
5. **ITEM 1013** Copiar e Compartilhar: acima do limite (do pior para o melhor) e o maior MAD de cada talhão (sem a vencida).

## Monitoramento v0.7.43
6. **ITEM 1014** A mosca entra na situação do talhão (estado): pior nível entre pragas e mosca; maior MAD das armadilhas do talhão (coleta mais nova de cada); vale pelo Limite de dias. Linha "Mosca-das-frutas" no resumo do talhão.
7. **ITEM 1015** Sem visita válida (Sem visita, Vencida, Sem situação), só a mosca em Controle ou Dano muda a cor.
8. **ITEM 1016** Filtro do mapa "Mosca-das-frutas (MAD)", só quando há armadilha; cultura sem limite fica Sem situação.

## Código
- Cwork: `monmosca.js` (novo), `monresumo.js` (escuta mon_moscas, mon_fixos, mon_config; partes), `tabela.js` (partes sem números e sem Todos: semN, semTodos; marca tb-pdm), `monresumo.css`, `tools/montar.py`.
- Monitoramento: `armadilha.js` (arLimite, arMosca, arJunta, arSitArea, arLinhaResumo), `ui.js` (estado e nivelFiltro), `telas1.js` (filtro e resumo).

## Testes
- Novo `t_v0699.js`: 44 ok (PC e celular, mais o Monitoramento de verdade dentro do Cwork); falha na v0.6.98.
- Bateria do Cwork: 136 de 136 (t_v0686v fora, depende do Vértice); t_v034, t_v0415 e t_v0671 falharam só com 3 testes ao mesmo tempo e passam sozinhos.
- `html-seg-base-efcwork.json`: +1 em `linhas` (o texto da lista dos limites já passa por esc()).
- Suíte do Monitoramento: 29 de 29 com o kit do Método (EFC-Claude-Base, KIT 2.1.0) no lugar; sem o kit, o u_sensivel falha de propósito (a montagem com a lista exige o kit).
- Medidor estrito: 0 defeitos, 88 ajustes (igual à v0.6.98).

Não provado: leituras de verdade vindas da nuvem; as cores com talhões de pivô (setor).
