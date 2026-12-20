"""Vértice Docs — páginas de aprovação das v0.6.210 a v0.6.212 (etapa 0.8.14 "Documento igual ao Word, parte 3"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06210-a-v06212.py <pasta com fotos/> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>20/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B, C, D = 'A. O que mudou', 'B. Defeitos achados e corrigidos (o seu "Corrigir e mostrar")', 'C. Números e limites', 'D. Testes antigos trocados (com o seu aprovado)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.212):</b> 1.214 regras; navegador: todos passaram (68/68, 75/75 e 70/70 nas faixas; as 4 falhas da última faixa são do começo no meio da sequência e passaram na faixa de antes); '
         '69 dos 70 testes do Documento (o testar-partes-doc falha igual na v0.6.209: falta um arquivo de exemplo do Cwork nesta máquina); faixa 62/62; fluidez 22/22; layout 27/27; tamanho do que se toca 30/30; '
         'menus 11/11; barras 8/8; Quadro 10/10; celular deitado 24/24; toque e arquivos 21/21; Colar Especial 6/6; Revisão e Exibir 8/8; e os da 0.8.12 e 0.8.13 (6/6, 4/4, 4/4, 4/4, 7/7, 9/9, 10/10, 9/9). '
         'Testes novos: testar-fonte-word-doc 10/10, testar-paragrafo-janela-word-doc 9/9, testar-paineis-word-doc 11/11 (na v0.6.209: 2, 2 e 2). Nenhum teste antigo foi trocado.</p>')
nada = '<li>Ramo <code>lote08140</code>, as três juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Pela R51 e R52: o jeito e os nomes do Word 365, com a cor do Vértice.</li>'

pagina('v0.6.210', 'A janela Fonte como a do Word (0.8.14a)',
       '<div class="nums"><span>três listas</span><span>Efeitos de Texto…</span><span>Recursos OpenType</span><span>cabe em 1366×768</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V210-01', 'Aba Fonte: as três listas do Word', A,
            '<p>Fonte, Estilo da fonte e Tamanho agora são listas como as do Word: a caixa em cima para digitar e a lista embaixo para clicar (a lista anda até o que está escolhido). Na linha de baixo, Cor da fonte, Estilo de sublinhado e Cor do sublinhado. '
            'Os Efeitos ficam em duas colunas (Tachado, Tachado duplo, Sobrescrito, Subscrito; Versalete, Todas em maiúsculas, Oculto) e a Visualização mostra o texto escolhido. No rodapé: Definir como Padrão (pergunta antes e põe a fonte no estilo Normal) e Efeitos de Texto…</p>'
            '<p class="alerta"><b>Limite:</b> fonte que não existe no aparelho aparece com a mais parecida (o aviso fica embaixo da Visualização).</p>',
            'Está bom?', [('Fonte, antes (v0.6.209)', 'fonte-antes'), ('Fonte, depois', 'fonte-depois')]),
           ('V210-02', 'Efeitos de Texto… numa janela própria', A,
            '<p>Contorno, Sombra, Relevo, Baixo-relevo e o sinal de Ênfase saíram da aba Fonte e foram para a janela Efeitos de Texto, como no Word. OK volta para a janela Fonte com a escolha.</p>',
            'Está bom?', [('Efeitos de Texto', 'efeitos-texto-depois')]),
           ('V210-03', 'Aba Avançado: Recursos OpenType', A,
            '<p>Ligaduras (Nenhuma, Somente Padrão, Padrão e Contextuais, Históricas e Discricionárias, Todas), Espaçamento de número (Proporcional, Tabular), Formas de número (Alinhadas, Estilo Antigo), Conjuntos estilísticos (1 a 20) e Usar Alternativas Contextuais. '
            'Ficam gravados no Word salvo do jeito do Word (w14) e voltam ao abrir.</p>'
            '<p class="alerta"><b>Limite:</b> o efeito na tela depende da fonte ter esses recursos (a Calibri tem números tabulares e de estilo antigo; muitas fontes não têm conjuntos estilísticos).</p>',
            'Está bom?', [('Avançado, antes', 'fonte-avancado-antes'), ('Avançado, depois', 'fonte-avancado-depois')]),
       ], 'aprovacao-vertice-v0.6.210.html')

pagina('v0.6.211', 'A janela Parágrafo como a do Word (0.8.14b)',
       '<div class="nums"><span>Visualização nas duas abas</span><span>Definir como Padrão</span><span>Recolhido por padrão</span><span>cabe em 1366×768</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V211-01', 'Recuos e espaçamento', A,
            '<p>"Em" fica sempre ao lado do Especial (apagado quando é "(nenhum)"), como no Word. Ao lado do Nível do tópico, a caixa Recolhido por padrão (só liga com Nível 1 a 9). A Visualização acompanha o alinhamento, os recuos e o espaçamento.</p>'
            '<p class="alerta"><b>Limite:</b> o Recolhido por padrão fica gravado no Word salvo (o Word abre o título recolhido), mas no Vértice o texto não se esconde sozinho.</p>',
            'Está bom?', [('Antes (v0.6.209)', 'paragrafo-antes'), ('Depois', 'paragrafo-depois')]),
           ('V211-02', 'Quebras de linha e de página', A,
            '<p>A Visualização também aparece nesta aba, e entrou a parte Opções de caixa de texto com o Ajuste apertado (Nenhum, Todas, Primeira e última linhas, Somente primeira linha, Somente última linha), gravado no Word.</p>',
            'Está bom?', [('Antes', 'paragrafo-quebras-antes'), ('Depois', 'paragrafo-quebras-depois')]),
           ('V211-03', 'Definir como Padrão', A,
            '<p>O botão no rodapé pergunta antes e passa os recuos e o espaçamento escolhidos para o estilo Normal deste documento: todos os parágrafos Normais mudam juntos (como o "Somente este documento" do Word).</p>',
            'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.211.html')

pagina('v0.6.212', 'Painéis Navegação e Estilos como os do Word (0.8.14c)',
       '<div class="nums"><span>presos na borda</span><span>Limpar Tudo</span><span>setinha só no mouse</span><span>Opções…</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V212-01', 'Navegação e Estilos presos na borda', A,
            '<p>Os dois painéis deixaram de ser cartões soltos: ficam presos na borda (Navegação à esquerda, Estilos à direita), com a altura toda da área e um X simples, sem moldura. A folha fica ao lado, sem ficar embaixo do painel. No celular continuam embaixo, com botões de 44 px.</p>',
            'Está bom?', [('Antes (v0.6.209)', 'paineis-antes'), ('Depois', 'paineis-depois')]),
           ('V212-02', 'O painel Estilos', A,
            '<p>Limpar Tudo no topo (volta o parágrafo para Normal sem formatação). A setinha de cada estilo só aparece ao passar o mouse (no toque fica sempre à vista), com Atualizar para Corresponder à Seleção, Modificar…, Selecionar Todas as N Ocorrências, Remover da Galeria de Estilos (o estilo sai da galeria da faixa e continua no documento) e Excluir…</p>'
            '<p>Embaixo: Mostrar Visualização, Desabilitar Estilos Vinculados (com ele desligado, um estilo vinculado aplicado num pedaço do parágrafo vale só para o pedaço, como no Word; ligado, vale para o parágrafo todo) e Opções…: Estilos a mostrar (Recomendados, Em Uso, No Documento Atual, Todos os Estilos) e Classificar (Como Recomendado, Alfabética). As Opções ficam guardadas neste aparelho.</p>'
            '<p class="alerta"><b>Limites:</b> Todos os Estilos mostra os do documento e os estilos rápidos do Word (Título, Citação, Ênfase…), que entram no arquivo ao usar; o "Mostrar todos os estilos" virou a opção Todos os Estilos dentro de Opções…</p>',
            'Está bom?', [('Menu da setinha, antes', 'estilos-menu-antes'), ('Menu da setinha, depois', 'estilos-menu-depois'), ('Opções…', 'estilos-opcoes-depois')]),
           ('V212-03', 'Defeito achado e corrigido', B,
            '<p>O "Remover da Galeria" sozinho não mudava nada na faixa (a galeria tinha a lista fixa). Agora a galeria da faixa esconde os estilos que o documento tirou dela, do jeito que o Word grava (sem a marca de estilo rápido). Para não sumir nada nos arquivos de outros programas, isso só vale quando o arquivo usa essa marca.</p>',
            'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.212.html')
