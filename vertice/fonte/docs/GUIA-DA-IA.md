# Guia da IA · Vértice Docs (EFCdocs) · passagem de conversa (22/12/2026, 13h30)

Escrito pela IA que fez as etapas 0.8.14 a 0.8.19, para a IA da conversa nova. É tudo o que eu queria saber se começasse do zero.
Leia junto: `MEMORIA-DO-PROJETO.md` (a fonte da verdade, também no repositório) e `COMECE-AQUI.md`.

---

## 1. Primeiro de tudo (ambiente)

1. **Repositório:** `EliasGrigori/efcwork`. Peça com `add_repo` (owner `EliasGrigori`, repo `efcwork`, **access "push"**), clone e trabalhe em `vertice/`.
   - `vertice/fonte/` = código (React + esbuild). `vertice/` (fora de `fonte`) = o que vai ao ar (GitHub Pages): `index.html`, `sw.js`, `manifest.webmanifest`, `*.png`, `assets/`.
   - **Tudo fora de `vertice/` é do Cwork (EFCwork, outra conversa do Elias). Não mexer.** Se precisar, avisar antes e esperar ele pausar a outra conversa.
   - Se o repositório não abrir, o código inteiro está em `codigo/vertice-fonte-v0.6.222.zip` deste zip (sem `node_modules` e sem `dist`).
2. **Instalar:** em `vertice/fonte`: `npm ci` (ou `npm install`), depois `npm run build` (gera `dist/`) e `npm test` (1.214 regras, todas passam).
3. **Navegador dos testes:** Chromium em `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome` (os scripts já usam esse caminho; se mudar, use `CHROME=<caminho>`). LibreOffice (`soffice`) e Python com `openpyxl` também são usados.
4. **Rodar um teste do navegador:** `node scripts/_rodar.mjs <nome-do-teste> [args]` (serve o `dist` na porta 8731 e passa o endereço). Com `DIST=<outra pasta dist>` roda numa versão de antes.
   - **Nunca rode dois ao mesmo tempo** (mesma porta).
   - Mensagens `[agent-proxy] ... accounts.google.com 403` são ruído do ambiente: ignore.
5. **Versão de antes (para provar que teste novo falha nela):**
   `git worktree add -f --detach /home/claude/rasc/v222 8196929`, `cd .../vertice/fonte`, `ln -s <node_modules do principal> node_modules`, `npm run build`.

## 2. Quem é o Elias e como ele trabalha
- Dono do app, trabalha com Qualidade numa fazenda; se diz desenvolvedor júnior com IA. Lê no celular. Escreve informal, com erros de digitação: entenda a intenção.
- **Respostas:** português, palavras simples, **sem setas (→) e sem emojis**, frases curtas, listas curtas. Sempre terminar com **próximos passos** e o **modelo e esforço em negrito** (código, telas e testes: **Opus 5.5 · esforço alto**; só publicar ou documento: **Sonnet 5.5 · esforço médio**).
- **Fazer só o que ele pediu ou aprovou.** Toda sugestão aparece bem visível (na página de aprovação, grupo "Sugestão", com `class="sug"` e "Não foi feito") e só começa depois do "aprovado" dele. Defeito achado durante o trabalho pode ser consertado e mostrado.
- Ele quer ver você trabalhando: nada em segundo plano, nada agendado para depois.
- **Perguntas:** use `AskUserQuestion`, com a opção recomendada primeiro, terminando em "(Recomendado)". Ele costuma escolher a recomendada. Se ele deixar uma pergunta em branco, siga a recomendada e diga o que supôs.
- **Aprovação:** ele responde num formato fixo, uma linha por item: `V222-01 <título>: APROVADO`, e às vezes `Pode publicar e iniciar a próxima etapa`. **Se não vier "pode publicar", pergunte com AskUserQuestion antes de publicar.**
- Desde 20/12 ele quer **cada versão com vários itens**; área com pouco se junta com outra numa versão só (no Quadro ficou uma versão só, e ele aprovou).
- Teste antigo só muda com aprovado explícito dele (pergunte com AskUserQuestion, explicando por quê). Teste novo pode à vontade.
- **Nunca** guardar dados reais, senhas ou chaves no projeto: só dados inventados (amostras em `testes/amostras/`).

