"""Vértice Docs — páginas de aprovação da v0.6.254 a v0.6.257 (planilha gigante parte 3; ligação completa com a Planilha; Word antigo completo; revisão geral).
Uso: python3 scripts/montar-aprovacao-v06257.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>25/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
COMUM = ('<ul><li>Ramo <code>lote08500</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. <b>Nada do Cwork mudou.</b></li>'
         '<li>As quatro versões (v0.6.254 a v0.6.257) são uma entrega só e vão ao ar juntas.</li></ul>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D, E, S = 'O que mudou', 'Defeitos que achei e consertei', 'Decisão que tomei', 'Sugestão (só faço se você aprovar)'
TAB = lambda t, l: f'<table class="med"><tr><th>{t}</th><th>Antes</th><th>Depois</th></tr>' + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in l) + '</table>'
AR = '<p class="alerta">Está assim na versão no ar.</p>'

pagina('v0.6.254', 'Planilha gigante, parte 3 (0.8.50)', NUMS(3) + COMUM + '<p>Medi numa planilha de 25 mil linhas e 300 mil células, com o processador 4 vezes mais lento, como num computador simples.</p>' + TESTES,
       [
           ('V254-01', 'Copiar, apagar e preencher sem travar', C, TAB('Maior parada da tela', [('Copiar 50 mil células', '0,7 s', '0,2 s'), ('Apagar 50 mil células', '6,1 s', '0,2 s'), ('Ctrl+Enter em 50 mil células', '8,2 s', '0,1 s'), ('Preencher 30 mil para baixo', '5,7 s', '0,2 s'), ('Abrir Remover Duplicados', '1,4 s', 'não para'), ('Remover duplicados', '4,9 s', '0,1 s')]) + '<p>O trabalho é feito aos poucos e a barra de baixo mostra "Apagando…" ou "Preenchendo…". Você pode rolar a planilha enquanto isso.</p>', 'Está bom?', [('Apagando', 'd-apagando'), ('Preenchendo', 'd-preenchendo'), ('No celular', 'dc-removendo')]),
           ('V254-02', 'Digitar ou clicar no meio não perde nada', C, '<p>O Vértice termina o trabalho na hora e o que você digitou entra no lugar certo. Nesse caso, a tela pode parar pelo que faltava.</p>', 'De acordo?', []),
           ('V254-03', 'Remover duplicados estava lento com contas', D, AR + '<p>Cada conta da planilha era reescrita uma vez para cada linha tirada. Agora é reescrita uma vez só. O resultado é o mesmo.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.254.html')

pagina('v0.6.255', 'Ligação completa com a Planilha (0.8.51)', NUMS(4) + COMUM + '<p class="alerta"><b>Não testado:</b> abrir no Word de verdade. Mandei o <code>Teste-word-graficos-v0.6.257.docx</code> para você abrir nele.</p>' + TESTES,
       [
           ('V255-01', 'Cascata, Funil e os outros gráficos novos no Documento', C, '<p>Mapa de Árvore, Explosão Solar, Histograma, Pareto e Caixa Estreita também vão da Planilha para o Documento, e continuam ligados.</p><p><b>Limite:</b> o gráfico de Mapa continua de fora. Em Word mais antigo que o 2016 aparece a foto do gráfico.</p>', 'Está bom?', [('Escolher o gráfico', 'd-funil-janela'), ('Na folha', 'd-na-folha')]),
           ('V255-02', 'O gráfico acompanha a linha nova', C, '<p>Escreveu uma linha logo abaixo dos dados? Ela entra no gráfico ao atualizar. Para em linha vazia e em linha de Total.</p>', 'Está bom?', [('Entrou a linha "Enviadas"', 'd-linha-nova')]),
           ('V255-03', 'Ligação antiga não muda sozinha', E, '<p>As ligações que você já fez continuam sem levar linhas novas. Para ligar, marque "Levar as linhas novas" em Ligações com Planilhas.</p>', 'De acordo?', [('A janela', 'd-ligacoes'), ('No celular', 'dc-ligacoes')]),
           ('V255-04', 'Gráfico do Word que aparecia em branco', D, AR + '<p>Um documento feito no Word com um desses gráficos abria com um quadro vazio no lugar.</p>', 'De acordo?', AD('graf')),
       ], 'aprovacao-vertice-v0.6.255.html')

pagina('v0.6.256', 'Word antigo completo (0.8.52)', NUMS(4) + COMUM + '<p class="alerta"><b>Não testado:</b> um .doc feito no seu Word. Testei com arquivos do LibreOffice e com 131 arquivos públicos, muitos feitos no Word.</p>' + TESTES,
       [
           ('V256-01', 'O .doc vem com o que faltava', C, '<p>Notas de rodapé e de fim, comentários, caixas de texto, formas, texto decorado, imagens soltas, tabela dentro de tabela e caixinhas de formulário.</p>' + TAB('Conferência', [('Texto idêntico ao do LibreOffice', '120 de 128', '124 de 128')]), 'Está bom?', AD('doc') + [('No celular', 'dc-doc')]),
           ('V256-02', 'O que ainda não aparece', C, '<p>Desenho em formato EMF ou WMF (comum em desenho antigo do Office) vai dentro do arquivo e o Word mostra, mas a tela do Vértice não. Moldura de texto entra como texto comum.</p>', 'De acordo em deixar assim por enquanto?', []),
           ('V256-03', 'Sumário e rodapé do .doc desalinhados', D, AR + '<p>Os pontinhos do sumário e o número à direita no rodapé se perdiam ao abrir um .doc.</p>', 'De acordo?', []),
           ('V256-S1', 'Mostrar EMF e WMF na tela', S, '<p class="sug">Desenhar esses dois formatos na tela, no Documento e na Planilha, e respeitar a moldura de texto. Entraria numa próxima etapa.</p>', 'Faço?', []),
       ], 'aprovacao-vertice-v0.6.256.html')

pagina('v0.6.257', 'Revisão geral de defeitos (0.8.53)', NUMS(9) + COMUM + '<p>Passei por todas as telas, no computador e no celular, e abri perto de 850 arquivos públicos do Excel e do Word, comparando as contas com o que o Excel tinha guardado. Achei e consertei 16 defeitos. <b>Todos estavam na versão no ar.</b></p>' + TESTES,
       [
           ('V257-01', 'Contas da Planilha com resultado errado', D, '<ul><li>Soma de horas podia perder 1 hora: 7:15 + 7:30 + 7:15 aparecia 21:00.</li><li>CONT.SE e SOMASE não entendiam ">3%", "R$ 5,00" nem "10:30".</li><li>INDIRETO não aceitava coluna ou linha inteira.</li><li>PROCV aproximado em lista fora de ordem dava resposta diferente do Excel.</li><li>SOMA(B9:B2), escrita ao contrário, não se atualizava.</li></ul><p><b>Confira:</b> uma planilha sua que some horas pode passar a mostrar 1 hora a mais, que é o valor certo.</p>', 'De acordo?', AD('contas')),
           ('V257-02', 'Cabeçalho, rodapé e sumário alinhados', D, '<p>O que fica no centro e na direita usando Tab estava todo junto à esquerda. Vale também para a caixa de texto e para os pontinhos do sumário.</p>', 'De acordo?', AD('folha')),
           ('V257-03', 'Hora do comentário', D, '<p>Um comentário feito às 9h30 no Word aparecia 6h30 no Vértice, e o do Vértice aparecia 12h30 no Word. Agora a hora é a mesma nos dois. Dá para ver nas fotos do item anterior.</p>', 'De acordo?', []),
           ('V257-04', 'Arquivo com erro não deixa mais o app em branco', D, '<p>Antes a tela ficava vazia ou presa em "Abrindo o documento...". Agora aparece um aviso, com Voltar ao Início e Tentar de novo.</p>', 'Está bom?', [('Depois', 'd-protecao')]),
           ('V257-05', 'Arquivos que não abriam', D, '<ul><li>Modelos de currículo do Word.</li><li>Planilha do LibreOffice com minigráfico.</li><li>Documento sem nenhum parágrafo abria sem lugar para escrever.</li><li>Tabela dinâmica feita sobre colunas inteiras levava 30 s para abrir; agora, 1,5 s.</li></ul>', 'De acordo?', []),
           ('V257-06', 'Inspetor de Documento', D, '<p>O texto ficava torto no computador e saía da janela no celular.</p>', 'De acordo?', AD('inspetor') + [('Celular, antes', 'ac-inspetor'), ('Depois', 'dc-inspetor')]),
           ('V257-07', 'Figurinhas do Inserir gráfico', D, '<p>Sem dados escolhidos, cada figurinha mostrava uma frase cortada. Agora mostra o jeito de cada gráfico.</p>', 'De acordo?', AD('grafico')),
           ('V257-08', 'Contas de planilha antiga (.xls)', D, '<p>Algumas contas do Excel antigo viravam erro quando a planilha era calculada de novo, ou usavam a célula errada. Também corrigi INDIRETO e DESLOC, que podiam dar 0 ao abrir.</p>', 'De acordo?', []),
           ('V257-S1', 'Somar várias abas de uma vez', S, '<p class="sug">A conta <code>=SOMA(Jan:Dez!C1)</code>, que soma a mesma célula de várias abas, abre com o valor que o Excel guardou, mas não se atualiza no Vértice. Eu faria ela calcular de verdade.</p>', 'Faço?', []),
       ], 'aprovacao-vertice-v0.6.257.html')
