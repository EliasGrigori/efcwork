# v0.7.41 · defeitos que ficaram abertos (13/12/2026)

Assunto único: reproduzir os quatro defeitos abertos na v0.7.40 e consertar o que reproduzir. Regra do método: defeito que não reproduz fica ABERTO, nunca "corrigido".

| Defeito | O que foi feito | Resultado |
|---|---|---|
| **Erro do Leaflet ao sair no meio de um zoom** (aberto desde a v0.6.9) | Reproduzido: no PC, girar a rodinha do mouse no mapa (área, pivô ou Talhões) e sair com Voltar ou Esc em até 30 ms dá `Cannot read properties of undefined (reading '_leaflet_pos')`. Foram **12 erros em 30 tentativas**, sempre com 0 ou 30 ms de espera. Causa: a rodinha junta os giros por 40 ms antes de dar o zoom, e a tela fecha nesse meio. O `map.stop()` da v0.6.6 parava só o voo do mapa | **Corrigido.** Antes de desmontar o mapa, cancela o zoom da rodinha que ainda vai acontecer e termina a animação (`paraZoomPendente`, em `mapa.js`). Depois: **0 erros em 60 tentativas**. Teste novo `a_zoom.mjs`, que falha na v0.7.38 (12 erros) e passa na v0.7.41 |
| **D1** · a página recarregava sozinha no teste do Grok da v0.6.18 | Fora do Cwork, nenhum código recarrega a página (procurei todos os `location.reload` e o service worker: o `sw.js` só troca de versão quando o app pede). O D1 aconteceu na v0.6.18, antes de existir a ligação com o Cwork | **ABERTO, não reproduzido.** Provável causa fora do app (o navegador do teste descartando a aba). Achado novo, ao lado: dentro do Cwork, o app confere a conta a cada 3 s e recarrega se ela mudar. Uma leitura vazia de passagem também recarrega. Nada mudado: fica para você decidir (página) |
| **D3** · painel com a largura velha | Sem a descrição completa (está no relatório do Grok da v0.6.18, no pacote A1, que não veio). Duas tentativas: mudar a janela do PC de 1280 para 900 e voltar (Talhões, Semana, área, Atividades); deitar e levantar o celular com o Resumo aberto e com o ícone de informação aberto. Todas as larguras voltaram certas | **ABERTO, não reproduzido em 2 tentativas.** Pelo método, isso dispara o pedido: o print ou o passo a passo do Grok |
| **t_c1b instável** | O t_c1b é um teste da linha paralela (motor de entrada e saída, com uma foto de apoio). Ele não existe nesta linha: os 84 testes da outra conta não vieram, e a nossa suíte é nova | **Não se aplica aqui.** A suíte desta linha rodou 3 vezes seguidas sem falha (resultado na bateria) |

## Provas
- `tools/prints/zoom2.mjs`: reprodução (30 tentativas, com tela e espera de cada erro).
- `tools/prints/larg.mjs` e `larg2.mjs`: as duas tentativas do D3.
- Teste novo `testes/app/a_zoom.mjs`.

## Trava das auditorias
- 1ª rodada: a trava barrou "Mapa › Notas › Mapa": 249 ms contra 190 ms da v0.7.34 medida junto.
- 2ª rodada, com o mesmo código: 218 ms contra 216 ms, TRAVA OK.
- A v0.7.41 só mexe no desmonte do mapa, que essa ação não usa, e a v0.7.42 (mesmo código e mais um pouco) passou nessa mesma medida. Fica anotado como **ruído da rapidez lado a lado**: com 2 rodadas, ainda pode dar alarme falso. Proposta para depois: 3 rodadas quando a primeira barrar.
- Resultados: `auditorias/` (1ª) e `auditorias-2/` (2ª).
