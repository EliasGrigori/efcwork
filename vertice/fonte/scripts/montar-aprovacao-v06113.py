"""Vértice Docs — página de aprovação da v0.6.113 (0.7.1a: tabela editável e Inserir › Tabela).
Uso: python3 scripts/montar-aprovacao-v06112.py <pasta-dos-prints> <saida.html>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
VERSAO = 'v0.6.113'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GB, GC, GD = 'A. Inserir › Tabela', 'B. Escrever na tabela', 'C. Mudou junto (precisa do seu aprovado)', 'D. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V113-01', 'Inserir › Tabela: a grade de quadradinhos', GA,
     '<p>A aba <b>Inserir</b> do Documento ganhou o grupo <b>Tabelas</b> com o botão <b>Tabela</b>, como no Word. Ao passar o mouse na grade aparece "3x2 Tabela"; clicar insere a tabela no lugar do cursor. No PC a grade tem 10x8; no toque, 6x6 com quadrados de 44 px.</p>'
     '<ul><li>As colunas dividem a largura do texto em partes iguais, com a <b>Tabela com Grade</b> do Word (bordas simples). O estilo entra no arquivo só se faltar.</li>'
     '<li>Sempre fica um parágrafo depois da tabela, e o cursor vai para a 1ª célula. Logo depois de outra tabela, a nova não encosta nela (o Word juntaria as duas).</li><li>Ctrl+Z tira a tabela.</li></ul>',
     'A grade ficou como você esperava?',
     [('Antes (v0.6.112 no ar)', 'antes-pc-claro-inserir'), ('Depois, PC claro', 'depois-pc-claro-grade'), ('Depois, PC escuro', 'depois-pc-escuro-grade'), ('Celular claro', 'depois-celular-claro-grade'), ('Celular escuro', 'depois-celular-escuro-grade')], 'par'),
    ('V113-02', 'Janela Inserir Tabela', GA,
     '<p>No fim do menu, <b>Inserir Tabela…</b> abre a janela do Word: número de colunas (1 a 63, o limite do Word) e de linhas. Enter dá OK.</p>',
     'A janela está boa?',
     [('PC claro', 'depois-pc-claro-janela'), ('PC escuro', 'depois-pc-escuro-janela'), ('Celular claro', 'depois-celular-claro-janela'), ('Celular escuro', 'depois-celular-escuro-janela')], 'par'),
    ('V113-03', 'Escrever na tabela e andar com Tab', GB,
     '<p>A tabela deixou de ser "só para ver". Dá para <b>escrever nas células</b>, e negrito, cor, listas, alinhamento e o Localizar funcionam dentro dela. <b>Tab</b> vai para a próxima célula (e escolhe o texto dela, como no Word), <b>Shift+Tab</b> volta, e <b>Tab na última célula cria uma linha nova</b> igual à de cima.</p>'
     '<p>No Salvar como Word, o Word e o LibreOffice leem a tabela com o texto. A tabela longa quebra entre as linhas e continua na folha seguinte.</p>',
     'Funciona como você usa no Word?',
     [('PC claro', 'depois-pc-claro-tabela'), ('PC escuro', 'depois-pc-escuro-tabela'), ('Celular', 'depois-celular-claro-tabela'), ('LibreOffice abrindo o .docx salvo pelo Vértice', 'lo-tabela')], 'par'),
    ('V113-04', 'As tabelas dos seus documentos do Word também ficam editáveis', GB,
     '<p>Ao abrir um .docx, as tabelas (com células juntas, fundo colorido, bordas próprias) viram editáveis. <b>O que não for mexido volta letra por letra</b> no Salvar como Word; numa célula mexida, só aquele parágrafo é refeito, e as bordas, cores e larguras ficam iguais. O formulário de teste abriu com as mesmas folhas.</p>'
     '<p class="obs">Ficam só para ver (como antes): tabela com marcador do Word entre as linhas, e tabela dentro de tabela.</p>',
     'Pode ficar assim?',
     [('Formulário, antes', 'antes-pc-claro-formulario'), ('Formulário, depois (cursor numa célula)', 'depois-pc-claro-formulario'), ('Celular, depois', 'depois-celular-claro-formulario')], 'par'),
    ('V113-05', 'Consertos que vieram junto (não estavam pedidos)', GC,
     '<p><b>Faço questão de mostrar, porque não estavam no pedido.</b> Os três apareceram ao ligar a tabela editável e eram necessários para ela ficar certa:</p>'
     '<ol><li><b>A tabela MATRIZ do formulário mudou o espaço entre as opções</b>: parágrafo que termina com quebra de linha (Shift+Enter) agora mede como no Word e no LibreOffice (a marca ¶ fica na linha de baixo). Antes o Vértice desenhava mais apertado que o LibreOffice. Prints abaixo: antes, depois e LibreOffice.</li>'
     '<li><b>Contagem de Informações</b>: no formulário, as palavras foram de 182 para 177 e os caracteres caíram pela metade (2.440 para 1.226), porque antes o texto das tabelas contava duas vezes nos caracteres e as palavras partidas em pedaços no XML contavam a mais. Conferi por fora (Python lendo o XML): 177 palavras e 1.214 caracteres.</li>'
     '<li><b>Parágrafo vazio do tipo &lt;w:p/&gt;</b> (comum em arquivos gerados por programas): escrever nele gerava XML quebrado no Salvar como Word. Agora abre como &lt;w:p&gt;.</li></ol>',
     'Aprova os três consertos?',
     [('MATRIZ antes (v0.6.112)', 'matriz-antes'), ('MATRIZ depois', 'matriz-depois'), ('MATRIZ no LibreOffice (referência)', 'matriz-libreoffice')], 'par'),
    ('V113-06', 'Crítico visual: o que sobrou (só Detalhes)', GC,
     '<p>O crítico (agente novo, só com os prints) fez <b>2 rodadas</b>. Consertei: rótulo "3x2 Tabela" ilegível no escuro, quadradinhos sem contraste no escuro, rótulos da janela quebrando em duas linhas. A MATRIZ e a contagem viraram o item V113-05. Sobraram só <b>Detalhes</b>:</p>'
     '<ul><li>No celular, o botão "Quebra de página" da aba Inserir aparece preenchido. <b>Já era assim na v0.6.112</b> (conferi as duas); não veio desta versão. Fica como sugestão S1.</li>'
     '<li>A caixinha ☐ dos formulários ganha um fundo azul-claro dentro da tabela editável (é a marca das partes que o Vértice ainda não edita, a mesma do corpo do texto).</li>'
     '<li>No celular, os botões da aba Inserir mostram só o ícone (padrão do app no celular).</li>'
     '<li>O texto da célula fica rente à borda de cima e de baixo: é a margem da Tabela com Grade do Word (0 em cima e embaixo).</li>'
     '<li>A célula onde está o cursor não ganha destaque (o Word também não destaca).</li>'
     '<li>O aviso "veio do Word" cobre parte da folha por uns segundos (já era assim).</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V113-07', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.112)</th><th>Medido</th></tr>'
     '<tr><td>Inserir a tabela (clique na grade até aparecer)</td><td>&lt; 100 ms</td><td>não existia</td><td>20 a 31 ms</td></tr>'
     '<tr><td>Tab para a próxima célula</td><td>&lt; 100 ms</td><td>não existia</td><td>31 a 34 ms (4× mais lento: 71 ms)</td></tr>'
     '<tr><td>Escrever numa célula do formulário (7 tabelas)</td><td>&lt; 100 ms</td><td>não existia</td><td>31 a 33 ms (4×: 72 ms)</td></tr>'
     '<tr><td>Escrever num parágrafo do formulário</td><td>não piorar</td><td>32 ms</td><td>32 ms</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0 a 0,002</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 73 ms (ao abrir o .docx)</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>448,5 KB</td><td>449,7 KB (+0,3%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>51,7 KB</td><td>51,8 KB (+0,3%)</td></tr>'
     '<tr><td><b>Parte do Documento (compactado)</b></td><td>+2%</td><td>91,5 KB</td><td><b>94,4 KB (+3,2%)</b></td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>817 regras · 276 navegador</td><td>825 regras (8 novos da tabela, antes 0 de 8) · tabela no navegador 12/12 (antes 2/12) · navegador 275/276 (ver abaixo) · paginação 6/6 · ida e volta 55, 0 diferença · Word de fora 5/5 · fidelidade 18/18 · edição, formatação, listas, imprimir, parágrafo, arquivo: todos ok</td></tr></table>'
     '<p class="alerta"><b>Acima da meta, com motivo (decisão sua):</b> a parte do Documento cresceu <b>3,2%</b> (+2,9 KB compactado), acima dos 2%. É o código novo da tabela editável (ler e montar a tabela, o desenho na tela, a grade e a janela). Ela só carrega quando um Documento abre; o app ao abrir cresceu 0,3%.</p>'
     '<p><b>Auditorias (5 lentes): nenhuma piorou.</b> Visual 12 de 14 telas dentro; Rapidez sem piora (Digitar com 4× mais lento: 249 → 252 ms, dentro da tolerância); Fidelidade sem diferença nova; Segurança nada achado; Código: nenhum arquivo passou de 800 linhas (faixa.jsx está em 798, no limite).</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS) e deixou 50 imagens para olhar à mão, como nas outras versões.</p>'
     '<p class="alerta"><b>Navegador 275 de 276:</b> na rodada inteira, 1 teste da Planilha (aba Gráfico: Duplicar e Baixar imagem, v0.6.7) falhou. Rodei ele sozinho 3 vezes: passou nas 3, e passa na v0.6.112. Esta versão não mexe na Planilha; é o teste que às vezes falha com o computador carregado.</p>'
     '<p class="obs">MEDIDO: tempos dentro da página no Chrome (do toque até a tela mostrar, dois quadros), o pior de 8 vezes. SIMULADO: o "4× mais lento" (Chrome freando o processador) e o celular (Chrome em 390 px com toque, não um Android de verdade).</p>',
     'Aceita os números (e os 3,2% da parte do Documento)?', [], ''),
    ('V113-08', 'O que não deu para provar e o que ainda não faz', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui; conferi com python-docx, LibreOffice (PDF) e o XML. Peço que abra o .docx salvo no seu Word.</li>'
     '<li><b>Dentro do Cwork (aba)</b> e <b>Android de verdade:</b> não testados.</li>'
     '<li><b>Ainda não (próximas partes da v0.7.1):</b> tabela dentro de tabela; selecionar linha, coluna ou a tabela; inserir e excluir linhas e colunas pelo menu; mesclar e dividir; bordas e sombreamento; estilos de tabela; largura e altura; repetir cabeçalho; converter texto em tabela; desenhar tabela.</li>'
     '<li>Copiar a tabela inteira e colar leva só o texto. Linha com altura "exata" não corta o texto a mais na tela (na folha impressa corta). Reiniciar a numeração dentro da tabela ainda não conta as listas das células.</li></ul>'
     '<p>Próximas partes propostas: <b>0.7.1b</b> faixa Layout da Tabela (selecionar, inserir e excluir linhas e colunas, mesclar e dividir) e <b>0.7.1c</b> Design da Tabela (bordas, sombreamento, estilos, repetir cabeçalho).</p>',
     'De acordo?', [], ''),
    ('S1', 'Sugestão: botão "Quebra de página" preenchido no celular', GC,
     '<p>Na aba Inserir do celular, o "Quebra de página" aparece sempre preenchido (marrom), como se estivesse ligado. Já era assim na v0.6.112. Sugestão: deixar igual aos outros botões numa versão pequena. Só faço com o seu aprovado.</p>',
     'Faço numa próxima versão?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>825 testes de regras</span><span>tabela 12/12</span><span>275/276 no navegador</span><span>ida e volta 55, 0 diferença</span><span>auditorias: nenhuma piorou</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>1ª parte da v0.7.1: a tabela fica editável (Tab anda pelas células) e Inserir › Tabela (grade e janela), como no Word.</li>'
    '<li>Para decidir: V113-05 (três consertos que vieram junto) e V113-07 (parte do Documento +3,2%). S1 é sugestão.</li>'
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
       .replace('{{SUBTITULO}}', '0.7.1a: tabela editável e Inserir › Tabela').replace('{{N}}', str(n)))
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
