# Cwork v0.6.86 · a sequência de 05/12 (ITENS 756 a 761, todos aprovados pelo Elias em 05/12 18:06, "pode publicar")

Publicada sem o revisor novo, por decisão do Elias ("Aprovada pode publicar"); o revisor novo (depois de 10/12) olha esta versão junto com a v0.7.23, v0.6.85 e v0.7.24.

1. **ITEM 756 · rodízio no dia do projeto** (`agua.js` pjOcs/pjOcsAntigo): o calendário segue só o Dia, o Repete e o "A partir de". Os realinhos e fixas gravados até a v0.6.85 valem só para as datas antes de hoje. Coleta lançada ou "não houve" fora do calendário ocupa a data mais perto (menos de meio passo). Causa do "dia 17": o rodízio realinhava ao remarcar com passo de 15 dias (periodoDias herdado do EFClaudian).
2. **ITEM 757 · Remarcar muda só aquela data** (`aguapj.js`): sem realinhar; saíram pjRealinha, pjIntervalo, pjRealinharOk, "Mudar todas", "Só as automáticas" e a linha "Realinhado".
3. **ITEM 758 · domingo** no Dia do projeto (PJ_DIAS_UT).
4. **ITEM 759 · Coletas em aberto** saiu dos textos (`areas.js`, `casca.js`).
5. **ITEM 760 · rapidez** (`base.js` TXT_COL, `coletas.js` cmpTxt, `tabela.js`, `programacao.js` pgComAmostra). 4× lento: ficha da programação 416 → 170 ms; Coletado 418 → 146; lista da Programação 396 → 134; Amostras 227 → 102; ficha da amostra 246 → 140.
6. **ITEM 761 · testes antigos**: t_v047, t_v0621, t_v0624 (data fixa; `lib.js` abre aceita `relogio`), t_v0636v (pula o que precisa do Vértice antigo), t_v067 (comportamento novo), t_v0633 (espera o pedido).

Provas: t_v0686 11 ok (na v0.6.85, 1 ok e 10 falhas). Bateria 132: 131; só t_v0686v (Vértice dentro do Cwork) passa do tempo, como em 04/12. Medidor --estrito: 0 defeitos, 89 ajustes (igual à base). Firebase: nada muda.
Voltar atrás: `git revert` só deste commit. Código: `MUDANCA-v0.6.86-src.patch`. Página e fotos: `tools/visual/v0756`.
