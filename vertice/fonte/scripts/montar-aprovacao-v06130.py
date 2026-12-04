"""Vértice Docs — página de aprovação da v0.6.130 (0.7.2d).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav> <tempos>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV, TEMPOS = sys.argv[3:8]
VERSAO = 'v0.6.130'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC, GD = "A. v0.6.130 (0.7.2d): Marca d'água", 'B. Decisões, o que veio junto e o crítico', 'C. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V130-01', "Marca D'água: textos prontos e Remover", GA,
     '<p>Entra a aba <b>Design</b>, como no Word 365, com o grupo <b>Plano de Fundo da Página</b> e o botão <b>Marca D\'água</b>. O menu tem:</p><ul>'
     '<li><b>Controle de qualidade:</b> CÓPIA NÃO CONTROLADA, OBSOLETO, RASCUNHO, CONFIDENCIAL e MODELO;</li>'
     '<li><b>Do Word:</b> NÃO COPIAR, URGENTE e EXEMPLO (CONFIDENCIAL e RASCUNHO já estão no grupo de cima, então não se repetem);</li>'
     '<li><b>Marca D\'água Personalizada…</b> e <b>Remover Marca D\'água</b>.</li></ul>'
     '<p>Os textos prontos saem como no Word: na diagonal, em cinza-claro e semitransparentes, no meio de todas as folhas e atrás do texto. A marca fica no cabeçalho, como o Word guarda: sai igual no Imprimir, no Word salvo e no LibreOffice. Escrever no cabeçalho, trocar o modelo do cabeçalho ou os números <b>não</b> apaga a marca.</p>',
     'Está bom?',
     [('Antes (v0.6.129): sem a aba Design', 'antes-pc-claro-aba'), ('Depois: a aba Design', 'depois-pc-claro-aba'), ('O menu (escuro)', 'depois-pc-escuro-menu'), ('CÓPIA NÃO CONTROLADA na folha', 'depois-pc-claro-copia'), ('Celular: o menu', 'depois-celular-claro-menu'), ('Celular escuro: a folha', 'depois-celular-escuro-copia')], 'par'),
    ('V130-02', "Marca D'água Personalizada: texto e imagem", GA,
     '<p>A janela, como a do Word, tem três opções: <b>Sem marca</b>, <b>Imagem</b> e <b>Texto</b>.</p><ul>'
     '<li><b>Texto:</b> o texto é livre, com os prontos como sugestão. Também dá para escolher a fonte, o tamanho (Automático ou um número), a cor (5 opções), se fica semitransparente e se vai na diagonal ou na horizontal.</li>'
     '<li><b>Imagem:</b> por exemplo o logotipo da fazenda, em PNG ou JPEG. Tem escala (Automático, 50% a 500%) e <b>Desbotar</b>. Imagem com mais de 1600 px é reduzida, para o Word não ficar pesado.</li></ul>'
     '<p>Com Primeira Página Diferente ou Pares e Ímpares ligado, a marca vai para a capa e para as páginas pares também.</p>',
     'Está bom?',
     [('A janela: Texto', 'depois-pc-claro-janela-texto'), ('A janela: Imagem', 'depois-pc-escuro-janela-imagem'), ('A imagem desbotada na folha', 'depois-pc-claro-imagem'), ('OBSOLETO vermelho na horizontal, folha 2', 'depois-pc-claro-folhas-2'), ('Celular: a janela', 'depois-celular-claro-janela-texto'), ('Celular escuro: a imagem', 'depois-celular-escuro-janela-imagem')], 'par'),
    ('V130-03', 'Decisões e o que veio junto (precisa do seu aprovado)', GC,
     '<ol><li><b>Lugar do botão:</b> pus numa aba nova, <b>Design</b>, como no Word 365. Antes não havia essa aba. Se preferir, ele pode ir para a aba Layout.</li>'
     '<li><b>Remover Cabeçalho mantém a marca d\'água</b>: o cabeçalho fica vazio, só com ela, como no Word. Antes, remover o cabeçalho apagaria a marca junto.</li>'
     '<li><b>As janelas Formatar Números de Página e Marca D\'água agora carregam só quando abrem</b>, para o Documento não passar de +2%. Elas abrem igual.</li></ol>',
     'Aprova os três?', [], ''),
    ('V130-04', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (um agente novo, que viu só os prints) fez 2 rodadas.</p>'
     '<p><b>Rodada 1:</b> 1 Importante. No celular, o ícone (folha com risco) parecia "editar". O ícone mudou para uma folha com uma gota d\'água. Na mesma rodada, consertei a seta do campo Texto, o alinhamento das cores e da imagem, o preto que sumia no escuro e o print da folha 2.</p>'
     '<p><b>Rodada 2:</b> <b>nada acima de Detalhe</b>. Os 3 Detalhes também foram consertados: alinhamento, cores numa linha só no celular e rótulos com o mesmo peso.</p>'
     '<p>Ficam como estão, porque são regra do app inteiro:</p><ul>'
     '<li>no celular, o botão é só o ícone (o nome aparece ao segurar);</li>'
     '<li>o nome do grupo fica à esquerda quando o grupo tem um botão só;</li>'
     '<li>o botão fica aceso logo depois de fechar o menu no celular.</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V130-05', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.129)</th><th>Medido</th></tr>'
     '<tr><td>Pôr a marca d\'água (texto pronto)</td><td>&lt; 100 ms</td><td>não existia</td><td>__TEMPOS__</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0</td></tr>'
     '<tr><td>O que baixa ao abrir o app (compactado)</td><td>+2%</td><td>732,0 KB</td><td>733,3 KB (+0,18%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>54,3 KB</td><td>54,6 KB (+0,58%)</td></tr>'
     '<tr><td>Parte do Documento (o que baixa ao abrir um Documento)</td><td>+2%</td><td>117,9 KB</td><td>120,2 KB (+1,92%)</td></tr>'
     '<tr><td>Edição do cabeçalho (só ao usar)</td><td>—</td><td>4,0 KB</td><td>6,1 KB</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>883 regras · 276 + 225 navegador</td><td>__TESTES__</td></tr></table>'
     '<p><b>Nada acima da meta</b>, mas a parte do Documento ficou perto do limite (+1,92%). <b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="obs">O arquivo app-*.js sozinho caiu de 462,9 para 440,3 KB. Não é ganho de verdade: com a janela carregando só quando abre, um pedaço comum saiu do app para um arquivo à parte que também baixa ao abrir. Por isso a tabela compara o total que baixa ao abrir.</p>'
     '<p class="obs"><b>MEDIDO:</b> tempos no Chrome; Word salvo (a forma PowerPlusWaterMarkObject ou WordPictureWatermark no cabeçalho, a imagem em word/media com a ligação nos rels); PDF do LibreOffice com a marca no meio de cada folha; um .docx com a marca d\'água do Word abre com ela. <b>SIMULADO:</b> o celular (Chrome em 390 px com toque).</p>',
     'Aceita os números?', [], ''),
    ('V130-06', 'O que não deu para provar e o que vem', GD,
     '<ul><li><b>Não testado:</b> Word de verdade (o arquivo segue o formato do Word, mas não abri no Word), aba do Cwork e Android de verdade.</li>'
     '<li><b>Limites:</b><ul>'
     '<li>a letra da marca na tela é aproximada: o Word estica o texto para encher a forma; aqui é parecido, não idêntico;</li>'
     '<li>ao trocar ou remover a imagem, a imagem antiga fica dentro do arquivo do Word, sem aparecer;</li>'
     '<li>o menu não marca qual marca está aplicada (o Word também não).</li></ul></li></ul>'
     '<p><b>Próximas (as três etapas que você autorizou acabam aqui):</b> esperar seu aprovado da v0.6.128, v0.6.129 e v0.6.130 e o "pode publicar". Depois sigo para a 0.7.3, quando você disser.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Marca d\'água 13/13 (antes 1/13)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>nada acima da meta</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.130 (0.7.2d): Marca d\'água, com os textos de controle de qualidade, os do Word e imagem.</li>'
    '<li>Para decidir: V130-03 (lugar do botão e dois que vieram junto).</li>'
    '<li>Ramo em cima da v0.6.129. Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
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
       .replace('{{SUBTITULO}}', "0.7.2d: Marca d'água").replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
