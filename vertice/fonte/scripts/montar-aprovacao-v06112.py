"""Vértice Docs — página de aprovação da v0.6.112 (fecha a v0.7.0: as três janelas de lista do Word).
Uso: python3 scripts/montar-aprovacao-v06112.py <pasta-dos-prints> <saida.html>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
VERSAO = 'v0.6.112'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GB, GC, GD = 'A. As três janelas', 'B. Na folha e no Word', 'C. O que o crítico visual deixou', 'D. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V112-01', 'Definir Novo Marcador', GA,
     '<p>Marcadores › <b>Definir Novo Marcador</b> abre a janela do Word: escolha entre 30 símbolos, a fonte, a cor, o negrito e o alinhamento (esquerda, centro, direita). A <b>Visualização</b> mostra três linhas como vão ficar. OK aplica no parágrafo escolhido e na lista dele.</p>'
     '<ul><li>Vai para dentro do .docx; o Word e o LibreOffice mostram o mesmo símbolo, cor e fonte.</li><li>Ctrl+Z volta como estava.</li><li>Imagem como marcador fica fora (linha do plano, como combinado).</li></ul>',
     'A janela de marcador ficou boa?',
     [('PC claro', 'depois-pc-claro-marcador'), ('PC escuro', 'depois-pc-escuro-marcador'), ('Celular claro (390 px)', 'depois-celular-claro-marcador'), ('Celular escuro', 'depois-celular-escuro-marcador')], 'par'),
    ('V112-02', 'Definir Novo Formato de Número', GA,
     '<p>Numeração › <b>Definir Novo Formato de Número</b>: estilo (1, 2, 3 · I, II, III · i, ii · A, B · a, b), <b>texto antes e depois</b> (como "Etapa I:"), fonte, cor, negrito, alinhamento e Visualização.</p>'
     '<p class="obs">No print da folha (item V112-05) está "Etapa I: / Etapa II:", feito por esta janela.</p>',
     'A janela de número ficou boa?',
     [('PC claro', 'depois-pc-claro-numero'), ('PC escuro', 'depois-pc-escuro-numero'), ('Celular claro', 'depois-celular-claro-numero'), ('Celular escuro', 'depois-celular-escuro-numero')], 'par'),
    ('V112-03', 'Definir Nova Lista de Vários Níveis', GA,
     '<p>Vários Níveis › <b>Definir Nova Lista de Vários Níveis</b>: escolha o nível (1 a 9) e, para cada um, o formato, o texto antes e depois, <b>mostrar os números dos níveis de cima</b> (1.1.1), fonte, cor, negrito, alinhamento, <b>alinhado em</b> e <b>recuo do texto</b> em cm (com vírgula, como no Word). A Visualização mostra os três primeiros níveis.</p>',
     'A janela de vários níveis ficou boa?',
     [('PC claro', 'depois-pc-claro-niveis'), ('PC escuro', 'depois-pc-escuro-niveis'), ('Celular claro', 'depois-celular-claro-niveis'), ('Celular escuro', 'depois-celular-escuro-niveis')], 'par'),
    ('V112-04', 'Onde fica: menus de Marcadores, Numeração e Vários Níveis', GA,
     '<p>Os menus ganharam a última linha como no Word: <b>Definir Novo Marcador</b> e <b>Definir Novo Formato de Número</b>. O botão <b>Vários Níveis</b> virou botão com menu (clique aplica 1 / 1.1 / 1.1.1 como antes; a setinha abre <b>Definir Nova Lista de Vários Níveis</b>). Também acha pela busca "O que você quer fazer?".</p>',
     'Os menus ficaram no lugar certo?',
     [('Antes (v0.6.110 no ar)', 'antes-pc-claro-menu'), ('Depois', 'depois-pc-claro-menu'), ('Antes, escuro', 'antes-pc-escuro-menu'), ('Depois, escuro', 'depois-pc-escuro-menu')], 'par'),
    ('V112-05', 'DECISÃO SUA: "1.a.1." encostando no texto', GB,
     '<p>Na folha, o nível 3 com os números de cima fica "<b>1.a.1.Detalhe</b>", sem espaço. O crítico visual marcou como <b>Importante</b> e não saiu nas 3 rodadas, porque <b>o LibreOffice faz igual</b> com o mesmo arquivo (print da direita): o número é mais comprido que o espaço até o recuo, e o Word e o LibreOffice põem o texto logo depois do número. O Vértice segue o arquivo.</p>'
     '<p><b>Aprovado</b> = fica como o Word e o LibreOffice (quem quiser espaço aumenta o recuo na janela). <b>Reprovado</b> = eu ponho um espaço mínimo só na tela do Vértice (aí a tela fica diferente do Word).</p>'
     '<p class="obs">Os outros casos já saem certos: "Etapa I:" e "a)" pulam para a próxima parada de tabulação, como no Word. Microsoft Word de verdade não deu para abrir aqui; a comparação é com o LibreOffice.</p>',
     'Fica igual ao Word e ao LibreOffice?',
     [('Vértice (folha)', 'depois-pc-claro-folha'), ('LibreOffice, mesmo arquivo salvo pelo Vértice', 'libreoffice-folha-1')], 'par'),
    ('V112-06', 'Detalhes que sobraram do crítico visual', GC,
     '<p>O crítico (um agente novo que só viu os prints) fez as 3 rodadas. Consertei: botão escolhido sumindo no tema escuro, símbolos encavalados no celular, rótulos da Visualização desalinhados, "Etapa I:Lavar" colado, Fonte/Cor espremidos no celular, ponto no lugar da vírgula nos cm. Sobraram só <b>Detalhes</b> (nada Bloqueante):</p>'
     '<ul><li>No PC, alguns rótulos quebram em duas linhas ("Estilo de / número", "Alinhado em / (cm)").</li>'
     '<li>No celular, a janela rola: a Visualização fica abaixo da dobra.</li>'
     '<li>No print do menu, o item novo parece um pouco apagado (é o tom do texto do menu, o mesmo dos outros itens).</li>'
     '<li>Símbolos pouco usados na grade (¤, §) — estão porque o Word também oferece.</li>'
     '<li>O "a)" do teste ficou longe do texto porque o teste usou recuo de 2 cm.</li></ul>',
     'Pode ficar assim (sem nova rodada)?', [], ''),
    ('V112-07', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base</th><th>Medido</th></tr>'
     '<tr><td>Abrir uma janela (dentro da página)</td><td>&lt; 100 ms</td><td>não existia</td><td>26 a 76 ms</td></tr>'
     '<tr><td>OK aplicando a lista</td><td>&lt; 100 ms</td><td>não existia</td><td>18 a 33 ms</td></tr>'
     '<tr><td>Com o PC 4× mais lento</td><td>&lt; 300 ms</td><td>—</td><td>abrir até 108 ms; aplicar até 99 ms</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>uma de 58 a 62 ms</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2% no máximo</td><td>445,5 KB (v0.6.110 no ar)</td><td>448,5 KB (+0,7%)</td></tr>'
     '<tr><td>Parte do Documento (compactado)</td><td>+2%</td><td>90,5 KB</td><td>91,5 KB (+1,1%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>51,3 KB</td><td>51,7 KB (+0,7%)</td></tr>'
     '<tr><td>Pedaço pequeno de fontes e cores</td><td>+2%</td><td>2,0 KB</td><td>3,5 KB (+1,4 KB: as listas de estilos de número e símbolos foram para ele, para a janela e a folha usarem a mesma)</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>811 regras · 276 navegador</td><td>817 regras · 276/276 navegador · listas 10/10 (antes 2/10) · paginação 6/6 · ida e volta 55, 0 diferença · Word de fora 5/5</td></tr></table>'
     '<p><b>Auditorias (5 lentes): nenhuma piorou.</b> Visual 12 de 14 telas dentro (6 melhoraram); Rapidez sem piora; Fidelidade sem diferença nova; Segurança nada achado; Código: nenhum arquivo cresceu acima do limite.</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app está mais de 2% maior que a linha de base antiga (v0.6.37). Nesta versão o crescimento foi 0,7%. A <b>Segurança</b> rodou sem a sua lista de palavras (EFC_PALAVRAS não definida) e deixou 50 imagens para olhar à mão, como nas outras versões.</p>'
     '<p class="obs">MEDIDO: os tempos acima foram medidos dentro da página no Chrome (o robô de teste soma 235 a 431 ms de tempo dele, que não é o do app). SIMULADO: o "4× mais lento" é o Chrome freando o processador; o celular é a tela de 390 px com toque no Chrome, não um Android de verdade.</p>',
     'Os números estão bons?', [], ''),
    ('V112-08', 'O que não deu para provar', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui. Conferi com o LibreOffice (PDF do arquivo salvo), com python-docx e com a estrutura do numbering.xml. Peço que você abra o .docx salvo no seu Word.</li>'
     '<li><b>Dentro do Cwork (aba):</b> não testei nesta versão (precisa do Cwork rodando com a sua conta). Peço que confira lá depois de publicar.</li>'
     '<li><b>Android de verdade:</b> só o Chrome em 390 px com toque.</li></ul>'
     '<p>Com isso, a <b>v0.7.0 do plano do Word fica fechada</b>, menos W020 (Recuperar não salvos), que ficou para depois da v1.0 como combinado no cabeçalho.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>817 testes de regras</span><span>276/276 no navegador</span><span>listas 10/10</span><span>ida e volta 55, 0 diferença</span><span>auditorias: nenhuma piorou</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>As três janelas de lista do Word: Novo Marcador, Novo Formato de Número e Nova Lista de Vários Níveis.</li>'
    '<li>Uma decisão sua: V112-05 (número que encosta no texto, igual ao Word e ao LibreOffice).</li>'
    '<li>Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar". A v0.6.111 também espera o seu "pode publicar".</li></ul>'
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
       .replace('{{SUBTITULO}}', 'Fecha a v0.7.0: as três janelas de lista do Word').replace('{{N}}', str(n)))
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
