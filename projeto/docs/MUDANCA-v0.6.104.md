# Cwork v0.6.104 · "Pedir para editar" do Vértice (ITENS 1043 a 1046) · publicada em 26/12/2026

O Elias escolheu em 26/12 (10h45) a opção B do desenho de 02/12: "Propor revisão num rascunho", com a conversa do Cwork pausada (confirmado por ele) e "Publicar direto". Página: `aprovacao-vertice-v0.6.270.html` (item V270-06). Vai junto com o Vértice v0.6.270 a v0.6.273. **Firebase: nada novo** (usa `sv2_aprov` e `sv2_notifs`, com as regras de hoje).

## O que mudou
1. **ITEM 1043** O pedido de mudança do Vértice é um pedido ao superior como os outros (`sv2_aprov`, tipo `vertice_rev`), com as células no payload (até 300 células e 200 mil letras). A porta do Vértice ganhou o recurso `revisoes: { listar, ler, pedir, decidir }`. Cada um só vê, por ela, os pedidos que fez ou pode decidir; o Administrador vê todos. `vtrev.js` (novo, prefixo `vr`), `vertice.js`
2. **ITEM 1044** No sino e no aviso, o botão desse pedido é **Ver e decidir** e abre a comparação no Vértice, com a gaveta já fechada. `APROV_ABRE[tipo] = { rot, abre }` serve para outros tipos no futuro. `sino.js`, `servicos.js`
3. **ITEM 1045** O aviso da resposta abre o documento certo no Vértice. `sino.js`
4. **ITEM 1046** Quem aplica a mudança é o Vértice; depois ele chama `decidir`, sem o aviso repetido do Cwork (`Aprov.decidir(id, ok, motivo, calado)`). O evento `cwork:revisoes` avisa o Vértice quando a lista muda. `servicos.js`, `vtrev.js`

## Testes
- Novo `t_v06104.js`: 16 ok. `testar-revisao-cwork` do Vértice com este Cwork: 23 ok no computador, no celular e no escuro.
- Bateria: 142 testes. Cinco falham **igual na v0.6.103** (conferido hoje, lado a lado): `t_v0610` (o painel "Resumo do envio" cobre um botão), `t_v0686v` (passa do tempo), `t_v049`, `t_v067` e `t_v0634`. O `t_v0636v` compara a versão publicada do Vértice e só passa depois de publicar.
- Não testado: a nuvem de verdade, com duas contas.

## Limite
Toda conta ativa consegue ler `sv2_aprov` pelas regras de hoje. A tela não mostra o pedido dos outros, mas o Firebase não impede.
