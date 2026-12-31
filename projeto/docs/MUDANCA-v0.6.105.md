# Cwork v0.6.105 · o sino da proposta do Word e o aviso do login (ITENS 1047 e 1048) · 31/12/2026

Feita na conversa do Vértice, com a do Cwork pausada ("Sim, pausada: pode fazer", questionário de 31/12, 08h43) e com ordem de publicar. Vai junto com o Vértice v0.6.306 a v0.6.309. **Firebase: nada novo.** O App Check continua ligado, sem nenhuma mudança.

## O que mudou
1. **ITEM 1047** (V290-03) O pedido de revisão de um documento do Word dizia "3 células mudadas". Agora diz, por exemplo, "2 mudanças no texto e 1 na formatação". Planilha continua em células. `vtrev.js`
2. **ITEM 1048** Quando a senha está certa e o Firebase recusa a leitura, o Cwork pergunta ao App Check se este navegador recebeu o comprovante. Se não recebeu, o aviso diz que foi a proteção contra robôs e manda entrar pelo Chrome ou pelo Edge. Antes dizia só "confira as regras ou o App Check". Não contorna nada. `base.js` (`appCheckRecusou`, `APPCHECK_AVISO`), `casca.js`

## Testes
- Novo `t_v06105.js`: 12 ok (computador e celular), com um Firebase de mentira. `t_v06104.js`: 16 ok. Os roteiros de proposta do Vértice com este Cwork: sem falha.
- Não testado: o App Check de verdade recusando (não dá para provocar daqui).
