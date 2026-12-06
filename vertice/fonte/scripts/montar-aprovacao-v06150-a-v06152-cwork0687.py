"""Vértice Docs — páginas de aprovação da super atualização de 06/12: Cwork v0.6.87 (Word no kit) e Vértice v0.6.150 a v0.6.152 (lote 0.7.6).
Uma página por versão. Uso: python3 scripts/montar-aprovacao-v06150-a-v06152-cwork0687.py <pasta com v0.6.148/fotos e v0.6.149/fotos> <pasta de saída>"""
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



A, B, C = 'A. O que entrou', 'B. Números e limites', 'C. Perguntas'
COMUM = ('<p><b>Regressão (no estado final, v0.6.152 + Cwork v0.6.87):</b> Vértice: 1.009 regras; navegador 276/276 (2 pulados pelo servidor); as 40 suítes do Documento, '
         'as 4 da Revisão e as 6 novas do lote passam; paginação 6/6 contra o LibreOffice; ida e volta 55; Word de fora 5/5; mensagem "arquivo" 5/5; regra de segurança 6/6. '
         'Cwork: t_v0687 21/21 com o Vértice v0.6.152 dentro.</p>')
nada = '<li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase.</li>'

pagina('Cwork v0.6.87', 'Formulários em Word preenchidos pelo kit (ITENS 762 a 766)', 'cwork-v0.6.87',
       '<div class="nums"><span>teste novo t_v0687 21/21 (na v0.6.86 para no começo)</span><span>bateria 133: passa</span><span>medidor igual: 0 defeitos</span></div>'
       '<ul><li>Feita aqui, na conversa do Vértice, com a do Cwork pausada (você pediu às 23:15). Ramo <code>cwork0687</code>; só mexe em <code>projeto/</code> (o fonte do Cwork) e no CONTINUAR, no DOSSIÊ e nas pendências dele.</li>' + nada + '</ul>',
       [
           ('ITEM 762', 'O kit usa o Word do Vértice: sai preenchido', A,
            '<p>O Word das pastas do Vértice aparece no "Anexar papel" do kit (com "(Word)") e, ao imprimir, abre no Vértice <b>já preenchido</b>, pelo mesmo pedido da planilha: data da coleta, material, uma linha por amostra. '
            'No teste, com o Vértice de verdade dentro do Cwork, a ficha saiu certa e a remessa anotou o papel como preenchido.</p>',
            'Está bom?', [('O pedido do kit no Vértice', 'proposta-pedido-word')]),
           ('ITEM 763', 'Levar para o Vértice manda o Word', A,
            '<p>O "Levar para o Vértice" de um Word guardado nos Impressos agora manda o <b>.docx original</b> (antes ia a cópia em PDF). Ele abre no Vértice com os campos, na pasta escolhida; lá você marca os Campos do Cwork uma vez.</p>',
            'Está bom?', [('O Levar diz que vai como Word', 'proposta-levar-word'), ('Chegou no Vértice como documento', 'proposta-vertice-word')]),
           ('ITEM 764', 'Word dos Impressos no kit: o botão Levar na hora', A,
            '<p>Na sua resposta: a cadeia em Word tem de puxar os dados da amostra como o Excel. Um Word que ainda está nos Impressos não tem campos, então o kit avisa "abre vazio · leve para o Vértice para sair preenchido" e mostra o botão <b>Levar para o Vértice</b> na própria linha. '
            'Se imprimir assim mesmo, abre no Vértice (antes baixava o arquivo) e avisa como fazer para sair preenchido.</p>',
            'Está bom?', [('PC', 'proposta-kit-word-antigo'), ('Celular', 'proposta-celular-kit')]),
           ('ITEM 765', 'A faixa de abas escurece com a janela do Vértice', A,
            '<p>Item 2 da lista: quando uma janela do Vértice abre (Legenda, Fontes, Opções…), a faixa de abas do Cwork escurece junto. Tocar na faixa escura fecha a janela.</p>',
            'Está bom?', [('Janela aberta', 'proposta-faixa-escura')]),
           ('ITEM 766', 'Abrir no Vértice de um Word dos Impressos', A,
            '<p>O botão "Abrir no Vértice" de um Impresso em Word passa o arquivo pela caixa e abre no Vértice (antes só baixava o arquivo).</p>', 'Está bom?', []),
           ('ITEM 767', 'Números e o que não deu para provar', B,
            '<p>Bateria de 133 testes do Cwork: passam todos, menos o <b>t_v0686v</b>, que já travava antes desta versão (achei o motivo: a leitura do banco do Vértice dentro do quadro fica esperando; anotado nas pendências para consertar o teste). '
            't_v034, t_v0634 e t_v0671 só falham quando rodam juntos com outros e passam sozinhos (como o CONTINUAR já avisa). Medidor --estrito igual à v0.6.86 (0 defeitos). '
            '<b>Não provado:</b> Firebase de verdade com o Word levado e o celular de verdade.</p>', 'De acordo?', []),
       ], 'aprovacao-cwork-v0.6.87.html')

