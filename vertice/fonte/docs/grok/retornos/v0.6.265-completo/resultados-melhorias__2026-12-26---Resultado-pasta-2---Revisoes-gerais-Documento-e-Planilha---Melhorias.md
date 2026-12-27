Criado em 26/12/2026 06:39

# Resultado Pasta 2 - Revisoes gerais Documento e Planilha (Melhorias)

- **Versão testada:** Vértice Docs v0.6.265 (cópia local sem login em http://127.0.0.1:8795/vertice/, página recarregada antes de cada roteiro).
- **Escopo:** itens que já tinham sido OK em 23/12 na v0.6.228 foram herdados sem refazer (conforme LEIA-PRIMEIRO.md); todos os itens que eram PARCIAL, FALHA ou NÃO TESTADO em 23/12 foram retestados na v0.6.265.
- **Aparelho e programas usados:** computador Linux, Google Chrome headless via Playwright (PC 1280x800 e celular 390x844), LibreOffice headless, pdftoppm e inspeção direta do XML interno (.xlsx/.docx). Não há Microsoft Word nem Microsoft Excel reais instalados neste computador.
- **Prints:** salvos em `prints-melhorias/` com prefixo `m2-`.


## v0.6.216 · Revisão geral do Documento, parte 1: defeitos e janelas do PC
V216-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V216-02 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V216-03 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V216-04 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print

## v0.6.217 · Revisão geral do Documento, parte 2: painéis, celular e arquivo Word
V217-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V217-02 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V217-03 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V217-04 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V217-05 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print

## v0.6.218 · Revisão geral da Planilha, parte 1: janelas e painel do PC
V218-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V218-02 OK · Retestado na v0.6.265 no PC 1280x800: todos os 33 botões/abas/amostras visíveis no painel Cor de preenchimento (.pl-jcor) têm >= 34 px; o único controle de 18 px é o quadradinho nativo de marcar (<input type="checkbox">) cuja etiqueta clicável ("Trocar na aba toda...") tem 57 px de altura, e os botões de copiar código só aparecem ao passar o mouse · Planilha em branco > Cor de preenchimento > medir todos os controles · prints-melhorias/m2-V218-02-cor-pc.png
V218-03 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V218-04 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V218-S1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print

## v0.6.219 · Revisão geral da Planilha, parte 2: celular e arquivo Excel
V219-01 OK · Retestado na v0.6.265 no celular 390x844: todos os 34 botões/abas/amostras visíveis no painel Cor de preenchimento têm >= 44 px, os botõezinhos de copiar sobre a amostra não aparecem no celular (0x0) e o único item de 22 px é o quadradinho nativo de marcar cuja etiqueta clicável tem 57 px de altura · Planilha em branco em 390x844 > Cor de preenchimento > medir controles · prints-melhorias/m2-V219-01-cor-mob.png
V219-02 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V219-03 FALHA · Retestado na v0.6.265: ao abrir planilha com células vazias gravadas como texto vazio (A2:A6 inlineStr e C2:C6 t="str"), o CONT.VALORES (B2 e D2) agora mostra 0 (melhorou em relação à v0.6.228, onde dava 5), PORÉM ao salvar como Excel o arquivo ainda grava A2:A6 e C2:C6 como texto vazio (<c t="s"><v>4</v></c> apontando para <si><t></t></si>) em vez de células vazias · Abrir v219_in.xlsx > Salvar como Excel > conferir XML de sheet1.xml e sharedStrings.xml · prints-melhorias/m2-V219-03-empty-str.png
V219-04 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V219-S1 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print

## v0.6.220 · Inserir sem rolar e Formatar ao lado da planilha
V220-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V220-02 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V220-03 PARCIAL · Retestado na v0.6.265 em 1280x800: o painel Formatar gráfico abre à direita (458x664 px), o problema das 6 abas cortadas no rodapé foi CORRIGIDO (todas cabem inteiras, 56 px, y=663..719) e Esc fecha; porém a planilha atrás do painel ainda fica escurecida por uma película cinza (div.fundo), diferente do prometido ("sem escurecer") · Inserir gráfico > Editar > conferir abas do rodapé, fundo da planilha e Esc · prints-melhorias/m2-V220-03-formatar-grafico.png
V220-04 PARCIAL · Retestado na v0.6.265: no painel Formatar gráfico (.ge-corpo), clicar diretamente sobre o texto do título "Estilos rápidos" não recolheu a seção (altura permaneceu 297 px antes e depois do clique) · No painel Formatar gráfico > clicar no título "Estilos rápidos" · prints-melhorias/m2-V220-03-formatar-grafico.png
V220-05 OK · Retestado na v0.6.265: após Inserir > Formas e dar dois cliques na forma desenhada na planilha, o painel lateral "Formatar forma" abriu corretamente à direita da altura da tela (460x784 px) com Prévia, Desenho, Texto, Ligar à célula, Lixeira, Cancelar e OK · Inserir > Formas > inserir forma > dois cliques na forma · prints-melhorias/m2-V220-05-formatar-forma.png
V220-06 OK · Retestado na v0.6.265: ao escolher Rosca na janela Inserir gráfico (e também no painel Formatar gráfico), apareceram as 2 réguas (Girar e Tamanho do furo) visíveis e funcionais · Inserir > Gráfico > escolher Rosca > conferir réguas Girar e Tamanho do furo · prints-melhorias/m2-V220-06-rosca-inserir.png

## v0.6.221 · Referências de tabela continuam no Excel salvo
V221-01 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V221-02 FALHA · Retestado na v0.6.265: melhorou em parte — ao digitar =Estoque[@Qtd]*2 em D2, o Excel salvo manteve corretamente Estoque[[#This Row],[Qtd]]*2 (=4); PORÉM ao digitar =SOMA(Estoque[Valor]) em C7, o app calculou 160 na tela mas salvou no Excel como =SUM($C$2:$C$6) em vez de =SUM(Estoque[Valor]) · Abrir planilha com tabela Estoque > digitar =SOMA(Estoque[Valor]) em C7 e =Estoque[@Qtd]*2 em D2 > Salvar como Excel > conferir XML · sem print (confirmado no XML)
V221-03 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print
V221-04 OK · OK em 23/12 na v0.6.228, não refeito · herdado de 23/12 · sem print

## Resumo da Pasta 2
- **Total de itens:** 29
- **OK:** 25
- **PARCIAL:** 2
- **FALHA:** 2
- **NÃO TESTADO:** 0

## Defeitos encontrados na v0.6.265 (do mais grave para o mais leve)
1. [FALHA - V219-03] Células vazias gravadas como texto vazio no Excel agora dão 0 no CONT.VALORES (melhorou), mas ainda voltam gravadas como texto vazio (<c t="s"> apontando para <t></t>) no .xlsx salvo em vez de ficarem realmente vazias. Print: prints-melhorias/m2-V219-03-empty-str.png.
2. [FALHA - V221-02] Ao digitar =SOMA(Estoque[Valor]) dentro do Vértice, o .xlsx salvo ainda troca a referência de tabela por endereço comum (=SUM($C$2:$C$6)). A fórmula de linha =Estoque[@Qtd]*2 já sai certa com o nome da tabela.
3. [PARCIAL - V220-03] O painel Formatar gráfico ainda escurece a planilha atrás com uma película cinza (div.fundo), em vez de deixá-la clara sem escurecer. (O corte das 6 abas no rodapé foi corrigido.) Print: prints-melhorias/m2-V220-03-formatar-grafico.png.
4. [PARCIAL - V220-04] Clicar no texto do título da seção ("Estilos rápidos") no painel Formatar gráfico não recolheu a seção.

## O que mudou de 23/12 (v0.6.228) para 26/12 (v0.6.265)
- CORRIGIDO / FECHADO COMO OK: V218-02 (painel de cor no PC, 18 px era apenas o checkbox nativo dentro de label de 57 px), V219-01 (painel de cor no celular, 22 px era apenas o checkbox nativo dentro de label de 57 px), V220-05 (Formatar forma abre corretamente com dois cliques na forma), V220-06 (réguas Girar e Tamanho do furo aparecem na Rosca em Inserir gráfico e Formatar gráfico).
- MELHOROU EM PARTE: V220-03 (as 6 abas do rodapé do painel Formatar gráfico não cortam mais, mas a película cinza atrás continua); V219-03 (CONT.VALORES agora dá 0, mas o XML salvo ainda grava texto vazio ""); V221-02 (=Estoque[@Qtd]*2 agora salva com o nome da tabela, mas =SOMA(Estoque[Valor]) ainda vira $C$2:$C$6).
- CONTINUA IGUAL: V220-04.

## Problemas nos roteiros
- Nenhum novo problema de roteiro além dos já anotados em 23/12.
