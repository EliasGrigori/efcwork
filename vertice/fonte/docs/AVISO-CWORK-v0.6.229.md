# Aviso para a conversa do Cwork · Vértice v0.6.229 (23/12/2026)

- **Nada do Cwork mudou.** Só `vertice/` (ramo `lote08260`). Ainda não publicada; pause a conversa do Cwork na hora de publicar.
- **No ar: v0.6.228** (commit `b52b8d5`). Se o Cwork for publicar, puxe a `main` antes.
- **Novo, para não quebrar:** o botão de tema do Vértice, dentro do Cwork, chama `window.csTrocaTema('claro' | 'escuro')`. Se essa função mudar de nome, o botão do Vértice avisa que o tema se troca no Cwork.
- O Vértice agora cria um passo no histórico quando abre uma janela (estado `{ vtCamada: 1 }`, mesmo endereço), para o Voltar fechar a janela primeiro.

## Achados no Cwork (o Elias decide; nada foi mexido)
1. Faixa das abas: usar a mensagem `{ de: 'vertice', tipo: 'janela', aberta: true | false }` para escurecer a faixa; ao tocar na faixa escura, mandar `{ de: 'efcwork', tipo: 'fecharJanela' }` para o quadro. O Vértice já manda e já responde desde a v0.6.150.
2. Esc com o foco na faixa das abas: `csCamada` usa `history.back()`, e o passo de cima do histórico é do quadro. O arquivo do Vértice fecha, em vez de voltar para o EFCwork.
3. Pergunta ao fechar a aba: "O que estiver aberto sem salvar nesta aba pode se perder". Desde a v0.6.229 o Vértice guarda o que está sendo digitado.
