# Monitoramento v0.7.7 + Cwork v0.6.73 · o desenho dos talhões na nuvem

Data: 03/12/2026. Trilho completo (toca dados e o cadastro do Cwork). Modelo: Opus 5.5 · alto.

## O problema
Até a v0.7.6, o desenho de um talhão (o lugar dele no mapa) feito no Monitoramento dentro do Cwork ficava só no celular de quem
desenhou (banco do aparelho, por pessoa). Os outros aparelhos não viam. O ícone com a forma no Cwork (Coletas › Cadastros ›
Talhões) só sabia desenhar a fatia de pivô.

## O que o Elias decidiu (questionário de 03/12/2026, 14:4x; as três recomendadas)
1. **Onde guardar:** no próprio cadastro do talhão no Cwork (`sv2_talhoes`), nos campos do desenho. Um registro só por talhão
   (como decidido em 30/11). Pela leitura das regras do Firestore, não precisa de regra nova: quem pode mudar `sv2_talhoes`
   (`liderOuPrincipalEm('coletas','coletas')`) é quem vai desenhar.
2. **Quem muda:** só o Líder ★ e o Administrador. Quem tem o Monitoramento vê o desenho em qualquer aparelho.
3. **Os desenhos que já estão no celular:** o Líder marca quais sobem (os de teste nunca sobem sozinhos).

## Glossário
- **Campos do desenho:** `geo` (contorno em polilinha do Google, 6 casas; pedaços separados por espaço), `geoP`, `geoHa`
  (hectares medidos), `geoFonte`, `geoEm`, `geoPor`, `pivoGeo` ({pivoId, rumo0, rumo1}), `geoCantos`, `geoArcos`, `geoRuas`,
  `geoHist` (desenhos anteriores). Nenhum outro campo do cadastro muda pelo Monitoramento.
- **Porta:** `window.CworkPonteMonitoramento`, o objeto que o Cwork põe para o Monitoramento (quadro do mesmo site) falar com ele.
- **Desenho só neste celular:** desenho guardado no banco do aparelho que ainda não está na nuvem.

## O que mudou
### Cwork v0.6.73 (`projeto/src/monitora.js`, `monliga.js`, `base.js`)
- A porta passa à **versão 4**, com o recurso `'desenho'` e a função `desenho(id, campos, uid)`:
  - recusa (com `code`): `sem-acesso` (sem o Monitoramento), `outra-pessoa` (o uid não é de quem está no Cwork), `so-lider`
    (não é o Administrador nem o Líder ★ com Coletas liberado: a mesma conta das regras [R8]), `campo-fora` (algum campo fora da
    lista do desenho, ou nenhum campo), `grande` (mais de 800 mil caracteres), `not-found` (o talhão não existe);
  - grava com `Data.col('sv2_talhoes').update(id, campos)` (só os campos enviados) e registra na auditoria
    (`acao: 'desenho_talhao'`).
