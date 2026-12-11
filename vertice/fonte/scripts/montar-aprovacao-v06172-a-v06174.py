"""Vértice Docs — páginas de aprovação das v0.6.172 a v0.6.174 (etapa 0.8.2 "Revisão do Documento"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06172-a-v06174.py <pasta com fotos/> <pasta de saída>"""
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
COMUM = ('<p><b>Regressão (no estado final, v0.6.174):</b> 1.101 regras (9 novas no lote); navegador 133 + 143 (2 pulados pelo servidor de teste); as 39 suítes do Documento da lista passam; '
         'as dos lotes anteriores passam (alterações 15, bibliografia 13, campos do Word 16, códigos 13, comentários 17, comparar 8, efeitos 13, equação 28, estilos 16, exibir 17, plano de fundo e acumulador 8, '
         'janela 18, janelas e leitura 13, legendas 15, localizar 19, mala 20, modelos 20, notas 15, ortografia 10, página e direção 9, parágrafo 11, SmartArt 15, sumário 16, tinta 18); '
         'a testar-partes-doc dá 8 de 9 como sempre (o caso que falta usa um Word de teste que fica na pasta do Cwork); a da faixa dá 61 de 62 como sempre (Revisão da Planilha); '
         'a testar-fonte-doc ficou instável, veja o item de sugestão na página da v0.6.174; '
         'paginação 6/6 contra o LibreOffice; ida e volta 55; Word de fora 5/5. Suítes novas: documento grande 8/8, ida e volta de tudo 5/5, limites 9/9. '
         'Auditoria: Segurança com os mesmos 2 avisos de sempre (a palavra SENHA no nome de uma constante de teste e numa linha da memória; nenhuma senha de verdade). '
         'O app (o que abre primeiro) foi de 1.329.310 para 1.330.043 bytes (+0,06%).</p>')
