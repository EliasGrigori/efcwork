# Cwork v0.6.103 · faixa das abas e o Vértice (ITENS 1039 a 1042) · aprovada (4 itens Passa) e publicada em 23/12/2026

Vem da V229-S1 (página do Vértice v0.6.229, aprovada em 23/12). A conversa do Cwork estava pausada (confirmado pelo Elias). Página `aprovacao-cwork-v0.6.103-1039-a-1042.html`. O Vértice não foi mexido. Firebase: nada novo.

## O que mudou
1. **ITEM 1039** Janela aberta no Vértice: a faixa das abas escurece junto (mesma cor do escuro de lá). Tocar na faixa escura fecha só a janela; o toque seguinte troca de aba. Usa as mensagens `{ de: 'vertice', tipo: 'janela', aberta }` e `{ de: 'efcwork', tipo: 'fecharJanela' }`, que o Vértice já tem desde a v0.6.150. O estado fica em `S.jnJan[aba]`; `pronto` (quadro recarregado) limpa; aviso perdido: um toque e a faixa volta ao normal. `vertice.js`, `janelas.js`, `janelas.css`
2. **ITEM 1040** Esc com o foco na faixa: volta para o EFCwork sem fechar o arquivo do Vértice (antes o `history.back()` andava dentro do quadro); com janela aberta, fecha a janela. Vale para qualquer app da faixa. `janelas.js` (`csVolta` embrulhada)
3. **ITEM 1041** Pergunta ao fechar a aba do Vértice: "O que você escreveu fica guardado. Para continuar, é só abrir de novo pela lista do Vértice Docs." Sabiá e Monitoramento ficam com o texto de antes. `janelas.js`
4. **ITEM 1042** (achado nos testes) Voltar do celular com janela aberta no Vértice, depois de ir ao EFCwork e voltar: saía do Vértice e deixava a janela aberta; agora fecha a janela e fica no arquivo. `janelas.js`

## Testes
- Novo `t_v06103.js`: 45 ok (PC, tema escuro e celular; Cwork com o Vértice de verdade dentro). Na v0.6.102 dá 11 falhas.
- Bateria: 139 de 141. Fora: `t_v0686v` (já ficava fora) e `t_v0610`, que falha igual na v0.6.102 (o painel "Resumo do envio" cobre um botão; não vem desta versão). `t_v0637` só passou do tempo com dois testes juntos; sozinho, 51 ok.
- `testar-dentro-cwork` do Vértice com este Cwork (`CWORK_DIR=projeto/dist`): 15 de 15.
- Medidor estrito: 0 defeitos, 88 ajustes (igual à v0.6.102).
- Não testado: celular Android de verdade (gesto de voltar) e a nuvem de verdade.
