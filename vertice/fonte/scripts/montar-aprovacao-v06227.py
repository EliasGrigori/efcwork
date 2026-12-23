"""Vértice Docs — páginas de aprovação da v0.6.227 (etapa 0.8.24 "Tabela dinâmica: Excel, datas, % e linhas"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06227.py <pasta com fotos/> <pasta de saída>"""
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

A, B = 'A. Plano aprovado por você em 22/12 (PD-05)', 'B. Conserto de um defeito antigo'
D = lambda n: [('Antes', n + '-antes'), ('Depois', n + '-depois')]
RES = ('<ul><li>Ramo <code>lote08240</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'
       '<li>A <b>v0.6.226 já está no ar</b> (commit <code>aada218</code>).</li></ul>'
       '<p class="alerta"><b>Preciso de você:</b> aqui não tenho o Excel. Abra nele o arquivo <b>Teste no Excel - tabelas dinamicas.xlsx</b> e veja se abre sem pedir para reparar e se as 5 abas têm o painel de campos.</p>'
       '<p><b>O que conferi no lugar do Excel:</b> o arquivo passa no esquema oficial do formato, e o LibreOffice e outro leitor reconhecem as tabelas dinâmicas. Nas duas que o LibreOffice recalculou e eu comparei, os números deram iguais. No LibreOffice, o mês agrupado some do resumo.</p>'
       '<p><b>Testes novos:</b> 19 de regras e de ida e volta, e 19/19 na tela. <b>Regressão:</b> 1.253 regras; fidelidade 44/44; navegador 63/63, 75/75 e 70/70 (na última faixa, 85/89, com as 4 falhas conhecidas); os 83 testes da Planilha e do app, com as mesmas 3 falhas de antes. '
       'A lista grande rodou antes do conserto do item 07; depois dele repeti as regras, a fidelidade e 7 testes de tela ligados ao Excel. Os do Documento e do Quadro não foram repetidos.</p>')
pagina('v0.6.227', 'Tabela dinâmica: Excel, datas, % e linhas (0.8.24)',
       '<div class="nums"><span>7 itens</span></div>' + RES,
       [
           ('V227-01', 'Salvar como Excel leva a tabela dinâmica de verdade', A,
            '<p>No Excel ela tem o painel de campos e se atualiza ao abrir. O aviso antigo sai.</p>'
            '<p><b>Ainda vai só com os valores</b>, com aviso antes: resumo sem campo em Linhas ou em Valores, lista com coluna sem título e data agrupada com célula vazia ou texto no meio.</p>', 'Abriu certo no seu Excel?', D('salvar')),
           ('V227-02', 'A tabela dinâmica que veio do Excel aparece no painel', A,
            '<p>Enquanto você não mexe, ela volta igual ao salvar. Se o desenho dela for diferente do daqui (tabular, por exemplo), o app pergunta antes de refazer.</p>'
            '<p><b>Continuam só guardadas</b>, e o app diz o motivo: com segmentação ligada (fica para a v0.6.228), campo calculado, filtro de rótulo ou de valor, ligada a banco de dados, ou mais de uma na mesma aba.</p>', 'Está bom?', D('volta')),
           ('V227-03', 'Data por mês, trimestre e ano', A,
            '<p>Ao marcar uma data, ela já entra por mês (e por ano, se a lista tem mais de um). Toque no campo e em "Agrupar a data" para trocar. Antes entrava um dia por linha.</p>', 'Está bom?', D('datas') + [('Escolher o agrupamento', 'agrupar'), ('No celular', 'cel')]),
           ('V227-04', 'Mostrar em % do total', A, '<p>Do total geral, da linha ou da coluna. Vale para Soma e Contagem.</p>', 'Está bom?', [('Depois', 'porcento')]),
           ('V227-05', 'Dois cliques num número mostram as linhas dele', A,
            '<p>Abre uma aba "Detalhe" com as linhas da lista que formaram o número. É uma cópia: mudar lá não muda a lista. No celular são dois toques; também está no menu do botão direito.</p>', 'Está bom?', [('Linhas do Talhão 1', 'linhas')]),
           ('V227-06', 'Inserir linhas acima do resumo', A, '<p>O resumo desce inteiro, em vez de o app recusar. No meio dele continua sem deixar, como no Excel.</p>', 'De acordo?', []),
           ('V227-07', 'Formato errado ao devolver a tabela dinâmica do Excel', B,
            '<p>Defeito que já existia: em arquivo aberto do Excel com formato próprio (R$, por exemplo), ao salvar aqui a tabela dinâmica original podia apontar para outro formato, e o número virava data ao atualizar no Excel. Achei testando esta versão e consertei junto, porque o item 02 depende disso.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.227.html')
