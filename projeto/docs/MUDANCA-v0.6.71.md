# Cwork v0.6.71 + Monitoramento v0.7.5 · a ligação parte↔talhão na nuvem (03/12/2026)

## O que é cada coisa
- **Cwork**: o app principal (PWA de arquivo único, Firebase). Cadastra os talhões (`sv2_talhoes`: codigo, pivo, hectares, cultura...). Só Líder ★ e Administrador cadastram.
- **Monitoramento**: outro app (PWA) que roda num quadro (iframe) do mesmo site, dentro do Cwork. Não tem Firebase: fala com o Cwork por uma **porta** (`window.parent.CworkPonteMonitoramento`). Os talhões vêm do Cwork só para leitura; o **desenho** do talhão (campos `geo*`, `pivoGeo`) fica guardado no aparelho (IndexedDB). O Monitoramento lê e grava as coleções `mon_*` do Firebase pela porta (`nuvem`); `mon_pivos` só o Líder/Administrador grava.
- **Pivô**: círculo (centro, raio em metros) dividido em **partes** (setores). `k` = número da parte (0 = parte 1). `rumo0/rumo1` = graus a partir do norte, no sentido do relógio (`rumo1` pode passar de 360).
- **Parte em pousio / sem talhão**: parte do pivô que ainda não tem talhão no Cwork (v0.7.4). Fica só no desenho, cinza.
- **Ligar**: dar a um talhão do Cwork o desenho de uma parte (grava `geo*` e `pivoGeo {pivoId, rumo0, rumo1}` no aparelho).

## Antes (v0.6.70 + v0.7.4)
- O pivô salvo grava em `mon_pivos`: nome, centro, raioM, n, cultura, `semTalhao [{k, rumo0, rumo1}]` (só as partes de pousio). Quais talhões ficaram com quais partes: só no aparelho de quem salvou.
- "Ligar" (Monitoramento › Talhões › parte em pousio) grava só no aparelho. Outro aparelho vê a parte ainda "sem talhão".
- No Cwork, cadastrar o talhão novo não sabia nada das partes.

## Pedido do dono e decisões (questionário de 03/12 10:3x, todas as recomendadas)
- No Cwork › Coletas › Cadastros › Novo talhão: pergunta "Já está desenhado no Monitoramento?" (Não / Sim · PIVO X · parte N · H ha); escolher uma parte preenche o pivô (fixo) e os hectares (editáveis); o talhão grava `monParte {pivoId, k}`.
- O Monitoramento, ao ver um talhão com `monParte`, dá a ele o desenho da parte sozinho; o Ligar grava na nuvem; vale em todos os aparelhos.
- Ícone com a forma da área no Cwork (tabela de talhões, ao lado do código, e no cabeçalho do detalhe): tocar pergunta "Ir a este talhão no Monitoramento?" e abre o Monitoramento no talhão. Talhão sem forma conhecida no Cwork: alfinete. Quem não tem o Monitoramento não vê ícone nem pergunta.

## Depois
### Monitoramento v0.7.5 (`src/pivcw.js`, `src/app.js`)
- Pivô novo grava também `partes [{k, rumo0, rumo1, tal}]` (tal = id do talhão do Cwork, '' em pousio); `semTalhao` continua (compatível com a v0.7.4).
- `pcPartesPivo(p)` = `p.partes` ou `p.semTalhao`. `pcLigada(p,x)` = `x.tal` aponta para um talhão que existe, ou um talhão tem `monParte` dessa parte, ou um talhão do aparelho tem `pivoGeo` com o mesmo pivô e ângulo.
- Ligar: grava no aparelho; depois, se é Líder e há nuvem, `pivos.update(id, { partes: pcPartesComTal(p, k, talId) })` (lê o pivô da memória e reescreve a lista). Não Líder: só no aparelho, com aviso.
- `pcAutoLiga()` (chamado a cada mudança de talhões/pivôs, só dentro do Cwork): talhão sem desenho, ou com desenho "solto" (pivoGeo de pivô que não existe), que tem `monParte` ou aparece em `partes[].tal` ganha o desenho da parte. Nunca escreve por cima de desenho feito à mão. Uma tentativa por talhão+parte por abertura (`PCA.tentou`).
- Porta versão 3: `pcOuveAlvo()` registra `porta.alvo(cb)`; `pcAlvo({talhao})` fecha gavetas abertas e abre Talhões com o talhão marcado (ou o detalhe, se não tem desenho). `pcIr` manda `irPara('cadastros', {pivo, pivoId, k})` quando vem de uma parte.
- Textos: o aviso do Novo pivô e a janela "Ligar" sem talhão livre explicam o caminho pela pergunta do Cwork.
### Cwork v0.6.71 (`src/monliga.js` novo, `src/cadcol.js`, `src/monitora.js`, `src/cadcol.css`)
- `monliga.js`: escuta `mon_pivos` (só quem tem o Monitoramento; erro de permissão = lista vazia); `mlLivres()` (partes sem `tal` e sem talhão com `monParte` igual); `mlPerguntaHTML`, `mlEscolhe`, `mlConfere` (na hora de cadastrar, a parte ainda está livre?); `mlFormaDe`, `mlFatiaSVG`, `mlBotao`, `mlIr` (confirmação `csConfirma`), clique capturado para não abrir o detalhe da linha.
- `cadcol.js`: pergunta no Novo talhão; pivô fixo quando há parte; `monParte` e pivô gravados no `ccOk`; ícone na coluna Código e no cabeçalho do detalhe.
- `monitora.js`: porta versão 3 com `irPara(onde, d)` (só 'cadastros': Cwork vem à frente, Coletas › Cadastros, Novo talhão com pivô e parte, se quem está é Líder/Administrador e não há formulário aberto) e `alvo(cb)` (um ouvinte só; o pedido que chegou antes do Monitoramento abrir é entregue quando ele ouvir); `mnIrTalhao(id)`.

