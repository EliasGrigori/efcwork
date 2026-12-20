"""Vértice Docs — páginas de aprovação das v0.6.207 a v0.6.209 (etapa 0.8.13 "O que falta do Word"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06207-a-v06209.py <pasta com fotos/> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>20/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B, C, D = 'A. O que mudou', 'B. Defeitos achados e corrigidos (o seu "Corrigir e mostrar")', 'C. Números e limites', 'D. Testes antigos trocados (com o seu aprovado)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.209):</b> 1.214 regras; navegador: todos passaram (68/68, 75/75 e 70/70 nas faixas; as 4 falhas da última faixa são do começo no meio da sequência e passaram na faixa de antes); '
         '69 dos 70 testes do Documento (o testar-partes-doc falha igual na v0.6.206: falta um arquivo de exemplo do Cwork nesta máquina); faixa 62/62; fluidez 22/22; layout 27/27; tamanho do que se toca 30/30; '
         'menus 11/11; barras 8/8; Quadro 10/10; celular deitado 24/24; toque e arquivos 21/21; Colar Especial 6/6; e os da 0.8.11 e 0.8.12 (7/7, 5/5, 4/4, 6/6, 4/4, 4/4). '
         'Testes novos: testar-desenhar-tabela-word-doc 9/9, testar-macros-teclado-doc 10/10, testar-faixa-pessoal-imagem-doc 9/9 (na v0.6.206: 1, 1 e 1). Nenhum teste antigo foi trocado.</p>')
nada = '<li>Ramo <code>lote08130</code>, as três juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Pela R51 e R52: o jeito e os nomes do Word 365, com a cor do Vértice. Macros, atalhos e a faixa personalizada ficam neste aparelho, como os Modelos pessoais.</li>'

pagina('v0.6.207', 'Desenhar Tabela de verdade e a setinha de Correspondências (0.8.13a)',
       '<div class="nums"><span>retângulo vira tabela</span><span>traço no ponto certo</span><span>Correspondências com 110 px</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V207-01', 'Desenhar Tabela como no Word', A,
            '<p>Inserir › Tabela › Desenhar Tabela liga o Lápis. Fora de uma tabela, arrastar desenha um retângulo que vira uma tabela do mesmo tamanho, onde começou. Dentro, o traço divide as células por onde passa, no ponto do traço (antes era sempre no meio); '
            'um traço em pé que cruza várias linhas divide todas no mesmo ponto; num traço deitado, a altura desenhada se divide entre as duas linhas. Um Ctrl+Z desfaz um traço. No Word salvo, as colunas ficam no ponto dos traços.</p>'
            '<p class="alerta"><b>Limite:</b> traço torto (entre 30 e 60 graus) não faz nada, como antes; ainda não dá para desenhar uma tabela dentro de outra.</p>',
            'Está bom?', [('Inserir › Tabela, antes (v0.6.206)', 'menu-tabela-antes'), ('Inserir › Tabela, depois', 'menu-tabela-depois'), ('Tabela desenhada: retângulo, traço em pé a 30%, traço deitado e traço em pé a 75% cruzando as duas linhas', 'tabela-desenhada-depois')]),
           ('V207-02', 'Correspondências: a setinha ao lado do nome', A,
            '<p>A setinha do "Inserir Campo de Mesclagem" foi para o lado do nome (uma tira da altura do botão), e a faixa de Correspondências voltou a 110 px, como as outras. Era a sua sugestão aprovada da etapa passada.</p>',
            'Está bom?', [('Antes (124 px)', 'correspondencias-antes'), ('Depois (110 px)', 'correspondencias-depois')]),
       ], 'aprovacao-vertice-v0.6.207.html')

pagina('v0.6.208', 'Macros e Personalizar Teclado (0.8.13b)',
       '<div class="nums"><span>Gravar, Pausar, Parar</span><span>Executar, Renomear, Excluir</span><span>seus atalhos</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V208-01', 'Exibir › Macros, como no Word', A,
            '<p>Gravar Macro… pede o nome, a descrição e, se quiser, uma tecla de atalho (mostra a quem a tecla já pertence). Gravando, a barra de baixo mostra "Gravando: Macro1"; o menu troca para Parar Gravação e Pausar Gravação. '
            'A macro guarda os comandos (faixa, menus e atalhos) e o que você digita, com Enter, Backspace, Delete, Tab e os atalhos do texto (acentos também). A janela Macros lista com um resumo; Executar repete tudo; Renomear; a lixeira no canto exclui (e tira o atalho junto).</p>'
            '<p class="alerta"><b>Limites:</b> como no Word, os cliques do mouse no texto não entram (para andar no texto, use o teclado); as setas do teclado também não entram; a macro vale neste aparelho; não há o editor de código (VBA) do Word.</p>',
            'Está bom?', [('Exibir, antes', 'exibir-antes'), ('Exibir, depois (grupo Macros)', 'exibir-depois'), ('O menu Macros', 'menu-macros-depois'), ('Gravar Macro', 'janela-gravar-depois'), ('Gravando (barra de baixo)', 'gravando-depois'), ('Janela Macros', 'janela-macros-depois')]),
           ('V208-02', 'Personalizar Teclado (Arquivo › Opções)', A,
            '<p>Escolha um comando (ou uma macro), veja as Teclas atuais, aperte a nova tecla e veja a quem ela pertence; Atribuir, Remover (inclusive a tecla de fábrica, como Ctrl+E) e Redefinir Tudo. Os atalhos valem no Documento e continuam depois de fechar.</p>'
            '<p class="alerta"><b>Limite:</b> a tecla precisa ter Ctrl ou Alt (ou ser uma F1 a F12), para não tirar as teclas de escrever.</p>',
            'Está bom?', [('Personalizar Teclado', 'janela-teclado-depois')]),
       ], 'aprovacao-vertice-v0.6.208.html')

pagina('v0.6.209', 'Personalizar a Faixa de Opções e Exportar como Imagem (0.8.13c)',
       '<div class="nums"><span>esconder guias e grupos</span><span>Nova Guia e Novo Grupo</span><span>página em PNG</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V209-01', 'Personalizar a Faixa de Opções (Arquivo › Opções)', A,
            '<p>A janela do Word: à esquerda os comandos (com busca); Adicionar e Remover; à direita as Guias Principais com caixa de marcar (desmarcar esconde a guia; abrindo a guia, os grupos também). Nova Guia, Novo Grupo, Renomear, subir e descer, Redefinir e o atalho para Personalizar Teclado. '
            'Com até 2 comandos o grupo mostra botões grandes; com mais, colunas de 3 pequenos com o nome. Vale no Documento, neste aparelho; a Planilha e o Quadro não mudam.</p>'
            '<p class="alerta"><b>Limites:</b> o Arquivo não some (como no Word); nos grupos das guias do Word só dá para esconder (comandos novos vão numa Nova Guia); não há Importar/Exportar personalizações.</p>',
            'Está bom?', [('Arquivo, antes', 'arquivo-antes'), ('Arquivo, depois (Exportar como Imagem e o grupo Opções)', 'arquivo-depois'), ('A janela', 'janela-faixa-depois'), ('A guia nova "Inspeção" na faixa', 'guia-inspecao-depois')]),
           ('V209-02', 'Arquivo › Exportar como Imagem', A,
            '<p>Esta Página (PNG) salva a página do cursor como imagem, do tamanho do papel a 150 pontos por polegada (A4 = 1240 × 1754), sem cursor, sem balões e sem régua, com as letras certas. Todas as Páginas salva um .zip com um PNG por página.</p>',
            'Está bom?', [('O menu', 'menu-imagem-depois'), ('A imagem que saiu', 'pagina-exportada-depois')]),
           ('V209-03', 'Defeito achado e corrigido', B,
            '<p>Na primeira montagem a imagem saía com outra letra: a política de segurança do app não deixava a biblioteca de imagem achar os arquivos das letras. Agora as letras usadas na página vão embutidas na imagem.</p>',
            'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.209.html')
