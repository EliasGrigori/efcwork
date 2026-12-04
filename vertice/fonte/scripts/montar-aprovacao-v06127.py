"""Vértice Docs — página de aprovação da v0.6.127 (S1 da v0.6.126).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav> <tempos>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV, TEMPOS = sys.argv[3:8]
VERSAO = 'v0.6.127'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GD = 'A. v0.6.127: S1 da v0.6.126 (o cabeçalho carrega só quando abre)', 'B. Números e o que não deu para provar'
ITENS = [
    ('V127-01', 'S1: o código da edição do cabeçalho vem só quando ele abre', GA,
     '<p>Antes, o código da edição do cabeçalho vinha junto com o editor, toda vez que um Documento abria. Agora fica numa parte separada, que só baixa na primeira vez que alguém abre o cabeçalho ou o rodapé: Inserir › Cabeçalho, Número de Página ou duplo clique no alto/pé da folha. Depois disso tudo funciona igual (os mesmos 13 testes do cabeçalho passam).</p>'
     '<p>Para isso, o ProseMirror e o desenho passam do editor para a edição do cabeçalho, em vez de ela importar de novo. Assim o editor continua numa parte só. Na 1ª tentativa ele se dividia em duas, o que quase anulava o ganho.</p>'
     '<p class="obs">Nenhuma tela mudou; por isso não houve crítico visual nesta versão (é a regra do método).</p>',
     'Está bom?', [], ''),
    ('V127-02', 'Números: meta, base e medido (com o que a S1 deu de verdade)', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.125 no ar)</th><th>v0.6.126</th><th>v0.6.127 (com S1)</th></tr>'
     '<tr><td><b>Parte do Documento (compactado, o que baixa ao abrir um Documento)</b></td><td>+2%</td><td>113,4 KB</td><td>117,5 KB (+3,6%)</td><td><b>116,0 KB (+2,3%)</b></td></tr>'
     '<tr><td>Parte nova: a edição do cabeçalho (só ao abrir)</td><td>—</td><td>—</td><td>—</td><td>3,2 KB</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>460,4 KB</td><td>462,1 KB</td><td>462,1 KB (+0,4%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>53,8 KB</td><td>54,2 KB</td><td>54,2 KB (+0,7%)</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>870 regras · 276 navegador</td><td>876 · 276</td><td>__TESTES__</td></tr></table>'
     '<p class="alerta"><b>A S1 deu menos do que eu estimei, e o número segue ACIMA DA META:</b> eu tinha dito "perto de 1%"; o medido é <b>+2,3%</b> sobre a versão no ar (meta 2%). Medi de outro jeito desta vez: tudo o que o navegador baixa ao abrir um Documento, que é o número certo depois da divisão em partes. Por esse jeito, a v0.6.126 dava +3,6% (na página dela escrevi +3,4%, medindo só a parte grande). Para descer mais, só tirando outras coisas do editor, o que é uma versão à parte.</p>'
     '<p><b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="obs">MEDIDO: o que o Chrome baixou ao abrir um Documento e ao abrir o cabeçalho (cada arquivo compactado). Teste novo testar-carga-cabecalho-doc 4/4 (na v0.6.126: 3/4).</p>',
     'Aceita os números (+2,3%, ainda 0,3 acima da meta)?', [], ''),
    ('V127-03', 'O que não deu para provar e próximo', GD,
     '<ul><li>Celular de verdade em 4G: a primeira abertura do cabeçalho baixa 3,2 KB a mais; aqui não deu para medir a espera numa rede lenta.</li>'
     '<li>Word de verdade, aba do Cwork e Android de verdade: como na v0.6.126.</li></ul>'
     '<p><b>Próximo:</b> com o seu "pode publicar", publico a v0.6.126 e a v0.6.127 juntas. Depois, com o "pode iniciar", a 0.7.2b.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Carga do cabeçalho 4/4 (antes 3/4)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>parte do Documento +2,3% (acima da meta)</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.127: S1 da v0.6.126, aprovada às 08:00. Nenhuma tela mudou.</li>'
    '<li>Para decidir: V127-02 (a S1 deu +2,3%, não perto de 1% como eu tinha dito).</li>'
    '<li>Ramo em cima da v0.6.126. Não publicada: só com o seu "pode publicar".</li></ul>'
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
       .replace('{{SUBTITULO}}', 'S1 da v0.6.126: o cabeçalho carrega só quando abre').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
