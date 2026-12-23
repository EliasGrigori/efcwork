"""Vértice Docs — páginas de aprovação da v0.6.234 a v0.6.237 (Tabela dinâmica, parte 3; Estabilidade e rapidez; Documento, parte 5; Excel antigo completo).
Uso: python3 scripts/montar-aprovacao-v06237.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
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

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
UM = lambda t, n: [(t, n)]
COMUM = ('<ul><li>Ramo <code>lote08300</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. <b>Nada do Cwork mudou.</b></li>'
         '<li>As quatro versões (v0.6.234 a v0.6.237) são uma entrega só e vão ao ar juntas.</li></ul>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D, S = 'O que mudou', 'Defeitos que achei e consertei', 'Preciso do seu aprovado'

pagina('v0.6.234', 'Tabela dinâmica, parte 3 (0.8.30)', NUMS(6) + COMUM
       + '<p class="alerta"><b>Não testado, e é o que mais preciso:</b> abrir no Excel de verdade. Mandei o arquivo <code>Teste-tabela-dinamica-v0.6.234.xlsx</code> para você abrir.</p>' + TESTES,
       [
           ('V234-01', 'Filtrar por nome ou valor, e os 10 maiores', C, '<p>Clique num campo de Linhas ou Colunas e escolha Filtrar por nome ou valor. Dá para pedir "maior que 12.000", "começa com Tal" ou "os 2 maiores". O funil no campo mostra que há filtro.</p>', 'Está bom?', [('Antes', 'a-dinamica'), ('Depois: o menu', 'd3-menu-campo'), ('A janela', 'd3-janela-10-maiores'), ('Só os 2 maiores', 'd3-depois-10-maiores')]),
           ('V234-02', 'Números em faixas', C, '<p>Peso de 300 em 300, por exemplo. A janela já mostra como as faixas vão ficar.</p>', 'Está bom?', [('A janela', 'd3-janela-faixas'), ('Pronto', 'd3-faixas')]),
           ('V234-03', 'Juntar itens num grupo', C, '<p>Marque os itens e dê um nome: Talhão 1 e 2 viram "Baixada", com subtotal.</p>', 'Está bom?', [('A janela', 'd3-janela-agrupar'), ('Pronto', 'd3-grupos')]),
           ('V234-04', 'Os mesmos botões filtram mais de uma tabela', C, '<p>Dois cliques no título da caixa de botões e marque as tabelas em Conexões. Vale também para a linha do tempo. Um Ctrl+Z desfaz em todas.</p>', 'Está bom?', [('Conexões', 'd3-janela-conexoes'), ('Um clique filtrou as duas', 'd3-conexoes')]),
           ('V234-05', 'No celular, menus maiores', C, '<p>Os menus do Vértice tinham 35 px no celular; agora têm 44 px, fáceis de tocar.</p>', 'Está bom?', [('Painel', 'd3c-painel'), ('Menu', 'd3c-menu'), ('Faixas', 'd3c-faixas')]),
           ('V234-06', 'Vai e volta no Excel', C, '<p>Filtros, faixas, grupos e conexões vão como do Excel e voltam editáveis. Se os botões estão ligados a tabelas agrupadas de jeitos diferentes, o Excel não aceita: vão ligados só à primeira, e o Vértice avisa.</p>', 'Abriu certo no seu Excel?', []),
       ], 'aprovacao-vertice-v0.6.234.html')

pagina('v0.6.235', 'Estabilidade e rapidez (0.8.31)', NUMS(4) + COMUM + '<p>Medi com o processador 4 vezes mais lento, para imitar um computador fraco. Uma rodada antes e uma depois: os números podem variar um pouco.</p>' + TESTES,
       [
           ('V235-01', 'A tela inteira ficou mais leve', C, '<p>Uma regra de aparência (do WordArt) fazia o navegador recalcular 2.607 partes da tela a cada passo do zoom. Agora são 2. Isso pesava no app todo.</p>', 'De acordo?', []),
           ('V235-02', 'Zoom do Quadro grande', C, '<p>Com 1.150 post-its, cada desenho levava 33 ms e engasgava. Agora leva 17 ms, liso.</p>', 'Ficou liso no seu computador?', []),
           ('V235-03', 'Planilha pesada (30 mil linhas)', C, '<table class="med"><tr><th>Ação</th><th>Antes</th><th>Depois</th></tr><tr><td>Escrever um texto</td><td>507 ms</td><td>318 ms</td></tr><tr><td>Escrever um número</td><td>516 ms</td><td>391 ms</td></tr><tr><td>Ir ao fim</td><td>347 ms</td><td>119 ms</td></tr><tr><td>Negrito na coluna</td><td>1.534 ms</td><td>849 ms</td></tr><tr><td>Inserir linha</td><td>10,7 s</td><td>7,9 s</td></tr><tr><td>Abrir</td><td>19,7 s</td><td>16,0 s</td></tr><tr><td>Salvar como Excel</td><td>9,5 s</td><td>8,3 s</td></tr></table><p>Inserir linha numa planilha desse tamanho ainda para a tela alguns segundos em computador fraco.</p>', 'De acordo?', []),
           ('V235-T1', 'Atualizar 5 testes antigos', S, '<p>Dos 5 testes que falhavam faz tempo, 1 era defeito de verdade (o zoom, já consertado). <b>Nos outros 4, e num quinto que apareceu agora, o app está certo e o teste ficou velho:</b></p><ul><li><b>Setas dos menus:</b> não conhece o botão apertado, em que a setinha fica no canto.</li><li><b>v0.6.63:</b> espera o Recortar "em breve", mas ele já funciona.</li><li><b>Validade:</b> estranha um aviso que vem do próprio programa de testes.</li><li><b>Partes do Documento:</b> usa um arquivo do Word que não existe mais.</li><li><b>Bolinha dos botões:</b> procura um botão "ainda não existe" na Planilha. O último era a Foto na célula, que chegou na v0.6.232.</li></ul><p>O conserto está pronto e testado: os 5 passam. Não apliquei, porque teste antigo só muda com o seu aprovado.</p>', 'Posso atualizar esses 5 testes?', []),
       ], 'aprovacao-vertice-v0.6.235.html')

pagina('v0.6.236', 'Documento, parte 5 (0.8.32)', NUMS(5) + COMUM + '<p class="alerta"><b>Não testado:</b> abrir no Word de verdade. Conferi com outro leitor de Word e com o LibreOffice.</p>' + TESTES,
       [
           ('V236-01', 'As notas não saíam na impressão nem no PDF', D, '<p><b>O mais grave, e acontece na versão que está no ar.</b> As notas de rodapé e de fim apareciam na tela, mas sumiam do papel e do PDF. Agora saem iguais à tela.</p><p class="alerta">Se você imprimiu ou gerou PDF de documento com notas pelo Vértice, confira.</p>', 'De acordo?', [('Antes: folha impressa sem as notas', 'a-impresso-2'), ('Depois', 'd-impresso-2'), ('E a folha seguinte', 'd-impresso-3')]),
           ('V236-02', 'Notas de fim criam folha nova', C, '<p>Em documento com seções, as notas passavam do fim da folha. Agora seguem em folhas novas.</p>', 'Está bom?', AD('notas-tela')),
           ('V236-03', 'Recolher títulos', C, '<p>Passe o mouse no título e clique na setinha: some tudo até o próximo título. No botão direito, Recolher Todos e Expandir Todos. Como no Word, o que está recolhido <b>não sai na impressão</b> (o Vértice avisa), mas vai inteiro no arquivo.</p>', 'Está bom?', [('Antes', 'a-titulos'), ('A setinha', 't-mouse'), ('Botão direito', 't-menu'), ('Todos recolhidos', 't-todos')]),
           ('V236-04', 'Desenhar tabela dentro de tabela', C, '<p>Com o Lápis, arraste um retângulo dentro da célula. Traço reto divide. A tabela de dentro se edita, também a que veio do Word (antes só aparecia).</p>', 'Está bom?', [('Arrastando', 'n-arrastando'), ('Pronta e preenchida', 'n-pronta')]),
           ('V236-S1', 'Inserir › Tabela também dentro da célula', S, '<p class="sug">Hoje Inserir › Tabela e Tabelas Rápidas, com o cursor numa célula, só avisam que não dá. Como agora dá, posso liberar. Muda um teste antigo, que confere o aviso.</p>', 'Quer que eu libere (e atualize o teste)?', []),
       ], 'aprovacao-vertice-v0.6.236.html')

pagina('v0.6.237', 'Excel antigo completo (0.8.33)', NUMS(4) + COMUM + '<p class="alerta"><b>Ainda não vêm:</b> formas e caixas de texto, setas do filtro, macros, gráfico de superfície, figuras em EMF ou WMF, e as escalas de cor, barras e ícones do .xls (do .ods vêm). O relatório ao abrir conta o que ficou de fora.</p><p>Conferi também com arquivos .xls feitos pelo Excel de verdade, de uma coleção pública de testes.</p>' + TESTES,
       [
           ('V237-01', 'Gráficos do .xls e do .ods', C, '<p>Antes a aba abria vazia. Agora vêm como gráficos do Vértice: mudou o número, muda o gráfico. Aba só de gráfico também vem.</p>', 'Está bom?', [('Antes', 'a-xls-graficos'), ('Depois', 'x-graficos-xls')]),
           ('V237-02', 'Imagens, cores por regra e listas', C, '<p>Imagens no lugar, formatação condicional e validação com lista suspensa e aviso de valor errado.</p>', 'Está bom?', [('Antes', 'a-xls-dados'), ('Depois', 'x-dados-xls'), ('A lista', 'x-lista-xls'), ('Do .ods: escalas, barras e setas', 'x-regras-ods')]),
           ('V237-03', 'O relatório ao abrir', C, '<p>Mostra o que veio e o que ficou de fora.</p>', 'Está bom?', [('Antes', 'a-xls-relatorio'), ('Depois', 'x-relatorio-xls')]),
           ('V237-04', 'Legenda do gráfico', D, '<p>Na legenda embaixo do gráfico, um nome com letras largas, como Mamão, encostava no quadradinho do nome seguinte. Consertado em todos os gráficos.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.237.html')
