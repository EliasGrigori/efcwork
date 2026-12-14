"""Vértice Docs — páginas de aprovação das v0.6.195 a v0.6.197 (etapa 0.8.9 "PC igual ao Excel, parte 2"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06195-a-v06197.py <pasta com fotos/> <pasta de saída>"""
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
COMUM = ('<p><b>Regressão (no estado final, v0.6.197):</b> 1.206 regras; navegador 138 + 138 (2 pulados, como sempre); faixa 62/62; fluidez 22/22; layout 27/27; '
         'tamanho do que se toca 30/30; toque e arquivos 21/21; toque em objetos 7/7; Quadro 10/10; ida e volta da Planilha 7/7; limites da Planilha 7/7; Planilha grande 6/6; '
         'análise 9/9; menus 11/11; grade 12/12; barras 8/8; Validação 11/11; Imagem da Planilha 11/11; filtro 12/12; tabelas 4/4; Subtotal 8/8; Agrupar 9/9; colunas 16/16; '
         'Texto para Colunas 10/10; segmentação 6, 8 e 3; Lançamentos 12/12; celular deitado 24/24; Documento 10/10; comentários do Documento 17/17; Exibir do Documento 17/17; ícones 9/9; CSP 6/6. '
         'Testes novos: testar-inserir-layout-excel 6/6, testar-formulas-dados-excel 7/7, testar-revisao-exibir-excel 8/8 (na v0.6.194: 0, 0 e 0).</p>')
nada = '<li>Ramo <code>lote0890</code>, as três juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Pela sua regra R51: o jeito e os nomes do Excel 365, com a cor do Vértice, folha branca. O que o Excel tem e o Vértice não (Minigráficos, Obter Dados, Teste de Hipóteses, Macros) não aparece na faixa; a lista ficou na memória.</li>'

pagina('v0.6.195', 'Inserir e Layout da Página como no Excel (0.8.9a)',
       '<div class="nums"><span>Texto e Símbolos</span><span>Dimensionar para Ajustar</span><span>Opções de Planilha</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V195-01', 'Inserir: grupos Texto e Símbolos', A,
            '<p>No grupo Texto: Caixa de Texto (abre a janela da forma já como caixa de texto), Cabeçalho e Rodapé e Linha de Assinatura. Grupo novo Símbolos, com a lista dos símbolos mais usados (°, ±, ≤, ≥, ², µ, €, ✓, ✗ e outros); escolher põe o símbolo na célula.</p>',
            'Está bom?', [('Antes (v0.6.194)', 'faixa-inserir-antes'), ('Depois', 'faixa-inserir-depois'), ('A lista dos Símbolos', 'simbolo-depois'), ('Caixa de Texto', 'caixa-texto-depois')]),
           ('V195-02', 'Layout da Página: Configurar Página, Dimensionar para Ajustar, Opções de Planilha', A,
            '<p>Os grupos e nomes do Excel 365. Dimensionar para Ajustar tem Largura e Altura (Automático, 1 página até 9 páginas) e Escala em %. Escolher a Escala volta Largura e Altura para Automático, como no Excel. '
            'Opções de Planilha: Linhas de Grade e Títulos, cada um com Exibir e Imprimir. Ajustar à página e Exportar PDF ficaram em Do Vértice, no fim.</p>',
            'Está bom?', [('Antes', 'faixa-layout-antes'), ('Depois', 'faixa-layout-depois'), ('A lista da Largura', 'largura-lista-depois')]),
           ('V195-03', 'Exibir títulos: desligar as letras e os números', A,
            '<p>Desligado, a folha começa no canto, sem A, B, C e 1, 2, 3. Fica guardado no arquivo do Excel (vai e volta).</p>',
            'Está bom?', [('Sem os títulos', 'sem-titulos-depois')]),
       ], 'aprovacao-vertice-v0.6.195.html')

