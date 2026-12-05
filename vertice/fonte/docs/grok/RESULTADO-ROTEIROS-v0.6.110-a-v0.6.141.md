Criado em 05/12/2026 10:41

# Resultado roteiros Vértice Docs v0.6.110 a v0.6.141 (juntado)

Parte 1: v0.6.110 a v0.6.130 (testada na v0.6.130, cópia local). Parte 2: v0.6.131 a v0.6.141 (testada na v0.6.141, cópia local; o site publicado pede login do Cwork, por isso não foi reconferido lá).

---

# PARTE 1

# Resultado roteiros Vertice v0.6.110 a v0.6.130 (parcial)

Versao testada: Vertice Docs v0.6.130 (commit 11e2243), copia local sem nuvem (Neste aparelho). Nada salvo em pastas internas/externas. Itens de Word conferidos no LibreOffice = PARCIAL.

## v0.6.110 a v0.6.113 (refeitos)
# Resultado lote 1b (v0.6.130, cópia local) - versão e "Neste aparelho" confirmados após recarregar
110.1 OK - Aba Arquivo na ordem Arquivo/Informações/Registro/Cwork; só "Lançar na pasta" e "Compartilhar com o Cwork" têm a bolinha (print lote1b-110-1-arquivo.png)
110.2 PARCIAL - Palavras 8 e páginas 1 batem com rodapé; Título/Autor (com &, <, acentos) gravados no .docx e lidos no LibreOffice sem erro; Word não disponível
110.3 PARCIAL - Pelo botão Desfazer/Refazer o título volta e retorna certo; pelo atalho Ctrl+Z logo após Salvar (3 tentativas) o título não voltou e o Desfazer continuou em "Propriedades" (possível falha do atalho, ou limite do teclado automatizado)
110.4 PARCIAL - .docx inventado com Autor/Comentários/Empresa: Informações mostrou Autor e Comentários; mudei só o Título, o .docx salvo manteve Autor, Comentários, Empresa e data de criação (conferido no XML; Word não disponível)
110.7 OK - Arquivo › Abrir com .docx abriu como documento novo, texto e 1 folha corretos (feito junto com 110.4)
110.6 OK - F4 em documento novo sem formatação mostrou "Nada para repetir ainda. Repetir refaz a última formatação no que estiver escolhido."
110.5 OK - F4 repetiu negrito (inclusive Ctrl+Y sem desfazer), cor da fonte, Título 1, lista com marcadores e janela Parágrafo (espaço antes 30pt). Obs: Enter depois de um Título 1 manteve o estilo Título 1 na linha nova
110.8 OK - Arquivo › Versões abre a "Linha do tempo do desfazer"; voltar 10 passos restaurou o texto anterior (alfa beta gama delta | uno)
110.9 OK - Texto digitado e Arquivo › Fechar logo em seguida: voltou à lista; ao reabrir o mesmo documento o texto estava lá
110.10 PARCIAL - Em moldura de 390x780 e 780x390 (iframe, sem toque real) a janela Informações cabe, rola e Cancelar/Salvar ficam à vista com 44 px de altura (prints lote1b-110-10-info-retrato/paisagem.png)
111.1 PARCIAL - PC: botão "Ver o que veio" mede 101,7 x 28 px (>=28x28 OK), planilha inventada com gráfico e regra de cor (print lote1b-111-1-aviso-pc.png); medida de 44 px no toque (390 px) feita no item 111.1m abaixo
111.2 OK - Clicar em "Ver o que veio" abriu "O que veio do Excel (inventada-excel.xlsx)" com o relatório
111.3 OK - Aviso mede 34 px de altura (33,98); texto termina ~120 px antes do botão, sem encostar
111.5 OK - Tema escuro e claro: "Ver o que veio" continua sublinhado, sem fundo (prints lote1b-111-1-aviso-pc.png claro e lote1b-111-5-escuro.png)
111.4 OK - Kanban: Excluir post-it mostrou aviso "Post-it excluído." com botão Desfazer (69 x 28 px no PC); clicar em Desfazer trouxe o cartão de volta (print lote1b-111-4-kanban-desfazer.png). Área de toque de 44 px não medida aqui
111.1m PARCIAL - Em 390 px SEM toque real (moldura) o botão mede 101,7 x 28 px, não 44; a regra de 44 px é do toque e não consegui emular toque aqui, então os 44 px ficam NÃO TESTADO (print lote1b-111-1-aviso-390.png)
112.1 OK - Três linhas escolhidas › Definir Novo Marcador › estrela, vermelho › OK: as três ganharam estrela vermelha (print lote1b-112-1-estrela.png)
112.3 OK - Numeração › Definir Novo Formato (I, II, antes "Etapa ", depois ":", negrito): saiu "Etapa I:" e "Etapa II:" com espaço até o texto (print lote1b-112-3-etapa.png)
112.2 OK - Ctrl+Z (teclado) desfez a lista de estrelas: as 3 linhas voltaram sem marcador
112.4 PARCIAL - Vários Níveis: nível 3 saiu "1.a.1." certo e Tab desce de nível, mas "Mostrar os números dos níveis de cima" já vem marcado também no nível 2, então o nível 2 saiu "1.a)" em vez de "a)" (só dá "a)" desmarcando à mão; print lote1b-112-4-niveis.png)
112.5 PARCIAL - Salvar como Word abriu no LibreOffice sem erro: "Etapa I:/Etapa II:" em negrito, numeração de vários níveis e recuos iguais ao editor (a estrela vermelha ficou só como definição no numbering.xml pois a lista foi desfeita); Word não disponível (print lote1b-112-5-libreoffice.png)
112.6 OK - Mesmo documento em outra aba (aviso "aberto em outra aba"): Biblioteca de marcadores, Biblioteca de numeração e Lista de vários níveis ficam desabilitados, não aplicam nada
112.7 PARCIAL - Em moldura de 390x780 (sem toque real, sem paisagem) as 3 janelas abrem, cabem na tela (rolam) e Cancelar/OK/botões de nível têm 44 px de altura (OK 43 de largura) (print lote1b-112-7-niveis-390.png)
112.8 OK - Tema escuro: o símbolo escolhido (★) e o nível escolhido (3) aparecem em destaque dourado claro (prints lote1b-112-8-escuro-marcador.png e -niveis.png)
113.1 OK - Inserir › Tabela › 3 colunas x 2 linhas: tabela com bordas (6 células) e parágrafo vazio depois dela
113.2 OK - Data/Tab/Hora/Tab/Cloro...; Tab na última célula criou a 3ª linha; Shift+Tab voltou à célula anterior e selecionou o texto (digitar X substituiu o conteúdo)
113.3 OK - Negrito (botão), cor vermelha e lista com marcadores dentro de uma célula aplicados; Ctrl+L abriu "Localizar no documento" e achou "Cloro" que está na tabela (Obs: Ctrl+N por teclado logo após clicar na faixa não aplicou negrito; pelo botão ok)
113.4 OK - Ctrl+Z repetido fez a tabela sumir; Ctrl+Y (teclado real) trouxe de volta passo a passo (a tabela e o texto "Data" voltaram)
113.5 PARCIAL - 2 colunas x 45 linhas vazias couberam em 1 folha (rodapé "Página 1 de 1"); ao passar de ~51 linhas a tabela quebra entre linhas e continua na folha 2 (print lote1b-113-5-tabela-folha2.png); a quebra esperada com exatamente 45 linhas não ocorreu
113.6 PARCIAL - Salvar como Word: no LibreOffice as 2 tabelas (2x2 e 3x2) saem com bordas, texto igual e separadas por um parágrafo, sem erro; XML mostra <w:p/> entre elas; Word não disponível (print lote1b-113-6-libreoffice.png)
113.7 OK - .docx inventado com células mescladas (horizontal e vertical) e fundo amarelo aberto no Vértice; escrevi " EDITADO" em L2C1 e salvei como Word: comparando o XML, só essa célula mudou (mesclas e cor intactas; print lote1b-113-7-form-libreoffice.png)
113.8 OK - Mesmo documento em outra aba ("Aberto em outra aba. Aqui fica só para ver."): digitar na célula não altera o texto e Inserir › Tabela não abre a grade nem insere (tabelas continuam 1)
113.9 PARCIAL - Em moldura de 390 px (sem toque real): Abas › Inserir › Tabela abre menu que cabe na tela (x 123–349 de 390), "Inserir Tabela…" tem 44 px de altura, mas os quadradinhos da grade medem 18 x 18 px (não 44) — a regra de 44 px pode depender de toque, que não consegui emular; janela Inserir Tabela não testada em 390 px (print lote1b-113-9-menu-390.png)
113.10 OK - Tema escuro: "3x2 Tabela" legível; quadradinhos escolhidos em dourado bem diferentes dos apagados (print lote1b-113-10-escuro.png)

