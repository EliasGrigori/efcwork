"""Vértice Docs — página de aprovação da v0.6.123 (Pincel de Bordas, caneta e Exibir Linhas de Grade).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav> <tempos>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV, TEMPOS = sys.argv[3:8]
VERSAO = 'v0.6.123'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC, GD = 'A. v0.6.123 (0.7.1g): Pincel de Bordas, caneta e Exibir Linhas de Grade', 'B. O que veio junto e o que o crítico deixou', 'C. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V123-01', 'Caneta: Estilo, Espessura e Cor', GA,
     '<p>Na <b>Design da Tabela</b>, grupo <b>Bordas</b>, três menus como no Word: <b>Estilo da Caneta</b> (contínua, tracejada, pontilhada, dupla, traço e ponto), <b>Espessura</b> (¼ a 3 pt) e <b>Cor</b> (a mesma paleta do Sombreamento, com Automático). O ícone de cada um mostra o que está escolhido. O menu <b>Bordas</b> passa a usar a caneta: "Todas as Bordas" com caneta tracejada azul de 1 ½ pt pinta assim, e o Word salvo guarda o estilo, a grossura e a cor.</p>'
     '<p class="obs">Sem escolher nada, a caneta é a do Word: contínua, ½ pt, automática (preta). Fica valendo enquanto o documento estiver aberto.</p>',
     'Os três menus estão bons?',
     [('Antes (v0.6.122): grupo Bordas', 'antes-pc-claro-design'), ('Depois: Estilo, Espessura, Cor e Pincel', 'depois-pc-claro-design'), ('Estilo da Caneta', 'depois-pc-claro-estilo'), ('Espessura', 'depois-pc-claro-espessura'), ('Cor, escuro', 'depois-pc-escuro-cor'), ('Antes, celular', 'antes-celular-claro-design'), ('Depois, celular', 'depois-celular-claro-design'), ('Celular escuro, Espessura', 'depois-celular-escuro-espessura')], 'par'),
    ('V123-02', 'Pincel de Bordas', GA,
     '<p>O botão <b>Pincel de Bordas</b> fica pressionado enquanto ligado e o cursor vira uma cruz sobre a tabela. <b>Clicar perto de um lado da célula pinta só aquele lado</b> com a caneta (o lado mais perto do clique); cada clique é um passo no Desfazer. Desliga clicando no botão de novo ou com <b>Esc</b>. No celular funciona com o toque.</p>',
     'O Pincel está bom?',
     [('PC: Pincel ligado, dois lados pintados', 'depois-pc-claro-pincel'), ('PC escuro', 'depois-pc-escuro-pincel'), ('Celular', 'depois-celular-claro-pincel'), ('Celular escuro', 'depois-celular-escuro-pincel')], 'par'),
    ('V123-03', 'Exibir Linhas de Grade', GA,
     '<p>Na <b>Layout da Tabela</b>, grupo Tabela, o botão <b>Exibir Linhas de Grade</b> desenha um tracejado azul claro <b>só onde a célula não tem borda</b>, para ver a tabela sem bordas enquanto edita. É só da tela: não sai no Imprimir, no PDF nem no Word salvo. Liga e desliga para o documento todo.</p>',
     'Está bom?',
     [('PC: tabela com bordas, grade só onde falta', 'depois-pc-claro-grade'), ('PC: tabela sem bordas, grade ligada', 'depois-pc-claro-grade-sem-borda'), ('PC escuro, sem bordas', 'depois-pc-escuro-grade-sem-borda'), ('Celular, sem bordas', 'depois-celular-claro-grade-sem-borda'), ('Celular, com bordas', 'depois-celular-claro-grade'), ('Celular escuro, sem bordas', 'depois-celular-escuro-grade-sem-borda')], 'par'),
    ('V123-04', 'Decisão: em 1366 px as colunas pequenas ficam só com ícone', GC,
     '<p>Com os três menus da caneta, o Design da Tabela não cabia em 1366 px. Como o Word faz, quando falta espaço os botões pequenos em coluna (Estilo, Espessura, Cor; e na Layout, Selecionar e Exibir Linhas de Grade) mostram só o ícone; o nome aparece ao passar o mouse. Em 1920 px aparece tudo com nome.</p>',
     'Pode ficar assim?',
     [('Antes, 1366 px: Design', 'antes-pc1366-claro-design'), ('Depois, 1366 px: Design', 'depois-pc1366-claro-design'), ('Antes, 1366 px: Layout', 'antes-pc1366-claro-layout'), ('Depois, 1366 px: Layout', 'depois-pc1366-claro-layout')], 'par'),
    ('V123-05', 'Vieram junto (precisa do seu aprovado)', GC,
     '<p><b>Não estavam no pedido; mostro para você decidir:</b></p><ol>'
     '<li><b>Esc desliga o Pincel</b> (como no Word), além do clique no botão.</li>'
     '<li><b>Os itens de menu da faixa podem ter uma amostra</b> (a linha tracejada no Estilo, a grossura na Espessura). Serve só a estes dois menus agora.</li>'
     '<li><b>A paleta do Sombreamento foi reaproveitada</b> para a Cor da Caneta (o mesmo componente, com outro nome no topo). O Sombreamento continua igual.</li></ol>',
     'Aprova os três?', [], ''),
    ('V123-06', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez 3 rodadas. Resolvidos: o botão do Pincel e o de Linhas de Grade sem cara de pressionado; no celular, a grade aparecendo por cima das bordas de verdade; os ícones de Estilo e de Espessura iguais no celular (agora a Espessura tem três traços); as amostras de ¼, ½ e ¾ pt iguais no menu (agora mais claras nas finas). Sobraram só <b>Detalhes</b>:</p><ul>'
     '<li>O menu de Cor aberto cobre o nome do grupo "Bordas" (o Word faz igual).</li>'
     '<li>O sinal de marcado fica em lugar diferente em cada um dos três menus, e o de Cor é mais largo (por causa da paleta).</li>'
     '<li>No escuro, o quadradinho azul-marinho da paleta quase some no fundo.</li>'
     '<li>Em 1366 px, "Selecionar" só com ícone não mostra a setinha de menu.</li>'
     '<li>No celular, ao lado da seta de rolar a faixa, aparece uma pontinha do botão anterior (já era assim).</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V123-07', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.122)</th><th>Medido</th></tr>'
     '<tr><td>Escolher estilo da caneta / pintar com o Pincel</td><td>&lt; 100 ms</td><td>não existia</td><td>__TEMPOS__</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 91 ms</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>458,5 KB</td><td>459,3 KB (+0,2%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>52,9 KB</td><td>53,5 KB (+1,1%)</td></tr>'
     '<tr><td>Parte do Documento (compactado)</td><td>+2%</td><td>111,2 KB</td><td>112,1 KB (+0,8%)</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>860 regras · 276 navegador</td><td>__TESTES__</td></tr></table>'
     '<p><b>Nada acima da meta.</b> <b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS).</p>'
     '<p class="obs">MEDIDO: tempos no Chrome, Word salvo e o XML (w:tcBorders com val, sz e color da caneta), Imprimir sem a grade. SIMULADO: o "4× mais lento" e o celular (Chrome em 390 px com toque).</p>',
     'Aceita os números?', [], ''),
    ('V123-08', 'O que não deu para provar e o que ainda não faz', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui. Peço que abra no Word uma tabela pintada com caneta tracejada colorida e veja se as bordas vêm iguais.</li>'
     '<li><b>Dentro do Cwork (aba)</b> e <b>Android de verdade:</b> não testados.</li>'
     '<li><b>Limites:</b> o Pincel pinta lado de célula, não arrasta uma linha comprida por várias células de uma vez; sem "Estilos de Borda" prontos e sem o Pincel de Bordas copiar a borda de outra célula; a escolha da caneta não fica guardada depois de fechar o documento.</li>'
     '<li><b>Ainda não (v0.7.1):</b> Desenhar Tabela e Borracha, Tabelas Rápidas.</li></ul>'
     '<p>Com a sua autorização de 22:01, sigo sem publicar para as próximas etapas, cada uma com a sua página: <b>0.7.1h</b> (Tabelas Rápidas) e as seguintes.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Pincel, caneta e grade 10/10 (antes 3/10)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>nada acima da meta</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.123 (0.7.1g): Estilo, Espessura e Cor da Caneta, Pincel de Bordas e Exibir Linhas de Grade.</li>'
    '<li>Para decidir: V123-04 (1366 px só com ícone) e V123-05 (três que vieram junto).</li>'
    '<li>Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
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
       .replace('{{SUBTITULO}}', '0.7.1g: Pincel de Bordas, caneta e Exibir Linhas de Grade').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
