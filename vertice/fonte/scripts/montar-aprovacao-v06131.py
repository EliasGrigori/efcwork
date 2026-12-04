"""Vértice Docs — página de aprovação da v0.6.131 (0.7.3a).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav> <tempos>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV, TEMPOS = sys.argv[3:8]
VERSAO = 'v0.6.131'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC, GD = 'A. v0.6.131 (0.7.3a): Imagens no texto', 'B. O que veio junto e o crítico', 'C. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V131-01', 'Inserir › Imagens', GA,
     '<p>A aba Inserir ganhou o grupo <b>Ilustrações</b>, com o botão <b>Imagens</b>. Ele abre o seletor do aparelho para escolher uma foto ou um desenho em PNG, JPG, WebP ou GIF.</p>'
     '<p>A imagem entra no lugar do cursor, <b>alinhada com o texto</b>, como no Word. Ela vem no tamanho dela e encolhe se for mais larga que o texto. Foto grande, como a do celular, é reduzida para no máximo 1600 px, para o documento não ficar pesado: uma foto de 4000 px ficou com 363 KB.</p>'
     '<p>A imagem sai igual no Imprimir, no Word salvo e no LibreOffice. Delete apaga e Ctrl+Z traz de volta.</p>',
     'Está bom?',
     [('Antes (v0.6.130): a aba Inserir', 'antes-pc-claro-inserir'), ('Depois: Ilustrações › Imagens', 'depois-pc-claro-inserir'), ('Celular: o botão Imagens', 'depois-celular-claro-inserir'), ('Celular escuro: a imagem menor no texto', 'depois-celular-escuro-menor')], 'par'),
    ('V131-02', 'Formato da Imagem: alças, tamanho, Texto Alternativo, Alterar e Redefinir', GA,
     '<p>Ao clicar na imagem, ela ganha um contorno e <b>4 alças</b> nos cantos. Arrastar uma alça muda o tamanho mantendo a proporção. No celular, cada alça tem 44 px de toque.</p>'
     '<p>Aparece também a aba <b>Formato da Imagem</b>, com três grupos:</p><ul>'
     '<li><b>Ajustar:</b> Alterar Imagem (troca a figura e mantém a largura) e Redefinir Imagem e Tamanho (volta ao tamanho da figura);</li>'
     '<li><b>Acessibilidade:</b> Texto Alternativo (a descrição para quem usa leitor de tela, ou "decorativa");</li>'
     '<li><b>Tamanho:</b> Altura e Largura em cm, com a proporção travada, como no Word.</li></ul>'
     '<p>Como no Word, clicar na imagem mostra a aba, mas não troca para ela sozinho.</p>',
     'Está bom?',
     [('A imagem selecionada e a aba', 'depois-pc-claro-selecionada'), ('No escuro', 'depois-pc-escuro-selecionada'), ('Texto Alternativo', 'depois-pc-claro-texto-alt'), ('Menor, entre o texto e a legenda', 'depois-pc-claro-menor'), ('Celular: selecionada', 'depois-celular-claro-selecionada'), ('Celular: Texto Alternativo', 'depois-celular-escuro-texto-alt')], 'par'),
    ('V131-03', 'Veio junto (precisa do seu aprovado)', GC,
     '<ol><li><b>D-96: a Marca d\'água com aspas quebrava o arquivo do Word.</b> O texto da Personalizada vai dentro de um atributo do XML. Um texto com aspas, como USO "INTERNO", deixava o arquivo inválido. Achei ao escrever o teste das imagens, que usam o mesmo tipo de texto. Agora a aspa é guardada certa, e o teste da marca d\'água ganhou essa conferência. A v0.6.130, que está no ar, tem esse defeito.</li></ol>',
     'Aprova?', [], ''),
    ('V131-04', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez 2 rodadas.</p>'
     '<p><b>Rodada 1:</b> 2 Importantes, os dois resolvidos.</p><ul>'
     '<li>No escuro, o contorno e as alças eram dourado claro sobre a folha branca. Agora são dourado escuro nos dois temas, e as alças do PC ficaram maiores.</li>'
     '<li>A área de toque das alças no celular não aparecia no print. O teste automático mede 44 px.</li></ul>'
     '<p><b>Rodada 2:</b> <b>nada acima de Detalhe</b>. Ficaram:</p><ul>'
     '<li>no celular, as alças de cima encostam na linha de texto de cima;</li>'
     '<li>no escuro, a caixinha "Marcar como decorativa" é branca, a caixa padrão do navegador;</li>'
     '<li>os ícones de Alterar e de Redefinir são parecidos (no celular sem nome; o nome aparece ao segurar);</li>'
     '<li>regras do app inteiro: a cor da aba contextual, as setinhas dos campos e a altura da faixa.</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V131-05', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.130)</th><th>Medido</th></tr>'
     '<tr><td>Inserir uma imagem (escolhida até aparecer selecionada)</td><td>&lt; 200 ms</td><td>não existia</td><td>__TEMPOS__</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0</td></tr>'
     '<tr><td>O que baixa ao abrir o app (compactado)</td><td>+2%</td><td>733,3 KB</td><td>733,9 KB (+0,08%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>54,6 KB</td><td>54,9 KB (+0,44%)</td></tr>'
     '<tr><td>Parte do Documento (o que baixa ao abrir um Documento)</td><td>+2%</td><td>120,2 KB</td><td>122,3 KB (+1,75%)</td></tr>'
     '<tr><td>Ler e montar a imagem (só ao inserir)</td><td>—</td><td>—</td><td>2,2 KB</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>888 regras · 276 + 238 navegador</td><td>__TESTES__</td></tr></table>'
     '<p><b>Nada acima da meta.</b> <b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="obs"><b>MEDIDO:</b> tempos no Chrome. O tempo de inserir inclui ler e reduzir a foto; a meta é 200 ms porque é um passo com arquivo. No Word salvo (python-docx), a imagem tem o tamanho da tela, a descrição e o arquivo em word/media; o PDF do LibreOffice traz a imagem. <b>SIMULADO:</b> o celular (Chrome em 390 px com toque).</p>',
     'Aceita os números?', [], ''),
    ('V131-06', 'O que não deu para provar e o que vem', GD,
     '<ul><li><b>Não testado:</b> Word de verdade, a aba do Cwork, Android de verdade (o arrasto das alças com o dedo) e a câmera do celular como origem da foto.</li>'
     '<li><b>Limites:</b><ul>'
     '<li>imagem no cabeçalho ainda não;</li>'
     '<li>colar uma imagem (Ctrl+V) ou arrastar um arquivo para a folha ainda não;</li>'
     '<li>a imagem trocada ou apagada fica dentro do arquivo do Word, sem aparecer;</li>'
     '<li>imagem flutuante (atrás ou na frente do texto) chega na 0.7.3c.</li></ul></li></ul>'
     '<p><b>Próxima:</b> 0.7.3b: Símbolo, Data e Hora, espaço e hífen não separáveis e Linha de Assinatura. Sigo depois do seu aprovado, ou já, se você preferir.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Imagens 14/14 (antes 1/14)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>nada acima da meta</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.131 (0.7.3a): Inserir › Imagens e a aba Formato da Imagem.</li>'
    '<li>Para decidir: V131-03 (o conserto da aspa na marca d\'água).</li>'
    '<li>Ramo em cima da v0.6.130 publicada. Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
)
partes, grupo = [], None
for cod, titulo, g, texto, pergunta, fotos, estilo in ITENS:
    if g != grupo:
        partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
    figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(k)}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
    fotos_html = f'<div class="fotos {estilo}">{figs}</div>' if fotos else ''
    q = f'<p class="q">{html.escape(pergunta)}</p>' if pergunta else ''
    partes.append(f'''<article class="item" data-cod="{cod}" data-titulo="{html.escape(titulo)}">
  <div class="cab"><b class="cod">{cod}</b><h3>{html.escape(titulo)}</h3></div>
  <div class="txt">{texto}{q}</div>
  {fotos_html}
  <div class="resp">
    <label class="op sim"><input type="radio" name="{cod}" value="APROVADO">Aprovado</label>
    <label class="op nao"><input type="radio" name="{cod}" value="REPROVADO">Reprovado</label>
    <textarea placeholder="Comentário (opcional)" aria-label="Comentário {cod}"></textarea>
  </div>
</article>''')
extra = ('<style>.tab{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}.tab th,.tab td{border:1px solid #d8cfbd;padding:5px 8px;text-align:left;vertical-align:top}'
         '.tab th{background:#f3ecdc}.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}</style>')
modelo = open('scripts/aprovacao.modelo.html', encoding='utf-8').read()
out = (modelo.replace('{{ITENS}}', (extra + '\n'.join(partes)).replace('__TESTES__', TESTES).replace('__AUDITORIA__', AUDITORIA).replace('__TEMPOS__', TEMPOS)).replace('{{RESUMO}}', resumo.replace('__REGRAS__', REGRAS).replace('__NAV__', NAV)).replace('{{VERSAO}}', VERSAO)
       .replace('{{SUBTITULO}}', '0.7.3a: Imagens no texto').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
