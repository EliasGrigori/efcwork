"""Vértice Docs — páginas de aprovação da v0.6.223 (etapa 0.8.20 "Revisão geral da tela inicial e das Pastas"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06223.py <pasta com fotos/> <pasta de saída>"""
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

A, B, C, E = 'A. Aprovado por você em 22/12 (V222-S1)', 'B. Defeitos achados e corrigidos: PC', 'C. Defeitos achados e corrigidos: celular', 'E. Sugestões (só começam com o seu "aprovado")'
COMUM = ('<p><b>Como foi a varredura:</b> um programa novo (<code>varrer-inicio</code>) passou por 10 telas (Início, Planilhas, Documentos, Quadros, Documentos internos, '
         'Documentos externos, Pastas, uma pasta aberta, uma pasta que não existe e a Lixeira), clicando em mais de 100 botões por rodada, no PC claro e escuro (1366 px), no PC estreito (1024 px) '
         'e no celular (390 px). Depois dos consertos: 0 achados nestas telas no PC. No celular só sobra a linha das sub-abas, que rola para o lado de propósito.</p>'
         '<p>Os consertos ficaram juntos em <b>uma versão só</b>, com vários itens, mais as janelas do Quadro.</p>'
         '<p><b>Regressão (v0.6.223):</b> 1.214 regras e fidelidade 42/42; navegador 68/68, 75/75 e 70/70 (as 4 falhas da última faixa já existiam: são do começo no meio da sequência); '
         'os testes do Documento, da Planilha, do app, do Quadro e do Kanban foram todos rodados. Falhas que sobraram, nenhuma desta versão: testar-seta-menu, testar-v0663 e testar-partes-doc (já conhecidas), '
         'testar-validade (1 conferência do ambiente de teste, igual na v0.6.222) e testar-quadro-grande (mede tempo; na v0.6.222 falhou mais, com a mesma máquina). '
         '<b>Testes novos:</b> 9/9, 10/10 e 8/8 (na v0.6.222: 0, 0 e 2). Nenhum teste antigo foi trocado.</p>')
nada = '<li>Ramo <code>lote08200</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'
D = lambda n, a='Antes', d='Depois': [(a, n + '-antes'), (d, n + '-depois')]

