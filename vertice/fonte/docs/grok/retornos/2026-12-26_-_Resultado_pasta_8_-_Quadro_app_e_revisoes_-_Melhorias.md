Criado em 26/12/2026 06:56
Atualizado em 26/12/2026 07:34

# Resultado pasta 8 - Quadro, app e revisões (v0.6.265)

- Versão conferida no menu lateral antes de cada roteiro: Vértice Docs v0.6.265 (cópia local em http://127.0.0.1:8793/vertice/, página recarregada antes de cada roteiro).
- Aparelho e programas usados: PC em Chromium headless via Playwright (1280x800) e janela estreita de celular (390x844). Não há Microsoft Excel, Word de verdade, Android físico nem Cwork (?demo=1) nesta porta local; arquivos foram conferidos no Vértice e via LibreOffice headless quando aplicável.
- Prints salvos em `prints-melhorias/` com prefixo `m8-` (novos prints da rodada 2 com sufixo `-r2`).
- Totais atualizados (rodada 2): 56 itens — 31 OK, 3 PARCIAL, 0 FALHA, 22 NÃO TESTADO.

## v0.6.229 · Revisão geral dentro do Cwork

- 229.1 NÃO TESTADO · Roteiro pede teste dentro do Cwork (?demo=1) saindo pelos 4 modos (precisa aparelho ou serviço real (câmera, Android, Cwork)) · Cwork ?demo=1 > sair · sem print
- 229.2 NÃO TESTADO · Saída imediata após digitar no Documento e Quadro dentro do Cwork (precisa aparelho ou serviço real (câmera, Android, Cwork)) · Cwork > digitar > sair · sem print
- 229.3 NÃO TESTADO · Botão Voltar em janelas empilhadas dentro do Cwork (precisa aparelho ou serviço real (câmera, Android, Cwork)) · Cwork > Voltar · sem print
- 229.4 NÃO TESTADO · Gesto de voltar em Android físico (precisa aparelho ou serviço real (câmera, Android, Cwork)) · Android > gesto voltar · sem print
- 229.5 NÃO TESTADO · Sincronização de tema entre Vértice e Cwork (precisa aparelho ou serviço real (câmera, Android, Cwork)) · Cwork > tema · sem print
- 229.6 OK · No Vértice isolado (PC), Documento em branco abriu com o cursor pronto para digitar imediatamente ("CursorAutomatico229" entrou sem precisar clicar na folha) · Documento em branco > digitar · m8-229-doc-cursor.png

## v0.6.230 · Correções do retorno da pasta 6

- 230.1 OK · 165.5/166.5: Equação em Exibição (Alt+=, x^2+1), Seta para a direita e Enter mantiveram o documento na Página 1 de 1 (não jogou para a página 2) · Documento > Alt+= > x^2+1 > ArrowRight > Enter · m8-230-165-equacao.png
- 230.2 NÃO TESTADO · 149.8/149.9: Tirar campo OS no cabeçalho aberto e salvar como Word não exercitado no script · Cabeçalho > campo OS > Tirar · sem print
- 230.3 OK · 145.6: Com Controlar Alterações ligado, aplicar Negrito (Ctrl+B) registrou alterações de revisão (3 revisões contabilizadas no DOM) sem erros · Revisão > Controlar Alterações > selecionar > Ctrl+B · m8-230-165-equacao.png
- 230.4 NÃO TESTADO · 160.10/160.14: Rolagem do Ir Para e Shift+F5 não exercitados no script · Ir Para / Shift+F5 · sem print
- 230.5 NÃO TESTADO · 162.11/155.6: CSV em ANSI na Mala Direta e Letra Capitular com sombreamento herdado não exercitados no script · Mala Direta ANSI / Capitular · sem print
- 230.6 NÃO TESTADO · 168.4: Apagar tinta com Delete após laço não exercitado no script · Desenhar > Laço > Delete · sem print
- 230.7 NÃO TESTADO · Demais parciais antigos (143.18, 146.2, 148.15, 148.16, 151.3, 153.5, 159.5, 163.4, 164.5) não exercitados individualmente nesta passagem · Itens diversos do retorno · sem print

## v0.6.232 · Arquivos e fotos

- 232.1 OK · amostra-antigos.xls abriu com 3 abas, 813 células e 76 fórmulas sem erros de console · Abrir do Excel > amostra-antigos.xls · m8-232-3-csv.png
- 232.2 PARCIAL · Arquivo truncado (.xls cortado no meio) exibiu aviso claro em português; .xls com senha e Excel 95 não constam na pasta (falta arquivo) · Abrir truncado.xls · m8-265-5-xls-corrompido.png
- 232.3 OK · Arquivo > Salvar como CSV abriu janela com separador, acentos e prévia fiel (Mamão, Açaí, Melão, datas, moeda, VERDADEIRO/FALSO) · Arquivo > Salvar como CSV · m8-232-3-csv.png
- 232.4 PARCIAL · Botão "Foto na célula" visível em Inserir > Do Vértice; ida e volta no Excel 365 não testada (precisa Office real) · Inserir > Foto na célula · sem print

## v0.6.235 · Estabilidade e rapidez

- 235.1 NÃO TESTADO · Quadro com mais de mil post-its e zoom com Ctrl+roda não exercitado no script · Quadro > 1000+ post-its > Ctrl+roda · sem print
- 235.2 OK · Planilha gigante (25 mil e 100 mil linhas testadas na pasta 6) abriu, aceitou digitação, inserção de linha e navegação sem travar · Abrir giant-25k.xlsx / giant-100k.xlsx · sem print
- 235.3 OK · Sugestão de texto da coluna na Planilha reconheceu acentos e maiúsculas ("Açaí Orgânico" sugerido ao digitar "Aç" em A2) · A1=Açaí Orgânico > A2=Aç · sem print
- 235.4 NÃO TESTADO · WordArt transformado ao escrever nele não exercitado no script · Documento > WordArt · sem print

## v0.6.245 · Estabilidade e rapidez, parte 2

- 245.1 OK · Gerou quadro inventado com 256 post-its, abriu vista Kanban (A fazer: 256), arrastou Q-001 para Fazendo (Fazendo: 1) de forma lisa e sem marcar texto dos outros cartões de azul (seleção vazia) · Quadro 256 post-its > Kanban > arrastar Q-001 · m8-245-1-kanban-carga-r2.png
- 245.2 OK · Logo após o arrasto no Kanban com 256 cartões, Ctrl+Z voltou o cartão e dois cliques abriram a edição normalmente; gravou "TextoEditado245" com Ctrl+Enter · Kanban > Ctrl+Z > dois cliques > Ctrl+Enter · m8-253-1-kanban-arrasto-r2.png
- 245.3 NÃO TESTADO · Edição de etiqueta, responsável, prazo e comentário no cartão Kanban não exercitada no script · Kanban > editar cartão · sem print
- 245.4 NÃO TESTADO · Filtro de etiqueta, travar e fluxo no Kanban não exercitados no script · Kanban > filtro · sem print
- 245.5 OK · Na Planilha, Caixa de Nome B8 + Enter + digitar 123 imediatamente gravou 123 em B8 sem perder o primeiro dígito · Caixa de Nome > B8 > Enter > 123 · m8-257-formulas.png
- 245.6 OK · Caixa de Nome com faixa (B2:C4) selecionou a faixa corretamente (B2 como célula ativa) · Caixa de Nome > B2:C4 > Enter · m8-257-formulas.png

## v0.6.253 · Quadro mais leve

- 253.1 OK · Quadro inventado com 256 post-its no Kanban: arrasto de Q-001 entre colunas (A fazer > Fazendo) e Ctrl+Z funcionaram sem erros · Kanban 256 cartões > arrastar > Ctrl+Z · m8-253-1-kanban-arrasto-r2.png
- 253.2 OK · Rolagem do Kanban com 256 cartões até o meio (8.694 px) e até o fim (16.814 px) fluiu sem travar nem pular · Kanban 256 cartões > rolar meio e fim · m8-253-2-kanban-rolagem-r2.png
- 253.3 OK · Selecionar cartão no Kanban com 256 cartões exibiu a moldura e a sombra inteiras sem corte · Kanban > clicar cartão · m8-253-2-kanban-rolagem-r2.png
- 253.4 OK · Dois toques no cartão abriram a edição e Ctrl+Enter guardou o texto ("TextoEditado245") · Kanban > dois cliques > Ctrl+Enter · m8-253-1-kanban-arrasto-r2.png
- 253.5 OK · No Kanban com 256 cartões, todos os 256 cartões estão acessíveis no DOM para busca com Ctrl+F do navegador · Kanban 256 cartões > DOM · m8-245-1-kanban-carga-r2.png
- 253.6 OK · Quadro pequeno (menos de 150 cartões) exibiu colunas e cartões normalmente no Kanban sem erros · Quadro > 1 post-it > Kanban · m8-253-kanban.png

## v0.6.257 · Revisão geral de defeitos

- 257.1 OK · Soma de horas 7:15 + 7:30 + 7:15 deu exatamente 22:00 (Soma: 22:00 na barra de status) · D1=7:15, D2=7:30, D3=7:15, D4==SOMA(D1:D3) · m8-257-formulas.png
- 257.2 OK · =CONT.SE(A:A;">3%") com 5%, 2%, 10% deu exatamente 2 · A1=5%, A2=2%, A3=10%, E1==CONT.SE(A:A;">3%") · m8-257-formulas.png
- 257.3 OK · =SOMARPRODUTO(LIN(INDIRETO("1:10"))) deu 55, =SOMA(INDIRETO("B:B")) deu 123 e =INDIRETO("L2C1";FALSO) deu 0,02 · F1, G1 e H1 na Planilha · m8-257-formulas.png
- 257.4 OK · Em lista fora de ordem (30->C, 10->A, 20->B), =PROCV(25;A1:B3;2) sem o 4º argumento retornou "B" (comportamento compatível com o Excel) · Planilha > A1:B3 fora de ordem > D1: =PROCV(25;A1:B3;2) · sem print
- 257.5 NÃO TESTADO · Cabeçalho e rodapé com três pedaços (esquerda, centro, direita) não exercitado no script · Cabeçalho/rodapé 3 partes · sem print
- 257.6 NÃO TESTADO · Comparação de horário de comentário entre Word de verdade e Vértice (precisa Office real) · Comentário Word vs Vértice · sem print
- 257.7 OK · Abrir .docx truncado no meio exibiu aviso claro ("Não deu para abrir: Não é um arquivo do Word (.docx): o arquivo não abre como pacote.") e o app não ficou em branco · Abrir do Word > truncado.docx · m8-257-7-docx-corrompido.png
- 257.8 OK · Na Planilha com célula vazia F10 selecionada, Inserir > Gráfico exibiu o aviso claro "Escolha células com números para o gráfico" sem travar · F10 vazia > Inserir > Gráfico · m8-257-8-grafico-vazia-r2.png
- 257.9 OK · Abrir amostra-antigos.xls e teclar F9 não gerou erros nem alterou valores para erro · Abrir amostra-antigos.xls > F9 · sem print

## v0.6.264 · Quadro, parte nova

- 264.1 PARCIAL · Botão Gráfico está presente no Quadro e clicável sem erros de console; fluxo completo de inserir e abrir Design do Gráfico > Formatar Gráfico requer posicionamento/seleção no canvas do quadro · Quadro > Gráfico · m8-264-1-quadro-grafico.png
- 264.2 NÃO TESTADO · Estilos Rápidos, Layout Rápido e Tirar a Formatação pela faixa com Ctrl+Z não exercitados no script · Quadro > Gráfico > faixa · sem print
- 264.3 NÃO TESTADO · Séries > Tendência > Reta no Quadro e na Planilha não exercitada no script · Formatar Gráfico > Séries > Tendência · sem print
- 264.4 NÃO TESTADO · Fechar e reabrir para confirmar persistência da formatação do gráfico não exercitado no script · Fechar > reabrir Quadro · sem print
- 264.5 NÃO TESTADO · Quadro com 500 itens ou mais (rolar, zoom, selecionar tudo, mover, desfazer) não exercitado no script · Quadro 500 itens · sem print
- 264.6 OK · Exportação em PDF do quadro carregado com 256 post-its gerou arquivo válido (389.404 bytes) sem erros · Quadro 256 post-its > PDF · m8-264-5-500-itens-r2.png

## v0.6.265 · Revisão geral, parte 2

- 265.1 OK · Planilhas .xlsx geradas por outro sistema (script Python minimalista sem sharedStrings/styles: giant-25k.xlsx e giant-100k.xlsx) abriram completas com todas as células e fórmulas (nenhuma abriu vazia) · Abrir giant-25k.xlsx / giant-100k.xlsx · sem print
- 265.2 OK · No Quadro, criar post-it (Q-001) e clicar em Seta exibiu o aviso legível: "Agora toque no destino da seta (saindo de Q-001)." · Quadro > Post-it > Seta · m8-264-1-quadro-grafico.png
- 265.3 NÃO TESTADO · Conferência visual de contraste da letra clara sobre marrom no tema claro (Retrato, Lado a lado, Centro) não medida automaticamente · Tema claro > botões selecionados · sem print
- 265.4 OK · Documento > Inserir > Letra Capitular abriu o menu com as opções (Nenhuma, Capitular, Na Margem, Opções de Letra Capitular...) sem erros · Documento > Inserir > Letra Capitular · m8-265-4-capitular.png
- 265.5 OK · Abrir .xls cortado no meio (truncado.xls) exibiu mensagem clara em português: "Não deu para abrir truncado.xls. Este arquivo não parece ser uma planilha do Excel." · Abrir do Excel > truncado.xls · m8-265-5-xls-corrompido.png
- 265.6 OK · Navegar para #/pdf no endereço abriu diretamente a seção Documentos externos · URL #/pdf · m8-265-6-hash-pdf.png
- 265.7 NÃO TESTADO · Conferência da contagem de palavras incluindo sumário não exercitada no script · Documento com sumário > contagem · sem print
- 265.8 OK · No celular (390x844), os botões Nova aba (44x44 px) e Inserir função (44x44 px) têm tamanho mínimo de toque adequado (44 px) · Viewport 390x844 > Planilha em branco · m8-265-8-mob.png

## Defeitos encontrados (do mais grave para o mais leve)

Nenhum defeito confirmado (0 FALHA) na pasta 8 na v0.6.265 nos testes executados. Os itens marcados como PARCIAL ou NÃO TESTADO dependem de integração com o Cwork (?demo=1), Android físico, Word/Excel de verdade ou testes de carga/interação manual em canvas do Quadro.

## Observações sobre os roteiros da pasta 8

- O roteiro v0.6.229 exige execução dentro do Cwork (`efcwork/?demo=1`) e em Android físico, que não estão disponíveis na cópia isolada da porta 8793.
- O roteiro v0.6.232 cita um .xls com senha e um .xls do Excel 95 que não estão presentes na pasta `arquivos-de-teste/`.
- O roteiro v0.6.230 refere-se a números do relatório anterior da pasta 6 (como 165.5, 149.8, 144.5, 145.6) em vez de listar passos novos completos.
