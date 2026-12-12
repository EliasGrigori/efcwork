"""Vértice Docs — páginas de aprovação das v0.6.185 (aviso do pedido de impressão do Cwork), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06185.py <pasta com fotos/> <pasta de saída>"""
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
pagina('v0.6.185', 'Aviso "O Cwork pediu para imprimir" uma vez só', '<div class="nums"><span>defeito do seu print de 12/12</span><span>teste novo: 5 casos</span></div>'
       '<ul><li>Ramo <code>lote0850</code>, junto com as v0.6.182 a v0.6.184 já aprovadas.</li><li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou (nem a caixa de troca combinada).</li></ul>'
       '<p><b>Regressão:</b> 1.154 regras; navegador da segunda metade 138/138 (inclui a Ponte 2: pedido de impressão e resposta ao Cwork); Campos do Cwork no Word e pedido 16/16; arquivo vindo do Cwork 5/5; CSP 6/6; pastas do Cwork 5/5.</p>',
       [
           ('V185-01', 'O que era o defeito', A,
            '<p>Quando o Cwork pede uma impressão, ele deixa o pedido numa caixa de troca no aparelho, e o pedido fica lá até 30 dias. Ao abrir, o Vértice avisa o que está na caixa. A lista de "já avisados" só valia até fechar o app. Além disso, o pedido com várias folhas nunca sai da caixa, e o pedido aberto direto pelo Cwork não era marcado como avisado. Resultado: toda vez que o app abria, o aviso aparecia de novo, como no seu print ("FICHA DE ENVIO IBRA - SOLO").</p>',
            'Está de acordo?', []),
           ('V185-02', 'A correção', A,
            '<p>Cada pedido avisa uma vez só neste aparelho, e a lembrança fica guardada mesmo depois de fechar o app. O pedido que já abriu na tela, aberto pelo Cwork ou pelo "Ver e imprimir", conta como avisado. Pedido novo continua avisando uma vez. Imprimir, a resposta ao Cwork e o PDF que volta para a remessa não mudaram.</p>',
            'Está bom?', [('Antes: 1ª abertura', 'pedido-1a-abertura-antes'), ('Antes: 2ª abertura (o aviso volta)', 'pedido-2a-abertura-antes'), ('Depois: 1ª abertura', 'pedido-1a-abertura-depois'), ('Depois: 2ª abertura (não volta)', 'pedido-2a-abertura-depois')]),
           ('V185-03', 'Números e limites', B,
            '<p>Suíte nova testar-aviso-pedido 5/5. Na v0.6.184 falham 3 casos (o defeito aparece). Limite: a lembrança é deste aparelho e deste navegador, como a caixa de troca. Se o mesmo pedido chegar em outro aparelho, ele avisa lá uma vez. Os pedidos velhos continuam saindo sozinhos da caixa em 30 dias, como manda o combinado com o Cwork.</p>',
            'Está de acordo?', []),
       ], 'APROVACAO-Vertice-v0.6.185-aviso-pedido.html')
