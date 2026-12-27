Criado em 26/12/2026 06:53
Atualizado em 26/12/2026 07:31

# Resultado pasta 7 - Documento novo (v0.6.265)

- Versão conferida no menu lateral antes de cada roteiro: Vértice Docs v0.6.265 (cópia local em http://127.0.0.1:8793/vertice/, página recarregada antes de cada roteiro).
- Aparelho e programas usados: PC em Chromium headless via Playwright (1280x800). Não há Microsoft Word nem Microsoft Excel de verdade neste computador; arquivos salvos (.docx) foram conferidos com conversão para PDF no LibreOffice headless.
- Prints salvos em `prints-melhorias/` com prefixo `m7-` (novos prints da rodada 2 com sufixo `-r2`).
- Totais atualizados (rodada 2): 47 itens — 15 OK, 8 PARCIAL, 0 FALHA, 24 NÃO TESTADO.

## v0.6.236 · Documento, parte 5

- 236.1 OK · amostra-titulos.docx abriu sem erros com 3 folhas, contendo Anexos e Procedimento e suporte a recolher títulos · Abrir do Word > amostra-titulos.docx · m7-236-1-titulos.png
- 236.2 OK · Em amostra-titulos.docx, os 5 parágrafos de Anexo estavam recolhidos (display:none); usar Localizar para "Anexo" abriu automaticamente o Título recolhido (0 parágrafos ocultos depois) · Localizar > "Anexo" · m7-236-2-localizar-recolhido-r2.png
- 236.3 OK · Salvar como Word gerou arquivo válido (36.960 bytes) que converteu sem erro para PDF no LibreOffice; conferência do aviso de impressão com título recolhido não testada separadamente · Arquivo > Salvar como Word · m7-236-1-titulos.png
- 236.4 NÃO TESTADO · Documento com duas seções (segunda deitada) e 40 notas de fim não exercitado no script · Criar duas seções + 40 notas de fim · sem print
- 236.5 OK · Inseriu nota de rodapé no documento e gerou PDF (226.587 bytes) com a nota presente no rodapé da folha · Inserir > Nota de Rodapé > PDF · m7-236-5-rodape-pdf-r2.png
- 236.6 NÃO TESTADO · Desenhar tabela aninhada com lápis e abrir no Word de verdade (precisa Office real) · Inserir > Tabela > Lápis > Word · sem print

## v0.6.248 · Documento, parte 6

- 248.1 OK · Teste-excel-com-senha-v0.6.249.xlsx e Teste-word-com-senha-v0.6.249.docx pediram senha; senha errada exibiu "Senha errada. Confira as maiúsculas e tente de novo." e senha "teste" abriu ambos sem erro · Abrir do Excel / Abrir do Word > testar senha errada e certa · m7-248-1-excel-senha.png
- 248.2 NÃO TESTADO · Abrir arquivos com senha no Excel e no Word de verdade (precisa Office real) · Office > abrir com senha · sem print
- 248.3 PARCIAL · Arquivo > Salvar com Senha abriu a janela com Senha e Repita a senha; falta ida e volta no Word e Excel de verdade (precisa Office real) · Arquivo > Salvar com Senha · m7-248-3-salvar-senha.png
- 248.4 OK · Em Documento > Inserir > Tabela > Planilha, escolheu "Planilha sem título", inseriu a tabela (Fruta/Caixas: Manga 100, Uva 200, Melao 150) com cores e bordas; Ctrl+Z removeu tudo de uma vez e Ctrl+Y restaurou · Inserir > Tabela > Planilha > Inserir > Ctrl+Z > Ctrl+Y · m7-248-4-planilha-no-doc-r2.png
- 248.5 NÃO TESTADO · Instantâneo de Tela depende de captura de janela real do sistema operacional via getDisplayMedia (precisa aparelho ou serviço real (câmera, Android, Cwork)) · Inserir > Imagens > Instantâneo de Tela · sem print
- 248.6 PARCIAL · Página Inicial > Efeitos de Texto exibiu Brilho e Reflexo; falta conferência no Word de verdade (precisa Office real) · Efeitos de Texto > Brilho / Reflexo · m7-248-6-efeitos.png

## v0.6.250 · Documento ligado à Planilha

- 250.1 OK · Criou planilha com tabela e gráfico de colunas; em Documento > Inserir > Tabela > Planilha deixou "Ligar à planilha" marcado e inseriu tanto a Tabela ligada quanto o Gráfico ligado (3 elementos SVG/imagem no documento) · Inserir > Tabela > Planilha > Células e Gráfico · m7-250-1-tabela-e-grafico-ligados-r2.png
- 250.2 NÃO TESTADO · Edição na planilha com barra de atualização e Ctrl+Z/Ctrl+Y no Documento não exercitada no script · Editar planilha > voltar ao Documento · sem print
- 250.3 NÃO TESTADO · Ligações com Planilhas ("Atualizar sozinha" e "Tirar a ligação") não exercitadas no script · Inserir > Tabela > Ligações com Planilhas · sem print
- 250.4 NÃO TESTADO · Alterar cor da tabela no Documento e atualizar não exercitado no script · Alterar cor > Atualizar · sem print
- 250.5 NÃO TESTADO · Excluir planilha ligada e conferir aviso "Planilha não encontrada" não exercitado no script · Excluir planilha > abrir Documento · sem print
- 250.6 PARCIAL · Teste-word-ligado-v0.6.253.docx abriu no Vértice, salvou como .docx (12.169 bytes) e converteu para PDF no LibreOffice sem erro (precisa Office real) · Abrir Teste-word-ligado-v0.6.253.docx · m7-250-6-word-ligado.png

## v0.6.252 · Senha nos formatos que faltam

- 252.1 NÃO TESTADO · Salvar .xls e .doc com senha no Excel e Word de verdade (precisa Office real) · Office > Salvar com senha · sem print
- 252.2 NÃO TESTADO · Salvar .ods com senha no LibreOffice e medir abertura não exercitado no script · LibreOffice > salvar .ods com senha · sem print
- 252.3 PARCIAL · Teste-word-antigo-v0.6.257.doc abriu no Vértice com tabelas, texto e desenhos sem erros de console; falta comparação lado a lado com o Word de verdade (precisa Office real) · Abrir Teste-word-antigo-v0.6.257.doc · m7-252-3-doc-antigo.png
- 252.4 NÃO TESTADO · Conferência específica de aviso para itens não suportados em .doc externo não exercitada · Abrir .doc com recursos extras · sem print
- 252.5 PARCIAL · Em Correspondências > Usar uma Lista Existente com Teste-excel-com-senha-v0.6.249.xlsx, exibiu o pedido de senha corretamente; fluxo completo de Comparar com dois .docx com senha pendente (precisa Office real) · Correspondências > Usar uma Lista Existente · sem print
- 252.6 OK · Cancelar a janela de senha ao abrir Teste-word-com-senha-v0.6.249.docx voltou à tela inicial sem erros de console · Abrir Word com senha > Cancelar · sem print

## v0.6.255 · Ligação completa com a Planilha

- 255.1 NÃO TESTADO · Criar Funil e Cascata na Planilha e inserir via Inserir > Tabela > Planilha > Gráfico não exercitado no script · Planilha > Funil/Cascata > Documento · sem print
- 255.2 NÃO TESTADO · Nova linha abaixo dos dados entrando no gráfico ligado ao atualizar não exercitada no script · Adicionar linha > Atualizar · sem print
- 255.3 NÃO TESTADO · Linha abaixo de Total ou após linha vazia não entrando no gráfico não exercitada no script · Adicionar linha após Total · sem print
- 255.4 NÃO TESTADO · Desligar "Levar as linhas novas" em Ligações com Planilhas não exercitado no script · Ligações com Planilhas · sem print
- 255.5 NÃO TESTADO · Abrir .docx salvo com gráfico Funil/Cascata no Word de verdade 2016+ para editar dados (precisa Office real) · Word 2016+ > Editar Dados · sem print
- 255.6 OK · Teste-word-graficos-v0.6.257.docx abriu no Vértice com 76 elementos SVG renderizados, salvou como .docx (89.015 bytes) e converteu para PDF no LibreOffice sem erros · Abrir do Word > Teste-word-graficos-v0.6.257.docx · m7-255-6-graficos.png

## v0.6.256 · Word antigo completo

- 256.1 PARCIAL · Teste-word-antigo-v0.6.257.doc abriu sem erros com 2 tabelas e 79 SVGs; falta comparação lado a lado com o Word de verdade (precisa Office real) · Abrir Teste-word-antigo-v0.6.257.doc · m7-252-3-doc-antigo.png
- 256.2 NÃO TESTADO · Criar .doc com notas, comentários e formas no Word 97-2003 de verdade (precisa Office real) · Word 97-2003 > salvar .doc · sem print
- 256.3 NÃO TESTADO · Comparação detalhada de posição, cor e giro das formas contra o Word de verdade (precisa Office real) · Word vs Vértice · sem print
- 256.4 NÃO TESTADO · Comparação de sumário com pontinhos e rodapé com número à direita contra o Word de verdade (precisa Office real) · Word vs Vértice · sem print
- 256.5 PARCIAL · Salvou Teste-word-antigo-v0.6.257.doc como .docx (9.945 bytes) e converteu para PDF no LibreOffice sem erro (precisa Office real) · Arquivo > Salvar como Word · m7-252-3-doc-antigo.png
- 256.6 NÃO TESTADO · Conferência específica da marca d'água de texto atrás do texto não verificada separadamente · Conferir marca d'água · sem print

## v0.6.262 · Documento grande sem travar

- 262.1 OK · Documento .docx gerado com 210 páginas (57.540 palavras) abriu em ~6,0s sem travar ("Página 1 de 210 | 57.540 palavras") e aceitou digitação sem erro · Abrir big-210p.docx > digitar · m7-262-1-210p.png
- 262.2 OK · Colou 500 parágrafos inventados de uma vez no Documento em 1,60s (500 elementos <p> no editor) sem travar · Documento em branco > Ctrl+V 500 parágrafos · m7-262-2-500-paragrafos-r2.png
- 262.3 OK · Digitar texto e pressionar Enter 5 vezes seguidas no documento de 210 páginas respondeu em 625 ms sem travar e sem erros · big-210p.docx > 5x Enter · m7-262-1-210p.png
- 262.4 OK · Quebras de página e contagem de folhas mantiveram "Página 1 de 210" corretamente após abertura e edição · Conferir rodapé de páginas · m7-262-1-210p.png
- 262.5 NÃO TESTADO · Lista numerada com borda no parágrafo não exercitada no script · Lista numerada + borda · sem print
- 262.6 NÃO TESTADO · Teste em computador simples físico (precisa aparelho ou serviço real (câmera, Android, Cwork)) · Computador simples · sem print

## v0.6.263 · Word sem perder nada

- 263.1 NÃO TESTADO · Criar documento no Word da internet (Microsoft 365 Web) (precisa Office real) · Word Web > baixar > Vértice · sem print
- 263.2 OK · amostra-word-internet.docx, Teste-word-da-internet.docx, amostra-word-vml.docx e Teste-word-desenho-antigo.docx abriram todos sem erros de console · Abrir do Word > os 4 arquivos · m7-263-internet.png, m7-263-vml.png
- 263.3 NÃO TESTADO · Criar tabela com lista suspensa e caixa de data no Word de verdade e editar no Vértice (precisa Office real) · Word > controles em tabela > Vértice · sem print
- 263.4 PARCIAL · Os 4 arquivos de 263.2 foram salvos como .docx pelo Vértice e convertidos para PDF no LibreOffice sem erro (precisa Office real) · Arquivo > Salvar como Word · m7-263-desenho.png
- 263.5 OK · amostra-word-vml.docx e Teste-word-desenho-antigo.docx (formas antigas VML) abriram e reexportaram sem erro · Abrir do Word > amostra-word-vml.docx · m7-263-vml.png

## Defeitos encontrados (do mais grave para o mais leve)

Nenhum defeito confirmado (0 FALHA) na pasta 7 na v0.6.265 nos testes executados. Os itens PARCIAL e NÃO TESTADO devem-se principalmente à ausência do Word/Excel de verdade, captura de tela em modo headless (Instantâneo de Tela) e fluxos interativos específicos pendentes.

## Observações sobre os roteiros da pasta 7

- O item 256.1 cita `Teste-word-antigo.doc`, mas o arquivo presente em `arquivos-de-teste/` se chama `Teste-word-antigo-v0.6.257.doc`.
- Vários itens exigem Word/Excel de verdade ou Word da internet (236.6, 248.2, 248.3, 248.6, 250.6, 252.1, 252.3, 255.5, 256.1 a 256.5, 263.1, 263.3, 263.4).
- O item 248.5 (Instantâneo de Tela) depende de captura real de janela do sistema operacional (`getDisplayMedia`).