- `usuario()` passa a dizer `desenha: true/false`.
- O ícone com a forma (tabela de Talhões e detalhe): primeiro o **desenho** (`geo`, todos os pedaços), depois a fatia da parte do
  pivô, depois o alfinete. O botão ganha `data-forma` (`geo`, `parte`, `alfinete`). Resolve o anotado da v0.7.5 ("talhão com
  monParte desenhado à mão ainda mostra a fatia").
- `tools/auditoria/efcwork.json`: o passo "Novo talhão com a parte escolhida" do medidor falhava já na v0.6.72 (abria o Novo
  talhão com outro formulário aberto); agora fecha antes.

### Monitoramento v0.7.7 (`src/dados.js`, `src/desnv.js` novo, `app.js`, `telas3.js`, `estilo.css`, `versao.js`)
- `dados.js` (`ponteTalhoes`): com a porta que tem `'desenho'` (`dz`):
  - **Líder/Administrador** (`podeDesenhar`): cada gravação de talhão (todas as telas passam por `DB.col('talhoes').update`)
    fica no aparelho marcada `_sobe` e é mandada pela porta; com a confirmação, sai do aparelho (a nuvem vale). Recusada, fica
    com o motivo (`_erro`) e aparece em Sincronização › Esperando com "Tentar de novo". Sem resposta (sem sinal), continua
    esperando; ao abrir o app de novo (e quando o sinal volta), manda outra vez.
  - A mudança parte do desenho que a pessoa vê: sem desenho deste aparelho, parte do da nuvem (ruas e histórico continuam).
  - Ao mandar, se a nuvem tinha outro desenho e ele não está no histórico, ele entra no histórico (nada se perde).
  - **Desenho de antes** (sem `_sobe`): o aparelho mostra o dele enquanto o Líder não escolheu; ao abrir, o que é igual ao da
    nuvem sai sem perguntar. Em Sincronização, o bloco "Desenhos só neste celular" lista os outros, cada um com uma chave; o
    Líder marca os de verdade e toca em "Mandar N desenhos para a nuvem". Os não marcados ficam `_fica` (só neste celular) e só
    valem onde a nuvem não tem desenho. Na abertura, um aviso diz quantos estão só no celular; Talhões tem uma linha que leva à
    escolha.
  - **Colaborador:** vê o desenho da nuvem; o desenho do aparelho só vale onde a nuvem não tem desenho. Não manda nada.
- `desnv.js` (novo): tela e avisos. Para quem não pode desenhar, somem "Editar o desenho"/"Marcar o lugar", "Ruas sem cultivo"
  e o "Ligar" das partes em pousio; o talhão sem desenho diz "Só o Líder ou o Administrador marca o lugar no mapa" e o rodapé
  vazio some.
- Cwork antigo (porta sem `'desenho'`) e a demonstração: tudo como na v0.7.6.

## Provas
- `t_v077` (Monitoramento): 19 falhas na v0.7.6, tudo ok na v0.7.7 (50 conferências, com os casos do revisor; esses foram escritos depois do conserto).
- `t_v0673` (Cwork, com o Monitoramento de verdade no quadro): falha na v0.6.72 (para na porta), 20 ok na v0.6.73.
- Suíte do Monitoramento (58 arquivos): só o `t_v0616` (C8, já falhava). O `t_v076` conferia o número exato da versão: ajustado
  para aceitar a seguinte.
- Suíte do Cwork (119): t_v034 (oscila em paralelo; sozinho 48 ok), t_v047, t_v0621, t_v0624, t_v0636v (antigas),
  t_v0671 (oscila sob carga: com a v0.7.6 falha igual em paralelo; sozinho 24 ok), t_v0686v (estoura o tempo, antiga).
- Medidor do Cwork `--estrito`: 0 defeitos; os mesmos 25 ajustes da v0.6.72 (nada piorou).
- Auditoria visual (telas novas, 390 px, claro e escuro): até 5 tamanhos de letra, nada abaixo de 44 px, nada rola para o lado.
  Achado e corrigido: "Mandar…" desligado aparecia dourado como ativo (agora `.des`, como os outros do app).

## Revisor novo (Sonnet, sem a conversa): 2 bloqueantes, 6 importantes, 8 detalhes
- **B1** (corrigido): ao abrir, a limpeza "igual à nuvem" podia tirar do celular um desenho que a escuta mostrava (cache do
  Firestore) mas a nuvem ainda não tinha confirmado. Agora o que espera (`_sobe`) só sai com a confirmação. Teste: B1.
- **B2** (corrigido): o envio mandava vazio o que o aparelho não tinha e só o histórico do aparelho. Agora só vão os campos que o
  aparelho tem, e o histórico junta o da nuvem e o do aparelho (sem repetir). Teste: B2.
- **I1** (corrigido): abrir uma cópia de segurança gravava talhão sem contorno no aparelho e escondia o da nuvem; e cancelava um
  envio esperando. Agora só entra o que tem contorno e não está esperando; registro sem contorno nunca esconde a nuvem. Teste: I1.
- **I2** (contestado em parte): o "ligar sozinho" só age em talhão ligado de propósito a uma parte (`monParte` cadastrado no Cwork
  ou `partes[].tal` do Ligar), em `pivcw.js` › `pcAutoAlvos`. Editar um desenho antigo e salvar faz ele subir: é o Líder
  trabalhando nele (anotado na página).
- **I3** (corrigido): um desenho esperando passava por cima de um mais novo de outro aparelho. Agora, se a nuvem tem um desenho
  mais novo (geoEm) que este não conhecia, este volta para a escolha, com aviso. O que o Líder marcou na escolha vai mesmo
  (`_forca`). Teste: I3.
- **I4** (corrigido): quem deixou de ser Líder com um desenho esperando via o do aparelho e um "Tentar de novo" que não fazia nada.
  Agora vê o da nuvem e não tem a linha. Teste: I4.
- **I5** (corrigido, só lido): a escolha esperava todos os envios para avisar; agora avisa logo.
- **I6** (corrigido): com o Cwork demorando mais de 8 s, o desenho esperando caía em "não existe". Agora espera os talhões
  chegarem de verdade. Teste: I6.
- Detalhes corrigidos: texto da recusa (regras não coladas OU conta sem permissão), histórico do aparelho conta na comparação
  "igual", o toque na área em pousio no mapa também respeita quem pode ligar, "Deixar os N só neste celular" quando nada está
  marcado, limpeza da marcação. Anotados: a contagem da cópia de segurança não inclui desenhos esperando; histórico sem limite.

## NÃO provado
- O Firebase de verdade (regras atuais aceitando `geo*` em `sv2_talhoes` pelo Líder; o tamanho real de `geoHist`).
- Celular de verdade; dois Líderes desenhando o mesmo talhão ao mesmo tempo (vale o último; o anterior vai para o histórico só
  quando o aparelho que manda já o conhecia).
- Corrida que já existia (t_v0671 sob carga): o "Ir a este talhão" do Cwork pode abrir o detalhe em vez do mapa quando o talhão
  ganha o desenho sozinho depois que o pedido chegou.
