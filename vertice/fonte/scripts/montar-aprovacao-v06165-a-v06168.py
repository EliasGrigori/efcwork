"""Vértice Docs — páginas de aprovação das v0.6.165 a v0.6.168 (lote 0.8.0: Equação, SmartArt e WordArt, Desenhar), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06165-a-v06168.py <pasta com v0.6.16x/fotos> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}'
         '.pergunta{background:#e8f0fc;border-left:4px solid #2f6fd1;padding:8px 10px}.sug{background:#eef7ea;border-left:4px solid #3c8a3a;padding:8px 10px}</style>')


def foto(pasta, nome):
    im = Image.open(os.path.join(raiz, pasta, 'fotos', nome + '.png')).convert('RGB')
    if im.width > 1400: im = im.resize((1400, im.height * 1400 // im.width))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def pagina(versao, subtitulo, pasta, resumo, itens, arquivo):
    partes, grupo = [], None
    for cod, titulo, g, texto, pergunta, fotos in itens:
        if g != grupo:
            partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
        figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(p, k)}" alt="{html.escape(leg)}"></figure>' for leg, k, p in [(f[0], f[1], f[2] if len(f) > 2 else pasta) for f in fotos])
        partes.append(f'''<article class="item" data-cod="{cod}" data-titulo="{html.escape(titulo)}">
  <div class="cab"><b class="cod">{cod}</b><h3>{html.escape(titulo)}</h3></div>
  <div class="txt">{texto}<p class="q">{html.escape(pergunta)}</p></div>
  {f'<div class="fotos">{figs}</div>' if fotos else ''}
  <div class="resp">
    <label class="op sim"><input type="radio" name="{cod}" value="APROVADO">Aprovado</label>
    <label class="op nao"><input type="radio" name="{cod}" value="REPROVADO">Reprovado</label>
    <textarea placeholder="Comentário (opcional)" aria-label="Comentário {cod}"></textarea>
  </div>
</article>''')
    n = len(itens)
    out = (MODELO.replace('{{ITENS}}', EXTRA + '\n'.join(partes)).replace('{{RESUMO}}', resumo).replace('{{VERSAO}}', versao)
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>09/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B = 'A. O que entrou', 'B. Números e limites'
COMUM = ('<p><b>Regressão (no estado final, v0.6.168):</b> 1.077 regras (25 novas); navegador 276/276 (2 pulados pelo servidor de teste); as 39 suítes do Documento da lista passam; '
         'Revisão e Referências passam (alterações 15, comentários 17, comparar 8, ortografia 10, bibliografia 13, campos do Word 16, códigos 13, legendas 15, notas 15, sumário 16); '
         'as dos lotes anteriores passam (janela 18, localizar 19, mala 20, modelos 20, efeitos 13, exibir 17, fonte 14, estilos 16, parágrafo 11); '
         'a testar-partes-doc dá 8 de 9: o caso que falta usa um Word de teste que fica na pasta do Cwork e não está nesta máquina (igual na v0.6.164 publicada); '
         'paginação 6/6 contra o LibreOffice; ida e volta 55; Word de fora 5/5. Suítes novas: equação 28/28, SmartArt e WordArt 15/15, Desenhar 18/18. '
         'Auditoria: Código e Rapidez sem piora; Segurança com os mesmos 2 avisos de sempre (a palavra SENHA no nome de uma constante de teste e numa linha da memória; nenhuma senha de verdade). '
         'O app (o que abre primeiro) foi de 1.298.644 para 1.321.680 bytes (+1,8%: as listas da faixa da Equação, do SmartArt e do WordArt); o resto (editor da equação, SmartArt, tinta, fonte de matemática) só carrega quando você usa.</p>')
nada = '<li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.165', '0.8.0a Equação com botões e símbolos', 'v0.6.165',
       '<div class="nums"><span>suíte nova: 21 casos da equação</span><span>13 regras novas (com as da v0.6.166)</span><span>navegador 276/276</span></div>'
       '<ul><li>Ramo <code>lote0800</code>, em cima da v0.6.164 publicada. As quatro versões do lote 0.8.0 foram feitas juntas (sua resposta: 4 versões).</li>'
       '<li>Prontas do Word <b>e as de qualidade</b> (média, desvio padrão, coeficiente de variação, erro relativo), como você escolheu.</li>' + nada + '</ul>' + COMUM,
       [
           ('V165-01', 'Inserir › Símbolos › Equação (com as prontas)', A,
            '<p>O botão <b>Equação</b> fica antes de Símbolo, como no Word. Clicar põe uma equação nova; a setinha abre as <b>13 prontas</b>: as do Word (Área do Círculo, Teorema Binomial, Expansão de uma Soma, Série de Fourier, Teorema de Pitágoras, Fórmula Quadrática (Bhaskara), Série de Taylor e duas Identidades Trigonométricas) '
            'e as de qualidade (Média, Desvio Padrão da amostra, Coeficiente de Variação e Erro Relativo), cada uma desenhada na lista. No fim da lista, Inserir Nova Equação.</p>',
            'Está bom?', [('Antes (v0.6.164)', 'antes-inserir'), ('Depois', 'depois-inserir'), ('As prontas', 'prontas')]),
           ('V165-02', 'Escrever a equação: Alt+= e a aba Equação', A,
            '<p><b>Alt+=</b> (ou o botão) põe a caixa da equação com "Digite a equação aqui." e abre a aba <b>Equação</b> sozinha; clicar fora volta para a aba de antes. '
            'Escreve-se com o cursor dentro da equação: as setas andam pelos lugares (numerador, denominador, expoente), Backspace apaga, o hífen vira sinal de menos. '
            'As <b>11 Estruturas</b> do Word: Fração, Índice, Radical, Integral, Operador Grande, Colchete, Função, Destaque (acento), Limite e Log, Operador e Matriz, cada lista desenhada. '
            'Com algo escolhido, a estrutura entra em volta dele (a+b vira a raiz de a+b), como no Word.</p>',
            'Está bom?', [('A caixa nova', 'nova-equacao'), ('Estruturas › Fração', 'estruturas-fracao'), ('x = a/(b−1) escrita com o cursor', 'escrevendo')]),
           ('V165-03', 'Símbolos da equação', A,
            '<p>Os 8 grupos do Word (Matemática Básica, Letras Gregas, Símbolos Semelhantes a Letras, Operadores, Setas, Relações Negadas, Scripts, Geometria), escolhidos na lista de cima.</p>',
            'Está bom?', [('Símbolos', 'simbolos')]),
           ('V165-04', 'Exibição ou Em Linha, Justificação e Comandos de Estrutura', A,
            '<p><b>Exibição</b>: a equação fica sozinha no parágrafo, centralizada (com texto em volta, ela vai para um parágrafo só dela). <b>Em Linha</b>: dentro da frase (A = πr² no meio do texto). '
            '<b>Justificação</b>: Esquerda, Direita, Centralizado, Centralizado como Grupo. O <b>botão direito</b> dentro da equação (ou o botão da caixa) abre o menu do Word: Profissional/Linear, Em Linha/Exibição, Número da Equação, Justificação e os comandos da estrutura '
            '(trocar o tipo da fração, inserir ou excluir linha e coluna da matriz, e assim por diante).</p>',
            'Está bom?', [('O menu da equação (botão direito na fração)', 'comandos'), ('Em exibição, em linha no texto e a matriz', 'documento')]),
           ('V165-05', 'Gravada como a equação do Word', A,
            '<p>A equação vai para o .docx em <b>OMML</b>, o formato do Word (m:oMath em linha, m:oMathPara em exibição), e volta igual ao abrir de novo; equação feita no Word (somatório, colchetes que crescem, acento, matriz, função) aparece certa. '
            'O LibreOffice abre e desenha (foto na página da v0.6.166). Na tela e na impressão, a letra é a Cambria Math do aparelho; sem ela, a <b>STIX Two Math</b> (livre, licença OFL, nos créditos), que só carrega quando o documento tem equação.</p>',
            'Está bom?', []),
           ('V165-06', 'Números e limites', B,
            '<p>Suíte nova testar-equacao-doc (21 casos desta versão); 13 regras novas da equação (contando as da v0.6.166). Limites novos: '
            '<b>L-97</b> (a equação é desenhada pelo navegador, em MathML; o espaçamento pode ficar um pouco diferente do Word, o arquivo é o mesmo). '
            '<b>L-98</b> (Tinta para Matemática, a equação escrita à mão, não faz parte deste lote).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.165.html')

pagina('v0.6.166', '0.8.0b Equação por Unicode e LaTeX, Converter, Texto Normal e Número', 'v0.6.166',
       '<div class="nums"><span>7 casos novos na suíte da equação (28/28)</span><span>navegador 276/276</span></div>'
       '<ul><li>Como no Word: escreve-se na linha e o <b>espaço monta</b> a equação.</li>' + nada + '</ul>',
       [
           ('V166-01', 'Conversões: Unicode (o padrão) e LaTeX', A,
            '<p>Grupo <b>Conversões</b> na aba Equação. Com <b>Unicode</b> (ligado no começo, como no Word), escrever <code>y=x^2+a/b</code> e dar espaço monta x² e a fração; <code>\\alpha</code> vira α, <code>\\sum</code> vira ∑, e assim por diante (as palavras do Word). '
            'Com <b>LaTeX</b>, <code>\\frac{1}{2}</code> vira fração e <code>\\sqrt[3]{x}</code> raiz cúbica. A escolha fica guardada neste aparelho.</p>',
            'Está bom?', [('A faixa com Conversões', 'conversoes'), ('Escrevendo na linha', 'unicode-antes'), ('Depois do espaço', 'unicode-depois')]),
           ('V166-02', 'Converter: Profissional e Linear', A,
            '<p><b>Atual – Profissional</b> e <b>Atual – Linear</b> (só esta equação), <b>Tudo – Profissional</b> e <b>Tudo – Linear</b> (todas do documento). Linear mostra a equação numa linha, para editar como texto; Profissional monta de novo.</p>',
            'Está bom?', [('O menu Converter', 'converter-menu'), ('A equação em Linear', 'linear')]),
           ('V166-03', 'Número da Equação (#) e Texto Normal', A,
            '<p><b>Número</b> (em Opções e no menu da equação) põe (1) na margem direita, com a equação no meio; a próxima ganha (2); clicar de novo tira. Escrito à mão, <code>E=mc^2#(5)</code> e Enter numera, como no Word. '
            '<b>Texto Normal</b> faz o que for escrito entrar como texto comum dentro da equação (palavras como "para todo", sem itálico).</p>',
            'Está bom?', [('LaTeX montado e as equações numeradas', 'latex-numero')]),
           ('V166-04', 'No LibreOffice', A,
            '<p>O .docx com todas as equações das duas versões aberto no LibreOffice (conferente de fora): frações, raiz, matriz, a equação em linha no texto e as numeradas.</p>',
            'Está bom?', [('PDF do LibreOffice', 'libreoffice-equacoes')]),
           ('V166-05', 'Números e limites', B,
            '<p>7 casos novos (a suíte da equação passa 28/28). Limite novo: <b>L-99</b> (no LibreOffice o número da equação aparece embaixo dela; no Word e aqui, na margem direita, como o Word grava).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.166.html')

pagina('v0.6.167', '0.8.0c SmartArt e WordArt', 'v0.6.167',
       '<div class="nums"><span>suíte nova 15/15 (na v0.6.166: 0/15)</span><span>5 regras novas</span><span>20 layouts + PDCA</span></div>'
       '<ul><li>SmartArt <b>gravado como o do Word</b>, com o desenho junto (sua resposta); cerca de 20 layouts com processo, ciclo PDCA, hierarquia, lista, pirâmide e matriz.</li>' + nada + '</ul>',
       [
           ('V167-01', 'Inserir › Ilustrações › SmartArt', A,
            '<p>A janela do Word: grupos Todos, Lista, Processo, Ciclo, Hierarquia, Relação, Matriz, Pirâmide e <b>Qualidade</b> (com o Ciclo PDCA pronto: Planejar, Fazer, Checar, Agir). Os 20 layouts aparecem desenhados; o escolhido mostra a prévia e para que serve.</p>',
            'Está bom?', [('Escolher Elemento Gráfico SmartArt', 'janela')]),
           ('V167-02', 'A aba Design do SmartArt e o Painel de Texto', A,
            '<p>Com o SmartArt escolhido aparece a aba <b>Design do SmartArt</b>: Adicionar Forma (Depois, Antes, Acima, Abaixo), Promover, Rebaixar, Painel de Texto, Layouts, Alterar Cores, Redefinir Elemento Gráfico, Posição, Quebra de Texto e Tamanho. '
            'No <b>Painel de Texto</b>, cada linha é uma forma: escrever troca o texto, Enter cria outra, Tab rebaixa e Shift+Tab promove.</p>',
            'Está bom?', [('O Ciclo PDCA e a aba', 'pdca'), ('Painel de Texto', 'painel')]),
           ('V167-03', 'Layouts e Alterar Cores', A,
            '<p>Trocar o layout redesenha com o mesmo texto; <b>Alterar Cores</b> tem as 9 combinações do Word (Colorido, Ênfase 1 a 6...).</p>',
            'Está bom?', [('Layouts', 'layouts'), ('Alterar Cores', 'cores'), ('Hierarquia, Processo e Pirâmide', 'varios')]),
           ('V167-04', 'Gravado como o SmartArt do Word (e no LibreOffice)', A,
            '<p>O .docx leva as 5 partes do SmartArt do Word (dados, layout, estilo, cores e o desenho pronto) com as ligações certas; o Word abre editável e o LibreOffice desenha. SmartArt feito no Word aparece aqui com as formas e os textos.</p>',
            'Está bom?', [('PDF do LibreOffice', 'libreoffice-smartart')]),
           ('V167-05', 'WordArt e os Estilos de WordArt', A,
            '<p>Inserir › Texto › <b>WordArt</b>: os 15 estilos do Word; entra com "Seu texto aqui". No Formato da Forma, o grupo <b>Estilos de WordArt</b>: Estilos Rápidos, Preenchimento do Texto, Contorno do Texto e Efeitos de Texto › <b>Transformar</b> (as 12 formas: arco, círculo, onda, divisa, inclinação, inflar...). '
            'Os efeitos vão como os do Word 2010 (brilho, sombra, reflexo, contorno e preenchimento do texto).</p>',
            'Está bom?', [('Inserir › WordArt', 'wordart-galeria'), ('Estilos Rápidos', 'wordart-estilos'), ('Transformar', 'transformar'), ('O WordArt em arco', 'wordart')]),
           ('V167-06', 'Conserto achado ao montar as fotos', A,
            '<p class="alerta">Ao montar as fotos, o LibreOffice não abriu um documento com WordArt <b>transformado</b>: o Transformar deixava uma etiqueta sobrando no arquivo. Consertado (a troca agora tira a etiqueta inteira) e a suíte ganhou um caso que salva depois do Transformar e abre no LibreOffice '
            '(falha sem o conserto, passa com ele). O mesmo jeito errado de procurar estava na leitura do contorno do SmartArt e também foi acertado.</p>',
            'Está bom?', []),
           ('V167-07', 'Números e limites', B,
            '<p>Suíte nova testar-smartart-doc 15/15; 5 regras novas. Limites novos: '
            '<b>L-100</b> (os layouts são desenhados aqui com regras próprias parecidas com as do Word; ao abrir no Word ele refaz o desenho pelo layout dele, então posições e tamanhos podem mudar um pouco). '
            '<b>L-101</b> (Estilos de SmartArt em 3D e trocar a forma de uma peça só do SmartArt não fazem parte).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.167.html')

pagina('v0.6.168', '0.8.0d A aba Desenhar e Ocultar Tinta', 'v0.6.168',
       '<div class="nums"><span>suíte nova 18/18 (na v0.6.167: 0/18)</span><span>7 regras novas</span><span>tinta gravada como a do Word</span></div>'
       '<ul><li>Desenhar <b>como no Word</b>, gravando como tinta do Word (sua resposta). Funciona com mouse, caneta e dedo (na tela de toque, com uma caneta ligada o dedo desenha em vez de rolar).</li>' + nada + '</ul>',
       [
           ('V168-01', 'A aba Desenhar', A,
            '<p>Entre Inserir e Design, como no Word: <b>Ferramentas de Desenho</b> (Selecionar, Seleção a Laço, Borracha, as canetas e Adicionar Caneta), <b>Converter</b> (Tinta para Forma), <b>Inserir</b> (Tela de Desenho) e <b>Repetição</b> (Repetição da Tinta). Cabe em 1366 px.</p>',
            'Está bom?', [('A aba Desenhar', 'aba')]),
           ('V168-02', 'Caneta, Lápis, Marca-texto e Adicionar Caneta', A,
            '<p>Começa com 5 canetas (preta, vermelha, azul, marca-texto amarelo e lápis). Clicar liga; o cursor vira um ponto da cor. Os traços feitos em seguida viram <b>uma tinta só</b>, na frente do texto e presa ao parágrafo; '
            'o marca-texto fica transparente por cima do texto e o lápis tem grão. Clicar de novo na caneta ligada abre a <b>espessura</b> e as <b>16 cores</b>; a lixeira no canto exclui a caneta. '
            '<b>Adicionar Caneta</b> põe mais uma (Caneta, Lápis ou Marca-texto). As canetas ficam guardadas neste aparelho.</p>',
            'Está bom?', [('Desenhando', 'desenho'), ('Espessura e cor', 'menu-caneta'), ('Adicionar Caneta', 'adicionar-caneta')]),
           ('V168-03', 'Borracha', A,
            '<p><b>Borracha de Traço</b> apaga o traço inteiro em que passa (a tinta some quando fica vazia); <b>Borracha de Ponto</b> e <b>de Ponto Pequena</b> apagam só por onde passam, cortando o traço em dois.</p>',
            'Está bom?', [('As borrachas', 'borracha')]),
           ('V168-04', 'Selecionar e Seleção a Laço', A,
            '<p><b>Selecionar</b> para de desenhar e volta ao texto (o teclado escreve no documento); clicar num traço escolhe a tinta (Delete apaga, Ctrl+Z volta). '
            '<b>Seleção a Laço</b>: faça uma volta em torno dos traços; os de dentro ficam marcados; arrastar move, Delete apaga, Esc desmarca.</p>',
            'Está bom?', [('Laço em volta do rabisco e da seta', 'laco')]),
           ('V168-05', 'Tinta para Forma', A,
            '<p>Ligado, o traço que parece uma forma vira a forma do Word, sem preenchimento e com a cor e a espessura da caneta: linha, retângulo, losango, triângulo, triângulo retângulo, pentágono, hexágono e elipse. O rabisco que não parece forma fica como tinta.</p>',
            'Está bom?', [('Retângulo, elipse e triângulo à mão viraram formas', 'tinta-para-forma')]),
           ('V168-06', 'Tela de Desenho', A,
            '<p>Põe no cursor uma área de desenho alinhada com o texto (moldura tracejada ao passar o mouse e com caneta ligada). A tinta feita dentro dela fica dentro dela e anda com o texto.</p>',
            'Está bom?', [('Tela de Desenho com o croqui', 'tela')]),
           ('V168-07', 'Repetição da Tinta', A,
            '<p>Redesenha a tinta do documento traço por traço, na ordem. A barra embaixo tem Voltar um traço, Reproduzir/Pausar, Avançar um traço e a régua (arrastar leva a qualquer ponto); Esc fecha e a tinta volta inteira.</p>',
            'Está bom?', [('No meio da repetição', 'repeticao')]),
           ('V168-08', 'Revisão › Tinta › Ocultar Tinta', A,
            '<p>Esconde a tinta na tela (sem apagar) e mostra de novo. Para o grupo novo caber em 1366 px sem empurrar Comparar e Proteger para o "Mais", os botões grandes da aba Revisão ficaram um pouco mais justos (no máximo 70 px de largura; os nomes quebram em duas linhas) '
            'e o Ocultar Tinta fica como os botões pequenos da Fala (só o ícone quando a tela aperta).</p>',
            'Está bom?', [('Antes (v0.6.164)', 'antes-revisao'), ('Depois', 'depois-revisao'), ('Tinta escondida', 'ocultar')]),
           ('V168-09', 'Gravada como a tinta do Word (e no LibreOffice)', A,
            '<p>Cada tinta vai como a do Word: o desenho em <b>InkML</b> (word/ink) com a ligação e o tipo certos, mais uma <b>figura PNG de reserva</b> para quem não lê tinta. A Tela de Desenho vai como a do Word, com as tintas dentro. '
            'Tinta feita no Word aparece aqui com as cores e a espessura dele. Ao gravar, a tinta antiga que ficou sem uso (depois da borracha ou do desfazer) não vai para o arquivo. O LibreOffice mostra as figuras.</p>',
            'Está bom?', [('PDF do LibreOffice', 'libreoffice-tinta')]),
           ('V168-10', 'Números e limites', B,
            '<p>Suíte nova testar-tinta-doc 18/18; 7 regras novas. Achados ao montar as fotos e já consertados: o 1.º traço logo depois de escolher a caneta podia virar seleção de texto (a tinta agora já fica pronta ao abrir a aba); '
            'a Tinta para Forma às vezes desenhava o triângulo como retângulo; a Tela com tinta não aparecia no LibreOffice. Limites novos: '
            '<b>L-102</b> (a pressão da caneta não muda a espessura: a tinta sai com a espessura escolhida, como o "ignorar pressão" do Word). '
            '<b>L-103</b> (no LibreOffice e em programas sem tinta aparece a figura de reserva: o marca-texto fica como uma figura clara por cima do texto, e mudar o tamanho da tinta aqui não redesenha essa figura). '
            '<b>L-104</b> (a Repetição segue a ordem do documento e dos traços, não o relógio de quando cada traço foi feito em documentos do Word; os efeitos de caneta do Word, como arco-íris e galáxia, aparecem na cor base).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.168.html')