pagina('v0.6.223', 'Revisão geral da tela inicial e das Pastas, e janelas do Quadro escuras (0.8.20)',
       '<div class="nums"><span>10 telas varridas</span><span>12 itens</span><span>2 sugestões</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V223-01', 'Janelas do Quadro escuras no tema escuro', A,
            '<p>As janelas do Quadro (Fundo, Imprimir e PDF, Inserir Gráfico, Nova assinatura, Zoom, Localizar, Modelos, Formas) ficam escuras no tema escuro, como na Planilha e no Documento. '
            'A folha do Quadro, o Kanban, a prévia do papel e as amostras do Fundo continuam claros.</p>',
            'Está bom?', D('q-imprimir', 'Imprimir, antes') + D('q-fundo', 'Fundo, antes') + D('q-grafico', 'Gráfico, antes') + D('q-assinatura', 'Assinatura, antes') + D('q-zoom', 'Zoom, antes')),
           ('V223-02', 'Botão dourado não escurece mais com o mouse em cima', B,
            '<p>No tema claro, todo botão dourado (Novo, Salvar, Imprimir...) ficava marrom-escuro com letra escura quando o mouse passava, difícil de ler. Agora continua dourado, no app inteiro.</p>',
            'Está bom?', D('novo')),
           ('V223-03', 'Menu da esquerda: "Documentos externos" numa linha e números com folga', B,
            '<p>O nome quebrava em duas linhas e o número ao lado ficava espremido num quadradinho.</p>', 'Está bom?', D('menu')),
           ('V223-04', 'Pasta aberta: o caminho com o nome da pasta na barra de cima', B,
            '<p>Aparecia só "Vértice Docs". Agora mostra "Organizar / Pastas / Treinamentos" e muda na hora quando você renomeia a pasta.</p>', 'Está bom?', D('pasta')),
           ('V223-05', 'Endereço quebrado de pasta não deixa mais o app em branco', B,
            '<p>Um link de pasta com erro (por exemplo, cortado ao copiar) deixava o app inteiro em branco. Agora avisa que a pasta não existe e dá o botão "Ver as pastas".</p>', 'Está bom?', D('quebrado')),
           ('V223-06', 'PC com tela estreita (1024 px): nada cortado', B,
            '<p>O número do registro aparecia cortado ("TRE-20…"), e, numa lista vazia, o cabeçalho parava antes do fim da tabela. O título "Código" também é mostrado inteiro com o mouse em cima.</p>',
            'Está bom?', D('w1024reg', 'Registros, antes') + D('w1024', 'Lista vazia, antes')),
           ('V223-07', 'Menu da coluna e botões pequenos com 34 px no PC', B,
            '<p>A setinha do título e "Limpar esta coluna" estavam com 28 px, as setas e o X dos detalhes com 32, e o "Desfazer" do aviso com 28: agora 34. '
            'Numa coluna sem nada aparecia "Nada com “”"; agora diz "Nenhum valor nesta coluna". No PC o texto diz "clique"; no celular continua "toque".</p>', 'Está bom?', D('coluna')),
           ('V223-08', 'Janela do PDF e avisos de validade: botões no lugar', B,
            '<p>O "Trocar pela versão nova" ficava solto no meio da janela; agora fica ao lado do Renovar. No aviso de validade do Início, os botões "Ver" ficavam encostados; ganharam folga. '
            'No tema escuro, o ícone do calendário no campo "Vale até" agora aparece claro.</p>', 'Está bom?', D('pdf')),
           ('V223-09', 'Celular: pasta aberta com nome e botão de voltar', C,
            '<p>No celular não aparecia o nome da pasta nem como voltar. Agora o nome fica na barra de cima, com a seta de voltar. Para caber numa linha, Renomear e Arquivar viraram só ícones (44 px).</p>',
            'Está bom?', D('cel-pasta')),
           ('V223-10', 'Celular: Documentos externos com o nome inteiro e a validade embaixo', C,
            '<p>O nome ficava cortado ("Alvará de f…"). E na janela do PDF o botão de imprimir caía para outra linha; agora cabe tudo numa linha (o botão ficou só "Trocar").</p>',
            'Está bom?', D('cel-externos', 'Lista, antes') + D('cel-pdf', 'Janela do PDF, antes')),
           ('V223-11', 'Celular: Lixeira e Pastas excluídas com a data', C,
            '<p>Na Lixeira a data aparecia cortada. Na aba Excluídas o ícone ficava colado na borda e não havia data.</p>',
            'Está bom?', D('cel-lixeira', 'Lixeira, antes') + D('cel-excluidas', 'Excluídas, antes')),
           ('V223-12', 'Celular: menu lateral e "O que você quer fazer?" com 44 px', C,
            '<p>Os itens do menu estavam com 38 px e os da busca com 42.</p>', 'Está bom?', D('cel-menu')),
           ('V223-S1', 'Sugestão: filtro nas colunas também na lista de Pastas', E,
            '<p class="sug">Todas as listas têm o menu da coluna (ordenar, filtrar, mudar de lugar), menos a lista de Pastas (Em uso, Arquivadas e Excluídas). Ideia: pôr o mesmo menu nela. <b>Não foi feito.</b></p>', 'Aprova a ideia?', []),
           ('V223-S2', 'Sugestão: "Abrir do Word" no botão Novo e no Início', E,
            '<p class="sug">O botão Novo e o Início têm "Abrir do Excel", mas para abrir um Word é preciso entrar em Documentos. Ideia: pôr "Abrir do Word (.docx)" ao lado, nos dois lugares. <b>Não foi feito.</b></p>', 'Aprova a ideia?', []),
       ], 'aprovacao-vertice-v0.6.223.html')
