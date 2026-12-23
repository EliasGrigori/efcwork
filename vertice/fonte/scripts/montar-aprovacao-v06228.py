"""Vértice Docs — páginas de aprovação da v0.6.228 (etapa 0.8.25 "Tabela dinâmica: botões de filtro, gráfico e estilos"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06228.py <pasta com fotos/> <pasta de saída>"""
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

A = 'Plano aprovado por você em 22/12 (PD-06)'
RES = ('<ul><li>Ramo <code>lote08250</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'
       '<li>A <b>v0.6.227 já está no ar</b> (commit <code>02feed2</code>).</li></ul>'
       '<p class="alerta"><b>Preciso de você:</b> aqui não tenho o Excel, e o LibreOffice não mostra estes botões. Abra no seu Excel o arquivo <b>Teste no Excel - botoes de filtro.xlsx</b> e veja três coisas: se abre sem pedir para reparar; se os botões aparecem e filtram; e se a aba <b>2 Já filtrada</b> mostra o total <b>29.780</b> (com Talhão 2 e 4 ligados).</p>'
       '<p><b>O que conferi no lugar do Excel:</b> o arquivo passa no esquema oficial do formato (que não cobre a parte dos botões) e segue o mesmo desenho dos botões de um arquivo de amostra que já uso nos testes; aberto de volta no Vértice, traz os mesmos campos, filtros e cores.</p>'
       '<p><b>Testes:</b> 8 novos de regras e de ida e volta com o Excel, e 28 conferências novas na tela (20 no PC, 8 no celular). <b>Regressão:</b> 1.261 regras; fidelidade 46/46; navegador 63/63, 75/75 e 70/70 (na última faixa, 84/89: as 4 falhas conhecidas e 1 teste que esperava o texto antigo do aviso, já corrigido e repetido); os 85 testes da Planilha e do app, com as mesmas 3 falhas de antes e 1 teste que precisei atualizar porque o comportamento mudou de propósito. A lista de 85 rodou antes do último conserto (gráfico quando a tabela dinâmica do arquivo não abre no painel); depois dele repeti as regras, a fidelidade, a faixa de 70 do navegador e os testes de tela da tabela dinâmica. Os do Documento e do Quadro não foram repetidos.</p>')
pagina('v0.6.228', 'Tabela dinâmica: botões de filtro, gráfico e estilos (0.8.25)',
       '<div class="nums"><span>6 itens</span></div>' + RES,
       [
           ('V228-01', 'Botões de filtro ligados à tabela dinâmica', A,
            '<p>Com a célula no resumo, toque em Inserir › Segmentação de Dados e marque os campos; ou, no painel, toque no campo e em "Pôr botões de filtro". Um toque mostra só aquele item; Ctrl ou o botão de seleção múltipla soma outros; o funil com X limpa.</p>'
            '<p>Filtram até por campo que não está no resumo. Na foto, o resumo é por talhão e o filtro é só Acerola. Data tem botões por ano, trimestre ou mês.</p>', 'Está bom?', [('Antes', 'botoes-antes'), ('Depois', 'botoes-depois'), ('Escolher os campos', 'escolher')]),
           ('V228-02', 'Gráfico que acompanha o resumo', A,
            '<p>Botão <b>Gráfico</b> no painel. Ele deixa os totais de fora e muda sozinho quando você filtra ou troca os campos. Com grupos, mostra o total de cada grupo.</p>'
            '<p><b>No Excel</b> ele vai como gráfico comum, preso às células de agora: se o resumo crescer lá, o gráfico não cresce junto.</p>', 'Está bom?', [('Só Acerola', 'grafico-1'), ('Depois de tocar em "nov"', 'grafico-2')]),
           ('V228-03', 'Estilos de cor', A, '<p>Botão <b>Estilo</b> no painel: 5 cores, claro ou forte, sem cor, e linhas em faixas. No Excel vai com o estilo de tabela dinâmica mais parecido; as cores podem não ser idênticas.</p>', 'Está bom?', [('A janela', 'estilo-janela'), ('Verde forte com faixas', 'estilo')]),
           ('V228-04', 'Os botões vão e voltam do Excel', A,
            '<p>Salvar como Excel leva os botões de verdade. E o arquivo do Excel que tem segmentação de tabela dinâmica agora abre com ela funcionando (antes ficava só guardada).</p>'
            '<p><b>Continuam só guardadas</b>, com o motivo: linha do tempo e segmentação ligada a mais de uma tabela dinâmica.</p>', 'Funcionou no seu Excel?', [('Antes', 'excel-antes'), ('Depois', 'excel-depois')]),
           ('V228-05', 'No celular', A, '<p>Os botões nascem embaixo do resumo, com altura para o dedo, e o painel sai da frente.</p>', 'Está bom?', [('Depois', 'cel')]),
           ('V228-06', 'Apagar os botões solta o filtro', A, '<p>Se o campo está em Linhas, Colunas ou Filtros, o filtro dele continua, porque aparece no painel. Se só os botões filtravam, o filtro sai junto, para não sobrar um filtro escondido.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.228.html')
