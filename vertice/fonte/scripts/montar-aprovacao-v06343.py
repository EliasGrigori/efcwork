"""Vértice Docs — páginas da v0.6.339 a v0.6.343 (duas levas juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06343.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import os
base = open(os.path.join(os.path.dirname(__file__), 'montar-aprovacao-v06289.py'), encoding='utf-8').read().split("pagina('v0.6.287'")[0]
HOJE = os.environ.get('HOJE', '02/01/2027')
base = (base.replace('27/12/2026 · ', HOJE + ' · ').replace('como você pediu em 27/12', 'como você pediu em 01/01').replace('As três versões (v0.6.287 a v0.6.289)', 'As cinco versões (v0.6.339 a v0.6.343)')
        .replace('Testes das três juntas', 'Testes das cinco juntas'))
exec(base)
COMO = lambda *l: [(leg, 's-' + k) for leg, k in l]
NF = 'Funções novas do Excel'

pagina('v0.6.339', 'Gráfico de Superfície, Equação e SmartArt na Planilha (0.9.35)', NUMS(3) + COMUM + TESTES,
       [
           ('V339-01', 'O gráfico de Superfície do Excel não aparecia', D, AR + '<p>Agora aparece, nos quatro tipos do Excel. Dá para criar em Inserir, no botão Radar, Bolhas, Ações e Superfície.</p>', 'De acordo?', AD('superficie') + COMO(('A janela para criar', 'supjan'))),
           ('V339-02', 'Equação na Planilha', NF, '<p>Em Inserir › Equação. Tem equações prontas (média, desvio padrão e outras). Vai para o Excel como equação de verdade. Dois cliques mudam.</p>', 'De acordo?', COMO(('A janela', 'equacao'), ('Na planilha', 'eqposta'))),
           ('V339-03', 'SmartArt na Planilha', NF, '<p>Em Inserir › SmartArt. Vai para o Excel como SmartArt de verdade, e o que vem do Excel abre para mudar os textos.</p>', 'De acordo?', COMO(('A janela', 'smartart'), ('Na planilha', 'saposto'))),
       ], 'aprovacao-vertice-v0.6.339.html')

pagina('v0.6.340', 'Modos de Exibição e Efeitos do tema (0.9.36)', NUMS(4) + COMUM + TESTES,
       [
           ('V340-01', 'Modo de Exibição de Planilha', NF, '<p>Em Exibir. Cada modo guarda o filtro dele. Você filtra só o mamão num modo e a planilha de sempre não muda.</p><p class="alerta">O modo da aba vale aqui no Vértice. Não vai para o Excel.</p>', 'De acordo?', COMO(('Com um modo ligado, o rodapé diz qual', 'modo'), ('A lista dos modos', 'modosaba'))),
           ('V340-02', 'Modos de Exibição Personalizados', NF, '<p>Guarda como a planilha está agora: o que está escondido, o filtro, o zoom e a página. Depois volta com um clique. Vão para o Excel, menos quando a planilha tem Tabela (regra do próprio Excel).</p>', 'De acordo?', COMO(('Como ficou', 'pers'))),
           ('V340-03', 'Efeitos do tema', NF, '<p>Em Layout da Página › Temas › Efeitos. Muda a sombra e o brilho das formas.</p><p class="alerta">Reflexo e sombra de dentro só aparecem no Excel.</p>', 'De acordo?', COMO(('Como ficou', 'efeitos'))),
           ('V340-04', 'O agrupamento agora vai para o Excel', C, '<p>Figuras agrupadas chegavam soltas no Excel. Agora chegam agrupadas e voltam agrupadas. Grupo com equação, SmartArt ou gráfico de Cascata e Funil ainda vai solto.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.340.html')

pagina('v0.6.341', 'Copiar e colar gráficos, imagens e formas (0.9.37)', NUMS(5) + COMUM + TESTES,
       [
           ('V341-01', 'Ctrl+C num gráfico copiava a célula de trás', D, AR + '<p>Agora copia o gráfico. Recortar, colar e duplicar (Ctrl+D) também funcionam, com vários de uma vez. Cola no Word e no WhatsApp como figura.</p><p class="alerta">Em outra planilha, o gráfico entra como imagem, porque os dados dele ficaram na primeira.</p>', 'De acordo?', AD('copiar')),
           ('V341-02', 'Colar print da tela', D, AR + '<p>Não acontecia nada. Agora o print entra como imagem na célula escolhida.</p>', 'De acordo?', COMO(('Como ficou', 'print'))),
           ('V341-03', 'Botão direito em cima do gráfico', C, '<p>Agora tem os comandos do próprio objeto.</p>', 'De acordo?', AD('botao')),
           ('V341-04', 'Célula inteira em sobrescrito ou subscrito', D, AR + '<p>Vinha do Excel com a letra de tamanho normal. Agora aparece pequena, como lá.</p>', 'De acordo?', AD('sobre')),
           ('V341-05', 'Lugar vazio do SmartArt saía no papel', D, '<p>O aviso [Texto] ajuda na tela, mas saía na impressão. Não sai mais.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.341.html')

pagina('v0.6.342', 'Teclas do Excel que faltavam (0.9.38)', NUMS(4) + COMUM + TESTES,
       [
           ('V342-01', 'Shift+Home e Ctrl+Shift+End não escolhiam as células', D, AR + '<p>Só levavam o cursor. Agora escolhem do lugar onde você está até o começo da linha ou até o fim dos dados.</p>', 'De acordo?', []),
           ('V342-02', 'F4 repete a última ação', NF, '<p>Pintou uma célula? Clique em outra e aperte F4. Vale para letra, cor, borda, mesclar, e para inserir, excluir e esconder linha ou coluna.</p>', 'De acordo?', []),
           ('V342-03', 'Setas movem o gráfico escolhido', NF, '<p>Com Ctrl, anda devagar. Tab passa para o próximo objeto.</p>', 'De acordo?', COMO(('Gráfico movido com as setas', 'setas'))),
           ('V342-04', 'Outras teclas', NF, '<p>F8 estende a seleção. Ctrl+[ vai às células que a conta usa. Ctrl+Shift+9 mostra linhas escondidas. Alt+F1 abre o gráfico. Alt+Page Down anda para o lado. A lista completa está em Atalhos do teclado.</p>', 'De acordo?', COMO(('Com F8, o rodapé avisa', 'f8'))),
       ], 'aprovacao-vertice-v0.6.342.html')

pagina('v0.6.343', 'Apontar com o mouse nas janelas, como no Excel (0.9.39)', NUMS(5) + COMUM + TESTES,
       [
           ('V343-01', 'Validação de Dados: clicar na planilha em vez de escrever', 'O que você pediu em 01/01', AR + '<p>Agora, com a janela aberta, você clica e arrasta nas células e o endereço entra sozinho. A letra da coluna dá a coluna toda e o número dá a linha toda.</p>', 'De acordo?', AD('validacao') + COMO(('Arrastando: a janela sai da frente', 'arrasta'), ('Soltou: o endereço está na Fonte', 'apontou'))),
           ('V343-02', 'Um campo só, chamado Fonte', 'O que você pediu em 01/01', '<p>Saíram as duas bolinhas. Na Fonte você aponta as células ou escreve os itens, assim: Sim;Não. As abas e as opções têm os nomes do Excel.</p>', 'De acordo?', []),
           ('V343-03', 'A lista pode estar em outra aba', 'O que você pediu em 01/01', '<p>Com a janela aberta, clique na outra aba e aponte lá. Depois do OK, o Vértice volta para a aba de antes. Se a fonte for a coluna de uma Tabela, item novo na tabela entra na lista sozinho.</p>', 'De acordo?', COMO(('Apontando em outra aba', 'outraaba'))),
           ('V343-04', 'O mesmo nas outras janelas', C, '<p>Gráfico, Solver, Filtro Avançado, Análise de Dados, Consolidar, Tabela de Dados, Atingir Meta, Cenários, Minigráficos, Formatação Condicional, Proteção e Títulos de Impressão também só aceitavam escrever. Agora todas aceitam apontar.</p>', 'De acordo?', COMO(('Solver, com o botão de escolher em cada campo', 'solverap'))),
           ('V343-05', 'A janela anda pelo título', C, '<p>Segure o título e arraste, se ela estiver na frente do que você quer ver.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.343.html')
