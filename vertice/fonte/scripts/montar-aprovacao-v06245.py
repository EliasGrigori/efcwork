"""Vértice Docs — páginas de aprovação da v0.6.242 a v0.6.245 (Proteção completa; .ods; Microsoft 365; Kanban grande).
Uso: python3 scripts/montar-aprovacao-v06245.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>24/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
UM = lambda t, n: [(t, n)]
COMUM = ('<ul><li>Ramo <code>lote08380</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. <b>Nada do Cwork mudou.</b></li>'
         '<li>As quatro versões (v0.6.242 a v0.6.245) são uma entrega só e vão ao ar juntas.</li></ul>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D, S = 'O que mudou', 'Defeitos que achei e consertei', 'Preciso do seu aprovado'
EXCEL = '<p class="alerta"><b>Não testado, e é o que mais preciso:</b> abrir no Excel de verdade. Mandei o <code>Teste-excel-v0.6.245.xlsx</code> (a senha dele é <b>teste</b>).</p>'

pagina('v0.6.242', 'Proteção completa (0.8.38)', NUMS(4) + COMUM + EXCEL + '<p>É a sua V240-S1 aprovada. A senha nunca é guardada, só um embaralhado dela. Esqueceu, não dá para recuperar.</p>' + TESTES,
       [
           ('V242-01', 'Senha em Proteger Planilha', C, '<p>A senha é opcional e pede para repetir. Para desproteger, só com ela. No arquivo do Excel vai a mesma senha.</p>', 'Está bom?', [('Antes: sem senha', 'a-proteger'), ('Depois', 'd-prot-pc'), ('Para desproteger', 'd-protegida')]),
           ('V242-02', 'Escolher o que continua permitido', C, '<p>É a lista do Excel, com 15 itens: formatar, inserir linhas, classificar, usar o filtro e outros. O que não foi marcado o Vértice não deixa e diz o motivo.</p>', 'Está bom?', [('A lista', 'd-prot-lista'), ('Quando não deixa', 'd-nao-deixa'), ('No celular', 'dc-prot')]),
           ('V242-03', 'A proteção também vem do .xls e do .ods', C, '<p>Antes, a aba protegida desses arquivos chegava aberta. <b>Limite:</b> a senha feita no Excel não passa para o .ods, nem a do .ods para o Excel. A aba vai protegida, mas sem senha, e o app avisa.</p>', 'De acordo?', []),
           ('V242-04', 'Colar texto com fórmula não colava nada', D, '<p>Ao copiar de outro programa um texto com fórmula, nada entrava na planilha. Está assim também na versão que está no ar. Agora cola, e a fórmula funciona.</p>', 'De acordo?', AD('colar')),
       ], 'aprovacao-vertice-v0.6.242.html')

pagina('v0.6.243', 'Salvar como .ods (0.8.39)', NUMS(4) + COMUM + '<p class="alerta"><b>Não testado:</b> LibreOffice mais novo que a versão 24.2 e Google Planilhas. Mandei o <code>Teste-libreoffice-v0.6.245.ods</code> para você abrir em um deles.</p>' + TESTES,
       [
           ('V243-01', 'Arquivo › Salvar como .ods', C, '<p>É o formato do LibreOffice, e o Google Planilhas também abre. Vão as contas, cores, bordas, filtros, formatação condicional, gráficos, imagens e comentários. Abri 31 planilhas de teste no LibreOffice e as contas deram igual.</p>', 'Está bom?', [('Antes', 'a-arquivo'), ('Depois', 'd-arquivo'), ('Salvo', 'd-ods-salvo')]),
           ('V243-02', 'O app avisa o que não vai igual', C, '<p>O .ods não guarda tudo o que o Excel guarda. Minigráfico não vai. Tabela dinâmica vai só com os valores e as cores. Quando isso acontece, aparece o aviso.</p><p class="alerta">Para mandar para quem usa Excel, continue com Salvar como Excel.</p>', 'De acordo?', [('O aviso', 'd-ods-aviso')]),
           ('V243-03', 'Abrir .ods traz mais coisas', C, '<p>Agora vêm os grupos de linhas, o filtro com as escolhas, os links, a cor da aba e os formatos com cor. Ainda não vêm as formas e o configurar página.</p>', 'Está bom?', [('Salvo em .ods e aberto de novo', 'd-ods-volta')]),
           ('V243-04', 'Gráfico de .ods sumia', D, '<p>Se o nome da aba tinha espaço, como "Vendas do ano", o gráfico não vinha. Agora vem.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.243.html')

pagina('v0.6.244', 'Funções do Microsoft 365 (0.8.40)', NUMS(6) + COMUM + EXCEL + TESTES,
       [
           ('V244-01', 'Resumo por fórmula: AGRUPARPOR e PIVOTAR', C, '<p>Fazem o que a tabela dinâmica faz, mas em uma fórmula que se atualiza sozinha. Exemplo: <code>=AGRUPARPOR(B2:B7;D2:D7;SOMA)</code> soma as caixas de cada fruta. PORCENTAGEMDE dá a parte de cada um no total.</p><p>No questionário eu chamei de PIVOTARPOR. <b>O nome certo no Excel em português é PIVOTAR.</b></p>', 'Está bom?', [('Antes: não calculava', 'a-contas365'), ('Depois', 'd-contas365')]),
           ('V244-02', 'Achar e trocar pedaços de texto: as funções REGEX', C, '<p>Por exemplo, tirar só o número do lote de "T12-A lote 7". São REGEXTEST, REGEXEXTRACT e REGEXREPLACE. No Excel em português elas ficam com esse nome mesmo.</p>', 'Está bom?', [('Exemplo', 'd-regex'), ('A lista ajuda a digitar', 'd-sugere')]),
           ('V244-03', 'Botão Financeira em Fórmulas', C, '<p>As funções de financiamento saíram de Mais Funções e ganharam um botão só delas, como no Excel.</p>', 'Está bom?', [('Antes', 'a-formulas'), ('Depois', 'd-formulas'), ('A lista', 'd-financeira'), ('No celular', 'dc-financeira')]),
           ('V244-04', 'IMAGEM mostra só a descrição', C, '<p>A função IMAGEM busca uma foto na internet. No Excel ela aparece. No Vértice, por segurança, aparece só a descrição.</p>', 'De acordo?', []),
           ('V244-T1', 'Atualizar 2 testes antigos', S, '<p>Dois testes conferem a lista de botões de Fórmulas. Entrou o botão Financeira e eles estranham. <b>O conserto é pôr "Financeira" nas duas listas; está pronto.</b> Não apliquei, porque teste antigo só muda com o seu aprovado.</p>', 'Posso atualizar esses 2 testes?', []),
           ('V244-S1', 'Sugestão: mostrar a foto da função IMAGEM', S, '<p class="sug">Posso liberar fotos da internet dentro do Vértice, só de endereços seguros (https). O ponto contra: o site dono da foto fica sabendo que alguém abriu a planilha. Se você não usa essa função, pode reprovar sem perda.</p>', 'Quer que eu faça na próxima etapa?', []),
       ], 'aprovacao-vertice-v0.6.244.html')

pagina('v0.6.245', 'Estabilidade e rapidez, parte 2 (0.8.41)', NUMS(5) + COMUM + '<p>Medi num quadro com 1.151 cartões e o processador 4 vezes mais lento, como num computador simples. Média de seis vezes; os números variam um pouco.</p>' + TESTES,
       [
           ('V245-01', 'Kanban grande mais leve', C, '<table class="med"><tr><th>Maior parada da tela</th><th>Antes</th><th>Depois</th></tr><tr><td>Arrastando</td><td>0,59 s</td><td>0,36 s</td></tr><tr><td>Ao soltar o cartão</td><td>0,75 s</td><td>0,29 s</td></tr><tr><td>Ao desfazer</td><td>0,88 s</td><td>0,50 s</td></tr></table><p>Antes, mover um cartão refazia todos os outros. Agora refaz só o que mudou.</p>', 'De acordo?', []),
           ('V245-02', 'Planilha gigante: inserir linha ficou igual', C, '<p class="alerta">Tentei deixar mais rápido inserir e excluir linha com 30 mil linhas, mas o ganho foi pequeno demais para contar. Continua como na v0.6.241.</p>', 'De acordo?', []),
           ('V245-03', 'Arrastar um cartão pintava de azul o texto dos outros', D, '<p>Agora nada fica marcado. A escrita dentro do cartão continua normal.</p>', 'De acordo?', AD('kanban')),
           ('V245-04', 'Depois de desfazer, os cartões pulavam', D, '<p>No Kanban, logo depois do Ctrl+Z, o primeiro clique fazia os cartões deslizarem de novo e os dois cliques não abriam a escrita. Agora abre de primeira.</p>', 'De acordo?', []),
           ('V245-05', 'A Caixa de Nome comia as primeiras letras', D, '<p>Quem digitava B8, Enter e já escrevia o número perdia o começo. Agora entra tudo.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.245.html')
