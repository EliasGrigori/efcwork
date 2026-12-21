"""Vértice Docs — páginas de aprovação das v0.6.218 e v0.6.219 (etapa 0.8.17 "Revisão geral da Planilha"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06218-a-v06219.py <pasta com fotos/> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>21/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B, C, E = 'A. O que mudou', 'B. Defeitos achados e corrigidos (o seu "Corrigir e mostrar")', 'C. Arquivo Excel', 'E. Sugestões (só começam com o seu "aprovado")'
COMUM = ('<p><b>Como foi a varredura:</b> um programa novo (<code>varrer-planilha</code>) abriu cada botão e cada item de menu da Planilha '
         '(387 comandos) em 1366×768 nos temas claro e escuro e no celular (390×844, 384 comandos), conferindo erro no console, janela fora da tela, '
         'rolagem, Esc e a R50; olhei as fotos das 35 janelas no escuro e das 35 no celular. Outro programa novo (<code>varrer-ida-volta-planilha</code>) '
         'abriu os 29 Excel de exemplo e salvou de novo sem mexer, comparando abas, valores, fórmulas, mescladas, estilos, formatos, larguras, congelado, '
         'filtro, validações, regras de cor, comentários, links, nomes, tabelas, gráficos e figuras. Nenhum erro no console, nenhuma janela fora da tela, '
         'o Esc fecha todas.</p>'
         '<p>Como você pediu, foram <b>duas versões</b> com vários itens cada: a parte do arquivo Excel teve um defeito só e foi junto com o celular.</p>'
         '<p><b>Regressão (no estado final, v0.6.219):</b> 1.214 regras; rede de fidelidade 42/42; navegador: todos passaram (68/68, 75/75 e 70/70; '
         'as 4 falhas da última faixa são do começo no meio da sequência e passaram na faixa de antes); 69 testes da Planilha, do Excel e do app: todos '
         'passaram, menos 3 que falham igual na v0.6.217 (a setinha de menu com a faixa com nomes, o ponto dourado do Recortar no Documento e o de '
         'paginação, que não abre neste ambiente); do Documento: revisão geral PC 6/6 e celular 6/6, assinatura 8/8 e ida e volta do Word 7/7. '
         'Testes novos: testar-revisao-geral-pc-planilha 9/9, testar-revisao-geral-cel-planilha 6/6 e testar-ida-volta-vazio-planilha 3/3 '
         '(na v0.6.217: 1, 1 e 1, só o "sem erros no console"). Nenhum teste antigo foi trocado.</p>')
nada = '<li>Ramo <code>lote08170</code>, as duas juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Nada novo: só consertos.</li>'

pagina('v0.6.218', 'Revisão geral da Planilha, parte 1: janelas e painel do PC (0.8.17a)',
       '<div class="nums"><span>387 comandos varridos</span><span>1 defeito de funcionamento</span><span>7 janelas e 1 painel com R50</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V218-01', 'Gráfico com a aba toda escolhida não funcionava', B,
            '<p>Com a aba toda escolhida (Ctrl+A ou o cantinho da grade) ou colunas inteiras, Inserir › Gráfico mostrava "Faixa grande demais para um gráfico" e a prévia vazia. '
            'Agora usa só a parte com dados (aqui A1:C4), como o Excel. Com a aba vazia, continua o aviso.</p>',
            'Está bom?', [('Antes', 'grafico-tudo-antes'), ('Depois', 'grafico-tudo-depois')]),
           ('V218-02', 'R50: Cor da fonte e Cor de preenchimento com 34 px', B,
            '<p>As abas Paleta, Desta planilha e Recentes (28 px), o botão Automática ou Sem preenchimento (32), as amostras de cor (30 × 30) e o campo do código (30) '
            'agora têm 34 px. Vale para as outras janelas de cor da Planilha, que usam o mesmo painel.</p>',
            'Está bom?', [('Antes', 'cor-fonte-antes'), ('Depois', 'cor-fonte-depois')]),
           ('V218-03', 'R50: Link, Inserir forma, Imprimir e PDF, Nova assinatura e Zoom com 34 px', B,
            '<p>Os seletores de opção (Internet, E-mail, Esta planilha; Esquerda, Centro, Direita; Esta aba, Retrato, Paisagem) estavam com 26 px; '
            'Desenhar, Foto, Só a linha, Fina, Média e Grossa com 30; a lista do tamanho da letra e a cor do texto da forma com 32; os campos do cabeçalho e rodapé com 32, '
            'o "+ Página" com 26 e as setas da prévia com 28; o campo do zoom personalizado com 24. Agora todos com 34 px.</p>',
            'Está bom?', [('Link, antes', 'link-antes'), ('Depois', 'link-depois'), ('Imprimir e PDF, antes', 'imprimir-antes'), ('Depois', 'imprimir-depois'),
                          ('Nova assinatura, antes', 'assinatura-antes'), ('Depois', 'assinatura-depois'), ('Zoom, antes', 'zoom-antes'), ('Depois', 'zoom-depois')]),
           ('V218-04', 'R50: painel Campos do Cwork com 34 px', B,
            '<p>Os botões Marcar do painel Campos do Cwork da Planilha estavam com 28 px. Agora 34 px (no celular já tinham 44).</p>',
            'Está bom?', [('Antes', 'campos-cwork-antes'), ('Depois', 'campos-cwork-depois')]),
           ('V218-S1', 'Sugestão: Inserir forma e Inserir gráfico sem rolar por dentro no PC', E,
            '<p class="sug">Em 1366×768 essas duas janelas rolam por dentro (a de forma 827 px de conteúdo para 593 de espaço; a de gráfico até 1.131 para 587), '
            'e no gráfico a lista "Todos os tipos" fica cortada embaixo. Não é um conserto pequeno: precisa redesenhar. Ideia: como no Excel, a janela fica só com '
            'o essencial (desenho e texto; tipo e dados) e o resto vai para um painel ao lado da planilha ("Formatar Forma" e "Formatar Gráfico"), com as partes recolhíveis. '
            '<b>Não foi feito.</b> Se aprovar, entra numa etapa própria.</p>',
            'Aprova a ideia para uma próxima etapa?', [('Inserir forma hoje (rola por dentro)', 'forma-depois')]),
       ], 'aprovacao-vertice-v0.6.218.html')

pagina('v0.6.219', 'Revisão geral da Planilha, parte 2: celular e arquivo Excel (0.8.17b)',
       '<div class="nums"><span>384 comandos no celular</span><span>5 janelas com 44 px</span><span>29 Excel abertos e salvos</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V219-01', 'Celular: janelas de cor com 44 px', B,
            '<p>No celular, as abas, o Automática, as amostras (30 × 30) e o campo do código estavam abaixo de 44 px. Agora 44 px, e as amostras quebram em mais linhas. '
            'O botãozinho de copiar por cima de cada amostra (18 px) sai no celular: o código se copia pelo botão Copiar ao lado.</p>',
            'Está bom?', [('Antes', 'cel-cor-antes'), ('Depois', 'cel-cor-depois')]),
           ('V219-02', 'Celular: Inserir forma, Link, Imprimir e PDF e Nova assinatura com 44 px', B,
            '<p>Os desenhos da forma (38 px), os seletores de opção (26 a 30), a cor do texto (32) e os campos do cabeçalho e rodapé (32) agora têm 44 px.</p>',
            'Está bom?', [('Inserir forma, antes', 'cel-forma-antes'), ('Depois', 'cel-forma-depois'), ('Imprimir e PDF, antes', 'cel-imprimir-antes'), ('Depois', 'cel-imprimir-depois'),
                          ('Link, antes', 'cel-link-antes'), ('Depois', 'cel-link-depois'), ('Nova assinatura, antes', 'cel-assinatura-antes'), ('Depois', 'cel-assinatura-depois')]),
           ('V219-03', 'Excel: célula vazia virava texto vazio e contava', C,
            '<p>Alguns programas gravam célula vazia como "texto sem conteúdo". O app lia isso como texto "" (vazio, mas preenchido): o CONT.VALORES contava a célula '
            'e, ao salvar, ela ia como texto. Na planilha de auditoria de exemplo, N8:N12 davam 5 em vez de 0. Agora a célula fica vazia (o estilo continua).</p>',
            'Está bom?', [('Antes: CONT.VALORES(N8:N12) dá 5', 'excel-vazio-antes'), ('Depois: dá 0', 'excel-vazio-depois')]),
           ('V219-04', 'Excel: o resto abre e salva sem perder nada', C,
            '<p>Dos 29 Excel de exemplo, 21 voltaram iguais. Nos outros 8, além do V219-03, só apareceram diferenças já conhecidas e anotadas na memória: fórmula com '
            'referência de tabela (Tabela[Coluna]) vira endereço (L-02, a conta é a mesma); fórmulas de folga depois de 1.000 linhas (L-04); quebra de linha do Windows (L-05). '
            'E três que não são perda: figuras iguais repetidas viram uma só guardada (as três continuam na planilha), a data curta do Excel vai como dd/mm/aaaa e '
            'as validações novas do Excel, que o conferente não lê, vão como validações comuns.</p>',
            'Está bom?', []),
           ('V219-S1', 'Sugestão: manter as referências de tabela nas fórmulas (L-02)', E,
            '<p class="sug">Hoje, ao salvar, <code>=SOMA(TabVendas[Valor])</code> vira <code>=SOMA($D$5:$D$8)</code>. A conta dá o mesmo, mas no Excel a fórmula fica '
            'mais difícil de ler e não cresce sozinha com a tabela. Ideia: guardar a fórmula como veio enquanto ninguém mexer nela, e escrever as referências de tabela '
            'nas fórmulas novas. <b>Não foi feito.</b> Se aprovar, entra numa etapa própria.</p>',
            'Aprova a ideia para uma próxima etapa?', []),
       ], 'aprovacao-vertice-v0.6.219.html')
