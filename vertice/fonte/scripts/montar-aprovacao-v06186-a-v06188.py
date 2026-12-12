"""Vértice Docs — páginas de aprovação das v0.6.186 a v0.6.188 (etapa 0.8.6 "Gráfico no Quadro"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06186-a-v06188.py <pasta com fotos/> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>12/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B, C = 'A. O que mudou', 'B. Números e limites', 'C. Sugestão (só com o seu aprovado)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.188):</b> 1.163 regras; navegador 138 + 138 (2 pulados, como sempre); faixa 62/62 e fluidez 22/22 (as duas falhavam havia várias versões; ver V188-05); '
         'layout 27/27; Quadro 10/10; Quadro no celular 11/11; Quadro grande 4/4; ida e volta do Quadro 5/5; limites do Quadro 10/10; Gráfico do Documento 12/12; Documento 10/10; janelas de leitura 13/13; '
         'toque e arquivos 21/21; colunas 16/16; escuro e lixeira 10/10; Pastas, Lançamentos, Validade, Aviso do pedido, Arquivo do Documento e CSP, todos verdes. '
         'Suíte nova: testar-grafico-quadro 12/12 e 9 regras novas; tudo falha na v0.6.185 (o gráfico era "em breve").</p>')
nada = '<li>Ramo <code>lote0860</code>, as três juntas (o seu "Faz todos juntos"). Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.186', 'Gráfico no Quadro (0.8.6a)', '<div class="nums"><span>12 tipos</span><span>tabelinha, Planilha ou post-its</span><span>teste novo: 12 casos</span></div>'
       '<ul>' + nada + '</ul>' + COMUM,
       [
           ('V186-01', 'Inserir › Gráfico no Quadro', A,
            '<p>O botão Gráfico deixou de ser "em breve". A setinha abre os 12 tipos: os 8 do Documento (Colunas, Barras, Linha, Área, Pizza, Rosca, Dispersão, Colunas + Linha) e os da qualidade (Pareto, Carta de controle, Histograma, Velocímetro), como você escolheu.</p>',
            'Está bom?', [('Antes (v0.6.185)', 'inserir-antes'), ('Depois', 'inserir-depois')]),
           ('V186-02', 'A janela do gráfico', A,
            '<p>É a mesma ideia do Documento: o tipo em cima, os dados à esquerda e a prévia à direita, mudando enquanto você digita. Título, legenda, "Mostrar os valores" e as linhas da qualidade: meta (Colunas, Linha, Velocímetro), LSC e LIC (Carta de controle), mínimo e máximo (Velocímetro). Os tipos da qualidade já abrem com uma tabelinha de exemplo do jeito deles (Pareto com causas, Carta com amostras).</p>',
            'Está bom?', [('Pareto', 'janela-pareto'), ('Velocímetro com meta', 'janela-velocimetro')]),
           ('V186-03', 'No quadro: mover, redimensionar, dois cliques, desfazer', A,
            '<p>O gráfico é um item como os outros: move, muda de tamanho, liga com seta, copia e cola, desfaz. Dois cliques (ou o botão Editar na barra do celular) abrem a janela. O PNG, o PDF, a impressão e o .vquadro levam o gráfico.</p>',
            'Está bom?', [('Quadro com gráficos', 'quadro-com-graficos'), ('1920', 'quadro-1920'), ('Escuro', 'quadro-escuro'), ('Janela no escuro', 'janela-escuro')]),
           ('V186-04', 'Celular', A,
            '<p>Na barra do item escolhido aparece "Editar gráfico". A janela cabe em 390 px, com a prévia em cima e os campos um embaixo do outro.</p>',
            'Está bom?', [('Barra do item', 'celular-barra'), ('Janela', 'celular-janela')]),
           ('V186-05', 'Troca de 1 teste antigo (você aprovou durante o lote)', B,
            '<p>Com o seu "Pode trocar" (12/12): a linha do nucleo.test que conferia "Gráfico no Quadro chega na v0.7.0" passou a conferir que ele chegou. O teste passa.</p>',
            'Está de acordo?', []),
       ], 'APROVACAO-Vertice-v0.6.186-grafico-quadro.html')

pagina('v0.6.187', 'Gráfico ligado a uma Planilha (0.8.6b)', '<div class="nums"><span>atualiza sozinho</span><span>com as contas da Planilha</span></div>'
       '<ul>' + nada + '</ul>' + COMUM,
       [
           ('V187-01', 'Escolher a Planilha, a aba e a faixa', A,
            '<p>Em "Dados", o botão Planilha: escolhe a planilha e a aba, e a faixa já vem sugerida (do A1 até a última célula usada). Dá para escrever outra faixa (A1:C6). As contas são as da própria Planilha (uma soma aparece com o resultado). A 1ª linha são as séries e a 1ª coluna, as categorias. No quadro, o gráfico ligado tem a marca da planilha no canto.</p>',
            'Está bom?', [('Janela com a Planilha', 'janela-planilha')]),
           ('V187-02', 'Atualiza sozinho (sua resposta)', A,
            '<p>Ao abrir o quadro, o gráfico lê a planilha de novo. Com o quadro aberto, quando a planilha é salva em outra janela do Vértice, o gráfico muda na hora. Na foto, o Abril passou de 17 para 30 na outra janela. Em Design do Gráfico ficam "Atualizar da Planilha" e "Usar Dados Próprios" (que guarda os números de agora e para de mudar).</p>',
            'Está bom?', [('Antes da mudança', 'ligado-antes-da-mudanca'), ('Depois de salvar a planilha na outra janela', 'ligado-depois-da-mudanca')]),
           ('V187-03', 'Planilha que sumiu', A,
            '<p>Se a planilha vai para a lixeira ou some, o gráfico fica com os últimos dados, ganha a marca vermelha no canto e o aviso aparece ao abrir o quadro.</p>',
            'Está bom?', [('Aviso e marca', 'planilha-sumiu')]),
           ('V187-04', 'Números e limites', B,
            '<p>Até 500 linhas e 20 colunas por gráfico. A atualização com o quadro aberto vale para outra janela do Vértice no mesmo aparelho; na mesma janela, o gráfico atualiza ao voltar para o quadro. Entre aparelhos, só com a nuvem (v0.9.0).</p>',
            'Está de acordo?', []),
       ], 'APROVACAO-Vertice-v0.6.187-grafico-planilha.html')

pagina('v0.6.188', 'Design do Gráfico, gráfico dos post-its e revisão (0.8.6c)', '<div class="nums"><span>aba Design do Gráfico</span><span>contado dos post-its</span><span>4 defeitos corrigidos</span></div>'
       '<ul>' + nada + '</ul>' + COMUM,
       [
           ('V188-01', 'Aba Design do Gráfico', A,
            '<p>Aparece só com um gráfico escolhido, como no Documento: Editar Dados, Atualizar da Planilha, Usar Dados Próprios, Alterar Tipo (os 12), Título, Legenda, Rótulos e Cores do Gráfico (as paletas da Planilha; na foto, a Semáforo).</p>',
            'Está bom?', [('A aba', 'design-grafico'), ('Alterar Tipo', 'design-tipo'), ('Cores: Semáforo', 'design-cores')]),
           ('V188-02', 'Gráfico contado dos post-its', A,
            '<p>Em "Dados", o botão Post-its: conta por coluna do Kanban, cor, etiqueta ou situação (feito, vencido, a fazer). O gráfico muda sozinho quando um post-it entra, muda de coluna ou é marcado como feito. Na foto, a pizza das tarefas por coluna e o Kanban com os 5 post-its em "A fazer".</p>',
            'Está bom?', [('Janela', 'janela-postits'), ('Kanban', 'kanban')]),
           ('V188-03', 'Defeito corrigido: pizza com uma fatia de 100% sumia', A,
            '<p>Achado nas fotos: quando uma categoria tinha tudo e as outras eram zero (5, 0, 0), a pizza ficava em branco. O desenho é o mesmo da Planilha e do Documento, então a correção vale para os três. A foto do quadro mostra a pizza inteira.</p>',
            'Está bom?', [('Pizza inteira', 'quadro-com-graficos')]),
           ('V188-04', 'Defeito corrigido: na Planilha, o botão "Ortografia" com o nome do Excel', A,
            '<p>Na aba Revisão da Planilha o botão dizia "Ortografia e Gramática" (nome do Word). Voltou a ser "Ortografia", como no Excel. No Documento continua "Ortografia e Gramática". O teste da faixa que falhava por isso há várias versões passa (62/62).</p>',
            'Está bom?', [('Antes', 'revisao-planilha-antes'), ('Depois', 'revisao-planilha-depois')]),
           ('V188-05', 'Defeito corrigido: animações fora da regra da fluidez', B,
            '<p>No Documento, os balões de comentário, a faixa do Foco de Linha, os Controles de Conteúdo e as Partes Prontas animavam posição, altura, cor ou sombra. Pela regra da fluidez, só se anima movimento, transparência e filtro. Agora eles mudam na hora, sem deslizar. O teste da fluidez que falhava havia várias versões passa (22/22).</p>',
            'Está de acordo?', []),
           ('V188-06', 'Defeito corrigido: quadro com uma letra estragada não abria', B,
            '<p>Achado ao escrever as regras: se um item do quadro viesse com a letra (fonte) num formato errado (arquivo mexido ou estragado), a abertura do quadro quebrava. Agora a letra errada é ignorada e o quadro abre.</p>',
            'Está de acordo?', []),
           ('V188-07', 'Números e limites', B,
            '<p>O gráfico do quadro é desenhado pelo mesmo motor da Planilha (não tem ainda o editor de formatação fina da Planilha: cor de cada barra, eixos, linhas de erro). Durante o lote, o primeiro jeito de escutar as planilhas salvas deixava o zoom do quadro grande lento; foi corrigido e o quadro grande passa (4/4).</p>',
            'Está de acordo?', []),
       ], 'APROVACAO-Vertice-v0.6.188-design-grafico.html')
