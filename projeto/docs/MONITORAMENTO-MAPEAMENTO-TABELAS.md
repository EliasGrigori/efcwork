# Mapeamento das tabelas do Monitoramento (v0.7.27, 08/12/2026)

| Onde | Arquivo | O que mostra | Situação na v0.7.27 |
|---|---|---|---|
| Atividades › Tabela | telas7.js (atCfg) | um talhão por linha: Talhão, Cultura, Pivô, Hectares, Última, Pontos, Situação | tabela padrão da Cwork (tabela.js, id ativ) |
| Semana no PC | semanapc.js (semTabela) | um talhão por linha, nas faixas Atrasados, Hoje, Próximos dias | tabela padrão da Cwork (tabela.js, id semana) |
| Área › indicadores, "Ver como Tabela" | telas1.js (indTab) | Indicador, Valor, Situação (poucas linhas, só leitura, dentro da janela de baixo) | fica como está (proposta do ITEM 916); só a situação nova |
| Praga › histórico, "Valia em" | telas10.js | Indicador e o limite numa data (poucas linhas, só leitura) | fica como está (proposta do ITEM 916) |

Listas que não são tabela (linhas de toque): Semana no celular, Recentes, Talhões, Pragas, Anotações, Sincronização. Seguem como linhas.
Toda tabela nova do Monitoramento usa tabela.js: tbHTML(cfg) com cfg.redesenha.
