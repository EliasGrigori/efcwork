"""Vértice Docs — páginas de aprovação das v0.6.192 a v0.6.194 (etapa 0.8.8 "PC igual ao Excel"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06192-a-v06194.py <pasta com fotos/> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>13/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B, C, D = 'A. O que mudou', 'B. Defeitos achados e corrigidos (o seu "Corrigir e mostrar")', 'C. Números e limites', 'D. Testes antigos trocados (com o seu aprovado)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.194):</b> 1.198 regras; navegador 138 + 138 (2 pulados, como sempre); faixa 62/62; fluidez 22/22; layout 27/27; '
         'tamanho do que se toca 30/30; toque e arquivos 21/21; toque em objetos 7/7; Quadro 10/10; Quadro no celular 11/11; ida e volta da Planilha 7/7; limites da Planilha 7/7; '
         'Gráfico no Quadro 12/12; Gráfico do Documento 12/12; Documento 10/10; janelas de leitura 13/13; Imagens do Documento 14/14; colunas 16/16; escuro e lixeira 10/10; '
         'celular deitado 24/24; análise 9/9; ícones 9/9; abas ocultas e linhas ocultas verdes; Validação 11/11; Imagem da Planilha 11/11; Pastas, Lançamentos, Validade, Aviso do pedido, '
         'Pastas dentro do Cwork, Arquivo do Documento e CSP, todos verdes. Testes novos: testar-grade-excel 12/12, testar-barras-excel 8/8, testar-menus-excel 11/11 (na v0.6.191: 4, 1 e 0). '
         'O quadro grande (zoom) passou do limite de tempo, igual na v0.6.188, por a máquina estar lenta (L-124, nada do Quadro mudou).</p>')
nada = '<li>Ramo <code>lote0880</code>, as três juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Pela sua regra R51: o jeito e os nomes do Excel 365, com a cor do Vértice, folha branca.</li>'

pagina('v0.6.192', 'Grade e seleção como no Excel (0.8.8a)',
       '<div class="nums"><span>folha branca</span><span>cabeçalhos cinza</span><span>cor do Vértice na seleção</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V192-01', 'Folha branca, cabeçalhos cinza e a seleção como no Excel', A,
            '<p>No tema claro a folha ficou branca e os cabeçalhos A, B, C e 1, 2, 3 ficaram cinza, como no Excel. O cabeçalho da seleção fica pintado com a cor do Vértice, em negrito e com o traço. '
            'A célula ativa dentro da seleção fica branca, sem a moldura fina de dentro (o Excel não tem). A alcinha do canto é um quadradinho com moldura branca.</p>',
            'Está bom?', [('Antes (v0.6.191)', 'grade-antes'), ('Depois', 'grade-depois')]),
           ('V192-02', 'Coluna ou linha inteira', A,
            '<p>Com a coluna (ou a linha) escolhida inteira, o cabeçalho fica mais forte que o de uma parte, como no Excel.</p>',
            'Está bom?', [('Antes', 'coluna-inteira-antes'), ('Depois', 'coluna-inteira-depois')]),
           ('V192-03', 'Tema escuro e 1920', A,
            '<p>No tema escuro a folha continua branca (como estava), agora com os cabeçalhos cinza e a cor do Vértice na seleção (antes era o azul).</p>',
            'Está bom?', [('Antes', 'pc1920-escuro-antes'), ('Depois', 'pc1920-escuro-depois')]),
       ], 'aprovacao-vertice-v0.6.192.html')

pagina('v0.6.193', 'Barra de fórmulas, abas e barra de status como no Excel (0.8.8b)',
       '<div class="nums"><span>Cancelar e Inserir</span><span>Pronto, Inserir, Editar</span><span>zoom com controle deslizante</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V193-01', 'Barra de fórmulas', A,
            '<p>Caixa de Nome com a setinha (lista os nomes, as tabelas e o Gerenciador de Nomes), os três pontinhos e os botões Cancelar e Inserir, que só valem digitando, antes do fx. Como no Excel.</p>',
            'Está bom?', [('Antes, digitando', 'fx-digitando-antes'), ('Depois, digitando', 'fx-digitando-depois'), ('A lista da Caixa de Nome', 'nome-lista-depois')]),
           ('V193-02', 'Abas e barra de status', A,
            '<p>As setas para correr as abas ficam à esquerda e o mais (nova aba) depois da última aba. Na barra de status: o modo (Pronto, Inserir, Editar), Média, Contagem e Soma nessa ordem, '
            'os três modos de exibição e o zoom com o controle deslizante (o zoom saiu da linha das abas). A grade tem a mesma altura de antes.</p>',
            'Está bom?', [('Antes', 'rodape-antes'), ('Depois', 'rodape-depois')]),
           ('V193-03', 'Visualização da Quebra de Página', A,
            '<p>O terceiro botão mostra o que sai na impressão: fora fica cinza, os traços azuis mostram onde cada página começa e o número da página aparece clarinho. O do meio (Layout da Página) abre a prévia da impressão.</p>'
            '<p class="alerta"><b>Limite:</b> o Layout da Página do Excel é uma tela própria com as folhas; aqui ele abre a prévia que já existe.</p>',
            'Está bom?', [('Quebra de Página', 'quebra-depois')]),
       ], 'aprovacao-vertice-v0.6.193.html')

pagina('v0.6.194', 'Botão direito, janelas e faixa como no Excel (0.8.8c)',
       '<div class="nums"><span>minibarra</span><span>Opções de Colagem</span><span>Orientação, Recuo, Estilos de Célula</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V194-01', 'Menu da célula', A,
            '<p>A minibarra de formatação em cima do menu; os nomes e a ordem do Excel (Recortar, Copiar, Opções de Colagem, Inserir, Excluir, Limpar Conteúdo, Filtrar, Classificar, Novo Comentário, Formatar Células, Definir Nome, Link); '
            'Inserir, Excluir, Filtrar, Classificar e Colar Especial abrem ao lado. O que é só do Vértice (Validação, Formatação Condicional, De onde vem, Linha é o cabeçalho) ficou no fim. O menu não sai mais da tela.</p>',
            'Está bom?', [('Antes', 'menu-celula-antes'), ('Depois', 'menu-celula-depois')]),
           ('V194-02', 'Opções de Colagem', A,
            '<p>Depois de copiar, os ícones Colar, Valores, Fórmulas, Transpor (linha vira coluna), Formatação e Colar Vínculo (a célula passa a mostrar a de origem, =A1). Fórmulas, Transpor e Colar Vínculo são novos.</p>',
            'Está bom?', []),
           ('V194-03', 'Menus do cabeçalho e da aba', A,
            '<p>Cabeçalho: Recortar, Copiar, Opções de Colagem, Inserir, Excluir, Limpar Conteúdo, Formatar Células, Largura da Coluna, Ocultar, Reexibir (o "Inserir depois" e o "Ajustar" do Vértice ficaram no fim). '
            'Aba: Inserir, Excluir, Renomear, Mover ou Copiar, Cor da Guia, Ocultar, Reexibir (com a lista das ocultas ao lado).</p>',
            'Está bom?', [('Cabeçalho antes', 'menu-cabecalho-antes'), ('Cabeçalho depois', 'menu-cabecalho-depois'), ('Aba antes', 'menu-aba-antes'), ('Aba depois', 'menu-aba-depois')]),
           ('V194-04', 'Formatar Células (Ctrl+1)', A,
            '<p>A janela virou Formatar Células com as abas Número, Alinhamento (horizontal, recuo, vertical, quebrar texto, reduzir para caber, orientação em graus e texto vertical) e Fonte.</p>',
            'Está bom?', [('Antes', 'formatar-celulas-antes'), ('Depois', 'formatar-celulas-depois'), ('Aba Alinhamento', 'formatar-celulas-alinhamento-depois')]),
           ('V194-05', 'Faixa: Página Inicial do Excel 365', A,
            '<p>Orientação e Diminuir/Aumentar Recuo no Alinhamento; Estilos de Célula (Bom, Ruim, Neutro, Título, Total e outros) nos Estilos; Localizar e Selecionar na Edição; '
            'os nomes do Excel: Quebrar Texto Automaticamente, Mesclar e Centralizar, Formatação Condicional, Formatar como Tabela, Classificar e Filtrar. A grade desenha o recuo e o texto girado. '
            'Em 1366 a faixa cabe sem o "Mais".</p>'
            '<p class="alerta"><b>Limites:</b> texto girado não aumenta a altura da linha sozinho (no Excel aumenta); a minibarra usa botões de 28 px, como a faixa.</p>',
            'Está bom?', [('Faixa antes', 'faixa-1366-antes'), ('Faixa depois', 'faixa-1366-depois'), ('Estilos de Célula', 'estilos-celula-depois'), ('Na grade: título, recuo, girado, Bom e Ruim', 'grade-estilos-depois')]),
           ('V194-06', 'Defeito achado: a faixa ia para o "Mais" em 1154 px', B,
            '<p>Com os botões novos, a Página Inicial passava da tela com o menu lateral aberto. No último degrau do aperto os botões grandes ficam mais estreitos, e ela volta a caber.</p>',
            'Está bom?', []),
           ('V194-07', 'Testes antigos trocados (você aprovou durante o lote)', D,
            '<p>Com o seu "Pode trocar" (13/12), cinco conferências antigas passaram a olhar os nomes do Excel: o menu do cabeçalho (N04), o Reexibir das abas (D-79), os nomes da faixa em 1920, os Estilos e o grupo Classificar e Filtrar, '
            'e o Localizar, que agora abre pela lista Localizar e Selecionar.</p>',
            'Está de acordo?', []),
       ], 'aprovacao-vertice-v0.6.194.html')
