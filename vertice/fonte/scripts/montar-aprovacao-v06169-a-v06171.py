"""Vértice Docs — páginas de aprovação das v0.6.169 a v0.6.171 (etapa 0.8.1 "Fechar o Word"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06169-a-v06171.py <pasta com v0.6.16x/fotos> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}'
         '.pergunta{background:#e8f0fc;border-left:4px solid #2f6fd1;padding:8px 10px}.sug{background:#eef7ea;border-left:4px solid #3c8a3a;padding:8px 10px}</style>')


def foto(pasta, nome):
    im = Image.open(os.path.join(raiz, pasta, 'fotos', nome + '.png')).convert('RGB')
    if im.width > 1400: im = im.resize((1400, im.height * 1400 // im.width))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def pagina(versao, subtitulo, pasta, resumo, itens, arquivo):
    partes, grupo = [], None
    for cod, titulo, g, texto, pergunta, fotos in itens:
        if g != grupo:
            partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
        figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(p, k)}" alt="{html.escape(leg)}"></figure>' for leg, k, p in [(f[0], f[1], f[2] if len(f) > 2 else pasta) for f in fotos])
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>10/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B = 'A. O que entrou', 'B. Números e limites'
COMUM = ('<p><b>Regressão (no estado final, v0.6.171):</b> 1.093 regras (16 novas no lote); navegador 276/276 (2 pulados pelo servidor de teste); as 39 suítes do Documento da lista passam; '
         'Revisão e Referências passam (alterações 15, comentários 17, comparar 8, ortografia 10, bibliografia 13, campos do Word 16, códigos 13, legendas 15, notas 15, sumário 16); '
         'as dos lotes anteriores passam (equação 28, SmartArt 15, tinta 18, janela 18, localizar 19, mala 20, modelos 20, efeitos 13, exibir 17, fonte 14, estilos 16, parágrafo 11); '
         'a testar-partes-doc dá 8 de 9: o caso que falta usa um Word de teste que fica na pasta do Cwork e não está nesta máquina (igual na v0.6.168 publicada); '
         'paginação 6/6 contra o LibreOffice; ida e volta 55; Word de fora 5/5. Suítes novas: página e direção 9/9, janelas e leitura 13/13, plano de fundo e acumulador 8/8. '
         'Auditoria: Código e Rapidez sem piora; Segurança com os mesmos 2 avisos de sempre (a palavra SENHA no nome de uma constante de teste e numa linha da memória; nenhuma senha de verdade). '
         'O app (o que abre primeiro) foi de 1.321.680 para 1.329.310 bytes (+0,6%); a Leitura Avançada, a janela de recuperar e a de remover o fundo só carregam quando você usa.</p>')
nada = '<li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.169', '0.8.1a Página e direção', 'v0.6.169',
       '<div class="nums"><span>suíte nova: 9 casos</span><span>5 regras novas</span><span>navegador 276/276</span></div>'
       '<ul><li>Ramo <code>lote0810</code>, em cima da v0.6.168 publicada. As três versões da etapa 0.8.1 foram feitas juntas (sua resposta: 3 versões).</li>'
       '<li>Os 3 itens asiáticos só aparecem e ficam guardados (sua resposta), e depois você disse que a letra asiática não precisa de mais nada: ficam assim.</li>' + nada + '</ul>' + COMUM,
       [
           ('V169-01', 'Design › Efeitos', A,
            '<p>Botão <b>Efeitos</b> embaixo de Cores e Fontes, com os 8 do Word: Office, Office 2007 - 2010, Sutil Sólido, Sombra Superior, Brilho na Borda, Reflexo, Sombra Extrema e Interno. '
            'Muda o jeito das formas que usam o efeito do tema (as que vêm do Word com sombra, brilho ou reflexo do tema); o tema do .docx guarda a escolha.</p>',
            'Está bom?', [('Antes (v0.6.168)', 'antes-design'), ('Depois', 'depois-design'), ('A lista dos Efeitos', 'efeitos-lista'), ('Forma do Word com Sombra Extrema', 'efeito-sombra'), ('A mesma com Reflexo', 'efeito-reflexo')]),
           ('V169-02', 'Layout › Margens › Reduzir uma Página', A,
            '<p>No fim do menu Margens (o Word tem o botão escondido; aqui fica à mão). Quando sobra pouco texto na última folha, diminui a letra de meio em meio ponto até caber numa folha a menos. '
            'Avisa quanto mudou ("de 2 para 1 página, com as letras 1,5 pt menores"); um Ctrl+Z volta tudo. Se não dá, avisa e não muda nada.</p>',
            'Está bom?', [('Antes (v0.6.168)', 'antes-margens'), ('Depois', 'depois-margens'), ('Duas folhas, com 2 linhas na segunda', 'reduzir-antes'), ('Depois de Reduzir uma Página', 'reduzir-depois')]),
           ('V169-03', 'Configurar Página › Grade do documento', A,
            '<p>Cartão novo na janela Configurar Página, como no Word: Sem grade, Só a grade de linhas, Linhas e caracteres, Ajustar texto aos caracteres; com Linhas por página e Caracteres por linha. '
            'Com a grade de linhas, cada linha do texto cai na altura da grade (na foto, 20 linhas por página). Vai para o .docx como no Word (w:docGrid).</p>',
            'Está bom?', [('Antes (v0.6.168)', 'antes-configurar'), ('O cartão Grade do documento', 'grade-janela'), ('Com 20 linhas por página', 'grade-documento')]),
           ('V169-04', 'Direção da seção (da direita para a esquerda)', A,
            '<p>Na mesma janela, <b>Direção da seção</b>: da esquerda para a direita (o normal) ou da direita para a esquerda (árabe, hebraico). Com colunas, a 1.ª coluna passa para a direita, como no Word (w:bidi).</p>',
            'Está bom?', [('Janela com a Direção da seção', 'depois-configurar'), ('Duas colunas da direita para a esquerda: a 1.ª fica à direita', 'secao-rtl')]),
           ('V169-05', 'Propriedades da Tabela › Direção da tabela', A,
            '<p>Na aba Tabela da janela Propriedades: <b>Da direita para a esquerda</b> põe a 1.ª coluna à direita (o texto de cada célula continua normal). Vai para o .docx como no Word (w:bidiVisual) e volta igual.</p>',
            'Está bom?', [('A escolha na janela', 'tabela-janela'), ('Tabela da direita para a esquerda', 'tabela-rtl')]),
           ('V169-06', 'Opções › Numerais', A,
            '<p>Em Opções › Tela, <b>Numerais (Documento)</b>: Árabe (0 a 9, o normal), Hindi (os algarismos usados no árabe), Contexto (Hindi só perto de texto árabe) e Sistema. '
            'Só muda como aparece na tela e no papel; o arquivo guarda os algarismos de sempre.</p>',
            'Está bom?', [('Opções › Numerais', 'numerais-opcoes'), ('Com Hindi', 'numerais-documento')]),
           ('V169-07', 'Guia Fonético, Circundar Caracteres e Tipografia Asiática (só mostrar e guardar)', A,
            '<p>Word em japonês ou chinês: o <b>Guia Fonético</b> aparece em cima da letra, o <b>Circundar Caracteres</b> com o círculo, o Combinar junto; tudo isso e a Tipografia Asiática voltam iguais no .docx. '
            'Sem botões para criar, como você escolheu. Regra nova sua (09/12): a letra asiática não precisa de mais nada.</p>',
            'Está bom?', [('Word em japonês aberto no Vértice', 'asiatico')]),
           ('V169-08', 'Números e limites', B,
            '<p>Suíte nova testar-pagina-word-doc 9/9; 5 regras novas. Achados ao montar e já consertados: o Reduzir uma Página não reduzia quando o tamanho da marca de parágrafo mandava na altura da linha; '
            'os Efeitos só apareciam ao rolar a tela. Nenhum limite novo nesta versão.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.169.html')

pagina('v0.6.170', '0.8.1b Janelas e leitura', 'v0.6.170',
       '<div class="nums"><span>suíte nova: 13 casos</span><span>6 regras novas</span><span>navegador 276/276</span></div>'
       '<ul><li>Recuperar Documentos Não Salvos: lista no aparelho, 4 dias, como você escolheu.</li>' + nada + '</ul>',
       [
           ('V170-01', 'Exibir › Janela › Nova Janela', A,
            '<p>Abre o mesmo documento em outra janela do navegador, para ver duas partes dele ao mesmo tempo. O título ganha o número, como no Word: <b>"Relatório:1"</b> nesta e <b>"Relatório:2"</b> na nova. '
            'Como já acontecia com duas abas, a janela nova fica <b>só para ver</b> (com o botão Editar aqui) e acompanha o que esta grava (veja o L-105).</p>',
            'Está bom?', [('Antes (v0.6.168)', 'antes-exibir'), ('Depois', 'depois-exibir'), ('A janela nova (Documento sem título:2)', 'janela-2')]),
           ('V170-02', 'Alternar Janelas', A,
            '<p>Lista as janelas abertas do Vértice, numeradas como no Word ("1 Relatório:1", "2 Relatório:2"), com a de agora marcada; escolher uma traz ela para a frente.</p>',
            'Está bom?', [('A lista', 'alternar')]),
           ('V170-03', 'Organizar Tudo', A,
            '<p>Põe as janelas do Vértice uma embaixo da outra, cada uma com a largura da tela, como no Word. O navegador só deixa mudar o tamanho das janelas abertas pelo Nova Janela; '
            'o aviso diz quantas foram organizadas (na foto, o navegador de teste, que não tem tela, não deixou nenhuma: no seu computador as abertas pelo Nova Janela se arrumam).</p>',
            'Está bom?', [('O aviso', 'organizar')]),
           ('V170-04', 'Exibir › Imersivo › Leitura Avançada: a aba, a Largura da Coluna e a Cor da Página', A,
            '<p>Abre a aba <b>Leitura Avançada</b> antes da Página Inicial, como no Word; a tela fica sem as folhas e o texto fica só para ler (não muda o documento). '
            '<b>Largura da Coluna</b>: Muito Estreita, Estreita, Moderada, Larga. <b>Cor da Página</b>: Nenhuma, Sépia, Inverter (fundo escuro e letra clara) e 5 cores claras. As escolhas ficam guardadas para a próxima vez. '
            '<b>Fechar Leitura Avançada</b> volta para a aba Exibir, com tudo como estava.</p>',
            'Está bom?', [('A aba Leitura Avançada', 'leitura-aberta'), ('Cor da Página', 'leitura-cores'), ('Inverter', 'leitura-inverter')]),
           ('V170-05', 'Foco de Linha', A,
            '<p>Uma, Três ou Cinco Linhas ficam claras e o resto escurece. As setas para cima e para baixo (ou um clique) mudam a linha; a tela rola junto.</p>',
            'Está bom?', [('Três linhas, em sépia e coluna Estreita', 'leitura-foco')]),
           ('V170-06', 'Espaçamento de Texto, Sílabas e Ler em Voz Alta', A,
            '<p><b>Espaçamento de Texto</b>: mais espaço entre letras, palavras e linhas. <b>Sílabas</b>: um pontinho entre as sílabas, pelas regras do português (re·la·tó·ri·o, ca·li·bra·ção); só na tela, o arquivo não leva. '
            '<b>Ler em Voz Alta</b>: o mesmo da Revisão, na aba da leitura.</p>',
            'Está bom?', [('Espaçamento e Sílabas', 'leitura-silabas')]),
           ('V170-07', 'Arquivo › Informações › Gerenciar Documento › Recuperar Documentos Não Salvos', A,
            '<p>O Vértice grava sozinho, então não existe "fechar sem salvar". O que se perde é <b>como o documento estava antes</b> das mudanças. Por isso, quando você mexe num documento, '
            'fica neste aparelho uma cópia de como ele estava ao abrir, por <b>4 dias</b> (como os não salvos do Word). A janela lista as cópias; <b>Abrir</b> cria um documento novo "(recuperado 10-12 18h50)" e o original não muda; a lixeira no canto apaga. '
            'Para o grupo Cwork continuar aparecendo em 1366 px, o <b>Histórico de Versões e o Gerenciar Documento ficaram pequenos</b>, um embaixo do outro.</p>',
            'Está bom?', [('Antes (v0.6.168)', 'antes-arquivo'), ('Depois', 'depois-arquivo'), ('Gerenciar Documento', 'gerenciar'), ('A janela', 'recuperar')]),
           ('V170-08', 'Exibir: o grupo Do Vértice em colunas pequenas', A,
            '<p>Para a aba Exibir caber em 1366 px com Nova Janela, Alternar Janelas e Leitura Avançada sem mandar nada para o "Mais", no Documento os botões Barra de cima, Menu lateral, Layout, Aparência e Tela cheia '
            'ficaram pequenos em duas colunas (só o ícone quando a tela aperta). Na Planilha e no Quadro não mudou.</p>',
            'Está bom?', [('Antes (v0.6.168)', 'antes-exibir'), ('Depois', 'depois-exibir')]),
           ('V170-09', 'No celular', A,
            '<p>Pela barra curta (Abas › Exibir) a Leitura Avançada abre igual, com a aba própria; nada passa da largura da tela.</p>',
            'Está bom?', [('390 px de largura', 'celular')]),
           ('V170-10', 'Números e limites', B,
            '<p>Suíte nova testar-janelas-leitura-doc 13/13; 6 regras novas. Achados ao montar e já consertados: o Gerenciar Documento empurrava o grupo Cwork para o "Mais" (a suíte do Cwork pegou; os testes agora conferem que nada vai para o Mais); '
            'a janela só para ver também guardava cópia; documento novo vazio ganhava cópia. Limites novos: '
            '<b>L-105</b> (a janela da Nova Janela fica só para ver; não dá para escrever nas duas ao mesmo tempo como no Word). '
            '<b>L-106</b> (Organizar Tudo só muda as janelas abertas pelo Nova Janela; a janela de onde você abriu o Vértice fica como está). '
            '<b>L-107</b> (Alternar Janelas traz para a frente quando o navegador deixa). '
            '<b>L-108</b> (as Sílabas seguem as regras da gramática e podem errar em palavras estrangeiras e em alguns hiatos). '
            '<b>L-109</b> (as cópias de recuperação ficam só neste aparelho e navegador, no máximo 30).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.170.html')

pagina('v0.6.171', '0.8.1c Remover Plano de Fundo e o acumulador', 'v0.6.171',
       '<div class="nums"><span>suíte nova: 8 casos</span><span>5 regras novas</span><span>navegador 276/276</span></div>'
       '<ul><li>Fecha a etapa 0.8.1 e a lista do Word.</li>' + nada + '</ul>',
       [
           ('V171-01', 'Formato da Imagem › Ajustar › Remover Plano de Fundo', A,
            '<p>O primeiro botão do grupo Ajustar, como no Word.</p>',
            'Está bom?', [('Antes (v0.6.168)', 'antes-formato-imagem'), ('Depois', 'depois-formato-imagem')]),
           ('V171-02', 'A janela Remover Plano de Fundo', A,
            '<p>O Word abre uma aba; aqui é uma janela, com os mesmos botões: <b>Marcar Áreas para Manter</b>, <b>Marcar Áreas para Remover</b>, <b>Descartar Todas as Alterações</b> e <b>Manter Alterações</b>. '
            'O que vai sair fica <b>rosa</b>, como no Word; o fundo é achado sozinho pela cor das beiradas. Risque por cima para corrigir (na foto, o risco vermelho no círculo branco faz ele sair também); Ctrl+Z tira a última marca; Esc fecha sem mudar.</p>',
            'Está bom?', [('Ao abrir: o fundo cinza vai sair', 'fundo-janela'), ('Com a marca de remover no círculo branco', 'fundo-marca-remover')]),
           ('V171-03', 'O resultado', A,
            '<p><b>Manter Alterações</b> põe a figura sem o fundo (PNG transparente) no documento e guarda a original: <b>Redefinir Imagem</b> volta. O .docx leva a figura nova, então o Word e o LibreOffice mostram sem o fundo.</p>',
            'Está bom?', [('Antes', 'imagem-antes'), ('Depois (o fundo saiu)', 'imagem-depois')]),
           ('V171-04', 'O acumulador do Word: Ctrl+F3 e Ctrl+Shift+F3', A,
            '<p><b>Ctrl+F3</b> recorta o texto escolhido e junta no acumulador; dá para juntar vários pedaços, até de documentos diferentes. <b>Ctrl+Shift+F3</b> cola tudo de uma vez onde está o cursor, um pedaço por parágrafo, com a formatação, e esvazia. '
            'Como no Word, não tem botão na faixa; está na busca ("acumulador").</p>',
            'Está bom?', [('Dois itens juntados (saíram do lugar)', 'acumulador-juntou'), ('Colados no fim da lista', 'acumulador-colou')]),
           ('V171-05', 'A lista do Word corrigida', A,
            '<p>O W140 (Desenhar Tabela) estava como falta, mas existe desde a v0.6.125: a lista foi corrigida. Com a etapa 0.8.1, as funções da lista do Word ficaram feitas (as 3 asiáticas como "só mostrar e guardar").</p>',
            'Está bom?', []),
           ('V171-06', 'Números e limites', B,
            '<p>Suíte nova testar-fundo-acumulador-doc 8/8; 5 regras novas. Achado ao montar e já consertado: a figura passava da largura da janela. Limites novos: '
            '<b>L-110</b> (o fundo é achado pela cor das beiradas: funciona bem com fundo liso ou parecido; foto com fundo muito variado precisa de marcas; o Word mostra a figura já sem o fundo, mas não abre a remoção de novo para ajustar; as marcas não ficam guardadas). '
            '<b>L-111</b> (o acumulador fica neste aparelho; o "colar sem esvaziar" do AutoTexto do Word não foi feito).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.171.html')
