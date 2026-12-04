"""Vértice Docs — página de aprovação da v0.6.132 (0.7.3b).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav> <tempos>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV, TEMPOS = sys.argv[3:8]
VERSAO = 'v0.6.132'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC, GD = 'A. v0.6.132 (0.7.3b): Símbolo, Data e Hora e Linha de Assinatura', 'B. O crítico', 'C. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V132-01', 'Inserir › Símbolo e os caracteres especiais', GA,
     '<p>A aba Inserir ganhou o grupo <b>Símbolos</b>. O botão <b>Símbolo</b> abre uma galeria com os 20 mais usados: °, ±, ≤, ≥, ≠, ×, µ, ², ‰, ✓, → e outros.</p>'
     '<p>Em <b>Mais Símbolos…</b> fica a janela do Word, com duas partes:</p><ul>'
     '<li><b>categorias:</b> Unidades e medidas, Matemática, Setas, Marcadores e caixas, Moedas, Letras gregas e Pontuação;</li>'
     '<li><b>Caracteres Especiais:</b> travessão, meia-risca, hífen não separável, hífen opcional, espaço não separável e outros.</li></ul>'
     '<p>Embaixo aparece o nome do símbolo escolhido. A janela fica aberta para inserir vários.</p>'
     '<p>Atalhos do Word: <b>Ctrl+Shift+Espaço</b> põe o espaço não separável e <b>Ctrl+Shift+-</b> o hífen não separável, como em "POP‑007". No Word salvo, eles viram os elementos próprios do Word e voltam iguais ao abrir.</p>',
     'Está bom?',
     [('Antes (v0.6.131): a aba Inserir', 'antes-pc-claro-inserir'), ('Depois: Texto e Símbolos', 'depois-pc-claro-inserir'), ('A galeria', 'depois-pc-claro-galeria'), ('Mais Símbolos: Setas', 'depois-pc-escuro-janela-simbolo'), ('Caracteres Especiais', 'depois-pc-claro-janela-especiais'), ('Celular: Caracteres Especiais', 'depois-celular-claro-janela-especiais')], 'par'),
    ('V132-02', 'Data e Hora e Linha de Assinatura', GA,
     '<p><b>Data e Hora</b> mostra 14 formatos com a data e a hora de agora, como "4 de dezembro de 2026", "04/12/2026", "sexta-feira, ..." e "15:12".</p><ul>'
     '<li>Sem marcar nada, entra como texto.</li>'
     '<li>Com <b>Atualizar automaticamente</b>, entra como o campo DATE do Word, que o Word atualiza ao abrir e imprimir.</li></ul>'
     '<p><b>Linha de Assinatura</b> pede quem assina, o cargo e o e-mail. A linha entra no texto como uma figura com o X, a linha, o nome em negrito e o cargo. Ela segue as regras de imagem: dá para mudar o tamanho e ver o Texto Alternativo.</p>',
     'Está bom?',
     [('Data e Hora', 'depois-pc-claro-janela-data'), ('Linha de Assinatura', 'depois-pc-escuro-janela-assinatura'), ('O resultado na folha', 'depois-pc-claro-folha'), ('Celular: Data e Hora', 'depois-celular-escuro-janela-data'), ('Celular: a folha', 'depois-celular-claro-folha'), ('Celular: Linha de Assinatura', 'depois-celular-claro-janela-assinatura')], 'par'),
    ('V132-03', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez 3 rodadas. Todos os Importantes foram resolvidos:</p><ul>'
     '<li>o nome do símbolo escolhido, que mostrava só a categoria;</li>'
     '<li>os formatos com hora, que ficavam escondidos no fim da lista cortada;</li>'
     '<li>no celular, a lista cortada no meio;</li>'
     '<li>no celular, o Inserir que sumia embaixo da lista. Agora as listas rolam por dentro e Inserir, OK e "Atualizar automaticamente" ficam sempre à vista.</li></ul>'
     '<p>Também ajustei: a linha de assinatura agora começa na margem, e o espaço não separável não aparece mais com o ° (parecia o grau).</p>'
     '<p>Na 3ª rodada, <b>nada acima de Detalhe</b>. Ficaram:</p><ul>'
     '<li>o desenho de espaço fica baixo no quadrinho;</li>'
     '<li>no celular, os formatos com hora só aparecem rolando a lista;</li>'
     '<li>², ³ e ™ são menores na galeria, porque é o tamanho da letra;</li>'
     '<li>a seta da lista e a caixinha de marcar são as do app inteiro.</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V132-04', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.131)</th><th>Medido</th></tr>'
     '<tr><td>Pôr um símbolo da galeria</td><td>&lt; 100 ms</td><td>não existia</td><td>__TEMPOS__</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0</td></tr>'
     '<tr><td>O que baixa ao abrir o app (compactado)</td><td>+2%</td><td>733,9 KB</td><td>737,0 KB (+0,42%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>54,9 KB</td><td>55,3 KB (+0,76%)</td></tr>'
     '<tr><td>Parte do Documento (o que baixa ao abrir um Documento)</td><td>+2%</td><td>122,3 KB</td><td>122,8 KB (+0,47%)</td></tr>'
     '<tr><td>As três janelas (só quando abrem)</td><td>—</td><td>—</td><td>cerca de 4 KB</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>892 regras · 276 + 252 navegador</td><td>__TESTES__</td></tr></table>'
     '<p><b>Nada acima da meta.</b> <b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="obs"><b>MEDIDO:</b> tempos no Chrome; Word salvo (noBreakHyphen, softHyphen, o espaço não separável, o campo DATE e a imagem da assinatura); PDF do LibreOffice com o °C e a data; o Word salvo aberto de novo no Vértice. <b>SIMULADO:</b> o celular (Chrome em 390 px com toque).</p>',
     'Aceita os números?', [], ''),
    ('V132-05', 'O que não deu para provar e o que vem', GD,
     '<ul><li><b>Não testado:</b> Word de verdade (o campo DATE atualizando ao abrir), aba do Cwork e Android de verdade.</li>'
     '<li><b>Limites:</b><ul>'
     '<li>no Vértice, a data com "Atualizar automaticamente" mostra a data em que foi posta; quem atualiza é o Word;</li>'
     '<li>a Linha de Assinatura é uma figura: no Word ela não vira a assinatura digital do Office, e ainda não dá para assinar por cima no Vértice;</li>'
     '<li>sem a lista "usados recentemente" na galeria;</li>'
     '<li>o hífen opcional não tem atalho (o Ctrl+- do navegador é o zoom) e fica só na janela.</li></ul></li></ul>'
     '<p><b>Próxima:</b> 0.7.3c: Posição, Quebra de Texto Automática, Girar, Avançar e Recuar, Cortar, Borda e cores da imagem.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Símbolos, Data e Assinatura 13/13 (antes 2/13)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>nada acima da meta</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.132 (0.7.3b): Símbolo, caracteres especiais, Data e Hora e Linha de Assinatura.</li>'
    '<li>Nada veio junto. Um teste antigo dizia que a Linha de Assinatura do Documento só chegaria na v0.7.0; ele foi atualizado para o calendário novo (chegou agora).</li>'
    '<li>Ramo em cima da v0.6.131 publicada. Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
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
       .replace('{{SUBTITULO}}', '0.7.3b: Símbolo, Data e Hora e Linha de Assinatura').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
