"""Vértice Docs — páginas de aprovação da v0.6.250 a v0.6.253 (Documento ligado à Planilha; planilha gigante parte 2; senha nos formatos que faltam; quadro mais leve).
Uso: python3 scripts/montar-aprovacao-v06253.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>25/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
COMUM = ('<ul><li>Ramo <code>lote08460</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. <b>Nada do Cwork mudou.</b></li>'
         '<li>As quatro versões (v0.6.250 a v0.6.253) são uma entrega só e vão ao ar juntas.</li></ul>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D, E = 'O que mudou', 'Defeitos que achei e consertei', 'Decisão que tomei'
TAB = lambda l: '<table class="med"><tr><th>Maior parada da tela</th><th>Antes</th><th>Depois</th></tr>' + ''.join(f'<tr><td>{a}</td><td>{b}</td><td>{c}</td></tr>' for a, b, c in l) + '</table>'

pagina('v0.6.250', 'Documento ligado à Planilha (0.8.46)', NUMS(6) + COMUM + '<p class="alerta"><b>Não testado:</b> abrir no Word de verdade. Mandei o <code>Teste-word-ligado-v0.6.253.docx</code> para você abrir nele.</p>' + TESTES,
       [
           ('V250-01', 'A tabela se atualiza quando a planilha muda', C, '<p>Ao pôr uma planilha no documento, já vem marcado "Ligar à planilha". Quando ela muda, uma barra avisa no documento e um clique atualiza. Linha nova na planilha entra junto. Ctrl+Z desfaz.</p>', 'Está bom?', [('Antes: entrava parada', 'a-lig-inserir'), ('Depois', 'd-lig-inserir'), ('A planilha mudou', 'd-lig-barra'), ('Atualizado', 'd-lig-atualizado'), ('No celular', 'dc-lig-barra')]),
           ('V250-02', 'O gráfico da planilha também', C, '<p>Na mesma janela, escolha Gráfico. Ele entra no documento e se atualiza junto com a tabela.</p><p><b>Limite:</b> os gráficos novos (Cascata, Funil, Histograma e outros) ainda não vão para o documento. Para uma linha nova entrar no gráfico, ela precisa estar na área que o gráfico usa na planilha.</p>', 'Está bom?', [('Escolher o gráfico', 'd-lig-grafico')]),
           ('V250-03', 'Ligações com Planilhas', C, '<p>Fica em Inserir › Tabela. Mostra cada ligação, abre a planilha e tira a ligação.</p><p><b>Limite:</b> só liga com Planilha do Vértice que está neste aparelho. O que você escrever à mão dentro da tabela ligada some ao atualizar.</p>', 'Está bom?', [('A janela', 'd-lig-janela')]),
           ('V250-04', 'Avisar antes de mudar', E, '<p>O documento pergunta antes de atualizar, para um relatório antigo não mudar sozinho. Em cada ligação dá para trocar por "Atualizar sozinha".</p>', 'De acordo em perguntar primeiro?', []),
           ('V250-05', 'Gráfico que não se redesenhava', D, '<p class="alerta">Está assim na versão no ar.</p><p>No Documento, trocar um valor do gráfico por outro do mesmo tamanho (120 por 200) não mudava o desenho na tela.</p>', 'De acordo?', []),
           ('V250-06', 'Descrição da tabela fora do lugar', D, '<p>O Texto Alternativo da tabela era gravado fora da ordem que o Word pede. Agora vai no lugar certo.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.250.html')

pagina('v0.6.251', 'Planilha gigante, parte 2 (0.8.47)', NUMS(4) + COMUM + '<p>Medi numa planilha de 25 mil linhas e 300 mil células, com o processador 4 vezes mais lento, como num computador simples.</p>' + TESTES,
       [
           ('V251-01', 'Colar, ordenar e excluir células sem travar', C, TAB(N['med']) + '<p>O trabalho é feito aos poucos, e a barra de baixo mostra "Colando…" ou "Ordenando…". Você pode rolar a planilha enquanto isso. Vale também para recortar e colar e para a ordem pelo menu do filtro.</p>', 'Está bom?', [('Ordenando', 'd-ordenando'), ('Colando', 'd-colando'), ('No celular', 'dc-colando')]),
           ('V251-02', 'Desfazer na hora', C, '<p>O Vértice guarda como a planilha estava nos três últimos passos grandes. Por isso o Ctrl+Z deles não refaz as contas.</p><p><b>Custo:</b> usa mais memória, uns 40 MB por passo numa planilha desse tamanho. Em aparelho com pouca memória, guarda um passo só.</p>', 'De acordo?', []),
           ('V251-03', 'Digitar no meio não perde nada', C, '<p>Se você digitar ou clicar antes de terminar, o Vértice termina na hora e o que você digitou entra no lugar certo. Nesse caso, a tela pode parar pelo que faltava.</p>', 'De acordo?', []),
           ('V251-04', 'O que ainda para a tela', C, '<p><b>Copiar</b> 50 mil células ainda para uns 0,9 s num computador simples. Apagar, preencher e remover duplicados em muita célula continuam de uma vez.</p>', 'De acordo em deixar assim por enquanto?', []),
       ], 'aprovacao-vertice-v0.6.251.html')

pagina('v0.6.252', 'Senha nos formatos que faltam (0.8.48)', NUMS(5) + COMUM + '<p class="alerta"><b>Não testado:</b> arquivos com senha feitos no seu Excel e no seu Word. Testei com arquivos do LibreOffice e com arquivos públicos feitos no Office.</p>' + TESTES,
       [
           ('V252-01', 'Abrir .xls, .doc e .ods com senha', C, '<p>Antes, o Vértice pedia para tirar a senha no outro programa. Agora pergunta a senha, como já fazia com .xlsx e .docx.</p><p><b>Limite:</b> Salvar com Senha continua só em Excel (.xlsx) e Word (.docx). Arquivo do Office 95 não abre.</p>', 'Está bom?', [('Excel antigo, antes', 'a-xls'), ('Depois', 'd-xls'), ('LibreOffice, antes', 'a-ods'), ('Depois', 'd-ods'), ('Word antigo, antes', 'a-doc-senha'), ('Depois', 'd-doc-senha'), ('No celular', 'dc-senha')]),
           ('V252-02', 'O Word antigo (.doc) abre', C, '<p>O Vértice não abria .doc de jeito nenhum. Para abrir com senha, precisei fazer isso primeiro. Vêm o texto, a letra, as listas, as tabelas, as imagens, o cabeçalho e o rodapé.</p><p><b>Limite:</b> não vêm notas, comentários, caixas de texto nem desenhos soltos. O aviso diz o que faltou.</p><p>Comparei 128 arquivos .doc com o LibreOffice: 120 saíram com o texto idêntico.</p>', 'Está bom?', AD('doc')),
           ('V252-03', 'Senha no Comparar e na Mala Direta', C, '<p>Também no Ver Lado a Lado e no Texto de Arquivo. Com dois arquivos, pergunta uma senha de cada vez, com o nome do arquivo.</p><p>A Mala Direta passou a aceitar .xls e .ods.</p>', 'Está bom?', [('Comparar', 'd-comparar'), ('Mala Direta', 'd-mala')]),
           ('V252-04', 'Excel antigo só protegido abre direto', C, '<p>Um .xls com a pasta protegida, mas sem senha para abrir, era recusado como se tivesse senha. Agora abre sem perguntar.</p>', 'De acordo?', []),
           ('V252-05', 'Planilha dentro de planilha', D, '<p>Um .xls com outra planilha dentro podia abrir a de dentro no lugar da dele.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.252.html')

pagina('v0.6.253', 'Quadro mais leve (0.8.49)', NUMS(2) + COMUM + '<p>Medi num Kanban com 1.151 cartões, com o processador 4 vezes mais lento.</p>' + TESTES,
       [
           ('V253-01', 'Kanban com mais de mil cartões', C, TAB(N['kan']) + '<p><b>Soltar e desfazer melhoraram pouco.</b> O ganho maior foi em escolher, arrastar, escrever e criar.</p><p>O visual é o mesmo. Num quadro com menos de 150 cartões, nada muda.</p>', 'Está bom?', [('No computador', 'd-kanban'), ('No celular', 'dc-kanban')]),
           ('V253-02', 'A barra de rolar pode mudar um pouco', C, '<p>Os cartões fora da tela só são desenhados quando aparecem. Antes disso, a altura deles é calculada pelo texto, então a barra de rolar pode mexer um pouco no caminho.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.253.html')
