"""Vértice Docs — páginas de aprovação das v0.6.204 a v0.6.206 (etapa 0.8.12 "Documento igual ao Word, parte 2"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06204-a-v06206.py <pasta com fotos/> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>17/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B, C, D = 'A. O que mudou', 'B. Defeitos achados e corrigidos (o seu "Corrigir e mostrar")', 'C. Números e limites', 'D. Testes antigos trocados (com o seu aprovado)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.206):</b> 1.214 regras; navegador: todos passaram (68/68, 75/75 e 70/70 nas faixas; as 4 falhas da última faixa são do começo no meio da sequência e passaram na faixa de antes); '
         '69 dos 70 testes do Documento (o testar-partes-doc falha igual na v0.6.203: falta um arquivo de exemplo do Cwork nesta máquina); faixa 62/62; fluidez 22/22; layout 27/27; '
         'tamanho do que se toca 30/30; menus 11/11; barras 8/8; Colar Especial 6/6; Revisão e Exibir da Planilha 8/8; Fórmulas e Dados 7/7; Quadro 10/10; celular deitado 24/24; toque e arquivos 21/21; '
         'e os da 0.8.11 (7/7, 5/5, 4/4). Testes novos: testar-faixa-nomes-word-doc 6/6, testar-exibir-revisao-word-doc 4/4, testar-conjuntos-design-doc 4/4 (na v0.6.203: 1, 0 e 0).</p>')
nada = '<li>Ramo <code>lote08120</code>, as três juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Pelas suas regras R51 e R52: o jeito e os nomes do Word 365, com a cor do Vértice. A Planilha não mudou (o jeito novo de encolher vale só no Documento).</li>'

pagina('v0.6.204', 'Faixa com os nomes do Word: Inserir, Referências e Layout (0.8.12a)',
       '<div class="nums"><span>nomes nos botões pequenos</span><span>grupos encolhem um por vez</span><span>Recuar e Espaçamento</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V204-01', 'Os botões pequenos com o nome, como no Word', A,
            '<p>Antes, quando a faixa apertava um pouco, todos os botões pequenos da aba ficavam só com o ícone de uma vez. Agora, como no Word, os grupos encolhem um por vez, da direita para a esquerda, e só o que não cabe fica sem o nome. '
            'Em tela larga aparecem Página em Branco, Quebra de Página, Ícones, SmartArt, Gráfico, Indicador, Referência Cruzada, Adicionar Texto, Atualizar Sumário e os outros. Nada vai para o "Mais" em 1366 com o menu aberto.</p>'
            '<p class="alerta"><b>Limite:</b> a ordem de encolher é sempre da direita para a esquerda; o Word tem uma ordem própria em cada aba.</p>',
            'Está bom?', [('Inserir, tela de 1600, antes (v0.6.203)', 'inserir-1600-antes'), ('Inserir, tela de 1600, depois', 'inserir-1600-depois'), ('Inserir, 1366 com o menu, antes', 'inserir-1366m-antes'), ('Inserir, 1366 com o menu, depois', 'inserir-1366m-depois')]),
           ('V204-02', 'Referências › Sumário: Adicionar Texto e Atualizar Sumário', A,
            '<p>Na ordem e com os nomes do Word (antes era Atualizar Tabela em cima). Com o menu aberto em 1366, os grupos da direita (Índice, Índice de Autoridades) encolhem primeiro e o Sumário fica com os nomes.</p>',
            'Está bom?', [('Antes', 'referencias-1600-antes'), ('Depois', 'referencias-1600-depois'), ('1366 com o menu, antes', 'referencias-1366m-antes'), ('1366 com o menu, depois', 'referencias-1366m-depois')]),
           ('V204-03', 'Layout › Parágrafo com os títulos Recuar e Espaçamento', A,
            '<p>Em cima das duas colunas, como no Word: Recuar (Esquerda e Direita, em cm) e Espaçamento (Antes e Depois, em pt).</p>',
            'Está bom?', [('Antes', 'layout-1600-antes'), ('Depois', 'layout-1600-depois')]),
           ('V204-04', 'Defeitos achados e corrigidos', B,
            '<p>(1) Na aba Layout a faixa tinha 112 px (o nome "Quebra de Texto Automática" ia para 3 linhas): voltou a 110, com o nome em 2 linhas. '
            '(2) Na aba Correspondências a faixa tinha 138 px (nomes em 3 linhas): agora 124, com os nomes em 2 linhas. '
            '(3) Na primeira montagem, o título novo do Parágrafo usava a mesma letra de um tipo de botão da Planilha e quebrou o Alinhamento da Planilha (o teste da faixa achou): trocado e conferido, faixa 62/62.</p>'
            '<p class="alerta"><b>O que ainda falta (L-129):</b> em Correspondências a faixa continua 14 px mais alta (124), por causa do botão dividido "Inserir Campo de Mesclagem" (nome em 2 linhas mais a setinha de 28 px embaixo, regra R50). Se quiser, numa próxima etapa ponho a setinha ao lado do nome, como no Word.</p>',
            'Está bom?', [('Correspondências antes (138 px)', 'correspondencias-1600-antes'), ('Correspondências depois (124 px)', 'correspondencias-1600-depois')]),
       ], 'aprovacao-vertice-v0.6.204.html')

pagina('v0.6.205', 'Revisão e Exibir com os nomes; caixas de marcar no Mostrar (0.8.12b)',
       '<div class="nums"><span>nomes na Revisão</span><span>nomes no Exibir</span><span>caixas de marcar</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V205-01', 'Revisão com os nomes do Word', A,
            '<p>Dicionário de Sinônimos, Contar Palavras, Ler em Voz Alta, Verificar Acessibilidade, Anterior e Próximo aparecem escritos quando cabem; com a tela menor, encolhem primeiro os grupos da direita (Proteger, Tinta, Comparar, Alterações).</p>',
            'Está bom?', [('Antes', 'revisao-1600-antes'), ('Depois', 'revisao-1600-depois')]),
           ('V205-02', 'Exibir com os nomes e o Mostrar com caixas de marcar', A,
            '<p>Estrutura de Tópicos e Rascunho escritos; no grupo Mostrar, Régua, Linhas de Grade e Painel de Navegação viram caixas de marcar, como no Word (marcada = o visto na cor do Vértice). '
            'As caixas ficam sempre com o nome, mesmo com a faixa apertada (caixa sem nome não diz nada).</p>',
            'Está bom?', [('Antes', 'exibir-1600-antes'), ('Depois', 'exibir-1600-depois'), ('Régua marcada, depois', 'regua-depois'), ('1366 com o menu, antes', 'exibir-1366m-antes'), ('1366 com o menu, depois', 'exibir-1366m-depois')]),
       ], 'aprovacao-vertice-v0.6.205.html')

pagina('v0.6.206', 'Galeria de Conjuntos de Estilos e registro da mala direta (0.8.12c)',
       '<div class="nums"><span>miniaturas na faixa</span><span>Redefinir e Salvar como Novo</span><span>registro entre as setas</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V206-01', 'Design › galeria de Conjuntos de Estilos', A,
            '<p>Como no Word: cada conjunto numa folhinha com o Título 1 e o Título 2 do jeito dele, direto na faixa, com setas e o botão Mais. O Mais mostra os 8 conjuntos (Interno) e, embaixo, '
            'Redefinir para o Conjunto de Estilos Padrão e Salvar como um Novo Conjunto de Estilos… O conjunto salvo fica neste aparelho e aparece em Personalizado.</p>'
            '<p class="alerta"><b>Limites:</b> o conjunto salvo vale só neste aparelho (como os Modelos pessoais); o Word também mostra o conjunto "Este Documento", que aqui não aparece; nenhuma miniatura fica marcada (o Vértice não guarda qual conjunto foi usado).</p>',
            'Está bom?', [('Antes', 'design-1600-antes'), ('Depois', 'design-1600-depois'), ('O Mais aberto', 'design-mais-depois'), ('Salvar como um Novo Conjunto de Estilos', 'design-salvar-depois')]),
           ('V206-02', 'Correspondências: o registro entre as setas', A,
            '<p>Em Visualizar Resultados: Primeiro, Anterior, o número do registro, Próximo e Último numa linha só; embaixo, Localizar Destinatário e Verificar Erros, como no Word.</p>',
            'Está bom?', [('Antes', 'correspondencias-1600-antes'), ('Depois', 'correspondencias-1600-depois')]),
           ('V206-03', 'Testes antigos trocados (você aprovou durante o lote)', D,
            '<p>Com o seu "Pode trocar" (17/12): o testar-estilos-galeria-doc agora confere que em 1366 com o menu a galeria de Estilos fica com 2 amostras e o Edição encolhe (vira o botão Estilos só em 1200); '
            'o testar-estilos-doc escolhe o Conjunto de Estilos pela galeria. Os dois passam (5/5 e 16/16).</p>',
            'Está de acordo?', []),
       ], 'aprovacao-vertice-v0.6.206.html')
