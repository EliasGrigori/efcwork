# Roteiro completo para o assistente do Google (com PC) — EFCwork v0.6.52 + Vértice v0.6.86 (28/11/2026)
Os mesmos 61 itens do roteiro do Grok, na mesma numeração, para o Elias comparar os dois resultados.

## Como operar
- Use o Chrome do computador. Abra https://eliasgrigori.github.io/efcwork (Administração › Sobre deve mostrar **v0.6.52**) e o Vértice pelo menu "Vértice Docs" (https://eliasgrigori.github.io/efcwork/vertice/). Itens [DEMO]: acrescente `?demo=1` ao endereço (dados inventados).
- Para o celular, use o modo de dispositivo do navegador (390 de largura); para o PC, 1280. Teste em Claro e Escuro (pelo botão de tema do app).
- Tire uma captura de tela em cada item respondido "não" e ao final de cada bloco. Abra o console do navegador (F12) uma vez por bloco e anote erros vermelhos.
- Quando a tela pedir login ou senha, pare e peça ao Elias. Contas: Principal (do Elias) para [CONTA] e Colaborador de teste para [COLAB].
- Não clique em Publicar, Excluir, Levar, Tirar da rede, Restaurar, Importar nem em Atualizar com aviso de dado não gravado.

**Etiquetas:** **[DEMO]** dá para testar em `?demo=1` (dados inventados). **[CONTA]** precisa da conta Principal do Elias (ele faz o login). **[COLAB]** precisa da conta de Colaborador de teste (o Elias faz o login). **[ELIAS]** não é para você: só descreva que viu o aviso e passe adiante.

## Regras (valem para os dois)
- Nunca digite senha, código ou chave; quando pedir login, pare e diga "preciso do login".
- Não crie nem invente documento, planilha, modelo ou ficha. Só olhe o que já existe.
- Não apague, não mova, não "Levar para o Vértice", não "Tirar da rede", não restaure e não publique nada. Não mexa nas regras do Firebase.
- Se precisar gravar algo para testar, use dado inventado com a palavra **TESTE** no nome e liste tudo no fim, para o Elias apagar.
- Não abra o EFClaudian nem o OneDrive.
- "Não consegui testar" é resposta válida; diga o motivo. Em "não", diga o que viu (print).

## Itens (61)

## 1 · Geral (qualquer tela)

1. **[DEMO]** Administração › Sobre (ou Opções › Sobre) mostra a versão **v0.6.52**?
2. **[CONTA]** Administração › Sobre mostra "Firebase (SDK) 13.4.0" e "Regra de segurança: ligada · nada barrado"? Se aparecer "barrou", anote em qual tela.
3. **[DEMO]** Nenhum erro vermelho no console em nenhuma das telas abaixo, e nada rola para o lado no celular (390) nem no PC (1280), em Claro e Escuro?
4. **[DEMO]** Tela de entrar no celular: a frase "Coletas, inspeções, documentos e almoxarifado num lugar só." fica no alto e não cobre a foto (Claro e Escuro)? No PC, depois de uns 10 s sem mexer o mouse o pólen para e volta ao mexer?
5. **[DEMO]** Esc fecha uma camada por vez (lista aberta, depois janela, depois tela)? No celular, o botão voltar também sai uma camada por vez? Se houver dado preenchido e não gravado, ele avisa antes de descartar?
6. **[CONTA]** Se aparecer a janela "Versão nova do app": ela fica no meio; "Depois" (ou Esc, voltar, toque fora) deixa "Atualizar o app" no pé do menu; "Atualizar" pergunta antes se há ficha ou rascunho não gravado? Não clique em Atualizar se a pergunta aparecer. Se a janela não aparecer, responda "não consegui testar".
7. **[DEMO]** Janela "Versão nova do app": o botão dourado fica parado e o brilho passa uma vez quando o mouse chega (PC)? As letras estão um pouco maiores sem texto cortado no celular? No Escuro, título e linha da aba são lisos e o fundo não tem roxo?

## 2 · Tabelas e menus de coluna (Almoxarifado)

8. **[DEMO]** Almoxarifado › Materiais: no menu da coluna Local, desmarque "Marcar todos" e role a lista. O último item aparece inteiro e dá para marcar de volta? Só uma área rola dentro do menu?
9. **[DEMO]** Esse menu tem "Limpar esta coluna" no alto, ao lado de "Ordenar" (desligado enquanto não há filtro)? Não há setas esquerda/direita nem rodapé? No celular a folha de baixo se comporta igual e o botão tem toque de 44 px?
10. **[DEMO]** Numa tabela, buscar e marcar itens de três buscas diferentes: as marcações continuam e a janela do filtro não treme?
11. **[DEMO]** Almoxarifado › Solicitações: a coluna Itens mostra só o número; ao abrir a solicitação a janela lista os itens com a quantidade? Buscar o nome de um item ainda acha a solicitação?
12. **[DEMO]** Qualquer lista retrátil (ex.: "Filtros prontos" no menu da coluna): ao fechar, ela encolhe de verdade (cerca de 150 ms) em vez de sumir de uma vez?

