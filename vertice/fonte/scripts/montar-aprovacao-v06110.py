"""Vértice Docs — página de aprovação da v0.6.110 (0.7.0f: Arquivo do Documento como no Word e Repetir).
Uso: python3 scripts/montar-aprovacao-v06110.py <pasta-dos-prints> <saida.html>"""
import html, json, sys

pasta, saida = sys.argv[1], sys.argv[2]
VERSAO = 'v0.6.110'
img = json.load(open(f'{pasta}/imagens.json'))
GA, GB, GC, GD, GE, GS = 'A. Arquivo do Documento', 'B. Informações e Propriedades', 'C. Repetir', 'D. Lista de funções', 'E. Testes antigos que mudaram', 'S. Sugestão (só com o seu aprovado)'
ITENS = [
    ('V110-01', 'Arquivo do Documento na ordem do Word', GA,
     '<p>A aba <b>Arquivo</b> do Documento agora segue o Word: <b>Novo, Abrir, Renomear, Salvar como Word, Exportar PDF, Imprimir, Fechar</b>, depois o grupo <b>Informações</b> (Informações e Versões). Antes aparecia "Abrir Excel" e "Versões" com a bolinha de "chega depois".</p>'
     '<ul><li><b>Abrir</b> abre um .docx como documento novo (uma cópia; o original não muda), igual ao botão "Abrir do Word" da lista.</li>'
     '<li><b>Versões</b> abre a linha do tempo do desfazer, como já faz na Planilha. As versões salvas de verdade ficam para a v0.7.5 (Revisão).</li>'
     '<li><b>Fechar</b> grava o que acabou de ser escrito e volta para a lista dos documentos.</li>'
     '<li>A Planilha e o Quadro não mudam. O Abrir do Excel continua na busca e nas outras telas.</li></ul>',
     'A aba Arquivo ficou como você esperava?',
     [('Antes (v0.6.109 no ar)', 'antes-arquivo'), ('Depois (v0.6.110)', 'depois-arquivo'), ('Fechar: volta para a lista', 'depois-fechar')], 'par'),
    ('V110-02', 'Informações e Propriedades', GB,
     '<p>Arquivo › <b>Informações</b> abre uma janela com três partes, como a página Informações do Word:</p>'
     '<ul><li><b>Arquivo:</b> nome, onde está (neste aparelho ou a pasta dos Documentos internos), quem criou e quem alterou, e quando o arquivo foi criado no Word.</li>'
     '<li><b>Estatísticas:</b> páginas, palavras, caracteres com e sem espaço, parágrafos e linhas (o texto das tabelas também conta, como no Word).</li>'
     '<li><b>Propriedades:</b> Título, Assunto, Autor, Palavras-chave, Comentários e Categoria. Elas vão <b>dentro do arquivo</b> no Salvar como Word, e o Word e o LibreOffice leem. O resto que veio no arquivo fica igual. O Ctrl+Z desfaz.</li></ul>'
     '<p class="obs">Nos prints: um documento novo (inventado) e o POP de teste aberto do Word, que já trazia Autor e Comentários.</p>',
     'Os números e os campos estão bons?',
     [('Documento novo', 'depois-info'), ('POP de teste aberto do Word', 'depois-info-pop'), ('Celular (390 px)', 'celular-info')], 'par'),
    ('V110-03', 'Repetir (F4), como no Word', GC,
     '<p><b>F4</b> refaz a última formatação no que estiver escolhido agora (negrito, cor, estilo, lista, recuo, a janela Parágrafo, quebra de página). O <b>Ctrl+Y</b> continua sendo Refazer e, quando não há nada para refazer, repete, como no Word. Também tem o botão <b>Repetir</b> na barra curta e na busca.</p>'
     '<p class="obs">No print: "Primeira" em negrito com Ctrl+N; "terceira" com F4; "quarta" com Ctrl+Y. Texto digitado não se repete (só formatação).</p>',
     'O Repetir funciona como você usa no Word?',
     [('Depois: negrito repetido', 'depois-repetir')], ''),
    ('V110-04', 'Lista de funções conferida (features.csv)', GD,
     '<p>Umas 40 linhas do Documento ainda diziam "ainda não feito, previsto v0.7.0" e já funcionam desde a v0.6.104 (negrito, alinhar, listas, estilos, localizar, link, imprimir, PDF, Word, zoom, margens, orientação, quebra). Agora estão certas, com a versão em que chegaram. O que ainda falta ficou com a versão do plano: tabela nova (v0.7.1), cabeçalho (v0.7.2), imagem, gráfico e assinatura (v0.7.3), formulário (v0.7.4), comentário e revisão (v0.7.5), sumário (v0.7.6), pincel (v0.7.7), modo leitura (v0.7.8). Linhas novas: F578 a F583. A lista do Word (features-word.csv) também foi atualizada.</p>',
     'Pode ficar assim?', [], ''),
    ('V110-05', 'Teste antigo que mudou de propósito', GE,
     '<p>Um teste de regra dizia "no Documento, o Abrir chega na v0.7.0". Ele foi trocado por "no Documento, o Abrir do Word já funciona; o Abrir do Excel, pela busca, abre o Excel como planilha nova". Nenhum outro teste foi afrouxado.</p>',
     'Aprova a troca?', [], ''),
    ('S1', 'Sugestão: botão "Ver o que veio" com o tamanho mínimo', GS,
     '<p>A auditoria visual achou 1 botão abaixo de 28 px nas telas da Planilha: o "Ver o que veio" do aviso ao abrir um Excel (v0.6.93), com 21 px. <b>Já era assim na v0.6.109 no ar</b> (medi as duas); não veio desta versão. Sugestão: subir para 28 px no PC e 44 px no toque numa versão pequena. Só faço com o seu aprovado.</p>',
     'Faço numa próxima versão?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>811 testes de regras</span><span>276/276 no navegador</span><span>16/16 Arquivo do Documento</span><span>ida e volta 55, 0 diferença</span><span>app +0,8%</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>Arquivo do Documento na ordem do Word: Abrir do Word, Informações e Propriedades, Versões, Fechar.</li>'
    '<li>Repetir (F4 e Ctrl+Y sem nada para refazer).</li>'
    '<li>features.csv do Documento conferido. Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
)
partes, grupo = [], None
for cod, titulo, g, texto, pergunta, fotos, estilo in ITENS:
    if g != grupo:
        partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
    figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{img[k]}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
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
modelo = open('scripts/aprovacao.modelo.html', encoding='utf-8').read()
out = (modelo.replace('{{ITENS}}', '\n'.join(partes)).replace('{{RESUMO}}', resumo).replace('{{VERSAO}}', VERSAO)
       .replace('{{SUBTITULO}}', '0.7.0f: Arquivo do Documento como no Word e Repetir').replace('{{N}}', str(n)))
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
