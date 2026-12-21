"""Vértice Docs — páginas de aprovação das v0.6.216 e v0.6.217 (etapa 0.8.16 "Revisão geral do Documento"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06216-a-v06217.py <pasta com fotos/> <pasta de saída>"""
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
COMUM = ('<p><b>Como foi a varredura:</b> um programa novo (<code>varrer-doc</code>) abriu cada botão e cada menu de janela do Documento (520 comandos) em 1366×768 nos temas claro e escuro e no celular (390×844), conferindo erro no console, janela fora da tela, rolagem, Esc e a R50; olhei as fotos das 82 janelas no escuro e das 107 no celular. Outro programa (<code>varrer-ida-volta-doc</code>) abriu e salvou 7 Word de exemplo e comparou tudo. '
         'Como você pediu, as áreas com poucos defeitos foram juntadas: a parte do arquivo Word não teve nenhuma perda, então ficaram <b>duas versões</b> com bastante coisa cada, e não três.</p>'
         '<p><b>Regressão (no estado final, v0.6.217):</b> 1.214 regras; navegador: todos passaram (68/68, 75/75 e 70/70; as 4 falhas da última faixa são do começo no meio da sequência e passaram na faixa de antes); 69 dos 70 testes do Documento (o testar-partes-doc falha igual na v0.6.215: falta um arquivo de exemplo do Cwork); faixa 62/62; nomes da faixa 6/6; tamanho do que se toca 30/30; layout 27/27; fluidez 22/22; celular deitado 24/24; toque 21/21; Quadro 10/10; menus 11/11; barras 8/8; e os das etapas 0.8.12 a 0.8.15. '
         'Testes novos: testar-revisao-geral-pc-doc 6/6, testar-revisao-geral-cel-doc 6/6 (na v0.6.215: 0 e 1) e testar-ida-volta-word-doc 7/7 (uma guarda: passa também na v0.6.215). Nenhum teste antigo foi trocado.</p>')
nada = '<li>Ramo <code>lote08160</code>, as duas juntas. Não publicadas: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou. Nada novo: só consertos.</li>'

pagina('v0.6.216', 'Revisão geral, parte 1: defeitos e janelas do PC (0.8.16a)',
       '<div class="nums"><span>520 comandos varridos</span><span>3 defeitos de funcionamento</span><span>13 janelas com R50</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V216-01', 'Numeração "1)" e "a)" não funcionava', B,
            '<p>Na Página Inicial › Numeração, escolher "1)" ou "a)" dava um erro escondido e nada acontecia (o parêntese quebrava a busca da lista). Agora vira a lista numerada certa, também no Word salvo. As outras numerações já funcionavam.</p>',
            'Está bom?', [('Antes: escolher "1)" não fazia nada', 'numeracao-antes'), ('Depois', 'numeracao-depois')]),
           ('V216-02', 'Inserir › Texto de Arquivo deixava um campo "Escolher arquivo" na tela', B,
            '<p>Ao cancelar a escolha do arquivo, ficava um campo "Escolher arquivo / Nenhum arquivo escolhido" solto no fim da página (e um a mais a cada vez). Agora o campo fica escondido e sai ao cancelar. Sem foto: ele aparecia lá embaixo, depois de rolar; o teste novo confere.</p>',
            'Está bom?', []),
           ('V216-03', 'Acessibilidade ilegível no tema escuro', B,
            '<p>No tema escuro, a caixa "Nenhum problema de acessibilidade" tinha fundo claro com letra branca. Agora fica um verde escuro com a letra clara (contraste acima de 4,5).</p>',
            'Está bom?', [('Antes', 'acessibilidade-escuro-antes'), ('Depois', 'acessibilidade-escuro-depois')]),
           ('V216-04', 'R50: 34 px nas janelas que estavam menores', B,
            '<p>A varredura achou campos e botões abaixo de 34 px (a sua R50) em: Personalizar a Faixa (a busca e as caixinhas das guias, que agora tocam na linha toda), Personalizar Teclado, Colunas (as larguras com 24 px), Gerenciador de Fontes, Partes Rápidas e AutoTexto, Envelopes e Etiquetas, Opções de Controle de Alterações, Comparar e Combinar, Bordas e Sombreamento, Marca d\'água Personalizada, as abas de Ícones, SmartArt e Gráfico, e a lista da Data e Hora. Todos com 34 px agora; nenhuma janela passou a rolar em 1366×768.</p>',
            'Está bom?', [('Personalizar a Faixa, antes', 'personalizar-faixa-antes'), ('Depois', 'personalizar-faixa-depois'), ('Colunas, antes', 'colunas-antes'), ('Depois', 'colunas-depois'), ('Data e Hora, antes', 'data-hora-antes'), ('Depois', 'data-hora-depois'), ('Ícones, antes', 'icones-antes'), ('Depois', 'icones-depois')]),
       ], 'aprovacao-vertice-v0.6.216.html')

pagina('v0.6.217', 'Revisão geral, parte 2: painéis, celular e arquivo Word (0.8.16b)',
       '<div class="nums"><span>painéis com 34 px</span><span>celular com 44 px</span><span>7 Word sem perda</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V217-01', 'Painéis do PC com 34 px (R50)', B,
            '<p>Estilos (o X, Limpar Tudo, as linhas e a setinha), Navegação (o X, a busca e os títulos), Comentários em Lista (o X e o seu nome), Editor, Campos do Cwork e Acessibilidade estavam com 23 a 30 px. Agora 34 px. Alguns eram das etapas 0.8.14 e 0.8.15 (o X simples ficou com 28): corrigido.</p>',
            'Está bom?', [('Antes', 'paineis-pc-antes'), ('Depois', 'paineis-pc-depois')]),
           ('V217-02', 'Comentários em Lista não abria com outro painel da direita aberto', B,
            '<p>Com Estilos ou Acessibilidade aberto, escolher Lista não mostrava o painel de comentários. Agora a Lista abre e o outro painel dá a vez, como no Word.</p>',
            'Está bom?', []),
           ('V217-03', 'Celular: 44 px em tudo', B,
            '<p>No celular, as listas da janela Fonte (34 px), as listas de Personalizar a Faixa e o Teclado, as abas do SmartArt, a cor da borda, a caixa "Seu nome" dos comentários (32 px) e os painéis Estilos, Navegação e Editor estavam abaixo de 44 px. Agora 44 px.</p>',
            'Está bom?', [('Fonte no celular, antes', 'cel-fonte-antes'), ('Depois', 'cel-fonte-depois'), ('Comentário no celular, antes', 'cel-comentario-antes'), ('Depois', 'cel-comentario-depois')]),
           ('V217-04', 'Celular: Números de Linha passava da tela', B,
            '<p>A janela rolava para o lado: "Contínua" e o campo "Do texto" ficavam cortados. Agora os campos ficam um embaixo do outro e as opções quebram a linha.</p>',
            'Está bom?', [('Antes', 'cel-numeros-linha-antes'), ('Depois', 'cel-numeros-linha-depois')]),
           ('V217-05', 'Arquivo Word: abrir e salvar sem perder nada', C,
            '<p>Os 7 Word de exemplo (POP, formulário com tabelas, etiqueta, cadeia de custódia e dois novos com figura, listas, tabela mesclada, seção em paisagem, cabeçalho, rodapé, comentário, alteração controlada, nota de rodapé e campo de página) abriram e foram salvos sem mexer: o texto, as contagens e as páginas no LibreOffice ficaram iguais. Nenhum conserto foi preciso; o teste novo fica como guarda.</p>',
            'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.217.html')
