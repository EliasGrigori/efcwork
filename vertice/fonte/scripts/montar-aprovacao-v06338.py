"""Vértice Docs — páginas da v0.6.331 a v0.6.338 (oito juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06338.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import os
base = open(os.path.join(os.path.dirname(__file__), 'montar-aprovacao-v06289.py'), encoding='utf-8').read().split("pagina('v0.6.287'")[0]
HOJE = os.environ.get('HOJE', '01/01/2027')
base = (base.replace('27/12/2026 · ', HOJE + ' · ').replace('como você pediu em 27/12', 'como você pediu em 01/01').replace('As três versões (v0.6.287 a v0.6.289)', 'As oito versões (v0.6.331 a v0.6.338)')
        .replace('Testes das três juntas', 'Testes das oito juntas'))
exec(base)
COMO = lambda *l: [(leg, 's-' + k) for leg, k in l]
NF = 'Funções novas do Excel'

pagina('v0.6.331', 'Filtro Avançado e Análise de Dados (0.9.27)', NUMS(3) + COMUM + TESTES,
       [
           ('V331-01', 'Filtro Avançado', NF, '<p>Em Dados › Avançado. Você escreve as condições em células e o filtro segue. Filtra no lugar ou copia o resultado para outro canto, e pode tirar os repetidos.</p>', 'De acordo?', COMO(('Como ficou', 'filtro'))),
           ('V331-02', 'Análise de Dados, com as 19 ferramentas', NF, '<p>Em Dados › Análise de Dados: Anova, Correlação, Regressão, Histograma, Teste-T, Teste-F, Média Móvel e as outras. <b>O resultado fica ligado aos dados:</b> mudou um número, a tabela acompanha.</p>', 'De acordo?', COMO(('A janela', 'analise'), ('O resultado da Anova', 'anova'))),
           ('V331-03', 'Mais quatro funções', NF, '<p>FILTROXML, CONVERTEREURO, DBCS e FONÉTICA.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.331.html')

pagina('v0.6.332', 'Gráficos de Radar, Bolhas e Ações (0.9.28)', NUMS(2) + COMUM + TESTES,
       [
           ('V332-01', 'O Radar do Excel aparecia como linha', D, AR + '<p>Agora aparece como Radar, com ou sem preenchimento. Bom para a ficha sensorial.</p>', 'De acordo?', AD('graficos')),
           ('V332-02', 'Bolhas e Ações', NF, '<p>Os três têm um botão próprio em Inserir, ao lado dos gráficos. Vão e voltam do Excel e do LibreOffice.</p>', 'De acordo?', COMO(('Bolhas', 'bolhas'), ('Ações', 'acoes'))),
       ], 'aprovacao-vertice-v0.6.332.html')

pagina('v0.6.333', 'Caixa de Seleção e outras (0.9.29)', NUMS(5) + COMUM + TESTES,
       [
           ('V333-01', 'Caixa de Seleção na célula', D, AR + '<p>A caixa de seleção do Excel novo aparecia como VERDADEIRO e FALSO. Agora é a caixa: um clique marca, e vai para o Excel como caixa. Em Inserir › Caixa de Seleção.</p>', 'De acordo?', AD('caixa')),
           ('V333-02', 'Cálculo manual', NF, '<p>Em Fórmulas, o botão <b>Automático</b>. Desligado, as contas esperam o Calcular Agora (F9). Ajuda em planilha pesada. O rodapé avisa "Calcular" quando há conta esperando.</p>', 'De acordo?', COMO(('Cálculo manual: o rodapé avisa', 'manual'))),
           ('V333-03', 'Célula em Foco', NF, '<p>Em Exibir. Pinta a linha e a coluna de onde você está. Não muda a planilha nem sai no papel.</p>', 'De acordo?', COMO(('Como ficou', 'foco'))),
           ('V333-04', 'Mais comandos', NF, '<p>Limpar Tudo, Comentários e Hiperlinks; Novo Estilo de Célula; Copiar como Imagem; Largura Padrão; Usadas Recentemente, em Inserir Função.</p>', 'De acordo?', []),
           ('V333-05', 'Limpar Formatos deixava a cor', D, AR + '<p>Com a coluna ou a linha inteira escolhida, a cor ficava. Agora sai.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.333.html')

pagina('v0.6.334', 'Dividir a tela da planilha (0.9.30)', NUMS(1) + COMUM + TESTES,
       [
           ('V334-01', 'Ver duas partes da mesma planilha', NF, '<p>Em Exibir › Dividir. Cada parte rola sozinha, em cima e embaixo ou lado a lado. Dá para ver o começo e o total ao mesmo tempo.</p><p class="alerta">Vale enquanto o arquivo está aberto. A divisão não vai gravada para o Excel.</p>', 'De acordo?', COMO(('Como ficou', 'dividir'))),
       ], 'aprovacao-vertice-v0.6.334.html')

pagina('v0.6.335', 'Solver (0.9.31)', NUMS(1) + COMUM + TESTES,
       [
           ('V335-01', 'O Solver do Excel', NF, '<p>Em Dados › Solver. Acha o melhor resultado dentro dos limites que você der. Exemplo da foto: quantos hectares de mamão e de acerola dão mais ganho, com a água e as horas que existem (números inventados).</p><p>Tem os três métodos do Excel, número inteiro, sim ou não, e os relatórios de Resposta e de Sensibilidade. O modelo vai e volta no arquivo do Excel.</p>', 'De acordo?', COMO(('A janela', 'solver'), ('O relatório', 'relatorio'))),
       ], 'aprovacao-vertice-v0.6.335.html')

pagina('v0.6.336', 'Temas da planilha (0.9.32)', NUMS(1) + COMUM + TESTES,
       [
           ('V336-01', 'Trocar as cores e as letras de uma vez', NF, '<p>Em Layout da Página › Temas. Muda tabela, gráfico, formas e células que usam cor do tema. Cor escolhida à mão não muda, como no Excel.</p><p class="alerta">Gráfico feito aqui com as cores do próprio Vértice não segue o tema. O que veio do Excel segue.</p>', 'De acordo?', COMO(('A lista, com o tema de antes', 'temal'), ('Depois de escolher Faceta', 'tema'))),
       ], 'aprovacao-vertice-v0.6.336.html')

pagina('v0.6.337', 'Organizar figuras e gráficos (0.9.33)', NUMS(1) + COMUM + TESTES,
       [
           ('V337-01', 'Painel de Seleção, ordem, alinhar e agrupar', NF, '<p>Escolha vários com Ctrl e clique. Dá para alinhar, distribuir, trazer para a frente, esconder e agrupar. O botão fica na barrinha do objeto e em Layout da Página.</p><p class="alerta">A ordem, o lugar e o que está escondido vão para o Excel. O agrupamento não vai: lá eles chegam soltos.</p>', 'De acordo?', COMO(('Dois gráficos agrupados', 'organizar'))),
       ], 'aprovacao-vertice-v0.6.337.html')

pagina('v0.6.338', 'Obter Dados, Navegação e Acessibilidade (0.9.34)', NUMS(6) + COMUM + TESTES,
       [
           ('V338-01', 'Obter Dados', NF, '<p>Em Dados. Traz abas de outra planilha do Vértice ou de um arquivo do Excel ou CSV, e depois atualiza com um botão. As contas chegam como valores.</p><p class="alerta">Atualizar troca o que está na aba. O que foi escrito à mão nela sai. Ctrl+Z volta.</p>', 'De acordo?', COMO(('Como ficou', 'obter'))),
           ('V338-02', 'Ícones, WordArt e Sinônimos', NF, '<p>O que já existia no Documento agora existe na Planilha.</p>', 'De acordo?', COMO(('Ícone e WordArt', 'wordart'), ('Sinônimos', 'sinonimos'))),
           ('V338-03', 'Navegação', NF, '<p>Em Exibir. Lista abas, tabelas, gráficos e nomes da planilha. Um clique leva até lá.</p>', 'De acordo?', COMO(('Como ficou', 'navegacao'))),
           ('V338-04', 'Verificar Acessibilidade', NF, '<p>Em Revisão. Mostra figura sem descrição, cor difícil de ler e outros pontos, com o botão de corrigir ao lado.</p>', 'De acordo?', COMO(('Como ficou', 'acessibilidade'))),
           ('V338-05', 'Os botões novos na faixa', C, '<p>Os comandos novos entraram nos lugares do Excel. Em Inserir e em Fórmulas, na tela de 1366, alguns botões pequenos ficaram só com o desenho. O nome aparece ao passar o mouse.</p>', 'De acordo?', AD('finserir') + AD('fdados') + AD('fformulas')),
           ('V338-06', 'O que ainda falta do Excel', 'Para você decidir', '<div class="pergunta"><p>Você pediu para eu ver o que falta. Depois destas oito versões, sobrou:</p><ul><li><b>Dá para fazer:</b> gráfico de Superfície, SmartArt e Equação na Planilha, Modo de Exibição de Planilha, Modos de Exibição Personalizados e Efeitos do tema.</li><li><b>Depende de você:</b> SERVIÇOWEB, que busca dados na internet. Hoje o Vértice não conversa com nenhum site de fora, por segurança. Para ela funcionar eu teria que abrir essa porta.</li><li><b>Não dá no navegador:</b> as 7 funções de CUBO, RTD, CHAMAR, IDENT.REGISTRO, HISTÓRICODEAÇÕES, TRADUZIR, DETECTARIDIOMA e VALORDOCAMPO. Dependem de servidor da Microsoft ou de programa instalado. O valor que já estava no arquivo continua aparecendo.</li><li><b>FORMATNUMBER:</b> eu tinha dito que dava. Deixei de fora porque só existe na versão de teste do Excel.</li></ul></div><p class="sug"><b>Minha sugestão:</b> fazer o que dá e deixar a SERVIÇOWEB desligada.</p>', 'Aprovado = faço o que dá e deixo a SERVIÇOWEB desligada', []),
       ], 'aprovacao-vertice-v0.6.338.html')
