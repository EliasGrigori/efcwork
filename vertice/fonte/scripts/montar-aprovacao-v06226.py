"""Vértice Docs — páginas de aprovação da v0.6.226 (etapa 0.8.23 "Tabela dinâmica: criar e usar"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06226.py <pasta com fotos/> <pasta de saída>"""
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

A = 'A. Plano aprovado por você em 22/12 (PD-01 a PD-04)'
RES = ('<ul><li>Ramo <code>lote08230</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'
       '<li>A <b>v0.6.225 já está no ar</b> (commit <code>2194c58</code>).</li></ul>'
       '<p><b>Testes novos:</b> 13 de contas (cada número comparado com uma soma feita à parte), 30/30 na tela do PC e 8/8 no celular. Com 50 mil linhas, o resumo sai em cerca de 0,2 s.</p>'
       '<p><b>Regressão:</b> 1.234 regras; os 80 testes da Planilha e do app: 77 sem falha e 3 com uma falha cada. As de testar-seta-menu e testar-v0663 acontecem iguais na v0.6.225; a do testar-validade é do ambiente de teste. Sequência grande do navegador: 63/63, 75/75 e 70/70 (na última faixa, 85/89, com as mesmas 4 falhas conhecidas). '
       'Os testes do Documento e do Quadro não foram repetidos.</p>'
       '<p><b>Teste antigo trocado:</b> dois, que exigiam o aviso "Tabela dinâmica chega depois da v1.0.0". <b>Não testei</b> com o perfil Visitante nem com o Excel de verdade (o arquivo salvo foi conferido por programa).</p>')
pagina('v0.6.226', 'Tabela dinâmica: criar e usar (0.8.23)',
       '<div class="nums"><span>7 itens</span></div>' + RES,
       [
           ('V226-01', 'Criar por Inserir › Tabela dinâmica', A,
            '<p>Clique em qualquer célula da lista e toque no botão. O resumo nasce numa aba nova, e a lista original não muda. Serve para tabela e para lista comum com títulos.</p>', 'Está bom?', [('Antes', 'criar-antes'), ('Depois', 'criar-depois')]),
           ('V226-02', 'Painel de campos', A,
            '<p>Marque a caixinha: número vai para Valores, o resto vai para Linhas. Ou arraste para a área que quiser. Tocar no campo abre as opções dele. "Mudar" troca a lista de origem, e a lixeira no canto exclui o resumo.</p>', 'Está bom?', [('Resumo pronto', 'pronta'), ('Tela baixa, 1366 × 660', 'baixa')]),
           ('V226-03', 'Contas, formato e totais', A,
            '<p>Soma, Contagem, Média, Maior e Menor. O mesmo campo pode entrar duas vezes (arraste de novo para Valores), por exemplo para ver soma e média. Em "Totais" você liga e desliga os totais e subtotais.</p>', 'Está bom?', [('Opções do valor', 'contas')]),
           ('V226-04', 'Grupos, ordem e filtro', A,
            '<p>Com dois campos em Linhas, o sinal de menos fecha o grupo e deixa só o total. A setinha em cima do resumo abre ordem e filtro.</p>', 'Está bom?', [('Talhão 2 fechado', 'grupos'), ('Escolher os itens', 'filtro')]),
           ('V226-05', 'Atualiza sozinho e protege os números', A,
            '<p>Mudou a lista, o resumo se refaz quando você abre a aba dele, e entram também as linhas novas. Um Ctrl+Z desfaz a mudança da lista e a do resumo juntas. Não dá para digitar em cima do resumo. Se ele for cobrir algo que você escreveu, o app pergunta antes.</p>', 'Está bom?', []),
           ('V226-06', 'No celular', A,
            '<p>O painel sobe de baixo, com os campos à vista. Fechado, sobra o botão Campos.</p>', 'Está bom?', [('Painel', 'cel-painel'), ('Fechado', 'cel-resumo')]),
           ('V226-07', 'Aviso ao salvar como Excel', A,
            '<p class="alerta"><b>Limites desta versão:</b> no Excel, o resumo vai só com os valores (a dinâmica de verdade vem na v0.6.227). Cor pintada à mão em cima do resumo sai quando ele se refaz. Linhas escondidas por filtro na lista entram na conta, como no Excel. '
            'O resumo vai até 20 mil linhas e 400 colunas. Quem só pode ver não atualiza o resumo: vê o último guardado.</p>', 'De acordo?', [('Aviso', 'excel')]),
       ], 'aprovacao-vertice-v0.6.226.html')
