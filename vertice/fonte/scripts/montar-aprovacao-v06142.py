"""Vértice Docs — páginas de aprovação das v0.6.138 a v0.6.141 (0.7.2e Quebras e Colunas, 0.7.2f seções diferentes,
0.7.4a aba Desenvolvedor e Controles de Conteúdo, 0.7.4b Restringir Edição). Uma página por versão.
Uso: python3 scripts/montar-aprovacao-v06142.py <pasta com p138 p139 p140 p141> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.tab{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}.tab th,.tab td{border:1px solid #d8cfbd;padding:5px 8px;text-align:left;vertical-align:top}'
         '.tab th{background:#f3ecdc}.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}.acima{background:#fde7e4;font-weight:700}'
         '.pergunta{background:#e8f0fc;border-left:4px solid #2f6fd1;padding:8px 10px}.sug{background:#eef7ea;border-left:4px solid #3c8a3a;padding:8px 10px}</style>')


def foto(pasta, nome):
    im = Image.open(os.path.join(raiz, pasta, nome + '.png')).convert('RGB')
    if im.width > 1400: im = im.resize((im.width * 1400 // im.width, im.height * 1400 // im.width))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def pagina(versao, subtitulo, pasta, resumo, itens, arquivo):
    partes, grupo = [], None
    for cod, titulo, g, texto, pergunta, fotos in itens:
        if g != grupo:
            partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
        figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(pasta, k)}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>05/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


def nums(linhas, extra=''):
    t = '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Antes</th><th>Medido</th></tr>' + ''.join(
        f'<tr{" class=acima" if acima else ""}><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d, acima in linhas) + '</table>'
    return t + extra


A, B, C = 'A. O que entrou', 'B. Números, crítico e o que não deu para provar', 'C. Pergunta e sugestões'


pagina('v0.6.142', 'S1, S2 e a pergunta V141-04', 'p142',
       '<div class="nums"><span>teste novo 7/7 (na v0.6.141: 3/7)</span><span>Documento −10,7 KB (−6,9%)</span><span>937 regras</span><span>navegador 276/276</span><span>crítico: Nenhum bloqueio</span></div>'
       '<ul><li>O que você aprovou em 05/12: S1 (página da v0.6.141), S2 (página da v0.6.139) e a opção A da V141-04.</li>'
       '<li>Ramo <code>lote0732</code>, em cima da v0.6.141 publicada. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase.</li></ul>',
       [
           ('V142-01', 'S1: o que só alguns documentos usam carrega no uso', A,
            '<p>O motor de seções e colunas, os Controles de Conteúdo e a senha da proteção saíram do que baixa ao abrir um Documento. Eles vêm no primeiro uso (Colunas ou Quebras, um controle da aba Desenvolvedor, Restringir Edição) e funcionam igual. '
            'Documento que já tem seção ou coluna (como um Word com duas colunas) abre já com o motor, desenhado em colunas.</p>'
            '<p class="alerta">Ficou na abertura o pouco que a tela precisa já: desenhar um controle que veio no arquivo, a trava de "não pode ser excluído", ler se o documento está protegido e o Backspace que tira a quebra de seção.</p>',
            'Está bom?', [('Duas colunas depois da mudança (o motor baixou no uso)', 'depois-pc-claro-colunas')]),
           ('V142-02', 'S2: os campos do Configurar Página no celular', A,
            '<p>No celular, os campos de número ficam um por linha e mostram o número (182 px de largura; antes 23). Vale também para a janela Parágrafo, que usa a mesma grade.</p>',
            'Está bom?', [('Antes', 'antes-celular-claro-configurar'), ('Depois', 'depois-celular-claro-configurar'), ('Depois (escuro)', 'depois-celular-escuro-configurar')]),
           ('V142-03', 'V141-04 (opção A): o teste antigo do cabeçalho usa uma cópia sem proteção', A,
            '<p>A ficha da Cadeia continua abrindo protegida (como o Word). O teste "abrir e fechar o cabeçalho de um .docx do Word sem escrever" agora usa uma cópia dela sem a proteção, feita na hora (fora do projeto). As conferências do teste não mudaram. Resultado: 13 de 13.</p>',
            'Está bom?', []),
           ('V142-04', 'Números: meta, antes e medido', B,
            nums([('Parte do Documento (compactado)', 'menor', '154,7 KB (v0.6.141, no ar)', '<b>144,0 KB (−10,7 KB, −6,9%)</b>; eu tinha estimado 12 a 15 KB', False),
                  ('O que baixa ao abrir o app', '+2%', '756,6 KB', '757,2 KB (+0,08%)', False), ('Estilos CSS', '+2%', '59,5 KB', '59,6 KB (+0,1%)', False),
                  ('Testes', 'todos passam', '937 regras', '937 regras · testar-carga-secoes-doc 7/7 (3/7 na v0.6.141) · todas as suítes do Documento (cabeçalho 13/13) · navegador 276/276 · paginação 6/6 · ida e volta 55 · Word de fora 5/5 · auditorias: nenhuma lente piorou', False)]),
            'Aceita os números?', []),
           ('V142-05', 'Crítico (o que sobrou) e o que não deu para provar', B,
            '<p><b>Crítico (detalhes):</b> no celular a janela Configurar Página ficou mais comprida e rola (o Rodapé fica embaixo, rolando); a caixa do Tamanho do papel vai mais longe que os campos; "Tamanho do papel" quebra em duas linhas (já era assim).</p>'
            '<p><b>Não testado:</b> internet lenta de verdade (no primeiro uso de Colunas, de um controle e de Restringir Edição há uma espera curta para baixar).</p>',
            'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.142.html')
