# Cwork v0.6.96 (10/12/2026) · Relatórios › Monitoramento: o resumo do dia (ideia 892; ITENS 957 a 959)

Pedido de 09/12 11:33 ("esse resumo aí ele vai ser no Cwork; essa parte mais administrativa pode ser tudo no Cwork") e questionário de 10/12:
Relatórios › Monitoramento; quem vê: quem tem o Monitoramento; depois vão para a Cwork a planilha e a impressão, os limites do MAD e o relatório da mosca.
"Pode continuar" 10/12 18:33 (Opus 5.5 · alto).

- monsev.js novo: cópia exata do sev.js do Monitoramento v0.7.33 (regra de severidade; o t_v0696 compara com SEV_MON).
- monresumo.js e monresumo.css novos (prefixo mr): aba Monitoramento em Relatórios (mrVe = mnLiga); escuta mon_visitas (últimos 180 dias, order data), mon_pragas e sv2_talhoes só com a aba aberta; lista dos 60 dias mais novos com visita; texto: fazenda e dia, talhões visitados, pontos, tempo (soma das visitas), em Dano, pragas acima do limite (Controle ou Dano; as com Dano primeiro, depois por nome), quem foi (pela hora de início); Copiar e Compartilhar (navigator.share; sem ela, copia). Erro da nuvem: aviso e nova tentativa a cada 15 s.
- casca.js: a aba Monitoramento em Relatórios e a área aberta para quem tem só o Monitoramento.
- Revisor novo (10/12): A1 a A3 importantes e 7 detalhes, tratados (ver a página de aprovação).
- Testes: t_v0696 novo (34 ok; falha na 0.6.95). t_v0625 envelheceu (lista das abas) e foi consertado. Suíte: t_v0634, t_v0635f e t_v0671 só falham com a suíte junta (passam sozinhos); t_v0686v trava como antes.
- Não provado: visitas de verdade da nuvem; Compartilhar num celular de verdade; histórico de limites (vale o limite de hoje).
