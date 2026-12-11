"""Vértice Docs — páginas de aprovação das v0.6.175 a v0.6.177 (etapa 0.8.3 "Revisão da Planilha"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06175-a-v06177.py <pasta com fotos/> <pasta de saída>"""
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
COMUM = ('<p><b>Regressão (no estado final, v0.6.177):</b> 1.115 regras (14 novas no lote); navegador 133 + 143 (2 pulados pelo servidor de teste); '
         'rede de fidelidade do Excel 42 de 42 (com a amostra nova de tudo junto); ida e volta 55; '
         'as suítes da Planilha passam (filtro 12, filtros da tabela 6, subtotal 8, agrupar 9, colunas 16, texto para colunas 10, análise 9, segmentação 6 + 8 + 3 + 6, tabelas do Excel 4, '
         'estilo da tabela, ocultas, rolagem 5, estabilização 6, celular deitado 24, tema escuro 10, PDF do Quadro); '
         'a da faixa dá 61 de 62 como sempre (Revisão da Planilha); do Documento, as da faixa e as do lote 0.8.2 passam. Suítes novas: planilha grande 6/6, ida e volta da planilha 7/7, limites da planilha 7/7. '
         'A testar-fluidez falha em 3 conferências do Documento que já falhavam antes deste lote: veja a sugestão na página da v0.6.177.</p>')
