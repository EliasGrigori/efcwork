"""Vértice Docs — páginas de aprovação das v0.6.220 e v0.6.221 (etapa 0.8.18 "Formatar ao lado e referências de tabela"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06220-a-v06221.py <pasta com fotos/> <pasta de saída>"""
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


A, B, C, D = 'A. O que mudou (as duas sugestões que você aprovou)', 'B. Defeitos achados e corrigidos (o seu "Corrigir e mostrar")', 'C. Números e limites', 'D. Testes antigos trocados (com o seu aprovado)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.221):</b> 1.214 regras; rede de fidelidade 42/42; navegador: todos passaram (68/68, 75/75 e 70/70; '
         'as 4 falhas da última faixa são do começo no meio da sequência e passaram na faixa de antes); 74 testes da Planilha, do Excel e do app: todos '
         'passaram, menos os 3 que já falhavam na v0.6.217 (setinha de menu com a faixa com nomes, ponto dourado do Recortar no Documento e o de paginação, '
         'que não abre neste ambiente). A varredura da Planilha (387 comandos no PC, 33 do Inserir no celular) não acha mais janela rolando por dentro nem '
         'controle abaixo da R50. A ida e volta dos 29 Excel de exemplo: 26 voltam iguais; nos outros 3 só as diferenças já conhecidas (L-04, L-05 e '
         'as figuras iguais guardadas uma vez). Testes novos: testar-formatar-lado-planilha 8/8 e testar-refs-tabela-planilha 7/7 (na v0.6.219: 2 e 3, '
         'só as guardas: celular igual, LibreOffice e título trocado).</p>')
nada = '<li>Ramo <code>lote08180</code>, as duas juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.220', 'Inserir sem rolar e Formatar ao lado da planilha (0.8.18a, sugestão V218-S1)',
       '<div class="nums"><span>Inserir em 3 colunas</span><span>Formatar como painel</span><span>partes recolhíveis</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V220-01', 'Inserir gráfico: tudo à vista, sem rolar por dentro', A,
            '<p>Em 1366×768 a janela rolava por dentro (até 1.131 px de conteúdo para 587 de espaço). Agora são três colunas: prévia e dados | recomendados e todos os tipos | '
            'opções e estilos rápidos. Cabe inteira em todos os tipos (o velocímetro, com meta, mínimo e máximo, também). Séries, eixos, textos e fundo ficam no Formatar '
            'gráfico, e a janela avisa isso embaixo dos tipos. Ao inserir, clicar na prévia não abre outra parte (não há as outras abas).</p>',
            'Está bom?', [('Antes (rolava por dentro)', 'ins-grafico-antes'), ('Depois', 'ins-grafico-depois'), ('Velocímetro, antes', 'ins-velocimetro-antes'), ('Depois', 'ins-velocimetro-depois')]),
           ('V220-02', 'Inserir forma: tudo à vista, sem rolar por dentro', A,
            '<p>Três colunas: prévia e desenho | texto | preenchimento, contorno e "ao clicar". Nada saiu: só mudou de lugar.</p>',
            'Está bom?', [('Antes', 'ins-forma-antes'), ('Depois', 'ins-forma-depois')]),
           ('V220-03', 'Formatar gráfico como painel ao lado da planilha', A,
            '<p>Dois cliques no gráfico (ou Editar na aba Gráfico) abrem o "Formatar gráfico" à direita, da altura da tela, como o painel do Excel. A planilha fica à vista, '
            'sem escurecer. A prévia fica presa no alto enquanto você rola (a meta continua se arrastando nela). Tudo que havia na janela continua: as 6 abas, desfazer, '
            'Salvar e Cancelar. Esc fecha.</p>',
            'Está bom?', [('Antes: janela no meio da tela', 'formatar-grafico-antes'), ('Depois: painel ao lado', 'formatar-grafico-depois')]),
           ('V220-04', 'Partes recolhíveis no painel', A,
            '<p>Cada parte (Estilos rápidos, Tipo desta série, Preenchimento e contorno...) recolhe e abre com um clique no título, ou com Enter ou Espaço quando o título '
            'está com o foco. A setinha à direita mostra se está aberta. As partes de cada aba voltam abertas quando você troca de aba.</p>',
            'Está bom?', [('Estilos rápidos recolhido, aba Séries', 'formatar-recolhido-depois')]),
           ('V220-05', 'Formatar forma como painel ao lado', A,
            '<p>Dois cliques na forma abrem o "Formatar forma" à direita, com as mesmas partes recolhíveis (Prévia, Desenho, Texto, Preenchimento, Contorno, Ao clicar). '
            'A lixeira continua no canto do rodapé. No celular, Inserir e Formatar continuam como eram (janela da tela toda).</p>',
            'Está bom?', [('Antes', 'formatar-forma-antes'), ('Depois', 'formatar-forma-depois')]),
           ('V220-06', 'R50: as réguas Girar e Tamanho do furo com 34 px', B,
            '<p>Na pizza e na rosca, as réguas agora ficam à vista ao inserir, e a varredura achou as duas com 18 px. Agora 34 px no PC e 44 no celular.</p>',
            'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.220.html')

pagina('v0.6.221', 'Referências de tabela continuam no Excel salvo (0.8.18b, sugestão V219-S1)',
       '<div class="nums"><span>Tabela[Coluna] volta igual</span><span>digitado também</span><span>confere antes de gravar</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V221-01', 'Fórmulas do Excel com Tabela[Coluna] voltam iguais', A,
            '<p>Antes, ao salvar, <code>=SUBTOTAL(109,Estoque[Qtd])</code> virava <code>=SUBTOTAL(109,$B$2:$B$6)</code>. Agora vai como veio, também '
            '<code>Colheita[[#This Row],[Kg]]</code> (coluna calculada) e as de outras abas. A conta no app continua a mesma. O LibreOffice abre o salvo e calcula igual.</p>',
            'Está bom?', [('As fórmulas no arquivo salvo, antes e depois', 'excel-formulas')]),
           ('V221-02', 'Digitado no app também vai com o nome da tabela', A,
            '<p>Quem digita <code>=SOMA(Estoque[Valor])</code> ou <code>=Estoque[@Qtd]*2</code> recebe no Excel <code>SUM(Estoque[Valor])</code> e '
            '<code>Estoque[[#This Row],[Qtd]]*2</code> (o jeito que o Excel grava). Linhas 3 e 4 da tabela da foto acima.</p>',
            'Está bom?', []),
           ('V221-03', 'Segurança: só vai o nome da tabela se ainda valer', A,
            '<p>Antes de gravar, o app confere cada fórmula: converte de novo com as tabelas e os títulos de agora e na linha de agora; só se der a mesma conta vai o nome '
            'da tabela. Se você trocou o título da coluna (Qtd virou Quantidade), apagou a tabela ou mudou a fórmula, vai com endereços, como antes, e o Excel nunca '
            'recebe um nome que não existe. Achado durante os testes: sem essa conferência, trocar o título da coluna mandaria <code>Estoque[Qtd]</code> para uma tabela '
            'sem a coluna Qtd. Já está coberto pelo teste novo.</p>',
            'Está bom?', []),
           ('V221-04', 'Rede de fidelidade: o L-02 saiu da lista de diferenças conhecidas', D,
            '<p>Com o seu "Pode apagar" (22/12), as 6 linhas do L-02 saíram de <code>testes/fidelidade/conhecidas.mjs</code>. Agora a rede cobra que '
            'Tabela[Coluna] continue no Excel salvo.</p>',
            'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.221.html')
