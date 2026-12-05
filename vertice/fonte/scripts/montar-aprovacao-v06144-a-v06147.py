"""Vértice Docs — páginas de aprovação das v0.6.144 a v0.6.147 (aba Revisão: 0.7.5a Comentários, 0.7.5b Controlar Alterações,
0.7.5c Ortografia, Sinônimos, Idioma e AutoCorreção, 0.7.5d Comparar, Combinar, Imprimir Marcações e Histórico de Versões). Uma página por versão.
Uso: python3 scripts/montar-aprovacao-v06144-a-v06147.py <pasta com v06144 a v06147> <pasta de saída>"""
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
    if im.width > 1400: im = im.resize((1400, im.height * 1400 // im.width))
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


def nums(linhas):
    return '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Antes</th><th>Medido</th></tr>' + ''.join(
        f'<tr{" class=acima" if acima else ""}><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d, acima in linhas) + '</table>'


A, B, C = 'A. O que entrou', 'B. Números, crítico e o que não deu para provar', 'C. Perguntas e sugestões'
COMUM = ('<p><b>Regressão (no estado final, v0.6.147):</b> 968 regras (967 passam; 1 vermelha de propósito: pergunta V145-09), navegador 276/276, '
         '40 suítes do Documento (3 com casos vermelhos de propósito: perguntas V146-09, V147-08 e V147-09), paginação, ida e volta 55, Word de fora 5/5. '
         'Auditorias: visual e rapidez sem piora; os 2 achados de segurança e o aviso do montar eram de antes (o aviso, de uma dica repetida, foi consertado).</p>')

# ---------------- v0.6.144 ----------------
pagina('v0.6.144', '0.7.5a Comentários', 'v06144',
       '<div class="nums"><span>suíte nova 16/16 (na v0.6.143: 1/16)</span><span>7 regras novas</span><span>navegador 276/276</span><span>crítico: Nenhum bloqueio (2ª rodada)</span></div>'
       '<ul><li>A aba Revisão no Documento, com os Comentários do Word (W159, W289 a W297): balões na margem direita e, no celular, painel embaixo.</li>'
       '<li>Ramo <code>lote0735</code>, em cima da memória do <code>lote0734</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork foi mexido.</li></ul>',
       [
           ('V144-01', 'A aba Revisão no Documento, com o grupo Comentários', A,
            '<p>Entre Layout e Exibir, como no Word: <b>Novo Comentário</b>, <b>Excluir</b> (o escolhido; no menu, os resolvidos ou todos), <b>Anterior</b>, <b>Próximo</b> e <b>Mostrar Comentários</b>. '
            'O Inserir também ganhou o botão <b>Comentário</b>. O grupo Proteger tem o Restringir Edição que já existia.</p>',
            'Está bom?', [('Antes (sem a aba)', 'antes-pc-claro-faixa-revisao'), ('Depois', 'depois-pc-claro-faixa-revisao')]),
           ('V144-02', 'Novo Comentário e os balões na margem direita', A,
            '<p>Com texto escolhido, o comentário vai nele; sem nada escolhido, vai na palavra do cursor (o Word faz assim). O trecho fica amarelo claro e o balão aparece à direita da folha, na altura da linha; '
            'o escolhido fica mais forte. Escrever: <b>Publicar</b> (Ctrl+Enter) ou <b>Cancelar</b>. Sem nome guardado neste aparelho, o balão pede o nome uma vez (com o login do Cwork, vem o da conta).</p>',
            'Está bom?', [('Escrevendo', 'depois-pc-claro-escrevendo'), ('Dois comentários e uma resposta', 'depois-pc-claro-baloes')]),
           ('V144-03', 'Responder, Resolver, Reabrir, Editar e Excluir', A,
            '<p>No balão escolhido: caixa <b>Responder</b>; no alto, <b>Resolver</b> (o visto), <b>Editar</b> (o lápis) e <b>Excluir</b> (a lixeira, no canto de cima, como nas outras telas). '
            'Resolvido, o trecho fica cinza e aparece <b>Reabrir</b>. Excluir a conversa leva as respostas.</p>',
            'Está bom?', [('Escuro', 'depois-pc-escuro-baloes')]),
           ('V144-04', 'No celular: painel embaixo', A,
            '<p>Os comentários ficam num painel embaixo (a folha fica à vista em cima), com Anterior e Próximo, e o escolhido primeiro. O painel recolhe tocando no título.</p>',
            'Está bom?', [('Celular (390 px)', 'depois-cel-claro-painel')]),
           ('V144-05', 'Salvar como Word, abrir de volta e a proteção "Comentários"', A,
            '<p>Os comentários vão do jeito do Word: <code>comments.xml</code> (quem, quando, o texto), <code>commentsExtended.xml</code> (respostas e resolvidos) e as três marcas no texto. '
            'O LibreOffice abre o arquivo e acha as anotações com as respostas; abrir o Word de volta no Vértice traz os balões. Comentário cujo texto foi todo apagado sai ao salvar (como o Word). '
            'O documento protegido em <b>Comentários</b> (Restringir Edição) agora deixa comentar: o texto não muda, Novo Comentário funciona (isto fecha o L-53 a).</p>',
            'Está bom?', []),
           ('V144-06', 'Números: meta, antes e medido', B,
            nums([('O que baixa ao abrir o app (compactado)', '+2%', '757,3 KB (v0.6.143)', '762,0 KB (+0,6%)', False),
                  ('Parte do Documento (compactado)', '+2%', '146,0 KB', '148,1 KB (+1,4%): as marcas e os balões precisam estar prontos ao abrir; os comandos carregam no uso', False),
                  ('Estilos CSS', '+2%', '59,6 KB', '60,2 KB (+1,1%)', False),
                  ('Testes', 'todos passam', '944 regras', '951 regras (7 novas em testes/documento/comentarios.test.mjs) · testar-comentarios-doc 16/16 (1/16 na v0.6.143)', False)]) + COMUM,
            'Aceita os números?', []),
           ('V144-07', 'Crítico (o que sobrou) e o que não deu para provar', B,
            '<p><b>Crítico:</b> na 1ª rodada, a caixa Responder não esvaziava depois de responder (consertado). Detalhes que sobraram: no celular a faixa é só de ícones e a aba Arquivo aparece cortada na rolagem (o app inteiro é assim); '
            'o balão longe do texto não tem a linha que liga os dois (sugestão S1).</p>'
            '<p><b>Limites (L-55):</b> (a) o texto do comentário é simples (sem negrito ou lista dentro do balão); ao editar um comentário que veio do Word com formatação, ela sai; '
            '(b) comentários no cabeçalho, no rodapé e dentro de caixas de texto não aparecem (ficam guardados e voltam iguais); (c) "@menção" de pessoa não existe; '
            '(d) as marcas não entram no Ctrl+Z do texto: o Desfazer da barra desfaz o comentário junto. <b>Não testado:</b> Word de verdade (juízes: LibreOffice e a leitura do XML).</p>',
            'De acordo?', []),
           ('S1', 'Sugestão: a linha que liga o balão ao texto, como no Word', C,
            '<p class="sug">No Word, o balão escolhido tem uma linha tracejada até o trecho comentado. Ajuda quando há muitos comentários e o balão desce. Só faço com o seu "aprovado".</p>',
            'Aprova?', []),
       ], 'aprovacao-vertice-v0.6.144.html')

# ---------------- v0.6.145 ----------------
pagina('v0.6.145', '0.7.5b Controlar Alterações', 'v06145',
       '<div class="nums"><span>suíte nova 15/15 (na v0.6.144: 1/15)</span><span>7 regras novas</span><span>1 pergunta (teste antigo)</span><span>crítico: Nenhum bloqueio (2ª rodada)</span></div>'
       '<ul><li>Revisão › Controle e Alterações, como no Word (W298 a W308), com a <b>Marcação Simples</b> como padrão.</li>'
       '<li>Ramo <code>lote0736</code>, em cima do <code>lote0735</code>. Não publicada. Nada a configurar no Firebase.</li></ul>',
       [
           ('V145-01', 'Os grupos Controle e Alterações na aba Revisão', A,
            '<p><b>Controlar Alterações</b> (liga e desliga; fica guardado no arquivo, como o Word), <b>Exibir para Revisão</b>, <b>Mostrar Marcação</b> (comentários, inserções e exclusões, formatação), '
            '<b>Painel de Revisão</b> e, no cantinho do grupo, as <b>Opções</b>. Em Alterações: <b>Aceitar</b>, <b>Rejeitar</b>, <b>Anterior</b> e <b>Próxima</b>.</p>',
            'Está bom?', [('Antes', 'antes-pc-claro-faixa-revisao'), ('Depois', 'depois-pc-claro-faixa-revisao')]),
           ('V145-02', 'Com o controle ligado: o digitado fica inserido e o apagado fica excluído', A,
            '<p>O texto novo leva o nome de quem digitou e a hora; o apagado não some: fica marcado como excluído. Apagar o que você mesmo inseriu tira de vez (como o Word). '
            'Backspace leva o cursor para antes do excluído. Em <b>Todas as Marcações</b>, inserido sublinhado e excluído riscado, na cor de cada pessoa.</p>',
            'Está bom?', [('Todas as Marcações', 'depois-pc-claro-todas-marcacoes')]),
           ('V145-03', 'Marcação Simples (o padrão), Sem Marcação e Original', A,
            '<p><b>Marcação Simples</b> mostra o texto como vai ficar, com uma <b>barra vermelha na margem</b> nas linhas que mudaram; clicar na barra mostra todas as marcações (e de novo volta). '
            '<b>Sem Marcação</b> mostra o texto final sem barra; <b>Original</b> mostra o texto de antes. A medida das folhas segue o modo (as páginas não ficam erradas).</p>',
            'Está bom?', [('Marcação Simples', 'depois-pc-claro-marcacao-simples')]),
           ('V145-04', 'Aceitar, Rejeitar e o Painel de Revisão', A,
            '<p>Aceitar: o inserido vira texto comum e o excluído sai; Rejeitar: o contrário. O botão age na alteração do cursor e vai para a próxima; o menu tem <b>Esta</b>, <b>Todas as Mostradas</b>, <b>Todas</b> e <b>Todas e Parar o Controle</b>. '
            'O <b>Painel de Revisão</b> abre à esquerda (a folha anda para o lado), com quem fez, quando, o texto e Aceitar ou Rejeitar em cada uma.</p>',
            'Está bom?', [('Menu Aceitar', 'depois-pc-claro-menu-aceitar'), ('Painel de Revisão', 'depois-pc-claro-painel-revisao')]),
           ('V145-05', 'Opções de Controle de Alterações', A,
            '<p>O que mostrar, o modo de exibir e o <b>nome</b> que vai nas alterações e nos comentários deste aparelho (com o login do Cwork, vem o da conta).</p>',
            'Está bom?', [('Escuro', 'depois-pc-escuro-opcoes')]),
           ('V145-06', 'No celular', A, '<p>O Painel de Revisão fica embaixo; os botões com 44 px.</p>', 'Está bom?', [('Celular', 'depois-cel-claro-todas')]),
           ('V145-07', 'Word: salvar, abrir e as alterações que vêm do Word', A,
            '<p>Salva <code>w:ins</code> e <code>w:del</code> (o excluído em <code>w:delText</code>) com nome e hora, e o <code>w:trackRevisions</code> no settings.xml; o LibreOffice abre e acha as alterações. '
            'Um Word com alterações abre com elas: o texto inserido e excluído vira texto que se edita; a <b>formatação controlada</b> (w:rPrChange, w:pPrChange), a <b>marca de parágrafo</b> e o que está dentro de tabelas e desenhos também se aceitam e rejeitam.</p>',
            'Está bom?', []),
           ('V145-08', 'Números: meta, antes e medido', B,
            nums([('O que baixa ao abrir o app (compactado)', '+2%', '762,0 KB (v0.6.144)', '764,1 KB (+0,3%)', False),
                  ('Parte do Documento (compactado)', '+2%', '148,1 KB', '152,6 KB (+3,1%): marcar ao digitar e a barra precisam estar prontos ao abrir; Aceitar, Rejeitar e as janelas carregam no uso', True),
                  ('Estilos CSS', '+2%', '60,2 KB', '60,6 KB (+0,6%)', False),
                  ('Testes', 'todos passam', '951 regras', '958 regras (7 novas em testes/documento/alteracoes.test.mjs; 1 antiga vermelha: V145-09) · testar-alteracoes-doc 15/15 (1/15 na v0.6.144)', False)])
            + '<p>A parte do Documento passou da meta: R42 diz que tamanho não barra, mas fica escrito aqui.</p>',
            'Aceita os números?', []),
           ('V145-09', 'Pergunta: o teste antigo das ilhas (prova 2, 02/12)', C,
            '<p class="pergunta">O teste <code>testes/documento/prova2-ilhas.test.mjs</code> espera que a alteração controlada do POP de teste seja uma <b>ilha</b> (só para ver). '
            'Agora ela vira texto que se edita, com a marca de inserção (é o que faz o Aceitar e o Rejeitar funcionarem). O arquivo continua voltando igual, letra por letra (o teste de ida e volta passa). '
            'Não mexi no teste. <b>A (recomendada):</b> trocar só essa conferência para "a alteração vira texto com a marca de inserção". <b>B:</b> manter a alteração do Word como ilha (aí o Aceitar e o Rejeitar não funcionam nela).</p>',
            'A ou B? (Aprovado = A)', []),
           ('V145-10', 'Crítico (o que sobrou) e o que não deu para provar', B,
            '<p><b>Crítico:</b> na 1ª rodada, o Painel de Revisão tapava o começo das linhas (consertado: a folha anda para o lado). Detalhes que sobraram: os nomes do menu Aceitar com maiúscula em cada palavra (são os nomes do Word); '
            'a caixa de escolha da janela Opções tem a cara do navegador; no celular, o aviso cobre por um instante os botões do painel (sugestão S1 da v0.6.147).</p>'
            '<p><b>Limites (L-56):</b> (a) juntar ou separar parágrafos (Enter, apagar no começo da linha) não fica controlado; (b) mudar a formatação com o controle ligado não fica controlado (a formatação controlada que vem do Word funciona); '
            '(c) apagar tabela, imagem ou outro objeto com o controle ligado apaga sem marca; (d) texto movido do Word aparece como excluído e inserido; (e) sem "Bloquear Controle" com senha. <b>Não testado:</b> Word de verdade.</p>',
            'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.145.html')

# ---------------- v0.6.146 ----------------
pagina('v0.6.146', '0.7.5c Ortografia, Sinônimos, Idioma e AutoCorreção', 'v06146',
       '<div class="nums"><span>suíte nova 10/10 (na v0.6.145: 1/10)</span><span>5 regras novas</span><span>1 pergunta (teste antigo)</span><span>crítico: Nenhum bloqueio (2ª rodada)</span></div>'
       '<ul><li>Revisão › Revisão de Texto e Idioma, e o Editor na Página Inicial (W135, W281 a W283, W288, W518, W519), com o <b>corretor do navegador</b> e a <b>lista de sinônimos de código aberto</b> (VERO, do LibreOffice), como decidido.</li>'
       '<li>Ramo <code>lote0737</code>, em cima do <code>lote0736</code>. Não publicada. Nada a configurar no Firebase.</li></ul>',
       [
           ('V146-01', 'Revisão de Texto e Idioma na Revisão; Editor na Página Inicial', A,
            '<p><b>Ortografia e Gramática</b>, <b>Dicionário de Sinônimos</b>, <b>Contar Palavras</b> e o menu <b>Idioma</b> (Definir Idioma de Revisão e Opções de AutoCorreção). A Página Inicial ganhou o botão <b>Editor</b>, como no Word 365.</p>',
            'Está bom?', [('Antes', 'antes-pc-claro-faixa-revisao'), ('Depois', 'depois-pc-claro-faixa-revisao')]),
           ('V146-02', 'O painel Editor', A,
            '<p>Liga e desliga <b>Verificar ortografia enquanto digita</b> (o sublinhado vermelho do navegador; as sugestões ficam no botão direito, ou tocando e segurando no celular). '
            'Abaixo, a revisão do Vértice: espaço a mais, palavra repetida, espaço antes da pontuação, falta de espaço depois da vírgula, frase começando com minúscula e frase longa, cada uma com <b>Corrigir</b> e <b>Ignorar</b>.</p>',
            'Está bom?', [('Editor', 'depois-pc-claro-editor')]),
           ('V146-03', 'Dicionário de Sinônimos', A,
            '<p>Abre com a palavra do cursor; mostra os sentidos e os sinônimos. Clicar num sinônimo troca a palavra (com a mesma maiúscula); a lupa procura os sinônimos dele. '
            'A lista é a do <b>VERO</b> (LibreOffice pt_BR, Raimundo Moura e equipe, licença LGPL/MPL), com crédito no painel e em docs/CREDITOS.md. Ela baixa só no primeiro uso (953 KB compactado) e não entra no cache do app.</p>',
            'Está bom?', [('PC', 'depois-pc-claro-sinonimos'), ('Celular', 'depois-cel-claro-sinonimos')]),
           ('V146-04', 'Contar Palavras e Idioma', A,
            '<p><b>Contar Palavras</b>: páginas, palavras, caracteres com e sem espaços, parágrafos e linhas (do texto escolhido, quando houver). '
            '<b>Idioma</b>: marca o trecho em outro idioma ou "não verificar a ortografia"; vai para o Word como <code>w:lang</code> e <code>w:noProof</code>, e o corretor do navegador segue.</p>',
            'Está bom?', [('Contar Palavras', 'depois-pc-claro-contar'), ('Idioma', 'depois-pc-claro-idioma')]),
           ('V146-05', 'AutoCorreção ao digitar e a janela dela', A,
            '<p>Como no Word: <b>DUas INiciais</b>, <b>primeira letra da frase em maiúscula</b>, <b>cAPS LOCK</b> sem querer e a lista de trocas (nao por não, voce por você, (c) por ©, ... por …). '
            'A janela liga e desliga cada regra e deixa pôr ou tirar trocas; fica guardado neste aparelho.</p>',
            'Está bom?', [('Escuro', 'depois-pc-escuro-autocorrecao')]),
           ('V146-06', 'Números: meta, antes e medido', B,
            nums([('O que baixa ao abrir o app (compactado)', '+2%', '764,1 KB (v0.6.145)', '765,2 KB (+0,15%)', False),
                  ('Parte do Documento (compactado)', '+2%', '152,6 KB', '156,5 KB (+2,5%): a AutoCorreção ao digitar precisa estar pronta ao abrir; os painéis e janelas carregam no uso', True),
                  ('Lista de sinônimos (só no primeiro uso)', 'baixa no uso', '—', '2,8 MB (953 KB compactado)', False),
                  ('Testes', 'todos passam', '958 regras', '963 regras (5 novas em testes/documento/ortografia.test.mjs) · testar-ortografia-doc 10/10 (1/10 na v0.6.145)', False)]),
            'Aceita os números?', []),
           ('V146-07', 'Pergunta: o teste antigo de numeração (formatação, v0.6.105)', C,
            '<p class="pergunta">O teste <code>scripts/testar-formatacao-doc.mjs</code> digita "bolha no centro" num item de lista e espera minúsculo. Com a AutoCorreção, vira "Bolha no centro" '
            '(o Word faz igual: a primeira letra do parágrafo fica maiúscula). Não mexi no teste. <b>A (recomendada):</b> o teste passa a esperar a maiúscula, como no Word. '
            '<b>B:</b> desligar por padrão a "primeira letra da frase em maiúscula".</p>',
            'A ou B? (Aprovado = A)', []),
           ('V146-08', 'Crítico (o que sobrou) e o que não deu para provar', B,
            '<p><b>Crítico:</b> sem bloqueio. Detalhes: na faixa apertada, Dicionário de Sinônimos e Contar Palavras ficam só com o ícone; a lista de idiomas usa o azul do sistema; '
            'na lista do VERO há um sinônimo grudado ("açodadoacelerado"), que já vem assim no original (não mudei a lista).</p>'
            '<p><b>Limites (L-57):</b> (a) o Vértice não consegue ler os erros que o navegador acha: eles aparecem sublinhados no texto, mas não na lista do Editor; '
            '(b) a revisão do Editor é simples (não é gramática completa); (c) o idioma do corretor depende dos idiomas instalados no navegador; (d) Sinônimos sem internet na primeira vez não abre.</p>',
            'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.146.html')

# ---------------- v0.6.147 ----------------
pagina('v0.6.147', '0.7.5d Comparar, Combinar, Imprimir Marcações e Histórico de Versões', 'v06147',
       '<div class="nums"><span>suíte nova 8/8 (na v0.6.146: 1/8)</span><span>5 regras novas</span><span>2 perguntas (testes antigos)</span><span>crítico: Nenhum bloqueio (2ª rodada)</span></div>'
       '<ul><li>Revisão › Comparar e Combinar; Arquivo › Histórico de Versões e Imprimir Marcações (W309, W310, W019, W006). Fecha a aba Revisão (0.7.5).</li>'
       '<li>Ramo <code>lote0738</code>, em cima do <code>lote0737</code>. Não publicada. Nada a configurar no Firebase.</li></ul>',
       [
           ('V147-01', 'No Arquivo: Histórico de Versões e Imprimir Marcações', A,
            '<p><b>Histórico de Versões</b> fica em Informações (no lugar do antigo "Versões", que abria a linha do tempo do desfazer: ver V147-08). <b>Imprimir Marcações</b> fica ao lado do Imprimir e liga e desliga.</p>',
            'Está bom?', [('Antes', 'antes-pc-claro-faixa-arquivo'), ('Depois', 'depois-pc-claro-faixa-arquivo')]),
           ('V147-02', 'Histórico de Versões', A,
            '<p>As versões ficam dentro do documento, neste aparelho: uma <b>automática</b> antes da primeira mudança de cada vez que ele abre (no máximo uma a cada 10 minutos) e as que você salva com <b>Salvar Versão Agora</b> (com um motivo). '
            'Em cada uma: <b>Comparar</b> com a atual, <b>Abrir cópia</b> e <b>Restaurar</b> (a de antes fica guardada no histórico).</p>',
            'Está bom?', [('PC', 'depois-pc-claro-historico'), ('Escuro', 'depois-pc-escuro-historico'), ('Celular', 'depois-cel-claro-historico')]),
           ('V147-03', 'Comparar', A,
            '<p>Original e revisado: este documento, uma versão do histórico ou um Word. O resultado abre num <b>documento novo</b>, com o que saiu excluído e o que entrou inserido (Controlar Alterações), no nome escolhido, '
            'em Todas as Marcações. Compara parágrafo por parágrafo e, nos que mudaram, palavra por palavra; as alterações que já estavam contam como aceitas (como o Word).</p>',
            'Está bom?', [('Janela', 'depois-pc-claro-janela-comparar'), ('Resultado', 'depois-pc-claro-resultado-comparar')]),
           ('V147-04', 'Combinar', A,
            '<p>Igual ao Comparar, mas guarda as alterações que o revisado já tinha e junta os <b>comentários dos dois</b> (os do original ganham números novos, sem misturar).</p>', 'Está bom?', []),
           ('V147-05', 'Imprimir Marcações', A,
            '<p>Ligado (o padrão, como no Word): a impressão e o PDF saem como estão na tela (com as alterações) e com uma folha <b>Comentários</b> no fim (quem, quando, sobre que trecho e o texto). '
            'Desligado: sai o texto final, sem marcas e sem a folha.</p>', 'Está bom?', []),
           ('V147-06', 'Números: meta, antes e medido', B,
            nums([('O que baixa ao abrir o app (compactado)', '+2%', '765,2 KB (v0.6.146)', '768,1 KB (+0,4%)', False),
                  ('Parte do Documento (compactado)', '+2%', '156,5 KB', '156,0 KB (−0,3%): comparar e as janelas carregam no uso', False),
                  ('Nas quatro versões', '—', '146,0 KB (v0.6.143)', 'parte do Documento +6,8%; abrir o app +1,4%', False),
                  ('Testes', 'todos passam', '963 regras', '968 regras (5 novas em testes/documento/comparar.test.mjs) · testar-comparar-doc 8/8 (1/8 na v0.6.146)', False)]) + COMUM,
            'Aceita os números?', []),
           ('V147-07', 'Crítico (o que sobrou) e o que não deu para provar', B,
            '<p><b>Crítico:</b> na 1ª rodada, os painéis da direita cobriam a margem da folha (consertado: a folha anda para o lado) e o rótulo da janela era difícil (agora "Nome nas alterações"). '
            'Detalhes: as caixas de escolha da janela têm a cara do navegador; o botão Imprimir Marcações não mostra bem se está ligado.</p>'
            '<p><b>Limites (L-58):</b> (a) o Comparar não marca o que mudou dentro de tabelas e desenhos (vem a versão do revisado) nem a formatação; '
            '(b) as versões guardam o texto e as partes de texto: uma imagem apagada depois da versão não volta ao restaurar; (c) no máximo 12 versões e 1,5 MB (a mais antiga sai); '
            '(d) as versões não vão no arquivo Word (o Word também não guarda); (e) a folha de comentários do Imprimir é uma lista no fim, não balões na margem.</p>',
            'De acordo?', []),
           ('V147-08', 'Pergunta: o teste antigo do Arquivo (v0.6.110)', C,
            '<p class="pergunta">O teste <code>scripts/testar-arquivo-doc.mjs</code> espera o botão <b>Versões</b> (que abria a linha do tempo do desfazer) no Arquivo do Documento. Agora ali está o <b>Histórico de Versões</b> de verdade '
            '(a linha do tempo continua no botão da barra de cima). Não mexi no teste (2 casos vermelhos). <b>A (recomendada):</b> trocar o teste para o Histórico de Versões. <b>B:</b> deixar os dois botões no Arquivo.</p>',
            'A ou B? (Aprovado = A)', []),
           ('V147-09', 'Pergunta: o teste antigo do Imprimir (v0.6.106)', C,
            '<p class="pergunta">O teste <code>scripts/testar-imprimir-doc.mjs</code> espera que o POP de teste imprima as mesmas 4 folhas da tela. Ele tem um comentário, então com Imprimir Marcações ligado sai a folha <b>Comentários</b> (5 folhas). '
            'Não mexi no teste (3 casos vermelhos). <b>A (recomendada):</b> o teste conta a folha de comentários quando houver comentário. <b>B:</b> Imprimir Marcações desligado por padrão (a folha só sai quando ligar).</p>',
            'A ou B? (Aprovado = A)', []),
           ('S1', 'Sugestão: no celular, o aviso acima dos painéis', C,
            '<p class="sug">No celular, o aviso de baixo ("Versão salva.", "Controlar Alterações ligado") cobre por uns segundos os botões dos painéis (Comentários, Revisão, Histórico). '
            'Sugiro, no app inteiro, subir o aviso quando houver painel embaixo. Só faço com o seu "aprovado".</p>',
            'Aprova?', []),
       ], 'aprovacao-vertice-v0.6.147.html')
