"""Vértice Docs — páginas de aprovação da v0.6.287 a v0.6.289 (três juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06289.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>27/12/2026 · ').replace('nada vai ao GitHub antes da sua aprovação', 'já publicada, como você pediu em 27/12'))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
COMUM = ('<ul><li><b>Já está no ar</b>, como você pediu em 27/12. Se reprovar algo, eu corrijo na próxima versão.</li>'
         '<li>As três versões (v0.6.287 a v0.6.289) foram juntas. O Cwork não mudou. <b>Nada a configurar no Firebase.</b></li></ul>')
TESTES = '<p><b>Testes das três juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D = 'O que mudou', 'Defeitos achados e consertados'
AR = '<p class="alerta">Estava assim na versão que estava no ar.</p>'


pagina('v0.6.287', 'Digitar depressa em aparelho lento (0.8.83)', NUMS(1) + COMUM + TESTES,
       [
           ('V287-01', 'Nenhuma letra se perde', D, AR + '<p>Num aparelho lento, digitar mais de 40 letras sem pausa podia dar erro e perder uma letra na célula. A cada letra o Vértice redesenhava a tela uma vez a mais do que precisava.</p><p>Agora não redesenha à toa. Testado com o processador 6 vezes mais lento, na conta, na célula, na busca, no documento e no post-it.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.287.html')

pagina('v0.6.288', 'Nova Janela nos três editores (0.8.84)', NUMS(6) + COMUM + TESTES,
       [
           ('V288-01', 'Duas janelas do mesmo arquivo, e as duas valem', C, '<p>Em Exibir › Nova Janela. Antes só existia no Documento. Agora também na Planilha e no Quadro.</p><p>Clique ou digite em qualquer uma: ela passa a editar na hora e a outra acompanha. O que você digita durante a troca não se perde.</p>', 'Está bom?', AD('janelas', 'Antes: duas abas, uma só para ver', 'Agora: digitei na segunda e a primeira mostra')),
           ('V288-02', 'O Desfazer é um só', C, '<p>Na Planilha e no Quadro, Ctrl+Z numa janela desfaz também o que foi feito na outra, como no Excel.</p><p><b>Limite:</b> no Documento, cada troca de janela recomeça o Desfazer.</p>', 'Está bom?', []),
           ('V288-03', 'Copiar numa janela e colar na outra', C, '<p>Na Planilha vão as contas e os formatos, também ao recortar.</p>', 'Está bom?', []),
           ('V288-04', 'Botões na faixa', C, '<p>Nova Janela, Organizar Tudo e Alternar Janelas, no grupo Janela. Na Planilha, os botões "Do Vértice" ficaram menores para caber tudo com o nome.</p>', 'Está bom?', AD('faixa', 'Planilha, antes', 'Planilha, agora') + [('Quadro, agora', 'd-faixaq')]),
           ('V288-05', 'Recortar contas deixava o resultado errado', D, AR + '<p><b>É o mais importante:</b> ao recortar um pedaço com contas que usam células do próprio pedaço, elas continuavam olhando para o lugar antigo e davam 0. No exemplo, 5 × 2 dava 0.</p><p>Agora acompanham, também para outra aba. O defeito é antigo: se você já recortou contas assim, vale conferir essas planilhas.</p>', 'De acordo?', AD('recortar')),
           ('V288-06', 'Gráfico colado em outro quadro virava texto', D, AR + '<p>O Grok tinha visto e eu não tinha conseguido repetir. Acontecia com dois quadros abertos em abas diferentes.</p>', 'De acordo?', AD('grafico')),
       ], 'aprovacao-vertice-v0.6.288.html')

pagina('v0.6.289', 'Revisão geral de defeitos (0.8.85)', NUMS(4) + COMUM + TESTES,
       [
           ('V289-01', 'Três janelas do mesmo arquivo', D, AR + '<p>Fechar a que editava deixava as outras duas editando juntas, e aparecia aviso de conflito. Agora só uma assume.</p>', 'De acordo?', []),
           ('V289-02', 'Teclado preso depois de imprimir', D, AR + '<p>Depois de imprimir ou cancelar, Esc e Ctrl+Z não funcionavam até dar um clique. Agora funcionam direto.</p>', 'De acordo?', []),
           ('V289-03', 'O cursor voltava para o começo do documento', D, AR + '<p>Acontecia quando o texto mudava pela outra janela. Agora fica onde estava.</p>', 'De acordo?', []),
           ('V289-04', 'A janela Abrir arquivo ficava aberta', D, AR + '<p>Ao trocar de tela sem fechar, ela aparecia por cima da tela seguinte.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.289.html')