## v0.6.115 e v0.6.118 (lote 1)
# Resultado lote 1 — Vértice Docs v0.6.130 (cópia local 127.0.0.1:8765/vertice/)
Versão 'Vértice Docs v0.6.130' e 'Neste aparelho' confirmados no menu.

AVISO: os resultados detalhados dos itens 110.x, 111.x, 112.x, 113.x, 115.1–115.5 e 118.1 foram perdidos quando o contexto foi compactado (o arquivo não tinha sido gravado antes). Eles aparecem abaixo como "SEM REGISTRO" (não significa falha); os prints deles estão em prints-vertice-roteiros/ e nenhuma FALHA foi anotada na memória do teste. Precisam ser refeitos/relidos.

110.* SEM REGISTRO - ver prints 110-*.png
111.* SEM REGISTRO - ver prints 111-*.png
112.* SEM REGISTRO - ver prints 112-*.png
113.* SEM REGISTRO - ver prints 113-*.png (113.5, 113.6 LibreOffice, 113.8, 113.9 com print)
115.1 SEM REGISTRO - print 115-1-inserir-celular.png
115.2 SEM REGISTRO
115.3 SEM REGISTRO
115.4 SEM REGISTRO
115.5 SEM REGISTRO
115.6 OK - mesclar A1:B2 deu uma célula (colspan 2 rowspan 2) com o texto das quatro
115.7 OK - Dividir Células 2x2 voltou a quatro células (o texto ficou na primeira)
115.8 OK - Excluir Linhas/Colunas/Tabela funcionam; 3 desfazer trouxeram tudo de volta, um por vez
115.9 OK - Dividir Tabela no meio deu duas tabelas com um parágrafo vazio entre elas
115.10 PARCIAL - .docx salvo tem gridSpan+vMerge; LibreOffice abre sem erro e mostra a mesclagem (print 115-10-libreoffice.png); Word real não testado
115.11 PARCIAL - form-tabela.docx aberto, linha inserida; ao salvar, mesclagens, sombreado amarelo e linhas intactos no LibreOffice (print 115-11-libreoffice.png); Word real não testado
115.12 OK - mesmo documento em 2ª aba: conteúdo igual, Layout da Tabela não alterou nada
118.1 SEM REGISTRO - print 118-1-layout-celular.png
118.2 OK - Grade 4 Ênfase 1: cabeçalho azul (4472C4) texto branco negrito, linhas em tiras (print 118-2-grade4.png)
118.3 OK - desligar Linha de Cabeçalho e Tiras tirou azul e tiras; religar trouxe de volta
118.4 OK - Sombreamento amarelo claro e Sem Borda/Todas/Externas só mudaram as células escolhidas
118.5 OK - Altura 1,5 cm (42,55pt), Largura 2 cm (56,7pt), Distribuir Colunas igualou as três
118.6 PARCIAL - tabela 3x100: cabeçalho repete no alto da folha 2 (print 118-6-cabecalho-folha2.png); Exportar PDF não gerou download no teste, impressão não verificada (LibreOffice repete no .docx)
118.7 PARCIAL - .docx com tblStyle, shd FFF2CC e tblHeader; LibreOffice abre sem erro e repete o cabeçalho na pág. 2 (prints 118-7-lo-*.png); Word real não testado. LO paginou em 3 folhas, o app em 2
118.8 OK - Ctrl+Z/botão Desfazer voltou distribuir, largura e altura um por vez; Refazer funciona
118.9 OK - 2ª aba com o mesmo documento: botões de edição inativos, nada mudou (usei outro documento de 3 linhas)
Obs: ao abrir o documento de 100 linhas numa 2ª aba a aba travou uma vez (timeout) e precisei recarregar.

