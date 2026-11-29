# Pendências · EFCwork e Vértice Docs (lista viva)

Arquivo pedido pelo Elias em 26/11/2026 11:41: tudo o que fica para outra conversa ou para o fim, para nada ficar para trás. Atualizado a cada mudança e enviado junto. Marque [x] quando estiver feito.

Última atualização: 29/11/2026 07:0x · no ar: Cwork v0.6.59 (contagem do Almoxarifado não lança em dobro, efcwork 5fc3e48); antes: 29/11/2026 05:4x · no ar: Cwork v0.6.58 (Almoxarifado grava de uma vez, efcwork f5ed954); antes: 29/11/2026 04:1x · no ar: Cwork v0.6.57 (espera depois de senhas erradas, ITENS 384 a 390 aprovados, efcwork 6f1745e); antes: 29/11 03:2x · no ar: Cwork v0.6.56 (pequenas decididas, ITENS 378 a 383 aprovados, efcwork 5ea23bc); antes: 29/11 02:1x · no ar: Cwork v0.6.55 (remessas de água) + Vértice v0.6.87; antes: 28/11 22:4x v0.6.54; antes: 28/11/2026 19:1x · perguntas pendentes respondidas (seção C e novos itens em B); antes: 28/11/2026 18:5x · no ar: Cwork v0.6.53 + Vértice v0.6.87 (e2378b3), sobras dos revisores, ITENS 345 a 357 todos aprovados (18:32). Antes: 28/11/2026 16:4x · no ar: Cwork v0.6.52 (@nome, ITENS 336 a 344 aprovados) + Vértice v0.6.86. Decisão nova: coletas de campo e monitoramento viram projeto próprio, antes do Sabiá (seção B, primeiro item).