nada = '<li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.175', '0.8.3a Planilha grande', '<div class="nums"><span>suíte nova: 6 casos</span><span>6 regras novas</span><span>digitar 3x mais rápido</span></div>'
       '<ul><li>Ramo <code>lote0830</code>, em cima da memória da etapa 0.8.3. As três versões foram feitas juntas (sua resposta: 3 versões).</li>'
       '<li>A planilha de teste tem 24 mil linhas e 12 colunas (288 mil células, perto do limite de 300 mil por aba), com 3 fórmulas por linha, totais em cima, PROCV, SOMASE e formatação condicional, tudo inventado. Passou pelo LibreOffice para vir com as contas já feitas, como um arquivo do Excel.</li>' + nada + '</ul>' + COMUM,
       [
           ('V175-01', 'Digitar numa planilha grande', A,
            '<p>Antes, cada número digitado fazia o app passar pela aba inteira (288 mil células) para cada SOMA e SOMASE que usava a coluna. '
            'Agora as colunas que as contas leem ficam guardadas de uma conta para a outra; quando um número muda, só ele é lido de novo. A conta dá o mesmo resultado (o teste compara 120 mudanças sorteadas com a planilha refeita do zero).</p>'
            '<table class="med"><tr><th>Planilha de 24 mil linhas</th><th>v0.6.174 (no ar)</th><th>v0.6.177</th></tr>'
            '<tr><td>Digitar um número (as contas que dependem dele)</td><td>411 ms</td><td>136 ms</td></tr>'
            '<tr><td>Digitar um texto (nada depende)</td><td>uns 130 ms</td><td>uns 120 ms (igual)</td></tr>'
            '<tr><td>Inserir uma linha no meio</td><td>4,2 s</td><td>2,9 s</td></tr>'
            '<tr><td>Maior trava ao inserir</td><td>3,5 s</td><td>2,2 s</td></tr>'
            '<tr><td>Desfazer</td><td>189 ms</td><td>134 ms</td></tr>'
            '<tr><td>Negrito na coluna inteira</td><td>327 ms</td><td>297 ms</td></tr>'
            '<tr><td>Abrir</td><td>6,0 s</td><td>5,7 s</td></tr>'
            '<tr><td>Rolar (por quadro)</td><td>16,7 ms</td><td>16,6 ms (igual)</td></tr>'
            '<tr><td>Memória depois de tudo</td><td>117 MB</td><td>113 MB</td></tr></table>'
            '<p>Medido no navegador sem freio; num computador mais lento tudo fica maior na mesma proporção.</p>',
            'Está bom?', []),
           ('V175-02', 'Inserir linha ou coluna sem refazer todas as contas', A,
            '<p>Inserir uma linha vazia não muda o resultado de SOMA, SOMASE, MÉDIA, SE e das contas da linha: só os endereços andam. '
            'Então o app leva o valor que cada fórmula já tinha para o lugar novo e refaz só as que podem mudar (LIN, ÍNDICE, CORRESP, DESLOC, INDIRETO, CONT.SE, CONTAR.VAZIO, matriz que derrama, PROCV aproximado, nomes) e quem depende delas. '
            'As fórmulas simples andam direto no texto, sem montar cada uma de novo. Excluir linha continua refazendo tudo, porque o valor apagado sai das contas.</p>',
            'Está bom?', []),
           ('V175-03', 'Números e limites', B,
            '<p>Suíte nova testar-planilha-grande 6/6 (totais certos ao abrir, digitar, inserir linha, desfazer, Salvar como Excel com as fórmulas andadas); a mediana de digitar abaixo de 300 ms falha na v0.6.174 (340 ms). '
            'O limite de 300 mil células por aba (L-07) continua. Limite novo: <b>L-115</b> (inserir linha ainda leva uns 2,9 s nessa planilha; abrir uns 5,7 s, dos quais uns 3 s são a leitura do arquivo por trás, sem travar a tela; a gravação no aparelho leva uns 0,7 s em pedaços quando você para; excluir linha refaz tudo).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.175.html')

pagina('v0.6.176', '0.8.3b Ida e volta com o Excel de tudo junto', '<div class="nums"><span>suíte nova: 7 casos</span><span>5 regras novas</span><span>rede 42/42</span></div>'
       '<ul><li>Uma planilha de teste com tudo junto (dados inventados) entrou na rede de fidelidade: fórmulas, estilos, bordas, mescladas, 4 tipos de formatação condicional, validação, comentário, link, grupos, ocultas, congelado, filtro, nome definido, tabela com totais, 3 gráficos, figura e 4 formas.</li>' + nada + '</ul>',
       [
           ('V176-01', 'Escala de cor e conjunto de ícones vão e voltam', A,
            '<p>A única diferença que a ida e volta achou: <b>escalas de cor e conjuntos de ícones da formatação condicional sumiam ao salvar</b> (o relatório ao abrir dizia que "chegavam numa versão próxima"). '
            'Agora entram, aparecem na grade (o fundo pela cor da escala; o ícone à esquerda da célula, como no Excel) e voltam para o arquivo. Os 20 conjuntos do Excel, inclusive os do Excel 2010 (estrelas, triângulos, caixas).</p>',
            'Está bom?', [('Antes (v0.6.174): a coluna Caixas sem a escala e os totais sem as setas', 'cores-antes'), ('Depois: a escala de cor nas Caixas e as setas nos totais', 'cores-depois')]),
           ('V176-02', 'Nova regra de Escala de cor e de Conjunto de ícones', A,
            '<p>Na janela de Formatação Condicional, a lista de regras ganhou <b>Escala de cor</b> (5 escalas prontas) e <b>Conjunto de ícones</b> (os 20 conjuntos, Inverter a ordem e Mostrar só o ícone). Os ícones são desenhados, sem emoji.</p>',
            'Está bom?', [('Escala de cor', 'janela-escala'), ('Conjunto de ícones', 'janela-icones'), ('A lista com as duas', 'janela-lista')]),
           ('V176-03', 'Mesclar com as opções do Excel (fecha o que faltava do F121)', A,
            '<p>O botão Mesclar ganhou a setinha do Excel: <b>Mesclar e Centralizar</b> (o clique no botão, como antes), <b>Mesclar Através</b> (uma mescla por linha), <b>Mesclar Células</b> (sem centralizar) e <b>Desfazer Mesclagem</b>. '
            'Quando alguma célula tem valor, o app avisa antes que só o da primeira fica.</p>',
            'Está bom?', [('A setinha do Mesclar', 'menu-mesclar'), ('Mesclar Através em D1:G2 (uma mescla por linha) e as cores e ícones novos em B2:B5', 'mesclar-atraves')]),
           ('V176-04', 'Troca do teste antigo da escala de cor (você aprovou durante o lote)', A,
            '<p>O teste antigo <code>regras.test.mjs</code> conferia que a escala de cor ficava de fora. Com a sua resposta "Pode trocar" (11/12), o trecho agora confere que ela entra (4 regras, nada de fora); o resto do teste ficou igual.</p>',
            'Está bom?', []),
           ('V176-05', 'Números e limites', B,
            '<p>Suíte nova testar-ida-volta-planilha 7/7 (abre, mexe, salva, confere todas as peças pelo openpyxl e pelo XML, LibreOffice com as mesmas contas, segunda volta igual, a janela e o Mesclar Através); falha na v0.6.175. '
            'Limites novos: <b>L-116</b> (conjunto de ícones escolhidos um a um, do Excel 2010, continua de fora, como antes, e o relatório avisa); '
            '<b>L-117</b> (arquivo feito por programa, sem altura de linha gravada, com texto quebrado: o Excel aumenta a linha ao abrir e aqui fica na altura padrão; arquivo salvo pelo Excel já vem com a altura).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.176.html')

pagina('v0.6.177', '0.8.3c Limites da Planilha e revisão das abas', '<div class="nums"><span>suíte nova: 7 casos</span><span>3 regras novas</span><span>2 limites fechados</span></div>'
       '<ul><li>Revisei as limitações da Planilha (L-01 a L-23) e fechei as que dava sem mexer no que é escolha sua ou no limite de tamanho.</li>' + nada + '</ul>',
       [
           ('V177-01', 'A aba abre onde estava no Excel (fecha o L-06 e o zoom do L-10)', A,
            '<p>O Excel guarda em cada aba onde ela estava rolada, a célula escolhida e o zoom. Antes a planilha abria no começo, com 100%, e ao salvar isso se perdia. '
            'Agora a aba abre como estava no Excel (a primeira vez que aparece) e o arquivo salvo leva a mesma vista de volta, também com painel congelado.</p>',
            'Está bom?', [('Antes (v0.6.174): abre na linha 1, com 100%', 'vista-antes'), ('Depois: abre na linha 40, com B45:C47 escolhidas e 80%', 'vista-depois')]),
           ('V177-02', 'Ícones da formatação condicional na impressão e no PDF', A,
            '<p>Os ícones novos também saem na prévia de Imprimir e no PDF (antes só a barra de dados saía).</p>',
            'Está bom?', [('Antes (v0.6.174): a prévia sem escala e sem setas', 'impressao-antes'), ('Depois: com a escala de cor e as setas', 'impressao-depois')]),
           ('V177-03', 'Revisão visual das abas da Planilha: 1366, 1920 e 390 px, claro e escuro', A,
            '<p>As 8 abas da Planilha conferidas nas três larguras e nos dois temas: nada vai para o "Mais", nada passa da largura, e no celular as 8 abas abrem sem passar da tela.</p>',
            'Está bom?', [('1366 px, tema escuro, as 8 abas', 'abas-1366-escuro'), ('1366 px, tema claro', 'abas-1366-claro'), ('1920 px, tema escuro', 'abas-1920-escuro'), ('390 px (celular)', 'abas-390')]),
           ('V177-04', 'Lista de funções atualizada', A,
            '<p>19 linhas antigas da lista de funções (docs/features.csv) diziam "ainda não feito" ou "com defeito" de coisas que já existem (Pincel, Comentário, Ortografia, Controlar Alterações, Comparar, Sumário, Modo de Leitura e outras do Documento; Mesclar, recalcular só o que depende e bordas de mescladas da Planilha). Agora dizem a versão em que chegaram.</p>',
            'Está bom?', []),
           ('V177-05', 'Números e limites', B,
            '<p>Suíte nova testar-limites-planilha 7/7 (vista do Excel ao abrir, com congelado, ao salvar; ícones na prévia e no PDF; abas nas três larguras); falha na v0.6.176. '
            'A rede de fidelidade cobra que a diferença L-06 não volte (ela saiu da lista das conhecidas). Os outros limites seguem: são o tamanho (L-07), escolha sua (L-04) ou coisas grandes (conversa de comentários, tabela dinâmica). '
            'Limite novo: <b>L-118</b> (a vista volta como veio do Excel: onde você rolou no app não vai para o arquivo; o zoom do app vale para a planilha toda, e no Excel é por aba).</p>', 'Está bom?', []),
           ('V177-SUG', 'Sugestão: a suíte de fluidez (testar-fluidez) falha em 3 conferências do Documento', C,
            '<div class="sug"><p>Achado fora da Planilha, só anotado (sua resposta). Já falhava antes deste lote: '
            '(1) uma transição de 150 ms escrita direto no CSS do controle de conteúdo (da v0.6.140), em vez do token de duração; '
            '(2) o CSS das telas de Exibir (da v0.6.159) sem o bloco de "movimento reduzido"; '
            '(3) a Repetição da Tinta (da v0.6.168) usa um nome de função que o teste confunde com efeito proibido; não é efeito proibido.</p>'
            '<p>Se aprovar, eu troco o 150 ms pelo token, ponho o bloco de "movimento reduzido" e mudo o nome da função na Tinta (o desenho não muda). Não mexo no teste.</p></div>',
            'Aprova o conserto?', []),
       ], 'aprovacao-vertice-v0.6.177.html')
