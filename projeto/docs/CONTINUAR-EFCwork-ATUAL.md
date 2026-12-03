# EFCwork · CONTINUAR · ATUAL (03/12/2026 16:3x) · NO AR: Cwork v0.6.73 + Monitoramento v0.7.7 · o desenho dos talhões na nuvem (ITENS 629 a 636 aprovados) + Vértice v0.6.113 (outra conversa)

**Leia só este.** O CONTINUAR antigo (17 seções "o que a vX faz", estados de cada publicação) foi guardado em `ARQUIVO-CONTINUAR-EFCwork-completo.md` (no GitHub: `projeto/docs/CONTINUAR-EFCwork-v0.6.51.md`, igual); abrir só para buscar algo específico. Os 3 arquivos ATUAL estão no GitHub em `projeto/docs/` desde 29/11 07:2x ("pode publicar" da conversa nova); a cada entrega, subir de novo os 3 junto. Decisão do Elias de 29/11: o que já foi publicado e o GitHub guarda não fica na frente; só o que vale agora.

## 0. Estado
- **AGORA (03/12 16:3x): Monitoramento v0.7.7 + Cwork v0.6.73 · o desenho dos talhões na nuvem APROVADA (629 a 636; o 631 confirmado por questionário às 16:3x) e PUBLICADA ("pode publicar" de 16:23, efcwork ef3173f; caches efcwork-0.6.73 e monitoramento-0.7.7 conferidos no ar). Próximo ITEM livre: 637. Voltar atrás: o git (393c467). PRÓXIMA ETAPA (questionário 03/12 16:3x): varredura "sem cara de IA" nas telas do Monitoramento e nas do Cwork ligadas a ele, com página de aprovação (Opus 5.5 · médio). Depois: limpeza dos dados de teste.** O que foi publicado: `efcwork-v0.6.73-monitoramento-v0.7.7-PUBLICAR.zip` (raiz index.html + sw.js do Cwork 0.6.73 e a pasta monitoramento/ 0.7.7) e o fonte do Cwork `cwork-v0.6.73-fonte.zip` (projeto/src base.js, monitora.js, monliga.js; tools/testes/t_v0673.js; tools/auditoria/efcwork.json; docs: MUDANCA-v0.6.73, MUDANCA-v0.7.7, GUIA-SIMULADOR-v0.6.73, roteiro e página) e os 3 ATUAL em projeto/docs. Antes: `git fetch --depth=50 origin main` e `git merge --ff-only origin/main`. Conferir no ar os caches efcwork-0.6.73 e monitoramento-0.7.7.
  - O que é: o desenho do talhão (campos geo… e pivoGeo) vai para o próprio cadastro (sv2_talhoes) pela porta versão 4 (`desenho(id, campos, uid)`), só pelo Administrador ou o Líder ★ com Coletas liberado; vale em todos os aparelhos. No aparelho fica só o que espera a nuvem (`_sobe`, com o motivo `_erro`) e os desenhos de antes desta versão, que o Líder marca em Sincronização › "Desenhos só neste celular" (`_fica` = deixou só aqui; `_forca` = escolheu mandar). O ícone do Cwork mostra a forma de qualquer talhão. Sem regra nova no Firebase. Detalhes e respostas ao revisor: `docs/MUDANCA-v0.7.7.md` (no fonte do Monitoramento e em projeto/docs).
  - Antes (publicada em 03/12 14:3x, 393c467): Monitoramento v0.7.6 + Cwork v0.6.72 · fotos em registro próprio (ITENS 622 a 628): cada foto em `mon_fotos`; regra [R11].
  - Antes (publicada em 03/12, a586516): Cwork v0.6.71 + Monitoramento v0.7.5 · talhão novo já desenhado (ITENS 612 a 621).
  - O que é: Cwork › Coletas › Cadastros › Novo talhão pergunta "Já está desenhado no Monitoramento?" (partes livres dos pivôs em mon_pivos; grava `monParte {pivoId, k}`; o pivô fica fixo e os hectares vêm da parte); o ícone com a forma (alfinete quando não há forma) na tabela e no detalhe pergunta "Ir a este talhão no Monitoramento?"; porta versão 3 (`irPara('cadastros', {pivo, pivoId, k})`, `alvo(cb)`). Monitoramento: pivô grava `partes [{k, rumo0, rumo1, tal}]`; Ligar grava na nuvem (Líder); `pcAutoLiga`; `pcAlvo`. Detalhes, glossário e as respostas ao revisor: `docs/MUDANCA-v0.7.5.md` (igual a projeto/docs/MUDANCA-v0.6.71.md).
  - Antes (já publicada em 03/12, c5038aa): v0.7.4 · pivô com partes livres (ITENS 603 a 611).
  - O que é: dentro do Cwork, Novo pivô aceita 1 a 12 partes (− e +); parte "Em pousio" sem talhão (doc do pivô `semTalhao [{k, rumo0, rumo1}]`, áreas virtuais `sem:<pivô>:<k>`, cinza, fora das listas); aviso "o Monitoramento não cadastra talhão: Cwork › Coletas › Cadastros" (botão só se a porta oferecer `irPara`, pedido ao Cwork v0.6.71); Talhões › "Ligar a um talhão do Cwork"; aviso de talhão de fora e ao tirar parte. Detalhes e glossário: `docs/MUDANCA-v0.7.4.md` (no fonte); roteiro do Grok `ROTEIRO-GROK-Monitoramento-v0.7.4.md`.
  - Provas: t_v074 45 ok (16 falhas na v0.7.3); suíte 55 arquivos só com a t_v0616 C8 (já falha na v0.7.3); Cwork t_v0666 a t_v0670 ok; auditoria visual 60 estados no Cwork + 144 (A–L) e 96 (pivô e talhão) na demonstração, zero; varredura sensível zero. NÃO provado: regras do Firebase com `semTalhao`; `irPara` no Cwork real; celular real; ligar em 2 aparelhos (o desenho fica no aparelho até a v0.7.6).
  - **Pedido NOVO para o Cwork v0.6.71 (resposta do Elias, 06:5x, opção 2; ITEM 611 pede a confirmação):** (1) no cadastro de um talhão novo no Cwork, a pergunta "Esse talhão já está dimensionado?"; se sim, listar as áreas dimensionadas no Monitoramento que ainda não têm talhão (as partes em pousio de hoje) para escolher; (2) o "direcionador": no Cwork, o ícone com a forma da área (o miniForma, o quadradinho à esquerda de cada linha de Talhões; o Elias pode mandar a foto) ao tocar pergunta "quer ir a esse talhão?" e abre o Monitoramento nele; (3) a porta ganha `irPara('cadastros', { pivo })` (formato ainda não combinado). Mexe no Cwork, versão própria, depois de decidir a ordem.
  - DEPOIS da varredura, por questionário: limpeza dos dados de teste (Opus 5.5 · alto).
  - Falta o Elias: colar `REGRAS-FIRESTORE-EFCwork-v0.6.72-PROPOSTA.txt` pelo PC (já leva a v0.6.70) e os testes do `GUIA-SIMULADOR-v0.6.70.md` (7), do v0.6.72 (5) e do v0.6.73 (3, só conferem a regra de talhões que já vale); Grok: roteiros v0.7.7 + v0.6.73 (depois de publicada), v0.7.6 + v0.6.72, Cwork v0.6.71 + v0.7.5, v0.7.4, v0.7.3, v0.7.2, v0.7.0 e abertura v0.6.69.
  - Suítes: scripts em `ferramentas/` (o da Monitoramento roda em /home/claude/mon/m: faça `ln -s <fonte> /home/claude/mon/m`). t_v062 oscila em paralelo (passa sozinho). Testes do Cwork com `MON_DIR=/home/claude/mon/m/dist`.
