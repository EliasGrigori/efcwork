"""Vértice Docs — páginas de aprovação da v0.6.282 a v0.6.286 (cinco juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06286.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>27/12/2026 · ').replace('nada vai ao GitHub antes da sua aprovação', 'já publicada, como você pediu em 26/12'))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
COMUM = ('<ul><li><b>Já está no ar</b>, como você pediu em 26/12. Se reprovar algo, eu corrijo na próxima versão.</li>'
         '<li>As cinco versões (v0.6.282 a v0.6.286) foram juntas. O Cwork não mudou. <b>Nada a configurar no Firebase.</b></li></ul>')
TESTES = '<p><b>Testes das cinco juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D = 'O que mudou', 'Defeitos do retorno, consertados'
AR = '<p class="alerta">Estava assim na versão que estava no ar.</p>'

pagina('v0.6.282', 'Procurar dentro dos arquivos (0.8.78)', NUMS(3) + COMUM + TESTES,
       [
           ('V282-01', 'Uma busca que olha dentro de tudo', C, '<p>Por Alt+Q, escreva a palavra e escolha "Procurar dentro dos arquivos". Olha planilhas, documentos, quadros e comentários. Não faz diferença entre maiúscula, minúscula e acento.</p>', 'Está bom?', [('Procurar', 'procurar')]),
           ('V282-02', 'Tocar leva ao lugar', C, '<p>Abre o arquivo já na célula, no parágrafo ou no post-it achado.</p>', 'Está bom?', [('Na planilha', 'procurar-planilha')]),
           ('V282-03', 'PDF também', C, '<p>Olha dentro do PDF importado e abre na página certa.</p><p><b>Limite:</b> PDF que é só foto (escaneado) não tem texto para achar. Desse, só o nome entra na busca.</p>', 'Está bom?', [('Num certificado em PDF', 'procurar-pdf')]),
       ], 'aprovacao-vertice-v0.6.282.html')

pagina('v0.6.283', 'Comparar duas planilhas (0.8.79)', NUMS(3) + COMUM + TESTES,
       [
           ('V283-01', 'Ver o que mudou entre duas versões', C, '<p>Em Revisão › Comparar. A outra planilha pode ser do Vértice ou um Excel do computador.</p>', 'Está bom?', [('Escolher', 'comparar-janela')]),
           ('V283-02', 'A lista das diferenças', C, '<p>Mostra célula mudada, linha nova, linha que saiu e aba nova. Linha inserida no meio não faz o resto parecer diferente. As setas levam a cada uma.</p>', 'Está bom?', [('Painel', 'comparar-painel'), ('Na célula', 'comparar-item')]),
           ('V283-03', 'Relatório', C, '<p>Um botão cria uma planilha com todas as diferenças, para guardar ou mandar.</p>', 'Está bom?', [('Relatório', 'comparar-relatorio')]),
       ], 'aprovacao-vertice-v0.6.283.html')

pagina('v0.6.284', 'Vários arquivos de uma vez (0.8.80)', NUMS(2) + COMUM + TESTES,
       [
           ('V284-01', 'Escolher vários na lista', C, '<p>O botão de escolher fica no alto da lista. Dá para baixar todos num .zip ou mandar para a lixeira, com Desfazer.</p>', 'Está bom?', [('Escolhendo', 'varios-lista')]),
           ('V284-02', 'Na lixeira também', C, '<p>Restaurar ou apagar vários de uma vez. Apagar para sempre pergunta antes.</p>', 'Está bom?', [('Lixeira', 'varios-lixeira')]),
       ], 'aprovacao-vertice-v0.6.284.html')

RET = '<p>O zip que você mandou em 26/12 à noite (testes da v0.6.265) trazia 34 pontos. Os da Planilha e do Quadro estão aqui; os do Documento e do celular, na página da v0.6.286.</p>'
pagina('v0.6.285', 'Retorno dos testes: Planilha e Quadro', NUMS(12) + COMUM + RET + TESTES,
       [
           ('V285-01', 'Ordenar pela seta do filtro só mexia em 400 linhas', D, AR + '<p><b>É o mais importante:</b> numa lista maior que 400 linhas, o resto ficava fora de ordem sem aviso. Agora vai até o fim.</p>', 'De acordo?', AD('ordenar')),
           ('V285-02', 'Foto na célula sumia ao recortar', D, AR + '<p>Copiar, recortar e colar agora levam a foto.</p>', 'De acordo?', []),
           ('V285-03', 'Sair com a conta pela metade perdia o que foi digitado', D, AR + '<p>Agora o Vértice fecha os parênteses que faltam. Se nem assim a conta vale, ela fica como texto.</p>', 'De acordo?', []),
           ('V285-04', 'Transpor não ajustava as fórmulas', D, AR + '<p>Agora ajusta, como no Excel.</p>', 'De acordo?', []),
           ('V285-05', 'Gráfico do Quadro perdia a planilha', D, AR + '<p>Acontecia ao trocar o nome da aba. Agora ele segue a aba. E a atualização automática não ocupa mais o Desfazer.</p>', 'De acordo?', []),
           ('V285-06', 'Cada aba com o seu zoom e a sua posição', D, '<p>Como no Excel. O zoom também vai no arquivo salvo, e agora chega a 10%.</p>', 'Está bom?', []),
           ('V285-07', 'Formatar gráfico escurecia a planilha', D, AR + '<p>O painel fica ao lado e a planilha continua clara.</p>', 'De acordo?', AD('pelicula')),
           ('V285-08', 'Tabela protegida de estragos', D, '<p>Mesclar células dentro de uma tabela não é mais aceito, como no Excel. E a soma escrita logo abaixo da tabela não entra nela.</p>', 'Está bom?', []),
           ('V285-09', 'Barra de fórmula: mostrar e esconder', D, '<p>Em Exibir › Mostrar, o botão agora esconde de verdade. O de deixar a barra mais alta ficou ao lado, com o nome Barra alta.</p>', 'Está bom?', [('Sem a barra', 'retorno-semfx')]),
           ('V285-10', 'Preenchimento Relâmpago erra menos', D, '<p>Acerta as iniciais pelo nome. Quando o exemplo serve para mais de um jeito, ele diz isso e pede mais um exemplo.</p>', 'Está bom?', []),
           ('V285-11', 'Tabela dinâmica avisa o que ficou de fora', D, '<p>Com uma linha em branco no meio da lista, o resto não entrava no resumo e nada dizia. Agora avisa.</p>', 'Está bom?', [('Aviso', 'retorno-branco')]),
           ('V285-12', 'Outros consertos menores', D, '<p>O gráfico Mapa de Árvore não mostra mais o Total geral. Código de barras no CSV aparece inteiro. O Voltar fecha o painel do lado antes de sair. O mapa com seta de volta não sai do lugar. O tema trocado numa aba do navegador vale nas outras. O pedido de impressão do Cwork aparece sem recarregar. O Localizar funciona dentro do Kanban.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.285.html')

pagina('v0.6.286', 'Retorno dos testes: Documento, celular e respostas', NUMS(9) + COMUM + TESTES,
       [
           ('V286-01', 'Digitar apagava a caixa de texto', D, AR + '<p>Um clique na caixa e uma letra bastavam para ela sumir. Agora a letra entra dentro dela. Foto e gráfico também não somem mais ao digitar.</p>', 'De acordo?', AD('caixa')),
           ('V286-02', 'Número da página no rodapé', D, AR + '<p>Aparece em romano ou em letra quando o Word pede. Dentro de tabela e de caixa de texto, mostra a página certa.</p>', 'De acordo?', AD('rodape')),
           ('V286-03', 'Negrito na nota de rodapé se perdia no Word', D, AR + '<p>Negrito, itálico e sublinhado da nota agora vão para o arquivo.</p>', 'De acordo?', []),
           ('V286-04', 'Título 1 numa palavra só', D, '<p>Com um pedaço do parágrafo escolhido, o estilo do painel muda só o pedaço, como no Word. A caixa Desabilitar Estilos Vinculados volta ao parágrafo inteiro.</p>', 'Está bom?', [('Só a palavra', 'retorno-vinculado')]),
           ('V286-05', 'Foco de Linha cortava linhas', D, AR + '<p>A faixa agora segue a altura de cada linha.</p>', 'De acordo?', AD('foco')),
           ('V286-06', 'A lista de Bordas marca as que o parágrafo tem', D, '<p>E a macro repete o Backspace. O nome da macro não aceita espaço: ele vira _.</p>', 'Está bom?', [('Bordas', 'retorno-bordas')]),
           ('V286-07', 'Celular: botões de filtro cortados', D, AR + '<p>Os botões de Data (mês) apareciam vazios. Também cresceram os da linha do tempo e do temporizador. O Layout da Página agora explica que precisa de tela larga.</p>', 'De acordo?', AD('botoes')),
           ('V286-08', 'O que não é defeito', 'Respostas', '<ul><li><b>Ctrl+B salva:</b> é o padrão do Word em português, e o negrito é Ctrl+N.</li><li><b>Clique fora do menu apagava o texto:</b> o clique caiu no botão Recortar do próprio menu.</li><li><b>Texto vazio conta no CONT.VALORES:</b> o Excel também conta.</li><li><b>IMAGEM com endereço http:</b> o Excel também só aceita https.</li><li><b>Botões só com o desenho na Revisão:</b> na largura de 1366 o nome não cabe.</li><li><b>Sinônimo repetido:</b> ele aparece em sentidos diferentes, como no Word.</li></ul>', 'De acordo?', []),
           ('V286-09', 'O que não consegui repetir', 'Respostas', '<p>Quatro pontos funcionaram aqui todas as vezes: copiar gráfico para outro quadro, arrastar grupo com item travado, inserir tabela no fim do documento e salvar como Word no celular depois de uma foto. Os roteiros novos pedem para o Grok refazer e anotar cada clique.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.286.html')
