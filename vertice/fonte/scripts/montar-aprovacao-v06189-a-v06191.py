"""Vértice Docs — páginas de aprovação das v0.6.189 a v0.6.191 (etapa 0.8.7 "Faxina dos com defeito"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06189-a-v06191.py <pasta com fotos/> <pasta de saída>"""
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


A, B, C, D = 'A. O que mudou', 'B. Defeitos achados e corrigidos (o seu "Corrigir e mostrar")', 'C. Números e limites', 'D. Pergunta (só com o seu aprovado)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.191):</b> 1.198 regras; navegador 138 + 138 (2 pulados, como sempre); faixa 62/62; fluidez 22/22; layout 27/27; '
         'toque e arquivos 21/21; toque em objetos 7/7; Quadro 10/10; Quadro no celular 11/11; ida e volta da Planilha 7/7; limites da Planilha 7/7; Gráfico no Quadro 12/12; '
         'Gráfico do Documento 12/12; Documento 10/10; janelas do Documento 18/18; janelas de leitura 13/13; Imagens do Documento 14/14; colunas 16/16; escuro e lixeira 10/10; '
         'celular deitado 24/24; análise 9/9; ícones 9/9; Pastas, Lançamentos, Validade, Aviso do pedido, Pastas dentro do Cwork, Arquivo do Documento e CSP, todos verdes. '
         'Testes novos: testar-alvos 30/30, testar-validacao 11/11, testar-imagem-planilha 11/11 e 35 regras novas; todos falham na v0.6.188. '
         'Dois que não passaram e que falham igual na v0.6.188 (não são destas versões): ver V191-06.</p>')
nada = '<li>Ramo <code>lote0870</code>, as três juntas (o seu "3 versões, todas juntas"). Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.189', 'Botões e campos do tamanho certo (0.8.7a)',
       '<div class="nums"><span>celular: 44 px em tudo</span><span>PC: 34 px fora da faixa, 28 na faixa (R50)</span><span>teste novo: 30 telas</span></div>'
       '<ul>' + nada + '</ul>' + COMUM,
       [
           ('V189-01', 'Celular: 44 px em tudo', A,
            '<p>No celular, as abas da faixa (Arquivo, Página Inicial...), as caixas de Letra e Tamanho, as abas, listas e campos das janelas passaram para 44 px de altura, o tamanho bom para o dedo. '
            'O teste novo mede 15 telas no celular: antes, 9 tinham coisas pequenas; agora nenhuma.</p>',
            'Está bom?', [('Antes (v0.6.188)', 'cel-planilha-antes'), ('Depois', 'cel-planilha-depois'), ('Janela antes', 'cel-validacao-antes'), ('Janela depois', 'cel-validacao-depois')]),
           ('V189-02', 'PC: caixinhas de marcar maiores, com a linha toda clicável', A,
            '<p>As caixinhas de marcar e as bolinhas das janelas passaram de 13 para 18 px, e a linha toda (caixinha + texto) é o que se clica, com 28 px de altura. '
            'Pelo seu "Pode mudar a medida", o teste mede a linha toda, não só a caixinha.</p>',
            'Está bom?', [('Antes', 'pc-validacao-antes'), ('Depois', 'pc-validacao-depois')]),
           ('V189-03', 'PC: botões fora da faixa com 34 px', A,
            '<p>Pela sua regra R50: fora da faixa, 34 px. Mudaram: o nome do arquivo em cima, o botão do menu, o X das janelas, o zoom e a Verificação na barra de baixo, '
            'as abas Quadro e Kanban, os botões "Comece por" do quadro vazio, as abas e a lista da janela Formatar células e os campos das janelas. A faixa do PC continua com 28 px.</p>',
            'Está bom?', [('Barra de baixo da Planilha, antes', 'pc-planilha-rodape-antes'), ('Depois', 'pc-planilha-rodape-depois'), ('Barra de baixo do Quadro, antes', 'pc-quadro-rodape-antes'), ('Depois', 'pc-quadro-rodape-depois')]),
           ('V189-04', 'Documento: a setinha do Colar e o cantinho dos grupos', A,
            '<p>Na faixa do Documento, a setinha embaixo do Colar tinha 16 px de altura e o cantinho que abre a janela do grupo (Fonte, Parágrafo...) tinha 18 px. Os dois foram para 28 px, como o resto da faixa, sem mudar a altura da faixa.</p>',
            'Está bom?', [('Antes', 'pc-doc-faixa-antes'), ('Depois', 'pc-doc-faixa-depois')]),
           ('V189-05', 'Maiúsculas espaçadas (F308)', A,
            '<p>Já tinham saído em versões antigas. A auditoria visual confirmou: 0 em todas as telas, no PC (claro e escuro) e no celular. Ficou marcado como resolvido na lista de funções.</p>',
            'Está de acordo?', []),
           ('V189-06', 'Números', C,
            '<table class="med"><tr><th>Teste novo testar-alvos</th><th>v0.6.188</th><th>v0.6.189</th></tr><tr><td>Telas sem nada pequeno (15 no PC + 15 no celular)</td><td>10</td><td>30</td></tr></table>'
            '<p>Auditoria visual (PC 1366 claro e escuro, celular 390): abaixo de 28 px no PC = 0 em todas as telas; abaixo de 44 px no celular = 0. Os números "abaixo de 34" que sobram no PC são os botões da faixa, que ficam com 28 px pela sua regra R50.</p>',
            'Está de acordo?', []),
       ], 'aprovacao-vertice-v0.6.189.html')

