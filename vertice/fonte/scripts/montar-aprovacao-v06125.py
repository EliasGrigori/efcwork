"""Vértice Docs — página de aprovação da v0.6.125 (Desenhar Tabela e Borracha).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav> <tempos>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV, TEMPOS = sys.argv[3:8]
VERSAO = 'v0.6.125'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC, GD = 'A. v0.6.125 (0.7.1i): Desenhar Tabela e Borracha', 'B. Decisão e o que o crítico deixou', 'C. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V125-01', 'Desenhar Tabela (o Lápis)', GA,
     '<p>Na <b>Layout da Tabela</b> entra o grupo <b>Desenhar</b>. Com <b>Desenhar Tabela</b> ligado, o botão fica pressionado e o cursor vira uma cruz sobre a tabela. <b>Arrastar um traço dentro de uma célula a divide</b>: traço deitado, de meia célula ou mais, faz <b>duas linhas</b>; traço em pé faz <b>duas colunas</b>. Enquanto arrasta, uma linha azul mostra onde a borda nova vai ficar, sempre no meio da célula, como no Dividir Células. Clique sem arrastar, ou traço torto, não muda nada. Cada traço é um passo no Desfazer. Funciona com o dedo no celular. Desliga no botão ou com Esc.</p>',
     'O Lápis está bom?',
     [('Antes (v0.6.122 no ar): Layout da Tabela', 'antes-pc-claro-layout'), ('Depois: o grupo Desenhar', 'depois-pc-claro-layout'), ('No meio do traço: a linha azul', 'depois-pc-claro-traco'), ('Depois do traço: 03/12 em duas linhas', 'depois-pc-claro-dividida'), ('Escuro, no meio do traço', 'depois-pc-escuro-traco'), ('Antes, celular', 'antes-celular-claro-layout'), ('Depois, celular', 'depois-celular-claro-layout'), ('Celular: dividida', 'depois-celular-claro-dividida')], 'par'),
    ('V125-02', 'Borracha', GA,
     '<p>Com a <b>Borracha</b> ligada, <b>clicar na borda entre duas células junta as duas numa só</b>, com os textos um embaixo do outro (como o Mesclar Células). Na borda de fora da tabela, avisa e não muda nada. Só uma ferramenta fica ligada por vez: ligar a Borracha desliga o Lápis e o Pincel de Bordas.</p>',
     'A Borracha está boa?',
     [('PC: Talhão e Data juntas; "ver" dividida em pé', 'depois-pc-claro-borracha'), ('PC escuro', 'depois-pc-escuro-borracha'), ('Celular', 'depois-celular-claro-borracha'), ('Celular escuro', 'depois-celular-escuro-borracha')], 'par'),
    ('V125-03', 'Decisão: o Desenhar do jeito simples', GC,
     '<p>No Word, o lápis também <b>desenha uma tabela nova</b> fora de qualquer tabela, e a linha fica <b>onde o traço passou</b>. A borracha também apaga só um pedaço da linha. Aqui, para caber numa versão e funcionar no celular: o Lápis divide <b>no meio</b> da célula, só dentro de uma tabela (fora dela, avisa como usar), e a Borracha junta as duas células da borda inteira. Em 1366 px, Desenhar Tabela e Borracha ficam pequenos em coluna, como os outros grupos, para a aba caber sem "Mais".</p>',
     'Pode ficar assim?',
     [('Antes, 1366 px', 'antes-pc1366-claro-layout'), ('Depois, 1366 px', 'depois-pc1366-claro-layout')], 'par'),
    ('V125-04', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez 2 rodadas. Na 1ª: 1 Importante, resolvido. No celular a folha fica reduzida, uma célula tem uns 9 px, e o traço em pé era tratado como clique. Também foram resolvidos Detalhes: o tracejado parecia texto riscado e mudava de cor no escuro (agora é a linha azul da borda nova, igual nos dois temas), e o ícone da Borracha parecia o do lápis (agora é uma borracha). Na 2ª: <b>nada acima de Detalhe</b>. Ficaram:</p><ul>'
     '<li>Enquanto arrasta, a linha azul passa por cima do texto da célula (é onde a borda vai ficar; some ao soltar).</li>'
     '<li>O azul da prévia não é uma cor do app (escolhi azul para lembrar as linhas de grade e destacar na folha branca).</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V125-05', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.124)</th><th>Medido</th></tr>'
     '<tr><td>Soltar o traço / clicar com a Borracha até a tela mudar</td><td>&lt; 100 ms</td><td>não existia</td><td>__TEMPOS__</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0 a 0,001</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 70 ms</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>460,2 KB</td><td>460,4 KB (+0,05%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>53,7 KB</td><td>53,8 KB (+0,2%)</td></tr>'
     '<tr><td>Parte do Documento (compactado)</td><td>+2%</td><td>112,2 KB</td><td>113,4 KB (+1,0%)</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>866 regras · 276 navegador</td><td>__TESTES__</td></tr></table>'
     '<p><b>Nada acima da meta.</b> <b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS).</p>'
     '<p class="obs">MEDIDO: tempos no Chrome, o Word salvo (gridSpan e vMerge) e o PDF do LibreOffice. SIMULADO: o dedo no celular (eventos de toque no Chrome em 390 px).</p>',
     'Aceita os números?', [], ''),
    ('V125-06', 'O que não deu para provar e o que ainda não faz', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui. Peço que abra no Word uma tabela dividida com o Lápis e juntada com a Borracha.</li>'
     '<li><b>Dentro do Cwork (aba)</b> e <b>Android de verdade</b> (o dedo de verdade numa célula pequena): não testados.</li>'
     '<li><b>Limites:</b> o Lápis não desenha tabela nova e divide sempre no meio; a Borracha não apaga só um pedaço da linha; sem desenhar em diagonal.</li></ul>'
     '<p>Com isso a v0.7.1 (tabelas do Documento) fica completa, menos o que está nos limites. <b>Próximo:</b> o ZIP de passagem para a conversa nova. A próxima etapa de código (v0.7.2: Cabeçalho, Rodapé e Número de Página) fica para depois do seu aprovado nestas.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Desenhar e Borracha 10/10 (antes 3/10)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>nada acima da meta</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.125 (0.7.1i): Layout da Tabela › Desenhar Tabela (o Lápis divide a célula) e Borracha (junta duas células).</li>'
    '<li>Para decidir: V125-03 (o Desenhar do jeito simples).</li>'
    '<li>Depende da v0.6.124 e da v0.6.123 (ramo em cima delas). Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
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
       .replace('{{SUBTITULO}}', '0.7.1i: Desenhar Tabela e Borracha').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