pagina('v0.6.150', '0.7.6b Legendas, Índice de Ilustrações, Indicador e Referência Cruzada', 'v0.6.150',
       '<div class="nums"><span>suíte nova 15/15 (na v0.6.149: 1/15)</span><span>5 regras novas</span><span>navegador 276/276</span></div>'
       '<ul><li>Ramo <code>lote0741</code>, em cima da Cwork v0.6.87.</li>' + nada + '</ul>',
       [
           ('V150-01', 'O grupo Legendas na aba Referências; Indicador e Referência Cruzada no Inserir', A,
            '<p>Como no Word: <b>Inserir Legenda</b>, <b>Inserir Índice de Ilustrações</b>, <b>Atualizar Tabela</b> e <b>Referência Cruzada</b>. No Inserir › Links: <b>Indicador</b> e <b>Referência Cruzada</b>.</p>',
            'Está bom?', [('Antes (v0.6.149)', 'antes-faixa'), ('Depois', 'depois-faixa')]),
           ('V150-02', 'Inserir Legenda com número automático', A,
            '<p>Figura, Tabela, Equação ou um rótulo novo; acima ou abaixo do item; o número entra sozinho (Figura 1, 2, 3…) e se refaz quando você põe uma legenda no meio. Fica no estilo Legenda do Word.</p>',
            'Está bom?', [('Janela', 'janela-legenda'), ('Legendas, índice e a referência no texto', 'depois-documento')]),
           ('V150-03', 'Índice de Ilustrações', A,
            '<p>A lista das legendas de um rótulo, com pontinhos e o número da página; Ctrl+clique (ou toque) leva à legenda. Atualizar Tabela refaz com as legendas novas.</p>', 'Está bom?', []),
           ('V150-04', 'Indicador e Referência Cruzada', A,
            '<p><b>Indicador</b>: dá um nome a um lugar (o texto escolhido vira a sugestão), com Ir para e Excluir. <b>Referência Cruzada</b>: para um título, um indicador ou uma legenda, com o texto (ou "Figura 2") ou o número da página, como link. '
            '<b>F9 (Atualizar Campos)</b> refaz os números e as referências: pôr uma figura antes faz "ver a Figura 2" virar "Figura 3".</p>',
            'Está bom?', [('Janela', 'janela-referencia')]),
           ('V150-05', 'No Word e no LibreOffice; e o aviso para o Cwork', A,
            '<p>Vai como o Word grava (campos SEQ, REF e PAGEREF, indicadores, estilo Legenda, índice com TOC \\c). O LibreOffice abre com os números. Junto: o Vértice avisa o Cwork quando uma janela abre e fecha (para a faixa escurecer, ITEM 765).</p>', 'Está bom?', []),
           ('V150-06', 'Números e limites', B, '<p>Limites (L-61): (a) a legenda de uma imagem flutuante vai num parágrafo comum (não numa caixa junto da imagem); (b) Referência Cruzada para notas de rodapé e "acima/abaixo" ainda não. </p>' + COMUM, 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.150.html')

pagina('v0.6.151', '0.7.6c Citações e Bibliografia (ABNT, APA e Vancouver)', 'v0.6.151',
       '<div class="nums"><span>suíte nova 13/13 (na v0.6.150: 1/13)</span><span>6 regras novas</span></div>'
       '<ul><li>Ramo <code>lote0742</code>. As fontes ficam no documento e na Lista Mestra deste aparelho (sua resposta de 05/12).</li>' + nada + '</ul>',
       [
           ('V151-01', 'O grupo Citações e Bibliografia', A,
            '<p><b>Inserir Citação</b> (escolhe a fonte, a página opcional, ou Adicionar Nova Fonte), <b>Gerenciar Fontes</b>, <b>Estilo</b> (ABNT, APA, Vancouver) e <b>Bibliografia</b> (Referências, Bibliografia ou sem título).</p>',
            'Está bom?', [('Antes (v0.6.150)', 'antes-faixa'), ('Depois', 'depois-faixa')]),
           ('V151-02', 'Criar Fonte', A, '<p>Livro, artigo de revista, site, relatório ou norma, e outro documento; cada tipo pede só os campos dele. Autores um por linha (Sobrenome, Nome) ou o nome da instituição.</p>', 'Está bom?', [('Janela (artigo)', 'janela-fonte')]),
           ('V151-03', 'ABNT, APA e Vancouver', A,
            '<p>ABNT: (SILVA, 2020) e SILVA, João Pedro. <b>Título</b>. 2. ed. Fortaleza: Editora, 2020. APA: (Silva, 2020) com o título em itálico. Vancouver: (1), (2, p. 15) e a lista numerada na ordem do texto. Trocar o estilo refaz as citações e a lista.</p>',
            'Está bom?', [('ABNT', 'depois-abnt'), ('APA', 'depois-apa'), ('Vancouver', 'depois-vancouver')]),
           ('V151-04', 'Gerenciar Fontes: Lista Mestra e Lista Atual', A,
            '<p>Como no Word: a Lista Mestra (este aparelho, para outros documentos) e a Lista Atual (este documento); Copiar de uma para a outra, Editar e Excluir (a fonte citada no texto não sai: ✓). Editar a fonte muda a citação e a bibliografia junto.</p>',
            'Está bom?', [('Janela', 'janela-gerenciar')]),
           ('V151-05', 'No Word e no LibreOffice', A, '<p>As fontes vão no lugar onde o Word guarda (customXml, b:Sources, com o estilo), as citações como o campo CITATION e a lista como BIBLIOGRAPHY. O LibreOffice abre e mostra o texto; abrir de volta no Vértice traz as fontes.</p>', 'Está bom?', []),
           ('V151-06', 'Números e limites', B, '<p>Limites (L-62): (a) os estilos seguem as regras mais usadas (livro, artigo, site, relatório); casos raros da norma (vários volumes, tradutor, evento) saem no jeito simples; (b) no Word do computador a lista aparece no estilo dele até você clicar em Atualizar.</p>' + COMUM, 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.151.html')

pagina('v0.6.152', '0.7.6d Índice remissivo, Campos, Fórmula e Partes Rápidas', 'v0.6.152',
       '<div class="nums"><span>suíte nova 9/9 (na v0.6.151: 1/9)</span><span>3 regras novas</span></div>'
       '<ul><li>Ramo <code>lote0743</code>. Partes Rápidas e AutoTexto no aparelho, começando vazios (sua resposta de 05/12). Com esta, a aba Referências do Word fica completa, menos o Índice de Autoridades (fora, como decidido).</li>' + nada + '</ul>',
       [
           ('V152-01', 'O grupo Índice; Partes Rápidas e Texto de Arquivo no Inserir; Fórmula na tabela', A,
            '<p>Referências › <b>Índice</b> (Marcar Entrada, Inserir Índice, Atualizar Índice). Inserir › Texto: <b>Partes Rápidas</b> (Galeria, AutoTexto, Campo, Salvar Seleção) e <b>Texto de Arquivo</b>. Layout da Tabela › Dados: <b>Fórmula</b>.</p>',
            'Está bom?', [('Antes (v0.6.151)', 'antes-faixa'), ('Depois', 'depois-faixa')]),
           ('V152-02', 'Índice remissivo', A, '<p>Escolha a palavra e Marcar Entrada (ou Marcar Todas, para o resto do texto); subentrada opcional. A marca fica escondida. Inserir Índice monta a lista por letra, com as páginas juntas (cálcio, 1, 3).</p>', 'Está bom?', [('Fórmula, campo e índice no documento', 'depois-documento')]),
           ('V152-03', 'Campos do Word', A, '<p>Data de hoje, hora, data de criação e de salvamento, número da página, total de páginas, total de palavras, autor, título, assunto, nome do arquivo e usuário, com o formato da data. O código aparece na janela; F9 atualiza.</p>', 'Está bom?', [('Janela', 'janela-campo')]),
           ('V152-04', 'Fórmula na tabela', A, '<p>=SUM(ABOVE) (soma de cima), LEFT, AVERAGE, COUNT, MAX, MIN, PRODUCT, células (B2:B5) e contas (=C2/B2*2), com o formato do número no jeito do Brasil (2.000,50). A janela já sugere a soma de cima. F9 refaz a conta.</p>', 'Está bom?', [('Janela', 'janela-formula')]),
           ('V152-05', 'Partes Rápidas, AutoTexto e Texto de Arquivo', A, '<p>Escolha um trecho e Salvar Seleção (Partes Rápidas ou AutoTexto); depois Inserir em qualquer documento deste aparelho; Excluir na lista. Começa vazio, sem texto inventado. Texto de Arquivo põe no cursor o texto de outro Word ou de um .txt.</p>', 'Está bom?', [('Galeria vazia no começo', 'janela-partes-vazia')]),
           ('V152-06', 'Números e limites', B, '<p>Limites (L-63): (a) o LibreOffice refaz a conta da fórmula do jeito dele e não lê 1.200,5 como número (no Word com o Brasil configurado sai certa); (b) as Partes Rápidas ficam só neste aparelho (a nuvem fica para depois, como decidido); (c) o Texto de Arquivo traz o texto e as tabelas, mas os estilos do outro arquivo viram os deste.</p>' + COMUM, 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.152.html')
