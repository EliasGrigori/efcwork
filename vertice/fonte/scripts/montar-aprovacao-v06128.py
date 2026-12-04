"""Vértice Docs — página de aprovação da v0.6.128 (0.7.2b).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav> <tempos>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV, TEMPOS = sys.argv[3:8]
VERSAO = 'v0.6.128'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC, GD = 'A. v0.6.128 (0.7.2b): Primeira Página Diferente e Formatar Números de Página', 'B. Decisões e o que o crítico deixou', 'C. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V128-01', 'Primeira Página Diferente', GA,
     '<p>Na aba <b>Cabeçalho e Rodapé</b> entra o grupo <b>Opções</b> com o botão <b>Primeira Página Diferente</b>, que fica pressionado (com contorno dourado) enquanto ligado. Ligado, a primeira folha (a capa) tem cabeçalho e rodapé próprios, ou nenhum, e as outras folhas continuam com os delas, como no Word.</p>'
     '<p>O duplo clique no alto da capa abre o <b>"Cabeçalho da Primeira Página"</b>. No celular, a etiqueta com o Fechar fica numa barra fixa no pé da tela, para não cobrir o texto da folha reduzida.</p>',
     'Está bom?',
     [('Antes (v0.6.127 no ar): aba Cabeçalho e Rodapé', 'antes-pc-claro-aba'), ('Depois: grupo Opções', 'depois-pc-claro-aba'), ('Ligado, editando o da capa', 'depois-pc-claro-primeira'), ('Escuro: botão ligado', 'depois-pc-escuro-primeira-ligada'), ('A capa e a folha 2 depois de fechar', 'depois-pc-claro-capa-e-folha2'), ('Celular: editando o da capa (barra no pé)', 'depois-celular-claro-primeira'), ('Celular escuro: botão ligado', 'depois-celular-escuro-primeira-ligada'), ('1366 px', 'depois-pc1366-claro-aba')], 'par'),
    ('V128-02', 'Formatar Números de Página', GA,
     '<p>No menu <b>Número de Página</b> entra <b>Formatar Números de Página…</b>. A janela tem o formato (1, 2, 3 · a, b, c · A, B, C · i, ii, iii · I, II, III) e a numeração (<b>Continuar</b> ou <b>Começar em</b> um número). Vale na tela, no Imprimir e no Word salvo. O "de Y" continua contando as folhas.</p>',
     'A janela está boa?',
     [('Menu Número de Página', 'depois-pc-claro-menu-numero'), ('A janela', 'depois-pc-claro-janela'), ('A janela, escuro', 'depois-pc-escuro-janela'), ('Folha 2 com "ii" no pé', 'depois-pc-claro-romanos'), ('Celular: a janela', 'depois-celular-claro-janela'), ('Celular escuro: "ii"', 'depois-celular-escuro-romanos')], 'par'),
    ('V128-03', 'Decisões', GC,
     '<ul><li><b>Capa sem número:</b> ligando a Primeira Página Diferente, a capa fica com o rodapé dela (vazio no começo), e por isso sem número. É assim no Word. Para numerar a capa, ponha o número no rodapé dela.</li>'
     '<li><b>Altura do corpo:</b> com cabeçalhos de alturas diferentes (o da capa e o das outras), o texto de todas as folhas começa abaixo do mais alto. O Word ajusta folha por folha; a diferença só aparece quando o cabeçalho passa da margem (L-41).</li>'
     '<li><b>"Ir para Cabeçalho" e "Ir para Rodapé" não acendem mais:</b> acesos, eles confundiam com o botão ligado.</li>'
     '<li><b>No celular</b>, a etiqueta do cabeçalho em edição virou uma barra fixa no pé da tela (vale também para o cabeçalho comum).</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V128-04', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez 2 rodadas.</p>'
     '<p>Na 1ª, 4 Importantes, todos resolvidos:</p><ul>'
     '<li>o "ii" não aparecia nos prints (era o roteiro dos prints);</li>'
     '<li>a etiqueta cobria o texto no celular;</li>'
     '<li>dois botões acesos com sentidos diferentes;</li>'
     '<li>o botão sem estado claro no celular.</li></ul>'
     '<p>Na 2ª, <b>nada acima de Detalhe</b>; consertei o rótulo repetido da janela ("Começar em" virou "Primeiro número"). Ficaram:</p><ul>'
     '<li>o contorno do botão ligado chega perto do nome do grupo;</li>'
     '<li>no celular, a grade dos formatos deixa um vão à direita;</li>'
     '<li>a etiqueta azul do celular parece botão;</li>'
     '<li>a barra de status mostra a página do cursor, não a que está na tela (já era assim).</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V128-05', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.127 no ar)</th><th>Medido</th></tr>'
     '<tr><td>Ligar a Primeira Página / OK da janela</td><td>&lt; 100 ms</td><td>não existia</td><td>__TEMPOS__</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0 a 0,001</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 98 ms</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>462,1 KB</td><td>462,8 KB (+0,2%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>54,2 KB</td><td>54,3 KB (+0,3%)</td></tr>'
     '<tr><td>Parte do Documento (o que baixa ao abrir um Documento)</td><td>+2%</td><td>116,0 KB</td><td>117,3 KB (+1,1%)</td></tr>'
     '<tr><td>Edição do cabeçalho (só ao abrir)</td><td>—</td><td>3,2 KB</td><td>3,4 KB</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>876 regras · 276 navegador</td><td>__TESTES__</td></tr></table>'
     '<p><b>Nada acima da meta.</b> <b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS).</p>'
     '<p class="obs">MEDIDO: tempos no Chrome; Word salvo (python-docx: titlePg, cabeçalho da primeira página e o padrão, pgNumType); PDF do LibreOffice folha por folha. SIMULADO: o celular (Chrome em 390 px com toque).</p>',
     'Aceita os números?', [], ''),
    ('V128-06', 'O que não deu para provar e o que vem', GD,
     '<ul><li><b>Word de verdade</b>, <b>aba do Cwork</b> e <b>Android de verdade:</b> não testados.</li>'
     '<li><b>Limites:</b> uma seção só (Vincular ao Anterior e seções ficam para quando houver quebra de seção); a altura do corpo igual em todas as folhas (L-41).</li></ul>'
     '<p><b>Já começada, sem publicar:</b> v0.6.129 (Páginas Pares e Ímpares Diferentes). Depois, v0.6.130 (Marca d\'água com os textos de controle de qualidade, os do Word em português e imagem), como você respondeu às 09:30.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Primeira página e numeração 11/11 (antes 2/11)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>nada acima da meta</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.128 (0.7.2b): Primeira Página Diferente e Formatar Números de Página.</li>'
    '<li>Para decidir: V128-03 (decisões).</li>'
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
       .replace('{{SUBTITULO}}', '0.7.2b: Primeira Página Diferente e Formatar Números de Página').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
