"""Vértice Docs — páginas de aprovação das v0.6.178 a v0.6.181 (correções do Grok e etapa 0.8.4 "Revisão do Quadro"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06178-a-v06181.py <pasta com fotos/> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}'
         '.pergunta{background:#e8f0fc;border-left:4px solid #2f6fd1;padding:8px 10px}.sug{background:#eef7ea;border-left:4px solid #3c8a3a;padding:8px 10px}'
         'table.med{border-collapse:collapse;margin:6px 0}table.med td,table.med th{border:1px solid #d5dbe3;padding:4px 8px;text-align:right}table.med td:first-child,table.med th:first-child{text-align:left}</style>')


def foto(nome):
    im = Image.open(os.path.join(raiz, 'fotos', nome + '.png')).convert('RGB')
    if im.width > 1400: im = im.resize((1400, im.height * 1400 // im.width))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def pagina(versao, subtitulo, resumo, itens, arquivo):
    partes, grupo = [], None
    for cod, titulo, g, texto, pergunta, fotos in itens:
        if g != grupo:
            partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
        figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(k)}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
        partes.append(f'''<article class="item" data-cod="{cod}" data-titulo="{html.escape(titulo)}">
  <div class="cab"><b class="cod">{cod}</b><h3>{html.escape(titulo)}</h3></div>
  <div class="txt">{texto}<p class="q">{html.escape(pergunta)}</p></div>
  {f'<div class="fotos">{figs}</div>' if fotos else ''}
  <div class="resp">
    <label class="op sim"><input type="radio" name="{cod}" value="APROVADO">Aprovado</label>
    <label class="op nao"><input type="radio" name="{cod}" value="REPROVADO">Reprovado</label>
    <textarea placeholder="Comentário (opcional)" aria-label="Comentário {cod}"></textarea>
  </div>
</article>''')
    n = len(itens)
    out = (MODELO.replace('{{ITENS}}', EXTRA + '\n'.join(partes)).replace('{{RESUMO}}', resumo).replace('{{VERSAO}}', versao)
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>10/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B, C = 'A. O que mudou', 'B. Números e limites', 'C. Sugestão (só com o seu aprovado)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.181):</b> 1.131 regras; navegador 133 + 142 de 143 (o caso "aba Gráfico" da Planilha falhou uma vez e passou sozinho, igual na v0.6.180); '
         'todas as suítes do Quadro; as 39 suítes do Documento (na v0.6.178); rede do Excel 42 de 42; faixa 61 de 62 e fluidez 21 de 22, como antes. '
         'Suítes novas: correções do Grok 14/14, quadro grande 4/4, ida e volta do quadro 5/5, limites do quadro 10/10; cada uma falha na versão anterior.</p>')
nada = '<li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.178', 'Correções do Grok (roteiros v0.6.169 a v0.6.171)', '<div class="nums"><span>4 FALHAS</span><span>5 PARCIAIS</span><span>4 extras aprovados</span><span>teste novo: 14 casos</span></div>'
       '<ul><li>Ramo <code>lote0840</code>. Versão própria antes do Quadro (sua resposta).</li>' + nada + '</ul>' + COMUM,
       [
           ('V178-01', 'Numerais Hindi (169.6 e 169.11)', A,
            '<p>Perto de texto árabe, o 45 saía de trás para frente (٥٤): agora sai ٤٥. A data automática, o número da página no rodapé e o Sumário também ficam em hindi na tela (antes só no papel). O Árabe volta tudo.</p>',
            'Está bom?', [('Antes (v0.6.177)', 'numerais-antes'), ('Depois', 'numerais-depois')]),
           ('V178-02', 'Grade com título grande (169.9)', A,
            '<p>Com a grade de linhas, o título de 26 pt crescia uns pontos e as linhas de baixo saíam do passo. Agora a linha do título tem a altura exata da grade e as de baixo seguem no mesmo passo.</p>',
            'Está bom?', [('Antes', 'grade-antes'), ('Depois', 'grade-depois')]),
           ('V178-03', 'Reflexo e Interno (169.1, extra)', A,
            '<p>O Reflexo ganhou o espaço dele embaixo (como o Word, que reserva o espaço do efeito): o texto de baixo não fica mais por cima. O Interno é uma sombra interna suave, como o tema descreve; ela ficou um pouco mais visível (a conta cortava a borda). Não dá para comparar com o Word aqui.</p>',
            'Está bom?', [('Reflexo antes', 'reflexo-antes'), ('Reflexo depois', 'reflexo-depois'), ('Interno depois', 'interno-depois')]),
           ('V178-04', 'Leitura Avançada (170.4, 170.9, 170.10, 170.12)', A,
            '<p>A aba fica logo depois do Arquivo, como no Word. O texto em colunas vira uma coluna só. Com 200% a coluna cabe na tela (a letra cresce, nada sai pela direita). O Foco de Linha no fim do documento fica inteiro (5 linhas, sem cortar a última). No celular a letra fica do tamanho de verdade.</p>',
            'Está bom?', [('Aba antes', 'aba-leitura-antes'), ('Aba depois', 'aba-leitura-depois'), ('Colunas antes', 'leitura-colunas-antes'), ('Colunas depois', 'leitura-colunas-depois'), ('200% antes', 'leitura-200-antes'), ('200% depois', 'leitura-200-depois'), ('Foco no fim antes', 'foco-fim-antes'), ('Foco no fim depois', 'foco-fim-depois'), ('Celular antes', 'celular-leitura-antes'), ('Celular depois', 'celular-leitura-depois')]),
           ('V178-05', 'Imagem: Efeito Artístico com o fundo removido e tamanho (171.10, 171.7)', A,
            '<p>Tirar o fundo de uma figura com Efeito Artístico (ex.: Marcador) mantém o efeito. Nenhum volta à figura sem fundo; Redefinir volta à original. A figura sem fundo fica do tamanho da original (antes 1600 px; uma de 4800 continua 4800).</p>',
            'Está bom?', [('Antes: o efeito sumia', 'artistico-fundo-antes'), ('Depois: sem fundo e com o efeito', 'artistico-fundo-depois')]),
           ('V178-06', 'Acumulador com imagem e Desfazer (171.13, 171.5)', A,
            '<p>A imagem vai junto no acumulador (antes chegava um quadro cinza e o Word salvo ficava com imagem quebrada). Colar (do acumulador ou Ctrl+V) é um passo só no Desfazer: o Ctrl+Z logo depois de digitar não apaga mais o que foi digitado.</p>',
            'Está bom?', [('Antes', 'acumulador-antes'), ('Depois', 'acumulador-depois')]),
           ('V178-07', 'Celular: Remover Plano de Fundo e a lista Grade (171.15, 169.12)', A,
            '<p>A janela Remover Plano de Fundo cabe na tela, os dois botões aparecem inteiros e o risco com o dedo cai onde foi feito. Em Configurar Página, a lista Grade fica embaixo do nome e mostra a opção longa inteira.</p>',
            'Está bom?', [('Fundo antes', 'celular-fundo-antes'), ('Fundo depois', 'celular-fundo-depois'), ('Grade antes', 'celular-grade-antes'), ('Grade depois', 'celular-grade-depois')]),
           ('V178-08', 'Aviso de documento protegido (171.11)', A,
            '<p>Com o documento só para leitura, "Remover Plano de Fundo" pela busca diz "O documento está protegido (Restringir Edição): as imagens não mudam" (antes dizia "Escolha uma imagem primeiro").</p>', 'Está bom?', []),
           ('V178-09', 'Troca do teste antigo da aba (você aprovou durante o lote)', A,
            '<p>O teste antigo <code>janelasLeitura.test.mjs</code> conferia a aba Leitura Avançada antes do Arquivo. Com a sua resposta "Pode trocar" (11/12), essa conferência passou a "logo depois do Arquivo"; o resto do teste ficou igual.</p>', 'Está bom?', []),
           ('V178-10', 'Números e limites', B,
            '<p>Suíte nova testar-grok-v06178-doc 14/14 (falha 14 de 14 na v0.6.177); regras novas 4. As 39 suítes do Documento passam. O que continua: o Grok não tem o Word para abrir os arquivos (169.1, 169.3, 169.4, 171.3); o "Organizar Tudo" precisa de um Chrome normal (170.3).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.178.html')

pagina('v0.6.179', '0.8.4a Quadro grande', '<div class="nums"><span>teste novo: 4 casos</span><span>soltar cartão: 10 s para 1 s</span></div>'
       '<ul><li>Quadro de teste com 1.150 post-its, mapa mental de 150 cartões, fluxograma de 100 formas, 345 setas, raias e páginas (dados inventados). Todos os post-its também estão no Kanban (mais de mil cartões).</li>' + nada + '</ul>' + COMUM,
       [
           ('V179-01', 'Rolar, zoom, arrastar e escrever num quadro grande', A,
            '<p>Antes, cada passo do rolar ou do zoom redesenhava os mil post-its. Agora cada post-it só se redesenha quando ele mesmo muda, e enquanto a tela anda o quadro vira uma camada que só desliza (parado, fica nítido de novo).</p>'
            '<table class="med"><tr><th>Processador 4 vezes mais lento</th><th>v0.6.177 (no ar)</th><th>v0.6.181</th></tr>'
            '<tr><td>Rolar (por desenho)</td><td>117 ms</td><td>33 a 50 ms</td></tr>'
            '<tr><td>Zoom (por desenho)</td><td>67 ms</td><td>17 ms</td></tr>'
            '<tr><td>Arrastar post-it (pior parada)</td><td>267 ms</td><td>150 ms</td></tr>'
            '<tr><td>Escrever (pior parada)</td><td>150 ms</td><td>50 ms</td></tr>'
            '<tr><td>Desfazer</td><td>342 ms</td><td>229 ms</td></tr>'
            '<tr><td>Abrir</td><td>1,5 s</td><td>1,4 s</td></tr></table>',
            'Está bom?', [('O quadro grande (todo na tela)', 'quadro-grande')]),
           ('V179-02', 'Kanban com mais de mil cartões', A,
            '<p>Soltar um cartão em outra coluna congelava a tela uns 10 s (o app media e animava os mil cartões, um por um). Agora mede todos de uma vez e só anima os que estão à vista: soltar leva uns 1 s; abrir o Kanban 4,2 para 3,3 s; arrastar 117 para 83 ms por desenho.</p>',
            'Está bom?', [('O Kanban grande', 'kanban-grande')]),
           ('V179-03', 'Números e limites', B,
            '<p>Suíte nova testar-quadro-grande 4/4 (zoom liso, rolar sem travar, arrastar e escrever certos e guardados, Kanban sem congelar e com Desfazer); falha na v0.6.178. Limite novo <b>L-119</b>: com o processador 4x mais lento o rolar fica em uns 33 a 50 ms por desenho (o resto é o desenho do navegador) e soltar um cartão uns 1 s.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.179.html')

pagina('v0.6.180', '0.8.4b Exportar e Importar o quadro (.vquadro)', '<div class="nums"><span>teste novo: 5 casos</span><span>PNG e PDF iguais à tela</span></div>'
       '<ul><li>Quadro de teste com tudo junto: post-its das 8 cores com textura, etiqueta, comentário, link, tarefa e travado; as 4 formas; setas com rótulo; texto com borda; raia, página e legenda; imagem; fundo; Kanban de 4 colunas com o fluxo ligado; impressão.</li>' + nada + '</ul>' + COMUM,
       [
           ('V180-01', 'Arquivo › Exportar quadro editável e Importar quadro', A,
            '<p>Exportar baixa um arquivo <b>.vquadro</b> (um só, com as imagens dentro). Importar abre um quadro novo igual (exportar de novo dá o mesmo conteúdo). Arquivo mexido: imagem com endereço de fora fica de fora (e avisa) e item que o quadro não conhece some; arquivo que não é quadro só avisa.</p>',
            'Está bom?', [('A aba Arquivo do Quadro antes', 'quadro-arquivo-antes'), ('Depois: Exportar quadro editável e Importar quadro', 'quadro-arquivo-depois')]),
           ('V180-02', 'PNG e PDF conferidos contra a tela; a raia voltou ao PDF', A,
            '<p>Cada post-it, forma, a raia, a página e as cores da imagem saem no PNG e no PDF no mesmo lugar e com a mesma cor da tela (25 pontos no PNG e 22 no PDF). A conferência achou um defeito do Quadro e eu consertei: <b>com uma Página no quadro, a raia fora dela sumia da folha "Fora das páginas" do PDF</b>.</p>',
            'Está bom?', [('PDF antes: sem a raia', 'pdf-fora-antes-2'), ('PDF depois: com a raia', 'pdf-fora-depois-2')]),
           ('V180-03', 'Números e limites', B,
            '<p>Suíte nova testar-ida-volta-quadro 5/5; falha na v0.6.179. Limite novo <b>L-120</b>: o .vquadro é texto com as imagens dentro, então um quadro com muitas fotos fica grande (abre até 60 MB).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.180.html')

pagina('v0.6.181', '0.8.4c Agrupar, Organizar e Recolher ramos', '<div class="nums"><span>teste novo: 10 casos</span><span>F514, F515 e F517 fechados</span></div>'
       '<ul><li>Novos botões na aba Organizar do Quadro: grupos Grupo e Mapa (ícones desenhados).</li>' + nada + '</ul>' + COMUM,
       [
           ('V181-01', 'Agrupar como no PowerPoint (F514)', A,
            '<p>Ctrl+G agrupa os escolhidos; Ctrl+Shift+G desagrupa. Um clique num item do grupo escolhe o grupo inteiro (moldura tracejada) e arrastar leva todos; com o grupo escolhido, outro clique escolhe só o item. A cópia de um grupo vira um grupo novo. Raias e páginas não entram.</p>',
            'Está bom?', [('Organizar antes', 'quadro-organizar-antes'), ('Organizar depois: Grupo e Mapa', 'quadro-organizar-depois'), ('Grupo escolhido', 'grupo-escolhido')]),
           ('V181-02', 'Organizar em árvore e em grade (F515)', A,
            '<p>Árvore: escolha qualquer cartão do mapa; a raiz fica parada e os ligados por seta vão à direita, um embaixo do outro, sem se encostar. Grade: os escolhidos em linhas e colunas iguais, na ordem de leitura (travado fica).</p>',
            'Está bom?', [('Mapa antes', 'mapa-antes-de-organizar'), ('Em árvore', 'mapa-arvore'), ('Em grade (os 4 lotes)', 'mapa-grade')]),
           ('V181-03', 'Recolher e abrir ramo (F517)', A,
            '<p>Recolher esconde o ramo do cartão (os de baixo e as setas deles) na tela, no PNG e no PDF; o cartão mostra <b>+N</b> com quantos estão escondidos; o clique no +N (ou Abrir ramo) mostra de novo. Nada é apagado.</p>',
            'Está bom?', [('Colheita recolhida (+2)', 'ramo-recolhido')]),
           ('V181-04', 'Abas do Quadro: 1366, 1920 e 390 px, claro e escuro', A,
            '<p>As 7 abas do Quadro conferidas nas três larguras e nos dois temas: nada no "Mais", nada passando da tela.</p>',
            'Está bom?', [('1366 px escuro', 'abas-quadro-1366-escuro'), ('1920 px', 'abas-quadro-1920'), ('390 px', 'abas-quadro-390')]),
           ('V181-05', 'Números e limites', B,
            '<p>Suíte nova testar-limites-quadro 10/10 (falha 4 na v0.6.180); regras novas 6. Limite novo <b>L-121</b>: o ramo recolhido continua no Kanban, e mover o cartão de cima não leva o ramo junto (como antes).</p>', 'Está bom?', []),
           ('V181-SUG', 'Sugestão: um teste antigo do Quadro falha desde antes', C,
            '<div class="sug"><p>Achado do Quadro, só anotado (não estava no plano): o teste <code>testar-quadro-v0650</code> falha em "no tema escuro, a cor clara de fundo não acende o quadro" (igual na v0.6.177). Se aprovar, eu vejo a causa e conserto numa próxima versão, sem mexer no teste.</p></div>',
            'Aprova o conserto?', []),
       ], 'aprovacao-vertice-v0.6.181.html')
