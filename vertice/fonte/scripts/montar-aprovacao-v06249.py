"""Vértice Docs — páginas de aprovação da v0.6.246 a v0.6.249 (Foto da IMAGEM e limpeza; gráficos novos; Documento parte 6; planilha gigante).
Uso: python3 scripts/montar-aprovacao-v06249.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>24/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
COMUM = ('<ul><li>Ramo <code>lote08420</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. <b>Nada do Cwork mudou.</b></li>'
         '<li>As quatro versões (v0.6.246 a v0.6.249) são uma entrega só e vão ao ar juntas.</li></ul>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D, S = 'O que mudou', 'Defeitos que achei e consertei', 'Preciso do seu aprovado'
EXCEL = '<p class="alerta"><b>Não testado:</b> abrir no Excel de verdade. Mandei o <code>Teste-excel-v0.6.249.xlsx</code> para você abrir nele.</p>'

pagina('v0.6.246', 'Foto da função IMAGEM e limpeza de defeitos (0.8.42)', NUMS(4) + COMUM + TESTES,
       [
           ('V246-01', 'A função IMAGEM mostra a foto', C, '<p>É a sua V244-S1 aprovada. A foto aparece na célula, na impressão e no PDF. Só vale endereço seguro (https). Sem internet, fica a descrição.</p><p><b>Limite:</b> alguns sites não deixam copiar a foto. Nesses, ela aparece na tela, mas na impressão sai a descrição.</p>', 'Está bom?', [('Na planilha', 'd-img'), ('Na impressão', 'd-img-imp'), ('No celular', 'dc-img')]),
           ('V246-02', 'Imagem girada: o contorno gira junto', D, '<p>Antes, ao girar uma imagem, o contorno e a alça de tamanho ficavam no lugar antigo.</p>', 'De acordo?', AD('girada')),
           ('V246-03', 'Lista de defeitos antigos conferida', C, '<p>Repassei a lista de defeitos em aberto. <b>19 já estavam resolvidos</b> e só faltava marcar. Sobrou um, o D-07, que espera um print seu.</p>', 'De acordo?', []),
           ('V246-04', 'Abrir .ods diz de onde veio', C, '<p>O aviso dizia "veio do Excel" também para arquivo do LibreOffice. Agora diz "veio do arquivo .ods".</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.246.html')

pagina('v0.6.247', 'Gráficos novos do Excel (0.8.43)', NUMS(6) + COMUM + EXCEL + TESTES,
       [
           ('V247-01', 'O Vértice desenha os gráficos novos', C, '<p>São sete: Mapa de Árvore, Explosão Solar, Histograma, Pareto, Caixa Estreita, Cascata e Funil. Antes, a maioria aparecia como um quadro só com o nome.</p><p><b>Limite:</b> o gráfico de Mapa (países e estados) continua como quadro.</p>', 'Está bom?', AD('excel')),
           ('V247-02', 'Inserir e formatar', C, '<p>Ficam em Inserir › Outros gráficos. Dois cliques no gráfico abrem as cores, o título, os rótulos e as opções de cada tipo.</p>', 'Está bom?', [('Antes', 'a-graf-menu'), ('Depois', 'd-graf-menu'), ('Todos os tipos', 'd-graf-janela'), ('Cascata', 'd-janela-cascata'), ('Formatar', 'd-formatar'), ('No celular', 'dc-janela-arvore')]),
           ('V247-03', 'Gráfico feito no Excel abria vazio', D, '<p class="alerta"><b>É o mais sério da entrega e está assim na versão no ar.</b> Um gráfico desses, salvo pelo Excel de verdade, abria vazio no Vértice e voltava quebrado ao salvar. Agora abre e volta certo.</p><p>Conferi com 4 arquivos feitos no Excel.</p>', 'De acordo?', []),
           ('V247-04', 'O gráfico não acompanhava a linha inserida', D, '<p>Depois de inserir uma linha, Cascata e Funil continuavam lendo as células antigas. Agora acompanham.</p>', 'De acordo?', []),
           ('V247-05', 'Clique que não pegava nas galerias de figuras', D, '<p>Nos tipos e estilos de gráfico e nas formas, às vezes o clique não fazia nada. Medi 1 em 24 perdido antes e nenhum agora.</p>', 'De acordo?', []),
           ('V247-T1', 'Atualizar 5 testes antigos', S, '<p>São testes que conferem o jeito de antes e estranham as novidades:</p><ul><li>3 cobram que esses gráficos <b>não</b> sejam desenhados nem abram para formatar;</li><li>1 confere a lista antiga de Outros gráficos;</li><li>1, da função IMAGEM, estranha o Vértice ir buscar a foto na internet.</li></ul><p><b>O conserto está pronto, e com ele todos passam.</b> Não apliquei, porque teste antigo só muda com o seu aprovado.</p>', 'Posso atualizar esses 5 testes?', []),
       ], 'aprovacao-vertice-v0.6.247.html')

pagina('v0.6.248', 'Documento, parte 6 (0.8.44)', NUMS(6) + COMUM + '<p class="alerta"><b>Não testado:</b> abrir no Excel e no Word de verdade. Testei com o LibreOffice e com outro programa que confere a senha, e os dois abriram. Mandei um Excel e um Word com a senha <b>teste</b> para você abrir.</p>' + TESTES,
       [
           ('V248-01', 'Abrir arquivo com senha', C, '<p>Vale para Excel e Word. Antes, o Vértice pedia para tirar a senha no outro programa. A senha não fica guardada, e a cópia dentro do Vértice fica sem ela.</p><p><b>Limite:</b> os formatos antigos (.xls e .doc) e o .ods com senha continuam sem abrir.</p>', 'Está bom?', AD('senha') + [('Senha errada', 'd-senha-errada')]),
           ('V248-02', 'Salvar com Senha', C, '<p>Fica em Arquivo, na Planilha e no Documento. O arquivo baixado só abre com a senha.</p><p class="alerta">Quem esquecer a senha perde o arquivo baixado. Não há como recuperar.</p>', 'Está bom?', [('Antes', 'a-arquivo'), ('Depois', 'd-arquivo'), ('A janela', 'd-salvar-senha'), ('No celular', 'dc-salvar-senha-diferentes')]),
           ('V248-03', 'Planilha dentro do Documento', C, '<p>Escolha uma planilha do Vértice ou um arquivo do Excel e a parte que quer. Ela entra como tabela, com as cores, as bordas e os números iguais.</p><p><b>Limite:</b> entram os valores de agora. Se a planilha mudar depois, é preciso inserir de novo.</p>', 'Está bom?', AD('menu-tabela') + [('Escolher a parte', 'd-planilha-previa'), ('No documento', 'd-planilha-inserida'), ('No celular', 'dc-planilha-previa')]),
           ('V248-04', 'Instantâneo de Tela', C, '<p>Fica na setinha de Imagens. Tira uma foto de uma janela ou da tela, e você recorta o pedaço que quer. O navegador pergunta qual janela mostrar.</p><p><b>Limite:</b> só no computador. O celular não deixa, e o Vértice explica o outro caminho.</p>', 'Está bom?', AD('inserir') + [('Começo', 'd-instantaneo-comeco'), ('Recortando', 'd-instantaneo-recorte')]),
           ('V248-05', 'Brilho e Reflexo no texto', C, '<p>Para títulos e chamadas, com os mesmos tamanhos do Word. No Firefox o reflexo não aparece na tela, mas vai no arquivo.</p>', 'Está bom?', AD('menu-efeitos') + [('Brilho', 'd-brilho'), ('Reflexo', 'd-reflexo'), ('No celular', 'dc-reflexo')]),
           ('V248-06', 'O que ainda falta do Word', C, '<p>Das 524 funções da lista, o Vértice faz 507. As que faltam dependem quase todas de internet ou de serviço da Microsoft: ditar, traduzir, vídeo on-line, modelos 3D e suplementos.</p>', 'De acordo em parar por aqui no Documento?', []),
       ], 'aprovacao-vertice-v0.6.248.html')

M = N['med']
pagina('v0.6.249', 'Planilha gigante: inserir linha sem travar (0.8.45)', NUMS(4) + COMUM + '<p>Medi numa planilha de 25 mil linhas e 300 mil células, com o processador 4 vezes mais lento, como num computador simples.</p>' + TESTES,
       [
           ('V249-01', 'A tela não para mais', C, '<table class="med"><tr><th>Maior parada da tela</th><th>Antes</th><th>Depois</th></tr>' + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in M) + '</table><p>O trabalho é feito aos poucos, e a barra de baixo mostra "Inserindo…". Você pode rolar a planilha enquanto isso.</p><p><b>O tempo total é parecido com o de antes.</b> O que mudou é que a tela continua respondendo.</p>', 'Está bom?', [('Inserindo e rolando', 'd-inserindo'), ('No celular', 'dc-inserindo')]),
           ('V249-02', 'Digitar no meio não perde nada', C, '<p>Se você digitar ou clicar antes de terminar, o Vértice termina na hora e o texto cai inteiro na linha nova. Nesse caso, a tela pode parar pelo que faltava.</p>', 'De acordo?', []),
           ('V249-03', 'O menu do número da linha era mais lento', D, '<p>Inserir pelo menu do número da linha refazia todas as contas da planilha. Agora usa o mesmo caminho rápido do atalho.</p>', 'De acordo?', []),
           ('V249-04', 'Conta que se espalha perdia os resultados', D, '<p class="alerta">Está assim na versão no ar.</p><p>Uma conta como <code>=B2:B4*2</code> enche três células. Depois de inserir uma linha, só a primeira ficava. Agora as três continuam.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.249.html')
