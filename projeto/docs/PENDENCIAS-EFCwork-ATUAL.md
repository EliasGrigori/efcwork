# Pendências · EFCwork e Vértice Docs (lista viva)

Arquivo pedido pelo Elias em 26/11/2026 11:41: tudo o que fica para outra conversa ou para o fim, para nada ficar para trás. Atualizado a cada mudança e enviado junto. Marque [x] quando estiver feito.

Última atualização: 30/11/2026 21:xx · no ar: Cwork v0.6.66 + Monitoramento v0.6.25 (publicado 20:0x, e8d93cb) + Vértice v0.6.87 · Monitoramento v0.6.26 publicado em 01/12 07:1x (41d794e) · Monitoramento v0.6.27 publicado em 01/12 09:0x. **Esta é a lista CURTA: só o que ainda falta.**

## A. Para a conversa do Vértice (o Elias leva)
- [ ] **NOVO (27/11 06:59) · Todos os documentos só no Vértice:** nota `NOTA-DO-CWORK-para-o-Vertice-documentos-so-no-Vertice.md`. Hospedar tudo lá (internos e externos); o Cwork guarda só a ligação; versão nova vale sozinha; PDF baixa e imprime direto; planilha e Word abrem em modo documento, só aquela aba ou folha, só os campos desbloqueados. Junta a P4 com os ITENS 195 e 196.
- [ ] **O código do Vértice mora agora em `efcwork/vertice/fonte/`** (depois de publicada a P5): a conversa do Vértice clona o efcwork e publica na pasta `vertice/`. Está na memória do Vértice (registro de 26/11, 16:57).
- [ ] **Nota `NOTA-DO-CWORK-para-o-Vertice-P3c-regras.md`** (P3c): o formato que as regras aceitam na P4 (ficha, `versaoPartes`, pedaços um por gravação, ler por id para conta comum, testar consulta em lista).
- [ ] **Nota `NOTA-DO-CWORK-para-o-Vertice-P3-respostas.md`**: porta sem `contaTeste`; `recursos` novo; 3 perguntas (limpa o estado na troca de conta? a navegação cria passos no voltar do celular? nomes dos caches do sw).
- [x] **v0.6.65 (modo de teste sem login = botão 'Testar sem entrar (demonstração)', com senha padrão) PUBLICADA em 30/11** (ITENS 421 a 423 aprovados; a opção B, carregar cópia do backup na demonstração, ficou de fora). Falta só o Elias conferir no celular real.
- [ ] **ITEM 195 · pedir para editar e salvar:** uma opção que a pessoa aciona e que leva ao processo de edição e mudança de versão (quem aprova: Principal ou Líder ★). Desenhar com o Elias; o Cwork pode receber esse pedido (aviso/aprovação) numa versão futura.
- [ ] **Alça dourada (`menu-alca`, App.jsx/estilo-base.css):** fica em cima dos números das linhas da planilha e se estica quando o Elias mexe nas linhas. Sugestão: dentro do Cwork (classe `em-cwork`), a alça só aparece numa faixa de 6 px na borda ao passar o mouse, ou some e o menu abre pelo botão do alto.
- [ ] **Vários Vértices abertos ao mesmo tempo (feito no Cwork na v0.6.35, até 10 abas):** [feito na etapa 2: o documento e o pedido mandam o nome] o Vértice deve mandar a mensagem 'arquivo' também quando abre um documento pelo Cwork (#/abrir), para o Cwork saber que a aba já tem arquivo. dois Vértices no mesmo aparelho não podem gravar o mesmo arquivo ao mesmo tempo (aviso "aberto em outra aba" ou só leitura na segunda), e cada um avisa o nome do arquivo dele.
- [ ] **pastas() (P3b, v0.6.35):** a porta devolve, por pasta, { nome, ler, editar, salvar }; o Vértice mostra só as pastas com ler, e só salva onde salvar = true; avisa quando recebe `cwork:usuario`.
- [ ] **Ligações futuras (item 1.8 do pedido):** preencher formulário, abrir procedimento, programações no Kanban do Vértice com relatórios no fichário do Cwork.

## B. Para esta conversa (Cwork), na ordem aprovada
- [ ] **v0.6.60 · Restaurar backup (publicada 30/11; ITENS 391 a 401 aprovados) — o que o Elias faz:** (2) colar `REGRAS-FIRESTORE-EFCwork-v0.6.60-PROPOSTA.txt` no console do Firebase e fazer os testes negativos do `GUIA-SIMULADOR-v0.6.60.md`; (3) prova real (passo 8 do guia): criar 2 tarefas TESTE → Salvar backup → apagar no console → restaurar só Tarefas → Desfazer; conferir também a mensagem "too many document access calls" (se vier, baixar `RS_LOTE`); (4) mandar um backup real do EFClaudian (nunca vi um) para conferir o formato.
- [ ] **v0.6.61 (no ar) — o que o Elias faz:** colar `REGRAS-FIRESTORE-EFCwork-v0.6.61-PROPOSTA.txt` (substitui as da v0.6.60) e fazer os testes 1 a 7e de `GUIA-SIMULADOR-v0.6.61.md`; passar `ROTEIRO-GROK-RESTAURAR-v0.6.60.md` ao Grok e colar a resposta.
- [x] **30/11: `t_v061` consertado** (relógio fixo numa quarta, 02/12/2026; 60 ok). Falhava só às segundas/terças porque a lista abre em "Esta semana". App sem mudança; a "v0.6.62 cartões das NC" foi descartada pelo Elias ("só consertar o teste"). Mudança só em teste, ainda não publicada (vai junto com o próximo commit).
- [ ] **Detalhes do crítico da v0.6.61 (fora do assunto, decidir por questionário):** campo de senha com fundo cinza no tema claro; Continuar/Cancelar com larguras diferentes; caixinhas desmarcadas muito claras no claro; "Baixar a lista" e "Concluir" com o mesmo peso; ícone de baixar no botão "Restaurar".
- [x] **Testes que oscilam (30/11):** `t_v034` e `t_v0646` passaram (sem causa). `t_v06141` achada: o brilho (`.bt.pr::after`) do botão Resolver entra no `scrollWidth` quando o mouse está em cima, dando falso "cortado" (o texto não é cortado). Teste agora mede só o texto (Range): 6 de 6 ok. App sem mudança. Mudança só em teste, junto com a do `t_v061`, publicada 30/11 (efcwork d291cef).
- [ ] **PROJETO NOVO (decisão do Elias, 28/11 16:36) · Coletas de campo + app de monitoramento:** o Elias tem um projeto novo para as coletas de campo. Tudo o que é de campo fica guardado para ele: **Etiquetas de campo** e a **folha de campo das coletas avulsas** saem da lista de próximos passos do Cwork. Junto, integrar no Cwork o app de monitoramento que está no GitHub, do mesmo jeito que o Vértice. Vem **antes do Sabiá**. Repositório do app de monitoramento, ordem e plano: decidir com o Elias por questionário quando a tarefa começar (nada decidido além disto).
- [ ] **ITEM 185 · ícone do Vértice no menu:** o Elias vai mandar o print do ícone que quer.
- [ ] Da matriz, funções "must" que faltam: Relatórios › Coletas em aberto (Conversas construída na v0.6.51 e no ar).
- [ ] **Regras [R8] (v0.6.50):** rodar `GUIA-SIMULADOR-v0.6.50.md` e colar `REGRAS-FIRESTORE-EFCwork-v0.6.50-PROPOSTA.txt` (o Elias).
- [ ] **Conferir Administração › Pessoas depois da v0.6.50:** quem tinha Cloro, Apontamentos, Documentos ou Qualidade desmarcados deixa de ver essas áreas.
- [ ] **v0.6.50 sem revisor novo** (publicada por ordem do Elias): passar um revisor quando ele quiser.
- [ ] **Ideia (não pedida):** pôr a conferência de rótulos lado a lado no `medir.js` da família, para valer em todos os apps.
- [ ] Matriz: conferir as 169 linhas "Janela …" e 4 outras "should" marcadas como não.
- [ ] Estudo de rapidez (`ESTUDO-rapidez-EFCwork-v0.6.33.md`): só depois da integração.

- [ ] **Cadeias em Word (BIOAGRI, H2O):** em espera; o Elias vai refazer em planilha no Vértice.

## C. Pedidos pequenos e perguntas ao Elias
- [x] **Página da v0.6.25 (ITENS 500 a 507):** todos aprovados em 30/11 19:49; publicada.
- [x] **Print (PIVÔ 02C, 30/11 19:59):** é fatia; a fatia vazia vira talhão com código, Em pousio. Dividir uma parte que já existe: v0.6.26 construída.
- [x] **Página da v0.6.26 (ITENS 508 a 511):** todos aprovados em 01/12 07:11; publicada.
- [x] **Página da v0.6.27:** 512, 513 e 514 aprovados em 01/12 09:04; o 515 confirmado por questionário; publicada em 01/12 09:0x.
- [ ] **No celular:** dividir o PIVÔ 02C de verdade (só no aparelho até a Etapa 7) e conferir Mais › rodapé "versão 0.6.26".
- [ ] **Conferir no celular que a v0.6.25 está no ar** (Mais › rodapé "versão 0.6.25"): daqui não deu para abrir o site.
- [x] **Pivô de 16 ha que deu 10 no app:** o Elias diz que se equivocou e a medida parece precisa (30/11 19:5x). A v0.6.26 (raio pelos hectares) fica a confirmar.
- [ ] **Respostas da página da v0.6.24 (ITENS 489 a 499):** ainda não coladas (493, 494 e 496 seguem como propostas).
- [ ] **Rótulos por laboratório:** os modelos no Vértice ("até quinta") prontos? Anexar em Coletas › Laboratórios.

## D. O Elias confere (Firebase e uso real)
- [ ] **Monitoramento v0.6.25 (depois de publicada):** no celular de verdade, Novo pivô › Fixar › arrastar o mapa até uma borda (o pivô fica); arrastar as alças com o dedo; Roteiro do Grok `ROTEIRO-GROK-Monitoramento-v0.6.25.md` (27 passos).
- [ ] **Roteiro do lote no Firebase real (`ROTEIRO-LOTE-FIREBASE-v0.6.59.md`, 9 passos; versão para o Grok em `ROTEIRO-GROK-LOTE-v0.6.59.md`, 12 itens, feita em 29/11 07:4x a pedido do Elias):** rodar com conta e materiais de teste e colar as respostas (no Grok, os itens 7 e 8 são a entrada de 10 e de 11 materiais); se os passos 4 e 5 (entrada de 10 e de 11 materiais) passarem, decidir se sobe o `LC_LOTE_MAX` (hoje 10).
- [ ] **v0.6.59 no ar:** Administração › Sobre mostra 0.6.59; no celular, concluir uma contagem com 2 ou 3 diferenças (uma saída esquecida, uma perda por lote) e conferir Movimentações (um lançamento por diferença) e o resumo da contagem; se der "negado", dizer em que passo (é a primeira vez que a contagem grava a marca `lancados` junto).
- [ ] **v0.6.58 no ar:** Administração › Sobre mostra 0.6.58 (a leitura do site logo depois do push ainda mostrava 0.6.50); no celular, Almoxarifado › uma saída que pega 2 lotes (ex.: pedir mais do que tem no primeiro lote) e conferir que as duas partes aparecem em Movimentações com o mesmo grupo; um ajuste de saldo em 2 lotes; uma entrada com 2 materiais e preço novo (o preço do item muda). Se algo der "negado", dizer em que passo (as regras são as mesmas, mas é a primeira vez que o app grava várias de uma vez).
- [ ] **v0.6.57 no ar (depois de publicada):** no seu celular, errar a senha 5 vezes com uma conta de teste e ver "Tente de novo em 4:59"; o Esqueci a senha abre; depois de 5 minutos entrar com a senha certa e ver o aviso das senhas erradas.
- [ ] **v0.6.56 no ar (depois de publicada):** no celular, Coletas › Amostras sem "N amostras" na barra; passar uma tarefa para um liderado com "Conferir quando terminar" marcada e ver que ela termina em "Para conferir"; abrir a 7ª aba do Vértice no celular (aviso de 6); escrever @ numa conversa no celular e ver as iniciais.
- [ ] **v0.6.55 no ar (depois de publicada):** Coletas › Envio › Remessas mostra as de água; enviar uma coleta de água pelo Enviar (Carro de linha) e ver os papéis; NF numa remessa de água; um Colaborador com data de ontem vira pedido.
- [ ] **v0.6.54 no ar (depois de publicada):** Coletas › Água › Rodízio dos bebedouros: as Próximas coletas fazem sentido com os seus bebedouros de verdade; Confirmar uma e ver a lista guardada; Coletas › Cadastros › Pontos de água: os bebedouros aparecem; tirar e voltar um de teste com motivo.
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

- [ ] **v0.6.40 no ar:** Coletas › Cadastros abre as 6 listas; cadastrar um laboratório com endereço e ver o rótulo em Envio › Laboratórios; editar uma fazenda; desativar e reativar um talhão de teste. Dizer se alguém ainda cadastra pelo EFClaudian.

- [ ] **Etiquetas de verdade (v0.6.43):** no Vértice, criar a sua planilha da etiqueta (igual à do EFClaudian, com o cabeçalho escrito, uma por laboratório se quiser) na pasta Etiquetas; marcar os campos em Arquivo › Campos do Cwork; ligar em Coletas › Cadastros › Modelos de etiqueta; imprimir pelo ícone em Amostras. Dizer se a letra (Helvetica no Vértice, Cambria no EFClaudian) incomoda.

- [ ] **Kit na água (v0.6.46, no ar):** numa coleta de água enviada, "Ver a remessa" › ícone dos papéis › imprimir; conferir a cadeia preenchida com os pontos, a hora e o coletor.

- [ ] **Kit (v0.6.44):** em Coletas › Envio › Laboratórios, trocar cada papel antigo pelo do Vértice (lixeira e Anexar papel); imprimir os papéis de uma remessa e conferir que a ficha sai preenchida.

- [ ] **Conversas no ar (depois de publicar a v0.6.51):** escrever numa conversa de apontamento no Cwork; a outra pessoa recebe o aviso no sino e toca para abrir; comentar num cartão do Kanban do Vértice aberto pelo Cwork e ver o aviso do responsável.

- [ ] **Vértice v0.6.86 no ar (conferir):** no PC, Documentos internos › Pôr um arquivo aqui: a planilha sai de Planilhas; mandar uma planilha das abas para a lixeira e ver que o documento da rede continua no outro aparelho; Tirar da rede: pergunta, volta para Planilhas, some de Documentos internos e dos Impressos do Cwork no outro aparelho; na Lixeira, Restaurar devolve à rede.

- [ ] **Cwork v0.6.52 no ar (conferir):** no celular de verdade, escrever @ e as letras de um nome no meio de uma palavra (teclado do Android); conferir que o chamado recebe "Chamaram você" no sino dele e abre a conversa.

## E. Defeitos abertos
- [ ] **(do revisor da v0.6.54, só leitura):** se algum app ainda regravar `ativoDesde` quando o bebedouro volta da manutenção no Cloro, ele volta à água sozinho (no Cwork só o "Liberar" do cadastro pendente grava). Com o EFClaudian descontinuado, não deve acontecer.
- [x] **Sobra do revisor da v0.6.53:** já resolvida na v0.6.56 (ITEM 383): o pedido sai do aparelho quando todas as amostras da remessa têm laudo (água: resultado registrado) ou em 30 dias; conferido de novo em 29/11 (`t_v0656` 25 ok). Fica só a ideia de guardar menos dados por pedido, sem urgência.
- [ ] **Auditoria do Vértice, lente Código:** `quadro/Quadro.jsx` cresceu 1126 → 1132 contra a base v0.6.37 (de antes da v0.6.87). Pede decisão do dono pela regra do Método Sabiá.
- [ ] **`t_v0633` oscila** às vezes no passo "o pedido ficou anotado neste aparelho" (passa ao repetir).
- [ ] **Regra de segurança (CSP) nos apps irmãos (revisor da v0.6.38):** Vértice, Sabiá e EFClaudian estão no mesmo endereço (eliasgrigori.github.io) e sem regra; um script posto num deles alcança o Cwork e o login guardado no aparelho. Pôr regra igual neles (cada um na sua conversa) e, a longo prazo, um endereço próprio para o Cwork.
- [ ] **Não voltar o SDK do Firebase para o 10.12.0:** depois da v0.6.38 o banco do aparelho está no formato 18; uma versão com SDK antigo abre sem cache e o que foi gravado sem internet fica parado. Se a regra quebrar algo no site, corrigir com versão nova.
- [ ] **Voltar do celular com várias abas do Vértice (revisor, v0.6.35):** se o Vértice criar passos no histórico, o voltar anda primeiro o quadro mais recente, que pode estar escondido. Testar no celular de verdade.
- [ ] `t_v067` "as datas do mês aparecem marcadas": falha também na v0.6.33 em 26/11 (ligado à data). Anterior à v0.6.34.
- [ ] **Teto de 10 gravações por lote (v0.6.58):** as regras consultam o perfil 2 vezes por gravação e o Firebase aceita 20 consultas por lote; acima de 10, vão vários lotes de 10 disparados juntos (a parte pode ficar pela metade só nesse caso raro, mais de 10 movimentações de uma vez; a entrada põe as movimentações primeiro). Provar no Firebase real (um kit grande) e, se aceitar, subir `LC_LOTE_MAX`.
- [ ] **Entrada depende de preço e solicitação (v0.6.58):** se o preço do item ou a baixa da solicitação for recusado, o lote cai e a entrada não grava (pelas regras, quem lança pode os dois). Só saber.
- [ ] **Vértice v0.6.81 no ar:** no Cwork, trocar o tema para Escuro: o Vértice troca junto e a planilha fica branca; Opções › "Área de trabalho escura no tema escuro" escurece; um arquivo em "Recebidos do Cwork" mostra o aviso e o Mover; imprimir pela folha aberta mostra "Preenchido no Vértice" na remessa.
- [ ] **v0.6.46.1 no ar:** imprimir a FICHA DE ENVIO IBRA - SOLO pelo kit; não deve mais aparecer "O Cwork pediu a versão 10…". Melhor ainda: trocar no kit o papel antigo pelo "Vértice · Fichas e custódias · …".
- [ ] **v0.6.46.2 no ar:** em Amostras, imprimir etiqueta de uma amostra sem modelo: abre "Ligar modelo de etiqueta"; escolher a "ETI 001 · Etiquetas SOLO + RAIZ" e o laboratório; "Salvar e imprimir".
- [ ] **v0.6.47 + Vértice v0.6.82 no ar:** em Documentos › Impressos, Importar um PDF (vai para o Vértice, coluna Guardado: Vértice); abrir, imprimir e baixar; no Vértice, Documentos externos mostra o mesmo PDF; no celular, "Abrir o PDF". Com um Colaborador, só as pastas liberadas.
- [ ] **Espaço da nuvem do Vértice (v0.6.48):** o "de 150 MB" conta só a versão atual de cada documento; as versões antigas (pedaços em `vtd_partes`, que nunca mudam) ficam para sempre. Se encher, pensar numa limpeza de versões antigas (mexe nas regras do Firestore: alto risco).
- [ ] **Roteiro da v0.6.48 (Elias, no site):** (1) Documentos › Impressos, abra um PDF antigo ("Guardado: Cwork") › Levar para o Vértice › escolha a pasta › Levar: abre a gaveta do Vértice e o antigo sai da lista; (2) um Excel antigo › Levar: o Vértice abre a planilha na pasta; salve; volte aos Impressos (até 1 min) e ele aparece como "Guardado: Vértice"; (3) o kit do laboratório que usava esse papel imprime o do Vértice; (4) com uma conta de Colaborador, o kit continua imprimindo; (5) Administração › Backup: o arquivo traz vtd_arquivos e vtd_partes. Se algo der "negado", dizer em que passo.
- [ ] **`tools/contrato/confere-ponte.js` (v0.6.16):** não roda mais (a proteção de scripts do Cwork barra o script injetado). Refazer com o conferente embutido, ou aposentar (o t_v0649 e o t_v0681v já provam a ponte de verdade).
- [x] **v0.6.62 publicada 30/11 (efcwork 3462014), ITENS 408 a 412 aprovados** (página `aprovacao-efcwork-v0.6.62-detalhes-restauracao.html`). Depois do 'pode publicar': commit, push, registrar. Sobras do crítico (Detalhe): tabela da prévia larga no PC; contraste do 'Ignorado' e do cabeçalho no escuro; 'Restaurar 1 registro'; ícone do Desfazer; mostrar/ocultar senha. O botão 'Baixar a lista' não aparece nas fotos (só com registros de fora); testado por teste.
- [x] **v0.6.63 (restaurador lê o backup real do EFClaudian) publicada 30/11; ITENS 413 a 415 sem respostas por item (ele só mandou 'pode publicar').** Achado: o backup real (27,7 MB) usa `colecoes`, não `cols`; era recusado. Corrigido e medido (prévia 1,5 s, 40 áreas, ignora sv2_audit/sv2_login/sv2_recup). Não provado: restaurar o arquivo inteiro na nuvem. **Os 5 detalhes visuais (tabela larga no PC, contraste no escuro, 'Restaurar 1 registro', ícone do Desfazer, mostrar/ocultar senha) ficam para a v0.6.64**, já escolhidos por ele.
- [x] **v0.6.64 publicada 30/11, ITENS 416 a 420 aprovados.** Sobras do crítico (Detalhe): tabela (960 px) e botões (380 px) com bordas direitas diferentes no PC; 'Concluir' estreito ao lado de 'Desfazer' no PC; ícones de restaurar e desfazer parecidos. Teste antigo `t_v0660` corrigido (esperava '1 áreas').
- [ ] **Regras do Firebase:** o Elias perguntou (30/11 10:06) se eu publico. Não posso (sem acesso ao projeto dele; não há conector). Ele disse às 10:40 que já postou as regras; falta confirmar o que ele colou (v0.6.61) e fazer os testes do `GUIA-SIMULADOR-v0.6.61.md`.
- [ ] **Rodada Cwork pedida em 30/11 10:50:** v0.6.65 modo de teste (PUBLICADA) → v0.6.66 documentos ligados ao Vértice (Cwork guarda só a ligação e abre; depois o modo documento do Vértice) → v0.6.67 integração do app de monitoramento no Cwork (falta o endereço do repositório no GitHub). Relatório 'Coletas em aberto' NÃO entra agora. ITEM 185 (ícone do Vértice) dispensado. Roteiro do lote no Firebase vai para o Grok (enviado 30/11). ITEM 195 (pedir para editar) fica depois do 6; item 12 (conferir no celular) vira lista única, sem versão.

- [ ] **Monitoramento no Cwork (plano em `PLANO-MONITORAMENTO-NO-CWORK.md`):** Etapa 0 construída: Cwork v0.6.66 + Monitoramento v0.6.23 na pasta e PUBLICADA em 30/11 14:4x (ITENS 482, 484 a 488 aprovados). Falta o Elias conferir no celular: menu, janela, GPS e tema trocando junto. Depois: Etapas 1 a 10 do plano, cada uma por questionário.
- [ ] Perguntar ao Elias antes da Etapa 2: as 3 dúvidas do ITEM 479 (código da partição é o do Cwork, digitado? cultura por partição? hectares digitados e contrato no pivô inteiro?); os nomes dos pivôs encostados em RU01 a RU03 (na hora da ligação).
- [ ] Elias (opcional): subir o `monitoramento-v0.6.22-PUBLICAR.zip` no repositório antigo EliasGrigori/Monitoramento (eu só tenho leitura lá). Enquanto os dois endereços existirem, usam o MESMO banco no aparelho (ITEM 486): melhor usar só o novo.

## C. Monitoramento (v0.6.24 em diante)
- [x] **v0.6.24 · dados seguros:** publicada em 30/11 16:46.
- [ ] **v0.6.24:** colar as respostas da página (ITENS 489 a 499; regras 493, 494 e 496 ainda propostas) e passar `ROTEIRO-GROK-Monitoramento-v0.6.24.md` ao Grok.
- [ ] **Agora que a v0.6.24 está no ar:** fazer uma cópia em Mais › Sincronização no celular onde estão RU01, RU02 e RU03 (agora ela leva tudo) e guardar o arquivo fora do celular.
- [ ] **Endereço antigo /Monitoramento/:** a cópia nova (formato 2) não abre lá. Usar só o endereço do Cwork; o Elias decide se tira o antigo do ar.
- [ ] **Para o ITEM 458 (v0.6.27):** textos de nuvem que sobraram sem login: "Guardadas no celular, esperando a nuvem", "aguardando a confirmação", "Tentar de novo", "A nuvem não aceitou", "Na fila para enviar" (achado A5 do revisor da v0.6.24).
- [ ] **Ideia (ITEM 494, se ele quiser):** guardar o que foi apagado, para a cópia não trazer de volta.
- [ ] **Antes da v0.6.25 (ITEM 479):** perguntar por questionário as 3 dúvidas da partição do pivô.