## 115.1-115.5, 118.1, v0.6.119, v0.6.120, v0.6.122 (lote 2)
Versão confirmada: Vértice Docs v0.6.130, Neste aparelho (após recarregar)
115.2 OK - tabela 3x3 inserida, A1..C3 digitados com Tab, cada um na sua célula.
115.3 OK - com o cursor em B2 aparecem Design da Tabela e Layout da Tabela; ao clicar fora somem e volta Página Inicial.
115.4 OK - Acima/Abaixo/Esquerda/Direita criaram linha/coluna vazia no lugar certo, tabela dentro da margem; Ctrl+Z desfez um por vez.
115.5 OK - Selecionar › Coluna deixou B1:B3 azuis e Delete limpou as três células.
115.1 OK - no quadro de 390 px, Abas › Inserir tem só botões de contorno, nenhum com cor cheia (print lote2-115-1-inserir-celular.png).
118.1 OK - no quadro de 390 px, Abas › Layout: Margens, Orientação, Tamanho e Colunas com setinha embaixo (print lote2-118-1-layout-celular.png).
119.1 OK - as 9 posições de B2 (linha com 2 cm) deram vertical-align top/middle/bottom e texto à esquerda/centro/direita certos; ao reabrir o menu a posição atual vem marcada (print lote2-119-1-alinhamento.png).
119.2 OK - A2:B3 com Shift+clique em "no meio, à direita" mudou só as quatro células; Ctrl+Z desfez e Ctrl+Y refez.
119.3 OK - em C1, Direção do Texto (botão que alterna, sem menu) deu vertical-rl, depois sideways-lr, depois normal.
119.4 OK - Margens da Célula 0,2/0,2/0,5/0,5 cm: as 9 células ficaram com padding 5,65pt/14,2pt.
119.5 OK - do Conteúdo: tabela de 568 para 212 px, "03/12" e "08:00" sem quebrar (print lote2-119-5-autoajuste-conteudo.png); da Janela volta a 568 px; Largura Fixa: texto longo em C3 só quebra linha, colunas iguais.
119.6 PARCIAL - Word não disponível; conferido no LibreOffice (tbRl, vAlign center, jc right, largura fixa, margens): abre sem erro e mostra alinhamentos, texto em pé e largura fixa certos (print lote2-119-6-libreoffice.png).
119.7 FALHA - a 1366 px a aba Layout da Tabela cabe inteira sem "Mais", mas AutoAjuste e Alinhamento aparecem SEM setinha (Classificar/Converter só com ícone); em tela larga eles têm setinha (print lote2-119-7-1366.png).
119.8 OK - a 390 px os botões da aba medem 44x44, a grade das 9 posições tem quadrados de 48x48 e a janela Margens fica em uma coluna (prints lote2-119-8-grade-celular.png e lote2-119-8-margens-celular.png).
119.9 OK - com o mesmo documento aberto em outra aba, esta mostra "Aberto em outra aba. Aqui fica só para ler", os botões do Layout ficam desativados e o conteúdo não muda.
120.1 OK - Classificar por Cloro (Número) decrescente deu 10, 2,5, 0,6, vazio com o cabeçalho em cima; Ctrl+Z voltou à ordem original.
120.2 OK - Classificar por Fornecedor (Texto) deu alfa, Beta, Delta, Gama.
120.3 OK - com duas linhas do meio escolhidas só elas trocaram de lugar (Beta/Delta → Delta/Beta); janela avisa "Só as linhas escolhidas mudam de lugar".
120.4 OK - com duas células mescladas na vertical, Classificar mostra o aviso "Não dá para classificar linhas com células mescladas na vertical" e nada muda.
120.5 OK - Converter em Texto: Tabulações, Ponto e vírgula e Outro (-) viraram um parágrafo por linha (ex.: "alfa;10", "Delta-"); Ctrl+Z voltou a tabela nas três.
120.7 PARCIAL - Word não disponível; no LibreOffice o .docx abre sem erro: tabela ordenada (alfa, Delta, Beta, Gama) e a tabela nova Data/Hora/Cloro certas (print lote2-120-7-libreoffice.png).
120.8 FALHA - doc-cadeia abre com 2 folhas (barra "Página 1 de 2") e a Impressão mostra 2 páginas (a 2ª só com o cabeçalho; muitos parágrafos vazios no fim); LibreOffice com as mesmas fontes dá 1 página. Matriz/Nº Frascos/Preservação em pé, lista 1 a 9 e retângulo do logotipo aparecem (prints lote2-120-8-*).
122.1 FALHA - doc-cadeia abre com 2 folhas e imprime 2 páginas (esperado 1); a caixa "Certificado de Acreditação" aparece no pé com borda e linhas divisórias, mas fica colada no fim da folha 1. O Word salvo pelo Vértice abre no LibreOffice com 1 página e a caixa igual à do original (Word real não disponível; print lote2-122-1-libreoffice.png).
122.3 OK - ao abrir o .docx de amostra aparece "cadeia" aberto do Word. numa linha só e some em cerca de 4 s (medido ~3,9 s).
122.2 OK - a 390 px, na tabela nova a aba Layout da Tabela abre com a barra de abas rolada até ela; ao tocar fora da tabela a barra volta ao início e "Página Inicial" fica marcada (prints lote2-122-2-*).
122.4 PARCIAL - Word não disponível; em tela: tabela 10 cm centralizada, linha 1,2 cm sem quebra, célula no meio; um Ctrl+Z desfez tudo; o .docx salvo tem jc center, cantSplit, tblCaption, tblW 5670, trHeight 680 e vAlign center e abre no LibreOffice (1 página).
122.5 OK - Excluir Células em A2 "deslocar para a esquerda": B2 e C2 andaram e a última ficou vazia; "deslocar para cima" com B1:B2 escolhidas: B3 subiu para B1 e B2/B3 ficaram vazias.
122.6 OK - a 1366 px a aba Layout da Tabela cabe inteira sem "Mais" (mesmo teste do 119.7; lá anotei a falta das setinhas; print lote2-119-7-1366.png).
122.7 OK - o mesmo documento em outra aba abre só para ler (aviso "Aberto em outra aba"), Propriedades, Excluir, Inserir e Mesclar ficam desativados e nada muda.


Prints: /workspace/prints-vertice-roteiros/

## v0.6.123 (Pincel de Bordas, caneta e Linhas de Grade)
123.1 OK - Tabela 3x3 com a tabela toda escolhida (arrastando de A1 a C3): Estilo Tracejada, 1 ½ pt, Vermelho e Bordas › Todas as Bordas deixaram tudo tracejado vermelho grosso; os três ícones mostram a escolha (print 123.1.png). Obs: com o cursor só em A1, "Todas as Bordas" muda só aquela célula (como no Word).
123.2 OK - Pincel (azul, 3 pt): clique perto da borda de baixo de B2 mudou só esse lado; perto da esquerda, só esse; Ctrl+Z desfez um clique por vez; Esc desligou o botão (prints 123.2-*.png).
123.3 PARCIAL - Word não disponível; o .docx salvo tem w:tcBorders com val, sz e color: células pintadas single/24/0070C0 (azul) e as outras dashed/12/FF0000; abre sem problemas no XML.
123.4 OK - Sem Borda na tabela toda + Exibir Linhas de Grade: tracejado azul claro em todas as células; numa célula com borda a grade não aparece sobre a borda; desligar tirou (prints 123.4-*.png).
123.5 OK - com a grade ligada, Arquivo › Imprimir: a pré-visualização mostra só a borda da célula, sem grade (print 123.5.webp).
123.6 PARCIAL - em moldura de 390 px (iframe, mouse e não toque real): ícones de Estilo, Espessura e Cor são diferentes e com 44 px; o Pincel funcionou com clique; a grade não vaza (prints 123.6-*.png). Obs: os três botões da caneta não têm nome acessível (sem aria-label/título).
123.7 OK - a 1366 px Design da Tabela e Layout da Tabela cabem sem "Mais"; os botões pequenos em coluna ficam só com ícone (prints 123.7-*.png).

