"""Vértice Docs — páginas de aprovação das v0.6.198 a v0.6.200 (etapa 0.8.10 "PC igual ao Excel, parte 3"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06198-a-v06200.py <pasta com fotos/> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>14/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B, C, D = 'A. O que mudou', 'B. Defeitos achados e corrigidos (o seu "Corrigir e mostrar")', 'C. Números e limites', 'D. Testes antigos trocados (com o seu aprovado)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.200):</b> 1.214 regras; navegador 138 + 138 (2 pulados, como sempre); faixa 62/62; fluidez 22/22; layout 27/27; '
         'tamanho do que se toca 30/30; toque e arquivos 21/21; toque em objetos 7/7; barras 8/8; menus 11/11; grade 12/12; Quadro 10/10; ida e volta da Planilha 7/7; limites da Planilha 7/7; '
         'Planilha grande 6/6; análise 9/9; Validação 11/11; Imagem da Planilha 11/11; filtro 12/12; tabelas 4/4; Subtotal 8/8; Agrupar 9/9; colunas 16/16; Texto para Colunas 10/10; '
         'Lançamentos 12/12; celular deitado 24/24; Documento 10/10; faixa do Documento 5/5; comentários do Documento 17/17; ícones 9/9; CSP 6/6; e os testes da 0.8.9 (6/6, 7/7, 8/8). '
         'Testes novos: testar-colar-celulas-excel 6/6, testar-zoom-avaliar-excel 3/3, testar-layout-pagina-excel 5/5 (na v0.6.197: 0, 0 e 0).</p>')
nada = '<li>Ramo <code>lote08100</code>, as três juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Pela sua regra R51: o jeito e os nomes do Excel 365, com a cor do Vértice. A largura padrão da coluna (80) e a altura da linha (22) ficaram como estão (sua decisão).</li>'

pagina('v0.6.198', 'Colar Especial e Inserir/Excluir células (0.8.10a)',
       '<div class="nums"><span>Colar Especial em janela</span><span>deslocar células</span><span>Colar com a setinha</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V198-01', 'Colar com a setinha, como no Excel', A,
            '<p>O Colar da Página Inicial ganhou a setinha: Colar, Fórmulas, Transpor, Valores, Formatação, Colar Vínculo e Colar Especial… A faixa continua com 110 px.</p>',
            'Está bom?', [('Antes (v0.6.197)', 'faixa-inicio-antes'), ('Depois', 'faixa-inicio-depois'), ('A lista da setinha', 'colar-lista-depois')]),
           ('V198-02', 'Colar Especial em janela', A,
            '<p>Como no Excel: Colar (Tudo, Fórmulas, Valores, Formatos, Comentários, Validação, Tudo exceto bordas, Larguras da coluna, Fórmulas e formatos de número, Valores e formatos de número), '
            'Operação (Nenhuma, Adição, Subtração, Multiplicação, Divisão, que fazem a conta com o que já está nas células), Ignorar em branco, Transpor e o botão Colar Vínculo. '
            'Abre pela setinha do Colar, pelo botão direito (Colar Especial › Colar Especial…) e pela busca.</p>'
            '<p class="alerta"><b>Limites:</b> o Colar Especial usa o que foi copiado aqui no Vértice (do Excel ou de outro site cola pelo Colar normal); depois de Recortar só dá para Colar, como no Excel. '
            'O Ctrl+Alt+V continua sendo Colar Valores (no Excel ele abre o Colar Especial); se quiser, troco numa próxima etapa.</p>',
            'Está bom?', [('A janela', 'colar-especial-depois'), ('B2:B4 colado em F2 com Valores e Transpor', 'colar-transposto-depois')]),
           ('V198-03', 'Inserir e Excluir células com deslocar', A,
            '<p>Página Inicial › Inserir › Inserir Células… e Excluir › Excluir Células…, o botão direito (Inserir › Células…, Excluir › Células…) e Ctrl++ e Ctrl+- com células soltas abrem a janela do Excel: '
            'deslocar para a direita ou para baixo (Inserir), para a esquerda ou para cima (Excluir), Linha inteira, Coluna inteira. Só a parte escolhida anda; as contas de todas as abas acompanham; o que foi excluído vira #REF!. '
            'Comentários, validação, cores por regra e mesclas da parte que anda vão junto. Com linhas ou colunas inteiras escolhidas faz direto, como antes.</p>'
            '<p class="alerta"><b>Limites:</b> com uma tabela no caminho, ou com parte de uma célula mesclada, avisa e não faz (o Excel também não deixa); objetos (imagens, formas) não andam com as células.</p>',
            'Está bom?', [('Lista Inserir antes', 'inserir-lista-antes'), ('Lista Inserir depois', 'inserir-lista-depois'), ('A janela', 'inserir-janela-depois'), ('B3 inserida para baixo: a coluna B desceu e as contas acompanharam', 'inserir-resultado-depois'), ('Botão direito', 'menu-inserir-depois')]),
           ('V198-04', 'Defeitos achados e corrigidos', B,
            '<p>(1) Com a setinha, a faixa da Página Inicial ficava 2 px mais alta (112): o botão grande ficou 2 px mais baixo e cabe nos 110. (2) O Colar tinha deixado de ser o botão principal da aba (o colorido nos estilos B e E): voltou. '
            '(3) Depois de inserir ou excluir células o tracejado do copiar ficava no lugar antigo: agora some, como no Excel.</p>',
            'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.198.html')

pagina('v0.6.199', 'Mostrar Fórmulas, Avaliar passo a passo e Zoom (0.8.10b)',
       '<div class="nums"><span>colunas com o dobro</span><span>Avaliar passo a passo</span><span>zoom de 10% a 400%</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V199-01', 'Mostrar Fórmulas alarga as colunas', A,
            '<p>Ligado, as colunas ficam com o dobro da largura (só na tela, como no Excel) e a fórmula aparece inteira; desligado, volta. Mudar a largura com Mostrar Fórmulas ligado grava a largura de verdade.</p>',
            'Está bom?', [('Antes', 'mostrar-formulas-antes'), ('Depois', 'mostrar-formulas-depois')]),
           ('V199-02', 'Avaliar Fórmula passo a passo', A,
            '<p>Como no Excel: a parte sublinhada é a próxima a ser calculada. Avaliar troca cada endereço pelo valor da célula (da esquerda para a direita), depois cada parêntese e cada função, de dentro para fora; no fim aparece o resultado e o botão vira Reiniciar. '
            'A fórmula, a fórmula com os valores e o resultado continuam embaixo.</p>'
            '<p class="alerta"><b>Limite:</b> o Excel calcula SE só pelo caminho escolhido; aqui a função inteira é calculada num passo só.</p>',
            'Está bom?', [('Antes', 'avaliar-antes'), ('Depois, no passo 3', 'avaliar-depois')]),
           ('V199-03', 'Zoom de 10% a 400% com a janela do Excel', A,
            '<p>A janela Zoom do Excel: 200%, 100%, 75%, 50%, 25%, Ajustar à seleção e Personalizado (de 10 a 400). O controle da barra de baixo, os botões de mais e menos, Ctrl+roda e a pinça também vão de 10% a 400%. '
            'Com zoom pequeno as letras do cabeçalho diminuem e somem quando não cabem, como no Excel.</p>'
            '<p class="alerta"><b>Limites:</b> no Excel o 100% fica no meio do controle deslizante; aqui o controle é reto (o 100% fica mais para a esquerda). Com 10% a rolagem fica mais pesada (uns 0,15 s por passo nesta máquina).</p>',
            'Está bom?', [('Janela antes', 'zoom-janela-antes'), ('Janela depois', 'zoom-janela-depois'), ('400%', 'zoom-400-depois'), ('25%', 'zoom-25-depois')]),
       ], 'aprovacao-vertice-v0.6.199.html')

pagina('v0.6.200', 'Layout da Página na tela e acabamentos (0.8.10c)',
       '<div class="nums"><span>folhas na tela</span><span>comentários entre abas</span><span>linha cresce ao digitar</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V200-01', 'Layout da Página na tela', A,
            '<p>O botão da barra de baixo e Exibir › Layout da Página mostram as folhas uma embaixo da outra, com as margens, o cabeçalho, o rodapé, as linhas de grade clarinhas e a célula escolhida. '
            'Um clique numa célula volta ao modo Normal com ela escolhida; um clique no alto ou embaixo da folha abre Cabeçalho e Rodapé. O zoom vale também nas folhas.</p>'
            '<p class="alerta"><b>Limite:</b> no Excel dá para digitar direto na folha; aqui a folha é para ver, e o clique leva para a célula no modo Normal.</p>',
            'Está bom?', [('Antes: abria a prévia da impressão', 'layout-pagina-antes'), ('Depois: as folhas na tela', 'layout-pagina-depois')]),
           ('V200-02', 'Próximo e Anterior Comentário entre as abas', A,
            '<p>Quando acabam os comentários da aba, o Próximo vai para o primeiro comentário da aba seguinte que tem comentário (e o Anterior para o último da aba de antes), como no Excel. Sem outra aba com comentário, volta ao começo desta.</p>',
            'Está bom?', [('Da Planilha2 voltou para o comentário da Planilha1', 'comentario-outra-aba-depois')]),
           ('V200-03', 'A linha cresce ao digitar numa célula já girada', A,
            '<p>Antes a linha só crescia na hora de girar; agora também ao digitar depois numa célula que já está girada.</p>',
            'Está bom?', [('Antes', 'girado-digitar-antes'), ('Depois', 'girado-digitar-depois')]),
           ('V200-04', 'Testes antigos trocados (você aprovou durante o lote)', D,
            '<p>Com o seu "Pode trocar" (14/12): Ctrl+- e Ctrl++ com células soltas conferem a janela (teste das regras de atalho e do toque); a pinça vai de 10% a 400%; o Layout da Página da barra de baixo confere as folhas na tela; a lista Inserir da faixa tem Inserir Células… em primeiro.</p>',
            'Está de acordo?', []),
       ], 'aprovacao-vertice-v0.6.200.html')
