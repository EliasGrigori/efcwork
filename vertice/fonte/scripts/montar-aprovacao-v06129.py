"""Vértice Docs — página de aprovação da v0.6.129 (0.7.2c).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav> <tempos>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV, TEMPOS = sys.argv[3:8]
VERSAO = 'v0.6.129'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC, GD = 'A. v0.6.129 (0.7.2c): Páginas Pares e Ímpares Diferentes', 'B. O que veio junto e o que o crítico deixou', 'C. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V129-01', 'Páginas Pares e Ímpares Diferentes', GA,
     '<p>No grupo <b>Opções</b> da aba Cabeçalho e Rodapé entra <b>Páginas Pares e Ímpares Diferentes</b>, em coluna com Primeira Página Diferente, como no Word. Ligado, as folhas de número par (2, 4...) têm cabeçalho e rodapé próprios, para imprimir frente e verso: por exemplo, o número à direita nas ímpares e à esquerda nas pares. A etiqueta mostra "Cabeçalho de Página Par" ou "de Página Ímpar".</p>'
     '<p>Funciona junto com a Primeira Página Diferente e com o "Começar em" dos números: par e ímpar contam pelo número da página, como no Word. Vale na tela, no Imprimir e no Word salvo.</p>',
     'Está bom?',
     [('Antes (v0.6.128): grupo Opções', 'antes-pc-claro-aba'), ('Depois: as duas opções', 'depois-pc-claro-aba'), ('Ligado (etiqueta "de Página Ímpar")', 'depois-pc-claro-pares-ligado'), ('Editando o da página par, escuro', 'depois-pc-escuro-editando-par'), ('Zoom 50%: folha 1 (ímpar) e folha 2 (par)', 'depois-pc-claro-folhas'), ('Celular: ligado, editando o rodapé', 'depois-celular-claro-pares-ligado'), ('Celular: folha 1 e folha 2', 'depois-celular-claro-folhas-2'), ('Celular escuro: editando o da par', 'depois-celular-escuro-editando-par')], 'par'),
    ('V129-02', 'Vieram junto (precisa do seu aprovado)', GC,
     '<p><b>Não estavam no pedido; mostro para você decidir:</b></p><ol>'
     '<li><b>D-95: o editor não se refaz quando as partes chegam iguais.</b> Depois de gravar, o app devolve ao editor uma cópia das partes do Word, com o mesmo conteúdo. O editor tratava a cópia como mudança e se refazia inteiro, o que fechava o cabeçalho em edição. Agora ele confere o conteúdo e só se refaz quando algo mudou de verdade (o Desfazer do app e outra aba continuam funcionando).</li>'
     '<li><b>Duplo clique no celular:</b> o duplo clique abria o cabeçalho, a tela rolava até ele e o mesmo duplo clique o fechava. Agora o duplo clique que acabou de abrir não fecha.</li>'
     '<li><b>No celular, editando o rodapé,</b> a barra com o Fechar vai para o alto da área da folha (no pé ela tapava o rodapé). Editando o cabeçalho, continua no pé da tela.</li></ol>',
     'Aprova os três?', [], ''),
    ('V129-03', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez 2 rodadas. Na 1ª, 2 Importantes, ambos resolvidos: no celular, a barra tapava o rodapé em edição, e faltava um print da folha 2 no celular. Na 2ª, <b>nada acima de Detalhe</b>. Ficaram:</p><ul>'
     '<li>no celular, a barra do alto cobre o pé da folha de cima enquanto se edita o rodapé;</li>'
     '<li>a barra muda de lugar entre cabeçalho e rodapé (sempre do lado oposto ao que se edita);</li>'
     '<li>no PC, o contorno do botão ligado chega perto da linha do grupo vizinho.</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V129-04', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.128)</th><th>Medido</th></tr>'
     '<tr><td>Ligar Pares e Ímpares</td><td>&lt; 100 ms</td><td>não existia</td><td>__TEMPOS__</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0 a 0,001</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>462,8 KB</td><td>462,9 KB (+0,03%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>54,3 KB</td><td>54,3 KB (+0,02%)</td></tr>'
     '<tr><td>Parte do Documento (o que baixa ao abrir um Documento)</td><td>+2%</td><td>117,3 KB</td><td>117,9 KB (+0,6%)</td></tr>'
     '<tr><td>Edição do cabeçalho (só ao abrir)</td><td>—</td><td>3,4 KB</td><td>4,0 KB</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>880 regras · 276 navegador</td><td>__TESTES__</td></tr></table>'
     '<p><b>Nada acima da meta.</b> <b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="obs">MEDIDO: tempos no Chrome; Word salvo (python-docx: odd_and_even_pages_header_footer e o cabeçalho das pares); PDF do LibreOffice folha por folha. SIMULADO: o celular (Chrome em 390 px com toque).</p>',
     'Aceita os números?', [], ''),
    ('V129-05', 'O que não deu para provar e o que vem', GD,
     '<ul><li><b>Word de verdade</b>, <b>aba do Cwork</b>, <b>Android de verdade</b> e <b>impressora frente e verso</b>: não testados.</li>'
     '<li><b>Limite:</b> Pares e Ímpares vale para o documento todo (no Word também: fica nas configurações do arquivo).</li></ul>'
     '<p><b>Próxima, já começando, sem publicar:</b> v0.6.130, Marca d\'água (os textos de controle de qualidade, os do Word em português e imagem), como você respondeu às 09:30.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Pares e Ímpares 11/11 (antes 2/11)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>nada acima da meta</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.129 (0.7.2c): Páginas Pares e Ímpares Diferentes.</li>'
    '<li>Para decidir: V129-02 (três que vieram junto).</li>'
    '<li>Ramo em cima da v0.6.128. Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
)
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
modelo = open('scripts/aprovacao.modelo.html', encoding='utf-8').read()
out = (modelo.replace('{{ITENS}}', (extra + '\n'.join(partes)).replace('__TESTES__', TESTES).replace('__AUDITORIA__', AUDITORIA).replace('__TEMPOS__', TEMPOS)).replace('{{RESUMO}}', resumo.replace('__REGRAS__', REGRAS).replace('__NAV__', NAV)).replace('{{VERSAO}}', VERSAO)
       .replace('{{SUBTITULO}}', '0.7.2c: Páginas Pares e Ímpares Diferentes').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