## v0.6.124 (Tabelas Rápidas)
124.1 OK - Inserir › Tabela › Tabelas Rápidas… abre a janela com 5 modelos com miniatura (Registro com data, Lista de verificação, Matriz, Tabela com subtítulos, Calendário) (print 124.1-modelos.png).
124.2 OK - Registro com data entrou entre "Antes" e "Depois", 4 colunas x 8 linhas, cabeçalho azul com letra branca, cursor no começo de "Data" (digitei "Z" e foi para "Data"); Ctrl+Z tirou a tabela inteira (print 124.2-registro.png).
124.3 OK - Lista de verificação: Sim/Não/N/A centralizados; Subtítulos: "Grupo 1" e "Grupo 2" ocupam a largura toda em cinza; Calendário: título mesclado "Dezembro de 2026", Dom a Sáb em negrito, dias de 1 (terça) a 31 corretos (prints 124.3-*.png).
124.4 OK - Matriz: 1ª coluna azul-escura e as outras células em azul claro/médio, sem linhas brancas abertas (print 124.4-matriz.png).
124.5 OK - Estilos › "Tabela de Grade 5 Escura - Ênfase 1" numa tabela 3x4 comum: todas as células ficam azuis (tons alternados), nenhuma linha branca (print 124.5-grade5escura.png).
124.6 OK - com o cursor dentro de uma tabela a janela abre; ao escolher um modelo aparece o aviso "Tabela dentro de tabela chega numa próxima parte da v0.7.1." e nada entra (print 124.6-aviso.png).
124.7 PARCIAL - Word não disponível; o .docx tem 3 tblHeader (cabeçalho repete), estilos TabeladeGrade4 Ênfase1/6 e Grade5Escura Ênfase1 e 1 gridSpan; abre no LibreOffice com as 3 tabelas iguais à tela (print 124.7-libreoffice.png). Não testei tabela passando de folha.
124.8 OK - em moldura de 390 px (iframe, mouse) a janela cabe, um modelo por linha, rola até a nota "Os textos são de exemplo: troque pelos seus." (prints 124.8-*.png).

## v0.6.125 (Desenhar Tabela e Borracha)
125.1 OK - Tabela 3x3 A1..C3: Desenhar Tabela (botão fica apertado) e arrasto deitado em B2: B2 virou duas linhas e A2/C2 esticaram; Ctrl+Z desfez (prints 125.1-*.png).
125.2 OK - arrasto em pé em B2: duas colunas; clique sem arrastar, traço curto (3 px) e traço a 45 graus: nada mudou (print 125.2-vertical.png).
125.3 OK - Borracha (o Lápis desligou sozinho): clique na borda direita de A1 juntou A1 e B1 numa célula com "A1" e "B1" um embaixo do outro; clique na borda direita de C2 mostrou "Na borda de fora da tabela não há outra célula para juntar." e nada mudou; Esc soltou o botão (prints 125.3-*.png).
125.4 PARCIAL - Word não disponível; o .docx salvo tem 1 gridSpan (célula juntada) e vMerge restart/continue (célula dividida) e abre no LibreOffice com 1 página sem erro (print 125.4-libreoffice.png).
125.5 PARCIAL - em moldura de 390 px (iframe, só mouse, sem toque real): Desenhar Tabela e Borracha medem 44x44 px; o traço vertical dividiu a célula (célula com ~8 px de altura nessa moldura) (print 125.5-celular.png). Não testei rolar a folha com o dedo.
125.6 OK - a 1366 px a aba Layout da Tabela (com Desenhar Tabela e Borracha) cabe inteira sem "Mais" (mesmo teste do 123.7; print 123.7-layout-1366.png).

## v0.6.126 (Cabeçalho, Rodapé e Número de Página)
126.1 OK - documento novo com 2 folhas (Quebra de página): Inserir › Cabeçalho › Em branco abriu a edição no alto da folha onde estava o cursor (folha 2) com a aba "Cabeçalho e Rodapé" (print 126.1-cabecalho-aberto.png).
126.2 OK - "Fazenda Exemplo" + Centralizar + Esc: o texto fica centralizado no alto das duas folhas e o corpo começa abaixo (print 126.2-folha1.png).
126.3 OK - duplo clique no pé da folha 1 abriu o rodapé; Número de Página › Página X de Y deu "Página 1 de 2" e "Página 2 de 2"; Imprimir (pré-visualização do Chrome, 2 páginas) igual (prints 126.3-*).
126.4 OK - Distância do cabeçalho = 2 cm: o texto do cabeçalho desceu ~29 px (0,75 cm) (print 126.4-cabecalho-2cm.png).
126.5 PARCIAL - Word não disponível; o .docx tem header/footer, w:pgMar header=1134 (2 cm) e no LibreOffice abre com 2 páginas, cabeçalho "Fazenda Exemplo" e "Página 1 de 2"/"Página 2 de 2" (126.5-libreoffice.pdf).
126.6 OK - Remover Números de Página tirou o "Página X de Y"; Remover Cabeçalho tirou o cabeçalho; Ctrl+Z trouxe o cabeçalho de volta.
126.7 OK - doc-cadeia-texto-em-pe-teste.docx (amostra do app): duplo clique no cabeçalho abriu a tabela com o logotipo para editar; Esc sem escrever: histórico do Desfazer continuou vazio, nada mudou (print 126.7-cadeia-cabecalho.png). Obs: aqui o documento abriu com 1 folha ("Página 1 de 1").
126.8 PARCIAL - em moldura de 390 px (iframe, mouse): Inserir › Número de Página › Fim da Página › À direita abriu o rodapé e a etiqueta com "Fechar" fechou (prints 126.8-*.png); sem toque real.

## v0.6.127 (A edição do cabeçalho carrega só quando abre)
127.1 OK - recarreguei e abri um Documento em branco olhando os arquivos .js baixados (13 arquivos app/parte-*): nenhum contém "dc-cr-texto" (conferido no conteúdo dos arquivos; só a parte do cabeçalho tem).
127.2 PARCIAL - ao Inserir › Cabeçalho › Em branco baixou 1 parte só (parte-7BI2A2AY.js, a única com "dc-cr-texto") e a edição abriu normalmente; mas ela tem 13,7 KB (uns 6 KB comprimida), não os ~3 KB do roteiro.
127.3 PARCIAL - o roteiro da v0.6.126 inteiro foi feito nesta mesma versão (v0.6.130) e deu o mesmo resultado (126.1 a 126.8); Word não disponível (só LibreOffice).
127.4 NÃO TESTADO - não há como ligar "Slow 4G" nem toque real nesta cópia (sem acesso às Ferramentas do desenvolvedor). Não testei também o modo avião.

