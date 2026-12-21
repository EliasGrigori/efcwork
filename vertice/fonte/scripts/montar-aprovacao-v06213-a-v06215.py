"""Vértice Docs — páginas de aprovação das v0.6.213 a v0.6.215 (etapa 0.8.15 "Documento igual ao Word, parte 4"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06213-a-v06215.py <pasta com fotos/> <pasta de saída>"""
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
COMUM = ('<p><b>Regressão (no estado final, v0.6.215):</b> 1.214 regras; navegador: todos passaram (68/68, 75/75 e 70/70 nas faixas; as 4 falhas da última faixa são do começo no meio da sequência e passaram na faixa de antes); '
         '69 dos 70 testes do Documento (o testar-partes-doc falha igual na v0.6.212: falta um arquivo de exemplo do Cwork nesta máquina); faixa 62/62; nomes da faixa 6/6 (nada vai para o Mais em 1366 com o menu); fluidez 22/22; layout 27/27; tamanho do que se toca 30/30; '
         'menus 11/11; barras 8/8; Quadro 10/10; celular deitado 24/24; toque e arquivos 21/21; Colar Especial 6/6; Revisão e Exibir 8/8; os da 0.8.12 a 0.8.14 (todos passaram). '
         'Testes novos: testar-comentarios-lista-doc 9/9, testar-novo-opcoes-doc 10/10, testar-assinatura-word-doc 8/8 (na v0.6.212: 1, 1 e 1). '
         '<b>Teste antigo trocado com o seu aprovado (20/12):</b> testar-faixa-pessoal-imagem-doc agora aceita o grupo Opções com Opções, Personalizar a Faixa e Personalizar Teclado.</p>')
nada = '<li>Ramo <code>lote08150</code>, as três juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Pela R51 e R52: o jeito e os nomes do Word 365, com a cor do Vértice. Junto (sugestão aprovada): na lista do Word, os 254 rótulos "funciona (não publicada)" viraram "funciona".</li>'

pagina('v0.6.213', 'Comentários em Lista e Alternar Modos (0.8.15a)',
       '<div class="nums"><span>Contextual ou Lista</span><span>painel preso na borda</span><span>folha escura só na tela</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V213-01', 'Mostrar Comentários: Contextual ou Lista', A,
            '<p>O botão Mostrar Comentários da Revisão ganhou a setinha do Word (ao lado do nome, para a faixa continuar com 110 px): <b>Contextual</b> são os balões na margem, como antes; <b>Lista</b> põe todos os comentários num painel preso na borda direita, na ordem do texto, com as respostas. '
            'No painel: Novo (comenta o trecho escolhido), Anterior e Próximo, Mostrar resolvidos, e em cada comentário Resolver, Editar, Excluir e Responder. Clicar num comentário leva ao trecho. O X fecha; Mostrar Comentários abre de novo. A escolha fica neste aparelho.</p>'
            '<p class="alerta"><b>Limite:</b> no celular continua o painel de baixo de sempre (ele já é uma lista).</p>',
            'Está bom?', [('Revisão, antes (v0.6.212)', 'revisao-antes'), ('Revisão, depois', 'revisao-depois'), ('A setinha: Contextual e Lista', 'menu-mostrar-depois'), ('Contextual (balões)', 'comentarios-contextual-depois'), ('Lista (painel)', 'comentarios-lista-depois')]),
           ('V213-02', 'Exibir › Modo Escuro › Alternar Modos', A,
            '<p>Como no Word, o grupo Modo Escuro só aparece com o tema escuro do Vértice. Alternar Modos deixa a folha escura com a letra clara (as imagens ficam com as cores certas); clicar de novo volta a folha branca. Muda só na tela: o Word salvo e a impressão continuam iguais.</p>'
            '<p class="alerta"><b>Limite:</b> as cores do texto e do realce ficam invertidas na tela (o Word faz uma troca parecida).</p>',
            'Está bom?', [('Exibir no tema escuro, antes', 'exibir-escuro-antes'), ('Exibir no tema escuro, depois (grupo Modo Escuro)', 'exibir-escuro-depois'), ('A folha escura', 'folha-escura-depois')]),
       ], 'aprovacao-vertice-v0.6.213.html')

