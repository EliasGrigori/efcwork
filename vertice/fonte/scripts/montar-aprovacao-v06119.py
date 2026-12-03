"""Vértice Docs — página de aprovação da v0.6.119 (0.7.1d: Alinhamento, Direção do Texto, Margens da Célula e AutoAjuste).
Uso: python3 scripts/montar-aprovacao-v06119.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV = sys.argv[3:7]
VERSAO = 'v0.6.119'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC, GD = 'A. v0.6.119: Alinhamento, Direção do Texto, Margens da Célula e AutoAjuste', 'B. O que veio junto e o que o crítico deixou', 'C. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V119-01', 'Alinhamento: as 9 posições do Word', GA,
     '<p>Na aba <b>Layout da Tabela</b>, grupo novo <b>Alinhamento</b>: o botão Alinhamento abre a grade com as <b>9 posições</b> do Word (em cima, no meio, embaixo × à esquerda, no centro, à direita). Vale para a célula do cursor ou para todas as escolhidas; a posição atual fica marcada na grade. No arquivo vai como no Word (vAlign na célula e o alinhamento nos parágrafos).</p>',
     'O Alinhamento está bom?',
     [('Antes (v0.6.118): a aba Layout da Tabela', 'antes-pc-claro-layout'), ('Depois: a aba com Alinhamento e AutoAjuste', 'depois-pc-claro-layout'), ('Grade das 9 posições', 'depois-pc-claro-alinhar'), ('Escuro', 'depois-pc-escuro-alinhar'), ('Celular', 'depois-celular-claro-alinhar'), ('Celular escuro', 'depois-celular-escuro-alinhar')], 'par'),
    ('V119-02', 'Direção do Texto e Margens da Célula', GA,
     '<p><b>Direção do Texto</b>: cada clique gira o texto da célula: de cima para baixo, de baixo para cima e volta ao normal (como no Word). <b>Margens da Célula</b>: janela com Superior, Inferior, Esquerda e Direita em cm, para todas as células da tabela; abre com as do Word (0; 0; 0,19; 0,19). Na tabela abaixo, "Data" está em pé e a coluna Cloro no meio à direita.</p>'
     '<p>Salvo como Word, o XML leva textDirection, vAlign, jc e tblCellMar; o <b>LibreOffice</b> mostra o texto em pé e as células à direita.</p>',
     'Estão bons?',
     [('Janela Margens da Célula', 'depois-pc-claro-margens'), ('Celular, janela em uma coluna', 'depois-celular-claro-margens'), ('Tabela: Data em pé, Cloro à direita, AutoAjuste do Conteúdo', 'depois-pc-claro-tabela'), ('Celular escuro', 'depois-celular-escuro-tabela')], 'par'),
    ('V119-03', 'AutoAjuste', GA,
     '<p>Em <b>Tamanho da Célula</b>, o menu <b>AutoAjuste</b>: <b>do Conteúdo</b> (as colunas ficam do tamanho do texto, sem passar da folha), <b>da Janela</b> (a tabela ocupa a largura do texto da folha) e <b>Largura Fixa da Coluna</b> (escrever mais não muda as colunas). No .docx vai como no Word (tblW automático, 100% ou fixo, e tblLayout fixo).</p>',
     'O AutoAjuste está bom?',
     [('Menu AutoAjuste', 'depois-pc-claro-autoajuste'), ('Escuro', 'depois-pc-escuro-autoajuste'), ('Celular', 'depois-celular-claro-autoajuste'), ('Celular, aba Layout da Tabela', 'depois-celular-claro-layout')], 'par'),
    ('V119-04', 'Vieram junto (precisa do seu aprovado)', GC,
     '<p><b>Não estavam no pedido; mostro para você decidir:</b></p><ol>'
     '<li><b>A aba ficou mais compacta para caber em 1366 px.</b> Com os botões novos grandes, em 1366 px o grupo Dados (Repetir Linhas de Cabeçalho) ia para o "Mais". Agora o AutoAjuste fica na coluna de Distribuir Linhas/Colunas e o Alinhamento é uma coluna de 3 botões. Em 1920 px tudo tem nome; <b>em 1366 px os botões dessas colunas ficam só com o ícone</b> (antes Distribuir Linhas e Colunas tinham nome nessa largura), cada um com a dica ao passar o mouse.</li>'
     '<li><b>Setinha nos botões de menu só com ícone</b> quando a faixa do PC aperta (app inteiro): antes o botão perdia a setinha junto com o nome. É o mesmo padrão da setinha do celular que você aprovou (S1 da v0.6.115).</li>'
     '<li><b>Um teste antigo ficou vermelho, e não mexi nele:</b> o teste da setinha (v0.6.116) confere "exatamente 2 botões de menu" na Layout da Tabela do celular. Agora são 4 (AutoAjuste e Alinhamento também abrem menu) e <b>os 4 têm a setinha</b>; os 12 botões comuns continuam sem. Proposta: o teste passa a conferir "todos os botões de menu com setinha". Só mudo com o seu aprovado.</li></ol>',
     'Aprova os três (e a mudança no teste da setinha)?',
     [('Antes, 1366 px', 'antes-pc1366-claro-layout'), ('Depois, 1366 px: a aba inteira cabe', 'depois-pc1366-claro-layout')], 'par'),
    ('V119-05', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez as <b>3 rodadas</b>. Na 1ª marcou 2 Importantes: a linha do meio da grade com 3 ícones iguais e, em 1366 px, os botões de menu sem setinha e o ícone de Margens que não dizia nada. Consertados, e também 3 Detalhes (posição atual marcada na grade, ícone da janela igual ao do botão, texto sem citar o Word). Na 2ª apareceram 2 Importantes novos na janela Margens do celular (rótulo encostado no campo e campos de 34 px): virou uma coluna com campos de 44 px. Na 3ª: <b>nada acima de Detalhe</b>. Sobraram:</p><ul>'
     '<li>O menu AutoAjuste aberto cobre os nomes dos grupos de baixo (é o normal de menu).</li>'
     '<li>Fora desta versão: no celular, na Página Inicial, a seta de rolagem "←" fica por cima do ícone x².</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V119-06', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.118)</th><th>Medido</th></tr>'
     '<tr><td>Alinhar, girar o texto, AutoAjuste (do clique até a tela mostrar)</td><td>&lt; 100 ms</td><td>não existia</td><td>9 a 33 ms (alinhar com o PC 4× mais lento: 54 ms)</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 101 ms</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>454,0 KB</td><td>455,2 KB (+0,3%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>52,1 KB</td><td>52,4 KB (+0,5%)</td></tr>'
     '<tr><td>Parte do Documento (compactado)</td><td>+2%</td><td>104,0 KB</td><td>105,9 KB (+1,8%)</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>846 regras · 276 navegador</td><td>__TESTES__</td></tr></table>'
     '<p><b>Nenhum número acima da meta.</b> <b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS). <b>Teste vermelho:</b> setinha 4/5, explicado no V119-04 (3).</p>'
     '<p class="obs">MEDIDO: tempos dentro da página no Chrome (do clique até a tela mostrar), XML do .docx salvo e o PDF do LibreOffice. SIMULADO: o "4× mais lento" e o celular (Chrome em 390 px com toque, não um Android de verdade).</p>',
     'Aceita os números?', [], ''),
    ('V119-07', 'O que não deu para provar e o que ainda não faz', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui; conferi com python-docx, LibreOffice e o XML. Peço que abra no seu Word um .docx com texto em pé, célula no meio e margens mudadas feito no Vértice.</li>'
     '<li><b>Dentro do Cwork (aba)</b> e <b>Android de verdade:</b> não testados.</li>'
     '<li><b>Limites:</b> o AutoAjuste do Conteúdo mede as colunas na hora do clique; elas não crescem sozinhas depois quando você escreve mais (no Word crescem). A margem de uma célula só (sem ser a tabela toda) ainda não. A tela desenha a largura pelas colunas (a "largura da janela" vale para o Word e o LibreOffice; no Vértice, se a margem da página mudar depois, use AutoAjuste da Janela de novo).</li>'
     '<li><b>Ainda não (fim da v0.7.1):</b> Classificar; Converter em Texto e Texto em Tabela; Excluir Células com deslocar; Pincel de Bordas e caneta; Propriedades; Texto alternativo; Desenhar tabela.</li></ul>'
     '<p>Próxima parte proposta, <b>0.7.1e</b>: Classificar (W394) e Converter (texto em tabela e tabela em texto).</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Alinhamento 11/11 (antes 2/11)</span><span>__NAV__ no navegador</span><span>ida e volta 55, 0 diferença</span><span>auditorias: nenhuma piorou</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.119 (4ª parte da v0.7.1): Alinhamento (9 posições), Direção do Texto, Margens da Célula e AutoAjuste na Layout da Tabela.</li>'
    '<li>Para decidir: V119-04 (aba compacta em 1366 px, setinha no PC apertado e a contagem do teste da setinha).</li>'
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
out = (modelo.replace('{{ITENS}}', (extra + '\n'.join(partes)).replace('__TESTES__', TESTES).replace('__AUDITORIA__', AUDITORIA)).replace('{{RESUMO}}', resumo.replace('__REGRAS__', REGRAS).replace('__NAV__', NAV)).replace('{{VERSAO}}', VERSAO)
       .replace('{{SUBTITULO}}', '0.7.1d: Alinhamento, Direção do Texto, Margens da Célula e AutoAjuste').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>03/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
