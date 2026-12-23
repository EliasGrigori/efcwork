"""Vértice Docs — páginas de aprovação da v0.6.225 (etapa 0.8.22 "Soltar arquivos e abrir CSV"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06225.py <pasta com fotos/> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>22/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

A = 'A. Aprovado e escolhido por você em 22/12'
RES = ('<ul><li>Ramo <code>lote08220</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'
       '<li>A <b>v0.6.224 já está no ar</b> (commit <code>72e254a</code>).</li></ul>'
       '<p><b>Testes novos:</b> 12/12 no PC e 3/3 no celular (na v0.6.224 falhavam 11 e 1), mais 7 de regras do CSV. <b>Regressão:</b> 1.221 regras; navegador 63/63, 75/75 e 70/70 (as 4 falhas da última faixa são as conhecidas, do começo no meio da sequência); '
       '30 testes do app, da Planilha e do Documento ligados a abrir arquivos passaram, menos 1 conferência do testar-validade, que é do ambiente de teste. A lista inteira da Planilha, do Documento e do Quadro não foi repetida.</p>'
       '<p><b>Testes antigos trocados:</b> dois, que exigiam o aviso "Abrir Word chega..." e "é um PDF".</p>')
D = lambda n, a='Antes', d='Depois': [(a, n + '-antes'), (d, n + '-depois')]
pagina('v0.6.225', 'Soltar arquivos e abrir CSV (0.8.22)',
       '<div class="nums"><span>6 itens</span></div>' + RES,
       [
           ('V225-01', 'Soltar um Word em cima do app abre como documento novo (V224-S1)', A,
            '<p>Vale em qualquer tela, também com outro arquivo aberto. O original não muda. Um .doc antigo recebe um aviso dizendo para salvar como .docx.</p>', 'Está bom?', D('word') + D('sobre', 'Arrastando, antes', 'Arrastando, depois')),
           ('V225-02', 'Soltar um PDF abre a janela Importar PDF já com o arquivo (V224-S1)', A,
            '<p>O nome já vem preenchido. Falta só escolher a pasta e a validade. Com um arquivo aberto, você continua nele depois de guardar; nas outras telas, o app vai para Documentos externos.</p>', 'Está bom?', D('pdf')),
           ('V225-03', 'Soltar a foto de um papel vira PDF', A,
            '<p>JPG, PNG ou WEBP. A mesma janela mostra "a foto vira um PDF" antes de guardar.</p>', 'Está bom?', []),
           ('V225-04', 'Abrir CSV como planilha nova', A,
            '<p>Soltando o arquivo ou pelo botão Abrir do Excel. A janela mostra a prévia e já acha o separador, os acentos e o jeito dos números; dá para trocar. '
            'Ficam como texto, sem perder nada: códigos com zero na frente (001), números com mais de 15 dígitos e lotes que o Excel costuma estragar (10-2, 2E10).</p>'
            '<p><b>Limites:</b> até 20 MB e 1 milhão de células preenchidas. Data sem ano (22/12) também fica como texto.</p>', 'Está bom?', D('csv') + [('Planilha aberta', 'csv-aberto-depois')]),
           ('V225-05', 'Soltar vários arquivos de uma vez', A,
            '<p>Até 20 por vez. Abre um depois do outro, com o aviso "1 de 3" em cima. Cancelar pula só aquele; "Parar aqui" encerra a fila. O que o Vértice não abre fica de fora, com aviso.</p>', 'Está bom?', [('Depois', 'fila-depois')]),
           ('V225-06', 'Área de soltar na janela Importar PDF', A,
            '<p>No lugar do campo simples do navegador. Vale também em Renovar e Trocar pela versão nova.</p>', 'Está bom?', D('area') + D('cel-area', 'Celular, antes', 'Celular, depois')),
       ], 'aprovacao-vertice-v0.6.225.html')
