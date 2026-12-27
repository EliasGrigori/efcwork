Criado em 26/12/2026 08:28

# Resultado Pasta 6 · Planilha nova (v0.6.231 a v0.6.261) · Agente

- Versão testada: Vértice Docs v0.6.265 (cópia local sem login em http://127.0.0.1:8797/vertice/). A página foi recarregada e a versão "Vértice Docs v0.6.265" foi conferida no menu antes de cada roteiro.
- Aparelho: navegador sem tela (Chrome com Playwright) em PC 1366x800; janela estreita 390x844 quando o roteiro pede. Nenhum celular de verdade.
- Word e Excel: não há Microsoft Excel instalado. Os arquivos foram conferidos no LibreOffice e pelo conteúdo interno. Passos que pedem o Excel de verdade ficam PARCIAL.
- Dados usados: só textos e arquivos inventados.
- Resumo: 20 roteiros (v0.6.231 a v0.6.261), 143 itens. OK 93 · PARCIAL 31 · FALHA 6 · NÃO TESTADO 13.
- Por roteiro (OK / PARCIAL / FALHA / NÃO TESTADO): 231: 6/2/2/0 · 233: 6/2/0/2 · 234: 7/1/0/1 · 237: 4/1/0/1 · 238: 4/3/0/0 · 239: 6/1/0/0 · 240: 5/1/0/0 · 241: 3/3/0/0 · 242: 5/2/0/0 · 243: 6/0/0/1 · 244: 6/0/0/1 · 246: 5/0/2/0 · 247: 4/1/0/2 · 249: 7/1/0/0 · 251: 2/4/1/0 · 254: 4/3/0/1 · 258: 4/3/0/0 · 259: 3/1/0/3 · 260: 3/0/1/1 · 261: 3/2/0/0.
- Fechado em 26/12/2026. Todos os roteiros da pasta 6 estão abaixo.

## v0.6.231 · Excel, parte 3

231.1 OK · amostra-excel3.xlsx abre e o relatório diz "Minigráficos: 3 minigráficos". Na aba Janeiro aparecem os minigráficos em F2:F4 (F4 é de linha e usa Fevereiro!B2:E2, como está no arquivo) · Abrir do Excel, amostra-excel3.xlsx · p6-231-amostra.png
231.2 OK · Fevereiro, B2:E4, Inserir › Coluna: entram 3 minigráficos de coluna em F2:F4. A cor das colunas mudou para verde e o ponto alto ficou marcado em vermelho. Mudar B2 de 45 para 5 muda o desenho de F2. Copiar F2 e colar em F6: o arquivo salvo mostra o minigráfico em F6 com dados Fevereiro!B6:E6, ou seja, os dados andam junto (F6 fica vazio porque a linha 6 não tem números) · p6-231-minigrafico-faixa.png, p6-231-mudar-dado.png
231.3 FALHA · Aba Nomes: "Ana" em C2 e Ctrl+E em C3 preenche Bruno, Carla, Davi. E-mail em D (bruno.costa@exemplo.com...), sobrenome em F (Costa, Dias, Nunes) e só os números do código em G (98, 7, 33) saem certos. Iniciais em E2 = "AS": saiu BC, CD e AN; o certo para Davi Nunes seria DN · Aba Nomes, escrever o exemplo na linha 2 e Ctrl+E na linha 3 de cada coluna · p6-231-relampago-varios.png
231.4 OK · Consolidar Janeiro!A1:E4 e Fevereiro!A1:E4 na aba Resumo, com vínculo: Mamão 250, Acerola 85, Melão -5 (só em Janeiro), Banana 10 (só em Fevereiro), mesmo com as linhas em outra ordem. As fórmulas gravadas são SUM(Janeiro!B2,Fevereiro!B3) etc. Mudar Fevereiro B3 de 130 para 200 leva o Mamão do resumo a 320 · p6-231-consolidar-resultado.png, p6-231-consolidar-vinculo.png
231.5 OK · Janela de Inspeção com Janeiro!B2, Fevereiro!C3 e Nomes!A2: mostra 120, 128 e Ana Souza. Depois de mudar, mostra 999 e 7 · Fórmulas › Janela de Inspeção, escolher a célula, Adicionar · p6-231-inspecao-abas.png
231.6 PARCIAL · Salvar como Excel: o .xlsx guarda os minigráficos (sparklineGroups, tipo coluna, ponto alto, cor FF00AA00) e o LibreOffice abre e desenha os minigráficos de Janeiro e de Fevereiro. A Janela de Inspeção não fica gravada no arquivo (o Excel também não guarda isso no arquivo, até onde sei). Falta abrir no Excel de verdade · p6-231-libreoffice.png
231.7 OK · Inserir linha 3: os minigráficos descem para F2, F4, F5 com os dados certos. Excluir a linha 3: voltam para F2:F4. Inserir coluna antes de F: passam para G2:G4. Classificar de A a Z: as linhas mudam de ordem e cada minigráfico continua com os dados da sua linha. Imprimir: a prévia mostra os minigráficos. Excluir a aba Fevereiro: o minigráfico de Janeiro F4, que usava Fevereiro, some (os de F2 e F3 ficam) · p6-231-inserir-linha.png, p6-231-ordenar.png, p6-231-imprimir.png, p6-231-excluir-aba-dados.png
231.8 FALHA · Exemplo ambíguo: "a" em H2 e Ctrl+E em H3. Saiu b, c, a (letra inicial minúscula), e para Davi Nunes saiu "a" em vez de "d". O app não explicou nada e inventou um valor · Aba Nomes, H2 = a, H3, Ctrl+E · p6-231-relampago-ambiguo.png
231.9 PARCIAL · Janela estreita 390x844: a janela Consolidar cabe (366x630) e os botões têm 44 px de altura; a Janela de Inspeção também (Adicionar 107x44, Fechar 44x44). O Preenchimento Relâmpago pelo botão funcionou (Bruno, Davi). Não consegui abrir a janela de Minigráficos no celular: os botões Linha, Coluna e Ganhos/Perdas ficam fora da parte visível da faixa e não achei como chegar neles em 2 tentativas · p6-231-celular-inserir.png, p6-231-celular-consolidar.png
231.10 OK · Revisão total: ao passar pelo Início, abrir arquivo, abas, faixa, salvar como Excel e imprimir, nada mais quebrou. Erros de página: nenhum

## v0.6.233 · Tabela dinâmica, parte 2

233.1 OK · amostra-dinamica.xlsx, aba Colheitas, Inserir › Tabela dinâmica: cria a aba Dinâmica 1. Talhão em Linhas e Peso (kg) em Valores: Talhão 1 11.760, Talhão 2 18.905, Talhão 3 11.410, Talhão 4 10.875, total 52.950 · p6-233-talhao-peso.png
233.2 OK · Três pontos › Campo calculado, Caixas = 'Peso (kg)' / 20: 588,00; 945,25; 570,50; 543,75; total 2.647,50, como o roteiro pede. Campo que não existe: OK fica desligado e a janela diz "Não existe o campo 'Naoexiste'". Parêntese faltando: "Falta fechar um parêntese". Dividir por zero: aceita e mostra #DIV/0! em todas as linhas · p6-233-caixas.png, p6-233-campo-errado.png, p6-233-campo-paren.png, p6-233-campo-zero.png
233.3 OK · Três pontos › Mais uma nesta aba, em A10, com Produto e Peso (kg). Clicar em A2 mostra no painel Talhão, Peso e Caixas; clicar em A11 mostra Produto e Peso. Marcar Data na primeira: não entra e avisa "O resumo passaria por cima de outra tabela dinâmica desta aba..." · p6-233-duas.png, p6-233-data-primeira.png
233.4 OK · Linha do tempo na segunda (A11), clique em nov: a segunda fica com total 17.310 e a primeira continua 52.950. Shift+clique em dez: "nov a dez 2026", total 26.245. Os passos Anos, Trimestres, Meses e Dias trocam (Dias mostra 26 períodos) · p6-233-linha-tempo-nov.png
233.5 OK · Na segunda: Segmentação de Dados de Produto, clique em Acerola deixa só Acerola 3.820 (com novembro). Gráfico inserido a partir do resumo. Estilo abre Claro, Forte, Sem cor, Linhas em faixas. Lixeira do painel exclui a segunda e tira a linha do tempo e a segmentação dela; a primeira fica; Ctrl+Z traz tudo de volta, com novembro · p6-233-segmentacao-acerola.png, p6-233-estilo-forte.png, p6-233-excluir-segunda.png
233.6 PARCIAL · Salvar como Excel: o .xlsx tem 2 tabelas dinâmicas, o campo calculado Caixas com a fórmula 'Peso (kg)' /20, a linha do tempo (timelineCache com novembro de 2026) e a segmentação de Produto. O LibreOffice abre sem pedir conserto e mostra as duas tabelas, o gráfico e a linha do tempo. Falta abrir no Excel de verdade, que é o mais importante deste roteiro · p6-233-libreoffice.png
233.7 PARCIAL · Extras: inserir linha 8 (entre as duas) empurra a segunda para baixo e os valores continuam certos; Ctrl+Z volta. Duplicar a aba Dinâmica 1: a cópia traz as duas tabelas, mas a linha do tempo e a segmentação não vêm, e o filtro de novembro se perde (a segunda volta a 52.950). Ctrl+Z em cada passo voltou certo · p6-233-inserir-linha.png, p6-233-copia-aba.png
233.8 NÃO TESTADO · Celular: não deu tempo de repetir três pontos, janela da conta e linha do tempo em 390x844.
233.9 NÃO TESTADO · Arquivo do Excel com linha do tempo ligada a duas tabelas: não há esse arquivo nos arquivos de teste.
233.10 OK · Revisão total: abrir, faixa, abas e salvar funcionaram; nenhum erro de página.

## v0.6.234 · Tabela dinâmica, parte 3

234.1 OK · amostra-dinamica.xlsx, tabela dinâmica com Talhão em Linhas e Peso em Valores; menu do campo Talhão › Filtrar por nome ou valor › 10 maiores, trocando 10 por 2: ficam Talhão 1 (11.760) e Talhão 2 (18.905), total 30.665 · p6-234-2-maiores.png
234.2 OK · Filtro de valor "está entre" 12.000 e 20.000: só o Talhão 2 (18.905). Depois, filtro de rótulo "termina com *3": fica só o Talhão 3, ou seja, o filtro de rótulo tirou o de valor (um filtro por campo) · p6-234-valor-entre.png
234.3 OK · Filtro de rótulo: "TALHÃO ?" (maiúsculas) mostra os 4 talhões; "talhão 1" mostra só Talhão 1; "contém ?lhão 4" mostra só Talhão 4. Filtro que não deixa nenhum item ("Banana"): fica só a linha Total geral, sem erro · p6-234-rotulo.png, p6-234-rotulo-nenhum.png
234.4 OK · Agrupar os itens: Talhão 1 e Talhão 2 como "Baixada": Baixada 30.665 (Talhão 3 e Talhão 4 aparecem cada um como grupo com o próprio nome, como no Excel). Menu de "Talhão (grupos)" › Mudar os grupos › lixeira "Desfazer o grupo Baixada": volta aos 4 talhões · p6-234-agrupar.png, p6-234-mudar-grupos.png, p6-234-desfazer-grupo.png
234.5 OK · Peso (kg) em Linhas, Agrupar em faixas de 300 (começa em 100, termina em 1.000): 100-399, 400-699 e 700-1.000. Com Contagem de Talhão em Valores: 30, 35 e 31, total 96 registros · p6-234-faixas-contagem.png
234.6 OK · Duas tabelas na aba (A1 e A10). Segmentação de Produto na primeira; dois cliques no título › Conexões: marcar também "Dinâmica 1!A10 (Produto)". Clique em Acerola: a primeira filtra (total 16.595) e a segunda também (só Acerola 16.595). Um Ctrl+Z volta as duas (52.950 e 52.950) · p6-234-conexoes.png, p6-234-conexao-acerola.png
234.7 PARCIAL · Teste-tabela-dinamica-v0.6.234.xlsx abre no Vértice com as abas Conexoes, Grupos, Faixas, 2 maiores, Valor e Rotulo, e os filtros, grupos (Baixada 30.665, Serra 22.285), faixas (<200, 200-549, 550-900, >900, total 96) e 2 maiores (30.665) aparecem certos. O arquivo salvo pelo Vértice com a segmentação ligada às duas tabelas guarda a ligação (slicerCache com as duas tabelas). O LibreOffice abre os arquivos. Falta abrir no Excel de verdade e testar Atualizar lá · p6-234-arquivo-teste.png
234.8 NÃO TESTADO · Celular (menus com 44 px): não deu tempo nesta rodada.
234.9 OK · Revisão total: nada mais quebrou ao abrir, montar tabelas dinâmicas e salvar; nenhum erro de página.

## v0.6.237 · Excel antigo completo

237.1 OK · amostra-antigos2.xls e Teste-excel-antigo-v0.6.237.ods abrem com as abas Dados, Listas, Regras e Gráficos. O relatório diz "Gráficos: 7 gráficos" nos dois, e os 7 aparecem desenhados na aba Gráficos (colunas, barras 100%, linha, pizza, rosca, área e dispersão). As 2 imagens aparecem na aba Dados, com as cores das células. Em E2 aparece a dica da lista (Situação: Aberto, Fechado ou Em análise). Escrever mais de 12 letras em A2 dá o aviso "Este valor não está de acordo com a regra de validação desta célula" · p6-237-xls-Gráficos.png, p6-237-xls-graficos-baixo.png, p6-237-xls-Dados.png, p6-237-xls-E2.png, p6-237-xls-aviso-A2.png, p6-237-ods-Dados.png
237.2 OK · Mudar Dados!B2 de 120 para 240: a coluna de Jan do gráfico "Colheita por mês" sobe para 240 e a linha também · p6-237-grafico-depois-mudar.png
237.3 OK · No .ods, a aba Regras mostra escala de cor (coluna A), barras de dados (B), setas (C), 3 maiores em negrito (D), repetidos (E) e acima da média em azul (F). No .xls, a aba Regras vem sem essas cores, e o relatório avisa "Regras de formatação condicional que não vieram (3)"; isso está nos limites conhecidos do roteiro (escalas, barras e ícones guardados no .xls) · p6-237-ods-Regras.png, p6-237-xls-Regras.png, p6-237-xls-relatorio.png
237.4 PARCIAL · Salvar como Excel: os dois .xlsx têm 7 gráficos e 2 imagens; o do .ods guarda a formatação condicional da aba Regras. O LibreOffice abre e mostra os gráficos, com Jan do Mamão em 240. Falta abrir no Excel de verdade · p6-237-libreoffice.png
237.5 NÃO TESTADO · .xls antigo de verdade com gráfico e figura: amostra-antigos.xls não tem gráfico nem figura, e os .xls de teste foram gerados aqui (metadados de openpyxl), não por um Excel antigo.
237.6 OK · Revisão total: nada mais quebrou; nenhum erro de página.

## v0.6.238 · Funções do Excel que faltavam

238.1 PARCIAL · =PGTO(1,2%;48;-180000) dá 4954,96. Na aba Funções do Teste-excel-v0.6.241.xlsx: PGTO R$ 4.954,96, PGTOJURACUM -R$ 23.615,41, TIR 8,23%, inclinação 2,4, normal 0,841344746, converter 16,09344, LAMBDA 42, DEC2HEX FF. Falta abrir no Excel de verdade e apertar F9 · p6-238-funcoes.png
238.2 PARCIAL · Digitei 20 contas numa planilha em branco e comparei com o que o Excel dá: PGTO com argumento vazio =PGTO(1%;12;;1000) dá -78,85; PGTO com texto dá #VALOR!; MÉDIA de faixa vazia dá #DIV/0!; DESVPAD e DESVPAD.A dão 2,138; TIR 0,0823; CONVERTER 16,09344; DECABIN 1010; ARRED(2,5;0) 3; TEXTO 50%; DATADIF 14; DIA.DA.SEMANA 7; SOMA(1;) 1; SE(1;2) 2; RAIZ(-1) #NÚM!; LOG 100 = 2; POTÊNCIA 1024. PERCENTIL com faixa dá 2,5. =PERCENTIL(1;2;3;4;0,5), com números soltos em vez de faixa, deixa a célula vazia, sem erro e sem guardar a conta (o Excel daria #VALOR!). Não comparei no Excel de verdade · p6-238-funcoes-digitadas.png, p6-238-percentil.png
238.3 OK · Fórmulas › Definir Nome, "Dobro = LAMBDA(x;x*2)": o aviso diz "Dobro virou uma função sua". =Dobro(21) dá 42 e =Dobro(Dobro(5)) dá 20. O Gerenciador de Nomes mostra Dobro = LAMBDA(x;x*2) · p6-238-lambda.png
238.4 OK · Na aba Dinâmica 1, =INFODADOSTABELADINÂMICA("Peso (kg)";A3;"Talhão";"Talhão 2") dá 18905 e com só o nome do campo dá 52950 (total). Depois de mudar Colheitas E3 para 1000 e Atualizar, passam a 18955 e 53000. Escrita de outra aba com Dinâmica 1!A3, o app recusa ("O sinal ! não é usado em contas"), mesmo a ajuda aceitando nome de aba em outras funções; pela ajuda, a referência é uma célula da tabela dinâmica · p6-238-infodados.png, p6-238-infodados-digitando.png
238.5 PARCIAL · Documento: cursor numa célula de uma tabela 2x2, Inserir › Tabela 2x2 entra dentro da célula; numa outra célula, Tabelas Rápidas › Calendário de dezembro também entra. Salvar como Word: o .docx tem 3 tabelas, 2 delas dentro de células, e o LibreOffice mostra igual. As letras dos dias da semana do calendário quebram uma por linha, no Vértice e no LibreOffice. Falta abrir no Word de verdade · p6-238-doc-rapida-dentro.png, p6-238-libreoffice.png
238.6 OK · =PROCX( em T2 e em AB2 (perto da borda direita): a caixa de ajuda (460x195) aparece inteira, deslocada para a esquerda · p6-238-ajuda-borda.png, p6-238-ajuda-borda-direita.png
238.7 OK · Revisão total: nada mais quebrou; nenhum erro de página.

## v0.6.239 · Teste de Hipóteses e Planilha de Previsão

Testado no PC, janela 1366x800, e janela estreita 390x844 (celular emulado). Arquivo salvo conferido no LibreOffice, não no Excel de verdade. Antes de cada item, a pasta foi desprotegida com a senha de teste do arquivo de apoio.

239.1 OK · Aba Hipóteses: Dados › Teste de Hipóteses › Atingir Meta, Resultado B6, Precisa dar 20000, Mudando B1. Aviso: "B1 passou a valer 39,33333333". B1 fica R$ 39,33 e B6 R$ 20.000,00. Ctrl+Z volta B1 a R$ 32,00 e B6 a R$ 9.000,00 · p6-239-atingir-resultado.png
239.2 OK · Mudar B3 de 18.000 para 19.000 recalcula D1:G4 sozinha (D1 passa de R$ 9.000,00 para R$ 8.000,00). Tabela nova de uma entrada: B8 =B6, A9:A11 com 1000, 1500 e 2000, área A8:B11, coluna da esquerda entra em B2. Resultado B9:B11 = R$ 0,00, R$ 9.000,00 e R$ 18.000,00. Com a conta em A8, a janela explica "falta em B8" e não deixa calcular · p6-239-tabela-uma.png
239.3 OK · Gerenciador de Cenários: Mostrar Safra boa dá B1 R$ 30,00, B2 2500, lucro R$ 22.000,00. Safra ruim dá B1 R$ 40,00, B2 600, lucro -R$ 2.400,00. Resumo com resultado B6 cria a aba "Resumo do cenário": atuais R$ 9.000,00, Safra boa R$ 22.000,00, Safra ruim -R$ 2.400,00 · p6-239-cenarios.png, p6-239-resumo.png
239.4 OK · Aba Colheita, B5, Planilha de Previsão até 01/12/2026: cria a aba "Previsão 2" com 12 meses previstos (jan/26 a dez/26) e o gráfico "Previsão de Caixas" · p6-239-previsao-grafico.png
239.5 PARCIAL · Salvar como Excel: o arquivo guarda os cenários Safra boa e Safra ruim, a tabela de duas entradas (E2:G4) e a de uma entrada (B9:B11) como tabela de dados, e o gráfico da previsão. O LibreOffice abre sem pedir reparo e mostra os cenários nos valores e o gráfico. No LibreOffice, o eixo do gráfico da previsão aparece com números de série (44927...) em vez dos meses; no Vértice os meses aparecem. Falta abrir no Excel de verdade · p6-239-previsao-grafico.png
239.6 OK · Janela estreita 390x844: Atingir Meta (366x368), Tabela de Dados (366x397), Gerenciador de Cenários (366x274) e Planilha de Previsão (366x495) cabem na tela; botões com 44 px de altura · p6-239-cel-atingir.png, p6-239-cel-tabela.png, p6-239-cel-cenarios.png, p6-239-cel-previsao.png
Outros · Atingir Meta sem resposta: A13 =A14*A14, pedir -5 mudando A14. O app diz "A14 passou a valer 0" e deixa 0, sem avisar que não achou o valor (0*0 = 0, não -5). Mudando numa célula com fórmula (B5): recusa e explica "B5 tem fórmula. Escolha uma célula com um número digitado". Linha inserida no meio da tabela D1:G4: mudar o custo fixo continua recalculando a tabela. Cenário depois de excluir a linha 1: o cenário passa a mostrar só B1 = 2500 e, ao mostrar, põe 2500 em Caixas; Receita e Lucro ficam #REF!, como esperado pela exclusão · p6-239-atingir-formula.png, p6-239-cenario-linha-excluida.png
239.7 OK · Revisão total: nenhum erro de página.

## v0.6.240 · Proteção da planilha

PC, janela 1366x800. Arquivo conferido por dentro (XML) e no LibreOffice não foi preciso. Sem Excel de verdade.

240.1 OK · Arquivo de apoio ainda com a pasta protegida: Nova aba avisa "A pasta de trabalho está protegida: não dá para criar, excluir, renomear, mover, copiar nem esconder abas. Para mexer: Revisão › Proteger Pasta de Trabalho". No menu da aba, Renomear, Mover ou Copiar e Inserir ficam desativados com o motivo "A pasta de trabalho está protegida". Desproteger com a senha de teste do arquivo: "Pasta de trabalho desprotegida", e Nova aba passa a criar Planilha6 · p6-240-menu-aba.png, p6-240-aba-bloqueada.png
240.2 OK · Aba Protegida: B2 aceita "livre". B6 abre "Desbloquear intervalo" e, com a senha de teste, o texto digitado entra. B10 não deixa e avisa "Esta célula está protegida. Para mexer, desproteja a aba em Revisão › Proteger planilha" · p6-240-b6-senha.png, p6-240-intervalos.png
240.3 OK · Depois de liberar B6, salvei como Excel e abri o arquivo de novo: escrever em B6 volta a pedir a senha · p6-240-reaberto.png
240.4 PARCIAL · Protegi uma planilha nova no Vértice com a senha de teste e salvei como Excel: o arquivo tem workbookProtection com SHA-512, 100000 voltas e lockStructure. O arquivo de apoio, protegido fora do Vértice, abre aqui protegido e a senha de teste desprotege; ao salvar, a proteção da pasta e os intervalos Livre (B2:B4) e Com_senha (B6:B8) voltam iguais, com o mesmo hash. Falta abrir no Excel de verdade · sem print
240.5 OK · Logo depois de proteger, Ctrl+Z não tira a proteção: o aviso diz "O desfazer foi limpo", e Nova aba continua recusada · p6-240-undo-proteger.png
Outros · Colar só na área livre (B2:B3) entra. Colar de B2 até B6, pegando área livre e área com senha, não cola nada e avisa que a célula está protegida. Preencher para baixo de B4 até B7 também não preenche nada e avisa. Senha com acento e espaço ("ação teste"): a mesma senha sem acento é recusada ("Senha incorreta") e a certa desprotege · p6-240-colar.png, p6-240-preencher.png
240.6 OK · Revisão total: nenhum erro de página.

## v0.6.241 · Planilha gigante sem travar

PC, janela 1366x800. Planilha gerada por mim com 30.000 linhas de dados inventados (aba Dados) e fórmulas na aba Resumo.

241.1 PARCIAL · Abrir o arquivo de 30 mil linhas levou cerca de 3 s depois do relatório de importação (a medição inteira, com as esperas fixas do roteiro de teste, deu 7,9 s). Inserir linha no meio: cerca de 0,2 s. Ctrl+Z: quase imediato. Excluir linha: cerca de 0,2 s. Salvar como Excel: cerca de 0,4 a 0,8 s. Não comparei com a v0.6.237: ela não está na cópia local usada neste teste, e as outras portas e o site real não são deste teste · sem print
241.2 PARCIAL · Depois de excluir a linha 2 (Caixas 2, Acerola), a soma passou de 765.000 para 764.998, SOMASE de Mamão ficou 255.000 e PROCV de Talhão 3 ficou 3, coerentes. As fórmulas da outra aba acompanharam o intervalo (C2:C29999 no arquivo salvo). Não conferi no Excel · sem print
241.3 OK · Inserir linha 15000 deixa A15000 vazia; Ctrl+Z volta "Talhao 20"; Ctrl+Y refaz a linha vazia. Mudar C15002 para 99 e Ctrl+Z volta o valor anterior (1) · sem print
241.4 PARCIAL · Durante e logo depois de salvar, a tela respondeu à rolagem. O arquivo salvo tem as 30.000 linhas, H1 "antes" e a fórmula da soma. O salvamento termina em menos de 1 s, então não deu para digitar no meio dele com segurança · sem print
241.5 OK · G1 =C5. Excluir a linha 5: G1 vira #REF! e aparece "1 fórmula passou a mostrar #REF! (apontavam para o que foi excluído). Ctrl+Z desfaz" · p6-241-ref.png
241.6 OK · Revisão total: nenhum erro de página.

## v0.6.242 · Proteção completa

PC, janela 1366x800. Arquivo de apoio Teste-excel-v0.6.245.xlsx, aberto sem pedir senha. Sem Excel de verdade.

242.1 OK · Aba Protegida: B3 aceita 150. B4 não aceita e avisa "Esta célula está protegida. Para mexer, desproteja a aba em Revisão › Proteger planilha" · p6-242-b4.png
242.2 PARCIAL · Mudar a cor de A3 deixa. Inserir linha 6 deixa. Filtro deixa ("Use a seta de cada título para escolher o que aparece"). Excluir linha: "Esta aba está protegida e não deixa excluir linhas". Inserir coluna: "Esta aba está protegida e não deixa inserir colunas". Classificar de Z a A na faixa A3:B8: a ordem não muda, mas o aviso diz "6 linhas em ordem. Dá para desfazer", sem dizer que a proteção impediu · p6-242-acoes.png, p6-242-classificar-za.png
242.3 OK · Desproteger pede a senha da aba. Senha errada: "Senha incorreta" e continua protegida. Senha de teste: "Aba desprotegida", e B4 passa a aceitar 40 · p6-242-senha-errada.png, p6-242-desprotegida.png
242.4 OK · Aba livre, Proteger Planilha, senha "teste" e repetição "outra": aparece "As duas senhas estão diferentes" e o botão "Proteger a aba" fica desativado. A janela mostra a lista "O que continua permitido (3 de 15)" · p6-242-senhas-diferentes.png
242.5 PARCIAL · Protegi uma aba no Vértice com a senha de teste e salvei como Excel: o arquivo tem sheetProtection com SHA-512 e 100000 voltas, e autoFilter liberado. Falta abrir no Excel de verdade, e o contrário · sem print
242.6 OK · Colei "10", tab, "=A1+1" a partir da área de transferência: A1 fica 10 e B1 fica 11 · p6-242-colar.png
Outros · Ctrl+Z e Ctrl+Y logo depois de proteger não tiram a proteção: o aviso diz que o desfazer foi limpo, e A2 e A3 continuam bloqueadas · sem print
242.7 OK · Revisão total: nenhum erro de página.

## v0.6.243 · Salvar como .ods

PC, janela 1366x800. Conferido no LibreOffice. Google Planilhas não foi usado.

243.1 OK · Planilha inventada com contas, cores, bordas, moeda, data, mesclada, filtro, formatação condicional e gráfico. Arquivo › Salvar como .ods baixa fmt243.ods. O arquivo tem a mesclada, o filtro, a regra condicional, a moeda e o gráfico · p6-243-original.png
243.2 OK · No LibreOffice: valores, moeda R$, cores, escala de cores, mesclada e gráfico de colunas aparecem. As colunas Total e Data mostram ### porque já estavam estreitas no Vértice; ao reabrir, os valores estão certos · p6-243-libreoffice.png
243.3 OK · O mesmo .ods aberto no Vértice volta com os valores, moeda, datas, mesclada, regra de cores e gráfico · p6-243-ods-reaberto.png
243.4 NÃO TESTADO · Não tenho acesso ao Google Planilhas neste teste.
243.5 OK · Planilha com 7 minigráficos, Salvar como .ods: "Pronto: 231.ods. O .ods não leva igual: minigráfico (7)" · p6-243-minigrafico.png
243.6 OK · Teste-libreoffice-v0.6.245.ods no Vértice: soma das caixas 735 e total R$ 25.387,00. No LibreOffice, os mesmos números. O aviso diz que o arquivo é do LibreOffice (.ods) · p6-243-apoio.png
243.7 OK · Revisão total: nenhum erro de página.

## v0.6.244 · Funções do Microsoft 365 e Financeira

PC, janela 1366x800. Arquivo de apoio Teste-excel-v0.6.245.xlsx. Sem Excel 365.

244.1 OK · Aba Funções 365: AGRUPARPOR dá Acerola 10, Mamão 25, total 35. PIVOTAR, REGEXEXTRACT (7, 18, 9, 40, 2, 11), REGEXREPLACE "A do T12", REGEXTEST VERDADEIRO, acento "Mamão" e PORCENTAGEMDE 42,9% aparecem. Nenhum #NOME? · p6-244-funcoes.png
244.2 OK · D2 de 10 para 20: Mamão passa a 35, total 45, Packing/fev 20, e PORCENTAGEMDE passa a 55,6% · p6-244-mudou.png
244.3 NÃO TESTADO · Não há Excel 365 neste computador para apertar F9.
244.4 OK · =agrup mostra a sugestão AGRUPARPOR. =AGRUPARPOR(B2:B7;D2:D7;SOMA), com SOMA sem parênteses, é aceita: Acerola 10, Mamão 25, total 35 · p6-244-agrup.png, p6-244-soma-sem-parenteses.png
244.5 OK · Fórmulas › Financeira abre a lista com PGTO, TIR, VPL e as outras funções financeiras · p6-244-financeira.png
244.6 OK · =ÚNICO(B2:B7) em L10 derrama até L11. Escrever "ocupado" em L11 faz L10 virar #DESPEJAR!. Apagar L11 devolve Mamão e Acerola · p6-244-despejar.png
Outros · REGEXTEST com padrão errado "[" dá #VALOR! · sem print
244.7 OK · Revisão total: nenhum erro de página.

## v0.6.246 · Foto da função IMAGEM e limpeza de defeitos

PC, janela 1366x800. Arquivo de apoio Teste-excel-v0.6.249.xlsx. A internet da caixa respondeu ao endereço da foto (HTTP 200).

246.1 OK · Aba Outros: B5 mostra a paisagem · p6-246-foto.png
246.2 OK · Altura da linha 5 para 140 px e largura da coluna B para 220 px: a foto cresce junto. =B5 em D5 mostra a mesma foto · p6-246-maior.png, p6-246-copia.png
246.3 FALHA · Arquivo › Exportar PDF › Baixar PDF: o PDF sai sem a foto; no lugar dela aparece o texto "Paisagem de teste" · p6-246-pdf.png
246.4 FALHA · =IMAGEM("http://www.gstatic.com/webp/gallery/1.jpg";"sem s") mostra #VALOR!, não o texto da descrição · p6-246-http.png
246.5 OK · Inseri a foto do aparelho, girei 90° à direita e puxei a alça: o contorno e a alça ficam em cima da imagem girada, durante e depois de puxar · p6-246-girada.png, p6-246-puxando.png, p6-246-puxada.png
246.6 OK · Abrir Teste-libreoffice-v0.6.245.ods: o aviso diz "O arquivo é do LibreOffice (.ods): aqui ele vira uma planilha do Vértice" · p6-243-apoio.png
246.7 OK · Revisão total: nenhum erro de página.

## v0.6.247 · Gráficos novos do Excel

PC, janela 1366x800. Arquivo de apoio Teste-excel-v0.6.249.xlsx. Sem Excel de verdade.

247.1 OK · As três primeiras abas mostram os sete gráficos desenhados: Mapa de Árvore e Explosão Solar (Custos da safra), Histograma, Caixa Estreita e Pareto (Pesos), Cascata e Funil (Caixa). O relatório de abertura conta 7 gráficos · p6-247-custos.png, p6-247-pesos.png, p6-247-pesos-baixo.png, p6-247-caixa.png
247.2 NÃO TESTADO · Não há Excel de verdade neste computador.
247.3 NÃO TESTADO · Depende de criar o gráfico no Excel de verdade.
247.4 OK · Aba Custos da safra, A1:D10, Inserir › Gráfico › Mapa de Árvore › Inserir: "Gráfico inserido". O arquivo salvo passa de 7 para 8 gráficos. O novo ficou em cima do Mapa de Árvore que já existia · p6-247-inserido-12.png
247.5 PARCIAL · Dois cliques no Mapa de Árvore abrem Formatar gráfico. Troquei o título para "Custos da safra" e o nome do grupo para "Nenhum": o título muda e os nomes dos grupos somem. Não consegui mudar a cor: o botão Cores abre o mesmo painel, sem uma paleta visível, e Semáforo não mudou as cores · p6-247-titulo-rotulos.png, p6-247-cores.png
247.6 OK · Inserir linha 1 acima dos dados: o Mapa de Árvore continua com os mesmos grupos e tamanhos · p6-247-linha-acima.png
247.7 OK · Revisão total: nenhum erro de página.

## v0.6.249 · Planilha gigante: inserir linha sem travar

PC, janela 1366x800. Planilha inventada com 30.000 linhas e contas (g30.xlsx).

249.1 OK · Atalho Ctrl+Shift+= na linha 100: a linha 100 fica vazia e "Talhao 20" desce para 101, com a conta 550 junto. Página Inicial › Inserir › Inserir linha acima na linha 300: mesmo resultado. Menu do número da linha 695 › Inserir: a linha 695 fica vazia e "Talhao 15" desce para 696 · p6-249-atalho.png, p6-249-faixa.png, p6-249-menu-numero.png
249.2 PARCIAL · A inserção nas 30 mil linhas termina em cerca de 0,2 s, e a barra de baixo não chegou a mostrar "Inserindo…". A rolagem logo depois anda normalmente · sem print
249.3 OK · Inserir a linha 500 e, sem esperar, digitar "linha nova" e Enter: o texto fica inteiro em A500, e "Talhao 19" desce para 501 · p6-249-digitar.png
249.4 OK · Ctrl+Z depois de inserir volta "Talhao 15" para 695; Ctrl+Z de novo não muda mais nada; Ctrl+Y refaz a linha vazia · sem print
249.5 OK · Duas inserções seguidas na linha 1200 deixam 1200 e 1201 vazias e "Talhao 20" em 1202. Excluir a linha 1300 ("Talhao 18") e inserir em seguida deixa 1300 vazia e "Talhao 19" em 1301 · p6-249-duas.png
249.6 OK · Inseri a linha 50, escrevi "marca" nela, salvei como Excel e abri de novo: A50 "marca" e A51 "Talhao 10" · sem print
249.7 OK · Aba Outros, conta que se espalha (C1 = 20, C2 = 40, C3 = 60). Inserir uma linha acima: os três resultados continuam 20, 40 e 60, uma linha abaixo · p6-249-espalha.png
249.8 OK · Revisão total: nenhum erro de página.

## v0.6.251 · Planilha gigante, parte 2

PC, janela 1366x800. Planilha inventada com 20.000 linhas e 10 colunas, a coluna J com =A+B.

251.1 PARCIAL · A1:J20001, Dados › Classificar › Pôr em ordem pela coluna A: "20000 linhas em ordem". Amostras de A2 até A20001 em ordem crescente, e J continua igual a A+B. A soma da coluna A na aba Resumo continua 100.199.333. A ordenação levou cerca de 2,5 s, e a barra de baixo não chegou a mostrar "Ordenando…" · p6-251-ordenado.png
251.2 PARCIAL · Copiar A2:J5001 (50.000 células): "Copiado: 50000 células". Colar em A20003 traz as 50.000, com A20003 igual a A2 e a última linha em 25002. Recortar 10 linhas coladas e colar em L2: a origem fica vazia e o destino recebe os valores. Colar 3.000 linhas de texto com tabulação, como viria de outra planilha: "Colar 6000 células", tudo entra. Não colei a partir do Excel de verdade · p6-251-colar.png
251.3 OK · C10:C12, Página Inicial › Excluir › Excluir Células › Deslocar células para cima: só a coluna C sobe (C10 passa a ter o antigo C13), e a coluna D não muda · p6-251-deslocar.png
251.4 PARCIAL · Durante a classificação, digitei 77 e Enter: o número não entrou em nenhuma célula conferida (a janela de classificar ainda estava fechando). Ctrl+Z depois desfaz a classificação e volta A2 ao valor original · sem print
251.5 FALHA · Filtro ligado, seta da coluna A › Z a A: o aviso diz "400 linhas em ordem". Só as linhas 2 a 401 ficam em ordem decrescente (9952 até 4); da linha 402 em diante a ordem antiga continua (8340, 1458...) · p6-251-filtro-ordem.png
251.6 PARCIAL · Os totais conferidos dentro do Vértice não mudam depois de ordenar. Não comparei com o Excel de verdade · sem print
251.7 OK · Revisão total: nenhum erro de página.

## v0.6.254 · Planilha gigante, parte 3

PC, janela 1366x800. Planilha inventada com 25.000 linhas e 10 colunas.

254.1 PARCIAL · A2:E10001 (50.000 células), Ctrl+C: "Copiado: 50000 células". A barra não mostrou "Copiando...". Colar em A25003: "Colar 50000 células", e o começo e o fim da cópia batem com o original · sem print
254.2 OK · Mesmas 50.000 células, Delete: a barra mostra "Apagando" e depois "Apagar 50000 células". A2 e E10001 ficam vazias, A10002 continua. Ctrl+Z volta tudo · sem print
254.3 PARCIAL · L2 =A2*2, L2:L25001, Ctrl+D: "Preencher para baixo", 25.000 células preenchidas e L25002 vazia. Não arrastei a alça · p6-254-preencher.png
254.4 OK · N2:N20001, digitei 7 e Ctrl+Enter: "Preencher 20000 células", N2 e N20001 ficam 7 · sem print
254.5 OK · Lista pequena com 8 frutas, 4 repetidas. O aviso diz "4 linhas repetidas serão removidas" e depois "4 linhas repetidas removidas; ficaram 4": uva, manga, caju, acerola · p6-254-duplicados.png
254.6 PARCIAL · As operações terminam em poucos segundos. Não consegui clicar no meio de cada uma para ver se terminam na hora · sem print
254.7 NÃO TESTADO · Não há Excel de verdade para colar nele.
254.8 OK · Revisão total: nenhum erro de página.

## v0.6.258 · Somar várias abas e contas que faltavam

PC, janela 1366x800. Abas inventadas Jan, Fev, Mar e Total, com B2 = 10, 20 e 30. Conferido no LibreOffice.

258.1 OK · Na aba Total, =SOMA(Jan:Mar!B2) dá 60. Mudar Fev B2 de 20 para 25 faz o total virar 65 · p6-258-soma.png
258.2 PARCIAL · Digitei =SOMA(, cliquei na aba Jan, fui a B2 e tentei Shift+clique na aba Mar. A conta não se montou e A6 ficou vazia. Pode ser limite do teste automático com o Shift; não confirmei à mão · p6-258-apontar.png
258.3 PARCIAL · Renomear a aba da ponta Mar para Marco: o total continua 60, a fórmula acompanhou o nome. Excluir a aba da ponta: o total passa a 30 (Jan + Fev), sem #REF!. Não arrastei abas para dentro e para fora do intervalo, e não comparei com o Excel · p6-258-excluir-ponta.png
258.4 OK · Desligado, =A1+1 dá 0 e avisa "Conta circular: A1 depende dela mesma, então fica 0". Fórmulas › Cálculo Iterativo › Habilitar: =SE(A1<5;A1+1;A1) dá 5 · p6-258-iter-desligado.png, p6-258-iter-ligado.png
258.5 OK · mar/2026 vira mar/26 e ANO dá 2026. "15 de março" vira 15/mar e DIA dá 15. R-2026 continua texto (ÉNÚM dá FALSO) · p6-258-datas.png
258.6 PARCIAL · Salvar como Excel e como .ods: os dois guardam a soma entre abas com valor 60, e a data. O LibreOffice abre os dois com 60 e Mar/26. Falta o Excel de verdade · sem print
258.7 OK · Revisão total: nenhum erro de página.

## v0.6.259 · EMF e WMF, moldura, Excel antigo e LibreOffice

PC, janela 1366x800. Sem Word nem Excel de verdade.

259.1 NÃO TESTADO · Não há Word nem Excel de verdade para colar uma figura como metarquivo avançado.
259.2 PARCIAL · Teste-excel-antigo-v0.6.237.xls: as formas aparecem (retângulo vermelho e retângulo verde com círculo e quadrado). Não há seta nem forma girada nesse arquivo, e ele foi gerado por openpyxl, não por um fluxo feito no Excel · p6-259-xls.png
259.3 NÃO TESTADO · Os arquivos .xls e .ods de apoio não têm filtro ligado com linhas escondidas.
259.4 OK · Teste-excel-antigo-v0.6.237.ods, aba Regras: escala de cor, barras de dados e setas de ícones aparecem · p6-259-ods-Regras.png
259.5 NÃO TESTADO · Os arquivos de apoio não têm regra de data "esta semana" ou "este mês".
259.6 OK · Teste-word-desenho-antigo.docx: a caixa "Aviso da colheita" fica à direita e o texto do convite passa ao lado dela, sem cobrir · p6-259-docx.png
259.7 OK · Revisão total: nenhum erro de página.

## v0.6.260 · Tabela dinâmica, parte 4

PC, janela 1366x800, e janela estreita 390x844 no item do celular. Arquivo Teste-tabela-dinamica-4.xlsx. Sem Excel de verdade.

260.1 OK · Aba Item calculado, menu do campo Talhão › Item calculado › Novo item calculado: "Dois primeiros" = 'Talhão 1'+'Talhão 2'. A linha entra no fim (linha 8), antes do Total geral, com 9.630, 9.830, 11.205 e total 30.665, igual à "Área do poço" que já vinha no arquivo. O Total geral passa a 114.280, que é 83.615 + 30.665, ou seja, soma o item novo. Ctrl+Z tira o item e devolve o Total geral · p6-260-novo.png
260.2 OK · Aba Filtro de data, seta de Data (mês) › Filtrar por data ou valor › Filtro de data. "Está entre" 15/10/2026 e 15/11/2026 dá total 19.505, igual à soma dos dados. Outubro (mês de qualquer ano) dá 26.705. "Este mês", em 26/12/2026, mostra dez com 8.935. Os três batem com a planilha Colheitas · p6-260-entre.png, p6-260-este-mes.png
260.3 FALHA · Aba Gráfico ligado, resumo escolhido, painel › Gráfico › Cascata › Inserir: a cascata aparece com Talhão 1 a 4 (11,76 mil a 10,88 mil). Ao filtrar Talhão e deixar só Talhão 1 e 2, o resumo fica 11.760 + 18.905 = 30.665 e a cascata acompanha, só com esses dois. O Mapa de Árvore que já estava ligado, porém, passa a desenhar um bloco "Total geral" junto com Talhão 1 e Talhão 2, como se o total fosse um talhão · p6-260-cascata.png, p6-260-cascata-filtrada.png
260.4 NÃO TESTADO · Não há Excel de verdade para abrir o Teste-tabela-dinamica-4.xlsx e usar Atualizar.
260.5 OK · Janela estreita 390x844: o botão Campos abre o painel da tabela dinâmica. Menu do campo Talhão › Item calculado › Novo item calculado, "Dois primeiros", entra na linha 8 com 30.665, e o Total geral vai a 114.280, igual ao PC · p6-260-celular-painel.png, p6-260-celular-depois.png

## v0.6.261 · Planilha gigante, parte 4

PC, janela 1366x800, e janela estreita 390x844 no tempo do celular. Planilha inventada g100.xlsx: 100.000 linhas de dados e 10 colunas (1 cabeçalho + 100.000 linhas), coluna J = A+B, aba Resumo com SOMA de A, SOMA de J e CONT.VALORES. Conferido no LibreOffice. Sem Excel de verdade e sem celular de verdade.

261.1 OK · Abrir g100.xlsx: o relatório de abertura aparece em cerca de 3 s e a grade fica pronta cerca de 2 s depois, uns 5 s no total, sem a tela ficar presa. O fim da lista está lá: A100001 = 7466, J100001 = 10707, e A100002 vazia. Resumo: SOMA de A = 499.573.689, SOMA de J = 999.915.300, contagem = 100.000, iguais aos valores gerados · p6-261-aberta.png, p6-261-fim.png
261.2 OK · No fim, B100001 passa a 1234. J100001 recalcula de 10707 para 8700 (7466 + 1234), e a SOMA de J cai para 999.913.293. O rodapé diz "Salvo neste aparelho". Voltei ao início e reabri g100 pelos Recentes em 2,6 s: B100001 continua 1234, J100001 continua 8700 e os totais continuam certos · p6-261-reaberto.png
261.3 PARCIAL · Salvar como Excel levou cerca de 2,8 s. O arquivo salvo tem 100.001 linhas e 10 colunas, B100001 = 1234 e as fórmulas de J e do Resumo. O LibreOffice abre com 100.001 linhas, J100001 = 8700 e os totais 499.573.689, 999.913.293 e 100.000. Falta abrir no Excel de verdade · sem print
261.4 PARCIAL · Janela estreita 390x844 (emulação, não celular de verdade): relatório em 2,9 s, grade pronta em mais 1,7 s, uns 4,7 s no total. Ir a A100001 leva 0,3 s e mostra 7466; J100001 = 10707. Não usei um computador simples de verdade · p6-261-celular-fim.png
261.5 OK · Arquivo gravado pelo LibreOffice (.ods e .xlsx regravado por ele) com 26/12/2026 10:15, 15/03/2026, 01/01/2026 00:30 e 31/12/2026 23:45. Nos dois arquivos o dia e a hora aparecem iguais, sem mudar de dia nem de fuso · p6-261-datas-ods.png, p6-261-datas-xlsx.png

## Defeitos, do mais grave ao menos grave

1. 251.5 · Com o filtro ligado, a seta da coluna A › Z a A diz "400 linhas em ordem", mas só ordena as linhas 2 a 401. Da linha 402 em diante fica a ordem antiga. Numa planilha grande, a ordem sai errada sem aviso · p6-251-filtro-ordem.png
2. 246.3 · Exportar PDF perde a foto da função IMAGEM: no lugar dela sai o texto "Paisagem de teste" · p6-246-pdf.png
3. 260.3 · Ao filtrar a tabela dinâmica, a cascata nova acompanha, mas o Mapa de Árvore ligado passa a desenhar um bloco "Total geral" junto com os talhões que sobraram · p6-260-cascata-filtrada.png
4. 231.3 · Preenchimento Relâmpago: iniciais de "Davi Nunes" saem "AN" em vez de "DN" · sem print próprio
5. 231.8 · Preenchimento Relâmpago com exemplo ambíguo ("a"): inventa valores (b, c, a) e põe "a" onde seria "d", sem explicar · p6-231-relampago-ambiguo.png
6. 246.4 · =IMAGEM com endereço http mostra #VALOR! em vez do texto da descrição · p6-246-http.png

## Outros pontos vistos, menores

- 233.7 · Duplicar a aba da tabela dinâmica não leva a linha do tempo nem a segmentação, e o filtro de novembro se perde · p6-233-copia-aba.png
- 242.2 · Aba protegida: classificar de Z a A não muda a ordem, mas o aviso diz "6 linhas em ordem", sem dizer que a proteção impediu · p6-242-classificar-za.png
- 238.2 · =PERCENTIL(1;2;3;4;0,5), com números soltos, deixa a célula vazia, sem erro e sem guardar a conta · p6-238-percentil.png
- 239, Outros · Atingir Meta sem solução (A14*A14 = -5) diz "A14 passou a valer 0" e deixa 0, sem avisar que não achou · p6-239-atingir-formula.png
- 247.4 · O Mapa de Árvore novo é inserido em cima do que já existia · p6-247-inserido-12.png
- 240, Outros · Colar ou preencher atravessando área livre e área bloqueada é recusado por inteiro, inclusive a parte livre · p6-240-colar.png
- 238.5 · No documento, as letras dos dias da semana do calendário ficam empilhadas na vertical.

## Não testado, e por quê

- Sem Excel ou Word de verdade: 244.3, 247.2, 247.3, 254.7, 259.1, 260.4. Os passos de salvar e abrir conferidos só no LibreOffice ficaram PARCIAL.
- Sem Google Planilhas: 243.4.
- Celular em 390x844 não repetido nesta rodada: 233.8, 234.8.
- Arquivo de apoio sem o caso pedido: 233.9 (linha do tempo ligada a duas tabelas), 237.5 (.xls antigo de verdade com gráfico), 259.3 (filtro com linhas escondidas), 259.5 (regra de data "esta semana" ou "este mês").
