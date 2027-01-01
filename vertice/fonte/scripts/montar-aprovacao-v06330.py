"""Vértice Docs — páginas da v0.6.327 a v0.6.330 (quatro juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06330.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import os
base = open(os.path.join(os.path.dirname(__file__), 'montar-aprovacao-v06289.py'), encoding='utf-8').read().split("pagina('v0.6.287'")[0]
HOJE = os.environ.get('HOJE', '01/01/2027')
base = (base.replace('27/12/2026 · ', HOJE + ' · ').replace('como você pediu em 27/12', 'como você pediu em 01/01').replace('As três versões (v0.6.287 a v0.6.289)', 'As quatro versões (v0.6.327 a v0.6.330)')
        .replace('Testes das três juntas', 'Testes das quatro juntas'))
exec(base)

pagina('v0.6.327', 'A conta aberta não se perde (0.9.23)', NUMS(1) + COMUM + TESTES,
       [
           ('V327-01', 'Abrir uma janela no meio de uma conta', D, AR + '<p>Escrevendo uma conta, ao abrir e fechar uma janela (Imprimir, por exemplo), o teclado parava de chegar na célula. Agora você continua de onde parou, e Esc cancela.</p>', 'De acordo?', []),
           ('V327-02', 'Correção do que eu disse na entrega passada', C, '<p>Falei que o robô tinha achado três falhas de desfazer e refazer. <b>Investiguei, e as três eram alarme falso do próprio robô.</b> O desfazer volta até o começo.</p>', 'Ciente?', []),
       ], 'aprovacao-vertice-v0.6.327.html')

pagina('v0.6.328', 'Planilha igual na tela, no papel e no Excel (0.9.24)', NUMS(17) + COMUM + TESTES,
       [
           ('V328-01', 'Número em fração', D, AR + '<p><b>É o mais importante desta versão.</b> Célula com formato de fração mostrava o número pela metade ("25 /"). Agora mostra 25 31/82. Digitar <b>1 3/4</b> também vira fração, e está na lista de formatos.</p>', 'De acordo?', AD('fracao')),
           ('V328-02', 'Texto girado no papel', D, AR + '<p>O cabeçalho em pé saía deitado e cortado na impressão e no PDF. Agora sai girado, no alinhamento da célula, na tela e no papel.</p>', 'De acordo?', AD('girado')),
           ('V328-03', 'O texto comprido era cortado no papel', D, AR + '<p>O texto que passa da última coluna usada agora sai inteiro. Se não couber na folha, continua na seguinte, como no Excel.</p><p class="alerta"><b>Uma planilha com texto comprido pode ganhar uma folha.</b> É o que o Excel faz.</p>', 'De acordo?', []),
           ('V328-04', 'Formas viradas, balão e texto sublinhado', D, AR + '<p>Forma virada de lado aparecia esticada e fora do lugar. Texto sublinhado dentro de forma saía menor. O que estava escondido no Excel aparecia.</p>', 'De acordo?', AD('formas')),
           ('V328-05', 'Gráfico do Excel com a escala do Excel', D, AR + '<p>A linha começava no menor valor em vez do zero, e a coluna batia no teto. O rótulo escrito à mão agora aparece.</p>', 'De acordo?', AD('grafico')),
           ('V328-06', 'Mais acertos', D, AR + '<p>Título por cima das células pintadas, recuo no papel, largura das colunas com Arial 11 ou Calibri 12, mês em inglês quando o formato pede, regra de cor ligada a uma célula.</p><p>Planilha que veio do Excel sem rodapé não ganha mais o "Página 1 de 1" do aplicativo.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.328.html')

pagina('v0.6.329', 'Quadro e Kanban iguais no papel (0.9.25)', NUMS(7) + COMUM + TESTES,
       [
           ('V329-01', 'O Kanban no PDF e na imagem', D, AR + '<p><b>É a mudança que você mais vai notar.</b> Saía um cartão branco, sem título, sem etiqueta, e o texto parava na 6ª linha. Agora sai igual à tela.</p>', 'De acordo?', AD('kanban')),
           ('V329-02', 'Kanban comprido em várias folhas', D, AR + '<p>Antes encolhia tudo para caber numa folha e não dava para ler.</p>', 'De acordo?', []),
           ('V329-03', 'A foto saía esticada', D, AR + '<p>No PDF e na imagem do quadro. Agora sai como na tela.</p>', 'De acordo?', AD('foto')),
           ('V329-04', 'Post-its e legenda', D, AR + '<p>A linha quebra na mesma palavra da tela. Código, nota GUT, etiqueta e legenda no mesmo lugar e tamanho. O marca-texto acompanha cada linha.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.329.html')

pagina('v0.6.330', 'Página do Excel antigo e do LibreOffice (0.9.26)', NUMS(2) + COMUM + TESTES,
       [
           ('V330-01', 'O .xls e o .ods abrem com a página deles', D, AR + '<p>Folha deitada, margens, cabeçalho, rodapé, área de impressão, títulos repetidos, escala e quebras. Antes abriam com a página padrão do aplicativo.</p>', 'De acordo?', AD('xls')),
           ('V330-02', 'Planilha inteira escolhida travava a tela', D, AR + '<p>Com tudo escolhido, a <b>Estatística Descritiva travava o aplicativo para sempre</b>. Agora abre na hora e usa só até onde há dados. Vale também para Classificar, Remover Duplicatas, Amostragem, Tabela e Filtro.</p>', 'De acordo?', []),
           ('V330-03', 'Os 7 dias para a v1.0.0', C, '<p>' + N['robos'] + '</p><p>A contagem recomeça nesta versão, com você usando no trabalho de verdade.</p>', 'Começamos a contar?', []),
       ], 'aprovacao-vertice-v0.6.330.html')
