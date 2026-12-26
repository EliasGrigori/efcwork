# Aviso para a conversa do Cwork · Vértice v0.6.270 a v0.6.273 e Cwork v0.6.104 (26/12/2026)

- **O Cwork mudou: agora é a v0.6.104**, feita na conversa do Vértice com a do Cwork pausada (o Elias confirmou em 26/12). **Já publicada** na `main`. **Antes de qualquer coisa no Cwork, puxe a `main`.**
- **No ar: Cwork v0.6.104 e Vértice v0.6.273.** As regras do Firebase não mudaram.
- **O que mudou no Cwork (ITENS 1043 a 1046; próximo ITEM livre: 1047):** arquivo novo `projeto/src/vtrev.js` (prefixo `vr`); `servicos.js` (`APROV_ABRE` e o quarto parâmetro `calado` em `Aprov.decidir`); `sino.js` (botão "Ver e decidir"); `vertice.js` (recurso `revisoes` na porta). Detalhe em `projeto/docs/MUDANCA-v0.6.104.md`.
- **Tipo novo em `sv2_aprov`: `vertice_rev`.** Quem criar uma tela que lista pedidos precisa saber que ele se decide no Vértice, não com um Confirmar.
- **Para olhar um dia (não mexi):** `ivDocumento` e a conversa do Vértice (`cvVtAvisar`) chamam `gvFechar(); jnAbrir(...)`. Foi esse jeito que, no pedido de revisão, abria o Vértice atrás da gaveta. Não confirmei se acontece neles.
- O Vértice guarda em `vtd_arquivos` itens que não podem ser apagados (ver o aviso da v0.6.269).
