# Roteiro do Grok · Vértice Docs v0.6.168 (0.8.0d A aba Desenhar e Ocultar Tinta)

Use só dados inventados. Teste na v0.6.228 (a versão está incluída nela).

> Roteiro refeito em 23/12/2026 pelos itens da página de aprovação desta versão (o original não estava à mão). O conteúdo de cada item é o que foi entregue e aprovado.

## Conferir item por item

### V168-01 · A aba Desenhar
- Entre Inserir e Design, como no Word: Ferramentas de Desenho (Selecionar, Seleção a Laço, Borracha, as canetas e Adicionar Caneta), Converter (Tinta para Forma), Inserir (Tela de Desenho) e Repetição (Repetição da Tinta). Cabe em 1366 px.

### V168-02 · Caneta, Lápis, Marca-texto e Adicionar Caneta
- Começa com 5 canetas (preta, vermelha, azul, marca-texto amarelo e lápis). Clicar liga; o cursor vira um ponto da cor. Os traços feitos em seguida viram uma tinta só, na frente do texto e presa ao parágrafo; o marca-texto fica transparente por cima do texto e o lápis tem grão. Clicar de novo na caneta ligada abre a espessura e as 16 cores; a lixeira no canto exclui a caneta. Adicionar Caneta põe mais uma (Caneta, Lápis ou Marca-texto). As canetas ficam guardadas neste aparelho.

### V168-03 · Borracha
- Borracha de Traço apaga o traço inteiro em que passa (a tinta some quando fica vazia); Borracha de Ponto e de Ponto Pequena apagam só por onde passam, cortando o traço em dois.

### V168-04 · Selecionar e Seleção a Laço
- Selecionar para de desenhar e volta ao texto (o teclado escreve no documento); clicar num traço escolhe a tinta (Delete apaga, Ctrl+Z volta). Seleção a Laço: faça uma volta em torno dos traços; os de dentro ficam marcados; arrastar move, Delete apaga, Esc desmarca.

### V168-05 · Tinta para Forma
- Ligado, o traço que parece uma forma vira a forma do Word, sem preenchimento e com a cor e a espessura da caneta: linha, retângulo, losango, triângulo, triângulo retângulo, pentágono, hexágono e elipse. O rabisco que não parece forma fica como tinta.

### V168-06 · Tela de Desenho
- Põe no cursor uma área de desenho alinhada com o texto (moldura tracejada ao passar o mouse e com caneta ligada). A tinta feita dentro dela fica dentro dela e anda com o texto.

### V168-07 · Repetição da Tinta
- Redesenha a tinta do documento traço por traço, na ordem. A barra embaixo tem Voltar um traço, Reproduzir/Pausar, Avançar um traço e a régua (arrastar leva a qualquer ponto); Esc fecha e a tinta volta inteira.

### V168-08 · Revisão › Tinta › Ocultar Tinta
- Esconde a tinta na tela (sem apagar) e mostra de novo. Para o grupo novo caber em 1366 px sem empurrar Comparar e Proteger para o "Mais", os botões grandes da aba Revisão ficaram um pouco mais justos (no máximo 70 px de largura; os nomes quebram em duas linhas) e o Ocultar Tinta fica como os botões pequenos da Fala (só o ícone quando a tela aperta).

### V168-09 · Gravada como a tinta do Word (e no LibreOffice)
- Cada tinta vai como a do Word: o desenho em InkML (word/ink) com a ligação e o tipo certos, mais uma figura PNG de reserva para quem não lê tinta. A Tela de Desenho vai como a do Word, com as tintas dentro. Tinta feita no Word aparece aqui com as cores e a espessura dele. Ao gravar, a tinta antiga que ficou sem uso (depois da borracha ou do desfazer) não vai para o arquivo. O LibreOffice mostra as figuras.

### V168-10 · Números e limites
- Suíte nova testar-tinta-doc 18/18; 7 regras novas. Achados ao montar as fotos e já consertados: o 1.º traço logo depois de escolher a caneta podia virar seleção de texto (a tinta agora já fica pronta ao abrir a aba); a Tinta para Forma às vezes desenhava o triângulo como retângulo; a Tela com tinta não aparecia no LibreOffice. Limites novos: L-102 (a pressão da caneta não muda a espessura: a tinta sai com a espessura escolhida, como o "ignorar pressão" do Word). L-103 (no LibreOffice e em programas sem tinta aparece a figura de reserva: o marca-texto fica como uma figura clara por cima do texto, e mudar o tamanho da tinta aqui não redesenha essa figura). L-104 (a Repetição segue a ordem do documento e dos traços, não o relógio de quando cada traço foi feito em documentos do Word; os efeitos de caneta do Word, como arco-íris e galáxia, aparecem na cor base).

## Outros erros para procurar
- O mesmo item no celular (390×844) e deitado (844×390), e no tema escuro.
- Ctrl+Z logo depois de cada ação volta tudo?
- Salve no formato do Office (Word ou Excel), abra de novo no Vértice e, se tiver, no Office de verdade: ficou igual?

## Revisão total (R39)
Além do que mudou, passe pelo resto do sistema procurando o que pode ter quebrado.

## Precisamos de você
Mande o resultado item por item (OK, PARCIAL ou FALHA, com print e os passos).
