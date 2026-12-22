"""Vértice Docs — páginas de aprovação da v0.6.224 (etapa 0.8.21 "Menu da coluna nas Pastas e Abrir do Word"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06224.py <pasta com fotos/> <pasta de saída>"""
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

A, B, E = 'A. Aprovado por você em 22/12', 'B. Achado no caminho e corrigido', 'E. Sugestão (só começa com o seu "aprovado")'
RES = ('<ul><li>Ramo <code>lote08210</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'
       '<li>A <b>v0.6.223 já está no ar</b> (commit <code>5bdc65a</code>), com o vencido em bolinha vermelha, como você pediu.</li></ul>'
       '<p><b>Testes novos:</b> 10/10 no PC e 10/10 no celular (na v0.6.223 falhavam 8 e 7). <b>Regressão:</b> 1.214 regras; navegador 63/63, 75/75 e 70/70 (as 4 falhas da última faixa são as conhecidas, do começo no meio da sequência); '
       'Pastas, Lançamentos, Pastas do Cwork, layout, colunas, botões e Documento passaram. testar-validade continua com 1 falha do ambiente de teste. '
       'Os testes da Planilha e do Quadro não foram repetidos, porque nada deles mudou.</p>'
       '<p><b>Teste antigo trocado:</b> um, que contava as opções do botão Novo; agora ele aceita a opção nova do Word.</p>')
D = lambda n, a='Antes', d='Depois': [(a, n + '-antes'), (d, n + '-depois')]
pagina('v0.6.224', 'Menu da coluna nas Pastas e Abrir do Word (0.8.21)',
       '<div class="nums"><span>4 itens</span><span>1 sugestão</span></div>' + RES,
       [
           ('V224-01', 'Lista de Pastas com o menu da coluna (V223-S1)', A,
            '<p>Em uso, Arquivadas e Excluídas agora têm o mesmo menu das outras listas: ordenar, buscar, filtrar por valor, mover a coluna e travar. Em Lançamentos dá para filtrar por número (de, até). '
            'Cada aba guarda o seu filtro, o total mostra quantas pastas sobraram e aparece "Limpar filtros".</p>',
            'Está bom?', D('pastas') + [('Filtrando', 'filtrada-depois')] + D('cel-pastas', 'Celular, antes', 'Celular, depois')),
           ('V224-02', '"Abrir do Word" no botão Novo e no Início (V223-S2)', A,
            '<p>Traz uma cópia de um .docx como documento novo; o original não muda. No Início, o botão do Excel passou a se chamar "Abrir do Excel", para os dois ficarem iguais e caberem lado a lado no celular.</p>',
            'Está bom?', D('inicio', 'Início, antes') + D('novo', 'Novo, antes') + D('cel-inicio', 'Celular, antes', 'Celular, depois')),
           ('V224-03', 'Pastas excluídas no PC: data repetida (erro meu da v0.6.223)', B,
            '<p>Ao pôr a data embaixo do nome no celular, ela apareceu também no PC, onde já existe a coluna da data. Agora no PC aparece uma vez só, e o ícone ganhou folga da borda.</p>', 'Está bom?', D('excluidas')),
           ('V224-04', 'Celular: opções do botão Novo com 44 px', B,
            '<p>As opções do menu Novo estavam com 36 px no celular. Agora têm 44.</p>', 'Está bom?', D('cel-novo')),
           ('V224-S1', 'Sugestão: soltar um Word ou um PDF em cima do app', E,
            '<p class="sug">Hoje, soltar um Word no app mostra um aviso antigo e errado: "Abrir Word chega com o editor do Documento (v0.7.0)"; com PDF é parecido. Você pediu isso em 17/11. '
            'Ideia: o Word solto abre como documento novo, e o PDF solto abre a janela Importar PDF já com o arquivo. <b>Não foi feito.</b></p>', 'Aprova a ideia?', []),
       ], 'aprovacao-vertice-v0.6.224.html')