## 3. O caminho de uma etapa (o que fiz nas 0.8.16 a 0.8.19)
1. **Questionário** (AskUserQuestion): o que fazer e como dividir em versões. Se o plano já foi aprovado antes (caso da 0.8.20), não precisa perguntar de novo: diga o que vai fazer e comece.
2. **Plano** aprovado por ele (AskUserQuestion com o plano no texto da pergunta).
3. **Ramo novo** a partir da `main`: `git checkout -b lote08200` (padrão `lote0` + número da etapa sem ponto + `0`).
4. **Varredura** (revisão geral): clonar um dos `scripts/varrer-*.mjs` para a área nova. Rodar no PC claro (`TODOS=1`), PC escuro (`TODOS=1 FOTOS=1`) e celular (`TODOS=1 FOTOS=1 ... claro cel`). Olhar as fotos em folhas de contato (Python + PIL). A varredura acha: erro no console, janela fora da tela, rolagem por dentro (PC), rolagem para o lado, Esc que não fecha, e controles abaixo da R50.
   - Para medir uma tela que a varredura não abre, faço uma sonda rápida em Playwright que lista `largura x altura classe < pai "texto"` dos controles menores que 34 (PC) ou 44 (celular). Apague a sonda antes do commit.
5. **Consertos.** R50 quase sempre em CSS no fim de `src/alvos.css`, numa seção com o número da versão:
   - PC: `.app:not(.cel) <escopo> ... { min-height: 34px }`. **Use `.app:not(.cel)`**, senão a regra do PC ganha da do celular por especificidade.
   - Celular: `.app.cel <escopo> ... { min-height: 44px }`.
   - Escopos usados: Documento `.janela.dc-jan`, Planilha `.sup-planilha`, Quadro `.sup-postits`, painel Campos `.painel-campos`.
   - Alguns campos têm `!important` (ex.: `.cr-hex input`, `.imp-cr input`): aí a regra nova também precisa de `!important`.
   - `input[type=range]` também entra na R50.
6. **VERSAO** sobe para a última versão da etapa em 3 lugares: `src/nucleo/modelo.js` (linha 7, com comentário), `testes/nucleo/nucleo.test.mjs` (linha 13, teste "versão é"), `package.json` ("version").
7. **Testes novos** (`scripts/testar-<assunto>.mjs`): no topo, um comentário dizendo a versão, o que confere, "Dados inventados", "Falha na v0.6.X" e o uso. Provar que falha na versão de antes (`DIST=...`). Modelo: `exemplos/testar-revisao-geral-quadro.mjs` (o do celular só põe `CEL=1` e importa o do PC).
8. **Regressão** (ver `ferramentas/listas/LEIA.md`): `npm test`, `npm run test:fidelidade`, as listas em blocos com `reg.sh`, o navegador em 4 faixas. Toda falha nova é comparada com a versão de antes.
9. **Fotos e páginas de aprovação:**
   - Fotos: copiar o último `scripts/prints-aprovacao-*.mjs` e rodar com `ANTES=<dist de antes> node scripts/ferramentas/rodar-prints.mjs scripts/prints-aprovacao-vX.mjs <pasta>`. Ele tira `<nome>-antes.png` e `<nome>-depois.png` em `<pasta>/fotos/`.
   - Página: copiar as 44 primeiras linhas do último `scripts/montar-aprovacao-*.py` (trocar título, nome do script e data) e escrever os itens com `pagina(versão, título, resumo_html, [ (código, título, grupo, html, pergunta, [(legenda, foto), ...]) ], arquivo)`. Rodar `python3 scripts/montar-aprovacao-vX.py <pasta das fotos> <pasta de saída>`. Exemplo pronto: `exemplos/montar-aprovacao-v06222.py` e o HTML.
   - Códigos dos itens: `V<versão sem pontos>-NN` (ex.: `V222-01`); sugestão: `V222-S1`.
   - Confira cada frase da página contra o que foi feito de verdade (já precisei corrigir afirmações).
