"""Vértice Docs — páginas da v0.6.322 a v0.6.326 (cinco juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06326.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import os
base = open(os.path.join(os.path.dirname(__file__), 'montar-aprovacao-v06289.py'), encoding='utf-8').read().split("pagina('v0.6.287'")[0]
HOJE = os.environ.get('HOJE', '01/01/2027')
base = (base.replace('27/12/2026 · ', HOJE + ' · ').replace('como você pediu em 27/12', 'como você pediu em 31/12').replace('As três versões (v0.6.287 a v0.6.289)', 'As cinco versões (v0.6.322 a v0.6.326)')
        .replace('Testes das três juntas', 'Testes das cinco juntas'))
exec(base)

pagina('v0.6.322', 'Tabela do Word com texto em volta (0.9.18)', NUMS(2) + COMUM + TESTES,
       [
           ('V322-01', 'O texto corre ao lado da tabela', C, '<p>No Word dá para deixar o texto em volta da tabela. Aqui ela ficava sozinha na linha e empurrava tudo para baixo. Agora fica no lugar, na tela, no papel e no PDF.</p><p class="alerta"><b>O texto fica de um lado só</b>, o mais largo. O Word põe dos dois.</p>', 'De acordo?', AD('solta')),
           ('V322-02', 'No papel, tabela centralizada saía encostada na margem', D, AR + '<p>Também a tabela à direita e a com recuo. E o texto ao lado de uma foto saía por baixo dela.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.322.html')

pagina('v0.6.323', 'Foto no SmartArt do Word (0.9.19)', NUMS(1) + COMUM + TESTES,
       [
           ('V323-01', 'Forma com foto de fundo mostra a foto', D, AR + '<p>Aparecia só o texto, sem a foto. Ao salvar, a foto continua no arquivo.</p>', 'De acordo?', AD('foto')),
       ], 'aprovacao-vertice-v0.6.323.html')

pagina('v0.6.324', 'Papel e PDF iguais à tela (0.9.20)', NUMS(3) + COMUM + TESTES,
       [
           ('V324-01', 'O que fica Atrás do Texto sumia no papel', D, AR + '<p><b>É o mais importante desta versão.</b> Faixa, timbre ou foto atrás do texto aparecia na tela e não saía na impressão nem no PDF.</p>', 'De acordo?', AD('atras')),
           ('V324-02', 'Mais 28 diferenças entre a tela e o papel', D, AR + '<p>Fiz uma conferência que procura cada palavra da tela no papel. Ela achou, por exemplo: letra grande do começo do parágrafo que não saía, texto junto do número da página que sumia, célula mesclada cortada e figura da capa fora do lugar.</p>', 'De acordo?', []),
           ('V324-03', 'A conferência fica para sempre', C, '<p>Toda versão nova passa por ela, no computador e no celular.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.324.html')

pagina('v0.6.325', 'Espaço dos parágrafos e sumário (0.9.21)', NUMS(3) + COMUM + TESTES,
       [
           ('V325-01', 'O espaço antes e depois não valia dentro da tabela', D, AR + '<p><b>É a mudança que você mais vai notar.</b> O espaço do parágrafo era ignorado na célula, na caixa de texto, no cabeçalho, no rodapé e no sumário.</p><p class="alerta"><b>Documento com tabela pode ficar mais comprido que antes.</b> É o tamanho certo, o do Word. A ficha de Cadeia de Custódia de teste continua em 1 folha.</p>', 'De acordo?', AD('espacos')),
           ('V325-02', 'O sumário comprido pulava inteiro para a outra folha', D, AR + '<p>Sobrava uma folha quase vazia. Agora ele começa onde está e continua na seguinte.</p>', 'De acordo?', AD('sumario')),
           ('V325-03', 'Linha com tabulação ficava mais alta', D, AR + '<p>Também a linha com m² ou H₂O.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.325.html')

pagina('v0.6.326', 'Listas, rodapé e letras como no Word (0.9.22)', NUMS(5) + COMUM + TESTES,
       [
           ('V326-01', 'Numeração das listas', D, AR + '<p>Duas listas ligadas recomeçavam do 1 em vez de continuar. Lista com número por extenso saía sem número.</p>', 'De acordo?', AD('listas')),
           ('V326-02', 'Rodapé com três partes, no papel', D, AR + '<p>O texto do meio e o da direita saíam juntos à esquerda na impressão. E "Página 1 de 3" aparecia só "3".</p>', 'De acordo?', AD('rodape')),
           ('V326-03', 'A linha quebra na mesma palavra do Word', D, AR + '<p>A largura das letras era um pouco menor que a do Word.</p>', 'De acordo?', []),
           ('V326-T1', 'Ajustar dois testes antigos', C, '<p>Um compara "ano passado" com a data de ontem e falha todo dia 1º de janeiro. O outro estranha um número pequeno escrito na mesma linha (H₂O). Nos dois o aplicativo está certo. Não mudei o teste: a proposta está pronta, e só entra se você aprovar.</p>', 'Posso ajustar os dois?', []),
           ('V326-04', 'Os 7 dias para a v1.0.0', C, '<p>' + N['robos'] + '</p><p>A contagem recomeça nesta versão, com você usando no trabalho de verdade.</p>', 'Começamos a contar?', []),
       ], 'aprovacao-vertice-v0.6.326.html')