pagina('v0.6.196', 'Fórmulas e Dados como no Excel (0.8.9b)',
       '<div class="nums"><span>Rastrear Precedentes e Dependentes</span><span>Mostrar Fórmulas</span><span>Avaliar Fórmula</span><span>Calcular Agora (F9)</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V196-01', 'Fórmulas: grupos e nomes do Excel 365', A,
            '<p>Biblioteca de Funções (Inserir Função, AutoSoma, Estatística, Lógica, Texto, Data e Hora, Pesquisa, Matemática, Mais Funções), Nomes Definidos (Gerenciador de Nomes, Definir Nome), '
            'Auditoria de Fórmulas, Cálculo (Calcular Agora). O que é só do Vértice (De onde vem, Desenhar a conta, Explicar, Montar, Linha de títulos) ficou no fim.</p>',
            'Está bom?', [('Antes', 'faixa-formulas-antes'), ('Depois', 'faixa-formulas-depois')]),
           ('V196-02', 'Rastrear Precedentes e Dependentes com setas azuis', A,
            '<p>Precedentes: setas das células que a conta usa até ela; uma faixa (D2:D4) ganha uma caixa azul. Dependentes: setas da célula até as contas que a usam. Remover Setas tira tudo. '
            'Parte que vem de outra aba aparece num aviso, como no Excel.</p>',
            'Está bom?', [('Precedentes da D5 e dependentes da B2', 'setas-depois')]),
           ('V196-03', 'Mostrar Fórmulas', A,
            '<p>A célula mostra a fórmula no lugar do resultado. Fica guardado no arquivo do Excel.</p>'
            '<p class="alerta"><b>Mudança no plano:</b> o atalho ficou <b>Ctrl+` (acento grave)</b>, como no Excel. O Ctrl+\' (aspas) já copia a fórmula da célula de cima no Vértice (também como no Excel), '
            'e o teste antigo do toque pegou a briga dos dois.</p>'
            '<p class="alerta"><b>Limite:</b> no Excel as colunas ficam mais largas nesse modo; aqui ficam do mesmo tamanho, e fórmula comprida é cortada pela célula do lado.</p>',
            'Está bom?', [('Mostrar Fórmulas ligado', 'mostrar-formulas-depois')]),
           ('V196-04', 'Avaliar Fórmula e Calcular Agora', A,
            '<p>Avaliar Fórmula mostra a conta, a mesma conta com o valor de cada célula no lugar do endereço e o resultado. Calcular Agora (botão e F9) faz a conta de tudo de novo.</p>'
            '<p class="alerta"><b>Limite:</b> o Excel avalia passo a passo (botão Avaliar várias vezes); aqui mostra tudo de uma vez.</p>',
            'Está bom?', [('Avaliar Fórmula da D3', 'avaliar-depois')]),
           ('V196-05', 'Dados: grupos e nomes do Excel 365', A,
            '<p>Classificar e Filtrar, Ferramentas de Dados, Estrutura de Tópicos e Análise, com maiúsculas como no Excel. Remover Duplicatas e Validação de Dados ficaram pequenos, um embaixo do outro, como no Excel; '
            'Circular Dados Inválidos e Limpar Círculos estão na setinha da Validação de Dados.</p>',
            'Está bom?', [('Antes', 'faixa-dados-antes'), ('Depois', 'faixa-dados-depois'), ('A setinha da Validação', 'validacao-lista-depois')]),
           ('V196-06', 'Testes antigos trocados (você aprovou durante o lote)', D,
            '<p>Com o seu "Pode trocar" (13/12): o teste da faixa passou a conferir os nomes e lugares do Excel 365 nas abas Inserir, Fórmulas, Layout, Dados, Revisão e Exibir (10 conferências) e a pular as setinhas pequenas da Escala; '
            'o teste das listas de funções usa os nomes do Excel; o teste da análise abre Circular e Limpar pela setinha da Validação.</p>',
            'Está de acordo?', []),
       ], 'aprovacao-vertice-v0.6.196.html')

pagina('v0.6.197', 'Revisão e Exibir como no Excel (0.8.9c)',
       '<div class="nums"><span>Estatísticas da Pasta de Trabalho</span><span>Anterior, Próximo, Excluir</span><span>Zoom na Seleção</span><span>texto girado aumenta a linha</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V197-01', 'Revisão: Estatísticas e Comentários', A,
            '<p>Revisão de Texto com Estatísticas da Pasta (o que há na planilha atual e na pasta inteira: fim da planilha, células com dados, tabelas, fórmulas, gráficos, imagens, formas, comentários e nomes). '
            'Comentários com Novo Comentário, Excluir, Anterior, Próximo e Mostrar Comentários. Próximo e Anterior andam linha por linha, voltam ao começo e abrem o comentário; o balão some quando você sai da célula. '
            'Versões e revisões ficou em Do Vértice.</p>',
            'Está bom?', [('Antes', 'faixa-revisao-antes'), ('Depois', 'faixa-revisao-depois'), ('Próximo Comentário', 'proximo-comentario-depois'), ('Estatísticas', 'estatisticas-depois')]),
           ('V197-02', 'Exibir: Modos de Exibição, Mostrar e Zoom', A,
            '<p>Modos de Exibição de Pasta de Trabalho (Normal, Quebra de Página, Layout da Página), junto com os botões da barra de baixo. Mostrar com Linhas de Grade, Barra de Fórmulas e Títulos. '
            'Zoom com Zoom, 100% e Zoom na Seleção (o zoom muda para a seleção caber na tela, e ela vai para o canto). Aba Gráfico e Folha clara foram para Do Vértice.</p>'
            '<p class="alerta"><b>Limite:</b> o zoom do Vértice vai de 50% a 200% (o Excel vai de 10% a 400%).</p>',
            'Está bom?', [('Antes', 'faixa-exibir-antes'), ('Depois', 'faixa-exibir-depois'), ('Zoom na Seleção em A1:D5', 'zoom-selecao-depois'), ('Quebra de Página pela faixa', 'vista-quebra-depois')]),
           ('V197-03', 'Texto girado aumenta a altura da linha', A,
            '<p>Era o limite que ficou da v0.6.194. Ao girar o texto, a linha cresce o que precisa (só cresce, até 400 px); o Desfazer volta tudo junto.</p>'
            '<p class="alerta"><b>Limite:</b> cresce na hora de girar; digitar um texto maior depois numa célula já girada não aumenta a linha de novo.</p>',
            'Está bom?', [('Antes: o texto cortado', 'girado-antes'), ('Depois', 'girado-depois')]),
           ('V197-04', 'Defeito achado: o Ctrl+` brigava com atalhos antigos', B,
            '<p>Na primeira versão o Mostrar Fórmulas pegava também o Ctrl+\' e o Ctrl+Shift+~ (formato Geral). Agora ele só pega o Ctrl+`, e os dois antigos voltaram a funcionar (toque e arquivos 21/21).</p>',
            'Está bom?', []),
           ('V197-05', 'Teste antigo trocado (você aprovou durante o lote)', D,
            '<p>Com o seu "Pode trocar" (13/12): o teste dos menus mede a cor da E8 no lugar novo, porque a linha 5 cresce com o texto girado do caso de cima.</p>',
            'Está de acordo?', []),
       ], 'aprovacao-vertice-v0.6.197.html')