10. **Entrega** (sempre enviar os arquivos com `SendUserFile`, mesmo padrão de nomes):
    - `aprovacao-vertice-v0.6.X.html` (uma por versão);
    - `Vertice-v0.6.A-a-v0.6.B.zip` (páginas, memória, aviso, zip dos roteiros);
    - `ROTEIROS-GROK-v0.6.A-a-v0.6.B.zip` (um `ROTEIRO-GROK-v0.6.X.md` por versão; modelo em `exemplos/`; sempre com a seção "Revisão total (R39)" e "Precisamos de você");
    - `AVISO-CWORK-v0.6.A-a-v0.6.B.md` (também copiado para `vertice/fonte/docs/`);
    - `MEMORIA-DO-PROJETO.md`.
    - Se for uma versão só, o nome é `Vertice-v0.6.222.zip`, `ROTEIROS-GROK-v0.6.222.zip` etc.
11. **Memória** antes do commit: linha "Agora" (seção 4), novo L-1xx (seção 6, limites), linhas na tabela de versões (seção 8, "loteXXXX (aguardando aprovação)"), registro no fim (seção 10), features.csv (nova linha F7xx com "aguardando aprovação v0.6.X").
12. **Commit no ramo** com o rodapé:
    ```
    Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
    Claude-Session: <o endereço da sessão nova>
    ```
13. **Resposta final**: o que mudou (curto), testes, sugestões esperando aprovado, o que ele deve verificar (e "nada no Firebase / nada do Cwork mudou"), próximos passos, modelo e esforço em negrito, lista dos arquivos enviados.
14. Com o "pode publicar": publicar (seção 4 do COMECE-AQUI ou seção 9 da memória), atualizar a memória ("publicada em DD/12 (hash)", features "publicado v0.6.X", registro), push, avisar, e começar a próxima etapa.

## 4. Armadilhas que já me pegaram
- `faixa.jsx` e `editor.js` estão em 800 linhas: só mudar linhas que existem. Código novo vai em arquivo novo (ex.: `src/planilha/painelLado.js`, `src/planilha/refsTabela.js`).
- Comando novo da faixa precisa estar registrado em `src/nucleo/comandos084.js` para o `cx.executar` rodar pelos menus. Comandos do Documento que abrem módulos preguiçosos precisam estar nas listas de roteamento (`comandosDoc.js` linha ~217 e `protecaoLer.js`).
- Dica nova da faixa: `src/nucleo/dicas.js` (o teste de dicas cobra).
- Transição nova em CSS precisa de `@media (prefers-reduced-motion: reduce)` (o `testar-fluidez` cobra).
- `testes/fidelidade/conhecidas.mjs`: quando um defeito conhecido some, a rede de fidelidade falha até a linha dele sair (pedir aprovado do Elias, como fiz com o L-02).
- A Planilha desenha num `canvas` (`.pl-cv`); caixa de nome `.pl-nome` (clicar, preencher, Enter para ir a uma célula). O Quadro: `#/postits`, `[data-novo=postits]`, `.qd-mundo`. O Documento usa ProseMirror. Janelas: componente `Janela` de `ui/comum.jsx`, estilo Camadas (skill `efcdocs-estilo-camadas`).
- Na varredura do celular, "não deu para clicar" em alguns comandos é do modo de auditoria (`EFC_CEL_ABAS`), não é defeito.
- A ordem de prioridade de quem manda: o que o Elias disse > memória do projeto > este guia.