## 3 · Coletas › Cadastros (v0.6.40)

13. **[DEMO]** Coletas › Cadastros abre as 6 listas?
14. **[DEMO]** Cadastrar um laboratório de TESTE com endereço: o rótulo aparece em Envio › Laboratórios? (Marque o nome com "TESTE" e liste no fim.)
15. **[DEMO]** Editar uma fazenda de teste; desativar e reativar um talhão de teste: tudo grava e volta?
16. **[DEMO]** Coletas › Água, caixas dos projetos: quando a próxima coleta foi remarcada, o cartão explica "(remarcada, o normal seria …)"?

## 4 · Etiquetas das amostras (v0.6.43 e v0.6.46.2) · não crie documento

17. **[CONTA]** Coletas › Cadastros › Modelos de etiqueta: existe algum modelo já ligado? Anote os nomes que vê. NÃO crie planilha nem modelo; só confira o que o Elias já tem.
18. **[CONTA]** Em Amostras, o ícone de imprimir etiqueta de uma amostra abre a revisão antes de imprimir? Em amostra sem modelo, abre "Ligar modelo de etiqueta"? Pare aí se não houver modelo e anote.
19. **[CONTA]** Se houver modelo ligado: imprimir pelo ícone em Amostras gera a etiqueta com o cabeçalho já escrito no modelo e nada a preencher na impressão? (Só pré-visualizar; não precisa mandar para a impressora.)
20. **[CONTA]** Na remessa e no aviso depois de "Coletado" existe o botão "Etiquetas"?

## 5 · Kit do laboratório e papéis (v0.6.44, 0.6.45, 0.6.46, 0.6.46.1)

21. **[CONTA]** Coletas › Envio › Laboratórios: cada laboratório mostra seus papéis (até 2 do Vértice) e a ação de trocar/anexar? Anote quais ainda são papéis antigos do Cwork e quais já são "Vértice · Fichas e custódias · …".
22. **[CONTA]** Imprimir (pré-visualizar) os papéis de uma remessa: a ficha sai preenchida com os dados da remessa? Em nenhum momento aparece "O Cwork pediu a versão 10…"?
23. **[CONTA]** Coleta de água já enviada: "Ver a remessa" › ícone dos papéis › imprimir. A cadeia sai preenchida com os pontos, a hora e o coletor?
24. **[CONTA]** Imprimir pela folha aberta no Vértice mostra "Preenchido no Vértice" na remessa?
25. **[CONTA]** O kit tem "Como preencher" (folhas de cada papel) e mostra os campos por folha?
26. **[COLAB]** Com a conta de Colaborador, o kit continua imprimindo os papéis?
27. **[CONTA]** Pergunta sem código: as remessas de água aparecem também em Coletas › Envio › Remessas? Responda o que viu.

## 6 · Documentos › Impressos e PDF (v0.6.47, 0.6.48, 0.6.49)

28. **[CONTA]** Documentos › Impressos tem a coluna "Guardado" com "Cwork" ou "Vértice"? Anote quantos de cada.
29. **[CONTA]** Abrir um PDF guardado no Vértice: abre, imprime (pré-visualizar) e baixa? (Baixar: só com a permissão do Elias, diga o nome do arquivo antes.)
30. **[CONTA]** No Vértice, Documentos externos mostra as 5 pastas e o mesmo PDF que o Cwork lista?
31. **[COLAB]** Com Colaborador: só aparecem as pastas liberadas em Administração › Pastas do Vértice?
32. **[DEMO]** No celular (390), o PDF mostra "Abrir o PDF"?
33. **[ELIAS]** NÃO fazer: Importar PDF novo, "Levar para o Vértice" em qualquer antigo, trocar papel do kit, Restaurar/Tirar da rede (mudam dados reais). Só o Elias testa, pelo roteiro da v0.6.48.

## 7 · Vértice na nuvem e tema (v0.6.41/75, v0.6.81)

34. **[CONTA]** Vértice › Documentos internos: a coluna Nuvem mostra "Na nuvem · versão N" nos documentos que já existem?
35. **[CONTA]** O mesmo documento aparece em Documentos internos em outro navegador/janela anônima com a mesma conta (o Elias faz o login)?
36. **[CONTA]** Com o Cwork em tema Escuro, o Vértice troca junto e a planilha fica branca? Opções › "Área de trabalho escura no tema escuro" escurece a área? (Desfazer a opção no fim.)
37. **[CONTA]** Um arquivo em "Recebidos do Cwork" mostra o aviso e o botão Mover? (Só olhar; não clicar em Mover.)
38. **[CONTA]** No Cwork, o menu "Vértice Docs" abre o Vértice em tela inteira, com a conta, sem pedir senha? Dois arquivos abertos em duas abas funcionam? No celular, o voltar sai do Vértice?
39. **[CONTA]** Vértice v0.6.86: a lista de Planilhas só mostra planilhas de edição (as postas na rede não aparecem); Documentos, Quadros e os contadores do menu batem com isso?

