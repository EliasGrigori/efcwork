"""Vértice Docs — página de aprovação da v0.6.110 (S1).
Uso: python3 scripts/montar-aprovacao-v06110.py <pasta-dos-prints> <saida.html>"""
import html, json, sys

pasta, saida = sys.argv[1], sys.argv[2]
VERSAO = 'v0.6.111'
img = json.load(open(f'{pasta}/imagens.json'))
G1 = 'A. Botão do aviso (S1 da v0.6.110)'
ITENS = [
    ('V111-01', 'Botão do aviso com o tamanho mínimo', G1,
     '<p>O botão do aviso (o "Ver o que veio" ao abrir um Excel, e o "Desfazer" dos avisos) agora tem área de toque de <b>28 px no computador</b> e <b>44 px no celular</b>. Antes tinha 21 px. O desenho e a altura do aviso <b>não mudam</b> (34 px antes e depois); só a área que pega o clique ficou maior. A linha tracejada vermelha nos prints marca essa área (ela só aparece no print).</p>'
     '<p class="obs">A auditoria visual agora dá as telas da Planilha "dentro" das metas. A regra foi para um arquivo próprio (src/ui/avisos.css), porque o estilo-base.css está no limite de tamanho.</p>',
     'Ficou bom?',
     [('Antes, computador', 'antes-pc'), ('Depois, computador', 'depois-pc'), ('Antes, celular', 'antes-cel'), ('Depois, celular', 'depois-cel')], 'par'),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>811 testes de regras</span><span>276/276 no navegador</span><span>4/4 botão do aviso (0/2 na v0.6.110)</span><span>auditorias sem piora</span><span>1 item</span></div>'
    '<ul><li>S1 aprovada na v0.6.110: botão do aviso com 28 px no PC e 44 px no toque.</li><li>Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
)
partes, grupo = [], None
for cod, titulo, g, texto, pergunta, fotos, estilo in ITENS:
    if g != grupo:
        partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
    figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{img[k]}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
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
modelo = open('scripts/aprovacao.modelo.html', encoding='utf-8').read()
out = (modelo.replace('{{ITENS}}', '\n'.join(partes)).replace('{{RESUMO}}', resumo).replace('{{VERSAO}}', VERSAO)
       .replace('{{SUBTITULO}}', 'Botão do aviso com o tamanho mínimo (S1)').replace('{{N}}', str(n)))
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