- **Fonte do Monitoramento:** `monitoramento-v0.7.7-fonte.zip` (o que vale; a diferença para a v0.7.6 está em `docs/MUDANCA-v0.7.7-src.patch` e `-tools.patch`). A v0.7.6 de antes se tira do ZIP antigo no GitHub/pacote anterior, nunca de um `cp -r` do atalho. A pasta `monitoramento/` do efcwork é o app no ar (arquivo único). Ao publicar uma versão nova do Monitoramento: montar no fonte (`python3 tools/montar.py`) e copiar `dist/` + manifesto, ícones, sw e licenças para `efcwork/monitoramento/`. Testar o Cwork com `MON_DIR=<pasta>` no `t_v0666`.
- **Falta o Elias:** conferir Administração › Sobre (0.6.59) e rodar `ROTEIRO-LOTE-FIREBASE-v0.6.59.md` (9 passos; colar as respostas) Para o Grok: `ROTEIRO-GROK-LOTE-v0.6.59.md` (12 itens, feito em 29/11; ainda não está no GitHub). Lista completa do que ele confere: PENDENCIAS-EFCwork-ATUAL.md, seção D.
- **Publicadas em 30/11: v0.6.60 a v0.6.66 (restaurar backup e detalhes, demonstração com senha padrão, Monitoramento na pasta); estados no ARQUIVO e no GitHub.** v0.6.60 · Restaurar um backup (Administração › Backup), publicada 30/11 06:4x (efcwork 0d949a0); ITENS 391 a 401 todos aprovados (395 Auditoria nunca restaura; 399 Desfazer sem senha; 400 o Administrador temporário também restaura; 401 regras [R9]).** Detalhes no DOSSIE-ATUAL. **Falta o Elias:** colar `REGRAS-FIRESTORE-EFCwork-v0.6.60-PROPOSTA.txt` no console e testar com `GUIA-SIMULADOR-v0.6.60.md` (sem isso a restauração mostra "o Firebase negou"); mandar um backup real do EFClaudian.
- **Skill `controle-de-qualidade`:** salva pelo Elias em 30/11. Usar SÓ quando ele chamar.
- **Próximo passo: questionário** (candidatas: coletas de campo + monitoramento [projeto novo, antes do Sabiá]; Relatórios › Coletas em aberto; se os passos 4 e 5 do roteiro [itens 7 e 8 no do Grok] passarem, versão de teste com o limite de 10 gravações por lote maior). A limpeza dos pedidos guardados no aparelho já estava feita (v0.6.56) e saiu da lista.
- **Repositório (29/11):** `add_repo` com envio foi NEGADO às 05:4x e ACEITO às 07:0x. Clone raso: `git clone --depth 1 https://github.com/EliasGrigori/efcwork /home/claude/efcwork` (cerca de 390 MB, timeout de 10 min, UM clone só); push com `git -c push.negotiate=true push origin HEAD:main`. Se negar, dizer ao Elias e usar o fonte do pacote.
- **REGRA de 28/11 12:21:** o EFClaudian vai ser descontinuado: não mexer nele e não se preocupar com divergência ou incompatibilidade com ele; o que vale é o Cwork e o Vértice em coordenância.
- **REGRA de 28/11 08:24:** nada no Sabiá sem o Elias pedir (nem a cópia do acordo da ponte).
- **REGRA de 28/11 08:30 ("anota aí"):** todo plano e todo próximo passo se decide com o Elias, SEMPRE por questionário (AskUserQuestion) com as opções; não deixar plano anotado por conta própria nem escolher sozinho o próximo passo.
- **REGRAS de 27/11 (memória, dossiê e skill):** NUNCA inventar documento, nem de teste; documento dele se copia fiel. Todo modelo de teste leva marca d'água "MODELO NÃO OFICIAL · SÓ PARA TESTE" (`tools/visual/v0646/amostras/gerar.py` faz assim).
- **Toda entrega leva o pacote de conversa nova.**
- **REGRA de 01/12 09:11:** o pacote leve leva DENTRO, em `partes/`, o A1-CAMPO-essencial.zip e o B1-GABARITO-textos.zip (o Elias não quer anexar à parte nem ouvir o pedido toda vez). Um ZIP só (duas partes se passar de ~25 MB). A1 tem `carga/` (dado da fazenda) e o B1 tem nomes reais: nunca vão para o GitHub.
- **01/12 09:1x:** `add_repo` do efcwork com envio NEGADO nesta conversa; conferido às 09:14 no site (monitoramento/sw.js com ?v=0627): monitoramento-0.6.27 (o endereço sem o ?v devolveu 0.6.23, provável cópia guardada). Textos dos itens 454 a 471: página `aprovacao-monitoramento-prompt2-v0.6.22.html`, dentro da A1.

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
- **Monitoramento, mapas (v0.7.3):** mapa novo abre com `abreInicio(z)` e chama `abreEmMim(m, z)` (tela que já mostra desenho não chama); a tela põe `n._fim = () => euDesliga()`. Ponto debaixo de uma mira: `S.mapa.sob(elMira)`. Dentro do Cwork, pivô novo = `pivcw.js` (nunca `talhoes.add`).
- **Desenho do talhão (v0.7.7):** toda gravação de talhão no Monitoramento passa por `DB.col('talhoes').update` (dados.js › ponteTalhoes); nunca gravar `geo*` de outro jeito. A porta do Cwork só aceita os campos geo… e pivoGeo (`mnCampoDes`).
- **Monitoramento na nuvem (v0.6.70):** o Monitoramento só fala com o Firestore pela porta `CworkPonteMonitoramento.nuvem` (`monitora.js`): coleção nova do Monitoramento entra em `MN_COLS` (e em `MN_LIDER` se só o Líder grava) e ganha bloco no [R10] das regras; nunca gravar `mon_*` direto de outro lugar do Cwork.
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
- **Monitoramento no Cwork:** plano e decisões em `PLANO-MONITORAMENTO-NO-CWORK.md` (em `projeto/docs/`). Regra nova (30/11 17h59, ITEM 506 a aprovar): **um registro só**: cada parte do pivô é um talhão do cadastro do Cwork; pousio = cultura POUSIO; hectares só os digitados. Testes do Monitoramento: `cp tools/testes/fixtures/* /tmp/` antes; o `t_v041` oscila em paralelo. O sw do Cwork deixa passar `/efcwork/vertice/` e `/efcwork/monitoramento/`: app novo em pasta precisa da mesma linha.
