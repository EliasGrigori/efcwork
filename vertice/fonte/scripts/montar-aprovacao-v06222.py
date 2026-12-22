"""Vértice Docs — páginas de aprovação das v0.6.222 (etapa 0.8.19 "Revisão geral do Quadro"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06222.py <pasta com fotos/> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>22/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


B, C, E = 'B. Defeitos achados e corrigidos (o seu "Corrigir e mostrar")', 'C. Arquivo do Quadro', 'E. Sugestão (só começa com o seu "aprovado")'
COMUM = ('<p><b>Como foi a varredura:</b> um programa novo (<code>varrer-quadro</code>) abriu cada botão e cada item de menu do Quadro (129 comandos) '
         'em 1366×768 nos temas claro e escuro e no celular (390×844), conferindo erro no console, janela fora da tela, '
         'rolagem, Esc e a R50; olhei as fotos das 25 janelas no escuro e das 25 no celular. Nenhum erro no console, nenhuma janela fora da tela, '
         'nenhuma rolando por dentro, o Esc fecha todas. A vista Kanban foi medida à parte (no PC e no celular). Só apareceram controles abaixo da R50.</p>'
         '<p>O Quadro teve poucos defeitos, então ficou <b>uma versão só</b>, com todos os itens (como você pediu: área com pouco não vira versão sozinha).</p>'
         '<p><b>Regressão (v0.6.222):</b> 1.214 regras; navegador: todos passaram (68/68, 75/75 e 70/70; as 4 falhas da última faixa são do começo no '
         'meio da sequência); os 23 testes do Quadro e do Kanban passaram (o do quadro grande mede tempo e falhou 1 vez em 3 com a máquina ocupada; '
         'passou nas outras duas); tamanho do que se toca 30/30, faixa 62/62, fluidez 22/22, layout 27/27. Testes novos: testar-revisao-geral-quadro 6/6 e '
         'testar-revisao-geral-cel-quadro 6/6 (na v0.6.221: 1 e 2). Nenhum teste antigo foi trocado.</p>')
nada = '<li>Ramo <code>lote08190</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Nada novo: só consertos.</li>'

pagina('v0.6.222', 'Revisão geral do Quadro (0.8.19)',
       '<div class="nums"><span>129 comandos varridos</span><span>4 janelas com R50</span><span>Kanban com R50</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V222-01', 'R50: Nova assinatura do Quadro com 34 px (44 no celular)', B,
            '<p>Desenhar, Foto, Só a linha, Fina, Média, Grossa e as cores estavam com 30 px no PC e no celular.</p>',
            'Está bom?', [('Antes', 'assinatura-antes'), ('Depois', 'assinatura-depois')]),
           ('V222-02', 'R50: Inserir Gráfico do Quadro com 34 px', B,
            '<p>Os tipos (Colunas, Barras...) estavam com 32 px, Tabelinha/Planilha/Post-its com 26 e as casas da tabelinha com 30. Agora 34 px. No celular já estavam com 44.</p>',
            'Está bom?', [('Antes', 'grafico-antes'), ('Depois', 'grafico-depois')]),
           ('V222-03', 'R50: Imprimir e PDF e Zoom do Quadro com 34 px (44 no celular)', B,
            '<p>Quadro todo, Itens escolhidos, Cada página numa folha, Retrato e Paisagem estavam com 26 px e as setas da prévia com 28; os botões do Zoom (50% a 200%) com 32.</p>',
            'Está bom?', [('Imprimir e PDF, antes', 'imprimir-antes'), ('Depois', 'imprimir-depois'), ('Zoom, antes', 'zoom-antes'), ('Depois', 'zoom-depois'),
                          ('Imprimir no celular, antes', 'cel-imprimir-antes'), ('Depois', 'cel-imprimir-depois')]),
           ('V222-04', 'R50: Kanban com 34 px (44 no celular)', B,
            '<p>O nome da coluna (que se toca para renomear) estava com 26 px e os botões da coluna (mover e tirar) com 28. Agora 34 px. No celular: 44 px também no '
            'título do quadro (37) e no "+ Post-it" (36), e os botões da coluna saíram de 40 para 44.</p>',
            'Está bom?', [('Antes', 'kanban-antes'), ('Depois', 'kanban-depois'), ('Celular, antes', 'cel-kanban-antes'), ('Depois', 'cel-kanban-depois')]),
           ('V222-05', 'Arquivo do Quadro: salvar e abrir sem perder nada', C,
            '<p>O teste de ida e volta do Quadro (exportar o .vquadro e abrir de novo, com itens, setas, raia, Kanban, etiquetas, fundo, impressão e a imagem dentro) passou inteiro '
            '(5/5), e o PNG e o PDF também. Nenhum conserto foi preciso.</p>',
            'Está bom?', []),
           ('V222-S1', 'Sugestão: janelas do Quadro escuras no tema escuro', E,
            '<p class="sug">No tema escuro, a área do Quadro fica clara como uma folha (a sua decisão de 27/11, v0.6.81). Como as janelas do Quadro ficam dentro dessa área, '
            'elas também ficam claras (Fundo, Imprimir, Gráfico...), enquanto na Planilha e no Documento as janelas ficam escuras. Ideia: manter a folha clara e deixar as '
            'janelas do Quadro escuras no tema escuro, iguais às outras. <b>Não foi feito.</b></p>',
            'Aprova a ideia?', []),
       ], 'aprovacao-vertice-v0.6.222.html')
