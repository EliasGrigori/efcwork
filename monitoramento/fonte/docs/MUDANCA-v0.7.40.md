# v0.7.40 · estádio na planilha e no GeoJSON (13/12/2026)

Assunto único: as exportações levam o estádio da área da última visita (escolha do dono, 13/12; o revisor da v0.7.36 apontou que nunca levaram).

## O que muda
- **Atividades › Tabela:** coluna nova **Estádio** (da última visita), à vista no PC. Entra na planilha (.xlsx) e na impressão. No celular, fica em Colunas, como Cultura, Pivô e Hectares.
- **Semana no PC:** a mesma coluna existe, mas vem **escondida** (em Colunas), porque a tabela da Semana já é cheia: com ela à vista, "Pior praga" e o próprio estádio ficavam cortados (print). Ligada, entra na planilha.
- **Contorno do talhão (Talhões › Baixar › KML ou GeoJSON):** a descrição ganha "· Estádio da área: Frutificação (visita 16/11)". O GeoJSON ganha também os campos `estadio` e `estadio_visita` (data da visita).
- Visita antiga (estádio em cada ponto): vale o mais anotado nos pontos, como no Resumo. Sem visita: a coluna fica vazia e o contorno sai como antes.

## Provas
- Teste novo `a_exporta.mjs` (2 testes), escrito antes: falha na v0.7.39 ("sem coluna" e o GeoJSON sem `estadio`) e passa na v0.7.40.
- A largura da página não passa da tela (PC 1280 e celular 390) nas duas tabelas.
