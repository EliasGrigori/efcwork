"""Vértice Docs — página de aprovação da v0.6.124 (Tabelas Rápidas).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav> <tempos>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV, TEMPOS = sys.argv[3:8]
VERSAO = 'v0.6.124'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC, GD = 'A. v0.6.124 (0.7.1h): Tabelas Rápidas', 'B. Decisão, o que veio junto e o que o crítico deixou', 'C. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V124-01', 'Inserir › Tabela › Tabelas Rápidas…', GA,
     '<p>No menu <b>Tabela</b> da aba Inserir entra o item <b>Tabelas Rápidas…</b>. Ele abre uma janela com <b>5 tabelas prontas</b>, cada uma com miniatura, nome e uma linha de explicação. Tocar num modelo põe a tabela no lugar do cursor, com o cursor na 1ª célula; um Ctrl+Z tira a tabela inteira. Esc ou Cancelar fecha sem mudar nada. Dentro de uma tabela, avisa e não põe tabela dentro de tabela.</p>',
     'O menu e a janela estão bons?',
     [('Antes (v0.6.122 no ar): menu Tabela', 'antes-pc-claro-menu'), ('Depois: com Tabelas Rápidas…', 'depois-pc-claro-menu'), ('A janela', 'depois-pc-claro-janela'), ('A janela, escuro', 'depois-pc-escuro-janela'), ('Antes, celular', 'antes-celular-claro-menu'), ('Depois, celular', 'depois-celular-claro-menu'), ('Celular: a janela', 'depois-celular-claro-janela'), ('Celular escuro: o fim da janela', 'depois-celular-escuro-janela-fim')], 'par'),
    ('V124-02', 'As cinco tabelas', GA,
     '<p><b>Registro com data</b> (Data, Hora, Responsável, Observação; azul com tiras), <b>Lista de verificação</b> (Item a conferir, Sim, Não, N/A, com as três colunas centralizadas), <b>Matriz</b> (critérios nas linhas, 1ª coluna em destaque), <b>Tabela com subtítulos</b> (linhas de seção em cinza que ocupam a largura toda) e <b>Calendário do mês</b> (o mês de hoje, de domingo a sábado). A largura é a do texto da folha. As linhas de cabeçalho repetem no alto de cada folha. Os estilos são os 8 prontos do Design da Tabela, então dá para trocar depois. O Word salvo guarda o estilo no styles.xml.</p>'
     '<p class="obs">Os textos dentro das tabelas são de exemplo (inventados), para trocar.</p>',
     'As cinco servem?',
     [('PC: Registro com data', 'depois-pc-claro-registro'), ('PC: Lista e Subtítulos', 'depois-pc-claro-lista-secoes'), ('PC escuro: Calendário', 'depois-pc-escuro-calendario'), ('Celular: Registro', 'depois-celular-claro-registro'), ('Celular: Calendário e Matriz', 'depois-celular-claro-calendario'), ('Celular escuro: Lista e Subtítulos', 'depois-celular-escuro-lista-secoes')], 'par'),
    ('V124-03', 'Decisão: janela com modelos nossos, não a galeria do Word', GC,
     '<p>No Word, as Tabelas Rápidas são uma galeria dentro do menu, com modelos em inglês (Calendar, Double Table, Matrix, Tabular List, With Subheads). Aqui fiz uma <b>janela</b> com cinco modelos <b>em português, pensados para registros e conferências</b> (Registro com data, Lista de verificação, Matriz, Subtítulos, Calendário). Assim cabe no celular e a miniatura dá para ler. Ainda não dá para guardar uma tabela sua como modelo novo ("Salvar Seleção na Galeria").</p>',
     'Pode ficar assim?', [], ''),
    ('V124-04', 'Veio junto: D-94, o fundo de alguns estilos de tabela não aparecia', GC,
     '<p><b>Não estava no pedido; mostro para você decidir.</b> Alguns estilos do Word põem um fundo na tabela inteira (por exemplo, o azul-claro da <b>Tabela de Grade 5 Escura</b>). O Vértice não mostrava esse fundo: na Matriz, as linhas pares ficavam brancas e a tabela parecia aberta do lado direito. Agora o fundo aparece. Vale para o estilo escolhido no Design da Tabela e para os .docx abertos que usam estilos assim. Nada muda no Word salvo.</p>'
     '<p><b>Também:</b> a tabela da Tabela Rápida já entra com o negrito na tela (a linha Dom a Sáb do calendário).</p>',
     'Aprova?', [], ''),
    ('V124-05', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez 2 rodadas. Na 1ª: 2 Importantes, ambos resolvidos. Um era a Matriz inserida diferente da miniatura (o D-94). O outro era o print do fim da janela no celular, que não rolava; o defeito estava no script dos prints, e a janela rola. Também foram resolvidos vários Detalhes: os nomes desalinhados entre as colunas, a miniatura do calendário com 4 semanas, e a borda dourada que ficava depois de um toque. Na 2ª: <b>nada acima de Detalhe</b>; o único Detalhe novo (a miniatura no alto da caixa) foi consertado. Ficaram:</p><ul>'
     '<li>No PC, com 5 modelos em 2 colunas, sobra um espaço vazio ao lado do Calendário.</li>'
     '<li>Num print, o visto da barra de status apareceu no meio da animação de salvar (já era assim).</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V124-06', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.123)</th><th>Medido</th></tr>'
     '<tr><td>Escolher o modelo até a tabela aparecer</td><td>&lt; 100 ms</td><td>não existia</td><td>__TEMPOS__</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0,006</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 88 ms</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>459,3 KB</td><td>460,2 KB (+0,2%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>53,5 KB</td><td>53,7 KB (+0,4%)</td></tr>'
     '<tr><td>Parte do Documento (compactado)</td><td>+2%</td><td>112,1 KB</td><td>112,2 KB (+0,2%)</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>861 regras · 276 navegador</td><td>__TESTES__</td></tr></table>'
     '<p><b>Nada acima da meta.</b> <b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS).</p>'
     '<p class="obs">MEDIDO: tempos no Chrome, o Word salvo (python-docx e o styles.xml) e o PDF do LibreOffice. SIMULADO: o celular (Chrome em 390 px com toque).</p>',
     'Aceita os números?', [], ''),
    ('V124-07', 'O que não deu para provar e o que ainda não faz', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui. Peço que abra no Word um documento com as cinco tabelas e veja se o estilo e o cabeçalho que repete vêm iguais.</li>'
     '<li><b>Dentro do Cwork (aba)</b> e <b>Android de verdade:</b> não testados.</li>'
     '<li><b>Limites:</b> não guarda tabela sua como modelo; o calendário é sempre o mês de hoje (para outro mês, troque os números); sem tabela dentro de tabela.</li>'
     '<li><b>Ainda não (v0.7.1):</b> Desenhar Tabela e Borracha.</li></ul>'
     '<p>Com a sua autorização de 22:01, sigo sem publicar para a próxima etapa, com a sua página: <b>0.7.1i</b> (Desenhar Tabela e Borracha).</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Tabelas Rápidas 11/11 (antes 2/11)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>nada acima da meta</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.124 (0.7.1h): Inserir › Tabela › Tabelas Rápidas, com cinco tabelas prontas.</li>'
    '<li>Para decidir: V124-03 (janela com modelos nossos) e V124-04 (D-94, o fundo de alguns estilos de tabela, que veio junto).</li>'
    '<li>Depende da v0.6.123 (ramo em cima dela). Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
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
       .replace('{{SUBTITULO}}', '0.7.1h: Tabelas Rápidas').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