pagina('v0.6.190', 'Formas do Excel na ida e volta e Validação de dados completa (0.8.7b)',
       '<div class="nums"><span>forma volta com o mesmo desenho</span><span>a regra numa frase</span><span>lista com 44 px no celular</span></div>'
       '<ul>' + nada + '</ul>' + COMUM,
       [
           ('V190-01', 'Formas do Excel: o tipo e a cor do texto voltam iguais (F327)', A,
            '<p>O defeito antigo D-30 dizia: "uma forma muda de tipo e duas perdem a cor do texto". Achei a causa do tipo: quando a forma tem um desenho que o Vértice ainda não tem '
            '(engrenagem, explosão e outros), ela aparece como retângulo; se você mexia nela, o arquivo salvo levava um retângulo de verdade. Agora o nome do desenho do Excel fica guardado e volta no arquivo, mesmo depois de mexer. '
            'O grupo de formas também passou a voltar com o nome dele (antes virava "Grupo").</p>'
            '<p>A cor do texto foi conferida em 7 amostras inventadas e em casos difíceis (cor do tema escurecida, cor da lista de estilo, cor do estilo da forma, forma dentro de "conteúdo alternativo"): '
            'salvando sem mexer, depois de mexer e numa segunda volta. Tudo igual.</p>',
            'Está de acordo?', []),
           ('V190-02', 'Validação de dados: a regra numa frase', A,
            '<p>A janela mostra a regra em português, e a frase muda enquanto você escolhe. Exemplos: "Só aceita um destes itens: Conforme, Não conforme ou Não se aplica. A célula vazia também vale. '
            'Se digitarem outra coisa, o valor não entra." ou "Só aceita número inteiro entre 1 e 10."</p>',
            'Está bom?', [('Antes', 'pc-validacao-antes'), ('Depois', 'pc-validacao-depois')]),
           ('V190-03', 'Validação: apagar a regra pela lixeira no canto de cima', B,
            '<p>Pela sua regra das telas, "Limpar regra" saiu do rodapé (era um botão de texto vermelho) e virou a lixeira no canto de cima, ao lado do X. Só aparece quando as células já têm regra.</p>',
            'Está bom?', []),
           ('V190-04', 'Lista da célula no celular', B,
            '<p>A lista da célula já era no estilo do app (não a caixa do navegador). No celular achei um defeito: a bolinha de esticar a seleção ficava por cima da setinha, e o toque na setinha não abria a lista. '
            'Agora a setinha fica por cima (a bolinha continua pegando para baixo e para a direita) e os itens da lista têm 44 px.</p>',
            'Está bom?', [('Antes: tocar na setinha não abria', 'cel-lista-antes'), ('Depois', 'cel-lista-depois')]),
           ('V190-05', 'Números', C,
            '<p>Formas: 23 regras novas (7 amostras com formas, 3 conferências cada, e os casos difíceis); 3 falham na v0.6.188. Validação: 4 regras da frase e testar-validacao 11/11 (PC e celular). '
            'Circular dados inválidos já existia e foi conferido de novo.</p>',
            'Está de acordo?', []),
       ], 'aprovacao-vertice-v0.6.190.html')

