"""Vértice Docs — páginas de aprovação das v0.6.138 a v0.6.141 (0.7.2e Quebras e Colunas, 0.7.2f seções diferentes,
0.7.4a aba Desenvolvedor e Controles de Conteúdo, 0.7.4b Restringir Edição). Uma página por versão.
Uso: python3 scripts/montar-aprovacao-v06138-a-v06141.py <pasta com p138 p139 p140 p141> <pasta de saída>"""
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

# ---------------- v0.6.138 ----------------
pagina('v0.6.138', '0.7.2e Quebras e Colunas', 'p138',
       '<div class="nums"><span>suíte nova 16/16 (na v0.6.137: 4/16)</span><span>929 regras</span><span>36 suítes do Documento</span><span>navegador 276/276</span><span>crítico: Nenhum bloqueio (2ª rodada)</span></div>'
       '<ul><li>Layout › Quebras (as do Word) e Layout › Colunas (prontas e Mais Colunas), com o texto correndo nas colunas da folha (W213, W214, W480).</li>'
       '<li>Ramo <code>lote0728</code>, em cima da v0.6.137 publicada. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork foi mexido.</li></ul>',
       [
           ('V138-01', 'Layout › Quebras como no Word', A,
            '<p>O menu Quebras tem as duas partes do Word: <b>Quebras de Página</b> (Página, Coluna e Quebra Automática de Texto) e <b>Quebras de Seção</b> (Próxima Página, Contínua, Página Par e Página Ímpar). '
            'A quebra de coluna também vai pelo teclado: <b>Ctrl+Shift+Enter</b>. Backspace logo depois tira a quebra (de coluna ou de seção), como no Word. '
            'A Página Par e a Página Ímpar deixam uma folha em branco quando precisa, como o Word.</p>',
            'Está bom?', [('Antes (só Página)', 'antes-pc-claro-quebras'), ('Depois (PC)', 'depois-pc-claro-quebras'), ('Depois (celular, escuro)', 'depois-celular-escuro-quebras')]),
           ('V138-02', 'Layout › Colunas e a janela Mais Colunas', A,
            '<p>Uma, Duas, Três, Esquerda (estreita à esquerda) e Direita, e a janela <b>Colunas</b> com as Predefinidas desenhadas, o número de colunas, a largura e o espaço de cada uma, '
            '"Colunas de mesma largura" e "Linha entre colunas". Vale para a seção do cursor ("Aplicar a: esta seção"). O que não muda volta igual (1,25 cm fica 708, como o Word grava).</p>',
            'Está bom?', [('Menu Colunas', 'depois-pc-claro-menu-colunas'), ('Janela Colunas (escuro)', 'depois-pc-escuro-janela'), ('Três colunas com linha entre', 'depois-pc-claro-tres'), ('Janela no celular', 'depois-celular-claro-janela')]),
           ('V138-03', 'O texto nas colunas, a seção Contínua e as colunas equilibradas', A,
            '<p>O texto corre na 1ª coluna e passa para o alto da 2ª; o parágrafo que não cabe continua na coluna seguinte (o resto dele anda para lá). '
            'Com uma quebra <b>Contínua</b>, o título fica numa coluna só em cima e as colunas começam embaixo dele na mesma folha; antes de outra Contínua, as colunas ficam do mesmo tamanho (o Word "equilibra"). '
            'No documento de duas colunas o LibreOffice dá o mesmo número de folhas que o Vértice.</p>',
            'Está bom?', [('POP com título, duas colunas e assinatura', 'depois-pc-claro-pop'), ('No celular', 'depois-celular-claro-pop'), ('Escuro', 'depois-pc-escuro-pop')]),
           ('V138-04', 'As quebras na tela só com o ¶ ligado', A,
            '<p>Com o ¶ (Mostrar tudo) ligado, cada quebra aparece como no Word: a linha pontilhada com o nome (Quebra de Página, Quebra de Coluna, Quebra de Seção (Contínua) e as outras). Com o ¶ desligado, nada aparece.</p>'
            '<p class="alerta">Quando a linha do texto chega até a borda da coluna, o nome da quebra é cortado na borda (o Word também só desenha o que cabe).</p>',
            'Está bom?', [('Marcas com o ¶ ligado', 'depois-pc-claro-marcas'), ('Celular', 'depois-celular-claro-marcas')]),
           ('V138-05', 'Colunas de larguras diferentes (Esquerda e Direita)', A,
            '<p>Cada bloco é medido na largura da coluna onde cai, até a conta parar de mudar (o crítico achou texto por cima na 1ª rodada; corrigido).</p>',
            'Está bom?', [('Esquerda', 'depois-pc-claro-esquerda'), ('Esquerda no celular (escuro)', 'depois-celular-escuro-esquerda')]),
           ('V138-06', 'Números: meta, antes e medido', B,
            nums([('Parte do Documento (compactado)', '+2%', '133,6 KB (v0.6.137)', '140,4 KB (+5,1%): o motor de seções e colunas (colunas.js, secoes.js, comandosSecoes.js) entra com o editor', True),
                  ('O que baixa ao abrir o app', '+2%', '752,9 KB', '754,0 KB (+0,14%)', False), ('Estilos CSS', '+2%', '58,3 KB', '58,7 KB (+0,8%)', False),
                  ('Testes', 'todos passam', '917 regras', '929 regras · suíte nova testar-colunas-doc 16/16 (4/16 na v0.6.137) · as 36 suítes do Documento · navegador 276/276 · paginação 6/6 · ida e volta 55 · Word de fora 5/5 · auditorias: nenhuma lente piorou', False)],
                 '<p>O tamanho acima da meta tem uma sugestão para baixar (S1, na página da v0.6.141).</p>'),
            'Aceita os números?', []),
           ('V138-07', 'O que veio junto, crítico (o que sobrou) e o que não deu para provar', B,
            '<p><b>O que veio junto:</b> (1) os testes agora sobem o servidor só enquanto rodam (<code>scripts/servirPasta.mjs</code> e <code>comServidor.mjs</code>), porque o servidor solto em segundo plano não é permitido (sua regra R05); '
            '(2) o teste do navegador ganhou DE e ATE para rodar em duas partes à vista (cada parte cabe em 10 minutos). Nenhum teste antigo mudou de conferência. '
            '(3) Nesta versão, Margens, Orientação e Tamanho mudam todas as seções juntas (na v0.6.139 passam a valer por seção).</p>'
            '<p><b>Crítico (detalhes que ficaram):</b> os 5 itens do menu Colunas usam o mesmo ícone (o Word desenha cada divisão); os ícones das 4 quebras de seção são quase iguais; no celular, o rótulo "Esquerda" encosta no cartão da janela.</p>'
            '<p><b>Limites (L-50):</b> o resto do parágrafo que passa para uma coluna de outra largura fica com a largura da 1ª; tabela não se divide entre colunas (passa inteira se couber); quebra de coluna no meio do parágrafo (sem estar no fim) de arquivos do Word não é seguida. '
            '<b>Não testado:</b> Word de verdade (o juiz foi o LibreOffice e o python-docx), aba do Cwork e celular de verdade.</p>',
            'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.138.html')

# ---------------- v0.6.139 ----------------
pagina('v0.6.139', '0.7.2f seções diferentes', 'p139',
       '<div class="nums"><span>suíte nova 12/12 (na v0.6.138: 1/12)</span><span>931 regras</span><span>suítes do Documento passam</span><span>crítico: Nenhum bloqueio (3ª rodada)</span></div>'
       '<ul><li>Tudo da página por seção (orientação, margens, papel, colunas, cabeçalho e rodapé), Vincular ao Anterior, Anterior e Próxima (W171, W474, W475).</li>'
       '<li>Ramo <code>lote0729</code>, em cima do <code>lote0728</code>. Não publicada. Nada a configurar no Firebase.</li></ul>',
       [
           ('V139-01', 'Cada seção com a sua folha: em pé e deitada no mesmo documento', A,
            '<p>Margens, Orientação, Tamanho e a janela Configurar Página mudam a <b>seção do cursor</b> (o Word faz assim). As folhas de tamanhos diferentes ficam uma embaixo da outra, centralizadas; '
            'o texto da folha deitada usa a largura dela. No Imprimir/PDF, cada folha sai no papel da sua seção. A numeração recomeça na seção que pede (Começar em).</p>',
            'Está bom?', [('Antes (tudo deitado)', 'antes-pc-claro-folhas'), ('Depois: 1ª em pé, 2ª deitada', 'depois-pc-claro-folhas'), ('Celular (escuro)', 'depois-celular-escuro-folhas')]),
           ('V139-02', 'Cabeçalho da seção 2: "-Seção 2-", "Igual ao Anterior", Anterior e Próxima', A,
            '<p>O rótulo do cabeçalho diz a seção e, quando ele é o da seção de cima, mostra <b>Igual ao Anterior</b> (como o Word). A aba Cabeçalho e Rodapé ganhou, em Navegação, <b>Anterior</b>, <b>Próxima</b> e <b>Vincular ao Anterior</b>.</p>',
            'Está bom?', [('PC', 'depois-pc-claro-cab-vinculado'), ('Celular (duas linhas)', 'depois-celular-claro-cab-vinculado'), ('Escuro', 'depois-pc-escuro-cab-vinculado')]),
           ('V139-03', 'Vincular ao Anterior desligado: a seção ganha o seu cabeçalho', A,
            '<p>Desligar faz uma cópia do cabeçalho que valia; mudar nela não muda a seção de cima. Ligar de novo volta a mostrar o da seção de cima (como o Word).</p>',
            'Está bom?', [('Cabeçalho próprio (" · Anexo A")', 'depois-pc-claro-cab-proprio'), ('Celular', 'depois-celular-claro-cab-proprio')]),
           ('V139-04', 'Configurar Página com "Aplicar a"', A,
            '<p>Com mais de uma seção, a janela tem <b>Aplicar a: Esta seção / No documento inteiro</b>.</p>',
            'Está bom?', [('Janela (PC)', 'depois-pc-claro-configurar'), ('Escuro', 'depois-pc-escuro-configurar')]),
           ('V139-05', 'Números: meta, antes e medido', B,
            nums([('Parte do Documento (compactado)', '+2%', '140,4 KB (v0.6.138)', '142,7 KB (+1,7%)', False), ('O que baixa ao abrir o app', '+2%', '754,0 KB', '754,6 KB (+0,08%)', False), ('Estilos CSS', '+2%', '58,7 KB', '58,8 KB (+0,2%)', False),
                  ('Testes', 'todos passam', '929 regras', '931 regras · testar-secoes-doc 12/12 (1/12 na v0.6.137 e na v0.6.138) · colunas 16/16 · as suítes do Documento · paginação 6/6 · ida e volta 55', False)]),
            'Aceita os números?', []),
           ('V139-06', 'O que veio junto, crítico (o que sobrou) e o que não deu para provar', B,
            '<p><b>O que veio junto:</b> o PDF/Imprimir passou a usar uma página com nome por tamanho de folha (@page); o editor agora sabe a folha de cada seção (secoesFolhas.js). </p>'
            '<p><b>Crítico (detalhes):</b> o botão Vincular ao Anterior parece igual ligado e desligado; "Próxima" não fica cinza na última seção; o "Fechar" do cabeçalho no PC tem 20 px (já era assim); no celular a folha deitada passa da largura da tela (já era assim).</p>'
            '<p><b>Limites (L-51):</b> seção Contínua com papel ou orientação diferente começa folha nova (como o Word); as margens de cima e de baixo valem pela seção que começa a folha. <b>Não testado:</b> Word de verdade, impressora de verdade.</p>',
            'De acordo?', []),
           ('S2', 'Sugestão: os campos espremidos do Configurar Página no celular', C,
            '<p class="sug">No celular, os campos de número da janela Configurar Página (Superior, Inferior, Largura...) têm uns 23 px de largura e o número não aparece. <b>Já é assim na versão do ar (v0.6.137)</b>: não foi esta versão. '
            'Sugiro consertar numa versão pequena (os campos em uma coluna no celular). Só faço com o seu "aprovado".</p>',
            'Aprova consertar?', []),
       ], 'aprovacao-vertice-v0.6.139.html')

# ---------------- v0.6.140 ----------------
pagina('v0.6.140', '0.7.4a aba Desenvolvedor e Controles de Conteúdo', 'p140',
       '<div class="nums"><span>suíte nova 15/15 (na v0.6.137: 1/15)</span><span>935 regras</span><span>LibreOffice lê os valores</span><span>crítico: Nenhum bloqueio (2ª rodada)</span></div>'
       '<ul><li>Aba Desenvolvedor (ligada uma vez em Exibir) com os Controles de Conteúdo do Word, Modo de Design e Propriedades (W346 a W356).</li>'
       '<li>Ramo <code>lote0730</code>, em cima do <code>lote0729</code>. Não publicada. Nada a configurar no Firebase.</li></ul>',
       [
           ('V140-01', 'Exibir › Desenvolvedor liga a aba (fica ligada neste aparelho)', A,
            '<p>Quem só escreve não vê a aba. O botão <b>Desenvolvedor</b> em Exibir › Mostrar liga a aba, que fica depois de Exibir, como no Word. A escolha fica guardada no aparelho.</p>',
            'Está bom?', [('Antes', 'antes-pc-claro-exibir'), ('Exibir com o botão', 'depois-pc-claro-exibir'), ('A aba Desenvolvedor', 'depois-pc-claro-aba'), ('Celular', 'depois-celular-claro-aba')]),
           ('V140-02', 'Os 9 controles, preenchidos no clique', A,
            '<p><b>Texto Formatado, Texto Simples, Imagem, Galeria de Blocos, Caixa de Seleção, Caixa de Combinação, Lista Suspensa, Seletor de Data e Seção Repetida.</b> '
            'O controle entra com o "Clique ou toque aqui" cinza. O clique abre um painel pequeno para preencher (texto, item da lista, calendário, foto, itens da seção repetida, bloco pronto); a caixa marca e desmarca na hora. '
            'O Word salvo leva cada controle no XML do Word (w:sdt) e volta igual ao abrir de novo.</p>',
            'Está bom?', [('Ficha preenchida', 'depois-pc-claro-ficha'), ('Painel da lista (escuro)', 'depois-pc-escuro-painel-lista'), ('Calendário', 'depois-pc-claro-painel-data'), ('Seção Repetida', 'depois-pc-claro-painel-repetida'), ('Celular', 'depois-celular-claro-ficha')]),
           ('V140-03', 'Modo de Design e Propriedades', A,
            '<p>No Modo de Design, cada controle mostra as marcas azuis com o título (como o Word) e o clique escolhe o controle em vez de preencher. '
            '<b>Propriedades</b>: Título, Marca, "O controle não pode ser excluído", "O conteúdo não pode ser editado", os itens da lista (adicionar, subir, descer, remover), o jeito da data e "Permitir retornos de carro" no texto simples.</p>',
            'Está bom?', [('Modo de Design', 'depois-pc-claro-design'), ('Propriedades', 'depois-pc-claro-propriedades'), ('Propriedades no celular (escuro)', 'depois-celular-escuro-propriedades')]),
           ('V140-04', 'Números: meta, antes e medido', B,
            nums([('Parte do Documento (compactado)', '+2%', '142,7 KB (v0.6.139)', '151,5 KB (+6,1%): os controles (controlesDoc.js, comandosControles.js) entram com o editor; o painel e as janelas carregam no uso', True),
                  ('O que baixa ao abrir o app', '+2%', '754,6 KB', '756,3 KB (+0,22%)', False), ('Estilos CSS', '+2%', '58,8 KB', '59,5 KB (+1,1%)', False),
                  ('Testes', 'todos passam', '931 regras', '935 regras · testar-controles-doc 15/15 (1/15 na v0.6.137) · as suítes do Documento', False)],
                 '<p>Sugestão para baixar: S1, na página da v0.6.141.</p>'),
            'Aceita os números?', []),
           ('V140-05', 'Crítico (o que sobrou) e o que não deu para provar', B,
            '<p><b>Crítico (detalhes):</b> o "×" de tirar item é um sinal de texto; no celular os painéis ficam puxados para a direita; o campo "Nome de exibição" das Propriedades é baixo; no Modo de Design as etiquetas dos blocos ficam apertadas; o botão Modo de Design ligado é fraco no tema escuro.</p>'
            '<p><b>Limites (L-52):</b> o texto do controle se escreve pelo painel (não direto na folha); a Seção Repetida repete parágrafos (não linhas de tabela); a caixa usa sempre ☐ e ☒; a Galeria tem 3 blocos nossos (Responsável e data, Elaborado/Revisado/Aprovado, Observações). '
            '<b>Não testado:</b> Word de verdade (o juiz foi o LibreOffice e o python-docx).</p>',
            'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.140.html')

# ---------------- v0.6.141 ----------------
pagina('v0.6.141', '0.7.4b Restringir Edição e Proteger Documento', 'p141',
       '<div class="nums"><span>suíte nova 9/9 (na v0.6.137: 1/9)</span><span>937 regras</span><span>navegador 276/276</span><span>1 pergunta</span><span>crítico: Nenhum bloqueio (3ª rodada)</span></div>'
       '<ul><li>Restringir Edição e Proteger Documento com senha opcional do jeito do Word (W015, W312).</li>'
       '<li>Ramo <code>lote0731</code>, em cima do <code>lote0730</code>. As quatro (v0.6.138 a v0.6.141) vão juntas com o seu "pode publicar". Nada a configurar no Firebase.</li></ul>',
       [
           ('V141-01', 'Onde fica: Arquivo › Proteger Documento e Desenvolvedor › Proteger › Restringir Edição', A,
            '<p>Os dois abrem a mesma janela, como os lugares do Word.</p>',
            'Está bom?', [('Antes (Arquivo)', 'antes-pc-claro-arquivo'), ('Arquivo com Proteger Documento', 'depois-pc-claro-arquivo'), ('Desenvolvedor › Proteger', 'depois-pc-claro-aba')]),
           ('V141-02', 'A janela Restringir Edição e a senha do jeito do Word', A,
            '<p>"Permitir apenas este tipo de edição": <b>Sem alterações (Somente leitura)</b>, <b>Comentários</b> ou <b>Preenchendo formulários</b>, e a senha opcional digitada duas vezes. '
            'A senha vai embaralhada dentro do arquivo (w:documentProtection no settings.xml, SHA-512 com 100.000 voltas e sal aleatório); <b>a senha não fica em lugar nenhum</b>. '
            'O resultado confere com o algoritmo do Word refeito à parte (em Python) e com o exemplo do padrão ("Example" = 64CEED7E). A proteção da ficha da Cadeia que veio do seu Word tem exatamente o mesmo formato.</p>',
            'Está bom?', [('Janela (PC)', 'depois-pc-claro-janela'), ('Celular (escuro)', 'depois-celular-escuro-janela')]),
           ('V141-03', 'Documento protegido: só os campos; Parar Proteção pede a senha', A,
            '<p>Em "Preenchendo formulários", o texto não muda e os controles (v0.6.140) continuam preenchíveis. Em "Somente leitura", nada muda. '
            'Parar Proteção pede a senha: errada, avisa e continua protegido; certa, volta a editar. O Word salvo protegido abre protegido no Vértice.</p>'
            '<p class="alerta">"Comentários" fica como só leitura até a aba Revisão (0.7.5), que traz os comentários.</p>',
            'Está bom?', [('Protegido (aviso)', 'depois-pc-claro-protegido'), ('Senha errada', 'depois-pc-claro-senha-errada'), ('Celular', 'depois-celular-claro-senha-errada')]),
           ('V141-04', 'Pergunta: documento do Word que já vem protegido (a ficha da Cadeia)', C,
            '<p class="pergunta">A ficha de exemplo da Cadeia de Custódia (do seu Word, anonimizada) já vem protegida no Word: "só preencher os campos", <b>com senha</b>. '
            'Agora o Vértice respeita essa proteção, como o Word: o documento abre travado e só os campos se preenchem; para mexer no texto, é preciso <b>Parar Proteção com a senha</b>.<br>'
            'Por isso um teste antigo ficou vermelho: <code>testar-cabecalho-doc</code> 12 de 13 ("abrir e fechar o cabeçalho de um .docx do Word sem escrever"), porque o documento protegido não abre o cabeçalho. <b>Não mudei o teste.</b><br><br>'
            '<b>A (recomendo):</b> seguir o Word (como está agora). Se aprovar, o teste antigo passa a usar uma cópia sem proteção.<br>'
            '<b>B:</b> abrir com um aviso ("protegido no Word") e deixar editar; a proteção volta igual no arquivo.</p>',
            'A ou B? (responda no comentário)', []),
           ('V141-05', 'Números das quatro versões juntas', B,
            nums([('Parte do Documento (compactado)', '+2% por versão', '151,5 KB (v0.6.140)', '154,7 KB (+2,1%): protecaoDoc.js entra com o editor', True),
                  ('Parte do Documento, as quatro juntas', '', '133,6 KB (v0.6.137, no ar)', '154,7 KB (+15,8%)', True),
                  ('O que baixa ao abrir o app (as quatro)', '+2%', '752,9 KB', '756,6 KB (+0,5%)', False), ('Estilos CSS (as quatro)', '+2%', '58,3 KB', '59,5 KB (+2,1%)', True),
                  ('Testes', 'todos passam', '917 regras (v0.6.137)', '937 regras · protecao 9/9 · controles 15/15 · seções 12/12 · colunas 16/16 · navegador 276/276 · paginação 6/6 · ida e volta 55 · Word de fora 5/5 · auditorias: nenhuma lente piorou · <b>cabeçalho 12/13 (V141-04)</b>', True)]),
            'Aceita os números?', []),
           ('V141-06', 'O que veio junto, crítico (o que sobrou) e o que não deu para provar', B,
            '<p><b>O que veio junto:</b> no teste novo dos controles (v0.6.140) a contagem de botões da aba passou a deixar de fora o "Restringir Edição", que entrou no grupo Proteger (o teste é desta entrega, ainda não aprovado). '
            'Os comandos de abrir a janela e Parar Proteção valem com o documento protegido.</p>'
            '<p><b>Crítico (detalhes):</b> no PC os rótulos de senha ocupam duas linhas; o campo de senha não fica vermelho no erro (só o texto); com o documento protegido, o sinal é só o aviso curto.</p>'
            '<p><b>Limites (L-53):</b> sem Restrições de formatação e sem exceções por pessoa; senha de Word antigo com outro embaralhamento não é conferida (avisa). '
            '<b>Não testado:</b> tirar a proteção com a senha no Word de verdade (o hash confere com o algoritmo do Word refeito à parte e com o exemplo do padrão).</p>',
            'De acordo?', []),
           ('S1', 'Sugestão: carregar no uso o que só alguns documentos usam', C,
            '<p class="sug">Das quatro versões, a parte do Documento cresceu 21 KB. Dá para baixar parecido com a v0.6.137: o motor de colunas e seções só carrega quando o documento tem seção ou coluna; '
            'os controles, quando o documento tem controle ou a aba Desenvolvedor é usada; a senha (SHA-512), quando se protege ou se para a proteção. Estimo uns 12 a 15 KB a menos. Só faço com o seu "aprovado".</p>',
            'Aprova?', []),
       ], 'aprovacao-vertice-v0.6.141.html')
