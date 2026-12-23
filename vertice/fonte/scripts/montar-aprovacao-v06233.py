"""Vértice Docs — páginas de aprovação da v0.6.230 a v0.6.233 (correções da pasta 6; Excel, parte 3; Arquivos e fotos; Tabela dinâmica, parte 2).
Uso: python3 scripts/montar-aprovacao-v06233.py <pasta com fotos/> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}'
         '.pergunta{background:#e8f0fc;border-left:4px solid #2f6fd1;padding:8px 10px}.sug{background:#eef7ea;border-left:4px solid #3c8a3a;padding:8px 10px}'
         'table.med{border-collapse:collapse;margin:6px 0}table.med td,table.med th{border:1px solid #d5dbe3;padding:4px 8px;text-align:right}table.med td:first-child,table.med th:first-child{text-align:left}</style>')


def foto(nome):
    im = Image.open(os.path.join(raiz, 'fotos', nome + '.png')).convert('RGB')
    if im.width > 1400: im = im.resize((1400, im.height * 1400 // im.width))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def pagina(versao, subtitulo, resumo, itens, arquivo):
    partes, grupo = [], None
    for cod, titulo, g, texto, pergunta, fotos in itens:
        if g != grupo:
            partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
        figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(k)}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>23/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

A, B = 'A. O que a revisão achou e eu consertei no Vértice', 'B. Sugestão (não comecei; precisa do seu aprovado)'
import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
UM = lambda t, n: [(t, n)]
COMUM = ('<ul><li>Ramo <code>lote08270</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. <b>Nada do Cwork mudou.</b></li>'
         '<li>As quatro versões (v0.6.230 a v0.6.233) são uma entrega só e vão ao ar juntas.</li></ul>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, S = 'O que mudou', 'Preciso do seu aprovado'

pagina('v0.6.230', 'Correções do que o Grok achou na pasta 6', NUMS(7) + COMUM
       + '<p><b>O retorno:</b> 269 itens, 180 certos, 10 falhas, 45 parciais, 34 não testados. Consertei 9 das 10 falhas e mais 11 pontos menores que eram defeito de verdade. A outra falha (168.9, figuras de reserva da tinta) e outros 5 pontos eu repeti e estavam certos: vão explicados no roteiro para ele conferir. O resto dos parciais era "não deu para abrir no Word de verdade".</p>' + TESTES,
       [
           ('V230-01', 'Equação: seta e Enter não jogam mais o texto para a página 2', C, '<p><b>O mais grave.</b> Depois de uma fração, a seta para a direita e o Enter criavam uma página nova, e o Word saía fora do padrão. Apertar Enter e Alt+= também punha a equação seguinte no parágrafo errado.</p>', 'De acordo?', AD('165.5-1') + AD('166.5-2')),
           ('V230-02', 'Campo do Cwork no cabeçalho', C, '<p>Tirar o campo não tirava do cabeçalho. E salvar como Word com o cabeçalho aberto perdia o cabeçalho inteiro. Os dois consertados.</p>', 'De acordo?', []),
           ('V230-03', 'Controlar Alterações registra a formatação', C, '<p>Negrito, cor, tamanho e fonte agora ficam marcados na margem e no Word, com Aceitar e Rejeitar. Comentário de palavra apagada sai do Word.</p>', 'Está bom?', AD('145.6-3', 'Antes: sem marca', 'Depois: marca na margem')),
           ('V230-04', 'Letra Capitular e notas de rodapé que sumiam', C, '<p>O P grande sumia em parágrafo com sombreamento. As notas não apareciam em documento com seções ou colunas. E escrever numa nota com negrito tirava o negrito.</p>', 'Está bom?', AD('155.6-4') + AD('notas', 'Antes: folha sem a nota', 'Depois: a nota no pé da folha')),
           ('V230-05', 'Navegação e Revisões juntos; Ir Para e Shift+F5', C, '<p>Os dois painéis ficavam um por cima do outro. Ir Para achava o lugar, mas a tela não rolava. Shift+F5 agora volta para a última edição.</p>', 'Está bom?', AD('paineis')),
           ('V230-06', 'Mala Direta: acentos, número do registro e envelope', C, '<p>Lista .csv antiga (ANSI) entra com acentos. Dá para digitar o número do registro. Ctrl+Z e Ctrl+Y funcionam no envelope.</p>', 'De acordo?', AD('162.11-1')),
           ('V230-07', 'Pequenos acertos', C, '<p>Cerca de 2.900 sinônimos com erro de digitação saíram da lista. "Hora de agora" já vem como hora. Instituição na bibliografia sai certa na ABNT. Depois de arrastar com o laço, Delete apaga a tinta. As setinhas da faixa têm nome para o leitor de tela.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.230.html')

pagina('v0.6.231', 'Excel, parte 3 (0.8.27)', NUMS(5) + COMUM + '<p class="alerta"><b>Não testado:</b> abrir no Excel de verdade. Conferi com o LibreOffice e outro leitor de Excel.</p>' + TESTES,
       [
           ('V231-01', 'Minigráficos dentro da célula', C, '<p>Inserir › Minigráficos: Linha, Coluna e Ganhos/Perdas, com cores e pontos marcados. Os que vêm do Excel aparecem (antes sumiam), e os daqui vão para o Excel.</p>', 'Está bom?', [('Antes: não havia', 'mini-antes'), ('Criar', 'e3-mini-criar'), ('Pronto', 'e3-mini-pronto')]),
           ('V231-02', 'Preenchimento Relâmpago (Ctrl+E)', C, '<p>Escreva um exemplo e aperte Ctrl+E: o resto da coluna se preenche. Se o exemplo não deixa claro, ele explica em vez de inventar.</p>', 'Está bom?', UM('Escrevi Ana; o resto veio sozinho', 'e3-relampago')),
           ('V231-03', 'Consolidar', C, '<p>Dados › Consolidar: junta listas de várias abas pelos nomes, mesmo em outra ordem. Com vínculo, o resumo acompanha as mudanças.</p>', 'Está bom?', [('Escolher as listas', 'e3-consolidar'), ('Resultado', 'e3-consolidado')]),
           ('V231-04', 'Janela de Inspeção', C, '<p>Fórmulas › Janela de Inspeção: deixa à vista células de qualquer aba. Clicar leva até elas.</p>', 'Está bom?', UM('Duas células de abas diferentes', 'e3-inspecao')),
           ('V231-T1', 'Atualizar dois testes antigos da faixa', S, '<p>Dois testes antigos conferem a lista exata de grupos da aba Inserir. Com o grupo novo <b>Minigráficos</b> (no mesmo lugar do Excel, entre Gráficos e Filtros), eles acusam diferença. Não mexi neles: só mudo teste antigo com o seu aprovado.</p>', 'Posso pôr "Minigráficos" na lista desses dois testes?', []),
       ], 'aprovacao-vertice-v0.6.231.html')

pagina('v0.6.232', 'Arquivos e fotos (0.8.28)', NUMS(3) + COMUM + '<p class="alerta"><b>Limites:</b> do .xls e do .ods não vêm gráficos, imagens, formatação condicional nem validação (o relatório ao abrir conta). Arquivo com senha ou do Excel 95 não abre, e ele avisa. A foto na célula aparece no Excel 365; em versões antigas do Excel, não.</p>' + TESTES,
       [
           ('V232-01', 'Abrir Excel antigo (.xls) e LibreOffice (.ods)', C, '<p>Antes só avisava para salvar de outro jeito. Agora abre com fórmulas, cores, mesclas e anotações, e salva como .xlsx.</p>', 'Está bom?', [('Antes', 'xls-antes'), ('Depois: o relatório', 'af-relatorio-xls'), ('A planilha aberta', 'af-planilha-xls')]),
           ('V232-02', 'Salvar como CSV', C, '<p>Arquivo › Salvar como CSV: escolha a aba e o separador e veja a prévia.</p>', 'Está bom?', UM('A janela', 'af-csv')),
           ('V232-03', 'Foto dentro da célula', C, '<p>Inserir › Do Vértice › Foto na célula. Ela acompanha a célula, sai na impressão, e dois cliques abrem grande.</p>', 'Está bom?', [('Na célula', 'af-foto'), ('Aberta', 'af-foto-grande')]),
       ], 'aprovacao-vertice-v0.6.232.html')

pagina('v0.6.233', 'Tabela dinâmica, parte 2 (0.8.29)', NUMS(5) + COMUM + '<p class="alerta"><b>Não testado, e é o que mais preciso:</b> abrir no Excel de verdade um arquivo com linha do tempo. Segui a especificação da Microsoft e conferi com o LibreOffice, mas ele não mostra a linha do tempo.</p>' + TESTES,
       [
           ('V233-01', 'Campo calculado', C, '<p>No painel, botão de três pontos › Campo calculado. Escreva a conta com os nomes dos campos, como Receita - Custo. A janela mostra o resultado e diz o que está errado. Para mudar depois, o "fx" ao lado do campo.</p>', 'Está bom?', [('Antes', 'din-antes'), ('O menu de três pontos', 'p2-menu-mais'), ('A janela', 'p2-janela-conta'), ('Pronto', 'p2-conta')]),
           ('V233-02', 'Mais de uma na mesma aba', C, '<p>Três pontos › Mais uma nesta aba. O painel mostra a da célula em que você clica. Uma nunca passa por cima da outra: ele avisa. Mudar de lugar também está no menu.</p>', 'Está bom?', [('Escolher onde começa', 'p2-janela-mais-uma'), ('Duas na aba', 'p2-duas')]),
           ('V233-03', 'Linha do tempo', C, '<p>Inserir › Linha do Tempo. Filtra por ano, trimestre, mês ou dia. Clique num período ou arraste para pegar vários; as pontas esticam.</p>', 'Está bom?', [('Novembro escolhido', 'p2-tempo-mes'), ('Por dia', 'p2-tempo-dia')]),
           ('V233-04', 'No celular', C, '<p>Os mesmos recursos, com botões de 44 px. Tocar escolhe o mês e deslizar o dedo rola.</p>', 'Está bom?', [('Conta', 'p3-conta'), ('Duas na aba', 'p3-duas'), ('Linha do tempo', 'p3-tempo-mes')]),
           ('V233-05', 'Vai e volta no Excel', C, '<p>As duas tabelas, a conta e a linha do tempo vão como do Excel de verdade e voltam editáveis. Antes, um arquivo do Excel com qualquer um dos três ficava só guardado.</p>', 'Abriu certo no seu Excel?', []),
       ], 'aprovacao-vertice-v0.6.233.html')