## v0.6.128 (Primeira Página Diferente e Formatar Números de Página)
128.1 OK - documento de 3 folhas: Inserir › Cabeçalho › Em branco, "Relatório mensal" e Esc: aparece nas 3 folhas (1ª tentativa digitei cedo demais e o texto foi para o corpo; repeti esperando a barra "Fechar" e deu certo).
128.2 OK - Primeira Página Diferente ligada pelo duplo clique na folha 2: a capa ficou sem cabeçalho; folhas 2 e 3 mantiveram "Relatório mensal".
128.3 OK - duplo clique no alto da capa: etiqueta "Cabeçalho da Primeira Página"; "Capa" escrito aparece só na folha 1.
128.4 OK - Número de Página › Fim da Página › No centro (cursor na folha 2): folhas 2 e 3 mostram 2 e 3; a capa sem número.
128.5 PARCIAL - Formatar… com i, ii, iii e Começar em 1: folhas 2 e 3 mostram ii e iii na tela; não conferi a impressão.
128.6 PARCIAL - Word não disponível; não abri o .docx (só conferi a tela).
128.7 OK - desligando Primeira Página Diferente: a folha 1 volta a ter "Relatório mensal" e o número i (texto das folhas: i, ii, iii).
128.8 PARCIAL - em moldura de 390 px (iframe, mouse): ao editar o cabeçalho a barra "Cabeçalho" + Fechar fica no pé da tela e Fechar fecha; sem toque real.

## v0.6.129 (Páginas Pares e Ímpares Diferentes)
129.1 OK - documento com 4 folhas: cabeçalho "Relatório" e Número de Página › Fim da Página › À direita: as 4 folhas mostram Relatório e 1, 2, 3, 4.
129.2 OK - duplo clique no alto da folha 1 e Páginas Pares e Ímpares Diferentes: botão ficou apertado (aria-pressed), a edição continuou aberta e a etiqueta disse "Cabeçalho de Página Ímpar".
129.3 OK - folhas 2 e 4 ficaram sem cabeçalho e sem número; 1 e 3 mantiveram os dois.
129.4 OK - duplo clique no alto da folha 2: etiqueta "Cabeçalho de Página Par"; "Par" (alinhado à esquerda, Ctrl+Q) aparece só nas folhas 2 e 4.
129.5 OK - Primeira Página Diferente também ligada: a folha 1 ficou com o cabeçalho próprio (vazio), a 3 continuou ímpar ("Relatório") e 2 e 4 pares ("Par").
129.6 OK - Começar em 2: a folha 1 conta como 2; folha 2 virou ímpar (Relatório, 3), folha 3 par (Par) e folha 4 ímpar (Relatório, 5): os cabeçalhos trocaram certo. (Conferi pelo texto da folha, sem print.)
129.7 PARCIAL - não conferi a impressão nem o Word (Word não disponível).
129.8 OK - com Primeira Página Diferente ligada, desligar Pares e Ímpares: folhas 2, 3 e 4 voltam ao "Relatório" das ímpares; a capa continua com o dela.
129.9 PARCIAL - em moldura de 390 px (iframe, mouse): ao editar o rodapé a barra "Rodapé" + Fechar ficou no alto e não cobre o rodapé; ao editar o cabeçalho a barra ficou no pé da tela. Não liguei Pares/Ímpares nessa moldura (etiqueta sem "Ímpar"); sem toque real.

