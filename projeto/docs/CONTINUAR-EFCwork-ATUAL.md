# EFCwork · CONTINUAR · ATUAL (30/11/2026 14:xx) · NO AR: Cwork v0.6.65 + Vértice v0.6.87 · Monitoramento v0.6.21 (repo antigo)

**Leia só este.** O CONTINUAR antigo (17 seções "o que a vX faz", estados de cada publicação) foi guardado em `ARQUIVO-CONTINUAR-EFCwork-completo.md` (no GitHub: `projeto/docs/CONTINUAR-EFCwork-v0.6.51.md`, igual); abrir só para buscar algo específico. Os 3 arquivos ATUAL estão no GitHub em `projeto/docs/` desde 29/11 07:2x ("pode publicar" da conversa nova); a cada entrega, subir de novo os 3 junto. Decisão do Elias de 29/11: o que já foi publicado e o GitHub guarda não fica na frente; só o que vale agora.

## 0. Estado
- **AGORA (30/11 14:xx): Cwork v0.6.66 + pasta `efcwork/monitoramento` com o Monitoramento v0.6.23 construídos (Etapa 0 do PLANO). O Monitoramento é item do menu principal abaixo do Vértice (`src/monitora.js`, igual ao vertice.js), só Admin/Líder até a Etapa 7; abre na janela com abas (GPS e câmera); segue o tema do Cwork (Monitoramento v0.6.23). ITENS 482, 484 a 488 aprovados (483 reprovado e refeito no 487); PUBLICADA em 30/11 14:4x com o "pode publicar". Próximo ITEM livre: 489 (série única Cwork + Monitoramento).** Depois: Etapa 1 = Monitoramento **v0.6.24** (452 e 453; levar em conta o ITEM 486: banco do aparelho é o mesmo nos dois endereços), **Opus 5.5 · alto**. O fonte da v0.6.23 vai no pacote (`monitoramento-v0.6.23-fonte.zip`): usar ele, não o da A1.
- **Fonte do Monitoramento:** vem nas partes A1 e B1 (`PASSAGEM-Campo-v0_6_22/monitoramento-v0.6.22-fonte`); depois de publicada a v0.6.66, a pasta `monitoramento/` do efcwork é o app no ar (arquivo único). Ao publicar uma versão nova do Monitoramento: montar no fonte (`python3 tools/montar.py`) e copiar `dist/` + manifesto, ícones, sw e licenças para `efcwork/monitoramento/`. Testar o Cwork com `MON_DIR=<pasta>` no `t_v0666`.
- (anterior) Cwork v0.6.59 (efcwork 5fc3e48): contagem do Almoxarifado não lança em dobro; ver DOSSIE-ATUAL.
- **Falta o Elias:** conferir Administração › Sobre (0.6.59) e rodar `ROTEIRO-LOTE-FIREBASE-v0.6.59.md` (9 passos; colar as respostas) Para o Grok: `ROTEIRO-GROK-LOTE-v0.6.59.md` (12 itens, feito em 29/11; ainda não está no GitHub). Lista completa do que ele confere: PENDENCIAS-EFCwork-ATUAL.md, seção D.
- **NO AR: Cwork v0.6.60 · Restaurar um backup (Administração › Backup), publicada 30/11 06:4x (efcwork 0d949a0); ITENS 391 a 401 todos aprovados (395 Auditoria nunca restaura; 399 Desfazer sem senha; 400 o Administrador temporário também restaura; 401 regras [R9]).** Detalhes no DOSSIE-ATUAL. **Falta o Elias:** colar `REGRAS-FIRESTORE-EFCwork-v0.6.60-PROPOSTA.txt` no console e testar com `GUIA-SIMULADOR-v0.6.60.md` (sem isso a restauração mostra "o Firebase negou"); mandar um backup real do EFClaudian.
- **NO AR: v0.6.65 (botão da demonstração com senha padrão, sem Firebase; ITENS 421 a 423 aprovados; commit 0d06aac). Próximas: v0.6.66 documentos ligados ao Vértice, v0.6.67 integração do monitoramento (falta o endereço do repositório).**
- **NO AR: v0.6.64 · 5 detalhes da restauração, publicada 30/11 (ITENS 416 a 420 aprovados; último ITEM: 420). Elias diz que já colou as regras no Firebase (30/11 10:40): falta ele fazer os testes do Simulador.**
- Antes: v0.6.63 · restaurador lê o backup real do EFClaudian, publicada 30/11 com o 'pode publicar' dele (respostas por item 413 a 415 não vieram). Próxima: v0.6.64 = os 5 detalhes visuais.**
- Antes: v0.6.62 · detalhes visuais da restauração, publicada 30/11 (efcwork 3462014; ITENS 408 a 412 aprovados; último ITEM: 412).** Antes era a v0.6.61 · ajustes da restauração (controle de qualidade), publicada 30/11; ITENS 402 a 407 aprovados.** Regras v0.6.61 (`marcaIntacta()` em toda edição) substituem as da v0.6.60. **Fila decidida por questionário (30/11):** depois dela, **v0.6.62 · cartões das Não conformidades** (`t_v061` falha desde antes), com o mesmo cabeçalho do controle de qualidade (`CABECALHO-v0.6.61.md` como modelo; perguntar o que faltar).
- **Skill `controle-de-qualidade`:** salva pelo Elias em 30/11. Usar SÓ quando ele chamar.
- **Próximo passo: questionário** (candidatas: coletas de campo + monitoramento [projeto novo, antes do Sabiá]; Relatórios › Coletas em aberto; se os passos 4 e 5 do roteiro [itens 7 e 8 no do Grok] passarem, versão de teste com o limite de 10 gravações por lote maior). A limpeza dos pedidos guardados no aparelho já estava feita (v0.6.56) e saiu da lista.
- **Repositório (29/11):** `add_repo` com envio foi NEGADO às 05:4x e ACEITO às 07:0x. Clone raso: `git clone --depth 1 https://github.com/EliasGrigori/efcwork /home/claude/efcwork` (cerca de 390 MB, timeout de 10 min, UM clone só); push com `git -c push.negotiate=true push origin HEAD:main`. Se negar, dizer ao Elias e usar o fonte do pacote.
- **REGRA de 28/11 12:21:** o EFClaudian vai ser descontinuado: não mexer nele e não se preocupar com divergência ou incompatibilidade com ele; o que vale é o Cwork e o Vértice em coordenância.
- **REGRA de 28/11 08:24:** nada no Sabiá sem o Elias pedir (nem a cópia do acordo da ponte).
- **REGRA de 28/11 08:30 ("anota aí"):** todo plano e todo próximo passo se decide com o Elias, SEMPRE por questionário (AskUserQuestion) com as opções; não deixar plano anotado por conta própria nem escolher sozinho o próximo passo.
- **REGRAS de 27/11 (memória, dossiê e skill):** NUNCA inventar documento, nem de teste; documento dele se copia fiel. Todo modelo de teste leva marca d'água "MODELO NÃO OFICIAL · SÓ PARA TESTE" (`tools/visual/v0646/amostras/gerar.py` faz assim).
- **Toda entrega leva o pacote de conversa nova.**

