Criado em 26/12/2026 09:52

# Resultado Pasta 2 · Revisões gerais Documento e Planilha (v0.6.216 a v0.6.221) · Agente

- Versão testada: Vértice Docs v0.6.265 (cópia local sem login em http://127.0.0.1:8797/vertice/). A página foi recarregada e a versão "Vértice Docs v0.6.265" foi conferida no menu antes de cada roteiro.
- Aparelho: navegador sem tela (Chrome com Playwright) em PC 1366x800 (1366x768 quando o roteiro pede); janela estreita 390x844 e 844x390 quando o roteiro pede celular. Nenhum celular de verdade.
- Word e Excel: não há Microsoft Word nem Excel instalados. Os arquivos foram conferidos no LibreOffice e pelo conteúdo interno. Passos que pedem o Word ou o Excel de verdade ficam PARCIAL.
- Dados usados: só textos e arquivos inventados.

## Resumo
29 itens nos 6 roteiros: 21 OK, 6 PARCIAL, 1 FALHA, 1 NÃO TESTADO.

| Roteiro | OK | PARCIAL | FALHA | NÃO TESTADO |
|---|---|---|---|---|
| v0.6.216 | 3 | 1 | 0 | 0 |
| v0.6.217 | 4 | 1 | 0 | 0 |
| v0.6.218 | 5 | 0 | 0 | 0 |
| v0.6.219 | 3 | 1 | 1 | 0 |
| v0.6.220 | 6 | 0 | 0 | 0 |
| v0.6.221 | 0 | 3 | 0 | 1 |

Os PARCIAL são, na maioria, passos que pedem Word ou Excel de verdade, ou arquivos de exemplo do roteiro que não estão nos arquivos de teste.

## v0.6.216 · Revisão geral, parte 1: defeitos e janelas do PC
V216-01 PARCIAL · Dois parágrafos inventados selecionados › Página Inicial › Biblioteca de numeração › "1) 2) 3)": a lista vira "1)" e "2)", sem erro no console. Com "a) b) c)": vira "a)" e "b)". Ctrl+Z desfaz. Salvar como Word: o arquivo grava a numeração (w:numPr) com "%1)" decimal e "%1)" em letra minúscula, e o LibreOffice mostra "1) Item inventado um / 2) Item inventado dois" e "a) Item inventado um / b) Item inventado dois". Não abri no Word de verdade · Página Inicial › Biblioteca de numeração · p2-216-1-menu-numeracao.png, p2-216-1-parentese.png, p2-216-1-letra.png
V216-02 OK · Inserir › Texto de Arquivo, duas vezes, cancelando a escolha do arquivo: nenhum campo "Escolher arquivo" aparece solto na página (0 campos de arquivo visíveis antes e depois das duas vezes) · p2-216-2-texto-arquivo-cancelado.png
V216-03 OK · Tema escuro › "O que você quer fazer?" › Acessibilidade: a caixa "Nenhum problema de acessibilidade encontrado..." tem fundo verde escuro e letra clara. Contraste calculado pelas cores: cerca de 12,5, acima de 4,5 · p2-216-3-acessibilidade-escuro.png
V216-04 OK · Em 1366x768, medi os controles das janelas: Personalizar a Faixa de Opções (busca com 34; as caixinhas das guias têm 28, mas a linha delas tem 34), Personalizar Teclado, Colunas (larguras com 34), Gerenciador de Fontes, Partes Rápidas, Envelopes e Etiquetas, Opções de Controle de Alterações, Comparar, Bordas e Sombreamento, Marca D'água Personalizada, Ícones, SmartArt, Gráfico e Data e Hora. Botões, listas, campos e abas com 34 px ou mais. As caixinhas de marcar (Omitir, Comentários, Semitransparente, Atualizar automaticamente etc.) têm a linha de 28 px de altura; não contei isso como defeito porque o roteiro fala das caixinhas das guias. Celular e tema escuro não foram conferidos neste item · p2-216-4-personalizar.png, p2-216-4-colunas.png, p2-216-4-envelopes.png, p2-216-4-smartart.png

## v0.6.217 · Revisão geral, parte 2: painéis, celular e arquivo Word
V217-01 OK · No PC 1366x800, medi os controles dos painéis: Estilos (X 34x34, Limpar Tudo 265x34, linhas dos estilos com 34 ou mais, setinha de opções 22x34), Navegação, Comentários em Lista (X 34x34, Novo, anterior, próximo e "Seu nome" 245x34), Editor, Campos do Cwork (botões Marcar) e Acessibilidade. Todos com 34 px ou mais. Só as caixinhas de marcar do Estilos ("Mostrar Visualização", "Desabilitar Estilos Vinculados") e a de Comentários têm 13x13, com a linha de 28 · p2-217-1-estilos.png, p2-217-1-navegação.png, p2-217-1-comentarios-lista.png, p2-217-1-editor.png, p2-217-1-cwork.png, p2-217-1-acessibilidade.png
V217-02 OK · Documento com um comentário inventado. Com o painel Estilos aberto, Revisão › setinha de Mostrar Comentários ("Contextual ou Lista") › Lista: o painel Comentários abre e o Estilos sai. O mesmo com Acessibilidade aberto: a Lista abre e a Acessibilidade sai. Obs.: se a Lista já estava escolhida antes, clicar em Lista de novo não troca o painel; escolhendo antes "Contextual", a troca funciona · p2-217-2-menu-lista.png, p2-217-2-estilos-lista.png, p2-217-2-acessibilidade-lista.png
V217-03 OK · Janela estreita 390x844 e deitada 844x390 (não é celular de verdade). Janela Fonte, Personalizar a Faixa de Opções, Personalizar Teclado, SmartArt (abas Todos, Lista, Processo...), Bordas e Sombreamento, e painéis Estilos, Navegação e Editor: nenhum botão, lista, campo ou aba abaixo de 44 px. A caixa "Seu nome" dos comentários não foi medida no celular · p2-217-3-fonte-celular.png, p2-217-3-smartart-390.png, p2-217-3-smartart-844.png
V217-04 OK · Janela estreita 390x844 e 844x390 › "O que você quer fazer?" › Opções de Numeração de Linha: a janela cabe na tela, sem rolagem para o lado; "Iniciar em", "Do texto (cm)" e "Intervalo de numeração" ficam com o campo ao lado do nome, e "Contínua" aparece inteira, embaixo das outras opções · p2-217-4-numeros-linha-390.png, p2-217-4-numeros-linha-844.png
V217-05 PARCIAL · Abri e salvei como Word, sem mexer, 8 arquivos .docx de apoio: Teste-titulos-v0.6.236, Teste-word-da-internet, Teste-word-desenho-antigo, Teste-word-graficos-v0.6.257, Teste-word-ligado-v0.6.253, amostra-titulos, amostra-word-internet e amostra-word-vml. Todos abriram. Passando o original e o salvo pelo LibreOffice em PDF, páginas, palavras e texto ficaram iguais nos 8 (diferença de texto 0). Os "7 Word de exemplo" do roteiro (POP, formulário, etiqueta, cadeia de custódia...) não estão nos arquivos de teste, e não abri no Word de verdade · Abrir do Word › Arquivo › Salvar como Word

## v0.6.218 · Revisão geral da Planilha, parte 1: janelas e painel do PC
V218-01 OK · Planilha inventada A1:C4 (Mes, Entrada, Saida; Jan, Fev, Mar). Ctrl+A escolhe a aba toda (A:XFD) › Inserir › Gráfico: a janela abre com "Dados: A1:C4" e a prévia com Jan, Fev, Mar, sem o aviso de faixa grande. Colunas inteiras B:C › Gráfico: "Dados: B1:C4" e prévia com os números. Numa aba vazia › Ctrl+A › Gráfico: continua o aviso "Faixa grande demais para um gráfico (até 5.000 linhas e 60 colunas)." e "Escolha células com números para o gráfico" · p2-218-1-grafico-aba-toda.png, p2-218-1-grafico-aba-vazia.png
V218-02 OK · Página Inicial › Cor da fonte: abas Paleta, Desta planilha e Recentes, botão Automática, amostras de cor, "Pegar de uma célula", campo do código (#RRGGBB), Copiar, Cancelar e Aplicar: nenhum abaixo de 34 px (medi a altura de todos os botões e campos da janela) · p2-218-2-cor-fonte.png
V218-03 OK · Em 1366x768, Link, Inserir forma, Imprimir e PDF, Nova assinatura e Zoom: nenhum botão, seletor, lista ou campo abaixo de 34 px · p2-218-3-link.png, p2-218-3-forma.png, p2-218-3-imprimir.png, p2-218-3-assinatura.png, p2-218-3-zoom.png
V218-04 OK · Planilha › Campos do Cwork: o painel abre e os botões Marcar e os outros controles têm 34 px ou mais · p2-218-3-campos.png
V218-S1 OK · Sugestão já feita na v0.6.220: Inserir forma agora tem três colunas (prévia e desenho | texto | preenchimento, contorno e ao clicar) e cabe inteira em 1366x768. Inserir gráfico também cabe (ver V220-01) · p2-218-3-forma.png

## v0.6.219 · Revisão geral da Planilha, parte 2: celular e arquivo Excel
V219-01 OK · Janela estreita 390x844 e deitada 844x390 (não é celular de verdade). Cor da fonte e Cor de preenchimento: abas Paleta, Desta planilha e Recentes, Automática, amostras, campo do código e Copiar com 44 px ou mais. As amostras quebram em linhas de 6, e não há botãozinho de copiar em cima de cada amostra; o código se copia pelo botão Copiar ao lado · p2-219-1-cor-celular.png
V219-02 OK · Mesmas janelas estreitas: Inserir forma, Link, Imprimir e PDF e Nova assinatura: nenhum botão, seletor, lista ou campo abaixo de 44 px · p2-219-2-forma-celular.png
V219-03 FALHA · Arquivo inventado p2-219-vazias.xlsx com N8:N12 gravadas como texto sem conteúdo (t="inlineStr" com <t></t>). Aberto no Vértice, N8 e N10 aparecem como "vazia", mas =CONT.VALORES(N8:N12) em B2 dá 5, e não 0. Salvar como Excel: N8:N12 saem como texto vazio (t="s" apontando para <t></t> em sharedStrings), e a fórmula fica COUNTA(N8:N12) com valor 5. O openpyxl também lê N8:N12 como '' (texto) · Soltar o arquivo no Início › Abrir planilha · p2-219-3-vazias.png
V219-04 PARCIAL · Abri e salvei como Excel, sem mexer, 13 arquivos .xlsx de apoio (Lista de colheitas inventada, Teste no Excel - botoes de filtro, Teste no Excel - tabelas dinamicas, Teste-excel-v0.6.241, v0.6.245 e v0.6.249, Teste-tabela-dinamica-4, v0.6.233 e v0.6.234, amostra-antigos, amostra-dinamica, amostra-excel3, amostra-v06176). Comparei valores, fórmulas (inclusive matriciais) e mesclas de cada aba: iguais nos 13. No Teste-tabela-dinamica-v0.6.234, que o openpyxl não lê, comparei o conteúdo interno das 7 abas: células iguais; só mudam ids de desenho e detalhes de estilo. Os "29 Excel de exemplo" do roteiro não estão nos arquivos de teste, e não abri no Excel de verdade · Soltar cada arquivo › Abrir planilha › Arquivo › Salvar como Excel
V219-S1 OK · Sugestão já feita na v0.6.221: ver V221-01 · -

## v0.6.220 · Inserir sem rolar e Formatar ao lado da planilha
V220-01 OK · Em 1366x768, planilha inventada A1:C4 › Inserir › Gráfico: a janela (1180 px de largura) tem três colunas (prévia e dados | recomendados e todos os tipos | opções e estilos rápidos) e não rola por dentro. Troquei para Pizza, Rosca, Velocímetro, Dispersão e Mapa de Árvore: nenhuma rolagem por dentro, e a janela cabe na tela (altura de 590 a 682 px). Embaixo dos tipos aparece o aviso "Cores, séries, eixos, textos e fundo: depois de inserir, em Formatar gráfico (dois cliques no gráfico)." · p2-220-1-inserir-grafico.png, p2-220-6-pizza-reguas.png
V220-02 OK · Inserir forma em 1366x768: três colunas (prévia e desenho | texto | preenchimento, contorno e ao clicar), janela de 1180x607, sem rolagem por dentro · p2-220-2-inserir-forma.png
V220-03 OK · Dois cliques no gráfico inserido: abre "Formatar gráfico" à direita (x 898, 460x752, da altura da tela), e a planilha continua à vista, sem escurecer. Tem Prévia, Dados e Opções, com Cancelar e Salvar. Esc fecha o painel · p2-220-1-grafico-inserido.png, p2-220-3-formatar-grafico.png
V220-04 OK · No Formatar forma, as partes Prévia, Desenho, Texto, Preenchimento, Contorno e Ao clicar começam abertas. Clique no título "Texto": recolhe. Enter no título "Desenho": recolhe. Espaço: abre de novo. Troca de aba dentro do painel não foi conferida · p2-220-4-forma-texto-recolhido.png
V220-05 OK · Dois cliques na forma: abre "Formatar forma" à direita (x 898, 460x752), com Prévia, Desenho, Texto, Preenchimento, Contorno e Ao clicar. A lixeira "Excluir a forma" fica no canto do rodapé (y 709). Celular não foi conferido neste item · p2-220-5-formatar-forma.png
V220-06 OK · Inserir gráfico › Pizza: a régua "Girar (graus)" aparece e tem 230x34. Rosca: "Girar (graus)" e "Tamanho do furo (%)" aparecem, as duas com 230x34. Celular não foi conferido · p2-220-6-pizza-reguas.png, p2-220-6-rosca-reguas.png

## v0.6.221 · Referências de tabela continuam no Excel salvo
V221-01 PARCIAL · Arquivo inventado p2-221-tabela.xlsx com a tabela "Estoque" (Produto, Qtd, Valor; 4 linhas) e as fórmulas =SUBTOTAL(109,Estoque[Qtd]) em E2, =SOMA(Estoque[Valor]) em E3 e =Estoque[[#This Row],[Qtd]] em F2. No Vértice dão 14, 100 e 2. Salvar como Excel: as três fórmulas saem iguais, com o nome da tabela (SUBTOTAL(109,Estoque[Qtd]), SOMA(Estoque[Valor]), Estoque[[#This Row],[Qtd]]). O LibreOffice abre o salvo e calcula 14, 100 e 2. Não abri no Excel de verdade · Soltar o arquivo › Abrir planilha › Arquivo › Salvar como Excel · p2-221-1-tabela.png
V221-02 PARCIAL · Na mesma planilha, digitei =SOMA(Estoque[Valor]) em E5 (dá 100) e =Estoque[@Qtd]*2 em D3 (dá 6). Salvar como Excel: E5 sai SUM(Estoque[Valor]) e D3 sai Estoque[[#This Row],[Qtd]]*2. O LibreOffice calcula 100 e 6. Não abri no Excel de verdade · -
V221-03 PARCIAL · Troquei o título B1 de "Qtd" para "Quantidade" e salvei como Excel: E2 sai =SUBTOTAL(109,$B$2:$B$5), com endereços, e o valor continua 14; a tabela fica com a coluna "Quantidade". O LibreOffice calcula 14. Apagar a tabela e mudar a fórmula não foram conferidos, nem o Excel de verdade · -
V221-04 NÃO TESTADO · É uma mudança interna (a lista testes/fidelidade/conhecidas.mjs do código). Não mexo no código e não há como conferir isso pelo app · -

## Defeitos (do mais grave para o mais leve)
1. V219-03 FALHA · Célula vazia gravada como texto sem conteúdo ainda conta: num arquivo inventado com N8:N12 assim, =CONT.VALORES(N8:N12) dá 5 em vez de 0, e ao salvar como Excel essas células voltam como texto vazio.

Observação (não contei como defeito): em várias janelas e painéis, as caixinhas de marcar têm a linha com 28 px de altura no PC.