pagina('v0.6.214', 'Arquivo › Novo e Arquivo › Opções (0.8.15b)',
       '<div class="nums"><span>página Novo</span><span>busca nos modelos</span><span>Opções com 8 categorias</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V214-01', 'Arquivo › Novo como a página do Word', A,
            '<p>No Documento, Arquivo › Novo agora abre a página Novo: Documento em branco em destaque, a busca, a aba Em Destaque (os modelos prontos do Vértice: POP, Relatório técnico, Ata de reunião) e a aba Pessoal (os seus modelos guardados neste aparelho). Clique escolhe; Criar ou dois cliques abre. '
            'O botão Novo do menu da esquerda continua criando direto, como antes.</p>'
            '<p class="alerta"><b>Limite:</b> a busca é nos modelos do Vértice e nos seus; não há modelos da internet.</p>',
            'Está bom?', [('Antes (só havia Novo a partir de Modelo)', 'novo-antes'), ('Depois: a página Novo', 'novo-depois')]),
           ('V214-02', 'Arquivo › Opções como a janela do Word', A,
            '<p>O grupo Opções da aba Arquivo ganhou o botão Opções. A janela tem as categorias do Word à esquerda e junta o que o Vértice já tem: '
            '<b>Geral</b> (Nome de usuário e Iniciais, que valem nos comentários; o tema), <b>Exibir</b> (Régua, Linhas de grade, Marcas de formatação, Área de trabalho escura), <b>Revisão de Texto</b> (Verificar ortografia ao digitar; Opções de AutoCorreção), '
            '<b>Salvar</b> (Recuperar Documentos Não Salvos, Histórico de Versões), <b>Idioma</b>, <b>Acessibilidade</b>, <b>Avançado</b> (Hifenização, Compatibilidade) e <b>Personalizar Faixa de Opções</b> (Faixa e Teclado). As caixas valem no OK; os botões abrem a janela daquela opção.</p>'
            '<p class="alerta"><b>Limite:</b> nenhuma opção nova foi inventada; o que o Word tem e o Vértice não tem não aparece. Dentro do Cwork, o nome vem da sua conta.</p>',
            'Está bom?', [('Arquivo, antes', 'arquivo-antes'), ('Arquivo, depois (Opções no grupo Opções)', 'arquivo-depois'), ('Opções › Geral', 'opcoes-geral-depois'), ('Opções › Revisão de Texto', 'opcoes-revisao-depois')]),
       ], 'aprovacao-vertice-v0.6.214.html')

pagina('v0.6.215', 'Linha de Assinatura completa (0.8.15c)',
       '<div class="nums"><span>Configuração da Assinatura</span><span>Assinar…</span><span>volta no Word salvo</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V215-01', 'Configuração da Assinatura', A,
            '<p>A janela ganhou o que faltava do Word: <b>Instruções para o signatário</b> (com o texto do Word), <b>Permitir que o signatário adicione comentários</b> e <b>Mostrar a data da assinatura na linha</b>. Os dados ficam guardados na própria figura e voltam ao abrir o Word salvo.</p>',
            'Está bom?', [('Antes', 'config-assinatura-antes'), ('Depois', 'config-assinatura-depois')]),
           ('V215-02', 'Botão direito › Assinar… e Configuração da Assinatura…', A,
            '<p>Na linha, o botão direito tem Assinar… e Configuração da Assinatura…. Assinar mostra as instruções, o Propósito (quando a linha permite comentários), o nome e a rubrica (desenhar com mouse, dedo ou caneta, foto de um papel, ou só o nome, que vai em letra de mão). '
            'A linha fica com a assinatura em cima, a data à direita e "Assinado por" embaixo. Mudar a Configuração depois tira a assinatura, como no Word.</p>'
            '<p class="alerta"><b>Limite:</b> não é a assinatura digital com certificado do Word (precisa de um serviço de certificado). No Word, a linha continua sendo uma imagem.</p>',
            'Está bom?', [('Botão direito, antes', 'menu-linha-antes'), ('Botão direito, depois', 'menu-linha-depois'), ('Assinar', 'assinar-depois'), ('Linha antes de assinar (v0.6.212)', 'linha-assinada-antes'), ('Linha assinada', 'linha-assinada-depois')]),
       ], 'aprovacao-vertice-v0.6.215.html')