## 1. TEXTO PARA COLAR NA CONVERSA NOVA
(ver `TEXTO-PARA-COLAR.txt`)

## 2. Regras de código que valem sempre (o que as versões deixaram)
- **Montar antes de testar:** `python3 tools/montar.py` gera `dist/`; `git checkout -- projeto/dist` apaga o `dist` que os testes leem (remontar antes de testar).
- **Água, fila do rodízio:** para a próxima coleta do rodízio usar `afFila`/`afItem` (src/aguafila.js), nunca `agUltima`. Recoleta: `agRecoletasPend()` devolve `{ c, beb, key, nome, ate, motivo }` (usar `key`).
- **Remessas (campo e água):** ler por `remLote(k)`, `remEnvio(k)`, `remNomeAm(c)`; para listar envios contar campo e água com `coEnvItens`; pedido `envio_retro` leva `col` e, na correção, `corr: true`.
- **Gravar várias coisas do almoxarifado:** montar `ops` (movimentações primeiro) e chamar `lcLote(ops)`; nunca `await` em laço de `Data.col().set`. Até 10 por lote (`LC_LOTE_MAX`). Quando a gravação tem etapas (concluir contagem), a marca de "já feito" vai NO MESMO lote.
- **PDF preenchido de volta:** ler com `drSit(...).pfs` (um PDF por folha), não `.pf`. Pedido com várias folhas sai quando o laudo chega ou em 30 dias.
- **Conversas:** gaveta nova de registro: `cvLiga('fnAbre', id => 'tipo:' + id)` e um tipo em `CV_TIPOS` (ve, de, tit, donos, abrir). @nome: `cvMencoes`, `cvTextoHTML`.
- **Só ver por área:** tela nova numa área usa `isSup(S.user)`/`podeLancar(S.user)` para o que altera; coleção nova entra em `SOV_COLS` e nas regras [R8].
- **Login:** ao mexer no submit do `en-entrar`, conferir `enEspera` antes de chamar o Firebase e só contar senha errada.
- **Telas:** com rascunho fora de `S.fm`, incluir em `vnPreenchido()` (versao.js); caixinha no celular: `min-height:44px` na linha; lista nova de "Meus arquivos" no Vértice: filtrar com `deEdicao`.
- **Etiquetas, kit, ponte com o Vértice:** contrato `efd-v1.js` igual nos dois lados; ver `src/etiquetas.js`, `kit.js`, `remdocs.js`, `ponte.js` e o ARQUIVO-CONTINUAR (seções 2c a 2g) para o desenho.
- **Vértice:** `App.jsx` com 799 linhas (limite 800): mexer em linha existente ou mover para arquivo novo.

