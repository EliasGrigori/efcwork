"""Vértice Docs — plano da Tabela dinâmica (0.8.23 em diante).
Uso: python3 scripts/montar-plano-dinamica.py <pasta com fotos/> <pasta de saída>"""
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

G1, G2 = 'A. Como vai funcionar', 'B. Em quantas versões'
pagina('Plano', 'Tabela dinâmica na Planilha (0.8.23 em diante)',
       '<div class="nums"><span>6 decisões</span></div><p class="alerta"><b>Isto é um plano.</b> As telas são desenhos, com dados inventados. Nada foi programado ainda.</p>'
       '<p>A Tabela dinâmica resume uma lista grande sem fórmula. Exemplo: de 96 linhas de colheita, ela monta sozinha o peso por talhão e por produto.</p>',
       [
           ('PD-01', 'Criar pelo botão que já existe em Inserir', G1,
            '<p>Com o cursor na lista, você toca em <b>Inserir › Tabela dinâmica</b>. O app acha a lista inteira e cria o resumo numa <b>aba nova</b>. A lista original não muda.</p>', 'Pode ser assim?', [('A lista de origem', 'origem')]),
           ('PD-02', 'Painel de campos ao lado, compacto e sem rolar', G1,
            '<p>Quatro áreas, como no Excel: Filtros, Colunas, Linhas e Valores. Você arrasta o campo ou só marca a caixinha, e o app escolhe a área: texto vai para Linhas e número vai para Valores. No celular o painel sobe de baixo.</p>'
            '<p>Com muitos campos, só a lista de campos rola por dentro; as quatro áreas continuam à vista.</p>', 'Gostou do painel?', [('Desenho no PC', 'pc'), ('Desenho no celular', 'cel')]),
           ('PD-03', 'O resumo se atualiza sozinho', G1,
            '<p>No Excel, mudou a lista, você precisa clicar em Atualizar. Aqui a sugestão é atualizar sozinho ao abrir a aba do resumo, com o botão Atualizar para quando quiser.</p>'
            '<p>As células do resumo não são digitáveis, como no Excel, para ninguém trocar um total sem querer.</p>', 'Aprovado = sozinho. Se preferir só pelo botão, reprove e comente.', []),
           ('PD-04', 'Primeira versão: criar e usar (v0.6.226)', G2,
            '<ul><li>Criar, painel, arrastar e marcar campos, no PC e no celular.</li><li>Contas: Soma, Contagem, Média, Maior e Menor.</li><li>Mais de um campo em Linhas, com subtotal e com abrir e fechar grupo.</li>'
            '<li>Totais gerais, filtro, ordem A a Z ou por valor.</li><li>Atualizar, mudar a origem, excluir. Ctrl+Z desfaz.</li></ul>'
            '<p class="alerta"><b>Limite desta versão:</b> ao salvar como Excel, o resumo vai só com os valores, e o app avisa antes. A dinâmica de verdade no Excel vem na versão seguinte.</p>', 'Pode começar por esta?', []),
           ('PD-05', 'Segunda versão: conversar com o Excel (v0.6.227)', G2,
            '<ul><li>A dinâmica feita aqui sai no arquivo como tabela dinâmica do Excel, para continuar mexendo lá.</li><li>A que veio do Excel aparece no painel e pode ser mudada aqui.</li>'
            '<li>Datas por mês, trimestre e ano; mostrar em % do total; tocar duas vezes num número para ver as linhas que formaram ele.</li></ul>'
            '<p><b>Fica de fora:</b> dinâmicas com campo calculado ou ligadas a banco de dados. Essas continuam como hoje: guardadas e devolvidas iguais ao Excel.</p>'
            '<p>Aqui não tenho o Excel. O teste final, de abrir o arquivo nele, vai ser seu.</p>', 'De acordo?', []),
           ('PD-06', 'Terceira versão: botões de filtro e gráfico (v0.6.228)', G2,
            '<ul><li>Segmentação de dados (os botões de filtro) ligada à dinâmica.</li><li>Gráfico que acompanha o resumo.</li><li>Estilos de cor para o resumo.</li></ul>'
            '<p>Se você não usa isso no dia a dia, dá para pular e ir direto para a revisão dentro do Cwork.</p>', 'Aprovado = fazer. Reprovado = pular.', []),
       ], 'plano-tabela-dinamica.html')