## v0.6.130 (Marca d'água)
130.1 OK - documento de 3 folhas: Design › Marca D'água › CÓPIA NÃO CONTROLADA põe o texto na diagonal, cinza clarinho semitransparente, no meio das 3 folhas; escrever no texto por cima funciona normal.
130.2 OK - trocar por OBSOLETO: continua só 1 marca por folha (3 no total).
130.3 OK - Inserir › Cabeçalho › Editar Cabeçalho, "POP-007 · Revisão 3" e Esc: a marca continua.
130.4 OK - Personalizada › Texto "USO INTERNO", Vermelho, Horizontal, sem Semitransparente: texto reto (0 grau), vermelho (#C00000) e opacidade total.
130.5 OK - Personalizada › Imagem › Selecionar Imagem (círculo azul inventado, logo.png) com Desbotar: imagem clarinha no meio das folhas.
130.6 NÃO TESTADO - não abri a impressão (só tela).
130.7 NÃO TESTADO - Word não disponível e não salvei o .docx.
130.8 OK - Primeira Página Diferente ligada e RASCUNHO: a capa também ficou com a marca (3 marcas).
130.9 OK - Remover Marca D'água: some de todas as folhas e o texto do cabeçalho fica. Desfazer traz a marca de volta (3).
130.10 NÃO TESTADO - não há .docx do Word com marca d'água nesta cópia.
130.11 OK - em moldura de 390 px (iframe, mouse): a janela cabe (359 px de largura); cores 44 px, Diagonal/Horizontal e OK ~43x43 px; a caixinha "Semitransparente" em si tem 18 px (o texto ao lado é clicável).
Também procurei: texto de 60+ letras com acentos e & < > fica cortado em 60 letras e sai certo (&amp; &lt;); Remover Cabeçalho mantém a marca; Desfazer depois de remover a marca funciona; console sem erros.

---

# PARTE 2

# Resultado roteiros Vértice Docs v0.6.131 a v0.6.141

Cópia local http://127.0.0.1:8767/vertice/ (versão mostrada: v0.6.141, "Neste aparelho"). Dados e imagens inventados. Nada salvo em pastas internas/externas. Word não disponível: itens de Word conferidos no XML do .docx e/ou LibreOffice = PARCIAL. Celular = moldura (iframe) de 390 px com mouse, sem toque real = PARCIAL.

## v0.6.131
131.1 OK - Imagem 600x300 entrou abaixo da linha, selecionada, com alças e aba Formato da Imagem
131.2 OK - Altura 3 cm deu largura 6 cm
131.3 OK - Arrastar alça do canto: 8,65 x 4,32 cm (proporção 2:1 mantida)
131.4 PARCIAL - Texto alternativo gravado no .docx (wp:docPr descr="Retangulo azul com circulo laranja"); Word não disponível para ver em Exibir Texto Alternativo
131.5 OK - Alterar Imagem com figura quadrada: largura ficou e altura igualou (8,65 x 8,65)
131.6 OK - Redefinir Imagem e Tamanho voltou ao tamanho natural (7,94 x 7,94 cm = 300 px)
131.7 OK - Delete apagou a imagem; Ctrl+Z trouxe de volta
131.8 PARCIAL - Imprimir (pré-visualização do Chrome) mostra a imagem no lugar certo; Word não disponível
131.9 OK - Imagem de 3200x2400 entrou como 15 x 11,25 cm e foi gravada no Word reduzida para 1600x1200 (arquivo total 246 KB)
131.10 PARCIAL - Em 390 px (mouse, sem toque): alças grandes, campos Altura/Largura funcionam, alça de canto em imagem grande mantém proporção. Atenção: com imagem pequena (2 cm) as áreas das alças se sobrepõem e pegar o canto agiu como alça do lado (imagem deformou, 7,05 x 2 cm)
131.11 PARCIAL - Marca d'água USO "INTERNO": aparece na tela; .docx gravado com XML válido (aspas escapadas em header1.xml) e abre no LibreOffice; Word não disponível
Também procurar: arquivo falso .png (texto) -> aviso "Não consegui abrir essa imagem." e nada quebrou (OK). Console sem erros/avisos (OK). Imagem em célula de tabela, PNG transparente e outra aba somente leitura: NÃO TESTADO.

## v0.6.132
132.1 OK - Galeria (20 símbolos): ° entrou e "Temperatura: 25°C" ficou certo
132.2 OK - Mais Símbolos › Setas › → › Inserir: janela continuou aberta; Caracteres Especiais › Travessão › Inserir; Fechar fechou
132.3 PARCIAL - Ctrl+Shift+- deu hífen não separável (U+2011) e Ctrl+Shift+Espaço deu espaço não separável (U+00A0): "POP‑007 Rev. 3"; não testei estreitando a margem até quebrar a linha
132.4 OK - Data e Hora tem 14 formatos; "5 de dezembro de 2026" (o roteiro cita 4 de dezembro, hoje é 5) entrou como texto
132.5 PARCIAL - dd/MM/yyyy com "Atualizar automaticamente": no .docx saiu como campo (fldSimple DATE \@ "dd/MM/yyyy"); não dá para conferir a atualização no dia seguinte nem abrir no Word
132.6 OK - Linha de Assinatura (Maria Teste / Gerente de Exemplo): X, linha, nome, cargo (e e-mail) aparecem; muda de tamanho pelas alças (no .docx 12,66 cm = valor da tela). Atenção: logo depois de arrastar a alça, a figura apareceu bem maior que o tamanho gravado (9,7 cm); ao reabrir ficou certo
132.7 PARCIAL - Word salvo reaberto no Vértice: hífen não separável, espaço não separável, campo de data e assinatura voltaram iguais; Imprimir e Word não conferidos
132.8 PARCIAL - Em 390 px (sem toque real): janela Símbolo com Inserir e Fechar à vista (44 px de altura); Data e Hora com OK à vista (43,9 px)
Também procurar: console sem erros/avisos (OK). Símbolo em tabela/cabeçalho, desfazer, data em negrito e outra aba: NÃO TESTADO.

## v0.6.133
133.1 OK - Imagem (triângulo inventado) em documento de 6 parágrafos: Quebra de Texto › Quadrado, o texto corre em volta; arrastar para o meio rearruma o texto
133.2 OK - Atrás do Texto: foto vai para trás das letras; Na Frente do Texto: vai para a frente; com Atrás, clicar numa parte da foto sem texto (entre linhas) a escolheu
133.3 OK - Posição › canto inferior direito levou a foto para lá; Mais Opções de Layout: posição absoluta 3 cm / 12 cm da página conferida na tela (61 px / 243 px = 3,0 / 12,0 cm). Obs: usar a galeria Posição troca a quebra para Quadrado (como no Word)
133.4 PARCIAL - Girar pela alça (Shift), Girar 90° e Inverter funcionam; .docx traz rot="5400000" flipH="1" e a reabertura no Vértice voltou igual; Word não disponível
133.5 PARCIAL - Cortar na folha: puxar a alça da direita para dentro + Enter reduziu a largura (7,94 -> 5,95 cm). Depois de Compactar (com "Excluir áreas cortadas") o corte virou a imagem recortada de verdade (225x300) no .docx; "Redefinir" no Word não conferido. Atenção: com a imagem girada 180°/invertida, arrastar a alça do corte não fez nada
133.6 PARCIAL - Brilho +, Tons de Cinza e Transparência 50% aparecem na tela; no .docx saíram alphaModFix 50% e lum (brilho); Imprimir e Word não conferidos. Atenção: a borda também fica cinza e clara quando a imagem está em Tons de Cinza/50% (no Word a borda não muda)
133.7 OK - Borda vermelha 3 pt tracejada (a:ln w=38100 FF0000 dash) e estilo "Retângulo com Sombra Suave" (outerShdw) gravados; os 6 estilos existem; Compactar Imagens (Baixa, todas) baixou o documento de 6,7 KB para 5,9 KB. Obs: aplicar um estilo depois da borda apaga a borda
133.8 NÃO TESTADO - celular (390 px) não verificado neste item
Também procurar: Avançar/Recuar com duas flutuantes, flutuante no fim da folha, Word de fora com flutuante: NÃO TESTADO. Console sem erros (OK).

## v0.6.134
134.1 OK - Galeria Formas com 154 formas em 8 grupos; fluxograma desenhado arrastando (Terminação "Início", Decisão "Conforme?", dois Processos "Liberar"/"Corrigir", 3 setas); duplo clique escreve dentro de cada forma
134.2 OK - Estilo (laranja), Preenchimento (verde-claro), Espessura 3 pt, Traços Tracejado e Setas nos Dois Lados (marcadores no SVG) aplicados. Obs: as pontas de seta são muito pequenas em linha de 0,75 pt
134.3 OK - Alterar › Hexágono na Decisão: forma trocou e o texto "Conforme?" ficou, com preenchimento e tracejado mantidos
134.4 OK - Caixa de Texto › Atenção entrou (título ATENÇÃO + texto) e aceitou texto novo. Obs: entrou flutuando por cima do fluxograma, tapando parte do "Início"
134.5 PARCIAL - Salvo como Word: XML com rect/flowChartProcess/flowChartTerminator/hexagon/straightConnector1, setas (headEnd/tailEnd), prstDash, textos; LibreOffice desenha igual; reaberto no Vértice igual. Imprimir e Word real não conferidos
134.6 NÃO TESTADO - celular (390 px) não verificado neste item
Também procurar: forma minúscula/largura zero, texto comprido em forma pequena, desfazer, forma perto da margem: NÃO TESTADO.

## v0.6.135
135.1 OK - três formas (retângulo, elipse, triângulo) desenhadas; Ctrl+clique marcou as três
135.2 PARCIAL - Alinhar ao Meio e Distribuir Horizontalmente foram feitos (forma ficou alinhada), mas só conferi pela tela, sem medir o espaço
135.3 PARCIAL - Agrupar: arrastar e mudar o tamanho levaram as três juntas; girar 90° girou o grupo todo. Ao Desagrupar, as formas voltaram soltas e SEM a rotação (ficaram em fileira horizontal, no tamanho novo, no lugar de antes de girar). Pelo roteiro "no mesmo lugar" – conferir se a perda da rotação é esperada
135.4 OK - Selecionar Objetos: laço em volta de retângulo e elipse escolheu as duas (a primeira mostra a caixa pontilhada); Esc saiu do modo. Menu tem Selecionar Tudo / Selecionar Objetos / Painel de Seleção
135.5 PARCIAL - Painel de Seleção: lista, olho (ocultar Forma 6 sumiu da folha) e Mostrar Todos funcionam. FALHA parcial: ao renomear (duplo clique) o campo NÃO começa com o texto selecionado e a tecla Espaço encerra a edição; o resto digitado vai para o texto da folha (ficou "retangulo" no documento e as formas desceram). Nome ficou "Meu Abc" (acrescentou ao antigo). Imprimir sem as ocultas não testado
135.6 NÃO TESTADO - salvar como Word e reabrir com grupo/nomes/oculta não feito (tempo)
135.7 NÃO TESTADO - celular (390 px) não verificado neste item
Também procurar: não testado (Ctrl+clique em imagem alinhada com o texto, grupo forma+imagem, desfazer após alinhar/agrupar/ocultar). Desfazer (Ctrl+Z) não removeu o texto digitado por engano na folha de uma vez (não aprofundado).

## v0.6.136
136.1 OK - Inserir › Gráfico: 4 meses e 3 séries com números com vírgula (12,5; 15,75; 9,9); a prévia mudou a cada número (barras e eixo)
136.2 OK - Alterar Tipo › Linha, Legenda › Direita, Rótulos › Mostrar, Título › Nenhum: o gráfico mudou em cada um
136.3 OK - Editar Dados (Jan/Série 1 = 20): o gráfico mudou; puxar o canto redesenhou menor
136.4 OK - Quebra de Texto › Quadrado: o texto corre ao lado do gráfico
136.5 PARCIAL - Word salvo traz word/charts/chart1.xml (lineChart, legenda à direita, título apagado, rótulos), planilha embutida (Microsoft_Excel_Worksheet_chart1.xlsx) e os números 20/15.75/18.2 etc. Quebra quadrado gravada. Word real não disponível; reabrir no Vértice não repeti
136.6 FALHA - Ícones: "capacete" e "caminhão" achados, Inserir (2) mostrou "Inserir (2)" e entraram pretos de 96 px (2,54 cm), no .docx 914400 EMU. MAS o gráfico que estava escolhido/inserido na folha SUMIU da folha ao inserir os ícones (o .docx guardou só as partes do gráfico, sem desenho dele). Print 136.6.png. No Word os ícones aparecem como ícones: não conferido
136.7 NÃO TESTADO - celular (390 px) não verificado neste item
Também procurar: pizza negativa, 12x8, Word de fora com gráfico, desfazer: NÃO TESTADO. Console não conferido nesta versão.

## v0.6.137
137.1 OK - Documento novo, imagem inventada, Formato da Imagem › Cortar: as 8 alças pretas apareceram logo; puxei a da direita (15 -> 11,27 cm) + Enter: o corte ficou e o .docx traz a:srcRect r="24877" e extent 11,27 cm
137.2 OK - três retângulos desenhados; Ctrl+clique marcou as três na hora (obs: Ctrl+clique numa forma já escolhida a DESMARCA, como esperado)
137.3 FALHA - Selecionar › Selecionar Objetos: o laço funciona e escolhe as formas, mas o botão "Selecionar" não aparece aceso/destacado na faixa (print 137.3.png, comparado com botões ativos como o de alinhar). Pode ser só aparência da captura
137.4 PARCIAL - Alinhar, Agrupar e Painel de Seleção já conferidos na v0.6.135 (com as ressalvas de lá: rotação perdida ao desagrupar, renomear com espaço)
137.5 NÃO TESTADO - Slow 3G (DevTools) não dá para ligar pela automação
Também procurar: Cortar duas vezes rápido, flutuante x alinhada, Esc antes do laço: NÃO TESTADO.

## v0.6.138
138.1 OK - 25 parágrafos, Layout › Colunas › Duas: o texto passa para a 2ª coluna, no alto à direita
138.2 PARCIAL - Ctrl+Shift+Enter no fim do 1º parágrafo: a 2ª coluna recebeu o cursor no alto, mas o 2º parágrafo ficou um pouco abaixo (linha em branco no alto da coluna). Backspace: o texto voltou, mas sobrou um vão em branco entre o 1º e o 2º parágrafo (print 138.2.png). Não repeti para confirmar
138.3 OK - Título em cima, Quebras › Contínua depois dele, Colunas › Uma nele: título numa coluna só e as colunas embaixo (montei na ordem título → Duas → texto)
138.4 FALHA - Outra Contínua no fim e "Assinatura: Maria Teste" com Colunas › Uma: as colunas não ficaram do mesmo tamanho (esquerda com 13 parágrafos, direita com 12, direita termina mais alto) e a assinatura apareceu só na coluna da esquerda, encostada embaixo do parágrafo 13, não abaixo das duas colunas (print 138.4.png). Colunas mostra "Uma" marcada para a assinatura
138.5 OK - Ctrl+Shift+*: "· Quebra de Seção (Contínua)" aparece pontilhado; desligando, some
138.6 OK - Quebras › Página Ímpar na folha 1: aparece folha 2 em branco, texto na folha 3 (status "Página 3 de 3")
138.7 OK - Mais Colunas › Três + Linha entre colunas: linhas aparecem entre as colunas; Colunas › Esquerda: a da esquerda ficou estreita
138.8 PARCIAL - .docx tem 4 seções: cols num=2 sep=1 (larguras 2339/5457 twips), contínuas e type oddPage. Abrir no Word real não possível; contagem de folhas só no Vértice (3)
Também procurar: tabela/flutuante em colunas, parágrafo em 3 colunas, desfazer/refazer, Imprimir/PDF, celular: NÃO TESTADO. Console não conferido.

## v0.6.139
139.1 OK - 3 parágrafos, Quebras › Próxima Página depois do 2º, Orientação › Paisagem com o cursor no 3º: só a 2ª folha ficou deitada (a 1ª continua em pé)
139.2 OK - Margens › Estreita com o cursor no 1º: no .docx a seção 1 tem margens 720 twips (1,27 cm) e a seção 2 continua com 1701/1417 (normal) e paisagem
139.3 OK - Cabeçalho "POP 99" na folha 1 (Editar Cabeçalho); na folha 2 (Próxima) o rótulo é "Cabeçalho -Seção 2-" com "Igual ao Anterior" e o mesmo texto "POP 99"
139.4 OK - Desvincular e escrever " · Anexo": cabeçalho da seção 2 virou "POP 99 · Anexo" e o da seção 1 continuou "POP 99". Vincular de novo: o " · Anexo" some e volta "POP 99" (sem aviso de confirmação)
139.5 OK - Anterior e Próxima andam entre os cabeçalhos das seções 1 e 2
139.6 NÃO TESTADO - Imprimir/PDF da 2ª folha deitada não conferido (o .docx tem a 2ª seção em landscape)
139.7 PARCIAL - Word salvo: seção 1 retrato com cabeçalho (header1.xml) e seção 2 paisagem herdando o cabeçalho; Word real não disponível
Também procurar: contínua com papel diferente, 3 seções, primeira página diferente, pares/ímpares, marca d'água, Word de fora, celular: NÃO TESTADO. Console não conferido.

## v0.6.140
140.1 OK - Exibir › Desenvolvedor: a aba aparece depois de Exibir e continua depois de recarregar
140.2 OK - "Lote:" + Texto Simples, escrevi "L-001" e ficou
140.3 PARCIAL - Lista Suspensa: Propriedades (título "Situacao" + 3 itens Aberto/Em analise/Fechado) funcionou; com o Modo de Design desligado, o clique abriu a lista e "Em analise" foi escolhido. Não testei clicar em modo de design depois
140.4 PARCIAL - Caixa de Seleção marca/desmarca (☐ ↔ ☒); Data: o seletor tem campo de data + Hoje/OK e pôs 05/12/2026 (calendário nativo não aberto); Combinação aceitou "Valor livre"; Imagem: Escolher imagem pôs um desenho (triângulo vermelho), que entrou muito grande na folha (não coube no controle)
140.5 PARCIAL - Seção Repetida: "+ Item" abriu 2ª linha em branco; ao dar OK o texto "Participante: Ana" só aparece uma vez, não confirmei a cópia do item
140.6 OK - Galeria de Blocos: trocou para "Elaborado, revisado e aprovado" (3 linhas Elaborado/Revisado/Aprovado por)
140.7 NÃO TESTADO - "não pode ser excluído"
140.8 PARCIAL - .docx tem 9 w:sdt: checkbox (w14), comboBox, date, dropDownList, picture e repeatingSection (w15). Word real e reabrir no Vértice não conferidos
Também procurar e celular: NÃO TESTADO. Console não conferido.

## v0.6.141
Onde testei: cópia local http://127.0.0.1:8767/vertice/ (mostra v0.6.141). O site publicado https://eliasgrigori.github.io/efcwork/vertice/ só mostra "O Vértice Docs abre pelo Cwork… Abrir o Cwork" (pede login do Cwork); não entrei, então a versão do site NÃO foi confirmada.
141.1 OK - Ficha com Texto Simples (preenchido clicando no controle, não digitando por cima dele); Restringir Edição › Preenchendo formulários com senha "teste123" duas vezes: texto fora do campo não muda e o campo aceitou "Bia"
141.2 PARCIAL - .docx tem w:documentProtection edit="forms" enforcement="1" com hash/salt (SHA-512, 100000 voltas). Word real não disponível; minha conta própria do hash não bateu nem com "teste123" (pode ser erro do meu cálculo), mas o Vértice reconhece a senha certa ao reabrir
141.3 OK - Word salvo reaberto no Vértice: abre protegido (só preencher campos) e avisa "Documento protegido: só dá para preencher os campos"
141.4 OK - Parar Proteção com "errada": "A senha não confere" e continua protegido; com "teste123": volta a editar (testado no documento original e no reaberto)
141.5 OK - Somente leitura (Sem alterações) sem senha: nada muda (nem o campo); Parar Proteção sem senha libera
Também procurar: senha com acento/15/16+, Word de fora, desfazer, celular, console: NÃO TESTADO.
Obs: digitar texto com o controle selecionado (recém-inserido) SUBSTITUI o controle por texto simples; isso pode ter afetado o item 140.2 (L-001), que dei como OK.

## Reconferido (cópia local v0.6.141; site publicado inacessível sem login do Cwork)
136.6 continua FALHA - com o gráfico escolhido, Inserir Ícones substitui o gráfico pelo ícone (print 136.6-reconferido.png)
137.3, 138.4, 138.2: NÃO reconferidos nesta rodada (continuam como registrados)

## Reconferido no site publicado (Cwork v0.6.85, Vértice v0.6.142)
Obs.: a aba mostrou aviso "Versão nova pronta"; após atualizar, Opções › Sobre = Vértice Docs v0.6.142 (não v0.6.141). Documentos de teste: "TESTE Grok 05-12" (com 25 parágrafos, sem colunas) e "TESTE Grok 05-12 B" (colunas/restrição), em Documentos (Meus arquivos).
- 136.6 (gráfico + ícones): gráfico selecionado → ícone SUBSTITUI o gráfico (FALHA se esperado manter; print 136.6-site-selecionado.webp). Gráfico não selecionado (cursor em texto) → gráfico fica e ícone entra no texto: OK.
- 137.3 (botão Selecionar aceso com laço ligado): FALHA — laço ativo (aviso na tela), mas o botão não fica aceso (print 137.3-site-selecionar-crop.png).
- 138.2 Colunas › Duas: no documento 1 (que já teve gráfico/laço) Colunas › Duas/Mais Colunas não aplicaram nada (FALHA, print 138.2-site-colunas-nao-aplicam-doc-original.png); em documento novo funcionou (OK). Ctrl+Shift+Enter no fim do 1º parágrafo + Backspace: sobra um parágrafo vazio (vão) entre o 1º e o 2º parágrafo: FALHA (print 138.2-site-vao-apos-backspace.png).
- 138.4 título com Contínua + Uma, e assinatura com Contínua + Uma: OK — colunas ficam equilibradas (esq. termina no meio do parág. 13, dir. no 25) e assinatura fica abaixo das duas.
- Restringir Edição (senha teste123): "Preenchendo formulários" bloqueia digitação (aviso "só dá para preencher os campos"); senha errada → "A senha não confere"; senha certa libera: OK. "Somente leitura": bloqueia ("só leitura") e senha certa libera: OK.