## 8 · Só ver por área e Pessoas (v0.6.50)

40. **[CONTA]** Administração › Pessoas: liste, por pessoa, as áreas marcadas "Não vê" e "Só ver". Quem tinha Cloro, Apontamentos, Documentos ou Qualidade desmarcados deixou de ver essas áreas?
41. **[COLAB]** Conta com "Só ver" em uma área: abre a área, mas não há botões de criar, editar ou excluir? Área "Não vê" some do menu (não aparece tela em branco nem aviso)?
42. **[COLAB]** Aba Qualidade › Conversas e as outras áreas respeitam o "Só ver"?

## 9 · Conversas e @nome (v0.6.51, v0.6.52, Vértice v0.6.85)

43. **[CONTA]** Qualidade › Conversas lista as conversas por registro (apontamento, RNC, coleta, água, cloro, equipamento, documento, tarefa, análise de problema, caixa, remessa, treinamento, Vértice)?
44. **[CONTA]** Num apontamento de TESTE, escrever uma mensagem: ela aparece no fim da gaveta com seu nome e hora? (Marque "TESTE" no texto.)
45. **[CONTA+COLAB]** A outra conta recebe o aviso no sino e, ao tocar, abre a conversa do registro?
46. **[CONTA]** Na Tarefa e na Análise de problema (gaveta) existe a conversa no fim? No formulário do responsável da Análise de problema ela NÃO aparece (limite conhecido)?
47. **[CONTA]** Escrever @ abre a lista de pessoas; digitar letras filtra; escolher põe @login e o texto enviado mostra @Nome em negrito? Um e-mail (ex.: a@b.com) NÃO vira menção?
48. **[CONTA]** A lista do @ mostra foto/avatar quando a pessoa tem? Esc ou voltar com a lista aberta fecha só a lista (a gaveta continua)?
49. **[CONTA+COLAB]** A pessoa chamada recebe "Chamaram você" no sino, a conversa abre, e o registro aparece em "Com você"?
50. **[CONTA]** Aparece a linha "Avisa no sino:" com os nomes enquanto escreve, e muda ao chamar alguém?
51. **[CONTA]** No Vértice, comentar num cartão do Kanban aberto pelo Cwork: o responsável recebe o aviso no sino do Cwork e abre o cartão? (Comentário de TESTE.)
52. **[ELIAS]** NÃO fazer: @ no meio de uma palavra com teclado do Android de verdade; só o Elias, no celular dele.

## 10 · Vértice v0.6.86 · cada arquivo num lugar só

53. **[CONTA]** Vértice › Documentos internos tem "Pôr um arquivo aqui" e o aviso "Saiu de Planilhas" ao pôr? Só descreva o que vê; NÃO clique em Pôr nem em Tirar da rede.
54. **[CONTA]** Planilha, Documentos e Quadros mostram só arquivos de edição (os postos em Documentos internos saem da lista)?
55. **[CONTA]** A Lixeira do Vértice tem Restaurar? (Só olhar; não restaurar.)
56. **[ELIAS]** Mandar uma planilha das abas para a lixeira e ver que o documento da rede continua no outro aparelho; Tirar da rede (pergunta, volta para Planilhas, some de Documentos internos e dos Impressos do outro aparelho); Restaurar devolve à rede. Só o Elias, com um documento de teste dele.

## 11 · Tarefas, remessas e outros

57. **[CONTA]** Uma tarefa passada para o Principal conclui direto? Uma tarefa parada em "Para conferir" tem o botão Concluir (e Conferido)?
58. **[CONTA]** Abrir uma remessa com via assinada (foto) e abrir a mesma remessa em outro aparelho/janela: a foto aparece nos dois?
59. **[CONTA]** Apontamentos: detalhe de um grave mostra 4 botões em duas linhas de dois, mesmo tamanho, "Mudar gravidade" inteiro? No Escuro, os cartões Grave e Urgente têm o traço vermelho?
60. **[COLAB]** Almoxarifado › Entrada com Colaborador: abre e lança normalmente? (Só olhar; use item de TESTE se for lançar.)
61. **[ELIAS]** "Esqueci a senha" e primeiro acesso no Firebase real; regras do Firestore (GUIA-SIMULADOR-v0.6.36 e v0.6.50, regras [R8]); desinstalar o ícone antigo do Vértice no celular; celular Android real. Não são para o robô.

## Resposta final (copie e preencha)
| Nº | sim / não / não consegui | O que viu (em "não", o print) |
|---|---|---|
| 1 | | |
| 2 | | |
(…até o 61)

**Resumo:** quantos sim, quantos não, quantos não consegui; os 3 "não" mais graves; lista do que você criou com "TESTE".
