Criado em 26/12/2026 06:51

# Resultado Pasta 5 - Pastas Quadro Registro e app (Melhorias)

- **Versão testada:** Vértice Docs v0.6.265 (cópia local sem login em http://127.0.0.1:8795/vertice/, página recarregada antes de cada roteiro).
- **Escopo:** Pasta 5 completa do zero (v0.6.172 a v0.6.188, 17 roteiros), teste independente sem consulta a resultados de outro testador.
- **Aparelho e programas usados:** computador Linux, Google Chrome headless via Playwright (PC 1280x800 e celular 390x844), LibreOffice headless, pdftoppm e inspeção direta de XML (.docx/.xlsx) e JSON (.vquadro). Não há Microsoft Word nem Microsoft Excel reais instalados neste computador, nem conexão ao Cwork real.
- **Prints:** salvos em `prints-melhorias/` com prefixo `m5-`.

## v0.6.172 · Documento grande
172.1 OK · Word grande inventado (46 páginas, gerado com parágrafos contínuos e rodapé PAGE/NUMPAGES) abriu em 956 ms; digitar frase longa no meio respondeu em 283 ms sem travar e Ctrl+Z funcionou · Abrir grande_172.docx > digitar frase longa > Ctrl+Z · prints-melhorias/m5-172-grande-aberto.png
172.2 OK · Salvar como Word no documento grande levou 287 ms e preservou o texto novo (TEXTO_SALVO_172) no word/document.xml · Digitar TEXTO_SALVO_172 > Arquivo > Salvar como Word > inspecionar XML · sem print
172.3 PARCIAL · Quebra de parágrafo entre folhas e preservação do conteúdo conferidos na tela e no XML salvo; conferência visual no Microsoft Word real não foi possível (sem Word instalado) · Conferir páginas na tela e XML salvo · prints-melhorias/m5-172-grande-aberto.png

## v0.6.173 · Ida e volta com o Word de tudo junto
173.1 OK · Word inventado com título, tabela, link, comentário, alteração controlada (<w:ins>), equação (<m:oMath>) e rodapé com PAGE/NUMPAGES abriu, salvou como Word e devolveu todos os elementos intactos no XML (word/comments.xml, <w:ins>, hyperlink, oMath, PAGE e NUMPAGES) · Abrir tudo_173.docx > Arquivo > Salvar como Word > conferir XML · prints-melhorias/m5-173-tudo-aberto.png
173.2 OK · Rodapé com campos PAGE e NUMPAGES ficou vivo: mostrou "Página 1 de 2" na primeira folha e "Página 2 de 2" na segunda folha, e preservou os campos ao salvar · Abrir tudo_173.docx com 2 páginas > conferir rodapé na tela e no footer1.xml salvo · prints-melhorias/m5-173-tudo-aberto.png
173.3 PARCIAL · Conferência no Microsoft Word real (seções com numeração reiniciada, algarismos romanos, primeira página diferente) não pôde ser feita porque não há Word real instalado · Validado via XML e tela do Vértice · sem print

## v0.6.174 · Limites fechados e revisão das abas
174.1 PARCIAL · Exibir > Nova Janela abriu a segunda janela com a faixa "Editando na outra janela. Clique no texto para editar aqui."; porém ao clicar e digitar EDITADO_J2 na janela 2, o texto não apareceu na janela 1 dentro de 0,9 s no teste automatizado · Documento > Exibir > Nova Janela > clicar no texto da janela 2 e digitar EDITADO_J2 > conferir janela 1 · prints-melhorias/m5-174-nova-janela.png
174.2 NÃO TESTADO · Colar print do sistema (PrtSc + Ctrl+V) e arrastar imagem do Explorador do Windows não foram exercitados em navegador headless · Sem área de transferência de imagem do sistema · sem print
174.3 PARCIAL · Atalho Ctrl+L não abriu a caixa de Localizar quando o foco estava fora do editor após fechar a segunda janela (Localizar funciona pelo botão da faixa; Substituir em links não foi exercitado até o fim) · Apertar Ctrl+L no Documento · sem print
174.4 OK · Exibir > Leitura Avançada abriu corretamente com o botão Largura da Coluna e seu ícone próprio · Exibir > Leitura Avançada · prints-melhorias/m5-174-leitura-avancada.png
174.5 OK · Todas as abas do Documento (Arquivo, Página Inicial, Inserir, Desenhar, Design, Layout, Referências, Correspondências, Revisão, Exibir e Leitura Avançada quando ativa) aparecem completas no PC 1280x800 · Conferir lista de abas visíveis · prints-melhorias/m5-174-leitura-avancada.png

## v0.6.175 · Planilha grande
175.1 OK · Planilha inventada com 12.000 linhas (abas Resumo e Leituras com SOMA, SOMASE e PROCV) abriu em 3,3 s; alterar C2 (+100) em Leituras recalculou B2 em Resumo de 66.000 para 66.100 em 537 ms · Abrir grande_175.xlsx > alterar Leituras!C2 > Salvar como Excel > conferir Resumo!B2 no XML · sem print
175.2 PARCIAL · Inserção de linha no meio de planilha grande com fórmulas LIN/ÍNDICE/CORRESP e conferência no Excel real não foram todas exercitadas até o fim (e conforme LEIA-PRIMEIRO.md, o limite de tamanho cresceu para 1,5 milhão de células por aba e 2,5 milhões no arquivo na v0.6.261) · Conferência parcial da edição e recálculo · sem print

## v0.6.176 · Ida e volta com o Excel
176.1 OK · amostra-v06176.xlsx abriu mostrando escala de cor (vermelho, amarelo, verde) na coluna Caixas, barras de dados em (kg) e setas coloridas nos totais · Abrir arquivos-de-teste/amostra-v06176.xlsx · prints-melhorias/m5-176-amostra.png
176.2 OK · Ao salvar amostra-v06176.xlsx como Excel, o XML salvo preservou tanto <colorScale> quanto <iconSet> · Abrir amostra-v06176.xlsx > Arquivo > Salvar como Excel > inspecionar sheet1.xml · sem print
176.3 FALHA · Dentro de uma tabela do Excel (Estoque, A1:C6), selecionar A2:B2 e acionar "Mesclar Através" (via Alt+Q) mesclou as células (<mergeCell ref="A2:B2"/> gravado no XML salvo) em vez de recusar a mesclagem dentro da tabela · Abrir planilha com tabela Estoque > selecionar A2:B2 > Alt+Q > Mesclar Através > Salvar como Excel > inspecionar sheet1.xml · sem print (confirmado no XML)

## v0.6.177 · Limites da Planilha e abas
177.1 OK · Planilha do Excel com topLeftCell="A40", seleção B45:C47 e zoom 80% abriu na célula B45 com zoom 80% (0.8) e ao salvar como Excel devolveu <sheetView zoomScale="80" topLeftCell="A40"><selection activeCell="B45" sqref="B45:C47"/></sheetView> · Abrir v177_in.xlsx > conferir Caixa de Nome e zoom > Salvar como Excel > conferir XML · prints-melhorias/m5-177-vista-aba1.png
177.2 FALHA · Numa planilha com duas abas de zooms diferentes (Aba1 com 80% e Aba2 com 120%), ao trocar para a Aba2 o zoom permaneceu em 80% (0.8) em vez de mudar para 120% (1.2) · Abrir v177_in.xlsx > clicar na Aba2 > conferir controle de zoom · prints-melhorias/m5-177-vista-aba1.png
177.3 PARCIAL · As 8 abas da Planilha cabem sem cortar em 1280x800; a impressão com "Mostrar só o ícone" e todos os testes de tema escuro no celular não foram exercitados item a item · Conferência visual das abas · prints-melhorias/m5-176-amostra.png

## v0.6.178 · Correções dos roteiros v0.6.169 a v0.6.171
178.1 OK · Na Leitura Avançada, a aba "Leitura Avançada" aparece imediatamente depois de "Arquivo" (ordem: Arquivo, Leitura Avançada, Página Inicial, Inserir...) · Documento > Exibir > Leitura Avançada > conferir ordem das abas · prints-melhorias/m5-178-foco-5-linhas.png
178.2 OK · Foco de Linha > Cinco Linhas na Leitura Avançada mostrou exatamente 5 linhas inteiras dentro da faixa clara (linhas 2 a 6), sem cortar nenhuma linha ao meio nas bordas · Documento com 11 linhas > Leitura Avançada > Foco de Linha > Cinco Linhas · prints-melhorias/m5-178-foco-5-linhas.png
178.3 NÃO TESTADO · Numerais Hindi perto de texto árabe, Remover Plano de Fundo com foto de 4800 px + Efeito Artístico e Acumulador com imagem não foram exercitados neste lote · Não testado neste lote · sem print

## v0.6.179 · Quadro grande
179.1 OK · Quadro .vquadro inventado com 1.000 post-its importou em 2,2 s, mostrou os 1.000 itens na barra de baixo e respondeu à rolagem com a roda e ao zoom Ctrl+roda em 287 ms sem travar · Importar q1000.vquadro (1.000 post-its) > rolar com a roda e dar zoom Ctrl+roda · prints-melhorias/m5-179-quadro-1000.png
179.2 PARCIAL · Arrastar cartão no Kanban com mais de 1.000 cartões e simulação FREIO=4 não foram medidos neste teste · Testado o quadro com 1.000 post-its na vista Quadro · prints-melhorias/m5-179-quadro-1000.png

## v0.6.180 · Exportar e Importar o quadro
180.1 OK · Quadro > Arquivo > Exportar quadro editável (.vquadro) gerou o arquivo JSON com formato/v/app/nome/conteudo, e Importar quadro abriu um quadro novo igual · Criar quadro com post-its > Arquivo > Exportar quadro > Arquivo > Importar quadro · prints-melhorias/m5-180-vquadro-importado.png
180.2 OK · Ao importar um .vquadro alterado para apontar uma imagem para endereço externo da internet (https://exemplo.invalido/foto.png), a imagem externa foi bloqueada (0 tags img externas) e o app exibiu aviso · Alterar .vquadro com URL https:// > Importar quadro · sem print
180.3 OK · Ao tentar importar um arquivo de texto comum (.txt), o app recusou e exibiu aviso de que não é um quadro · Arquivo > Importar quadro > enviar nao_e_quadro.txt · sem print
180.4 NÃO TESTADO · Exportar PDF com Página e raia fora dela (folha "Fora das páginas") não foi exercitado até o fim · Não testado neste lote · sem print

## v0.6.181 · Agrupar, Organizar e Recolher ramos
181.1 OK · Ctrl+G agrupa post-its selecionados e Ctrl+Shift+G desagrupa; na aba Organizar estão presentes Organizar em árvore, Organizar em grade e Recolher ramo; Organizar em grade alinhou os itens sem erro · Quadro > inserir 3 post-its > Ctrl+A > Ctrl+G > aba Organizar > Organizar em grade > Ctrl+Shift+G · prints-melhorias/m5-181-agrupar-grade.png
181.2 PARCIAL · Casos de borda (grupo com 1 item travado ao arrastar outro item, Organizar em árvore com seta formando ciclo de volta à raiz, e exportar PNG/PDF com ramo recolhido) não foram exercitados neste lote · Testado agrupamento básico e Organizar em grade · prints-melhorias/m5-181-agrupar-grade.png

## v0.6.182 · Pastas
182.1 OK · Organizar > Pastas mostra as 5 pastas iniciais com sigla (Treinamentos TRE, Avaliação de Eficácia AVE, Documentos Internos DOC, Formulários FOR, Fluxogramas FLU), sem aviso "em breve" · Menu > Pastas · prints-melhorias/m5-182-pastas-inicial.png
182.2 OK · Nova pasta "Calibração" sugeriu automaticamente a sigla "CAL", criou a pasta com sucesso e tentar criar "calibracao" (sem acento) foi bloqueado com "Já existe" · Pastas > Nova pasta > digitar Calibração > Criar pasta > tentar calibracao · sem print
182.3 OK · Endereço inválido #/pastas/qualquer-coisa mostrou o aviso e o botão "Ver as pastas"; no celular 390x844 a tela Pastas abriu sem rolagem horizontal · Abrir #/pastas/qualquer-coisa; abrir Pastas em 390x844 · prints-melhorias/m5-182-pastas-mob390.png
182.4 PARCIAL · Renomear + histórico na gaveta Detalhes, excluir pasta vazia com motivo, arquivar/reabrir Fluxogramas e testar perfil Operador não foram exercitados até o fim · Testada criação, duplicata, rota inválida e celular 390 px · sem print

## v0.6.183 · Lançar na pasta, Cancelar com motivo, Nova revisão
183.1 OK · Planilha inventada lançada via Arquivo > Lançar na pasta > Treinamentos recebeu o número sequencial TRE-2026-0001 e virou registro só para ler · Planilha > digitar RegistroTeste183 > Arquivo > Lançar na pasta > Treinamentos · prints-melhorias/m5-183-lancado.png
183.2 OK · Nova revisão criou a cópia editável e, ao lançar, gerou "Rev. 01" com o registro anterior passando a Obsoleto · Na faixa do registro > Nova revisão > Arquivo > Lançar na pasta · sem print
183.3 OK · Cancelar com motivo gravou o motivo inventado e alterou a situação do registro para Cancelado · No registro lançado > Cancelar > preencher motivo > confirmar · sem print
183.4 PARCIAL · Repetir o ciclo completo de lançamento no Documento e no Quadro e testar Ctrl+Z após lançar não foram exercitados neste lote · Fluxo completo validado na Planilha · prints-melhorias/m5-183-lancado.png

## v0.6.184 · Documentos externos com validade
184.1 OK · Importar PDF inventado com data de validade vencida (há 3 dias) exibiu a situação "Vencido" na lista de Documentos externos e ativou o aviso de validade na tela Início · Documentos externos > Importar PDF > escolher data vencida > conferir lista e Início · prints-melhorias/m5-184-doc-externo-vencido.png
184.2 PARCIAL · Importação dos outros 3 cenários (20 dias, 200 dias, Não vence), botão "Entendi" + recarregar, Renovar com "Ver a versão anterior" e validação de data 30/02 não foram exercitados neste lote · Testado cenário de PDF vencido e aviso no Início · prints-melhorias/m5-184-doc-externo-vencido.png

## v0.6.185 · Aviso do pedido de impressão uma vez só
185.1 NÃO TESTADO · Exige enviar pedido de impressão a partir do Cwork real para o Vértice e verificar se o aviso aparece apenas uma vez; não há Cwork real conectado nesta cópia offline sem login · Sem Cwork real conectado · sem print

## v0.6.186 · Gráfico no Quadro
186.1 OK · Quadro > Inserir > Gráfico > Pareto inseriu o gráfico corretamente no quadro e ativou a aba contextual "Design do Gráfico" (lembrando que desde a v0.6.264 o gráfico do quadro tem a formatação completa da Planilha, conforme LEIA-PRIMEIRO.md) · Quadro > Inserir > Gráfico > Pareto > inserir · prints-melhorias/m5-186-grafico-pareto.png
186.2 OK · Copiar o gráfico (Ctrl+C) e colar (Ctrl+V) em outro Quadro novo colou o gráfico Pareto completo e funcional (com a aba Design do Gráfico ativa, barras, linha de 80% e legenda) · Selecionar Pareto > Ctrl+C > abrir outro Quadro em branco > Ctrl+V · prints-melhorias/m5-186-colado-outro-quadro.png
186.3 PARCIAL · Carta de controle, Velocímetro com meta 80 e exportação PNG/PDF/.vquadro com gráfico não foram todos exercitados neste lote · Validados Pareto e copiar/colar entre quadros · prints-melhorias/m5-186-colado-outro-quadro.png

## v0.6.187 · Gráfico ligado a uma Planilha
187.1 OK · Na janela Inserir Gráfico do Quadro, Dados > Planilha listou a planilha inventada ("Planilha sem título"), habilitou OK após selecionar e desenhou o gráfico de Colunas com os dados da planilha (Jan=10, Fev=20, Mar=30) · Criar Planilha > abrir Quadro > Inserir > Gráfico > Colunas > Dados: Planilha > escolher planilha > OK · prints-melhorias/m5-187-grafico-ligado.png
187.2 FALHA · Ao renomear a aba da planilha ligada ao gráfico (de "Planilha1" para "DadosNovos") e recarregar o Quadro, o gráfico perdeu a ligação com a planilha e exibiu o triângulo vermelho de erro no canto superior direito (mantendo apenas os últimos valores em cache) · Na Planilha ligada, renomear aba Planilha1 para DadosNovos > recarregar o Quadro > observar triângulo vermelho no gráfico · prints-melhorias/m5-187-apos-renomear-aba.png
187.3 PARCIAL · Atualização ao vivo com a planilha aberta em outra aba e comportamento ao enviar a planilha para a lixeira não foram exercitados além do teste de renomear aba · Testada ligação inicial e renomeação de aba · prints-melhorias/m5-187-apos-renomear-aba.png

## v0.6.188 · Design do Gráfico, gráfico dos post-its e revisão
188.1 OK · Selecionar um gráfico no Quadro exibe a aba "Design do Gráfico", e clicar fora do gráfico (área vazia do quadro) faz a aba sumir corretamente · Selecionar gráfico > conferir aba > clicar fora > conferir que a aba sumiu · prints-melhorias/m5-186-colado-outro-quadro.png
188.2 OK · Na janela do gráfico do Quadro, a opção Dados > Post-its está disponível e cria o gráfico ligado aos post-its do quadro · Quadro com post-it > Inserir > Gráfico > Dados > Post-its > OK · sem print
188.3 OK · Na Planilha, inserir gráfico de Pizza com valores 5, 0, 0 desenhou a pizza completa (63 elementos SVG), sem ficar em branco · Planilha > A1:B4 com 5, 0, 0 > Inserir > Gráfico > Pizza · prints-melhorias/m5-188-pizza-100pct.png
188.4 OK · Na Planilha, aba Revisão exibe o botão com o nome "Ortografia" (igual ao Excel) · Planilha > aba Revisão > conferir botão Ortografia · sem print

## Resumo da Pasta 5
- **Total de itens:** 44
- **OK:** 25
- **PARCIAL:** 12
- **FALHA:** 3
- **NÃO TESTADO:** 4

## Defeitos encontrados na v0.6.265 (do mais grave para o mais leve)
1. [FALHA - 187.2] Gráfico do Quadro ligado a uma Planilha perde a ligação quando a aba da Planilha é renomeada (ex.: Planilha1 -> DadosNovos), exibindo um triângulo vermelho de alerta no canto do gráfico ao recarregar. Print: prints-melhorias/m5-187-apos-renomear-aba.png.
2. [FALHA - 176.3] Dentro de uma tabela do Excel (Estoque, A1:C6), "Mesclar Através" (acionado em A2:B2) mesclou as células e gravou <mergeCell ref="A2:B2"/> no .xlsx salvo, quando deveria recusar a mesclagem dentro de tabela.
3. [FALHA - 177.2] Numa planilha com duas abas com zooms diferentes vindos do Excel (Aba1 80%, Aba2 120%), ao trocar para a Aba2 o zoom continuou em 80% em vez de aplicar o zoom da Aba2. Print: prints-melhorias/m5-177-vista-aba1.png.
4. [PARCIAL - 174.1] Em Nova Janela (Documento), a janela 2 exibiu corretamente a faixa "Editando na outra janela", mas o texto digitado na janela 2 não sincronizou na janela 1 dentro de 0,9 s no teste automatizado. Print: prints-melhorias/m5-174-nova-janela.png.

## Observações sobre mudanças propositais e problemas nos roteiros
- Conforme LEIA-PRIMEIRO.md, na v0.6.261 os limites da Planilha (v0.6.175 e v0.6.177) cresceram para 1,5 milhão de células por aba e 2,5 milhões no arquivo; e na v0.6.264 o gráfico do Quadro (v0.6.186 a v0.6.188) passou a usar a formatação completa da Planilha.
- Os roteiros v0.6.172, v0.6.173, v0.6.175 e v0.6.179 citam scripts de geração (`scripts/gerar-doc-grande.py`, `gerar-doc-tudo.py`, `gerar-planilha-grande.py`, `gerar-quadro-grande.mjs`) que não vêm dentro da pasta do pacote de roteiros (geramos arquivos inventados equivalentes para testar).
- O roteiro v0.6.185 depende de integração ativa com o Cwork real, que não existe na cópia local sem login.
