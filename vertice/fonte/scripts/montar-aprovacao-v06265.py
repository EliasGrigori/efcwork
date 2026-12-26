"""Vértice Docs — páginas de aprovação da v0.6.258 a v0.6.265 (lote de oito, publicado antes do visto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06265.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>26/12/2026 · ').replace('nada vai ao GitHub antes da sua aprovação', 'já publicada, com a sua autorização de 25/12'))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
COMUM = ('<ul><li><b>Já está no ar</b>, como você autorizou em 25/12. Se reprovar algo, eu corrijo na próxima versão.</li>'
         '<li>As oito versões (v0.6.258 a v0.6.265) foram juntas. Nada a configurar no Firebase. <b>Nada do Cwork mudou.</b></li></ul>')
TESTES = '<p><b>Testes das oito juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D, E, S = 'O que mudou', 'Defeitos que achei e consertei', 'Decisão que tomei', 'Sugestão (só faço se você aprovar)'
TAB = lambda t, l: f'<table class="med"><tr><th>{t}</th><th>Antes</th><th>Depois</th></tr>' + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in l) + '</table>'
AR = '<p class="alerta">Estava assim na versão que estava no ar.</p>'


pagina('v0.6.258', 'Somar várias abas e contas que faltavam (0.8.54)', NUMS(4) + COMUM + TESTES,
       [
           ('V258-01', 'Somar a mesma célula de várias abas', C, '<p><code>=SOMA(Jan:Dez!C1)</code> agora calcula de verdade. Vale também para média, contagem, maior, menor e outras. Para montar: digite <code>=SOMA(</code>, clique na primeira aba, segure Shift e clique na última.</p>', 'Está bom?', [('Digitando', 'd-varias'), ('No celular', 'dc-varias')]),
           ('V258-02', 'Conta que depende dela mesma', C, '<p>O Cálculo Iterativo do Excel, em Fórmulas. Vem desligado, como no Excel.</p>', 'Está bom?', [('A janela', 'd-iterativo')]),
           ('V258-03', 'Mês e ano viram data', C, '<p>Escrever <code>mar/2026</code> ou <code>15 de março</code> vira data, como no Excel. Antes ficava como texto.</p>', 'De acordo?', []),
           ('V258-04', 'Conta ligada a outro arquivo', D, AR + '<p>Ao salvar, a ligação se perdia. Agora volta inteira. O valor é o último que o Excel guardou; o Vértice não abre o outro arquivo sozinho.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.258.html')

pagina('v0.6.259', 'Desenhos do Office, Excel antigo e LibreOffice (0.8.55)', NUMS(3) + COMUM + '<p>Itens que você aprovou na página anterior (V256-S1) e a segunda parte do Excel antigo.</p>' + TESTES,
       [
           ('V259-01', 'Desenho EMF e WMF aparece na tela', C, '<p>Na Planilha e no Documento.</p>', 'Está bom?', AD('emf')),
           ('V259-02', 'Moldura de texto no lugar certo', C, '<p>O texto passa em volta dela, como no Word.</p>', 'Está bom?', AD('moldura')),
           ('V259-03', 'Excel antigo (.xls) e LibreOffice (.ods) com o que faltava', C, '<p>Formas, setas, caixas de texto, filtros, escalas de cor, barras, ícones e regras de data.</p><p><b>Limite:</b> botões de controle não vêm, e a tabela dinâmica do .xls vem só com os valores.</p>', 'Está bom?', AD('xls')),
       ], 'aprovacao-vertice-v0.6.259.html')

pagina('v0.6.260', 'Tabela dinâmica, parte 4 (0.8.56)', NUMS(4) + COMUM + '<p class="alerta"><b>Não testado:</b> abrir no Excel de verdade. Mandei o <code>Teste-tabela-dinamica-4.xlsx</code> para você abrir nele e clicar em Atualizar.</p>' + TESTES,
       [
           ('V260-01', 'Item calculado', C, '<p>Uma linha nova feita da conta de outras: por exemplo, Área do poço = Talhão 1 + Talhão 2.</p>', 'Está bom?', [('A janela', 'd-item-janela'), ('No resumo', 'd-item-resumo')]),
           ('V260-02', 'Filtro de data', C, '<p>Um dia, entre duas datas, um mês de qualquer ano, hoje, esta semana, este mês e outros.</p>', 'Está bom?', [('A janela', 'd-data-janela'), ('Só novembro', 'd-data-resumo')]),
           ('V260-03', 'Mapa de Árvore, Cascata, Funil e os outros ligados ao resumo', C, '<p>Filtrou o resumo, o gráfico acompanha.</p><p><b>Limite:</b> no Excel, esse gráfico fica preso às células que tinha na hora de salvar.</p>', 'Está bom?', [('No computador', 'd-graf-din'), ('No celular', 'dc-graf-din')]),
           ('V260-04', 'Filtro "é igual a" cortava a leitura', D, AR + '<p>Uma tabela dinâmica do Excel com esse filtro perdia o resto das configurações ao abrir.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.260.html')

pagina('v0.6.261', 'Planilha gigante, parte 4 (0.8.57)', NUMS(3) + COMUM + TESTES,
       [
           ('V261-01', 'Cinco vezes mais células', C, TAB('Limite', [('Por aba', '300 mil', '1,5 milhão'), ('No arquivo', '800 mil', '2,5 milhões')]) + '<p>Em aparelho com pouca memória, o limite é 500 mil por aba e 1 milhão no arquivo.</p>', 'Está bom?', AD('gigante')),
           ('V261-02', 'Abrir sem prender a tela', C, TAB('Planilha de 1 milhão de células', [('Tempo para abrir', '3,1 s', '1,5 s'), ('Maior parada da tela', '1,1 s', 'menos de 0,1 s')]) + '<p>Reabrir uma planilha gigante guardada ficou uns 0,35 s mais longo, em troca de não parar a tela.</p>', 'De acordo?', []),
           ('V261-03', 'Data com 3 horas de diferença', D, AR + '<p>Alguns sistemas gravam a data de um jeito que o Vértice lia com o fuso errado.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.261.html')

pagina('v0.6.262', 'Documento grande sem travar (0.8.58)', NUMS(2) + COMUM + TESTES,
       [
           ('V262-01', 'Abrir, escrever e colar em documento de centenas de páginas', C, TAB('Maior parada, 215 páginas', [('Abrir', '2,6 s', '0,5 s'), ('Colar 600 parágrafos', '9,3 s', '0,2 s'), ('Enter', 'até 0,3 s', '0,1 s')]) + '<p><b>Limite:</b> num computador 4 vezes mais lento, abrir ainda para de 1,4 a 1,8 s. Antes eram 6,3 s.</p><p>Comparei 133 documentos: as páginas ficaram iguais.</p>', 'Está bom?', []),
           ('V262-02', 'Número da lista pulava um', D, AR + '<p>Acontecia quando o parágrafo da lista tinha borda.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.262.html')

pagina('v0.6.263', 'Word sem perder nada (0.8.59)', NUMS(4) + COMUM + '<p class="alerta"><b>Não testado:</b> abrir o resultado no Word de verdade. Mandei dois arquivos de teste para você.</p>' + TESTES,
       [
           ('V263-01', 'Documento do Word da internet abre', C, '<p>Antes dava erro. Vale também para documentos gravados por outros programas.</p>', 'Está bom?', AD('internet')),
           ('V263-02', 'Caixas e desenhos do Word antigo aparecem', C, '<p>Antes só vinha uma parte.</p><p><b>Limite:</b> esses desenhos aparecem e são guardados, mas não dá para editar.</p>', 'Está bom?', AD('vml')),
           ('V263-03', 'Tabela de formulário se edita', C, '<p>Tabela com lista suspensa ou caixa de data nas linhas só aparecia para ver. Agora dá para escrever, incluir e apagar linhas.</p>', 'Está bom?', []),
           ('V263-04', 'Conferência com 4.073 documentos públicos', C, '<p>Abri e salvei todos: nenhum perdeu texto nem peça, fora os arquivos quebrados de propósito.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.263.html')

pagina('v0.6.264', 'Quadro, parte nova (0.8.60)', NUMS(4) + COMUM + TESTES,
       [
           ('V264-01', 'Formatar o gráfico do quadro como na Planilha', C, '<p>Estilos prontos, layout, cores, séries, eixos, textos e fundo.</p>', 'Está bom?', [('Antes', 'a-qgraf'), ('A janela', 'd-qjanela'), ('Depois de formatar', 'd-qgraf'), ('Estilo Escuro', 'd-qescuro'), ('No celular', 'dc-qjanela')]),
           ('V264-02', 'Quadro com muitos itens mais leve', C, TAB('3.000 post-its, computador 4 vezes mais lento', [('Aparecer ao abrir', '2,5 s', '1,2 s'), ('Maior parada ao abrir', '1,3 a 1,5 s', '0,2 s'), ('Rolar (trabalho total)', '5,9 s', '3,6 s'), ('Dar zoom (trabalho total)', '3,0 s', '1,2 s')]) + '<p><b>Limite:</b> o Kanban com milhares de cartões ainda para perto de 1 s ao abrir num computador assim.</p>', 'Está bom?', []),
           ('V264-03', 'Linha de tendência não aparecia', D, AR + '<p>Dava para escolher, mas em colunas, barras e áreas ela não era desenhada. Vale também para a Planilha.</p>', 'De acordo?', []),
           ('V264-04', 'Retângulo branco solto na janela do gráfico', D, AR, 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.264.html')

pagina('v0.6.265', 'Revisão geral, parte 2 (0.8.61)', NUMS(8) + COMUM + '<p>Passei pelas telas no claro, no escuro e no celular, e abri cerca de 3.000 planilhas públicas. <b>Todos os defeitos abaixo estavam na versão que estava no ar.</b></p>' + TESTES,
       [
           ('V265-01', 'Planilha de outros sistemas abria vazia', D, '<p>Relatório .xlsx gerado por alguns sistemas abria sem nenhuma célula e sem aviso. Agora vem com tudo e também salva certo. É o defeito mais sério que achei.</p>', 'De acordo?', AD('outro')),
           ('V265-02', 'Aviso da seta, no Quadro com tema escuro', D, '<p>Saía preto no preto. No celular, também estava espremido.</p>', 'De acordo?', AD('seta') + [('No celular', 'dc-seta')]),
           ('V265-03', 'Letra clara sobre o marrom, no tema claro', D, '<p>A opção escolhida tinha letra escura no marrom, difícil de ler. As cores das contas na barra de fórmulas também ficaram mais fortes.</p>', 'Gostou assim?', AD('marrom')),
           ('V265-04', 'Opção escolhida sem marca', D, '<p>Em Tabulação, Bordas e Letra Capitular não dava para saber o que estava escolhido.</p>', 'De acordo?', AD('tab')),
           ('V265-05', 'Mensagem de erro em inglês', D, '<p>Arquivo quebrado mostrava uma frase técnica em inglês. Agora diz em português que o arquivo está quebrado.</p>', 'De acordo?', [('Depois', 'd-quebrado')]),
           ('V265-06', 'Contagem de palavras', D, '<p>Não contava o sumário, a capa nem os campos de formulário.</p>', 'De acordo?', []),
           ('V265-07', 'Endereço errado deixava o app em branco', D, '<p>Acontecia com <code>#/pdf</code>. Agora abre Documentos externos.</p>', 'De acordo?', []),
           ('V265-08', 'Botões pequenos no celular', D, '<p>Temporizador, Nova aba, Inserir função, Sair do Foco e o Salvar da janela do gráfico.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.265.html')