## 5. A próxima etapa: 0.8.20 (v0.6.223 em diante)
**Plano já aprovado (21/12 e 22/12):**
1. **Revisão geral da tela inicial e das Pastas do Vértice** (só `vertice/`): varredura como nas outras, consertar o que aparecer, versões com vários itens.
   - Onde fica: `src/ui/conteudoApp.jsx` (qual tela vai em cada rota: início, listas por tipo, `internos`, `externos`, `pastas`, `lixeira`), `src/ui/paginas.jsx` (`Inicio`, `ListaDoTipo`, `Lixeira`, `LinhaArquivo`, filtro), `src/ui/internos.jsx`, `src/ui/externos.jsx`, `src/ui/listas.jsx`, `src/ui/menu.jsx` (menu da esquerda), `src/ui/gaveta.jsx`.
   - Lembre das preferências dele para telas: sem poluição, compacto, um filtro só recolhível (botão com resumo que abre um painel, nunca chips de contagem como filtro), excluir com ícone de lixeira no canto superior direito.
   - A varredura precisa de um script novo (ex.: `scripts/varrer-inicio.mjs`), porque essas telas não têm a faixa: percorrer as rotas, abrir cada botão, menu de contexto (três pontinhos), janela e painel; medir o mesmo de sempre (console, fora da tela, rolagem, Esc, R50) no PC claro e escuro e no celular.
2. **V222-S1 (aprovada em 22/12):** janelas do Quadro escuras no tema escuro, mantendo a área do Quadro clara como folha.
   - Onde: `src/quadro/quadro.css`, regra do v0.6.81 (perto da linha 538): `body[data-theme=dark]:not(.area-escura) .qd-area, body[data-theme=dark]:not(.area-escura) .sup-postits.qd { --surface: #ffffff; ... }`. As janelas (`.janela`) ficam dentro de `.sup-postits`, por isso herdam as cores claras. Caminho provável: devolver as cores escuras do tema para `.sup-postits .janela` (e menus e painéis flutuantes que estão dentro) sem mexer na `.qd-area` nem no Kanban.
   - Fotos de antes e depois no tema escuro (Fundo, Imprimir e PDF, Inserir Gráfico, Nova assinatura, Zoom).

## 6. Estado em 22/12/2026, 13h30
- No ar: **v0.6.222** (commit `8196929`). Últimos commits na `main`: `bb6c7fd` (memória), `b4819aa` (listas de testes).
- Etapas 0.8.16 a 0.8.19 aprovadas e publicadas: revisão geral do Documento (v0.6.216 e 217), da Planilha (218 e 219), Formatar ao lado e Tabela[Coluna] no Excel (220 e 221), revisão geral do Quadro (222).
- Falhas que já existiam (não são suas): testar-seta-menu, testar-v0663, testar-paginacao, testar-partes-doc; as 4 "v0.6.2" do navegador em `DE=190`; testar-quadro-grande às vezes (tempo).

## 7. O que tem neste zip
- `COMECE-AQUI.md`: o texto para o Elias colar na conversa nova e o resumo.
- `GUIA-DA-IA.md`: este guia.
- `MEMORIA-DO-PROJETO.md` e `features.csv`: cópias de hoje (as do repositório valem mais se forem mais novas).
- `ferramentas/`: `reg.sh`, `rodar-prints.mjs`, `listas/` (as listas da regressão e como rodar), as varreduras (`varrer-doc`, `varrer-ida-volta-doc`, `varrer-planilha`, `varrer-ida-volta-planilha`, `varrer-quadro`), `_rodar.mjs` e `servirPasta.mjs`. Tudo também está no repositório em `vertice/fonte/scripts/`.
- `exemplos/`: a última entrega como modelo (página de aprovação, roteiro do Grok, aviso do Cwork, os scripts das fotos e da página e os testes novos).
- `skills/`: cópias das skills do Elias que valem para este projeto (`efcdocs-memoria-do-projeto`, `efcdocs-estilo-camadas`, `metodo-sabia`). Elas já devem estar na conta dele; as cópias são só para consulta.
- `codigo/vertice-fonte-v0.6.222.zip`: o código de `vertice/fonte` como está no ar (para o caso de o repositório não abrir).
