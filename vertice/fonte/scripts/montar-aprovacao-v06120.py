"""Vértice Docs — página de aprovação da v0.6.120 (0.7.1e: Classificar e Converter; D-93: a Cadeia de Custódia em 1 folha).
Uso: python3 scripts/montar-aprovacao-v06120.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV = sys.argv[3:7]
VERSAO = 'v0.6.120'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GB, GC, GD = 'A. v0.6.120: Classificar e Converter (5ª parte da v0.7.1)', 'B. D-93: a sua Cadeia de Custódia em 1 folha', 'C. O que veio junto, sugestões e o que o crítico deixou', 'D. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V120-01', 'Classificar', GA,
     '<p>Na Layout da Tabela, grupo <b>Dados</b>: <b>Classificar</b> abre a janela do Word com <b>Classificar por</b> e dois <b>Depois por</b> (coluna, tipo Texto, Número ou Data, Crescente ou Decrescente) e <b>Minha lista tem: Linha de cabeçalho / Sem linha de cabeçalho</b>. A janela mostra o nome das colunas pelo cabeçalho e já adivinha o tipo (Cloro é Número). Número e data no jeito brasileiro (0,5; 1.234,5; 03/12/2026); maiúscula e minúscula não mudam a ordem. Com várias linhas escolhidas, só elas mudam de lugar. Linha com célula mesclada na vertical avisa e não muda (o Word também não deixa). Ctrl+Z volta tudo de uma vez; salvo como Word e no LibreOffice, as linhas saem na ordem nova.</p>',
     'O Classificar está bom?',
     [('Antes (v0.6.119): a aba Layout da Tabela', 'antes-pc-claro-layout'), ('Depois: grupo Dados com Classificar e Converter em Texto', 'depois-pc-claro-layout'), ('Janela Classificar', 'depois-pc-claro-classificar'), ('Escuro', 'depois-pc-escuro-classificar'), ('Tabela classificada por Cloro, decrescente', 'depois-pc-claro-classificada'), ('Celular', 'depois-celular-claro-classificar')], 'par'),
    ('V120-02', 'Converter em Texto e Converter Texto em Tabela', GA,
     '<p><b>Converter em Texto</b> (grupo Dados): a tabela vira texto, cada linha um parágrafo, com <b>Tabulações</b>, <b>Ponto e vírgula</b>, <b>Marcas de parágrafo</b> (cada célula um parágrafo) ou <b>Outro</b> sinal entre as células. <b>Converter Texto em Tabela</b> (no menu Inserir › Tabela, como no Word): os parágrafos escolhidos viram tabela; a janela sugere o número de colunas e mostra o de linhas; o negrito e as outras formatações do texto vão junto para as células. Os dois são um passo só no Desfazer e saem certos no Word salvo e no LibreOffice.</p>',
     'Os dois estão bons?',
     [('Janela Converter Tabela em Texto', 'depois-pc-claro-converter'), ('A tabela virou texto com tabulações', 'depois-pc-claro-texto'), ('Menu Inserir › Tabela', 'depois-pc-claro-menu'), ('Janela Converter Texto em Tabela', 'depois-pc-claro-textotabela'), ('Celular escuro', 'depois-celular-escuro-textotabela'), ('Celular, menu', 'depois-celular-claro-menu')], 'par'),
    ('V120-03', 'A Cadeia de Custódia abre em 1 folha (o "bug de conversão")', GB,
     '<p>O seu arquivo ia para 2 folhas. Eram três causas; as três consertadas valem para <b>todos os documentos</b>:</p><ol>'
     '<li><b>Texto em pé</b> (Matriz, Nº Frascos, Preservação, "Informações Tipo Amostra"): agora quebra na altura da linha, como no Word, em vez de esticar a linha. Isso tinha vindo da Direção do Texto da v0.6.119.</li>'
     '<li><b>Altura da linha:</b> quando todo o texto do parágrafo tem letra própria (aqui Arial 7 e 8 pt), a linha segue a marca ¶ e não a letra de 10 pt do estilo, como no Word.</li>'
     '<li><b>Texto que passa por um fio</b> na célula ("Identificação do Projeto:" passava 0,01 pt): agora cabe, como no Word.</li></ol>'
     '<p>No mesmo documento, também consertado: a lista da Preservação contava de 10 a 18 (a tabela de dentro era desenhada duas vezes) e agora vai de <b>1 a 9</b>; o <b>logotipo do cabeçalho</b> não aparecia (a imagem do cabeçalho tem endereço próprio) e agora aparece; o número da lista usa a letra da marca ¶, como no Word.</p>'
     '<p>O seu arquivo ficou só na área de rascunho. Para o projeto foi uma cópia com nomes, e-mail, códigos e logotipo trocados e a marca "MODELO NÃO OFICIAL · SÓ PARA TESTE" (<code>doc-cadeia-texto-em-pe-teste.docx</code>). Teste novo da Cadeia: 9 de 9 (na v0.6.119: 1 de 9). Os outros documentos de teste não mudaram de folha (fidelidade 18/18, paginação contra o LibreOffice 6/6).</p>',
     'Abriu como no seu Word?',
     [('Antes (v0.6.119), PC: 2 folhas', 'antes-pc-claro-cadeia'), ('Depois, PC: 1 folha, números 1 a 9, logotipo', 'depois-pc-claro-cadeia'), ('Antes, celular: "Página 1 de 2"', 'antes-celular-claro-cadeia'), ('Depois, celular: "Página 1 de 1"', 'depois-celular-claro-cadeia'), ('A legenda no LibreOffice (o original)', 'zoom-libreoffice-cadeia-legenda'), ('A mesma legenda no Vértice', 'zoom-depois-cadeia-legenda')], 'par'),
    ('V120-04', 'Vieram junto (precisa do seu aprovado)', GC,
     '<p><b>Não estavam no pedido; mostro para você decidir:</b></p><ol>'
     '<li><b>Botão escolhido no tema escuro</b> (Crescente/Decrescente, Retrato/Paisagem do Configurar Página e as outras janelas do Documento com esses botões): ficava creme com letra creme, quase ilegível. Agora é dourado com letra clara (no claro também ficou um pouco mais forte).</li>'
     '<li><b>Grupo Dados:</b> Repetir Linhas de Cabeçalho continua o botão grande (como você aprovou na v0.6.118) e Classificar e Converter em Texto ficam na coluna ao lado: com nome em 1920 px e só com ícone em 1366 px (no Word o Classificar é o grande; trocado para não tirar o nome do Repetir na tela menor).</li>'
     '<li><b>As mudanças do D-93 valem para todos os documentos</b> (V120-03): texto em pé, altura da linha pela marca ¶ quando todo o texto tem letra própria, número da lista com a letra da marca ¶, folga de 1 pt na célula, imagem do cabeçalho e do rodapé.</li></ol>',
     'Aprova os três?', [('Antes, 1366 px', 'antes-pc1366-claro-layout'), ('Depois, 1366 px', 'depois-pc1366-claro-layout')], 'par'),
    ('V120-05', 'Sugestões (só começo com o seu "aprovado")', GC,
     '<ul><li><b>S1:</b> desenhar as <b>caixas de texto flutuantes</b> do Word (na Cadeia, a caixa "Certificado de Acreditação" no pé da folha ainda não aparece no Vértice; no Word salvo ela continua igual).</li>'
     '<li><b>S2:</b> no celular, quando as abas da tabela somem, a barra de abas ficava rolada para o lado; voltar a mostrar a aba ativa (já acontecia antes desta versão).</li>'
     '<li><b>S3:</b> o aviso "veio do Word…" cobre o fim da folha (e boa parte da tela no celular): deixar fora da folha ou sumir mais cedo (já acontecia antes).</li></ul>',
     'Quais você aprova?', [], ''),
    ('V120-06', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez as <b>3 rodadas</b>. Na 1ª: <b>1 Bloqueante</b> (o escolhido ilegível no escuro) e 3 Importantes (Repetir sem nome em 1366 px, janelas com dois jeitos de escolher, barra de abas do celular rolada); consertei os três que eram desta versão, e o da barra virou a S2. Na 2ª ele achou as linhas da legenda da Cadeia desiguais; comparando com o LibreOffice, é o próprio documento (aceito na 3ª). Na 3ª: <b>nada acima de Detalhe</b>. Sobraram: o título de alguns cartões um pouco longe dos botões; o Classificar só com ícone em 1366 px.</p>',
     'Pode ficar assim?', [], ''),
    ('V120-07', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.119)</th><th>Medido</th></tr>'
     '<tr><td>Classificar, Converter, Texto em Tabela (do OK até a tela mostrar)</td><td>&lt; 100 ms</td><td>não existia</td><td>celular 11 a 44 ms; PC <b>34 a 160 ms</b> (nas repetições: 11 a 89 ms)</td></tr>'
     '<tr><td>Classificar uma tabela de 50 linhas</td><td>&lt; 100 ms</td><td>—</td><td>91 a 127 ms; com o PC 4× mais lento: 52 a 80 ms</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0 a 0,001</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 70 ms</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>455,2 KB</td><td>457,1 KB (+0,4%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>52,4 KB</td><td>52,6 KB (+0,3%)</td></tr>'
     '<tr><td><b>Parte do Documento (compactado)</b></td><td>+2%</td><td>105,9 KB</td><td><b>108,8 KB (+2,8%)</b></td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>851 regras · 276 navegador</td><td>__TESTES__</td></tr></table>'
     '<p class="alerta"><b>Acima da meta, com motivo (decisão sua):</b> (1) a <b>parte do Documento cresceu 2,8%</b> (+3,0 KB): Classificar, Converter e os consertos do D-93; só carrega quando um Documento abre. (2) No PC, <b>a primeira vez</b> que cada janela dá OK numa página aberta passa de 100 ms (até 160 ms; é o navegador preparando o código e a faixa se medindo de novo); as vezes seguintes ficam entre 11 e 89 ms, e nenhuma passa de 200 ms.</p>'
     '<p><b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS).</p>'
     '<p class="obs">MEDIDO: tempos no Chrome, Word salvo pelo python-docx e o XML, PDF do LibreOffice e do Imprimir. SIMULADO: o "4× mais lento" e o celular (Chrome em 390 px com toque).</p>',
     'Aceita os números (e os dois acima da meta)?', [], ''),
    ('V120-08', 'O que não deu para provar e o que ainda não faz', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui. Peço que abra a Cadeia de Custódia no Vértice e confira se ficou como no seu Word (1 folha, 1 a 9, logotipo), e que abra no Word uma tabela classificada e um texto convertido feitos no Vértice.</li>'
     '<li><b>Dentro do Cwork (aba)</b> e <b>Android de verdade:</b> não testados.</li>'
     '<li><b>Limites:</b> Classificar não tem "Opções" (sensível a maiúsculas, idioma) nem "Classificar por parágrafos/campos"; Converter Texto em Tabela não tem as opções de AutoAjuste da janela do Word (use o AutoAjuste depois); a caixa flutuante "Certificado" (S1).</li>'
     '<li><b>Ainda não (fim da v0.7.1):</b> Excluir Células com deslocar; Pincel de Bordas e caneta; Propriedades da Tabela; Texto alternativo; Desenhar tabela e Borracha.</li></ul>'
     '<p>Próxima parte proposta, <b>0.7.1f</b> (fecha a v0.7.1): Propriedades da Tabela (janela com Tabela, Linha, Coluna, Célula e Texto Alt) e Excluir Células com deslocar.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Classificar e Converter 13/13 (antes 2/13)</span><span>Cadeia 9/9 (antes 1/9)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.120 (5ª parte da v0.7.1): Classificar, Converter em Texto e Converter Texto em Tabela. D-93: a sua Cadeia de Custódia abre em 1 folha.</li>'
    '<li>Para decidir: V120-04 (três que vieram junto), V120-05 (sugestões) e V120-07 (parte do Documento +2,8% e a 1ª vez no PC acima de 100 ms).</li>'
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
out = (modelo.replace('{{ITENS}}', (extra + '\n'.join(partes)).replace('__TESTES__', TESTES).replace('__AUDITORIA__', AUDITORIA)).replace('{{RESUMO}}', resumo.replace('__REGRAS__', REGRAS).replace('__NAV__', NAV)).replace('{{VERSAO}}', VERSAO)
       .replace('{{SUBTITULO}}', '0.7.1e: Classificar e Converter · D-93: a Cadeia de Custódia em 1 folha').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>03/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
