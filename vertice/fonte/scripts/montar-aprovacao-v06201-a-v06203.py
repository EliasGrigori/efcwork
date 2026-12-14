"""Vértice Docs — páginas de aprovação das v0.6.201 a v0.6.203 (etapa 0.8.11 "Documento igual ao Word no PC"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06201-a-v06203.py <pasta com fotos/> <pasta de saída>"""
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
COMUM = ('<p><b>Regressão (no estado final, v0.6.203):</b> 1.214 regras; navegador: todos passaram (68/68, 11/11 e 70/70 nas faixas; as 4 falhas da última faixa são do começo no meio da sequência e passaram na faixa de antes); '
         '69 dos 70 testes do Documento (o testar-partes-doc falha igual na v0.6.200: falta um arquivo de exemplo do Cwork nesta máquina); faixa 62/62; fluidez 22/22; layout 27/27; '
         'tamanho do que se toca 30/30; toque e arquivos 21/21; toque em objetos 7/7; barras 8/8; menus 11/11; Quadro 10/10; celular deitado 24/24; Validação 11/11; Imagem da Planilha 11/11; '
         'e os testes da 0.8.10 (6/6, 3/3, 5/5). Testes novos: testar-menu-doc-word 7/7, testar-estilos-galeria-doc 5/5, testar-barra-doc-word 4/4 (na v0.6.200: 1, 0 e 0).</p>')
nada = '<li>Ramo <code>lote08110</code>, as três juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Pela sua regra nova R52 (14/12): em volta da folha o cinza claro do Word (cinza escuro no tema escuro), a seleção do texto na cor do Vértice, e a R51 vale também para o Documento (jeito e nomes do Word 365).</li>'

pagina('v0.6.201', 'Botão direito do Word e minibarra (0.8.11a)',
       '<div class="nums"><span>menu do texto</span><span>menu da tabela</span><span>menu da imagem</span><span>minibarra</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V201-01', 'Botão direito no texto, como no Word', A,
            '<p>Recortar, Copiar, Opções de Colagem (3 ícones: manter a formatação, mesclar a formatação, só o texto), Fonte…, Parágrafo…, Marcadores, Numeração, Estilos, Sinônimos…, Link e Novo Comentário. '
            'Em cima do menu aparece a minibarra de formatação (fonte, tamanho, aumentar e diminuir, pincel, estilos, negrito, itálico, sublinhado, realce, cor da fonte, marcadores e numeração). '
            'Clicar fora do trecho escolhido leva o cursor para lá, como no Word. Quando o Editor do Vértice acha uma correção no parágrafo, ela aparece no alto do menu.</p>'
            '<p class="alerta"><b>Mudança no plano:</b> as sugestões de ortografia do navegador não podem entrar no nosso menu (o navegador não deixa o site ler). Por isso: Shift + botão direito abre o menu do navegador, com as sugestões de ortografia.</p>',
            'Está bom?', [('Antes (v0.6.200): o menu do navegador, que não sai na foto', 'menu-texto-antes'), ('Depois', 'menu-texto-depois')]),
           ('V201-02', 'Botão direito na tabela', A,
            '<p>Além dos itens do texto: Inserir (acima, abaixo, à esquerda, à direita), Excluir, Mesclar Células, Dividir Células…, Bordas e Propriedades da Tabela…</p>',
            'Está bom?', [('Depois, com Inserir aberto', 'menu-tabela-depois')]),
           ('V201-03', 'Botão direito na imagem', A,
            '<p>Alterar Imagem, Texto Alternativo…, Quebra de Texto Automática, Inserir Legenda…, Tamanho e Posição… e Formatar Imagem… O clique com o botão direito já escolhe a imagem.</p>',
            'Está bom?', [('Depois', 'menu-imagem-depois')]),
           ('V201-04', 'Defeito achado e corrigido', B,
            '<p>Para o Documento usar o mesmo menu flutuante da Planilha, ele foi para uma pasta comum. Na primeira montagem o menu da barra de baixo da Planilha ficou quebrado (os testes do navegador acharam). Corrigido e conferido: navegador 68/68 nessa faixa.</p>',
            'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.201.html')

