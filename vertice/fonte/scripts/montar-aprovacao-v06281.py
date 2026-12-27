"""Vértice Docs — páginas de aprovação da v0.6.278 a v0.6.281 (quatro juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06281.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>26/12/2026 · ').replace('nada vai ao GitHub antes da sua aprovação', 'já publicada, como você pediu em 26/12'))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
COMUM = ('<ul><li><b>Já está no ar</b>, como você pediu em 26/12. Se reprovar algo, eu corrijo na próxima versão.</li>'
         '<li>As quatro versões (v0.6.278 a v0.6.281) foram juntas. O Cwork não mudou. <b>Nada a configurar no Firebase.</b></li></ul>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D = 'O que mudou', 'Defeitos que achei e consertei'
AR = '<p class="alerta">Estava assim na versão que estava no ar.</p>'

pagina('v0.6.278', 'Cópia de segurança de tudo num arquivo (0.8.74)', NUMS(5) + COMUM
       + '<p>Os seus arquivos ficam no navegador. Se ele for limpo ou o aparelho quebrar, eles somem. Agora dá para guardar tudo num arquivo só e trazer de volta.</p>'
       + '<p class="alerta"><b>Não testado:</b> com a pasta do OneDrive de verdade. Escolha a pasta no seu computador e veja se a cópia aparece lá.</p>' + TESTES,
       [
           ('V278-01', 'Baixar a cópia', C, '<p>Em Opções, na parte Cópia de segurança. Leva planilhas, documentos, quadros, PDFs importados e os da lixeira. Por Alt+Q também: escreva backup.</p><p><b>Cuidado:</b> o arquivo não tem senha. Guarde num lugar seu.</p>', 'Está bom?', [('Opções', 'copia-opcoes'), ('Depois de baixar', 'copia-feita')]),
           ('V278-02', 'Uma cópia por dia, sozinha, numa pasta sua', C, '<p>Escolha uma pasta (a do OneDrive, por exemplo). O Vértice guarda uma cópia por dia quando algum arquivo mudou, e deixa as 10 últimas.</p><p><b>Limite:</b> só no Chrome e no Edge do computador, e com o Vértice aberto.</p>', 'Está bom?', [('Com a pasta escolhida', 'copia-pasta')]),
           ('V278-03', 'Restaurar escolhendo o que volta', C, '<p>Nada do que está no aparelho é apagado nem trocado. Se o arquivo mudou depois da cópia, o da cópia entra ao lado, com a data no nome.</p>', 'Está bom?', [('Escolher', 'copia-restaurar'), ('Pronto', 'copia-voltou')]),
           ('V278-04', 'Lembrete no Início', C, '<p>Aparece depois de 7 dias sem nenhuma cópia, ou 15 dias depois da última. "Lembrar depois" esconde por 7 dias.</p>', 'Está bom?', [('Lembrete', 'copia-lembrete')]),
           ('V278-05', 'O que não vai na cópia', C, '<p>O que você não pode ver no Cwork, as mudanças ainda não enviadas à nuvem e a área de transferência.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.278.html')

pagina('v0.6.279', 'Abrir mais rápido (0.8.75)', NUMS(3) + COMUM
       + '<table class="med"><tr><th>Abrir o Vértice</th><th>Antes</th><th>Agora</th></tr><tr><td>Celular simples no 4G fraco</td><td>8,3 s</td><td>4,3 s</td></tr><tr><td>Celular simples no 3G</td><td>21,6 s</td><td>10,1 s</td></tr><tr><td>Computador</td><td>0,41 s</td><td>0,29 s</td></tr></table>'
       + '<p>São medidas no navegador de teste, com a internet e o processador deixados mais lentos de propósito. Não medi num celular de verdade.</p>' + TESTES,
       [
           ('V279-01', 'Só carrega o que a tela usa', C, '<p>Antes, abrir o Início trazia junto os três editores. Agora cada um chega quando é preciso, e os outros vêm depois, em segundo plano. Sem internet continua funcionando.</p>', 'Está bom?', []),
           ('V279-02', 'Se uma parte não carregar', C, '<p>A internet pode cair bem na hora. O Vértice avisa e oferece Tentar de novo, sem perder nada.</p>', 'Está bom?', [('No lugar do editor', 'rapida-falhou'), ('Numa janela', 'rapida-janela')]),
           ('V279-03', 'O que não mudou', C, '<p>Nenhuma tela mudou de aparência.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.279.html')

pagina('v0.6.280', 'Imprimir e PDF iguais à tela (0.8.76)', NUMS(6) + COMUM
       + '<p>Gerei o PDF de 270 documentos e 100 planilhas públicos e comparei com a tela.</p><p class="alerta"><b>Não testado:</b> numa impressora de verdade.</p>' + TESTES,
       [
           ('V280-01', 'Símbolos viravam "?" no PDF da planilha', D, AR + '<p>Sinais como ≤, ≥, ☑, Ω e → saíam como "?" no PDF baixado. Vale para os seus limites de laudo. Agora saem certos, e dá para pesquisar e copiar.</p>', 'De acordo?', AD('letras')),
           ('V280-02', 'Aba deitada saía cortada na impressão', D, AR + '<p>Ao imprimir todas as abas, a folha deitada saía no papel em pé, encolhida. Agora cada aba sai no papel dela.</p>', 'De acordo?', AD('duas')),
           ('V280-03', 'Caixa de texto cortada no documento', D, AR + '<p>Em tabela com altura fixa (cartão, etiqueta), a caixa de texto não saía no papel. E a segunda caixa ligada saía vazia.</p>', 'De acordo?', AD('pdfdoc')),
           ('V280-04', 'Desenho em parágrafo que muda de folha', D, AR + '<p>Podia sair cortado, e um pedaço aparecia na folha seguinte. Agora sai inteiro, uma vez só.</p>', 'De acordo?', []),
           ('V280-05', 'Foto grande saía em branco', D, AR + '<p>A impressão da planilha esperava pouco tempo pela foto. Agora espera ela ficar pronta.</p>', 'De acordo?', []),
           ('V280-06', 'O que falta', C, '<p>No PDF, o sinal de menos comprido (−) sai como o traço comum (-). Gráfico entra como imagem.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.280.html')

pagina('v0.6.281', 'Tudo só com o teclado, leitor de tela e zoom (0.8.77)', NUMS(7) + COMUM
       + '<p class="alerta"><b>Não testado:</b> com um leitor de tela de verdade (NVDA ou o do celular). Conferi o que o navegador entrega a ele.</p>' + TESTES,
       [
           ('V281-01', 'O teclado não sai mais da janela aberta', D, AR + '<p>Com uma janela aberta, o Tab ia para trás dela. Agora ele dá a volta dentro da janela e, ao fechar, volta para onde você estava.</p>', 'De acordo?', []),
           ('V281-02', 'F6 anda entre as partes da tela', C, '<p>Como no Word e no Excel: faixa, conteúdo, abas e rodapé. Shift+F6 volta. Na faixa, as setas andam entre os botões e Esc volta ao conteúdo.</p>', 'Está bom?', [('O primeiro Tab também leva direto ao conteúdo', 'tecl-pular')]),
           ('V281-03', 'As listas pela seta', C, '<p>Em Formas, cores e símbolos, a seta anda para o lado e para baixo. A lista de Formas e a de WordArt não recebiam o teclado.</p>', 'Está bom?', [('Formas', 'tecl-formas')]),
           ('V281-04', 'O Kanban pelo teclado', C, '<p>As setas andam entre os post-its. Alt com a seta muda de coluna ou de lugar. Enter escreve.</p>', 'Está bom?', [('Kanban', 'tecl-kanban')]),
           ('V281-05', 'O Quadro pelo teclado', C, '<p>A seta escolhe o primeiro item e Alt com a seta vai ao vizinho. O resto continua igual.</p>', 'Está bom?', [('Quadro', 'tecl-quadro')]),
           ('V281-06', 'A planilha fala a célula', C, '<p>Para quem usa leitor de tela: ao andar com a seta, ele diz o endereço, o valor e se tem fórmula ou comentário.</p>', 'Está bom?', []),
           ('V281-07', 'Janela Atalhos do teclado', C, '<p>Por Alt+Q, escreva atalhos. Tem todos os atalhos, com busca.</p>', 'Está bom?', [('Atalhos', 'tecl-atalhos')]),
       ], 'aprovacao-vertice-v0.6.281.html')
