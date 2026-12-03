"""Vértice Docs — página de aprovação da v0.6.114 (S1: Inserir sem botão preenchido no celular) e v0.6.115 (0.7.1b: Layout da Tabela).
Uso: python3 scripts/montar-aprovacao-v06112.py <pasta-dos-prints> <saida.html>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
VERSAO = 'v0.6.114 e v0.6.115'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GB, GC, GD = 'A. v0.6.114: a sugestão S1', 'B. v0.6.115: Layout da Tabela', 'C. O que o crítico deixou e o que veio junto', 'D. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V114-01', 'Celular: "Quebra de página" sem cor cheia na aba Inserir', GA,
     '<p>A sugestão S1 que você aprovou. No celular, a aba Inserir do Documento mostrava o "Quebra de página" sempre preenchido, como se estivesse ligado. Era o "botão principal" da aba, um destaque que o celular usa. Tirei o principal só da aba Inserir do Documento; as outras abas continuam com o delas (por exemplo, Arquivo › Salvar como Word).</p>',
     'Ficou como você queria?',
     [('Antes, claro', 'antes-celular-claro-inserir'), ('Depois, claro', 'depois-celular-claro-inserir'), ('Antes, escuro', 'antes-celular-escuro-inserir'), ('Depois, escuro', 'depois-celular-escuro-inserir')], 'par'),
    ('V115-01', 'A aba "Layout da Tabela"', GB,
     '<p>Com o cursor numa tabela, aparece a aba <b>Layout da Tabela</b>, como no Word (some quando o cursor sai da tabela). Grupos: <b>Tabela</b> (Selecionar), <b>Linhas e Colunas</b> (Excluir, Inserir Acima, Abaixo, à Esquerda, à Direita) e <b>Mesclar</b> (Mesclar Células, Dividir Células, Dividir Tabela).</p>'
     '<ul><li>Com o cursor numa célula, entra uma linha (ou coluna); com várias escolhidas, entram tantas quantas estiverem escolhidas, como no Word.</li>'
     '<li>Coluna nova: a tabela continua com a mesma largura (as colunas se ajustam), sem passar da margem.</li>'
     '<li>Célula junta que passa pelo lugar da linha nova cresce junto, como no Word.</li><li>Cada comando é um passo só no Ctrl+Z.</li></ul>',
     'A aba está boa?',
     [('Antes (v0.6.113): cursor na tabela, sem a aba', 'antes-pc-claro-tabela'), ('Depois, PC claro', 'depois-pc-claro-layout'), ('Depois, PC escuro', 'depois-pc-escuro-layout'), ('Celular claro', 'depois-celular-claro-layout'), ('Celular escuro', 'depois-celular-escuro-layout')], 'par'),
    ('V115-02', 'Selecionar e as células pintadas', GB,
     '<p>Selecionar › Célula, Coluna, Linha ou Tabela. Também dá para escolher arrastando de uma célula até outra, ou com Shift+clique. As células escolhidas ficam pintadas de azul-claro (a seleção do navegador some dentro da tabela, senão pintaria linha por linha). Com células escolhidas, <b>Delete</b> limpa o texto delas, e digitar escreve na primeira.</p>',
     'A seleção está clara?',
     [('Menu Selecionar', 'depois-pc-claro-selecionar'), ('Coluna escolhida', 'depois-pc-claro-coluna'), ('Coluna, escuro', 'depois-pc-escuro-coluna'), ('Celular', 'depois-celular-claro-coluna')], 'par'),
    ('V115-03', 'Mesclar, Dividir Células e Dividir Tabela', GB,
     '<p><b>Mesclar Células</b> junta as escolhidas numa só, com o texto de todas (as vazias não contam), igual ao Word. <b>Dividir Células</b> abre a janela com colunas e linhas: numa célula mesclada, volta às partes; numa célula simples, a grade ganha colunas ou linhas. <b>Dividir Tabela</b> parte a tabela em duas a partir da linha do cursor, com um parágrafo entre elas.</p>'
     '<p>Salvo como Word, o python-docx lê a célula mesclada (gridSpan e vMerge) e o LibreOffice mostra igual (último print).</p>',
     'Mesclar e dividir funcionam como você espera?',
     [('4 células escolhidas', 'depois-pc-claro-escolhidas'), ('Depois de mesclar', 'depois-pc-claro-mesclar'), ('Janela Dividir Células', 'depois-pc-claro-dividir'), ('Celular, janela', 'depois-celular-claro-dividir'), ('Menu Excluir', 'depois-pc-claro-excluir'), ('LibreOffice abrindo o .docx salvo (A1 e B1 mesclados)', 'lo-layout')], 'par'),
    ('V115-04', 'Tabelas dos seus documentos do Word', GB,
     '<p>No formulário de teste (células juntas e fundo colorido), Inserir Abaixo na tabela de itens: o .docx salvo abre no python-docx e no LibreOffice com uma linha a mais, e as outras tabelas iguais.</p>'
     '<p class="obs">Tabela do Word com linhas de tamanhos diferentes (gridBefore ou gridAfter) avisa que mexer nas linhas e colunas dela chega numa próxima parte, e não muda nada.</p>',
     'Pode ficar assim?', [('Formulário depois de Inserir Abaixo na tabela de itens', 'depois-pc-claro-formulario')], 'par'),
    ('V115-05', 'Vieram junto (precisa do seu aprovado)', GC,
     '<p><b>Não estavam no pedido; mostro para você decidir:</b></p>'
     '<ol><li><b>Clique no espaço vazio de uma célula alta</b> punha o cursor na célula do lado (o navegador escolhia errado). Agora fica na célula clicada, no fim do texto.</li>'
     '<li><b>Ctrl+Z depois de dois comandos seguidos</b> (Inserir Abaixo e logo Inserir à Direita, ou Inserir Tabela) desfazia os dois juntos e ainda levava o que você tinha escrito antes. Agora cada comando é um passo.</li></ol>',
     'Aprova os dois consertos?', [], ''),
    ('V115-06', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez <b>2 rodadas</b>. Na 1ª ele marcou um <b>Importante</b>: no celular os botões da aba são só ícones, sem setinha nos que abrem menu, e alguns ícones eram parecidos. Refiz os ícones (os 4 Inserir com barra e "+", Selecionar cheio, Excluir com "x" no círculo, Dividir com setas para fora). Na 2ª rodada ele confirmou: os ícones se distinguem, e o "só ícone, sem setinha" é o <b>padrão do celular do app inteiro</b> (Planilha, Documento e Quadro), não desta aba. Virou a sugestão S1 abaixo.</p>'
     '<p>Sobraram só <b>Detalhes</b>:</p><ul>'
     '<li>No celular, a faixa passa da tela: Dividir Células e Dividir Tabela ficam à direita, com a seta "→" (é como as outras abas no celular).</li>'
     '<li>No celular, a barra de abas rola até "Layout da Tabela" e "Arquivo" sai da vista.</li>'
     '<li>A aba de contexto tem a barrinha azul em cima, como a "Gráfico" e a "Design da Tabela" da Planilha (padrão do app).</li>'
     '<li>No menu Excluir, o ícone de "Excluir Tabela" fica pequeno nesse tamanho.</li>'
     '<li>No formulário, títulos de coluna estreita quebram no meio da palavra ("Ite/m"); já era assim na v0.6.113 (é a largura que veio do Word).</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V115-07', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.113)</th><th>Medido</th></tr>'
     '<tr><td>Inserir linha ou coluna, Mesclar (do clique até a tela mostrar)</td><td>&lt; 100 ms</td><td>não existia</td><td>8 a 19 ms</td></tr>'
     '<tr><td>Inserir Abaixo no formulário do Word (7 tabelas)</td><td>&lt; 100 ms</td><td>não existia</td><td>29 a 38 ms (4× mais lento: 63 a 141 ms)</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0 a 0,002</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 140 ms (ao abrir o .docx)</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>449,7 KB</td><td>451,1 KB (+0,3%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>51,8 KB</td><td>51,8 KB (+0,1%)</td></tr>'
     '<tr><td><b>Parte do Documento (compactado)</b></td><td>+2%</td><td>94,4 KB</td><td><b>98,9 KB (+4,8%)</b></td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>825 regras · 276 navegador</td><td>837 regras (12 novos do Layout, antes 0 de 12) · Layout da Tabela no navegador 16/16 (na v0.6.113: 0/16) · botão principal 3/3 (antes 2/3) · navegador 276/276 · tabela 12/12 · paginação, ida e volta, Word de fora, fidelidade, edição, formatação, listas, imprimir, parágrafo, arquivo: todos ok</td></tr></table>'
     '<p class="alerta"><b>Acima da meta, com motivo (decisão sua):</b> a parte do Documento cresceu <b>4,8%</b> (+4,5 KB compactado), acima dos 2%. É o código do Layout da Tabela (a grade da tabela, as 9 operações, a seleção pintada e a janela). Ela só carrega quando um Documento abre; o app ao abrir cresceu 0,3%.</p>'
     '<p><b>Auditorias (5 lentes): nenhuma piorou.</b> Visual 12 de 14 telas dentro; Rapidez sem piora; Fidelidade sem diferença nova; Segurança nada achado; Código: nenhum arquivo passou de 800 linhas (faixa.jsx em 798, no limite).</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS) e deixou imagens para olhar à mão, como nas outras versões.</p>'
     '<p class="obs">MEDIDO: tempos dentro da página no Chrome (do clique até a tela mostrar). SIMULADO: o "4× mais lento" (Chrome freando o processador) e o celular (Chrome em 390 px com toque, não um Android de verdade).</p>',
     'Aceita os números (e os 4,8% da parte do Documento)?', [], ''),
    ('V115-08', 'O que não deu para provar e o que ainda não faz', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui; conferi com python-docx, LibreOffice (PDF) e o XML. Peço que abra no seu Word um .docx com célula mesclada feita no Vértice.</li>'
     '<li><b>Dentro do Cwork (aba)</b> e <b>Android de verdade:</b> não testados.</li>'
     '<li><b>Ainda não:</b> Excluir Células com a janela de deslocar (W375); dividir uma célula mesclada em número que não cabe nas partes dela (avisa); tabela do Word com linhas de tamanhos diferentes (avisa); tabela dentro de tabela.</li></ul>'
     '<p>Próxima parte proposta, <b>0.7.1c</b>: Design da Tabela (estilos, bordas, sombreamento, repetir cabeçalho, largura e altura).</p>',
     'De acordo?', [], ''),
    ('S1', 'Sugestão: no celular, mostrar que o botão abre menu (app inteiro)', GC,
     '<p>No celular, em todas as abas, os botões que abrem menu (como Selecionar, Excluir, Margens) não mostram a setinha, e os ícones não têm nome. Sugestão: uma setinha pequena no canto dos botões com menu, no app inteiro, numa versão pequena. Só faço com o seu aprovado.</p>',
     'Faço numa próxima versão?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>837 testes de regras</span><span>Layout da Tabela 16/16</span><span>276/276 no navegador</span><span>ida e volta 55, 0 diferença</span><span>auditorias: nenhuma piorou</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.114: no celular, o "Quebra de página" deixa de aparecer preenchido. v0.6.115: o Layout da Tabela do Word (2ª parte da v0.7.1).</li>'
    '<li>Para decidir: V115-05 (dois consertos que vieram junto) e V115-07 (parte do Documento +4,8%). S1 é sugestão.</li>'
    '<li>Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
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
out = (modelo.replace('{{ITENS}}', extra + '\n'.join(partes)).replace('{{RESUMO}}', resumo).replace('{{VERSAO}}', VERSAO)
       .replace('{{SUBTITULO}}', 'S1 no celular e 0.7.1b: Layout da Tabela').replace('{{N}}', str(n)))
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