## 4. Código
- `t_v0633` precisa do Vértice montado numa pasta com `fonte` → `vertice/fonte` (`/tmp/vd`, seção 10).
- Repositório: ver seção 0. Leitura sem `add_repo`: `git clone https://github.com/EliasGrigori/efcwork.git` funciona (público).
- Sem repositório: no pacote, `fonte/src` e `fonte/tools` vão para uma pasta `projeto` (`projeto/src`, `projeto/tools`); o Vértice publicado (`vertice-no-ar-v0.6.87/`) vai para `vertice/` e o fonte dele (`vertice-fonte/`) para `vertice/fonte`, ao lado de `projeto`. O pacote NÃO traz as imagens de teste nem as páginas de aprovação antigas (estão no GitHub, `projeto/docs` e `projeto/tools/visual`).
- Montar: `cd projeto && python3 tools/montar.py` (gera `dist/`). A versão fica em `VERSAO` (`src/base.js`); o cache do sw é `efcwork-<versão>`.
- Testes: `NODE_PATH=$(npm root -g) node tools/testes/t_*.js` (um por vez ou `xargs -P 3`, em dois lotes de comando, cada comando até 600 s). Depois: desfazer os prints regravados (`git checkout -- projeto/tools/testes/telas`).
- Medidor: `NODE_PATH=$(npm root -g) node tools/auditoria/medir.js tools/auditoria/efcwork.json --estrito` (0 defeitos).
- Publicar: copiar de `dist/` para a raiz do repositório index.html, sw.js, manifest.webmanifest, icon-192.png, icon-512.png, icon-maskable-512.png, apple-touch-icon.png; `git add` esses, `projeto/src`, docs e testes (nunca `dist/`; `projeto/dist` está rastreado no git, então desfazer com `git checkout -- projeto/dist` depois de copiar para a raiz); commit com os trailers da sessão; `git push origin HEAD:main`. O Vértice (`vertice/`) só com a autorização de 27/11 07:22 (as 3 etapas); passos na seção 2.
- Página de aprovação desta versão: `tools/visual/v0637/cap.js` e `monta.py` (as 5 formas foram filmadas com o protótipo; o código atual tem só a escolhida).

## 5. Padrão de trabalho (o que ele amou; não perder)
1. Sugerir modelo e esforço em **negrito**; esperar "pode iniciar". **Lembrar de novo no começo de CADA tarefa e ao retomar depois de um resumo da conversa** (27/11 09:50: a etapa 2 foi feita no Sonnet porque não lembrei; ele pediu revisão de tudo).
2. Uma frase do que vai fazer; lista de tarefas; tudo em primeiro plano (nada em segundo plano nem agendado).
3. Provar o antes, implementar e testar: teste da versão, bateria, medidor `--estrito`, auditoria visual (skill auditoria-visual-efc); revisor novo quando o risco é alto.
4. Mudança visual passa por página de aprovação antes. Só aplica o aprovado.
5. Registrar tudo no dossiê, atualizar o CONTINUAR e as pendências (mandar o arquivo a cada mudança).
6. Entregar: ZIP da versão, dossiê, CONTINUAR e resumo final (o que mudou, o que conferir no Firebase, próximos passos, modelo e esforço em negrito, o que não deu para provar).
7. Avisar quando for hora de conversa nova e mandar tudo, sem OneDrive.

**Página de aprovação:** número grande do ITEM; Aprovado/Reprovado e comentário; imagens que ampliam (HOJE/PROPOSTA) do app de verdade; movimento em vídeo ou animação do app real; "Copiar respostas"; uma mudança por item; com dúvida visual, 5 ou mais modelos com "OPÇÃO N" grande; referências reais da internet.

