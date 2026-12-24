"""Vértice Docs — páginas de aprovação da v0.6.238 a v0.6.241 (Funções do Excel; Teste de Hipóteses; Proteção; Planilha gigante).
Uso: python3 scripts/montar-aprovacao-v06241.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>24/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
UM = lambda t, n: [(t, n)]
COMUM = ('<ul><li>Ramo <code>lote08340</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. <b>Nada do Cwork mudou.</b></li>'
         '<li>As quatro versões (v0.6.238 a v0.6.241) são uma entrega só e vão ao ar juntas.</li></ul>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D, S = 'O que mudou', 'Defeitos que achei e consertei', 'Preciso do seu aprovado'
EXCEL = '<p class="alerta"><b>Não testado, e é o que mais preciso:</b> abrir no Excel de verdade. Mandei o <code>Teste-excel-v0.6.241.xlsx</code>, que serve para as quatro versões (a senha dele é <b>teste</b>).</p>'

pagina('v0.6.238', 'Funções do Excel que faltavam (0.8.34)', NUMS(6) + COMUM + EXCEL + TESTES,
       [
           ('V238-01', 'Mais 357 funções do Excel', C, '<p>Financeiras (PGTO, TIR, VPL), estatística, engenharia, data, texto e banco de dados. Antes davam #NOME?. Conferi 372 contas com as do LibreOffice: iguais. Ficam em Fórmulas › Mais Funções.</p><p class="alerta"><b>Ainda não calculam:</b> as que buscam dados na internet ou em servidor (SERVIÇOWEB, CUBO, RTD), IMAGEM, TRADUZIR, as de REGEX e AGRUPARPOR.</p>', 'Está bom?', [('Antes', 'a-contas'), ('Depois', 'd-contas'), ('Onde ficam', 'mais-funcoes'), ('Financeiras', 'janela-financeira'), ('A ajuda ao digitar', 'ajuda-pgto')]),
           ('V238-02', 'Criar a sua própria função', C, '<p>Em Dar nome, escreva por exemplo <code>=LAMBDA(x;x*2)</code> e chame de Dobro. Depois é só usar =Dobro(A1) na planilha.</p>', 'Está bom?', [('Dar nome', 'nome-lambda'), ('Usando', 'lambda')]),
           ('V238-03', 'Buscar um número da tabela dinâmica', C, '<p>INFODADOSTABELADINÂMICA pega o total de um item e acompanha quando a tabela muda.</p>', 'Está bom?', [('Exemplo', 'info-dinamica')]),
           ('V238-04', 'Inserir › Tabela dentro da célula', C, '<p>É o seu V236-S1 aprovado: Inserir › Tabela e Tabelas Rápidas agora valem também com o cursor dentro de uma célula.</p>', 'Está bom?', AD('tabela-celula')),
           ('V238-05', 'A ajuda da fórmula saía da tela', D, '<p>Perto da borda direita, a caixa de ajuda ficava cortada. Agora encosta na borda e aparece inteira.</p>', 'De acordo?', AD('ajuda')),
           ('V238-T1', 'Atualizar 7 testes antigos', S, '<p>Eles usavam PGTO, INCLINAÇÃO e LAMBDA como exemplo de "função que o Vértice ainda não calcula". Agora calcula, então o teste ficou velho. <b>O conserto está pronto e testado: os 7 passam.</b> Não apliquei, porque teste antigo só muda com o seu aprovado.</p>', 'Posso atualizar esses 7 testes?', []),
       ], 'aprovacao-vertice-v0.6.238.html')

pagina('v0.6.239', 'Teste de Hipóteses e Previsão (0.8.35)', NUMS(6) + COMUM + EXCEL + '<p>Tudo fica em Dados › grupo Previsão, no mesmo lugar do Excel.</p>' + TESTES,
       [
           ('V239-01', 'Atingir Meta', C, '<p>Você diz o resultado que quer e ele acha o número. Exemplo: qual preço por caixa dá 20 mil de lucro? A resposta aparece antes de gravar.</p>', 'Está bom?', [('Antes: Dados não tinha', 'a-dados'), ('A janela', 'h-atingir-meta'), ('No celular', 'hc-atingir-meta')]),
           ('V239-02', 'Tabela de Dados', C, '<p>Testa vários valores de uma vez: o lucro com 5 preços, ou com preço e quantidade juntos. Mudou o custo, a tabela muda sozinha.</p>', 'Está bom?', [('A janela', 'h-tabela-dados'), ('Pronta', 'h-tabela-pronta')]),
           ('V239-03', 'Cenários', C, '<p>Guarde "Safra boa" e "Safra ruim" e troque com um clique. O Resumo compara todos numa aba nova. Os números do resumo não mudam sozinhos (no Excel também é assim).</p>', 'Está bom?', [('Adicionar', 'h-cenario-editar'), ('A lista', 'h-cenarios'), ('O resumo', 'h-resumo')]),
           ('V239-04', 'Planilha de Previsão', C, '<p>Clique numa lista com datas e valores: ele descobre a repetição (12 meses, por exemplo) e mostra os próximos com margem e gráfico. A conta pode dar um pouco diferente da do Excel.</p>', 'Está bom?', [('A janela', 'h-previsao-janela'), ('A aba pronta', 'h-previsao-pronta'), ('No celular', 'hc-previsao-janela')]),
           ('V239-05', 'Vai e volta no Excel', C, '<p>Tabela de Dados, cenários e previsão vão como do Excel e voltam editáveis.</p>', 'Abriu certo no seu Excel?', []),
           ('V239-T1', 'Atualizar 2 testes antigos', S, '<p>Dois testes conferem a lista de grupos da aba Dados. Entrou o grupo Previsão, no lugar em que o Excel põe, e eles estranham. <b>O conserto é pôr "Previsão" nas duas listas; testei e passam.</b></p>', 'Posso atualizar esses 2 testes?', []),
       ], 'aprovacao-vertice-v0.6.239.html')

pagina('v0.6.240', 'Proteção da planilha (0.8.36)', NUMS(4) + COMUM + EXCEL + '<p>A senha nunca é guardada: fica só um embaralhado, do mesmo jeito que o Excel faz. Esqueceu, não dá para recuperar.</p>' + TESTES,
       [
           ('V240-01', 'Proteger Pasta de Trabalho', C, '<p>Ninguém cria, exclui, renomeia, move nem esconde abas. As células continuam livres. A senha é opcional. Ctrl+Z não tira a proteção.</p>', 'Está bom?', [('Antes', 'a-revisao'), ('Depois', 'd-revisao'), ('A janela', 'p-pasta'), ('No menu da aba, tudo apagado', 'p-menu-aba')]),
           ('V240-02', 'Permitir Edição de Intervalos', C, '<p>Escolha as áreas que continuam livres com a aba protegida. Se uma área tem senha, o Vértice pede na hora em que alguém escreve nela; com a senha certa, o que foi digitado já entra. Fica aberta até fechar o arquivo.</p>', 'Está bom?', [('Os intervalos', 'p-intervalos'), ('Adicionar', 'p-intervalo-novo'), ('Pedindo a senha', 'p-pede-senha'), ('No celular', 'pc-intervalos')]),
           ('V240-03', 'Vai e volta no Excel', C, '<p>Pasta protegida, intervalos e senhas vão e voltam iguais. Conferi que o LibreOffice aceita a senha certa e recusa a errada numa aba protegida.</p>', 'Abriu certo no seu Excel?', []),
           ('V240-S1', 'Sugestão: senha também em Proteger Planilha', S, '<p class="sug">Hoje Proteger Planilha não tem senha: qualquer pessoa desprotege. Posso pôr senha opcional e a lista do Excel do que continua permitido (formatar, inserir linhas, filtrar). Sem isso, a senha dos intervalos protege menos do que parece, porque basta desproteger a aba.</p>', 'Quer que eu faça na próxima etapa?', []),
       ], 'aprovacao-vertice-v0.6.240.html')

pagina('v0.6.241', 'Planilha gigante sem travar (0.8.37)', NUMS(3) + COMUM + '<p>Medi com 30 mil linhas (360 mil células e 90 mil fórmulas), antes e depois no mesmo dia e na mesma máquina. Os números variam um pouco de uma vez para outra.</p>' + TESTES,
       [
           ('V241-01', 'Inserir, excluir, desfazer, abrir e salvar', C, '<table class="med"><tr><th>Ação</th><th>Antes</th><th>Depois</th><th>Computador 4x mais lento: antes</th><th>Depois</th></tr><tr><td>Inserir linha</td><td>3,2 s</td><td>1,7 s</td><td>13,2 s</td><td>6,3 s</td></tr><tr><td>Desfazer a linha</td><td>2,9 s</td><td>1,1 s</td><td>17,0 s</td><td>3,5 s</td></tr><tr><td>Excluir linha</td><td>5,3 s</td><td>2,1 s</td><td>28,5 s</td><td>7,2 s</td></tr><tr><td>Abrir</td><td>7,8 s</td><td>5,6 s</td><td>24,9 s</td><td>13,5 s</td></tr><tr><td>Salvar como Excel</td><td>2,8 s</td><td>1,6 s</td><td>13,4 s</td><td>9,9 s</td></tr></table><p>Conferi que o resultado não mudou: mais de 280 arquivos lidos e salvos iguais aos da versão no ar.</p><p class="alerta"><b>Não zerou:</b> com 30 mil linhas, inserir ou excluir ainda para a tela cerca de 1 segundo num computador bom, e uns 5 num fraco.</p>', 'Ficou bom no seu computador?', []),
           ('V241-02', 'A tela para bem menos ao ler, guardar e salvar', C, '<p>Esses trabalhos agora vão em pedaços. Num computador fraco, a maior parada ao salvar como Excel caiu de 10 para 1,6 segundos. Ao guardar sozinho, de 1,3 para 0,5. Ao ler o arquivo, de 3,1 para 0,1.</p>', 'De acordo?', []),
           ('V241-03', 'O aviso de #REF! não aparecia', D, '<p>Ao excluir uma linha usada por uma fórmula, o Vértice devia avisar que ela passou a mostrar #REF!, mas o aviso nunca vinha. Agora vem, e diz que Ctrl+Z desfaz.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.241.html')
