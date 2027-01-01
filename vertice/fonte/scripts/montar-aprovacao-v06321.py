"""Vértice Docs — páginas da v0.6.318 a v0.6.321 (quatro juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06321.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import os
base = open(os.path.join(os.path.dirname(__file__), 'montar-aprovacao-v06289.py'), encoding='utf-8').read().split("pagina('v0.6.287'")[0]
HOJE = os.environ.get('HOJE', '01/01/2027')
base = (base.replace('27/12/2026 · ', HOJE + ' · ').replace('como você pediu em 27/12', 'como você pediu em 31/12').replace('As três versões (v0.6.287 a v0.6.289)', 'As quatro versões (v0.6.318 a v0.6.321)')
        .replace('Testes das três juntas', 'Testes das quatro juntas'))
exec(base)

pagina('v0.6.318', 'O SmartArt do Excel aparece na tela (0.9.14)', NUMS(3) + COMUM + TESTES,
       [
           ('V318-01', 'O SmartArt da planilha não aparecia', C, '<p>Fluxo, organograma, ciclo e lista do Excel ficavam guardados no arquivo, mas a tela não mostrava nada. Agora aparecem, e dá para mover, mudar de tamanho e escrever.</p><p>Se você não mexer, ele volta ao Excel como SmartArt de verdade. Se mexer no texto ou nas cores, vai como formas comuns, e o app avisa ao salvar.</p><p class="alerta"><b>Não testei com o Excel instalado.</b> Comparei com o LibreOffice.</p>', 'Está bom?', AD('smartart')),
           ('V318-02', 'No Word, o organograma vinha sem as linhas', D, AR + '<p>As linhas que ligam as caixas sumiam. Em alguns desenhos o texto saía fora do lugar, ou de cabeça para baixo.</p>', 'De acordo?', []),
           ('V318-03', 'Cores erradas em arquivos do formato "Estrito" do Office', D, AR + '<p>Tons claros e escuros saíam trocados.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.318.html')

pagina('v0.6.319', 'Quebra de página do Word no lugar certo (0.9.15)', NUMS(2) + COMUM + TESTES,
       [
           ('V319-01', 'Algumas quebras de página eram ignoradas', D, AR + '<p>Quando a quebra estava no começo ou no meio do parágrafo, ou dentro da folha de rosto, o texto seguinte ficava na mesma folha. O documento abria com menos páginas que no Word.</p>', 'De acordo?', AD('quebra')),
           ('V319-02', 'Documento "Estrito" do Word abria sem a folha', D, AR + '<p>É uma opção de "Salvar como" do Word. Ele abria sem o papel e com "Página NaN" no rodapé. Agora abre normal.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.319.html')

pagina('v0.6.320', 'A linha da tabela continua na outra folha (0.9.16)', NUMS(2) + COMUM + TESTES,
       [
           ('V320-01', 'Linha comprida passava por cima do fim da folha', D, AR + '<p><b>É o mais importante deste lote</b>, porque muito procedimento é feito em tabela. Uma linha mais alta que a folha passava por cima da margem, e no papel o resto sumia. Uma linha que não cabia no fim da folha ia inteira para a seguinte e deixava um buraco.</p><p>Agora ela se divide, como no Word, com o cabeçalho repetido. Vale na tela, no papel e no PDF.</p>', 'De acordo?', AD('linha')),
           ('V320-02', 'O que continua sem dividir', C, '<p>A linha marcada no Word como "não dividir entre páginas", a de altura fixa, a com texto em pé e a que começa uma célula mesclada para baixo vão inteiras.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.320.html')

pagina('v0.6.321', 'Quadro: defeitos e fechamento (0.9.17)', NUMS(3) + COMUM + TESTES,
       [
           ('V321-01', 'Post-it feito saía sem o risco no PDF e na imagem', D, AR + '<p>Só acontecia com as caixinhas escondidas em Exibir. Na tela estava riscado; no papel parecia pendente.</p>', 'De acordo?', AD('feito')),
           ('V321-02', 'O título da página do Quadro fica no meio', D, AR + '<p>No papel e na hora de escrever já era no meio; na tela ficava à esquerda.</p>', 'De acordo?', []),
           ('V321-03', 'Os 7 dias para a v1.0.0', C, '<p>' + N['robos'] + '</p><p>A contagem recomeça nesta versão, com você usando no trabalho de verdade.</p>', 'Começamos a contar?', []),
       ], 'aprovacao-vertice-v0.6.321.html')