pagina('v0.6.202', 'Galeria de Estilos na faixa (0.8.11b)',
       '<div class="nums"><span>amostras na faixa</span><span>setas e Mais</span><span>Criar um Estilo</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V202-01', 'Galeria de Estilos na Página Inicial', A,
            '<p>Como no Word: as amostras (Normal, Sem Espaçamento, Título 1, Título 2…) direto na faixa, com o estilo atual marcado; setas para subir e descer; o botão Mais abre todos os estilos e, embaixo, Criar um Estilo…, Limpar Formatação e Aplicar Estilos…</p>'
            '<p class="alerta"><b>Limites:</b> as amostras seguem o tema padrão do Office (Título 1 azul, por exemplo). Com a tela mais estreita a galeria mostra 3 ou 2 amostras; na tela de 1366 com o menu lateral aberto ela vira o botão "Estilos", para os outros grupos não irem para o "Mais". '
            'No tema escuro os quadrinhos das amostras ficam brancos, como a folha, para as cores do Office aparecerem.</p>',
            'Está bom?', [('Antes, tela de 1600', 'faixa-1600-antes'), ('Depois, tela de 1600', 'faixa-1600-depois'), ('Depois, o Mais aberto', 'galeria-mais-depois'), ('Antes, tela de 1366', 'faixa-1366-antes'), ('Depois, tela de 1366', 'faixa-1366-depois')]),
           ('V202-02', 'Defeito achado e corrigido', B,
            '<p>Na primeira montagem a galeria era larga demais e empurrava os grupos Edição e Editor para o "Mais". Agora ela encolhe antes, como o Word faz.</p>',
            'Está bom?', []),
           ('V202-03', 'Testes antigos trocados (você aprovou durante o lote)', D,
            '<p>Com o seu "Pode trocar" (14/12): os testes de estilos, formatação, sumário e legendas do Documento agora escolhem o estilo pela galeria (botão Mais ou botão Estilos), porque a lista antiga virou a galeria. Os quatro passam (16, 16, 16 e 15).</p>',
            'Está de acordo?', []),
       ], 'aprovacao-vertice-v0.6.202.html')

pagina('v0.6.203', 'Barra de baixo do Word e cinza em volta da folha (0.8.11c)',
       '<div class="nums"><span>Página X de Y</span><span>palavras e idioma</span><span>modos e zoom</span><span>cinza do Word</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V203-01', 'Barra de baixo como no Word', A,
            '<p>À esquerda: Página 1 de 1 (clique abre Ir Para), o número de palavras (clique abre Contar Palavras) e o idioma Português (Brasil) (clique abre o Idioma). '
            'À direita: Foco, Modo de Leitura, Layout de Impressão, Layout da Web, o zoom com menos, controle e mais (de 10% a 500%) e a porcentagem (clique volta a 100%).</p>'
            '<p class="alerta"><b>Limites:</b> o idioma mostrado é sempre Português (Brasil); o controle do zoom é reto (no Word o 100% fica no meio).</p>',
            'Está bom?', [('Antes', 'barra-baixo-antes'), ('Depois', 'barra-baixo-depois')]),
           ('V203-02', 'Cinza em volta da folha e seleção na cor do Vértice (R52)', A,
            '<p>Em volta da folha o cinza claro do Word; no tema escuro, cinza escuro. O texto escolhido fica na cor do Vértice, clarinha. No modo Foco e na Leitura Avançada as cores deles continuam.</p>',
            'Está bom?', [('Antes', 'tela-doc-antes'), ('Depois', 'tela-doc-depois'), ('Tema escuro antes', 'tela-doc-escuro-antes'), ('Tema escuro depois', 'tela-doc-escuro-depois')]),
           ('V203-03', 'Defeitos achados e corrigidos', B,
            '<p>(1) O cinza novo estragava as cores da Leitura Avançada: agora vale só no Layout de Impressão sem ela. (2) O "Página 1 de 1" era lido em pedaços pelo leitor de tela e pelo teste: voltou a ser um texto só. '
            '(3) Os botões da barra de baixo ficaram com o tamanho da regra R50 (34 px no PC, 44 px no celular).</p>',
            'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.203.html')
