"""Vértice Docs — página de aprovação da v0.6.143 (Correções do Grok).
Uso: python3 scripts/montar-aprovacao-v06143.py <pasta com p143> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.tab{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}.tab th,.tab td{border:1px solid #d8cfbd;padding:5px 8px;text-align:left;vertical-align:top}'
         '.tab th{background:#f3ecdc}.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}.acima{background:#fde7e4;font-weight:700}'
         '.pergunta{background:#e8f0fc;border-left:4px solid #2f6fd1;padding:8px 10px}.sug{background:#eef7ea;border-left:4px solid #3c8a3a;padding:8px 10px}</style>')


def foto(pasta, nome):
    im = Image.open(os.path.join(raiz, pasta, nome + '.png')).convert('RGB')
    if im.width > 1400: im = im.resize((im.width * 1400 // im.width, im.height * 1400 // im.width))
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


def nums(linhas, extra=''):
    t = '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Antes</th><th>Medido</th></tr>' + ''.join(
        f'<tr{" class=acima" if acima else ""}><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d, acima in linhas) + '</table>'
    return t + extra



A, B, C = 'A. Defeitos do Grok consertados', 'B. Números, crítico e o que não deu para provar', 'C. Perguntas'
AD = lambda n: [('Antes (v0.6.142)', 'antes-' + n), ('Depois (v0.6.143)', 'depois-' + n)]

pagina('v0.6.143', 'Correções do Grok (S1 aprovada em 05/12)', 'p143',
       '<div class="nums"><span>teste novo 15/15 (na v0.6.142: 1/15)</span><span>944 regras (7 novas)</span><span>navegador 276/276</span><span>Documento +1,4%</span><span>crítico: Nenhum bloqueio</span></div>'
       '<ul><li>Os 18 defeitos que o Grok reproduziu nos roteiros das v0.6.110 a v0.6.141, mais os 4 "a conferir". 17 consertados; 1 não reproduziu (pergunta V143-12).</li>'
       '<li>Ramo <code>lote0733</code>, em cima da v0.6.142 publicada. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase.</li>'
       '<li><b>Há 1 teste antigo vermelho</b> (imagem flutuante, 18 de 19): ele lê a borda na própria imagem, e agora ela fica na caixa. Pergunta V143-11.</li></ul>',
       [
           ('V143-01', 'Ícone com o gráfico escolhido não apaga mais o gráfico (Grok 1)', A,
            '<p>Com o gráfico escolhido, Inserir › Ícones trocava o gráfico pelo ícone. Agora o ícone entra logo depois do objeto escolhido, como no Word. O mesmo vale para Imagem, Gráfico e os Controles.</p>',
            'O ícone entra ao lado e o gráfico fica?', AD('pc-claro-icone-grafico')),
           ('V143-02', 'Digitar com o controle recém-inserido escreve dentro dele (Grok 2)', A,
            '<p>Depois de inserir um Texto Simples, digitar trocava o controle pelo texto. Agora o texto entra no controle, como no Word. Na Caixa de Seleção, Lista, Data e Imagem, a tecla não faz nada (escolhe-se pelo clique).</p>',
            'O texto fica dentro do controle?', AD('pc-claro-digitar-no-controle')),
           ('V143-03', 'Colunas voltam a funcionar depois de Selecionar Tudo + Delete (Grok 3)', A,
            '<p><b>Causa achada:</b> Selecionar Tudo + Delete apagava junto a "página" do documento (o sectPr do Word). Depois disso, Colunas, Margens e Orientação não tinham onde gravar e não faziam nada. Agora a página nunca se apaga com o texto. Documento antigo que já perdeu a página ganha a página padrão no primeiro uso de Colunas.</p>',
            'As colunas aparecem?', AD('pc-claro-colunas-depois-de-apagar')),
           ('V143-04', 'Renomear no Painel de Seleção (Grok 4)', A,
            '<p>O duplo clique já escolhe o nome inteiro (digitar troca). O Espaço não fecha o campo e nenhuma tecla vai para o texto da folha.</p>',
            'O nome fica só com o que você digitou?', AD('pc-claro-painel-renomear') + AD('pc-escuro-painel-renomear')),
           ('V143-05', 'Desagrupar mantém o giro (Grok 5)', A,
            '<p>Grupo girado (ou espelhado), ao desagrupar, passa o giro para cada forma, que fica no mesmo lugar em volta do centro do grupo, como no Word. Conferido por teste de regra (lugar e giro de cada uma).</p>',
            'Pode ficar assim?', []),
           ('V143-06', 'Botão Selecionar aceso com o laço ligado (Grok 6)', A,
            '<p>Com Selecionar Objetos ligado, o botão Selecionar da faixa acende e o item do menu mostra o visto. Esc apaga.</p>',
            'O botão aceso está claro?', AD('pc-claro-selecionar-aceso') + AD('pc-escuro-selecionar-aceso')),
           ('V143-07', 'A ficha da Cadeia em 1 folha também sem Arial no aparelho (Grok 7)', A,
            '<p><b>Causa achada:</b> num aparelho sem Arial, Times New Roman e Calibri (Android, alguns Linux), o navegador usava outra letra mais larga e o texto quebrava diferente. Agora, só nesses aparelhos, o app baixa uma vez as letras livres de mesmas medidas: Arimo (Arial), Tinos (Times) e Carlito (Calibri). São da licença SIL OFL 1.1, com crédito, e somam uns 250 KB. Quem tem a letra não baixa nada. Provado no teste com o navegador sem Arial: antes 2 folhas, agora 1.</p>',
            'Pode ficar assim?', AD('pc-claro-cadeia-sem-arial')),
           ('V143-08', 'Os menores (Grok 8, 9, 12, 13, 15, 16, 17, 18)', A,
            '<ul><li><b>8:</b> Lista de Vários Níveis: escolher letra ou romano num nível de baixo desmarca "Mostrar os números dos níveis de cima" (fica "a)", não "1.a)"). Dá para marcar de novo.</li>'
            '<li><b>9:</b> um Estilo de Imagem sem moldura própria (Sombra Suave, Arredondado, Oval) não apaga a borda que você pôs.</li>'
            '<li><b>10:</b> com Tons de Cinza ou Transparência, a borda da imagem flutuante continua com a cor dela.</li>'
            '<li><b>11:</b> Cortar com a imagem girada ou espelhada: as alças seguem a imagem como ela aparece.</li>'
            '<li><b>12:</b> a foto do controle de Imagem cabe no quadro dele (até 3,8 cm).</li>'
            '<li><b>13:</b> na imagem pequena do celular, onde as áreas de toque se cruzam, vale a alça do canto.</li>'
            '<li><b>15:</b> a Caixa de Texto pronta desce para baixo das formas que já estão ali.</li>'
            '<li><b>16:</b> na faixa apertada, os botões de menu que ainda têm nome mantêm a setinha (menor).</li>'
            '<li><b>17:</b> o Ctrl+Z logo depois de salvar as Propriedades desfaz elas, como o botão Desfazer.</li>'
            '<li><b>18:</b> todo botão de menu da faixa tem nome para o leitor de tela (os três da caneta).</li></ul>',
            'Aprova os oito?', AD('pc-claro-lista-niveis') + AD('pc-claro-borda-tons-de-cinza') + AD('pc-claro-foto-do-controle') + AD('pc-claro-caixa-pronta') + AD('pc1600-claro-faixa-layout-tabela') + AD('pc1600-escuro-faixa-layout-tabela')),
           ('V143-09', 'Os 4 "a conferir"', A,
            '<ul><li><b>138.2 (vão depois da quebra de coluna):</b> o Vértice faz como o Word. O primeiro Backspace tira a quebra e o segundo tira o parágrafo vazio que ela criou. Não mudou (a mudança quebrava um teste já aprovado).</li>'
            '<li><b>140.5 (Seção Repetida):</b> o "+ Item" agora repete o último item, como no Word (antes vinha em branco).</li>'
            '<li><b>113.5 e 118.7 (folhas da tabela):</b> tabelas de 2×45, 2×51, 2×55 e 3×100 com cabeçalho e sombreado: mesmo número de folhas que o LibreOffice. Não é defeito.</li>'
            '<li><b>141.2 (senha):</b> a nossa conta bate com o algoritmo refeito à parte e com o exemplo do padrão. A conta do Grok é que errou. Não é defeito.</li></ul>',
            'Aprova?', []),
           ('V143-10', 'Números, regressão e crítico', B,
            nums([('Teste novo (testar-grok-doc)', 'passa', '1/15', '15/15', False), ('Regras', 'todas', '937', '944/944', False),
                  ('Navegador', 'todos', '276', '276 (2 pulados pelo servidor de teste)', False), ('Suítes do Documento (41)', 'todas', '—', '<b>40 inteiras; flutuante 18/19</b> (ver a pergunta abaixo)', True),
                  ('Paginação, ida e volta, Word de fora', 'todas', '—', '6/6, 55/0, 5/5', False),
                  ('Abrir o app (compactado)', 'R42: só olhar', '757,2 KB', '757,3 KB (+0,01%)', False), ('CSS', '—', '59,6 KB', '59,6 KB (+0,05%)', False), ('Parte do Documento', '—', '144,0 KB', '146,0 KB (+1,4%)', False)],
                 '<p>Auditorias: visual, rapidez, fidelidade e código sem piora. Segurança marca 1 achado que <b>já vinha da v0.6.142</b>: a constante <code>SENHA = \'rsaAES\'</code> no teste de carga é o nome do algoritmo, não uma senha.</p>'
                 '<p>Crítico visual (1 rodada): <b>Nenhum bloqueio</b>. Detalhes que ele viu e que já eram assim antes: as caixas de marcar brancas no escuro e o painel Seleção por cima da borda da folha.</p>'
                 '<p class="alerta"><b>Não deu para provar:</b> o Word de verdade. O celular com toque real (a alça do canto, item 13, só por CSS). Um Android de verdade baixando as letras (provado só com o navegador sem Arial). Na imagem alinhada com o texto (não flutuante), com Tons de Cinza a borda ainda fica cinza (L-54).</p>'),
            'Os números estão bons?', []),
           ('V143-11', 'Pergunta: o teste antigo da borda da imagem (flutuante 18/19)', C,
            '<p class="pergunta">O teste aprovado "Borda vermelha de 3 pt..." lê a borda na própria imagem. Com o conserto do Grok 10, quando a imagem tem Tons de Cinza ou Transparência a borda vai para a caixa em volta, para não ficar cinza. Por isso esse teste ficou vermelho. <b>Eu não mexi nele.</b><br>'
            '<b>A (recomendada):</b> trocar o teste para ler a borda na caixa quando a imagem tem filtro (o resto do teste igual).<br><b>B:</b> voltar a borda para a imagem (ela fica cinza de novo, como antes).</p>',
            'Aprovado = A; Reprovado = B (escreva no comentário se quiser outra coisa).', []),
           ('V143-12', 'Pergunta: o Grok 14 (assinatura maior depois da alça) não reproduziu', C,
            '<p class="pergunta">Puxei a alça da Linha de Assinatura e medi: a figura na tela ficou do tamanho gravado (260 pt na tela e no arquivo). Não achei o defeito.<br><b>A (recomendada):</b> pedir ao Grok, no roteiro desta versão, os passos exatos e um print. Até lá não mexo.<br><b>B:</b> deixar para lá.</p>',
            'Aprovado = A; Reprovado = B.', []),
           ('V143-13', 'Celular: nada quebrou na faixa', B,
            '<p>Design da Tabela no celular, claro e escuro, antes e depois (os botões da caneta agora têm nome para o leitor de tela; na tela nada muda).</p>',
            'Pode ficar assim?', AD('celular-claro-design-tabela') + AD('celular-escuro-design-tabela')),
       ], 'aprovacao-vertice-v0.6.143.html')