## Provas
- Monitoramento `t_v075`: 25 conferências; na v0.7.4, 14 falhas. `t_v074`/`t_v073` ajustados (versão; Ligar agora grava o pivô; caso "pivô recusado" agora tira o pivô da nuvem de teste). Suíte: 56 arquivos, só `t_v0616` (já falhava).
- Cwork `t_v0671` (Cwork + Monitoramento de verdade no quadro): 20 conferências; na v0.6.70 falha já no começo. `t_v0666` a `t_v0670` ok. Suíte: 117 arquivos; falhas só as antigas (t_v047, t_v0621, t_v0624, t_v0636v) e `t_v0686v` (estoura o tempo também na v0.6.70).
- Medidor visual do Cwork nas 5 telas novas: só "8 tamanhos de letra" no Novo talhão, que já existia na v0.6.70.

## Limites conhecidos
- Pivô feito na v0.7.4 (só `semTalhao`): parte ligada num aparelho antes desta versão não está na nuvem; o Cwork ainda pode oferecê-la.
- Regras do Firestore: `sv2_talhoes` ganha o campo `monParte`; `mon_pivos` ganha `partes`. Não provado com o Firebase de verdade.
- O ícone mostra a forma só de talhões de pivô (os desenhados à mão ficam no aparelho até a v0.7.7).

## Revisor novo (agente sem a conversa, 03/12): 0 bloqueante, 6 importantes, 6 detalhes
- A (duas ligações juntas apagam uma): CORRIGIDO. Antes de regravar `partes`, o Monitoramento lê o pivô de novo na nuvem (`DB.col('pivos').get`). Fica uma janela muito pequena, sem transação (anotado).
- B (a mesma parte para dois talhões): CORRIGIDO EM PARTE. Se a parte já tem outro talhão no aparelho, o "ligar sozinho" não sobrepõe. ANOTADO: dois Líderes cadastrando no Cwork ao mesmo tempo não têm trava na nuvem.
- C (o teste não provava o desenho à mão): CORRIGIDO. A regra agora só troca desenho sem `geo` ou com `geoFonte` 'pivo' solto. O teste desenha à mão antes de o monParte chegar, inclusive com pivoGeo antigo.
- D (monParte com desenho à mão escondia a parte): CORRIGIDO no Monitoramento (a parte continua cinza). ANOTADO: no Cwork o ícone ainda mostra a fatia.
- E (editar o pivô deixava o monParte): CORRIGIDO. Ao trocar de pivô, o monParte sai.
- F (o alvo fechava janelas sem perguntar): CORRIGIDO. Janela com algo digitado não fecha; aparece um aviso.
- G (pedido sem prazo): CORRIGIDO (2 minutos). H (a pilha crescia): CORRIGIDO. I (a escuta morria no erro): CORRIGIDO (tenta de novo em 15 s). J (o formulário era redesenhado): CORRIGIDO, e o teste agora digita só na tela.
- K (tal de talhão apagado): CONTESTADO. O Cwork não apaga talhão (cadcol.js, cabeçalho: "Nada se apaga: sai com desativar").
- L: CORRIGIDOS o "Não" que limpa, o irPara que avisa em vez de sair calado e o geoPor com o usuário; removidos `PCA.de` e campos sem uso. DISPENSADO o botão "Abrir Cadastros" antes de salvar o pivô (aprovado no ITEM 605).
- M: o documento foi corrigido. A t_v0686v (teste do Vértice) estoura o tempo também na v0.6.70: não foi causada por esta versão.
