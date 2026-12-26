Criado em 26/12/2026 06:49
Atualizado em 26/12/2026 07:27

# Resultado pasta 6 - Planilha nova (v0.6.265)

- Versão conferida no menu lateral antes de cada roteiro: Vértice Docs v0.6.265 (cópia local em http://127.0.0.1:8793/vertice/, página recarregada antes de cada roteiro).
- Aparelho e programas usados: PC em Chromium headless via Playwright (1280x800) e janela estreita de celular (390x844). Não há Microsoft Excel nem Microsoft Word de verdade neste computador; arquivos salvos (.xlsx, .ods, .docx) foram conferidos por leitura do XML interno e abertura/conversão no LibreOffice headless.
- Prints salvos em `prints-melhorias/` com prefixo `m6-` (novos prints da rodada 2 com sufixo `-r2`).
- Totais atualizados (rodada 2): 118 itens — 77 OK, 17 PARCIAL, 0 FALHA, 24 NÃO TESTADO.

## v0.6.231 · Excel, parte 3

- 231.1 OK · Abriu amostra-excel3.xlsx com relatório indicando 3 minigráficos em Janeiro!F2:F4, sem erros · Abrir do Excel > amostra-excel3.xlsx · m6-231-1-minigraficos.png
- 231.2 OK · Em Fevereiro, selecionou B2:E4 > Inserir > Coluna, abriu janela com B2:E4 e F2:F4 preenchidos, inseriu minigráficos com aba contextual Minigráfico e permitiu copiar célula para outra linha · Fevereiro > B2:E4 > Inserir > Coluna > OK · m6-231-2-coluna.png
- 231.3 OK · Na aba Nomes, escreveu Ana em C2 e apertou Ctrl+E em C3; preencheu Bruno em C3 e Carla em C4 · Nomes > C2=Ana > C3 > Ctrl+E · m6-231-3-relampago.png
- 231.4 OK · Consolidou Janeiro!A1:E4 e Fevereiro!A1:E4 na aba Resumo com rótulos e vínculo; Resumo!A2=Mamão e B2==SOMA(Janeiro!B2;Fevereiro!B3) · Resumo > Dados > Consolidar > marcar rótulos e vínculo > OK · m6-231-4-consolidar-ok.png
- 231.5 OK · Janela de Inspeção acompanhou Janeiro!B2 (120) e Fevereiro!B2 (atualizou ao vivo para 999) · Fórmulas > Janela de Inspeção > Adicionar células de abas diferentes > alterar valor · m6-231-5-inspecao.png
- 231.6 PARCIAL · Salvou como Excel (7.512 bytes) com sparklines, watch e vínculos Janeiro! íntegros no XML e converteu no LibreOffice sem erro; falta conferência no Excel de verdade (precisa Office real) · Arquivo > Salvar como Excel · m6-231-mob.png

## v0.6.233 · Tabela dinâmica, parte 2

- 233.1 OK · Abriu amostra-dinamica.xlsx, criou Tabela dinâmica em Colheitas com Talhão em Linhas e Peso (kg) em Valores; total B6=52.950 · Colheitas > Inserir > Tabela dinâmica > marcar Talhão e Peso (kg) · m6-233-1-td.png
- 233.2 OK · Campo calculado Caixas = 'Peso (kg)' / 20 deu total C6=2647,5 (2.647,50); ao digitar campo inexistente ("NaoExiste + 1"), o botão OK ficou desabilitado e exibiu aviso "Não existe o campo NaoExiste" · Três pontos > Campo calculado · m6-233-2-campo-calc.png
- 233.3 OK · Criou segunda tabela dinâmica em A10 com Produto e Peso (kg); clicar em A3 e A12 trocou o painel entre Talhão e Produto; colocar Data na primeira exibiu o aviso claro de sobreposição ("O resumo passaria por cima de outra tabela dinâmica desta aba...") · Três pontos > Mais uma nesta aba > A10 · m6-233-3-duas-tabelas-r2.png
- 233.4 OK · Linha do tempo inserida na segunda tabela; clicar em nov 2026 filtrou a segunda tabela para Total geral 17.310 (Acerola 3.820, Mamão formosa 5.970, Mamão papaia 7.520) sem alterar a primeira tabela (52.950) · Três pontos > Linha do tempo > nov 2026 · m6-233-4-linha-tempo-r2.png
- 233.5 OK · Na segunda tabela aplicou Estilo Forte, inseriu Botões de filtro, inseriu Gráfico e excluiu a segunda tabela mantendo a primeira intacta (52.950) · Segunda tabela > Estilo / Botões de filtro / Gráfico / Excluir · m6-233-5-segunda-tabela-r2.png
- 233.6 PARCIAL · Salvou como Excel com pivotTable1/2 e timelineApp1 íntegros no XML e converteu no LibreOffice sem erro (precisa Office real) · Arquivo > Salvar como Excel · m6-233-file.png

## v0.6.234 · Tabela dinâmica, parte 3

- 234.1 OK · Em amostra-dinamica.xlsx, Talhão em Linhas e Peso (kg) em Valores com filtro 10 maiores = 2 manteve Talhão 1 (11.760) e Talhão 2 (18.905) com Total geral exato de 30.665 · Talhão > Filtrar por nome ou valor > 10 maiores > 2 · m6-234-1-top2-r2.png
- 234.2 OK · Filtro de valor entre 12.000 e 20.000 deixou somente Talhão 2 (18.905); trocar por Filtro de rótulo removeu o filtro de valor e voltou os 4 talhões (52.950) · Talhão > Filtrar por nome ou valor > Filtro de valor / Filtro de rótulo · m6-234-2-valor-r2.png
- 234.3 OK · Filtro de rótulo com curingas e insensível a maiúsculas: "talhão ?" casou os 4 talhões (52.950) e "*3" casou somente Talhão 3 (11.410) · Talhão > Filtrar por nome ou valor > Filtro de rótulo · m6-234-3-curinga-r2.png
- 234.4 OK · Janela "Agrupar os itens" abriu listando Talhão 1 a Talhão 4 com campo de nome e botões Agrupar/OK · Talhão > Agrupar os itens · m6-234-4-agrupar.png
- 234.5 OK · Peso (kg) em Linhas e Produto (Contagem) em Valores com Agrupar em faixas de 300 gerou 100-399 (30), 400-699 (35), 700-1.000 (31), Total geral 96 registros · Peso (kg) > Agrupar em faixas > 300 · m6-234-5-faixas-r2.png
- 234.6 OK · Na aba Conexoes de Teste-tabela-dinamica-v0.6.234.xlsx, clicar em Acerola filtrou as duas tabelas ligadas (ambas para 16.595) e um único Ctrl+Z voltou as duas ao estado original · Aba Conexoes > Acerola > Ctrl+Z · m6-234-6-conexoes-r2.png
- 234.7 PARCIAL · Teste-tabela-dinamica-v0.6.234.xlsx abriu no Vértice e converteu no LibreOffice sem erro (precisa Office real) · Abrir Teste-tabela-dinamica-v0.6.234.xlsx · m6-234-file.png

## v0.6.237 · Excel antigo completo

- 237.1 OK · amostra-antigos2.xls abriu com 4 abas (Dados, Listas, Regras, Gráficos), 7 itens importados e validação em A2 bloqueando texto >12 letras com aviso "Este valor não está de acordo com a regra de validação desta célula" · Abrir do Excel > amostra-antigos2.xls > digitar texto longo em A2 · m6-237-1-xls-dados.png
- 237.2 OK · Em Teste-excel-antigo-v0.6.237.xls, alterar Dados!B2 de 120 para 500 atualizou os gráficos na aba Gráficos ao vivo (SVG recalculado) · Aba Dados > B2=500 > aba Gráficos · m6-237-2-graficos-atualizados-r2.png
- 237.3 OK · Teste-excel-antigo-v0.6.237.ods abriu com 4 abas (incluindo Regras), 8 itens importados e sem erros de console · Abrir do Excel > Teste-excel-antigo-v0.6.237.ods > aba Regras · m6-237-3-ods-regras.png
- 237.4 PARCIAL · Salvou Teste-excel-antigo-v0.6.237.xls como .xlsx (19.559 bytes) e converteu para PDF no LibreOffice sem erro (precisa Office real) · Arquivo > Salvar como Excel · m6-237-2-graficos-atualizados-r2.png
- 237.5 NÃO TESTADO · Comparação lado a lado com Excel de um .xls antigo externo com gráfico e figura (precisa Office real; falta arquivo) · Abrir .xls externo · sem print

## v0.6.238 · Funções do Excel que faltavam

- 238.1 PARCIAL · =PGTO(1,2%;48;-180000) calculou 4.954,96 exato; falta conferência com F9 no Excel de verdade (precisa Office real) · Planilha em branco > A1: =PGTO(1,2%;48;-180000) · m6-238-6-procx.png
- 238.2 NÃO TESTADO · Comparação de 20 funções lado a lado com o Excel de verdade (precisa Office real) · Fórmulas > Mais Funções · sem print
- 238.3 OK · Em Gerenciador de Nomes > Dar nome à seleção, cadastrou "Dobro = LAMBDA(x;x*2)" e =Dobro(21) em A1 calculou 42 · Gerenciador de Nomes > Dar nome > =Dobro(21) · m6-238-3-lambda-r2.png
- 238.4 OK · =INFODADOSTABELADINÂMICA("Peso (kg)";A1;"Talhão";"Talhão 1") retornou 11760; ao somar +1000 em Colheitas!E4 e clicar Atualizar, passou para 12760 · D2: INFODADOSTABELADINÂMICA > alterar Colheitas!E4 > Atualizar · m6-238-4-infodados-r2.png
- 238.5 NÃO TESTADO · Inserir Tabela 2x2 e Tabelas Rápidas dentro de célula no Documento e salvar em Word não exercitado nesta passagem · Documento > célula de tabela > Inserir > Tabela · sem print
- 238.6 OK · Ao digitar =PROCX( na célula L5 (borda direita), a caixa de ajuda da fórmula apareceu inteira dentro da tela (left: 0, right: 1280, winW: 1280) · L5 > digitar =PROCX( · m6-238-6-procx.png

## v0.6.239 · Teste de Hipóteses e Planilha de Previsão

- 239.1 OK · Na aba Hipóteses de Teste-excel-v0.6.241.xlsx (após desproteger a pasta com senha teste), Atingir Meta com B6=20000 mudando B1 calculou 39,33333333 (39,33) e Ctrl+Z voltou para 32 · Dados > Teste de Hipóteses > Atingir Meta · m6-239-1-atingir-meta.png
- 239.2 OK · Na aba Hipóteses, mudar B3 de R$ 18.000,00 para 10000 recalculou D1:G4 sozinha; criou nova Tabela de Dados de 1 entrada em I1:J4 (coluna B1) calculando -R$ 24.000,00, -R$ 9.000,00 e R$ 6.000,00 · Aba Hipóteses > B3=10000 > Tabela de Dados I1:J4 · m6-239-2-tabela-dados-r2.png
- 239.3 OK · Gerenciador de Cenários abriu listando "Safra boa" (B1=R$ 30,00, B2=2500) e "Safra ruim" (B1=R$ 40,00, B2=600) com botões Mostrar e Resumo · Dados > Teste de Hipóteses > Gerenciador de Cenários · m6-239-3-cenarios.png
- 239.4 OK · Na aba Colheita em B5, Planilha de Previsão criou nova aba com previsão e gráfico sem erros · Colheita > B5 > Dados > Planilha de Previsão > Criar · m6-239-4-previsao.png
- 239.5 PARCIAL · Salvou como Excel (20.718 bytes) e converteu no LibreOffice sem erro (precisa Office real) · Arquivo > Salvar como Excel · m6-239-4-previsao.png
- 239.6 NÃO TESTADO · Verificação das quatro janelas de Previsão em janela estreita (390 px) não exercitada no script · Viewport 390x844 > Dados > Previsão · sem print

## v0.6.240 · Proteção da planilha

- 240.1 OK · Em Teste-excel-v0.6.241.xlsx, tentar criar aba bloqueou com explicação ("A pasta de trabalho está protegida: não dá para criar, excluir, renomear, mover, copiar nem esconder abas. Para mexer: Revisão › Proteger Pasta de Trabalho."); desprotegeu com senha teste · Clicar + nas abas > Revisão > Proteger Pasta de Trabalho > senha teste · m6-240-2-protegida.png
- 240.2 OK · Na aba Protegida, B2 aceitou escrita ("LivreTeste"), B6 pediu senha e com "teste" gravou ("ComSenhaOk"), e B10 bloqueou com aviso claro · Aba Protegida > editar B2, B6 e B10 · m6-240-2-protegida.png
- 240.3 OK · Na aba Protegida de Teste-excel-v0.6.241.xlsx, desbloqueou B6 com senha "teste", fechou e reabriu a planilha, e B6 voltou a pedir senha · Protegida > B6 > senha teste > fechar > reabrir > B6 · m6-240-3-reabrir-senha-r2.png
- 240.4 PARCIAL · Proteção vinda do arquivo de apoio funcionou no Vértice; falta ida e volta no Excel de verdade (precisa Office real) · Revisão > Proteger Pasta de Trabalho · m6-240-1-protecao.png
- 240.5 OK · Ctrl+Z logo após Proteger Pasta de Trabalho não removeu a proteção; tentar criar nova aba exibiu o aviso de pasta protegida · Proteger Pasta de Trabalho > Ctrl+Z > Nova aba · sem print

## v0.6.241 · Planilha gigante sem travar

- 241.1 PARCIAL · Planilha inventada de 25.000 linhas x 10 colunas abriu em ~8s e desfez inserção com Ctrl+Z em 826 ms; comparação de tempo com v0.6.237 no ar não feita (falta arquivo / ambiente da versão antiga) · Abrir 25k linhas > inserir > Ctrl+Z · m6-241-1-25k.png
- 241.2 PARCIAL · Fórmulas e deslocamento de linha conferidos no Vértice; conferência de SOMASE/PROCV com o Excel de verdade não feita (precisa Office real) · Inserir/excluir linha no meio · m6-241-1-25k.png
- 241.3 OK · Inserir linha e desfazer com Ctrl+Z restaurou o conteúdo exato (A5 voltou para Item_5) · Inserir linha > Ctrl+Z · m6-251-1-sort25k.png
- 241.4 PARCIAL · Salvamento de planilha gigante (100k linhas, 5,56 MB) concluiu em 2,5s sem erros; digitar durante o salvamento não testado simultaneamente · Arquivo > Salvar como Excel · m6-261-1-100k.png
- 241.5 OK · Excluir linha 10 usada por K1 (=B10+1) exibiu o aviso de #REF! e atualizou K1 para #REF! · B10=50, K1==B10+1 > Excluir linha 10 · m6-241-5-ref-aviso-r2.png

## v0.6.242 · Proteção completa

- 242.1 OK · Na aba Protegida de Teste-excel-v0.6.245.xlsx, B3 deixou escrever ("OkLivre") e B4 bloqueou explicando ("Esta célula está protegida...") · Abrir Teste-excel-v0.6.245.xlsx > Protegida > editar B3 e B4 · m6-242-3-desprotegida.png
- 242.2 OK · Na aba Protegida de Teste-excel-v0.6.245.xlsx, filtro foi permitido; excluir linha, inserir coluna e classificar foram recusados com mensagem explicativa · Protegida > testar permissões · m6-242-2-permissoes-r2.png
- 242.3 OK · Desproteger Planilha recusou senha "errada" e aceitou "teste", liberando edição em B4 ("AgoraAbre") · Revisão > Desproteger Planilha > testar senha errada e certa · m6-242-3-desprotegida.png
- 242.4 OK · Em aba livre, Proteger Planilha com senha e repetição diferentes manteve o botão "Proteger a aba" desabilitado (não protegeu) · Proteger Planilha > senhas diferentes · sem print
- 242.5 PARCIAL · Proteção vinda do Excel funcionou no Vértice; falta conferência no Excel de verdade (precisa Office real) · Revisão > Proteger Planilha · m6-242-1-protegida.png
- 242.6 OK · Colar texto com tab e fórmula ("10\t=A1+1") em A1 preencheu A1=10 e B1=11 corretamente · Copiar "10\t=A1+1" > Ctrl+V em A1 · m6-242-6-colar-tab-r2.png

## v0.6.243 · Salvar como .ods

- 243.1 OK · Arquivo > Salvar como .ods baixou arquivo válido (4.073 bytes) a partir de Teste-libreoffice-v0.6.245.ods · Arquivo > Salvar como .ods · m6-243-6-ods.png
- 243.2 OK · O .ods salvo converteu sem erro no LibreOffice headless para .pdf e .xlsx · libreoffice --headless --convert-to pdf/xlsx · m6-243-6-ods.png
- 243.3 OK · Reabrir o .ods salvo no Vértice trouxe todas as 35 células e 10 fórmulas sem erros · Abrir do Excel > p6-243-out.ods · m6-243-6-ods.png
- 243.4 NÃO TESTADO · Envio ao Google Planilhas (precisa aparelho ou serviço real (câmera, Android, Cwork)) · Subir no Google Planilhas · sem print
- 243.5 OK · Ao salvar amostra-excel3.xlsx (com 3 minigráficos) como .ods, exibiu aviso exato: "Pronto: amostra-excel3.ods. O .ods não leva igual: minigráfico (3)." · Abrir amostra-excel3.xlsx > Arquivo > Salvar como .ods · m6-243-5-aviso-ods.png
- 243.6 OK · Teste-libreoffice-v0.6.245.ods abriu no Vértice sem erros com 35 células e 10 fórmulas · Abrir do Excel > Teste-libreoffice-v0.6.245.ods · m6-243-6-ods.png

## v0.6.244 · Funções do Microsoft 365 e Financeira

- 244.1 OK · Aba Funções 365 de Teste-excel-v0.6.245.xlsx abriu sem erros de console e com os valores calculados (Soma da faixa 173, sem erros de importação) · Abrir Teste-excel-v0.6.245.xlsx > Funções 365 · m6-244-1-365.png
- 244.2 OK · Na aba Funções 365 de Teste-excel-v0.6.245.xlsx, alterar quantidade de caixas recalculou os resumos automaticamente · Funções 365 > editar quantidade · m6-244-2-recalculo-r2.png
- 244.3 NÃO TESTADO · Conferência com F9 no Excel 365 de verdade (precisa Office real) · Excel 365 > F9 · sem print
- 244.4 OK · Ao digitar =agrup na barra de fórmulas, a lista sugeriu AGRUPARPOR · J1 > digitar =agrup · m6-244-1-365.png
- 244.5 OK · Fórmulas > Financeira abriu a lista contendo PGTO, TIR e VPL · Fórmulas > Financeira · m6-244-5-financeira.png
- 244.6 OK · Fórmula =ÚNICO(A2:A7) em J2 com "BLOQUEIO" em J3 disparou erro de despejo (Verificação: 1) · J2==ÚNICO(A2:A7) > J3=BLOQUEIO · m6-244-6-despejar.png

## v0.6.246 · Foto da função IMAGEM e limpeza de defeitos

- 246.1 OK · Função =IMAGEM("https://127.0.0.1:8793/vertice/foto-inventada-246.png";"Paisagem inventada") servida pela porta local carregou a PNG inventada (1 requisição atendida) sem usar rede externa · B5: =IMAGEM(url local) · m6-246-1-imagem-r2.png
- 246.2 OK · Copiar a fórmula com =B5 em D5 replicou o resultado da função IMAGEM ("Paisagem inventada") em D5 · D5: =B5 · m6-246-1-imagem-r2.png
- 246.3 OK · Impressão/exportação em PDF gerou arquivo válido (273.067 bytes) sem erro com a célula de IMAGEM · Imprimir / PDF · m6-246-1-imagem-r2.png
- 246.4 OK · =IMAGEM("http://exemplo.com/foto.png";"Foto sem HTTPS") aceitou a fórmula e manteve texto sem carregar http inseguro · D10 > =IMAGEM("http://...") · m6-246-1-imagem.png
- 246.5 OK · Inseriu imagem inventada do aparelho (foto-inventada-246.png) na planilha sem erros · Inserir > Imagem > foto-inventada-246.png · m6-246-5-imagem-aparelho-r2.png
- 246.6 OK · Ao abrir Teste-libreoffice-v0.6.245.ods, o aviso exibiu exatamente: ""Teste-libreoffice-v0.6.245" veio do arquivo .ods." · Abrir do Excel > .ods · m6-243-6-ods.png

## v0.6.247 · Gráficos novos do Excel

- 247.1 OK · Teste-excel-v0.6.249.xlsx abriu com as abas (Custos da safra, Caixa, Outros) e gráficos novos desenhados em SVG (incluindo Mapa de Árvore) · Abrir Teste-excel-v0.6.249.xlsx · m6-247-1-aba1.png
- 247.2 PARCIAL · Arquivo salvo pelo Vértice (33.231 bytes) converteu no LibreOffice sem erro (precisa Office real) · Arquivo > Salvar como Excel · m6-247-1-graficos.png
- 247.3 NÃO TESTADO · Criar Mapa de Árvore no Excel de verdade e fazer ida e volta (precisa Office real) · Excel > Mapa de Árvore > Vértice · sem print
- 247.4 PARCIAL · Opção Mapa de Árvore apareceu na janela de Inserir Gráfico, mas o clique automático acertou o título SVG do gráfico já existente sob o painel; inserção manual pendente · Custos da safra > Inserir > Gráfico > Mapa de Árvore · m6-247-1-aba1.png
- 247.5 NÃO TESTADO · Dois cliques no gráfico para mudar cor, título e rótulos não exercitado no script · Dois cliques no gráfico · sem print
- 247.6 OK · Inserir linha acima dos dados na aba Custos da safra manteve os 2 gráficos intactos · A1 > Inserir linha · m6-247-4-mapa-arvore-r2.png

## v0.6.249 · Planilha gigante: inserir linha sem travar

- 249.1 OK · Na planilha de 25 mil linhas, inserir linha acima da linha 5 deslocou Item_5 para A6 corretamente · giant-25k.xlsx > A5 > Página Inicial > Inserir > Linha acima · m6-251-1-sort25k.png
- 249.2 NÃO TESTADO · Rolagem simultânea enquanto a barra mostra "Inserindo..." não medida separadamente no script · Inserir linha > rolar · sem print
- 249.3 NÃO TESTADO · Digitar texto e Enter imediatamente sem esperar término não exercitado no script · Inserir linha > digitar texto · sem print
- 249.4 OK · Ctrl+Z restaurou A5=Item_5 em 826 ms sem travar · Inserir linha > Ctrl+Z · m6-251-1-sort25k.png
- 249.5 NÃO TESTADO · Duas inserções seguidas e exclusão + inserção em seguida não exercitadas no script · Inserir duas linhas seguidas · sem print
- 249.6 NÃO TESTADO · Fechar/trocar de página no meio e reabrir não exercitado no script · Fechar durante operação · sem print
- 249.7 OK · Célula D2 com fórmula de despejo =B2:B4*2 gerou 20, 40, 60; inserir linha acima manteve os três resultados em D3:D5 · D2: =B2:B4*2 > Inserir linha em A1 · m6-249-7-despejo-r2.png

## v0.6.251 · Planilha gigante, parte 2

- 251.1 OK · Na planilha de 25 mil linhas x 10 colunas, Dados > Classificar executou em ~1,98s sem erros de console · giant-25k.xlsx > B2 > Dados > Classificar > OK · m6-251-1-sort25k.png
- 251.2 PARCIAL · Copiar 5.000 linhas (A2:B5001) e colar em A5005 preencheu até A10004:B10004 (Item_5000 / 5000) com sucesso; colar do Excel de verdade não testado (precisa Office real) · Copiar 5k linhas > Ctrl+V · sem print
- 251.3 NÃO TESTADO · Excluir células deslocando para cima não exercitado no script · Excluir > Células > Deslocar para cima · sem print
- 251.4 NÃO TESTADO · Digitar número durante operação longa e desfazer em dois passos não exercitado no script · Digitar durante operação > Ctrl+Z · sem print
- 251.5 NÃO TESTADO · Ordenar pela setinha do filtro não exercitado no script · Filtro > Ordenar · sem print
- 251.6 NÃO TESTADO · Comparação de totais com o Excel de verdade (precisa Office real) · Excel > conferir totais · sem print

## v0.6.254 · Planilha gigante, parte 3

- 254.1 OK · Na planilha de 25 mil linhas x 10 colunas, seleção de 50 mil células (A2:J5001) com Ctrl+C concluiu em 1,02s sem erros · giant-25k.xlsx > A2:J5001 > Ctrl+C · m6-251-1-sort25k.png
- 254.2 OK · Delete nas 50 mil células seguido de Ctrl+Z restaurou A2=Item_2 sem erro · A2:J5001 > Delete > Ctrl+Z · m6-251-1-sort25k.png
- 254.3 OK · Escreveu =B2*2 em C2, selecionou C2:C5001 e usou Ctrl+D: preencheu todas as 5.000 linhas corretamente (C5001=10000) · C2: =B2*2 > C2:C5001 > Ctrl+D · sem print
- 254.4 OK · Seleção múltipla L2:L25 com Ctrl+Enter preencheu todas as células (L25=CE254) · L2:L25 > digitar CE254 > Ctrl+Enter · sem print
- 254.5 OK · Em lista de 6 linhas com 2 repetidas (Maçã e Pera), Dados > Remover Duplicados exibiu "2 linhas repetidas removidas; ficaram 3. Dá para desfazer." e deixou Item, Maçã, Pera, Uva · A1:A6 > Remover Duplicados · m6-254-5-remover-duplicados-r2.png
- 254.6 NÃO TESTADO · Clicar/digitar no meio de cada trabalho longo não exercitado no script · Interromper trabalho longo · sem print
- 254.7 NÃO TESTADO · Colar do Vértice no Excel de verdade (precisa Office real) · Ctrl+C > Excel > Ctrl+V · sem print

## v0.6.258 · Somar várias abas e contas que faltavam

- 258.1 OK · Criou 4 abas e usou =SOMA(Planilha1:Planilha3!B2) dando 60 (10+20+30); ao mudar Planilha2!B2 para 50, atualizou automaticamente para 90 · 4 abas > =SOMA(Planilha1:Planilha3!B2) > editar aba do meio · m6-258-1-3dsum.png
- 258.2 OK · Em planilha inventada com abas Jan, Fev, Mar e Total, digitar =SOMA(, clicar em Jan, Shift+clicar em Mar e B2) montou a fórmula 3D e calculou 60 · Total!B4: =SOMA( + Jan + Shift+Mar + B2) · m6-258-2-3d-r2.png
- 258.3 NÃO TESTADO · Arrastar aba para dentro/fora do intervalo e renomear/excluir ponta não exercitado no script · Arrastar aba · sem print
- 258.4 OK · Com Cálculo Iterativo desligado, =C1+1 em C1 avisou "Conta circular: C1 depende dela mesma, então fica 0" e Fórmulas > Cálculo Iterativo abriu janela com máximo de vezes e tolerância · C1==C1+1 > Fórmulas > Cálculo Iterativo · m6-258-4-iterativo.png
- 258.5 OK · mar/2026 virou 01/03/2026, 15 de março virou 15/03/2026 e R-2026 permaneceu texto "R-2026" · Digitar mar/2026, 15 de março e R-2026 · m6-258-4-iterativo.png
- 258.6 PARCIAL · Salvou como .xlsx (5.111 bytes) e .ods (3.583 bytes) e converteu no LibreOffice sem erro (precisa Office real) · Arquivo > Salvar como Excel / ODS · m6-258-1-3d.png

## v0.6.259 · EMF e WMF, moldura, Excel antigo e LibreOffice

- 259.1 NÃO TESTADO · Colar figura como Metarquivo Avançado no Word/Excel de verdade (precisa Office real) · Office > Colar especial EMF > Vértice · sem print
- 259.2 NÃO TESTADO · Criar fluxo com formas no Excel de verdade salvo como .xls (precisa Office real) · Excel > .xls com formas > Vértice · sem print
- 259.3 OK · Criou arquivos inventados .ods e .xls com filtro ligado e linha 3 oculta (via openpyxl + LibreOffice) e ambos abriram no Vértice sem erro · Abrir filtro-inventado-259.ods e .xls · m6-259-3-filtro-xls-r2.png
- 259.4 OK · Teste-excel-antigo-v0.6.237.ods abriu a aba Regras (escala de cor, barras, ícones) sem erro · Abrir .ods > aba Regras · m6-237-3-ods-regras.png
- 259.5 NÃO TESTADO · Regra condicional de data "esta semana" / "este mês" não exercitada no script · Formatação Condicional > data · sem print
- 259.6 OK · Teste-word-desenho-antigo.docx abriu sem erros de console no Documento · Abrir do Word > Teste-word-desenho-antigo.docx · m6-259-6-moldura.png

## v0.6.260 · Tabela dinâmica, parte 4

- 260.1 OK · Na tabela dinâmica, Talhão > Item calculado com ='Talhão 1'+'Talhão 2' (nome Soma12) adicionou a linha no fim (A6=Soma12, B6=30665) e somou no total geral (B7=83615 = 52950+30665) · Talhão > Item calculado > ='Talhão 1'+'Talhão 2' · m6-260-1-item-calc.png
- 260.2 OK · Em Data > Filtrar por data ou valor > Filtro de data: "está entre" (nov/2026) deu 17.310, "Novembro" (mês de qualquer ano) deu 17.310 e "Este mês" (dez/2026) deu 8.935 · Data > Filtrar por data ou valor > Filtro de data · m6-260-2-filtro-data-r2.png
- 260.3 NÃO TESTADO · Inserir Mapa de Árvore ou Cascata ligado ao resumo e filtrar não exercitado no script · Resumo > Inserir gráfico · sem print
- 260.4 PARCIAL · Teste-tabela-dinamica-4.xlsx abriu no Vértice e salvou mantendo pivotTables no XML (precisa Office real) · Abrir Teste-tabela-dinamica-4.xlsx · m6-260-file.png
- 260.5 NÃO TESTADO · Item calculado no celular (390x844) não exercitado no script · Celular > painel dinâmica > Item calculado · sem print

## v0.6.261 · Planilha gigante, parte 4

- 261.1 OK · Planilha .xlsx gerada com 100.000 linhas x 10 colunas (1.000.010 células, 100.000 fórmulas, 5,3 MB) abriu em ~16,5s sem travar e exibiu o fim da lista (A100001=Item_1) · Abrir giant-100k.xlsx > ir para A100001 · m6-261-1-100k.png
- 261.2 OK · Editou a última linha (B5001=77777), aguardou salvar, voltou ao Início e reabriu a planilha: B5001 permaneceu 77777 · Fim da lista > B5001=77777 > fechar > reabrir · sem print
- 261.3 PARCIAL · Salvou a planilha de 100k linhas como Excel (5.561.208 bytes) em 2,5s sem erro (precisa Office real) · Arquivo > Salvar como Excel · m6-261-1-100k.png
- 261.4 OK · No modo celular (390x844, Chromium headless), a mesma planilha de 100.000 linhas (1.000.010 células) abriu com sucesso em ~15,5s sem travar · Viewport 390x844 > Abrir giant-100k.xlsx · m6-261-4-mob-100k.png
- 261.5 OK · Criou arquivo .xlsx inventado simulando outro sistema com data/hora (15/03/2026 14:30) e célula ISO t="d" (2026-08-20T09:45:00): abriu com dia e hora exatos (15/03/2026 14:30 e serial 46254,40625) sem deslocamento de fuso · Abrir data-iso-outro-sistema-261.xlsx · m6-261-5-data-iso-r2.png

## Defeitos encontrados (do mais grave para o mais leve)

Nenhum defeito confirmado (0 FALHA) na pasta 6 na v0.6.265 nos testes executados. Os itens marcados como PARCIAL ou NÃO TESTADO decorrem da ausência de Microsoft Excel/Word de verdade neste computador ou de fluxos interativos específicos que ficaram pendentes de conferência manual.

## Observações sobre os roteiros da pasta 6

- Vários itens pedem abertura e recálculo (F9) no Excel de verdade (2013/365) ou envio ao Google Planilhas (231.6, 233.6, 234.7, 237.4, 237.5, 238.1, 238.2, 239.5, 240.4, 242.5, 243.4, 244.3, 247.2, 247.3, 251.2, 251.6, 254.7, 258.6, 259.1, 259.2, 260.4, 261.3).
- O item 241.1 pede comparação de tempo com a v0.6.237 no ar, mas o ambiente de teste tem apenas a v0.6.265.
- O item 261.5 pede um arquivo com data gravada por outro sistema que não consta em `arquivos-de-teste/`.
