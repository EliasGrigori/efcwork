"""Vértice Docs — página de aprovação da v0.6.137 (S1 da v0.6.133 e S2 da v0.6.135: Cortar e laço carregados só no uso).
Uso: python3 scripts/montar-aprovacao-v06137.py <pasta-dos-prints> <saida.html>"""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
VERSAO = 'v0.6.137'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=82, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC = 'A. v0.6.137: S1 e S2 (o que você aprovou nas páginas da v0.6.133 e da v0.6.135)', 'B. Números e o que não deu para provar'
ITENS = [
    ('V137-01', 'S1: o Cortar carrega no primeiro clique', GA,
     '<p>O modo Cortar (o fundo clarinho, as 8 alças pretas, puxar e gravar o corte) saiu do que baixa ao abrir um Documento. Ele vem no primeiro clique em <b>Cortar</b> '
     'e funciona igual: Enter, Esc ou Cortar de novo termina.</p>'
     '<p class="alerta">A alça de girar <b>ficou</b> na abertura: ela precisa responder já no primeiro arraste, e o código dela é pequeno (menos de 0,3 KB). Na página da v0.6.133 eu tinha juntado as duas coisas na S1.</p>',
     'Está bom?', [('Cortando depois da mudança', 'cortando')], ''),
    ('V137-02', 'S2: o laço, Alinhar, Agrupar e o Painel carregam no uso', GA,
     '<p>Na abertura ficou só o que precisa responder na hora: <b>Ctrl + clique</b> (que mora no editor), saber quais estão escolhidos e acender o botão Selecionar Objetos. '
     'O laço, Alinhar, Distribuir, Agrupar, Desagrupar e o Painel de Seleção vêm no primeiro uso, num arquivo à parte (objetosAcoes.js).</p>',
     'Está bom?', [('O laço', 'laco'), ('As três escolhidas pelo laço', 'tres-escolhidas')], ''),
    ('V137-03', 'Números: meta, base e medido', GC,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.136, no ar)</th><th>Medido</th></tr>'
     '<tr><td>Parte do Documento (compactado)</td><td>menor</td><td>135,9 KB</td><td><b>133,6 KB (−2,3 KB, −1,71%)</b></td></tr>'
     '<tr><td>O que baixa ao abrir o app</td><td>+2%</td><td>752,9 KB</td><td>752,9 KB (igual)</td></tr>'
     '<tr><td>Estilos CSS</td><td>+2%</td><td>58,3 KB</td><td>58,3 KB (igual)</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>917 regras</td><td>917 regras · carga do Cortar e dos Objetos 6/6 (na v0.6.136: 4/6) · navegador 276/276</td></tr></table>'
     '<p>Com isso, a parte do Documento das quatro versões (v0.6.133 a v0.6.136) cresceu 8,7% no total em vez de 10,6%.</p>'
     '<p>Regressão completa: as 32 suítes do Documento (todas passam, inclusive edição 16/16), navegador 276/276 (console sem erros), paginação 6/6, ida e volta 55, '
     'Word de fora 5/5 e as auditorias (nenhuma lente piorou). A tela não mudou, por isso não houve crítico visual; os prints são só a prova de que funciona igual.</p>',
     'Aceita os números?', [], ''),
    ('V137-04', 'O que não deu para provar e o que vem', GC,
     '<ul><li><b>Não testado:</b> internet lenta de verdade (no primeiro clique em Cortar ou Selecionar Objetos há uma espera curta para baixar; no teste foi imperceptível).</li>'
     '<li>O Painel de Seleção e Alinhar já esperavam a parte do uso antes; agora a espera é uma só para os dois.</li></ul>'
     '<p><b>Próxima:</b> as sobras da 0.7.2 e a 0.7.4 do plano (a lista está no features-word.csv). Antes, eu trago o levantamento e os questionários, como desta vez.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = ('<div class="nums"><span>917 testes de regras</span><span>carga 6/6 (antes 4/6)</span><span>276 no navegador</span><span>Documento −1,71%</span><span>' + str(n) + ' itens</span></div>'
          '<ul><li>v0.6.137: a S1 (da página da v0.6.133) e a S2 (da página da v0.6.135), as duas aprovadas por você em 04/12.</li>'
          '<li>Nada muda na tela. Ramo <code>lote0727</code>, em cima da v0.6.136 publicada. Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>')
partes, grupo = [], None
for cod, titulo, g, texto, pergunta, fotos, estilo in ITENS:
    if g != grupo:
        partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
    figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(k)}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
    fotos_html = f'<div class="fotos {estilo}">{figs}</div>' if fotos else ''
    q = f'<p class="q">{html.escape(pergunta)}</p>' if pergunta else ''
    partes.append(f'''<article class="item" data-cod="{cod}" data-titulo="{html.escape(titulo)}">
  <div class="cab"><b class="cod">{cod}</b><h3>{html.escape(titulo)}</h3></div>
  <div class="txt">{texto}{q}</div>
  {fotos_html}
  <div class="resp">
    <label class="op sim"><input type="radio" name="{cod}" value="APROVADO">Aprovado</label>
    <label class="op nao"><input type="radio" name="{cod}" value="REPROVADO">Reprovado</label>
    <textarea placeholder="Comentário (opcional)" aria-label="Comentário {cod}"></textarea>
  </div>
</article>''')
extra = ('<style>.tab{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}.tab th,.tab td{border:1px solid #d8cfbd;padding:5px 8px;text-align:left;vertical-align:top}'
         '.tab th{background:#f3ecdc}.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}</style>')
modelo = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
out = (modelo.replace('{{ITENS}}', extra + '\n'.join(partes)).replace('{{RESUMO}}', resumo).replace('{{VERSAO}}', VERSAO)
       .replace('{{SUBTITULO}}', 'S1 e S2: o Cortar e o laço carregados só no uso').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
