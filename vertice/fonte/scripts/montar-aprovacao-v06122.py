"""Vértice Docs — página de aprovação da v0.6.121 (S1 a S3) e da v0.6.122 (Propriedades da Tabela e Excluir Células).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV = sys.argv[3:7]
VERSAO = 'v0.6.121 e v0.6.122'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GB, GC, GD = 'A. v0.6.121: as sugestões S1 a S3 que você aprovou', 'B. v0.6.122 (0.7.1f): Propriedades da Tabela e Excluir Células', 'C. O que veio junto e o que o crítico deixou', 'D. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V121-01', 'S1: caixas de texto e linhas flutuantes do Word', GA,
     '<p>As caixas de texto e as linhas flutuantes do Word (presas à coluna e ao parágrafo) agora aparecem, na tela e no Imprimir, sem mudar o número de folhas. Na sua Cadeia de Custódia, a caixa <b>"Certificado de Acreditação"</b> aparece no pé da folha, com a borda e as linhas divisórias. O Salvar como Word devolve a caixa igual.</p>'
     '<p class="obs">A caixa é branca e fica na frente do rodapé (igual no LibreOffice). A posição das linhas divisórias ficou perto da do LibreOffice; peço que compare com o seu Word.</p>',
     'A caixa ficou como no seu Word?',
     [('Antes (v0.6.120): sem a caixa', 'antes-pc-claro-cadeia'), ('Depois: a caixa no pé da folha', 'depois-pc-claro-cadeia'), ('Antes, celular', 'antes-celular-claro-cadeia'), ('Depois, celular', 'depois-celular-claro-cadeia')], 'par'),
    ('V121-02', 'S2: no celular, a aba ativa fica à vista; S3: aviso curto ao abrir do Word', GA,
     '<p><b>S2:</b> ao sair de uma tabela, as abas Design e Layout da Tabela somem; antes a barra ficava rolada para o lado e sem aba marcada. Agora ela volta e a <b>Página Inicial fica marcada</b>. <b>S3:</b> o aviso ao abrir um arquivo do Word agora é de uma linha, <b>"… aberto do Word."</b>, e some em uns 3 segundos.</p>',
     'Estão bons?',
     [('Antes, celular: barra rolada, sem aba marcada', 'antes-celular-claro-abas'), ('Depois, celular', 'depois-celular-claro-abas'), ('Antes: aviso de duas linhas', 'antes-pc-claro-aviso'), ('Depois: aviso curto', 'depois-pc-claro-aviso'), ('Antes, celular', 'antes-celular-claro-aviso'), ('Depois, celular', 'depois-celular-claro-aviso')], 'par'),
    ('V122-01', 'Propriedades da Tabela', GB,
     '<p>Na Layout da Tabela, grupo Tabela, o botão <b>Propriedades da Tabela</b> abre a janela do Word com as partes <b>Tabela</b> (largura em cm, alinhamento Esquerda/Centro/Direita, recuo à esquerda), <b>Linha</b> (altura, permitir quebra de linha entre folhas, repetir como cabeçalho), <b>Coluna</b> (largura), <b>Célula</b> (alinhamento vertical) e <b>Texto Alt</b> (título e descrição, para quem usa leitor de tela). Abre com o que a tabela tem; um OK é <b>um passo só no Desfazer</b>. No Word salvo: jc, tblW, tblInd, cantSplit, trHeight, vAlign, tblCaption e tblDescription.</p>',
     'A janela está boa?',
     [('Antes (v0.6.120): a aba Layout da Tabela', 'antes-pc-claro-layout'), ('Depois: Propriedades no grupo Tabela', 'depois-pc-claro-layout'), ('Parte Tabela', 'depois-pc-claro-prop-tabela'), ('Parte Linha, escuro', 'depois-pc-escuro-prop-linha'), ('Texto Alt', 'depois-pc-claro-prop-alt'), ('Tabela com 12 cm, no centro', 'depois-pc-claro-centrada'), ('Celular, parte Tabela', 'depois-celular-claro-prop-tabela'), ('Celular escuro, Texto Alt', 'depois-celular-escuro-prop-alt')], 'par'),
    ('V122-02', 'Excluir Células com deslocar', GB,
     '<p>No menu <b>Excluir</b>, o item <b>Excluir Células…</b> abre a janela do Word: <b>Deslocar células para a esquerda</b> (o padrão), <b>Deslocar células para cima</b>, <b>Excluir linha inteira</b>, <b>Excluir coluna inteira</b>. Ao deslocar, o conteúdo anda e a célula do fim fica vazia. Célula mesclada no caminho avisa e não muda.</p>'
     '<p class="obs">Diferença do Word, escolhida para não estragar a tabela: o Word deixa a linha (ou a coluna) mais curta, com um buraco; o Vértice põe uma célula vazia no fim e a tabela continua reta.</p>',
     'Está bom assim?',
     [('Menu Excluir', 'depois-pc-claro-menu-excluir'), ('Janela Excluir Células', 'depois-pc-claro-excluir'), ('Celular', 'depois-celular-claro-excluir'), ('Celular escuro', 'depois-celular-escuro-excluir')], 'par'),
    ('V122-03', 'Vieram junto (precisa do seu aprovado)', GC,
     '<p><b>Não estavam no pedido; mostro para você decidir:</b></p><ol>'
     '<li><b>Linhas e Colunas como no Word:</b> Inserir Acima continua grande; Inserir Abaixo, à Esquerda e à Direita ficaram pequenos em coluna (com nome em 1920 px, só ícone em 1366 px). Sem isso, em 1366 px o botão Propriedades mandava Alinhamento e Dados para o "Mais".</li>'
     '<li><b>Campos de número das janelas do Documento com 44 px no celular</b> (Inserir Tabela e Dividir Células também, não só as novas).</li>'
     '<li><b>Parágrafo só com desenho flutuante</b> (âncora de caixa ou linha): na tela ele ficava mais alto que na medida da folha (3,8 pt em vez de 1,2 pt) e empurrava o que vinha depois; agora tem a mesma altura nas duas.</li>'
     '<li><b>Âncora de desenho no fim do texto:</b> um parágrafo só com caixa flutuante não ganhava linha na medida e sumia do Imprimir; agora entra.</li></ol>',
     'Aprova os quatro?', [('Antes, 1366 px', 'antes-pc1366-claro-layout'), ('Depois, 1366 px', 'depois-pc1366-claro-layout')], 'par'),
    ('V122-04', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez 2 rodadas. Na 1ª: 4 Importantes (as divisórias da caixa riscando o texto, nenhuma aba marcada ao sair da tabela, um print com dados deslocados, que era do roteiro dos prints, e dois destaques ao mesmo tempo no Excluir Células do celular), todos resolvidos, junto com vários Detalhes (abas da janela com sublinhado, bolinha de marcar, ícone de Propriedades diferente do Excluir, aviso neutro). Na 2ª: <b>nada acima de Detalhe</b>; consertei o único novo (a parte Tabela esticada). Sobraram:</p><ul>'
     '<li>Os rótulos "Largura" (cinza) e "Alinhamento" (preto) com estilos diferentes, como nas outras janelas do Documento.</li>'
     '<li>Em 1366 px os ícones Inserir Abaixo/à Esquerda/à Direita são parecidos (o nome aparece ao passar o mouse).</li>'
     '<li>No celular, a borda de baixo da caixa "Certificado" passa 2 px da folha (o Word corta na borda da página).</li>'
     '<li>No escuro, a caixa de marcar vazia fica cinza.</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V122-05', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.120)</th><th>Medido</th></tr>'
     '<tr><td>OK das Propriedades e do Excluir Células</td><td>&lt; 100 ms</td><td>não existia</td><td>celular 18 a 34 ms; PC <b>33 a 152 ms</b> (a 1ª vez numa página aberta passa de 100 ms)</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0 a 0,001</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 55 ms</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>457,1 KB</td><td>458,5 KB (+0,3%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>52,6 KB</td><td>52,9 KB (+0,6%)</td></tr>'
     '<tr><td><b>Parte do Documento (compactado)</b></td><td>+2% por versão</td><td>108,8 KB</td><td><b>111,2 KB (+2,2% nas duas versões juntas)</b></td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>856 regras · 276 navegador</td><td>__TESTES__</td></tr></table>'
     '<p class="alerta"><b>Acima da meta, com motivo (decisão sua):</b> (1) a parte do Documento cresceu <b>2,2% somando as duas versões</b> (caixas de texto, Propriedades, Excluir Células); cada uma fica perto de 1%. (2) No PC, a <b>1ª vez</b> que se dá OK nas Propriedades numa página aberta passa de 100 ms (até 152 ms); nenhuma passa de 200 ms.</p>'
     '<p><b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS).</p>'
     '<p class="obs">MEDIDO: tempos no Chrome, Word salvo pelo python-docx e o XML, PDF do LibreOffice e do Imprimir. SIMULADO: o "4× mais lento" e o celular (Chrome em 390 px com toque).</p>',
     'Aceita os números (e os dois acima da meta)?', [], ''),
    ('V122-06', 'O que não deu para provar e o que ainda não faz', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui. Peço que compare a caixa "Certificado" da Cadeia com o seu Word, e abra no Word uma tabela feita com Propriedades (centralizada, sem quebra entre folhas, com Texto Alt).</li>'
     '<li><b>Dentro do Cwork (aba)</b> e <b>Android de verdade:</b> não testados.</li>'
     '<li><b>Limites:</b> forma inclinada, forma presa à página e outras formas do Word ainda não aparecem; Propriedades sem largura em %, sem Bordas e Sombreamento e sem Opções (margens) dentro da janela (use os botões da faixa); "Permitir quebra entre folhas" fica guardado (o Vértice já não parte uma linha entre folhas).</li>'
     '<li><b>Ainda não (v0.7.1):</b> Exibir Linhas de Grade, Pincel de Bordas e caneta, Desenhar Tabela e Borracha, Tabelas Rápidas.</li></ul>'
     '<p>Com a sua autorização de 22:01, sigo sem publicar para as próximas etapas, cada uma com a sua página: <b>0.7.1g</b> (Exibir Linhas de Grade e Pincel de Bordas) e as seguintes.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Caixas, abas e aviso 7/7 (antes 3/7)</span><span>Propriedades e Excluir 11/11 (antes 2/11)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.121: as sugestões S1 a S3 da v0.6.120. v0.6.122 (0.7.1f): Propriedades da Tabela e Excluir Células.</li>'
    '<li>Para decidir: V122-03 (quatro que vieram junto) e V122-05 (parte do Documento +2,2% nas duas versões e a 1ª vez no PC acima de 100 ms).</li>'
    '<li>Nada a configurar no Firebase. Não publicadas: só com o seu "pode publicar".</li></ul>'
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
       .replace('{{SUBTITULO}}', 'S1 a S3 da v0.6.120 · 0.7.1f: Propriedades da Tabela e Excluir Células').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>03/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