pagina('v0.6.191', 'Imagem da Planilha com cortar, girar e moldura (0.8.7c)',
       '<div class="nums"><span>cortar, girar, inverter, moldura</span><span>vai e volta no Excel</span><span>impressão e PDF iguais</span></div>'
       '<ul>' + nada + '</ul>' + COMUM,
       [
           ('V191-01', 'A janela Imagem nova', A,
            '<p>Como o Formato da Imagem do Documento: à esquerda a prévia, a largura e o texto alternativo; à direita Cortar (quanto sai de cada lado, em %), Girar (90° para cada lado, inverter na horizontal e na vertical) '
            'e Moldura (Nenhuma, Fina, Média, Grossa e a cor). A prévia muda na hora. Cabe sem rolar no PC. A lixeira foi para o canto de cima.</p>',
            'Está bom?', [('Antes', 'pc-imagem-janela-antes'), ('Depois', 'pc-imagem-janela-depois'), ('Depois, com corte, giro e moldura', 'pc-imagem-janela-mudada-depois')]),
           ('V191-02', 'Na grade, na impressão e no PDF', A,
            '<p>Depois do OK, a imagem aparece cortada, girada e com a moldura na grade; a impressão e o PDF usam a mesma conta. Desfazer (Ctrl+Z) volta tudo de uma vez. Trocar a imagem tira o corte (a foto nova é outra).</p>',
            'Está bom?', [('Grade', 'pc-imagem-grade-depois')]),
           ('V191-03', 'Celular, 1920 e tema escuro', A,
            '<p>No celular, uma coluna só, tudo com 44 px. Em 1920 e no escuro, o mesmo desenho.</p>',
            'Está bom?', [('Celular antes', 'cel-imagem-antes'), ('Celular depois', 'cel-imagem-depois'), ('1920 escuro antes', 'pc1920-escuro-imagem-antes'), ('1920 escuro depois', 'pc1920-escuro-imagem-depois')]),
           ('V191-04', 'Arquivo do Excel e limites', C,
            '<p>O arquivo salvo leva o corte, o giro, o inverter e a moldura do jeito do Excel, e o Vértice lê de volta (também de imagens feitas no Excel, que antes abriam sem o corte). '
            '<b>Limite:</b> com a imagem girada, o contorno de escolhida e a alça de tamanho ficam retos (no Excel eles giram junto). Anotado na memória.</p>',
            'Está de acordo?', []),
           ('V191-05', 'Revisão das telas e um defeito achado', B,
            '<p>Auditoria visual em 1366 (claro e escuro), 1920 e 390: 0 maiúsculas espaçadas, 0 emoji, nada rolando para o lado, 0 erros no console. '
            'Defeito achado e corrigido: os botões de 34 px da barra de baixo deixavam a grade 4 px mais baixa (um teste antigo clicava fora dela). Agora eles crescem para dentro da folga e a grade tem a altura de antes.</p>',
            'Está bom?', []),
           ('V191-06', 'Dois testes antigos que não passam (iguais na v0.6.188)', D,
            '<p class="pergunta"><b>1. testar-flutuantes-v0646, "seta da lista":</b> o teste espera que o fundo da setinha mude ao passar o mouse, mas desde uma versão antiga a caixinha aparece por um desenho por cima (ela aparece, como na foto do V190-04). '
            'O teste não foi trocado, pela sua regra. <b>Aprovado = posso trocar a conferência para olhar a caixinha desenhada por cima.</b></p>'
            '<p><b>2. testar-quadro-grande, "zoom com Ctrl + roda":</b> nesta máquina hoje a medida passou do limite também na v0.6.188 (a máquina está mais lenta que ontem). Nada a fazer agora; fica para conferir de novo.</p>',
            'Posso trocar o teste do item 1?', []),
       ], 'aprovacao-vertice-v0.6.191.html')
