# Mudança · Cwork v0.6.80 a v0.6.83 + Monitoramento v0.7.17 a v0.7.20 (04/12/2026)

As seis atualizações da ordem de 04/12 09:4x, feitas seguidas. NADA PUBLICADO (o envio ao GitHub foi negado nesta conversa; ver o fim).
Nenhuma precisa de regra nova no Firebase (sv2_coletas não limita campos; o campo novo é `pontosCol`, lista de objetos, sem lista dentro de lista).

## 1 · Pontos junto com a amostra (Cwork v0.6.80 + Monitoramento v0.7.17) · ITENS 698 a 702
- Cwork `src/ptsam.js` (novo, prefixo ptc; entra em MODULOS depois de programacao). "Coletado" (programação e Lançar coletadas do plano) mostra "Pontos no mapa · marcados neste celular" e grava `pontosCol = { n, ok, modo, talId, itens:[{k, la, lo, em, gla, glo, prec, dist}], just }` em cada amostra.
- Faltando pontos: justificativa obrigatória (5 a 300 letras), que vai na amostra e no registro.
- Marca antiga não vale (`ptcCorte`: criação da programação − 10 min, coleta desfeita, recoleta liberada, amostra cancelada). Quantidade mudada: "abra o mapa e marque de novo". Troca de código do talhão no plano: as marcas antigas valem (`ptcIds`).
- Decisões pela recomendação (confirmar na página): quem não tem o Monitoramento também justifica (ITEM 700); coleta avulsa barrada em área do plano programada com pontos (ITEM 701).
- Monitoramento: guarda o ponto previsto (`alvo`) em cada marca e a lista dos previstos; marca só vale para o ponto onde foi feita e depois do corte; celular cheio não diz "coletado".
- Revisor novo: 7 achados principais, todos tratados (consertos não revisados de novo: uma revisão por etapa).
- Testes: t_v0680 (24), t_v0680r (16; 13 falhas na versão sem os consertos).

## 2 · Pontos na ficha da amostra (Cwork v0.6.81) · ITENS 703 a 705
- Seção "Pontos de coleta": x de n, justificativa, desenho do talhão (verde coletado, cinza faltou, norte para cima), janela que abre e fecha com hora, distância e GPS. Teste t_v0681 (23).

## 3 · Pontos sem programação (Monitoramento v0.7.18 + Cwork v0.6.82) · ITENS 706 e 707
- Detalhe do talhão: janela retrátil "Pontos de coleta" (Solo, Folha, Fruta). Quantidade = pontos por hectare do talhão (ou do tipo, pela porta `pontosTipo()` do Cwork) × hectares, até 300. Marcas assim não vão para amostra. Teste t_v0682 (12).

## 4 · Rapidez (só medida) · ITEM 708
- Ferramenta nova do Cwork `tools/auditoria/rapidez.js`. Duas telas acima da meta só com 4× lento, já eram assim na v0.6.79: ficha da programação 336 ms, formulário Coletado 389 ms (meta 300). Monitoramento 86 de 86 dentro da meta.

## 5 · Janela lateral (Monitoramento v0.7.19) · ITENS 709 e 710
- Mais › Sobre e Mais › Pontos da visita abrem numa janela na direita (`JAN_LAT`, `janelaLat`). Toque fora, X, Esc, Voltar do celular. Teste t_v0719.

## 6 · Folha com várias áreas (Monitoramento v0.7.20 + Cwork v0.6.83) · ITENS 711 a 715
- A impressora abre a escolha das áreas (fatias do mesmo pivô juntas e marcadas; outras programadas do mesmo tipo; demais talhões desenhados; procura com mais de 8). Até 4 por lado (2×2), 2 áreas uma embaixo da outra, 1 área com o mapa menor; da 5ª em diante, o lado seguinte. Pontos do papel = pontos do mapa de cada área.
- Cwork manda `outras: [{id, n, prog, antes}]` (mesmo tipo, faltando coletar, talhão desenhado, uma por talhão).
- Testes: t_v0720 (24; 5 falhas na v0.7.19), t_v0716 ajustado, Cwork t_v0683 (7; 4 falhas na v0.6.82).
- Rapidez (4× lento): abrir a escolha com 155 talhões 14 ms; folha de 8 áreas 168 ms (`tools/rapidez-folha.js` do Monitoramento).

## Provas finais (versões Cwork v0.6.83 + Monitoramento v0.7.20)
- Bateria do Cwork 130: só as antigas t_v047, t_v0621, t_v0624, t_v0636v, t_v0686v (esta passa do tempo). t_v034, t_v0634, t_v0654 falharam com a máquina carregada e passaram sozinhas.
- Bateria do Monitoramento 69: só a antiga t_v0616 (t_v0711, t_v0713 e t_v0714 tinham a conta de versão até 0.7.19 e a lista de campos da marca sem `alvo`: ajustados).
- Achado da revisão com o Opus: t_html_seg pegou 6 números montados no SVG da ficha sem esc() (ptsam.js); passados por esc(). Texto do mapa da ficha subiu de 10 para 12 px (t_v0639: tamanho fora da escala).
- Medidor --estrito: 0 defeitos, 89 ajustes (igual à base). Varredura sensível nos arquivos mudados: nada (o primeiro nome do Elias nos comentários "pedido do Elias" é o padrão do código publicado, 87 vezes no Cwork).
- Tamanho: Cwork +0,9% (gzip +1,2%); Monitoramento +1,3% (gzip +1,4%).

## Não deu para provar
Firebase de verdade; celular Android, GPS e impressora de verdade (a folha foi provada no PDF A4 do navegador); dois celulares na mesma coleta; rolagem em quadros por segundo.

## Como publicar (quem tiver o envio)
1. `git pull` na `main` (o Vértice v0.6.130 entrou às 11:45; não mexeu fora de `vertice/`).
2. Copiar o conteúdo de `EFCwork-v0.6.83-Monitoramento-v0.7.20-PUBLICAR.zip` por cima da raiz do repositório (raiz: index.html e sw.js; `monitoramento/`; `projeto/src`, `projeto/tools`). Não tocar em `vertice/`.
3. Conferir no endereço: caches efcwork-0.6.83 e monitoramento-0.7.20.
4. O Vértice deve estar pausado enquanto o Cwork publica.
Para voltar atrás: `git revert` só desse commit.
