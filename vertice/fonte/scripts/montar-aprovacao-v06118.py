"""Vértice Docs — página de aprovação da v0.6.116 (S1: setinha nos menus do celular), v0.6.117 (Design da Tabela) e v0.6.118 (Tamanho da Célula e cabeçalho repetido).
Uso: python3 scripts/montar-aprovacao-v06112.py <pasta-dos-prints> <saida.html>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
VERSAO = 'v0.6.116 a v0.6.118'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GB, GC, GD = 'A. v0.6.116: a sugestão S1', 'B. v0.6.117 e v0.6.118: Design da Tabela, Tamanho da Célula e cabeçalho repetido', 'C. O que o crítico deixou e o que veio junto', 'D. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V116-01', 'Celular: setinha nos botões que abrem menu (app inteiro)', GA,
     '<p>A sugestão S1 que você aprovou. No celular a faixa mostra só ícones; agora os botões que abrem menu ganham uma setinha pequena embaixo do ícone, no meio (Margens, Orientação, Tamanho, Colunas, Colar, Selecionar, Excluir e os da Planilha). No PC, com nome, nada muda.</p>'
     '<p class="obs">Na 1ª rodada do crítico a setinha ficava no canto e batia na seta "↘" das janelas; foi para baixo do ícone.</p>',
     'Ficou como você queria?',
     [('Antes, aba Layout', 'seta-antes-celular-claro-layout'), ('Depois, aba Layout', 'seta-depois-celular-claro-layout'), ('Depois, escuro', 'seta-depois-celular-escuro-layout'), ('Depois, Página Inicial', 'seta-depois-celular-claro-inicio')], 'par'),
    ('V117-01', 'A aba "Design da Tabela" e a galeria de estilos', GB,
     '<p>Com o cursor numa tabela, aparece a aba <b>Design da Tabela</b> ao lado da Layout da Tabela, como no Word. <b>Estilos de Tabela</b> abre a galeria com 8 estilos prontos (Tabela com Grade, Tabela Simples 1, Grade 1 Clara, Grade 4 azul e verde, Lista 3 azul, Grade 5 Escura, Lista 1 Clara), com cabeçalho, tiras e 1ª coluna. O estilo entra no arquivo com o <b>nome do Word</b> ("Grid Table 4 Accent 1"), e o Word reconhece; se o arquivo já tiver o estilo, usa o dele.</p>',
     'A galeria e os estilos estão bons?',
     [('Antes (v0.6.115): só a Layout da Tabela', 'antes-pc-claro-tabela'), ('Galeria aberta', 'depois-pc-claro-galeria'), ('Estilo azul aplicado', 'depois-pc-claro-design'), ('Escuro', 'depois-pc-escuro-design'), ('Celular', 'depois-celular-claro-design'), ('Celular, galeria', 'depois-celular-claro-galeria')], 'par'),
    ('V117-02', 'Opções de Estilo, Sombreamento e Bordas', GB,
     '<p><b>Opções de Estilo de Tabela</b>: Linha de Cabeçalho, Linha de Total, Linhas em Tiras, Primeira Coluna, Última Coluna, Colunas em Tiras (ligam e desligam as partes do estilo, como no Word; cada uma tem um ícone com a parte pintada). <b>Sombreamento</b>: paleta com 8 cores claras e as 10 padrão, nas células escolhidas. <b>Bordas</b>: Inferior, Superior, Esquerda, Direita, Sem Borda, Todas, Externas, Internas, Horizontal Interna e Vertical Interna, nas células escolhidas.</p>'
     '<p>Salvo como Word, o python-docx lê o estilo e o sombreamento, e o LibreOffice mostra o cabeçalho azul.</p>',
     'Estão bons?',
     [('Sombreamento', 'depois-pc-claro-sombreamento'), ('Bordas', 'depois-pc-claro-bordas'), ('Celular, sombreamento', 'depois-celular-claro-sombreamento'), ('Celular escuro, bordas', 'depois-celular-escuro-bordas')], 'par'),
    ('V118-01', 'Tamanho da Célula e Repetir Linhas de Cabeçalho', GB,
     '<p>Na Layout da Tabela: <b>Altura</b> e <b>Largura</b> em cm (a Altura mostra a altura real quando a linha é automática), <b>Distribuir Linhas</b> (todas ficam com a altura da mais alta, para não cortar texto) e <b>Distribuir Colunas</b> (mesma largura, sem mudar a largura total). <b>Repetir Linhas de Cabeçalho</b>: a 1ª linha (ou as primeiras) aparece de novo no alto de cada folha quando a tabela passa de uma folha, <b>na tela, no Imprimir e no PDF</b>; no .docx vai como tblHeader, e o LibreOffice repete igual.</p>',
     'Funciona como você usa no Word?',
     [('Layout da Tabela', 'depois-pc-claro-tamanho'), ('Cabeçalho repetido no alto da folha 2', 'depois-pc-claro-repetir'), ('Escuro', 'depois-pc-escuro-repetir'), ('Celular', 'depois-celular-claro-repetir'), ('Celular, Tamanho da Célula', 'depois-celular-claro-tamanho')], 'par'),
    ('V118-02', 'Vieram junto (precisa do seu aprovado)', GC,
     '<p><b>Não estavam no pedido; mostro para você decidir:</b></p><ol>'
     '<li><b>Tabelas dos seus .docx com estilo do Word</b> (cabeçalho colorido, tiras) agora aparecem com essas cores no Vértice. Antes o Vértice só desenhava as bordas do estilo. Nos arquivos de teste nada mudou (eles usam Tabela com Grade).</li>'
     '<li><b>Campos de número da faixa no celular</b> (Altura, Largura e também os recuos e espaçamentos da aba Layout) ficaram com 44 px de toque, e as setinhas ^ v somem no celular (o teclado de números faz o papel). Pedido do crítico.</li>'
     '<li><b>Distribuir Linhas</b> usa a altura da linha mais alta (no Word, a linha com mais texto não encolhe, e as outras ficariam diferentes).</li></ol>',
     'Aprova os três?', [], ''),
    ('V118-03', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez as <b>3 rodadas</b>. Na 1ª marcou 6 Importantes: setinha batendo na "↘", as 6 opções com o mesmo ícone no celular, menu de cores comprido e cortado no celular, cores claras sem contorno, campos pequenos no celular e a Altura mostrando "0 cm". Consertei todos. Na 2ª apareceu um novo ("cm" colado no rótulo seguinte), consertado. Na 3ª: <b>nada acima de Detalhe</b>. Sobraram:</p><ul>'
     '<li>No celular, com a faixa rolada, a seta "←" encosta no número da Altura (é a seta de rolar que já existia).</li>'
     '<li>No botão Colar do celular, a setinha fica bem embaixo (o Colar é um botão alto).</li>'
     '<li>No PC, "Sombreamento" fica perto de "Estilos de Tabela".</li>'
     '<li>No escuro, o quadradinho Azul-escuro tem pouco contraste com o fundo do menu.</li>'
     '<li>Na barra de status de um print, o ✓ de "Salvo" não apareceu (é do momento da foto).</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V118-04', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.115)</th><th>Medido</th></tr>'
     '<tr><td>Aplicar estilo, opção ou sombreamento (do clique até a tela mostrar)</td><td>&lt; 100 ms</td><td>não existia</td><td>8 a 32 ms</td></tr>'
     '<tr><td>Escrever numa tabela de 50 linhas com cabeçalho repetido</td><td>&lt; 100 ms</td><td>—</td><td>32 a 33 ms (4× mais lento: 60 a 68 ms)</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0 a 0,001</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 81 ms</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>451,1 KB</td><td>454,0 KB (+0,6%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>51,8 KB</td><td>52,1 KB (+0,5%)</td></tr>'
     '<tr><td><b>Parte do Documento (compactado)</b></td><td>+2%</td><td>98,9 KB</td><td><b>104,0 KB (+5,2%)</b></td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>837 regras · 276 navegador</td><td>846 regras (9 novos, antes 0 de 9) · setinha 5/5 (antes 2/5) · Design da Tabela 11/11 (antes 1/11) · Tamanho da Célula e cabeçalho 10/10 (antes 2/10) · navegador 276/276 · tabela, Layout, paginação, ida e volta, Word de fora, fidelidade, edição, formatação, listas, imprimir, parágrafo, arquivo: todos ok</td></tr></table>'
     '<p class="alerta"><b>Acima da meta, com motivo (decisão sua):</b> a parte do Documento cresceu <b>5,2%</b> (+5,1 KB compactado), acima dos 2%. São os estilos de tabela, a formatação condicional do Word, o sombreamento, as bordas e o cabeçalho repetido. Só carrega quando um Documento abre; o app ao abrir cresceu 0,6%.</p>'
     '<p><b>Auditorias (5 lentes): nenhuma piorou.</b> Visual 12 de 14 telas dentro; Rapidez sem piora; Fidelidade sem diferença nova; Segurança nada achado; Código: nenhum arquivo passou de 800 linhas (faixa.jsx em 798, no limite).</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS).</p>'
     '<p class="obs">MEDIDO: tempos dentro da página no Chrome (do clique até a tela mostrar). SIMULADO: o "4× mais lento" e o celular (Chrome em 390 px com toque, não um Android de verdade).</p>',
     'Aceita os números (e os 5,2% da parte do Documento)?', [], ''),
    ('V118-05', 'O que não deu para provar e o que ainda não faz', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui; conferi com python-docx, LibreOffice e o XML. Peço que abra no seu Word um .docx com estilo de tabela e cabeçalho repetido feito no Vértice.</li>'
     '<li><b>Dentro do Cwork (aba)</b> e <b>Android de verdade:</b> não testados.</li>'
     '<li><b>Ainda não (fim da v0.7.1):</b> Pincel de Bordas e estilo/espessura/cor da caneta; Excluir Células com deslocar; Alinhamento e Direção do texto na célula; Margens da célula; AutoAjuste; Classificar; Converter em texto e texto em tabela; Propriedades; Texto alternativo; Desenhar tabela.</li></ul>'
     '<p>Próxima parte proposta, <b>0.7.1d</b>: Alinhamento na célula (9 posições), Direção do texto, Margens da célula e AutoAjuste.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>846 testes de regras</span><span>Design 11/11 · Tamanho 10/10</span><span>276/276 no navegador</span><span>ida e volta 55, 0 diferença</span><span>auditorias: nenhuma piorou</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.116: setinha nos menus do celular. v0.6.117: Design da Tabela. v0.6.118: Tamanho da Célula e Repetir Linhas de Cabeçalho (3ª parte da v0.7.1).</li>'
    '<li>Para decidir: V118-02 (três coisas que vieram junto) e V118-04 (parte do Documento +5,2%).</li>'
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
out = (modelo.replace('{{ITENS}}', extra + '\n'.join(partes)).replace('{{RESUMO}}', resumo).replace('{{VERSAO}}', VERSAO)
       .replace('{{SUBTITULO}}', 'S1 no celular e 0.7.1c: Design da Tabela e cabeçalho repetido').replace('{{N}}', str(n)))
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
