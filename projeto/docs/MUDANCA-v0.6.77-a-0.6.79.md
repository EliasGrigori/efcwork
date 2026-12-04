# Cwork v0.6.77 a v0.6.79 (04/12/2026) · APROVADAS (04/12 09:18) e PUBLICADAS

## v0.6.77 · "Pontos no mapa" na programação de coleta
- A programação que falta coletar ganha o botão "Pontos no mapa", ao lado de "Coletado" (mesma linha e altura). Abre o Monitoramento (v0.7.14) nos pontos do talhão.
- n = os pontos da programação; sem eles, pontos por hectare × hectares (como a programação já mostra). Máximo 300.
- Solo, solo e raiz, folha e fruta; composto não; só talhão desenhado no mapa; só quem usa o Monitoramento.
- programacao.js (pgPtsN, pgPtsPode, o botão e o clique), monitora.js (mnIrPontos). Teste t_v0677 (11, ponta a ponta com o Monitoramento; na v0.6.76 falha).

## v0.6.78 · abas cortadas com a gaveta aberta (visto na v0.6.74)
- No PC, abrir a gaveta estreitava a tela e a aba "Cadastros" ficava cortada: a conta que esconde a contagem e desce os ícones só rodava ao montar a tabela ou ao mudar a janela. Agora a linha das abas é vigiada (ResizeObserver): mudou a largura, confere de novo.
- tabela.js. Teste t_v0678 (19, em 1024, 1280, 1440 e 1920 px; na v0.6.76 a 1280 px falha com "Cadastros").

## v0.6.79 · aviso de registro com código antigo também pergunta à nuvem (limite da v0.6.75)
- O aparelho guarda só as amostras mais novas (até 3.000). Ao abrir um talhão com código antigo, o app pergunta à nuvem se há amostra com esse código (só para talhão com código antigo; a resposta vale 1 minuto; redesenha a gaveta se mudar). No código que ficou com o passado, só o que chegou depois da troca.
- Depois de "Levar", pergunta de novo.
- talcod.js (TC_NUVEM, tcSobrasNuvem). Teste t_v0679 (9; na v0.6.78 falha).

Sem regra nova no Firebase. Não provado: Firebase de verdade (leitura por código com muitas amostras), Android de verdade.