nada = '<li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.172', '0.8.2a Documento grande', '<div class="nums"><span>suíte nova: 8 casos</span><span>3 regras novas</span><span>abrir 2x mais rápido</span></div>'
       '<ul><li>Ramo <code>lote0820</code>, em cima da memória da etapa 0.8.2. As três versões foram feitas juntas (sua resposta: 3 versões).</li>'
       '<li>O Word de teste tem 100 páginas pedidas (96 no LibreOffice), com tabelas, imagens, campos, comentários e equações, todos com dados inventados.</li>' + nada + '</ul>' + COMUM,
       [
           ('V172-01', 'Escrever no meio de um documento grande sem travar', A,
            '<p>As folhas eram refeitas a cada letra, o documento inteiro: num Word de 100 páginas isso levava uns 60 ms por tecla e a letra aparecia atrasada. '
            'Agora, quando refazer as folhas é demorado e você só está escrevendo ou apagando letras, a tela continua com as folhas de antes (andando junto com o texto) '
            'e elas são refeitas logo que você para de escrever, ou no máximo a cada 1,2 s se você escrever sem parar. Documento pequeno continua refazendo na hora.</p>'
            '<table class="med"><tr><th>Word de 100 páginas</th><th>v0.6.171 (no ar)</th><th>v0.6.174</th></tr>'
            '<tr><td>Abrir até poder escrever</td><td>3,9 s</td><td>1,8 a 2,0 s</td></tr>'
            '<tr><td>Maior trava ao abrir</td><td>3,2 s</td><td>1,0 a 1,2 s</td></tr>'
            '<tr><td>Cada letra (mediana)</td><td>88 ms</td><td>32 a 40 ms</td></tr>'
            '<tr><td>Travas longas ao escrever 39 letras</td><td>40</td><td>1</td></tr>'
            '<tr><td>Salvar como Word</td><td>437 ms</td><td>345 a 379 ms</td></tr>'
            '<tr><td>Rolar (por quadro)</td><td>16,7 ms</td><td>16,7 ms (igual)</td></tr>'
            '<tr><td>Enter</td><td>uns 90 ms</td><td>uns 90 ms (igual, L-113)</td></tr></table>'
            '<p>Medido com o navegador freado como um computador comum; num computador rápido tudo fica menor.</p>',
            'Está bom?', []),
           ('V172-02', 'O parágrafo que passa de uma folha para a outra', A,
            '<p>Defeito antigo achado ao medir: o parágrafo que não cabia no fim da folha ficava <b>inteiro na folha de cima, por cima do rodapé</b> (na foto de antes, a última linha cai em cima do "Página"). '
            'Agora ele quebra no lugar da linha, como no Word: o resto continua na folha seguinte.</p>',
            'Está bom?', [('Antes (v0.6.171): o fim do parágrafo cai por cima do rodapé', 'quebra-antes'), ('Depois: quebra no meio e continua na folha 11', 'quebra-depois')]),
           ('V172-03', 'Números e limites', B,
            '<p>Suíte nova testar-doc-grande 8/8 (abre, escreve no meio, a quebra no lugar, comentários e tabelas certos depois de escrever, Enter, Ctrl+Z e Salvar como Word); falha na v0.6.171. '
            'Também ficaram mais leves a conta dos comentários (andam com o texto em vez de recalcular) e o desenho das tabelas (guardado). Limite novo: '
            '<b>L-113</b> (abrir ainda prende a tela por cerca de 1 s, e o Enter leva uns 90 ms, porque o parágrafo novo precisa das folhas refeitas na hora para sair com o desenho certo).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.172.html')

pagina('v0.6.173', '0.8.2b Ida e volta com o Word de tudo junto', '<div class="nums"><span>suíte nova: 5 casos</span><span>2 regras novas</span><span>30 peças conferidas</span></div>'
       '<ul><li>Ramo <code>lote0820b</code>, em cima da v0.6.172.</li>' + nada + '</ul>',
       [
           ('V173-01', 'Um Word com tudo junto vai e volta igual', A,
            '<p>Um Word de teste (dados inventados) com letras e parágrafos, listas, tabela, figura, caixa de texto, forma, equação, comentário, alterações controladas, link, controle de conteúdo, '
            'nota de rodapé e de fim, sumário, seções, colunas, cabeçalho e rodapé: o Vértice abre, mexe em 15 trechos (escreve " [ok]" em cada um), salva como Word e abre de novo. '
            'Resultado: 14 dos 15 trechos com o " [ok]" (o 15.º é o texto do controle de conteúdo, que se muda pelo próprio controle, clicando nele, como já era), nenhuma das 30 peças sumiu ou mudou de quantidade, o LibreOffice abre com as mesmas 4 folhas e o texto todo. '
            'Os 5 Words de amostra que já existiam também vão e voltam iguais.</p>',
            'Está bom?', []),
           ('V173-02', '"Página X de Y" do Word vivo no rodapé', A,
            '<p>Defeito antigo achado na ida e volta: o "Página X de Y" que o Word grava (campos PAGE e NUMPAGES) aparecia com o número gravado no arquivo, '
            'então todas as folhas diziam o mesmo (na foto de antes, "Página 1 de 1" na folha 10 de um documento de 96). Agora cada folha mostra o número dela e o total, '
            'e mexer no rodapé não perde os campos. O mesmo vale para o "página da seção" (SECTIONPAGES).</p>',
            'Está bom?', [('Antes (v0.6.171): "Página 1 de 1" em todas as folhas', 'quebra-antes'), ('Depois: "Página 10 de 96"', 'quebra-depois')]),
           ('V173-03', 'Números e limites', B,
            '<p>Suíte nova testar-ida-volta-tudo-doc 5/5. Limite novo: <b>L-114</b> (o número vivo vale para os campos escritos direto no parágrafo do rodapé ou cabeçalho, o jeito do Word; '
            'um campo guardado dentro de outra peça, como um controle de conteúdo, continua com o número que veio no arquivo).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.173.html')

pagina('v0.6.174', '0.8.2c Limites fechados e revisão das abas', '<div class="nums"><span>suíte nova: 9 casos</span><span>3 regras novas</span><span>4 limites fechados</span></div>'
       '<ul><li>Revisei os limites L-1 a L-111 e fechei os que dava sem depender do navegador ou de coisa nunca pedida.</li>' + nada + '</ul>',
       [
           ('V174-01', 'Nova Janela: as duas janelas editam (fecha o L-105)', A,
            '<p>Antes, a janela aberta pelo Nova Janela ficava só para ver, e para escrever nela era preciso apertar "Editar aqui". Agora, como no Word, é só <b>clicar no texto</b> da janela: '
            'a edição passa para ela em uns 0,2 s, com o cursor onde você clicou. A outra janela grava o que faltava, fica só para ver e acompanha o que você escreve; clicar nela de volta faz o mesmo. '
            'A faixa de cima diz "Editando na outra janela. Clique no texto para editar aqui." Nada se perde e não aparece "cópia em conflito". '
            'Duas abas abertas cada uma por si (sem o Nova Janela) continuam como eram: só o "Editar aqui" passa a edição.</p>',
            'Está bom?', [('A janela 2 ao abrir (só para ver)', 'janela2-antes-do-clique'), ('Depois do clique no texto: a janela 2 edita', 'janela2-editando'), ('A janela 1 acompanha o que a 2 escreveu', 'janela1-acompanha')]),
           ('V174-02', 'Colar e arrastar imagem (fecha o L-44 b)', A,
            '<p><b>Ctrl+V</b> com um print da tela ou uma imagem copiada põe a imagem no cursor, do tamanho que cabe no texto (o mesmo caminho do Inserir › Imagens). '
            'Texto copiado do Word, que leva junto uma figura do trecho, continua colando o texto. <b>Arrastar</b> um arquivo de imagem para a folha põe a imagem onde ela foi solta. Antes os dois não faziam nada.</p>',
            'Está bom?', [('Um print colado com Ctrl+V', 'colar-imagem')]),
           ('V174-03', 'Shift+F5 lembra depois de fechar e abrir (fecha o L-83)', A,
            '<p>Os 4 últimos lugares onde você mexeu ficam guardados neste aparelho: ao abrir o documento de novo, o <b>Shift+F5</b> volta aonde você parou, como no Word.</p>',
            'Está bom?', []),
           ('V174-04', 'Localizar acha o texto dos links e campos, e rola até o achado (fecha o L-26 a)', A,
            '<p>O Localizar agora acha também o texto de dentro de links e campos (na foto, "procedimento de exemplo" é um link: antes dava "Nada achado"). O achado é o link inteiro, pintado. '
            'O Substituir pula esses (o Word também não troca o texto de dentro de um campo). '
            'Defeito antigo achado junto: com o cursor na caixa Localizar, o Enter achava a próxima mas a folha <b>não rolava até ela</b> (o achado ficava fora da tela). Agora o achado vem para o meio da tela.</p>',
            'Está bom?', [('Antes (v0.6.171): "Nada achado"', 'localizar-antes'), ('Depois: 1 de 1, o link pintado e na tela', 'localizar-depois')]),
           ('V174-05', 'Ícone da Largura da Coluna da Leitura Avançada', A,
            '<p>Defeito da v0.6.170 achado na revisão: o ícone da Largura da Coluna da Leitura Avançada tinha o mesmo nome do ícone da largura da coluna da Planilha, e o da Planilha apagava o dele. '
            'Agora cada um tem o seu (a Planilha não mudou).</p>',
            'Está bom?', [('Antes (v0.6.171)', 'leitura-antes'), ('Depois', 'leitura-depois')]),
           ('V174-06', 'Revisão visual das abas: 1366, 1920 e 390 px, claro e escuro', A,
            '<p>As 10 abas do Documento conferidas nas três larguras e nos dois temas: nada vai para o "Mais", nada passa da largura, e no celular as 10 abas abrem sem passar da tela. '
            'As canetas do Desenhar aparecem um instante depois de abrir a aba (carregam quando você usa); não é defeito.</p>',
            'Está bom?', [('1366 px, tema escuro, as 10 abas', 'abas-1366-escuro'), ('1366 px, tema claro', 'abas-1366-claro'), ('1920 px, tema escuro', 'abas-1920-escuro'), ('390 px (celular)', 'abas-390')]),
           ('V174-07', 'Números e limites', B,
            '<p>Suíte nova testar-limites-doc 9/9 (falha na v0.6.173); 3 regras novas. Achados ao montar e já consertados: o clique para editar também pegava duas abas abertas cada uma por si '
            '(as suítes de Segurança das tabelas pegaram; agora vale só para as janelas do Nova Janela); a letra digitada logo depois do clique às vezes não entrava (o cursor agora espera o texto ficar editável). '
            'Os outros limites seguem (são regra do navegador, decisão sua ou coisa nunca pedida). Limite novo: '
            '<b>L-112</b> (a edição muda de janela em uns 0,2 s depois do clique; uma letra digitada nesse instante não entra; as duas não escrevem ao mesmo tempo: uma edita, a outra acompanha).</p>', 'Está bom?', []),
           ('V174-SUG', 'Sugestão: deixar firme a suíte da Fonte (testar-fonte-doc)', C,
            '<div class="sug"><p>Desde a v0.6.172 essa suíte às vezes falha (Ctrl+D, Ctrl+Shift+C e Colar Especial) e às vezes passa, com o mesmo código. A causa está no próprio teste: '
            'ele marca a palavra <b>antes</b> de pôr o foco no texto, e o editor, ao receber o foco, às vezes devolve a seleção que tinha antes. Uma pessoa não consegue fazer isso (para marcar, ela clica no texto primeiro). '
            'Com o foco posto antes de marcar, passa 14 de 14 em todas as versões (v0.6.171, 172, 173 e 174), sempre.</p>'
            '<p>Como você pediu para eu não mexer em teste de aceite, não mexi. Se aprovar, eu troco só a ordem (foco e depois marcar) no ajudante "escolher" dessa suíte; o que ela confere continua igual.</p></div>',
            'Aprova ajustar o ajudante do teste?', []),
       ], 'aprovacao-vertice-v0.6.174.html')
