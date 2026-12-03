# Monitoramento v0.7.9 · editar o pivô inteiro dentro do Cwork (03/12/2026; trilho completo, revisor novo)

Pedido do Elias (03/12 17:17, print do PIVO 05 desenhado menor que o pivô real): dentro do Cwork, um pivô já salvo não se editava.
O botão "Editar o … inteiro" (detalhe de cada fatia) ficava escondido pela trava `!Mon.ponte`, porque o editor de fora do Cwork também
muda código, cultura, hectares, divisões e estradas nas divisas, que dentro do Cwork são do cadastro do Cwork.

## Decisões (questionários 03/12 17:4x e 18:0x, todas as recomendadas)
1. O editor muda só o RAIO e o CENTRO. As partes e as divisas continuam nos mesmos ângulos (o documento do pivô em `mon_pivos` recebe
   só `centro`, `raioM`, `editadoEm`, `editadoPor`).
2. As fatias do pivô (talhões ativos com `pivoGeo.pivoId` deste pivô) ganham o desenho novo sozinhas, nos mesmos ângulos; o desenho de
   antes vai para "Desenhos anteriores" (`geoHist`, com o motivo, se escrito).
3. Talhão desenhado pelos cantos com um lado colado na borda do pivô (`geoCantos` + `geoArcos` com `tipo: 'pivo'`): só esse lado vai
   para a borda nova (`refazSegue`, o mesmo de fora do Cwork). O resto do desenho à mão não muda (ex.: talhão com `monParte` desenhado
   pelos cantos fica como está).
4. Ruas sem cultivo (`geoRuas`) não andam: só o aviso "Confira as ruas sem cultivo", como fora do Cwork.
5. As partes em pousio sem talhão (áreas virtuais `sem:<pivô>:<k>`) acompanham sozinhas: nascem do próprio pivô.
6. Só o Líder ★ e o Administrador (o botão só aparece com `Mon.lider` e `desPode()`); sem regra nova no Firebase: `mon_pivos` já é só
   do Líder ([R10]) e o desenho do talhão já é só de quem desenha (porta versão 4, v0.7.7).
7. O botão fica no detalhe de cada fatia ativa. O raio muda no campo "Raio (metros)" ou arrastando a alça na borda (meio da maior parte).

## Como funciona
- `src/pivcwed.js` (novo, prefixo `pe`): `pePode`, `pePartes`, `peCorpoHTML`, `pePrev`, `peDesenhaPartes`, `peKv`, `peSalva`.
- `telas3.js`: `T.piv` marca `PF.cwEd` quando abre um pivô salvo dentro do Cwork; `pfCorpo`, `prevPiv`, `desenhaKvPiv` e `salvarPivo`
  desviam para o `pe`. Sem a barra de etapas (não há a etapa das partes). Etapa "Mudar o lugar" é a mesma do pivô novo (mira + Fixar).
- O mapa mostra o círculo de antes tracejado, as partes no lugar novo (douradas com talhão, cinza em pousio) e o centro.
- Salvar: primeiro o pivô (6 s de espera; sem resposta, segue e o pivô sobe quando houver internet, como o pivô novo). Se a nuvem
  recusar, nada é gravado nos talhões, a tela continua com o aviso e o Salvar volta. Depois, cada fatia por `DB.col('talhoes').update`
  (a porta do Cwork só aceita geo… e pivoGeo), uma por vez; depois o lado colado dos vizinhos.
- `telas13.js` · `refazSegue`: a gravação agora tem `.catch` com aviso (dentro do Cwork ela pode ser recusada).
- `app.js`: `pivEdita` dentro do Cwork sem permissão avisa em vez de abrir.
- Fora do Cwork nada muda (o editor completo de sempre).

## Provas
- `tools/testes/t_v079.js` (dado inventado, PIVO 91): 48 verificações em 8 blocos; na v0.7.8, 9 falhas (os blocos param no botão que não existe).
- Suíte do Monitoramento: 60 arquivos, só a `t_v0616` (antiga, já falhava).
- Cwork v0.6.73 com o Monitoramento novo: `t_v0666` 27 ok, `t_v0671` 24 ok, `t_v0673` 20 ok.
- Visual: editor e detalhe no celular (390 px) e no PC (1280 px), claro e escuro: até 6 tamanhos de letra, sem rolagem para o lado,
  toque de 44 px no celular, botões de 36 px no PC.
- Varredura de dado sensível: zero (só os ícones, que são os de sempre).

## Revisor novo (Sonnet 5.5, sem a conversa): 0 bloqueante, 6 importantes, 6 detalhes
- A (rascunho retomado com "Salvando" preso): corrigido. `salvando` fora do rascunho (`DES_FORA`) e zerado ao abrir a tela. Teste.
- B (sair ou abrir outro pivô durante o "Salvando"): corrigido. Durante o salvamento Esc e voltar esperam; no fim só fecha a própria tela. Teste.
- C (salvamento pela metade): corrigido em parte. O editor avisa as fatias que não estão no círculo do pivô (folga de 1 m) e o Salvar fica
  aceso para terminar. Teste. Fica anotado: um vizinho com lado colado que já foi para a borda nova antes de o pivô ser recusado deixa
  de ser reconhecido como colado (caso raro: recusa depois de 6 s sem resposta).
- D (Cwork com nuvem e sem o desenho): corrigido. Sem o desenho na nuvem, o botão não aparece. Teste.
- E (o aviso conta as áreas antes de a nuvem confirmar): anotado. É o mesmo caminho de todo desenho desde a v0.7.7: a recusa aparece em
  Sincronização › Esperando, com o motivo.
- F (prévia diferente do que salva): corrigido. A prévia usa os ângulos de cada fatia; as partes em pousio são as mesmas do mapa. Teste.
- Detalhes: Salvar aceso depois de voltar o lugar com Esc: corrigido (teste). Anotados: vizinho desativado com lado colado também
  acompanha (já era assim fora do Cwork); desenho de antes da v0.7.7 numa fatia sobe ao salvar o pivô (é o Líder trabalhando nele, como
  anotado na v0.7.7); a mensagem "Só o Líder ou o Administrador" para quem não desenha (o botão não aparece para ele); `refazSegue` conta
  antes de gravar; ao diminuir o raio, o centro sem cultivo pode passar da metade do raio sem aviso.

## NÃO provado
- Firebase de verdade (regra [R10] aceitando `centro`/`raioM` num update de `mon_pivos` por Líder; a regra é a mesma do pivô novo).
- Celular real (arrastar a alça com o dedo; o teste usa o mouse).
- Dois Líderes editando o mesmo pivô ao mesmo tempo.
- O PIVO 05 de verdade.