**Regras visuais:** sem "cara de IA" e sem emoji; limpo e compacto; botões e campos lado a lado alinhados; um único filtro recolhível; menus de coluna estilo Sankhya; opção em janela retrátil; excluir é lixeira no canto; imprimir é só o ícone; Esc e voltar do celular uma camada por vez; tela sem permissão some; avisos sobem de baixo; movimento só pela escala 40, 80, 150, 250, 350, 400, 500 ms.

**Proibições:** **NUNCA inventar documento, nem como exemplo de teste (regra do Elias de 27/11 13:50, "última vez que falo"): não mudar campos, ordem, cabeçalho ou desenho; a etiqueta das amostras é IGUAL à do EFClaudian; todo modelo de teste leva marca d'água visível "MODELO NÃO OFICIAL · SÓ PARA TESTE" (27/11 14:00)**; não abrir nem tentar o OneDrive sem ele pedir pelo nome; nada no EFClaudian; não falar dos prints antigos do repositório público; dado real, senha e chave nunca entram no projeto; regras do Firestore são compartilhadas com o EFClaudian (alto risco).

## 6. Depois (cada uma só com "pode iniciar", e só por questionário)
1. Projeto novo de coletas de campo + app de monitoramento integrado ao Cwork como o Vértice (antes do Sabiá). Etiquetas de campo e folha de campo das avulsas vão para ele.
2. Relatórios › Coletas em aberto.
3. Provar o lote no Firebase real (roteiro) e decidir se sobe `LC_LOTE_MAX` (hoje 10).

## 7. Decisões em aberto
- Nenhuma pendente de resposta. As perguntas antigas (senha mínima 8, item 44, caixinha Conferir, 10 abas PC / 6 celular, nome do usuário) foram todas respondidas e feitas; ver ARQUIVO.

## 8. Peças que se reaproveitam
- Tabela `tbHTML`; gavetas `gvAbrir`; fichas `LC_FORM.<tipo>` com `lcAbrir`, `lcPe`, `lcBl`, `lcErro`; ações `DD_AO.<prefixo>`; `ddHTML`; confirmação `csConfirma`; dados `Data.col/lote/semPendentes`; avisos `Notif.send`; auditoria `Audit.log`.
- Todo dado em HTML passa por `esc()` (`t_html_seg`).

## 9. Firebase
- Nada a configurar para a v0.6.59 (a regra de `sv2_alm_inv` e `sv2_alm_equip` já aceita a marca para Líder/Principal). Regras [R8] da v0.6.50 e o roteiro curto das regras antigas: PENDENCIAS, seção D.

## 10. Armadilhas
- `projeto/dist` rastreado no git está velho (0.6.34): **montar antes de testar**, inclusive depois de um `git checkout -- dist`.
- `t_v067` falha por datas (antigo, ABERTO). `t_v0636v` falha por 2 itens (precisa do clone antigo do Vértice v0.6.73, que não existe no pacote). `t_v034` e `t_v0635f` podem falhar em paralelo e passam sozinhos.
- O registro do sw só acontece em https; em teste local, registrar à mão (ver `t_v0637.js`).
- Texto de botão cortado no celular: rótulo curto. Linha larga na tabela: esconder colunas por padrão.
- `t_v0633` procura `fonte/testes/amostras` dentro do `VERTICE_DIR`: para testar o Vértice montado, criar uma pasta com o `dist/` copiado e um atalho `fonte` → `vertice/fonte` (ex.: `/tmp/vd`). Ele oscila às vezes no passo "o pedido ficou anotado" (repetir).
- `t_v0636v` confere a pasta `vertice/` publicada contra o `package.json`: falha enquanto o Vértice novo não for copiado para `vertice/`; com o clone antigo do Vértice v0.6.73 ausente, ainda dá 2 falhas na parte "endereço antigo" (precisa de `VERTICE_ANTIGO`).
- Vértice: `App.jsx` com 799 linhas (limite 800). Para mudar algo lá, mexer na linha que já existe ou passar para um arquivo novo.
- **Monitoramento no Cwork:** plano e decisões em `PLANO-MONITORAMENTO-NO-CWORK.md` (em `projeto/docs/`). O sw do Cwork deixa passar `/efcwork/vertice/` e `/efcwork/monitoramento/`: app novo em pasta precisa da mesma linha.
