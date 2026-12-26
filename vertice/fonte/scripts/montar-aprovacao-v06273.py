"""Vértice Docs — páginas de aprovação da v0.6.270 a v0.6.273 (quatro juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06273.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>26/12/2026 · ').replace('nada vai ao GitHub antes da sua aprovação', 'já publicada, como você escolheu em 26/12'))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
COMUM = ('<ul><li><b>Já está no ar</b>, como você escolheu ("Publicar direto"). Se reprovar algo, eu corrijo na próxima versão.</li>'
         '<li>As quatro versões (v0.6.270 a v0.6.273) foram juntas, com o <b>Cwork v0.6.104</b>. <b>Nada a configurar no Firebase.</b></li></ul>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D = 'O que mudou', 'Defeitos que achei e consertei'
AR = '<p class="alerta">Estava assim na versão que estava no ar.</p>'

pagina('v0.6.270', 'Pedir para editar, com a revisão num rascunho (0.8.66) + Cwork v0.6.104', NUMS(6) + COMUM
       + '<p class="alerta"><b>Não testado:</b> no Firebase de verdade, com duas contas suas. Testei com o Cwork e o Vértice de verdade, na demonstração.</p>' + TESTES,
       [
           ('V270-01', 'Quem só lê pode propor uma mudança', C, '<p>Quem não pode salvar vê o botão <b>Propor mudança</b> na planilha. Ele muda uma cópia, escreve o motivo e envia. O documento de verdade não muda.</p><p>Se fechar no meio, o rascunho fica guardado no aparelho.</p>', 'Está bom?', [('O botão', 'd-botao'), ('Mudando a cópia', 'd-rascunho'), ('No celular', 'dc-rascunho')]),
           ('V270-02', 'O pedido chega no sino do Cwork', C, '<p>O pedido vai para o superior (o Líder com a estrela) ou para o Administrador, como os outros pedidos do Cwork. O botão <b>Ver e decidir</b> abre a comparação no Vértice.</p>', 'Está bom?', [('No sino', 'd-sino'), ('Quem pediu espera', 'd-espera')]),
           ('V270-03', 'Antes e depois, célula por célula', C, '<p>Quem decide vê o que estava e o que foi proposto. Pode aprovar ou recusar com motivo. Se alguém mudou a mesma célula depois do pedido, a tela avisa.</p>', 'Está bom?', [('Decidindo', 'd-decidir'), ('Recusando', 'd-recusar'), ('No celular', 'dc-decidir')]),
           ('V270-04', 'Quem pediu fica sabendo', C, '<p>A resposta aparece no documento, com o nome de quem decidiu e o motivo.</p>', 'Está bom?', [('A resposta', 'd-resposta')]),
           ('V270-05', 'Limites desta primeira parte', C, '<ul><li>Só planilha. Documento, quadro e PDF ainda não.</li><li>Muda valor e texto, não conta. Uma conta errada se explica no motivo.</li><li>Até 300 células por pedido.</li><li>O pedido fica na lista de pedidos do Cwork. Pelas regras do Firebase, toda conta ativa consegue ler essa lista, mesmo que a tela não mostre. Não proponha dado sigiloso.</li></ul>', 'De acordo?', []),
           ('V270-06', 'O que mudou no Cwork (v0.6.104, ITENS 1043 a 1046)', C, '<ul><li><b>1043:</b> o pedido de mudança do Vértice, com quem pode ver e decidir.</li><li><b>1044:</b> o botão Ver e decidir no sino.</li><li><b>1045:</b> o aviso da resposta abre o documento certo.</li><li><b>1046:</b> a ligação que o Vértice usa para pedir e decidir.</li></ul>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.270.html')

pagina('v0.6.271', 'Kanban com milhares de cartões (0.8.67)', NUMS(4) + COMUM + TESTES,
       [
           ('V271-01', 'Rolar não trava mais', C, '<p>Medido com 3.000 cartões, num computador 4 vezes mais lento que o meu. O número é o tempo com a tela presa.</p><table class="med"><tr><th>Ação</th><th>Antes</th><th>Depois</th></tr><tr><td>Rolar a lista inteira</td><td>11,8 s</td><td>0,4 s</td></tr><tr><td>Abrir o Kanban (maior parada)</td><td>0,9 s</td><td>0,2 s</td></tr><tr><td>Soltar um cartão</td><td>0,7 s</td><td>0,4 s</td></tr><tr><td>Voltar ao quadro livre</td><td>1,9 s</td><td>0,2 s</td></tr></table><p>Até 1.200 cartões, nada muda. Acima disso, o cartão não tem mais a animação de passar o mouse.</p>', 'Está bom?', [('3.000 cartões', 'd-kanban')]),
           ('V271-02', 'O painel do filtro ficava atrás dos cartões', D, AR + '<p>Com mais de 150 cartões, os cartões cobriam o filtro de etiquetas. Agora ele fica na frente.</p>', 'De acordo?', AD('filtro')),
           ('V271-03', 'No celular, o filtro ficava fora da tela', D, AR + '<p>Não dava para chegar no filtro nem no botão do fluxo. Agora os dois aparecem ao lado do nome do quadro.</p>', 'De acordo?', AD('filtrocel')),
           ('V271-04', 'Voltar do Kanban para o quadro montava tudo de uma vez', D, AR + '<p>Agora os post-its entram aos poucos, começando pelos que estão na tela.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.271.html')

pagina('v0.6.272', 'Excel 95 e .xls que é página da web (0.8.68)', NUMS(4) + COMUM + TESTES,
       [
           ('V272-01', 'O Excel 95 abre', C, '<p>Com contas, formatos, larguras, comentários e abas. Também abre com senha.</p><p>Conferi com 9 arquivos públicos de verdade contra o LibreOffice, célula por célula. Deram iguais, menos 4 células em 1.396 de um deles, em que o próprio LibreOffice faz diferente.</p><p><b>Limite:</b> gráficos, desenhos e macros do Excel 95 não vêm. Do Excel 2 a 4 vêm só os valores.</p>', 'Está bom?', AD('x95') + [('Aberto', 'dt-x95'), ('No celular', 'dc-x95')]),
           ('V272-02', 'O .xls que é página da web abre', C, '<p>Muitos sistemas exportam assim. Agora ele vira planilha, com cores, negrito e células juntas.</p><p><b>Limite:</b> as imagens da página não vêm.</p>', 'Está bom?', AD('web') + [('Aberto', 'dt-web')]),
           ('V272-03', 'Outros .xls de sistema', C, '<p>Também abrem a página da web em arquivo único (MHT), o XML do Excel 2003 e o .xls simples.</p><p>O .xls que é só texto separado por tabulação continua recusado, com a explicação do que fazer.</p>', 'De acordo?', []),
           ('V272-04', 'Senha errada, arquivo quebrado e arquivo gigante', C, '<p>O Vértice explica o que aconteceu, sem travar. Testei 681 .xls públicos: os que não abrem são quebrados de propósito, têm senha ou não têm planilha.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.272.html')

pagina('v0.6.273', 'Editar o desenho antigo do Word (0.8.69)', NUMS(6) + COMUM
       + '<p class="alerta"><b>Não testado:</b> no Word de verdade. Conferi no LibreOffice. Abra no seu Word o arquivo Teste que mandei junto, depois de mudar e salvar.</p>' + TESTES,
       [
           ('V273-01', 'O desenho antigo se escolhe e muda', C, '<p>Caixa de texto, forma, seta, grupo, WordArt e foto dos arquivos antigos do Word agora têm as alças e a aba Formato da Forma. Dá para mudar a cor, o texto, o lugar, o tamanho, girar, desagrupar e apagar.</p>', 'Está bom?', AD('vml') + [('Pintada, movida e com texto novo', 'd-mudada')]),
           ('V273-02', 'O que você não mexe volta igual', C, '<p>Só o desenho mudado sai no formato novo do Word. O resto do arquivo volta letra por letra. Testei em 458 arquivos públicos, todos iguais.</p>', 'De acordo?', []),
           ('V273-03', 'O que continua só para ver', C, '<p>Se mudar fizesse perder alguma coisa, o desenho continua só para ver, e aparece como antes. É o caso de: objeto do Excel dentro do Word, desenho em 3D, tamanho em porcentagem da folha, fundo com foto, caixas ligadas uma na outra e algumas formas livres.</p>', 'De acordo?', []),
           ('V273-04', 'Gradiente de ponta-cabeça, sombra e WordArt em curva', D, AR + '<p>Nas fotos do item 1: a cor do "Lote 12" estava invertida e sem a sombra, e o WordArt "Safra nova" aparecia reto. Agora fica como no Word.</p>', 'De acordo?', []),
           ('V273-05', 'No celular, tocar numa forma ou foto não escolhia', D, AR + '<p>Valia para qualquer forma ou foto do Documento, não só as antigas. Agora o toque escolhe.</p>', 'De acordo?', [('Escolhida com o toque', 'dc-vml')]),
           ('V273-06', 'Desagrupar um grupo que está na linha do texto', D, AR + '<p>Não acontecia nada. Agora cada parte fica no lugar, e o texto de baixo continua embaixo.</p>', 'De acordo?', [('Desagrupado', 'd-desagr')]),
       ], 'aprovacao-vertice-v0.6.273.html')
