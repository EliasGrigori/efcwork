"""Vértice Docs — páginas de aprovação da v0.6.148 (0.7.6a Notas de Rodapé e Sumário) e da v0.6.149 (Campos do Cwork no Word e o pedido
do Cwork preenchendo o Word; aviso do Cwork e Esc). Uma página por versão.
Uso: python3 scripts/montar-aprovacao-v06148-v06149.py <pasta com v0.6.148/fotos e v0.6.149/fotos> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.tab{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}.tab th,.tab td{border:1px solid #d8cfbd;padding:5px 8px;text-align:left;vertical-align:top}'
         '.tab th{background:#f3ecdc}.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}.acima{background:#fde7e4;font-weight:700}'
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


A, B, C = 'A. O que entrou', 'B. Números e o que não deu para provar', 'C. Perguntas'
COMUM = ('<p><b>Regressão (no estado final, v0.6.149):</b> 995 regras passam; navegador 276/276 (2 pulados pelo servidor de teste); as 40 suítes do Documento, '
         'as 4 da aba Revisão e as 3 novas passam; paginação 6/6 contra o LibreOffice; ida e volta 55; Word de fora 5/5; mensagem "arquivo" 5/5; regra de segurança 6/6.</p>')

pagina('v0.6.148', '0.7.6a Notas de Rodapé e Sumário', 'v0.6.148',
       '<div class="nums"><span>suítes novas: notas 15/15 e sumário 16/16 (na v0.6.147 param no começo)</span><span>16 regras novas</span><span>navegador 276/276</span></div>'
       '<ul><li>A aba Referências no Documento, com os dois primeiros grupos do Word (W233 a W241): Sumário e Notas de Rodapé. Legendas, Citações, Índice e o resto do lote 0.7.6 vêm depois.</li>'
       '<li>Ramo <code>lote0739</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork foi mexido.</li></ul>',
       [
           ('V148-01', 'A aba Referências', A,
            '<p>Entre Layout e Revisão, como no Word: grupo <b>Sumário</b> (Sumário, Atualizar Tabela, Adicionar Texto) e grupo <b>Notas de Rodapé</b> (Inserir Nota de Rodapé, Inserir Nota de Fim, Próxima Nota com o menu da anterior e das notas de fim, Mostrar Notas). '
            'A setinha no canto do grupo abre as opções das notas.</p>',
            'Está bom?', [('Antes (v0.6.147)', 'antes-pc-faixa'), ('Depois', 'depois-pc-faixa')]),
           ('V148-02', 'Notas de rodapé no pé da folha', A,
            '<p>O número entra no texto, pequeno e em cima, e a nota aparece no pé da mesma folha, com o tracinho de separação. O cursor vai direto para a nota: escreva e aperte Esc (ou Enter) para voltar ao texto. '
            'Os números seguem a ordem do texto (nota nova no meio renumera as outras). Muita nota numa folha empurra o texto para a seguinte. Apagar o número no texto tira a nota.</p>',
            'Está bom?', [('Claro: sumário, notas de rodapé no pé e a nota de fim', 'depois-pc-sumario-notas'), ('Escuro', 'depois-pc-escuro')]),
           ('V148-03', 'Notas de fim, Próxima, Anterior e Mostrar Notas', A,
            '<p>A nota de fim vai para o fim do documento, em algarismos romanos (i, ii, iii), como no Word. <b>Próxima</b> e <b>Anterior</b> levam o cursor de número em número; <b>Mostrar Notas</b> leva para a nota do número escolhido.</p>',
            'Está bom?', []),
           ('V148-04', 'Opções das notas', A,
            '<p>Formato (1, 2, 3; a, b, c; A, B, C; i, ii, iii; I, II, III; *, †, ‡), onde a contagem começa e <b>Converter</b> todas as notas de rodapé em notas de fim (ou o contrário). A janela mostra como vai ficar.</p>',
            'Está bom?', [('Janela', 'depois-pc-janela-opcoes')]),
           ('V148-05', 'Sumário automático', A,
            '<p>Pelos estilos Título 1, 2 e 3: <b>Tabela Automática 1</b> (título "Sumário") e <b>2</b> (título "Conteúdo"), com os pontinhos até o número da página, o nível 2 mais para dentro. '
            '<b>Tabela Manual</b> põe linhas de exemplo para digitar. <b>Ctrl+clique</b> na linha (no computador) ou <b>um toque</b> (no celular) leva ao título; arrastar o dedo não leva.</p>',
            'Está bom?', [('Menu Sumário', 'depois-pc-menu-sumario')]),
           ('V148-06', 'Sumário Personalizado, Atualizar, Adicionar Texto e Remover', A,
            '<p><b>Personalizado</b>: título (ou nenhum), níveis de 1 a 9, mostrar e alinhar os números, preenchimento (pontinhos, traços, linha ou nada) e links. '
            '<b>Atualizar Tabela</b> pergunta, como o Word: só os números de página ou a tabela inteira (títulos novos, mudados e apagados). '
            '<b>Adicionar Texto</b> põe o parágrafo como Título 1, 2 ou 3 (ou tira do sumário). <b>Remover Sumário</b> tira todos.</p>',
            'Está bom?', [('Janela', 'depois-pc-janela-sumario')]),
           ('V148-07', 'No Word e no LibreOffice', A,
            '<p>As notas vão em <code>footnotes.xml</code> e <code>endnotes.xml</code>, com o formato e o começo nas configurações; o sumário vai como o campo TOC do Word (com links e números de página) e cada título ganha o indicador. '
            'O LibreOffice abre e mostra as notas e o sumário com os pontinhos; abrir o Word de volta no Vértice traz tudo.</p>',
            'Está bom?', []),
           ('V148-08', 'Números', B,
            nums([('Arquivos do app (compactado, todos)', '+2%', '1.045,2 KB (v0.6.147)', '1.062,0 KB (+1,6%): as notas e o sumário carregam no uso', False),
                  ('Testes', 'todos passam', '968 regras', '984 regras (16 novas: notas e sumário) · notas 15/15, sumário 16/16', False)]) + COMUM,
            'Aceita os números?', []),
           ('V148-09', 'O que não deu para provar e os limites', B,
            '<p><b>Limites (L-59):</b> (a) em documento com seções diferentes (página deitada no meio, por exemplo) as notas de rodapé aparecem, mas não reservam lugar no pé da folha; '
            '(b) a formatação dentro da nota (negrito, itálico) se perde quando você edita a nota no Vértice; (c) título dentro de tabela não entra no sumário; '
            '(d) como no Word, o sumário não se atualiza sozinho: use Atualizar Tabela depois de mudar os títulos.</p>',
            'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.148.html')

pagina('v0.6.149', 'Campos do Cwork no Word e o pedido do Cwork preenchendo o Word', 'v0.6.149',
       '<div class="nums"><span>suíte nova 16/16 (na v0.6.148 só passa o caso "sem erros no console")</span><span>11 regras novas</span><span>navegador 276/276</span></div>'
       '<ul><li>A seção 0 da lista do Cwork de 05/12: preencher os formulários em Word como já funciona com o Excel. Mais os itens 1 (Esc) e o aviso que ficava preso embaixo (o seu print).</li>'
       '<li>Ramo <code>lote0740</code>, em cima da v0.6.148. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork foi mexido: a parte dele (o kit mandar o Word como documento) vai no texto para a conversa do Cwork.</li></ul>',
       [
           ('V149-01', 'Arquivo › Campos do Cwork também no Documento', A,
            '<p>O mesmo botão da planilha, no grupo Cwork do Arquivo do Documento. Abre o painel ao lado da folha com o mesmo dicionário de campos (empresa, laboratório, envio, coleta, análise, lista de amostras…).</p>',
            'Está bom?', [('Antes (v0.6.148)', '00-antes-pc-aba-arquivo'), ('Depois', '01-pc-aba-arquivo-campos')]),
           ('V149-02', 'Marcar o campo no Word', A,
            '<p>Ponha o cursor no lugar (no texto ou numa célula) e toque em <b>Marcar</b>. O campo vira um <b>Controle de Conteúdo</b> do Word com o rótulo cinza ([OS], [Data da coleta]) e a marca do campo (<code>efc_coleta_os</code>, igual ao nome da planilha). '
            'O Word do computador mostra e guarda o campo do mesmo jeito. No painel: <b>Ir</b> (a lupa), <b>+</b> (o mesmo campo em outro lugar) e <b>Tirar</b> (a lixeira); dá para procurar o campo pelo nome.</p>',
            'Está bom?', [('Painel e o modelo de teste com os campos marcados', '02-pc-painel-campos')]),
           ('V149-03', 'A lista de amostras', A,
            '<p>Marque as colunas da lista (Nº, Identificação, Data…) numa linha da tabela: essa linha se repete, <b>uma por amostra</b>. No Word a tabela cresce: não há limite de linhas como na planilha.</p>',
            'Está bom?', []),
           ('V149-04', 'O pedido do Cwork preenche o Word', A,
            '<p>O Cwork manda a mesma mensagem que já manda para a planilha. O Vértice abre uma <b>cópia preenchida</b> (o modelo não muda): os dados entram com a letra do texto em volta, a data no jeito do Brasil e uma linha por amostra. '
            'Dá para escrever à mão no que faltar. Botões: <b>Imprimir</b>, <b>Baixar PDF</b> (pela janela de imprimir, "Salvar como PDF", como o resto do Documento), <b>Baixar Word</b> e <b>Agora não</b>. '
            'Imprimir e PDF avisam o Cwork que saiu. Campo que o Word não tem: o Vértice recusa e avisa o Cwork (igual à planilha).</p>',
            'Está bom?', [('PC: a cópia preenchida', '03-pc-pedido-word')]),
           ('V149-05', 'Uma ficha por análise e tudo numa só', A,
            '<p>"Uma ficha por análise": cada análise numa folha, uma depois da outra, cada uma começando numa página nova, no mesmo documento (sai tudo numa impressão só). "Tudo numa só": uma folha.</p>',
            'Está bom?', [('Celular: duas folhas', '05-cel-pedido-word')]),
           ('V149-06', 'O Word que chega do Cwork (Levar para o Vértice e o kit)', A,
            '<p>Antes, um .docx mandado pelo Cwork era recusado ("o Documento chega na v0.7.0"). Agora entra como documento do Vértice, na pasta certa, e abre no Documento com os campos. '
            'É o que o Cwork precisa para mandar o Word como documento, e não mais como PDF.</p>',
            'Está bom?', []),
           ('V149-07', 'O aviso do Cwork que não saía', A,
            '<p>O aviso "O Cwork pediu para imprimir" voltava a cada troca de tela enquanto o pedido estivesse esperando, e parecia preso embaixo. Agora: aparece <b>uma vez só</b> por pedido, '
            'some sozinho como antes, tem um <b>X</b> para fechar na hora e não aparece por cima do próprio pedido quando o Cwork já abriu a tela dele.</p>',
            'Está bom?', [('Antes (o seu print)', '00-antes-cel-aviso-preso'), ('Depois, celular', '06-cel-aviso-com-x'), ('Depois, PC', '04-pc-aviso-com-x')]),
           ('V149-08', 'Esc solta o Pincel, o Lápis e a Borracha', A,
            '<p>Item 1 da lista do Cwork: logo depois de ligar uma dessas ferramentas (com o foco ainda no botão da faixa), o Esc não soltava. Agora solta de qualquer lugar (menos com uma janela ou menu aberto, que o Esc fecha primeiro).</p>',
            'Está bom?', []),
           ('V149-09', 'Itens da lista do Cwork que já estavam feitos', A,
            '<p>A lista do Cwork achava que o Vértice estava na v0.6.143. Estes já estavam no ar desde 02/12 e foram conferidos de novo: '
            '<b>3</b> a mensagem "arquivo" no <code>#/abrir</code> com várias abas (v0.6.100, teste 5/5); <b>4</b> as pastas com permissão (v0.6.99); '
            '<b>8</b> a regra de segurança igual à do Cwork (v0.6.101, teste 6/6); <b>5</b> as 3 perguntas da P3 (respondidas de novo no texto para o Cwork).</p>',
            'De acordo?', []),
           ('V149-10', 'Números', B,
            nums([('Abrir o app (compactado)', '+2%', '494,8 KB (v0.6.148)', '443,5 KB (−10%): o Documento passou a carregar só quando abre', False),
                  ('Arquivos do app (compactado, todos)', '+2%', '1.062,0 KB', '1.073,6 KB (+1,1%)', False),
                  ('Testes', 'todos passam', '984 regras', '995 regras (11 novas) · campos no Word 16/16', False)]) + COMUM,
            'Aceita os números?', []),
           ('V149-11', 'Limites e o que não deu para provar', B,
            '<p><b>Limites (L-60):</b> (a) a resposta ao Cwork vai <b>sem o PDF preenchido</b> (a planilha manda; no Word o PDF sai pela janela de imprimir, então o Cwork não guarda a cópia em PDF na remessa); '
            '(b) campo no cabeçalho ou no rodapé aparece no painel e sai com Tirar, mas marcar é só no corpo; (c) "Preencher e imprimir" pelo resumo do envio continua só da planilha; '
            '(d) a impressão no aparelho de verdade e o Word dentro do Cwork só dá para provar depois que o Cwork fizer a parte dele.</p>',
            'De acordo?', []),
           ('V149-12', 'Pergunta: o PDF do Word para o Cwork', C,
            '<p class="pergunta">Para o Cwork guardar o PDF da ficha preenchida na remessa (como faz com a planilha), o Vértice teria de desenhar o PDF sozinho, sem a janela de imprimir. '
            '<b>A (recomendada):</b> fica como está nesta versão; o PDF do Word vira uma etapa própria depois. <b>B:</b> fazer agora, antes de publicar (mais uma versão no lote).</p>',
            'A ou B? (Aprovado = A)', []),
       ], 'aprovacao-vertice-v0.6.149.html')