## A. Para a conversa do Vértice (o Elias leva)
- [ ] **NOVO (27/11 06:59) · Todos os documentos só no Vértice:** nota `NOTA-DO-CWORK-para-o-Vertice-documentos-so-no-Vertice.md`. Hospedar tudo lá (internos e externos); o Cwork guarda só a ligação; versão nova vale sozinha; PDF baixa e imprime direto; planilha e Word abrem em modo documento, só aquela aba ou folha, só os campos desbloqueados. Junta a P4 com os ITENS 195 e 196.
- [ ] **O código do Vértice mora agora em `efcwork/vertice/fonte/`** (depois de publicada a P5): a conversa do Vértice clona o efcwork e publica na pasta `vertice/`. Está na memória do Vértice (registro de 26/11, 16:57).
- [ ] **Nota `NOTA-DO-CWORK-para-o-Vertice-P3c-regras.md`** (P3c): o formato que as regras aceitam na P4 (ficha, `versaoPartes`, pedaços um por gravação, ler por id para conta comum, testar consulta em lista).
- [ ] **Nota `NOTA-DO-CWORK-para-o-Vertice-P3-respostas.md`**: porta sem `contaTeste`; `recursos` novo; 3 perguntas (limpa o estado na troca de conta? a navegação cria passos no voltar do celular? nomes dos caches do sw).
- [ ] **Modo de teste sem login** (decisão de 26/11 10:12): nada vai para o Firebase, tudo fica só no aparelho.
- [x] **ITEM 195 · acesso "documento"** (26/11 11:41): feito na etapa 2 (Vértice v0.6.76, publicada, ITEM 266). a porta agora manda `acesso` ('completo' ou 'documento') e `salvar` (true só para Principal e Líder ★). Com `acesso: 'documento'`, a pessoa só entra pelo documento ligado (o que o Cwork abriu), edita e imprime, mas **não salva** e não navega pelo resto do Vértice.
- [ ] **ITEM 195 · pedir para editar e salvar:** uma opção que a pessoa aciona e que leva ao processo de edição e mudança de versão (quem aprova: Principal ou Líder ★). Desenhar com o Elias; o Cwork pode receber esse pedido (aviso/aprovação) numa versão futura.
- [x] **ITEM 196 · ninguém abaixo de ★ salva:** feito na etapa 2 (quem não salva não tem "Atualizar documento" e não chega ao editor). Secundário e Visitante editam, mas não salvam (`salvar: false`).
- [x] **ITEM 196 · planilhas protegidas:** no documento aberto pelo Cwork só as células liberadas aceitam escrita (etapa 2). Antes: com células travadas, quem não é ★ só mexe nas células desbloqueadas; só Líder ★ e Principal usam "Desproteger".
- [ ] **Alça dourada (`menu-alca`, App.jsx/estilo-base.css):** fica em cima dos números das linhas da planilha e se estica quando o Elias mexe nas linhas. Sugestão: dentro do Cwork (classe `em-cwork`), a alça só aparece numa faixa de 6 px na borda ao passar o mouse, ou some e o menu abre pelo botão do alto.
- [ ] **Vários Vértices abertos ao mesmo tempo (feito no Cwork na v0.6.35, até 10 abas):** [feito na etapa 2: o documento e o pedido mandam o nome] o Vértice deve mandar a mensagem 'arquivo' também quando abre um documento pelo Cwork (#/abrir), para o Cwork saber que a aba já tem arquivo. dois Vértices no mesmo aparelho não podem gravar o mesmo arquivo ao mesmo tempo (aviso "aberto em outra aba" ou só leitura na segunda), e cada um avisa o nome do arquivo dele.
- [ ] **pastas() (P3b, v0.6.35):** a porta devolve, por pasta, { nome, ler, editar, salvar }; o Vértice mostra só as pastas com ler, e só salva onde salvar = true; avisa quando recebe `cwork:usuario`.
- [x] **ITEM 184 (v0.6.33) · PDF preenchido de volta — feito na v0.6.49 + Vértice v0.6.84 (ITENS 315 a 317 Aprovados; PUBLICADA em 28/11, efcwork a44773b):** `NOTA-DO-EFCWORK-para-o-Vertice-pdf-preenchido.md`. Contrato EFD v2 autorizado em 27/11 17:22 (vai junto da próxima tarefa).
- [x] **P4 · documentos na nuvem:** etapa 1, publicada em 27/11 (1e6a059). O que faltava da frase abaixo (Cwork apontando para o Vértice) é a etapa 3. gravar e abrir arquivos (`vtd_arquivos`, `vtd_partes`); tudo o que for arquivado no Cwork aparece no Vértice (PDF; Word e planilha abrem no Vértice para editar e imprimir); o que o Elias edita, posta ou remove no Vértice atualiza sozinho no Cwork.
- [ ] **Ligações futuras (item 1.8 do pedido):** preencher formulário, abrir procedimento, programações no Kanban do Vértice com relatórios no fichário do Cwork.

## B. Para esta conversa (Cwork), na ordem aprovada
- [x] **(v0.6.54, ITENS 358 a 369 aprovados, no ar desde 28/11 22:4x, 729ab4c) Fila do rodízio** — **v0.6.55 (remessas de água junto das outras; histórico fica só na aba Água), ITENS 370 a 377 aprovados, no ar desde 29/11 02:1x**. TAREFA CONCLUÍDA. Pedido original: **TAREFA NOVA · Água: remessas junto das outras e rodízio que se reorganiza (decisões de 28/11 19:1x):** ver dossiê. Regras: ímpar completa com o mais tempo sem coleta (empate: n/c mais recente, depois mais contaminações); ativar = primeira coleta não confirmada; desativar = próximo da fila entra, mesmo confirmada; terceira amostra extra volta a duas depois; não conforme recoleta só o ponto, junto de um dos próximos ou 3; quantidade do envio sempre vale; histórico na aba Coletas e remessas junto das demais. Fazer questionário curto do que falta (o que é mesclagem, como confirmar, desempate) e página de aprovação. Sugestão: Opus 5.5 · alto.
- [x] **(v0.6.57, ITENS 384 a 390 aprovados, no ar desde 29/11 04:1x; decidido 29/11 03:3x: 5 tentativas, 5/15/60 min, contador + Esqueci liberado, aviso ao entrar; segunda etapa com pergunta pessoal ou código do app: deixada de fora) TAREFA NOVA · Bloqueio por tentativas no login** (camada extra, senha continua 8): decidir número de tentativas e espera por questionário; mexe em login (e talvez regras do Firebase, alto risco). Página de aprovação.
- [x] **(v0.6.56, ITENS 378 a 383 aprovados, no ar desde 29/11 03:2x) Pequenas decididas, a fazer numa versão (página de aprovação):** item 44 (tirar "N amostras" só no celular); caixinha "Conferir quando terminar" desligada por padrão; teto de abas do Vértice 10 PC / 6 celular; backup com `vtd_arquivos` e `vtd_partes`; letra das iniciais do @ adaptativa (12/14 px pela largura); pedidos de várias folhas apagados quando o laudo chega (ou 30 dias).
- [x] **Decidido (28/11 20:27):** pedidos de várias folhas ficam guardados até chegar o laudo ou 30 dias, o que vier primeiro. Feito na v0.6.56 (ITEM 383, no ar).
- [ ] **PROJETO NOVO (decisão do Elias, 28/11 16:36) · Coletas de campo + app de monitoramento:** o Elias tem um projeto novo para as coletas de campo. Tudo o que é de campo fica guardado para ele: **Etiquetas de campo** e a **folha de campo das coletas avulsas** saem da lista de próximos passos do Cwork. Junto, integrar no Cwork o app de monitoramento que está no GitHub, do mesmo jeito que o Vértice. Vem **antes do Sabiá**. Repositório do app de monitoramento, ordem e plano: decidir com o Elias por questionário quando a tarefa começar (nada decidido além disto).
- [x] **Etapa 1 · Vértice na nuvem (P4):** aprovada (ITENS 255 a 258) e publicada em 27/11 09:32 (efcwork 1e6a059). Falta o roteiro curto no site (seção D).
- [x] **Etapa 2 · modo documento:** aprovada (ITENS 259 a 269) e publicada em 27/11 (Vértice v0.6.76).
- [x] **Etapa 3 · observações da etapa 2 (Vértice v0.6.81, publicada em 27/11 20:3x):** pedido só com a aba dos campos; Recebidos do Cwork com aviso e Mover.
- [x] **Etapa 3 · etiquetas automáticas:** aprovada (ITENS 272 a 279) e publicada em 27/11 (Cwork v0.6.43 + Vértice v0.6.78). Cabeçalho escrito no modelo; nada a preencher na impressão.
- [x] **Etapa 4 · kit do laboratório com papéis do Vértice:** aprovada (ITENS 280 a 283) e publicada em 27/11 (Cwork v0.6.44 + Vértice v0.6.79); até 2 papéis de custódia ou ficha por laboratório.
- [x] **Etapa 3 · Cwork apontando para o Vértice:** 1ª parte (v0.6.47 + Vértice v0.6.82, ITENS 300 a 307) publicada em 28/11. 2ª parte publicada em 28/11 (v0.6.48 + Vértice v0.6.83, ITENS 308 a 314): "Levar para o Vértice" em cada antigo, kit e Treinamentos com os do Vértice, backup, Reserva e espaço com o Vértice, cópia em conflito fora. **Depois de publicada, o Elias leva os antigos um por um.**
- [x] (respondido 28/11: sim, incluir) Backup do Cwork: incluir `vtd_arquivos` e `vtd_partes`. **Já entravam desde a v0.6.48** (conferido e provado no t_v0656, ITEM 382).
- [x] **P3b · Administração › Pastas do Vértice**: feita e publicada na v0.6.35.
- [x] **v0.6.35 · tela inteira com abas (OPÇÃO 2, ITEM 201):** feita e testada; aprovada (ITENS 207 a 211) e publicada.
- [x] **Tarefas · "Conferir quando terminar" (pedido 26/11 14:18):** corrigido no Cwork (Principal conclui direto; parada ganha Concluir/Conferido); aprovado (ITEM 212) e publicado. A correção no EFClaudian é da outra conversa.
- [x] **Filtro da coluna (pedido 26/11 14:24):** janela parada ao marcar e escolha em várias buscas; aprovado (ITENS 213 e 214) e publicado.
- [x] **"Não vejo ícone" (ITENS 198, 202, 203):** eram as imagens da página de aprovação que não carregavam (defeito do montador, corrigido); o app estava certo.
- [x] **P3c · regras do Firestore**: aprovadas; app publicado (v0.6.36); regras publicadas por você (26/11 19:02).
- [x] **P5 · Vértice dentro do efcwork**: publicada em 26/11 (efcwork 84e1ddc, EFCdocs 12f2466).
- [ ] **ITEM 185 · ícone do Vértice no menu:** o Elias vai mandar o print do ícone que quer.
- [x] **Aviso de versão nova (v0.6.37):** aprovado (226 = janela no meio; "Depois" leva ao pé do menu) e publicado em 26/11.
- [x] **CSP e SDK (v0.6.38):** regra de segurança ligada e SDK 13.4.0.
- [x] **Limpeza visual (v0.6.39):** publicada em 27/11 (efcwork 756527b).
- [x] `features.csv` atualizado (27/11).
- [x] **Cadastros de Coletas (v0.6.40):** publicada em 27/11 (efcwork fc4afcc).
- [x] **Etiquetas das amostras:** feitas na v0.6.43 (Amostras, remessa, depois de Coletado). Antes: viram documentos do Vértice (decisão de 27/11 06:59). No Cwork, depois da P4: escolher onde abrir a etiqueta (aba, remessa, depois de "Coletado", amostras filtradas; o protótipo está em `fonte/rascunhos/`). Folha de campo das avulsas: **guardada para o projeto novo de coletas de campo** (28/11 16:36).
- [x] **Kit apontando para o Vértice:** feito na v0.6.44. O que já está guardado no Cwork (`efd_docs`) NÃO muda sozinho: o Elias troca no kit (resposta de 27/11 15:24); PDF continua em Impressos (o Vértice ainda não guarda PDF).
- [ ] Da matriz, funções "must" que faltam: Relatórios › Coletas em aberto (Conversas construída na v0.6.51 e no ar).
- [x] **Só ver por área:** publicado na v0.6.50 (28/11).
- [ ] **Regras [R8] (v0.6.50):** rodar `GUIA-SIMULADOR-v0.6.50.md` e colar `REGRAS-FIRESTORE-EFCwork-v0.6.50-PROPOSTA.txt` (o Elias).
- [ ] **Conferir Administração › Pessoas depois da v0.6.50:** quem tinha Cloro, Apontamentos, Documentos ou Qualidade desmarcados deixa de ver essas áreas.
- [ ] **v0.6.50 sem revisor novo** (publicada por ordem do Elias): passar um revisor quando ele quiser.
- [x] **Conversas · plano decidido (28/11 10:4x):** conversa no registro + aba Qualidade › Conversas; aviso para quem participa + responsável; Vértice pela conta do Cwork. Construir.
- [x] **Conversas · requisito do Elias (28/11 08:54):** o diálogo também existe dentro do Kanban e do quadro de post-it do Vértice (comentários nos cartões e nas notas), e a central das notificações é o Cwork (o sino do Cwork avisa também o que acontece nessas conversas do Vértice). Como ligar: decidir com ele por questionário quando a tarefa começar.
- [ ] **Ideia (não pedida):** pôr a conferência de rótulos lado a lado no `medir.js` da família, para valer em todos os apps.
- [ ] Matriz: conferir as 169 linhas "Janela …" e 4 outras "should" marcadas como não.
- [ ] Estudo de rapidez (`ESTUDO-rapidez-EFCwork-v0.6.33.md`): só depois da integração.
- [x] Janela por cima: virou a tela inteira com abas (v0.6.35); a área ao lado do menu saiu.

- [x] **Fichas e cadeias com todos os dados (parte 1):** aprovada (ITENS 284 a 286) e publicada em 27/11 (964c801).
- [x] **Parte 2: kit e papéis do envio nas coletas de água (v0.6.46):** aprovada (ITENS 287 a 293) e publicada em 27/11.
- [x] (respondido 28/11: sim, junto das outras remessas) **Pergunta (no fim da página da v0.6.46, sem código):** remessas de água também na tabela Coletas › Envio › Remessas?
- [x] **Imprimir pela folha aberta avisa "preenchido":** feito na v0.6.81 (ITEM 299, aprovado e publicado).
- [ ] **Cadeias em Word (BIOAGRI, H2O):** em espera; o Elias vai refazer em planilha no Vértice.

- [x] **Vértice v0.6.86 · cada arquivo num lugar só (pedido de 28/11 12:51):** ITENS 329 a 335 aprovados (15:26) e publicada (2da4255). Comentário no 331: acha o aviso "Saiu de Planilhas" desnecessário.
- [x] **(v0.6.87, ITEM 355, no ar desde 28/11 (e2378b3)) Sobra do revisor da v0.6.86 (pequena):** Ctrl+S forçado no instante entre confirmar "Tirar da rede" e trocar de tela pode regravar o documento antigo (volta à rede). Janela muito curta.
- [x] **(v0.6.87, ITEM 356, no ar desde 28/11 (e2378b3)) Antigo (revisor da v0.6.86):** fora do Cwork, mandar para a lixeira um documento que já subiu não chega à rede (a sincronia só liga dentro do Cwork). O Tirar da rede já bloqueia; a lixeira comum ainda não.
- [x] **Conversas (v0.6.51 + Vértice v0.6.85):** ITENS 318 a 328 todos Aprovados (28/11 12:32); publicada em 28/11 (efcwork: efcwork 865a51b).

## C. Pedidos pequenos e perguntas ao Elias
- [x] **Cwork v0.6.52 · @nome nas Conversas:** ITENS 336 a 344 todos aprovados (16:27), com a conversa na Tarefa e na Análise de problema; publicada (9262b13).
- [x] **(v0.6.53, ITENS 345 a 347, no ar desde 28/11 (e2378b3)) Sobras do revisor da v0.6.52 (pequenas):** dois logins que ficam iguais sem acento ("joão" e "joao"): só o primeiro é chamado; escolher um nome pela lista pode passar das 1000 letras (o envio avisa, sem perder o texto); a análise de problema no formulário do responsável não mostra a conversa (ITEM 344).
- [x] **Conversas · Análise de problemas e Tarefas:** feito na v0.6.52 (ITENS 343 e 344 aprovados e publicados).
- [x] **Tema do Vértice:** respondido em 27/11: segue o Cwork; no Escuro a área de preencher fica branca, com a chave para escurecer (v0.6.81, publicada).
- [x] **Tarefas no Cwork:** o Cwork não liga "Conferir quando terminar" ao passar tarefa (o EFClaudian liga sozinho). Quer a caixinha no formulário do Cwork, desligada por padrão? **(respondido 28/11: ver dossiê e itens novos em B)**
- [x] **Abas do Vértice:** o teto ficou em 10 abas ao mesmo tempo (memória do aparelho). Serve, ou quer outro número? **(respondido 28/11: ver dossiê e itens novos em B)**
- [x] **Trocar o nome do usuário:** cada pessoa troca o próprio em Meu perfil, ou só o Principal (como hoje)? **(respondido 28/11: ver dossiê e itens novos em B)**
- [x] **Item 44:** tirar "N amostras" da barra das tabelas no celular? **(respondido 28/11: ver dossiê e itens novos em B)**
- [ ] **Rótulos por laboratório:** os modelos no Vértice ("até quinta") prontos? Anexar em Coletas › Laboratórios.
- [x] Senha mínima: 8 (hoje) ou 15? **(respondido 28/11: ver dossiê e itens novos em B)**

## D. O Elias confere (Firebase e uso real)
- [ ] **Roteiro do lote no Firebase real (`ROTEIRO-LOTE-FIREBASE-v0.6.59.md`, 9 passos):** rodar com conta e materiais de teste e colar as respostas; se os passos 4 e 5 (entrada de 10 e de 11 materiais) passarem, decidir se sobe o `LC_LOTE_MAX` (hoje 10).
- [ ] **v0.6.59 no ar:** Administração › Sobre mostra 0.6.59; no celular, concluir uma contagem com 2 ou 3 diferenças (uma saída esquecida, uma perda por lote) e conferir Movimentações (um lançamento por diferença) e o resumo da contagem; se der "negado", dizer em que passo (é a primeira vez que a contagem grava a marca `lancados` junto).
- [ ] **v0.6.58 no ar:** Administração › Sobre mostra 0.6.58 (a leitura do site logo depois do push ainda mostrava 0.6.50); no celular, Almoxarifado › uma saída que pega 2 lotes (ex.: pedir mais do que tem no primeiro lote) e conferir que as duas partes aparecem em Movimentações com o mesmo grupo; um ajuste de saldo em 2 lotes; uma entrada com 2 materiais e preço novo (o preço do item muda). Se algo der "negado", dizer em que passo (as regras são as mesmas, mas é a primeira vez que o app grava várias de uma vez).
- [ ] **v0.6.57 no ar (depois de publicada):** no seu celular, errar a senha 5 vezes com uma conta de teste e ver "Tente de novo em 4:59"; o Esqueci a senha abre; depois de 5 minutos entrar com a senha certa e ver o aviso das senhas erradas.
- [ ] **v0.6.56 no ar (depois de publicada):** no celular, Coletas › Amostras sem "N amostras" na barra; passar uma tarefa para um liderado com "Conferir quando terminar" marcada e ver que ela termina em "Para conferir"; abrir a 7ª aba do Vértice no celular (aviso de 6); escrever @ numa conversa no celular e ver as iniciais.
- [ ] **v0.6.55 no ar (depois de publicada):** Coletas › Envio › Remessas mostra as de água; enviar uma coleta de água pelo Enviar (Carro de linha) e ver os papéis; NF numa remessa de água; um Colaborador com data de ontem vira pedido.
- [ ] **v0.6.54 no ar (depois de publicada):** Coletas › Água › Rodízio dos bebedouros: as Próximas coletas fazem sentido com os seus bebedouros de verdade; Confirmar uma e ver a lista guardada; Coletas › Cadastros › Pontos de água: os bebedouros aparecem; tirar e voltar um de teste com motivo.
- [x] **Roteiros de verificação completos (28/11 16:5x):** `ROTEIRO-GROK-v0.6.52-completo.md` e `ROTEIRO-GOOGLE-v0.6.52-completo.md` (61 itens iguais). Falta o Elias rodar nos dois e colar os resultados aqui; os itens [ELIAS] são só dele.
- [ ] **Etapa 1 no ar (v0.6.41 + Vértice v0.6.75), roteiro curto das regras:** (1) no PC, com a sua conta: Vértice Docs › crie uma planilha › Arquivo › Documento interno › Etiquetas; em Documentos internos, a coluna Nuvem chega em "Na nuvem · versão 1"; (2) no celular ou em outro navegador, com a sua conta, o mesmo documento aparece em Documentos internos › Etiquetas; (3) com uma conta de Colaborador, abrir pelo Cwork: só as pastas liberadas em Administração › Pastas do Vértice; (4) se algo der "negado", dizer em que passo. Também: Administração › Sobre mostra 0.6.41.
- [ ] **Depois da P5 no ar:** o menu Vértice Docs abre o endereço novo; um arquivo antigo do Vértice continua lá; no celular, desinstalar o ícone antigo do Vértice (o novo abre pelo Cwork).
- [ ] **Regras v0.6.36 (publicadas):** se ainda não rodou os 17 testes do GUIA-SIMULADOR-v0.6.36.md, rodar e dizer o resultado.
- [ ] **v0.6.38 no ar (primeira com aviso):** no PC e no celular instalado, a janela "Versão nova do app" aparece sozinha; "Depois" leva ao pé do menu; "Atualizar" volta na mesma tela.
- [ ] **v0.6.38 · regra e SDK:** entrar com a conta, abrir telas com dados, abrir o Vértice e um PDF; Administração › Sobre: "Firebase (SDK) 13.4.0" e "Regra de segurança: ligada · nada barrado". Se aparecer "barrou", me diga.
- [ ] **v0.6.38 · abas antigas:** quem tiver duas abas do EFCwork abertas no PC verá a nova esperar com o aviso "Outra aba ou janela do EFCwork ainda está na versão anterior…" até atualizar ou fechar a outra.
- [ ] Almoxarifado › Entrada com um Colaborador no EFClaudian (regras da v0.6.33 coladas em 26/11).
- [ ] Via assinada (foto) numa remessa e abrir a mesma remessa em outro aparelho.
- [ ] Site publicado mostra v0.6.36; o menu Vértice Docs abre em tela inteira com a conta, sem pedir senha; dois arquivos em duas abas; no celular, o voltar sai do Vértice.
- [ ] Numa tabela (Almoxarifado), buscar e marcar itens de três buscas; a janela do filtro não treme.
- [ ] Uma tarefa passada para você (Principal) conclui direto; uma parada em "Para conferir" tem Concluir.
- [ ] "Esqueci a senha" e primeiro acesso no Firebase real.

- [ ] **v0.6.39 no ar:** a janela "Versão nova do app" aparece; o botão dourado fica parado e o brilho passa uma vez quando o mouse chega (PC); letras um pouco maiores sem texto cortado no seu celular; no Escuro, título e linha da aba lisos e fundo sem roxo.

- [x] **EFClaudian (respondido em 28/11 12:21: vai ser descontinuado; não mexer nele):** dizer se alguém ainda usa no dia a dia; isso define o cuidado ao mudar o formato dos dados e as regras.

- [ ] **v0.6.40 no ar:** Coletas › Cadastros abre as 6 listas; cadastrar um laboratório com endereço e ver o rótulo em Envio › Laboratórios; editar uma fazenda; desativar e reativar um talhão de teste. Dizer se alguém ainda cadastra pelo EFClaudian.

- [ ] **Etiquetas de verdade (v0.6.43):** no Vértice, criar a sua planilha da etiqueta (igual à do EFClaudian, com o cabeçalho escrito, uma por laboratório se quiser) na pasta Etiquetas; marcar os campos em Arquivo › Campos do Cwork; ligar em Coletas › Cadastros › Modelos de etiqueta; imprimir pelo ícone em Amostras. Dizer se a letra (Helvetica no Vértice, Cambria no EFClaudian) incomoda.

- [ ] **Kit na água (v0.6.46, no ar):** numa coleta de água enviada, "Ver a remessa" › ícone dos papéis › imprimir; conferir a cadeia preenchida com os pontos, a hora e o coletor.

- [ ] **Kit (v0.6.44):** em Coletas › Envio › Laboratórios, trocar cada papel antigo pelo do Vértice (lixeira e Anexar papel); imprimir os papéis de uma remessa e conferir que a ficha sai preenchida.

- [ ] **Conversas no ar (depois de publicar a v0.6.51):** escrever numa conversa de apontamento no Cwork; a outra pessoa recebe o aviso no sino e toca para abrir; comentar num cartão do Kanban do Vértice aberto pelo Cwork e ver o aviso do responsável.

- [ ] **Vértice v0.6.86 no ar (conferir):** no PC, Documentos internos › Pôr um arquivo aqui: a planilha sai de Planilhas; mandar uma planilha das abas para a lixeira e ver que o documento da rede continua no outro aparelho; Tirar da rede: pergunta, volta para Planilhas, some de Documentos internos e dos Impressos do Cwork no outro aparelho; na Lixeira, Restaurar devolve à rede.

- [ ] **Cwork v0.6.52 no ar (conferir):** no celular de verdade, escrever @ e as letras de um nome no meio de uma palavra (teclado do Android); conferir que o chamado recebe "Chamaram você" no sino dele e abre a conversa.

## E. Defeitos abertos
- [ ] **(do revisor da v0.6.54, só leitura):** se algum app ainda regravar `ativoDesde` quando o bebedouro volta da manutenção no Cloro, ele volta à água sozinho (no Cwork só o "Liberar" do cadastro pendente grava). Com o EFClaudian descontinuado, não deve acontecer.
- [ ] **Sobra do revisor da v0.6.53 (pequena):** o pedido com várias folhas fica na lista do aparelho (`efcwork-dr-pedidos`, com os dados de cada folha) até 30 dias; com muitas remessas pode encher o espaço do navegador. Pensar em guardar menos ou tirar quando todas as folhas responderem.
- [x] **`t_v0639` (desde a v0.6.52):** 13 px das iniciais do @: corrigido na v0.6.56 (12/14 px pela largura, ITEM 380, no ar); o teste passa.
- [ ] **Auditoria do Vértice, lente Código:** `quadro/Quadro.jsx` cresceu 1126 → 1132 contra a base v0.6.37 (de antes da v0.6.87). Pede decisão do dono pela regra do Método Sabiá.
- [x] **"O Cwork pediu a versão 10, mas a versão compartilhada daqui é a 9" (27/11 22:46):** trava na v0.6.46.1 (bef3c2d).
- [x] **Imagem do Excel saía como linha de assinatura com "Picture" na impressão do Vértice:** corrigido na v0.6.78 (ITEM 278).
- [x] **Quadro preso em "Subindo para a nuvem" (27/11 12:00):** correção Cwork v0.6.42 + Vértice v0.6.77 aprovada (ITENS 270 e 271) e publicada. Falta: o Elias abre Documentos internos no aparelho do print escuro e manda o motivo que aparecer.
- [x] **Abrir de novo pelo Cwork podia trocar o modelo do Vértice pelo arquivo antigo do Cwork** (vinha da v0.6.16; achado na revisão da etapa 2): corrigido na v0.6.76 (publicada).
- [ ] **`t_v0633` oscila** às vezes no passo "o pedido ficou anotado neste aparelho" (passa ao repetir).
- [x] **Teste do calendário (`t_v050`):** corrigido em 27/11 (só o teste).
- [x] `t_v050` corrigido enviado ao GitHub (8b8af0b).
- [x] `features.csv` e registros enviados (4e4d11f).
- [ ] **Regra de segurança (CSP) nos apps irmãos (revisor da v0.6.38):** Vértice, Sabiá e EFClaudian estão no mesmo endereço (eliasgrigori.github.io) e sem regra; um script posto num deles alcança o Cwork e o login guardado no aparelho. Pôr regra igual neles (cada um na sua conversa) e, a longo prazo, um endereço próprio para o Cwork.
- [ ] **Não voltar o SDK do Firebase para o 10.12.0:** depois da v0.6.38 o banco do aparelho está no formato 18; uma versão com SDK antigo abre sem cache e o que foi gravado sem internet fica parado. Se a regra quebrar algo no site, corrigir com versão nova.
- [ ] **Voltar do celular com várias abas do Vértice (revisor, v0.6.35):** se o Vértice criar passos no histórico, o voltar anda primeiro o quadro mais recente, que pode estar escondido. Testar no celular de verdade.
- [ ] `t_v067` "as datas do mês aparecem marcadas": falha também na v0.6.33 em 26/11 (ligado à data). Anterior à v0.6.34.
- [x] **(v0.6.58, no ar desde 29/11 05:4x, f5ed954) Almoxarifado: ajuste e saída com vários lotes gravavam um por um (só lido, revisor da v0.6.37):** agora cada operação grava por `Data.lote` (ajuste, saídas, entrada, contagem); sem internet ou com a conexão caindo no meio, ou grava tudo ou nada.
- [ ] **Teto de 10 gravações por lote (v0.6.58):** as regras consultam o perfil 2 vezes por gravação e o Firebase aceita 20 consultas por lote; acima de 10, vão vários lotes de 10 disparados juntos (a parte pode ficar pela metade só nesse caso raro, mais de 10 movimentações de uma vez; a entrada põe as movimentações primeiro). Provar no Firebase real (um kit grande) e, se aceitar, subir `LC_LOTE_MAX`.
- [x] **(v0.6.59, no ar desde 29/11 07:0x, 5fc3e48) Contagem concluída pela metade (revisor da v0.6.58, defeito antigo):** agora cada material grava junto com a marca `lancados.<material>` na contagem; ao concluir de novo o que já entrou é pulado. Material com 10 ou mais lotes divergentes recusa antes de gravar (conclua por ajuste do item). Sobra pequena: o laço "equipamento achado de novo" não tem marca (só o texto do resumo).
- [ ] **Entrada depende de preço e solicitação (v0.6.58):** se o preço do item ou a baixa da solicitação for recusado, o lote cai e a entrada não grava (pelas regras, quem lança pode os dois). Só saber.
- [ ] **Vértice v0.6.81 no ar:** no Cwork, trocar o tema para Escuro: o Vértice troca junto e a planilha fica branca; Opções › "Área de trabalho escura no tema escuro" escurece; um arquivo em "Recebidos do Cwork" mostra o aviso e o Mover; imprimir pela folha aberta mostra "Preenchido no Vértice" na remessa.
- [ ] **v0.6.46.1 no ar:** imprimir a FICHA DE ENVIO IBRA - SOLO pelo kit; não deve mais aparecer "O Cwork pediu a versão 10…". Melhor ainda: trocar no kit o papel antigo pelo "Vértice · Fichas e custódias · …".
- [ ] **v0.6.46.2 no ar:** em Amostras, imprimir etiqueta de uma amostra sem modelo: abre "Ligar modelo de etiqueta"; escolher a "ETI 001 · Etiquetas SOLO + RAIZ" e o laboratório; "Salvar e imprimir".
- [ ] **v0.6.47 + Vértice v0.6.82 no ar:** em Documentos › Impressos, Importar um PDF (vai para o Vértice, coluna Guardado: Vértice); abrir, imprimir e baixar; no Vértice, Documentos externos mostra o mesmo PDF; no celular, "Abrir o PDF". Com um Colaborador, só as pastas liberadas.
- [ ] **Espaço da nuvem do Vértice (v0.6.48):** o "de 150 MB" conta só a versão atual de cada documento; as versões antigas (pedaços em `vtd_partes`, que nunca mudam) ficam para sempre. Se encher, pensar numa limpeza de versões antigas (mexe nas regras do Firestore: alto risco).
- [x] **(v0.6.53 + Vértice v0.6.87, ITENS 348 a 351 e 357, no ar desde 28/11 (e2378b3)) Sobras do revisor da v0.6.48 (pequenas):** (a) Excel "levando" sem etiqueta na lista e com o botão "Levar" ainda visível (repete o pedido); (b) `conflitoDe` fica na ficha quando a cópia em conflito é renomeada no Vértice (continua escondida no Cwork); (c) dois PDFs do Vértice com o mesmo código, nome e versão viram o mesmo caminho dentro do ZIP da Reserva; (d) PDF do Vértice na lixeira, com a lista do Vértice fora do ar, ainda aparece no kit.
- [ ] **Roteiro da v0.6.48 (Elias, no site):** (1) Documentos › Impressos, abra um PDF antigo ("Guardado: Cwork") › Levar para o Vértice › escolha a pasta › Levar: abre a gaveta do Vértice e o antigo sai da lista; (2) um Excel antigo › Levar: o Vértice abre a planilha na pasta; salve; volte aos Impressos (até 1 min) e ele aparece como "Guardado: Vértice"; (3) o kit do laboratório que usava esse papel imprime o do Vértice; (4) com uma conta de Colaborador, o kit continua imprimindo; (5) Administração › Backup: o arquivo traz vtd_arquivos e vtd_partes. Se algo der "negado", dizer em que passo.
- [ ] **`tools/contrato/confere-ponte.js` (v0.6.16):** não roda mais (a proteção de scripts do Cwork barra o script injetado). Refazer com o conferente embutido, ou aposentar (o t_v0649 e o t_v0681v já provam a ponte de verdade).
- [x] **(v0.6.53 + Vértice v0.6.87, ITENS 352 a 354, no ar desde 28/11 (e2378b3); (a) decidido: um PDF por folha, até 4) Sobras do revisor da v0.6.49:** (a) pedido com várias folhas: o PDF guardado na remessa é o da primeira folha impressa ou baixada (juntar as folhas?); (b) o visitante vê o botão do anexo/PDF da remessa mas a regra não deixa ele ler (já era assim; mostrar só para quem lança?); (c) `drEspera` considera gravado depois de 5 s; uma recusa que chega mais tarde perde o registro sem aviso (já era assim).
