# Página de aprovação do EFCwork v0.6.54 · a fila do rodízio da água. Mesmo visual das páginas anteriores.
# Uso: python3 tools/visual/v0654/pagina.py tools/visual/v0654/fotos docs/aprovacao-efcwork-v0.6.54-fila-agua.html
import base64, io, html, re, sys, os
from PIL import Image

IMG, SAIDA = sys.argv[1], sys.argv[2]
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
modelo = open(os.path.join(RAIZ, 'docs/aprovacao-efcwork-v0.6.41-vertice-nuvem.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0641-respostas'", "'efcwork-v0654-respostas'").replace(
    "'Respostas EFCwork v0.6.41 + Vértice v0.6.75 · nuvem (etapa 1)'", "'Respostas EFCwork v0.6.54 · fila do rodízio da água'")
assert 'efcwork-v0654-respostas' in JS and 'fila do rodízio' in JS
CSS = CSS.replace('</style>', '.prova{font:13px/1.5 ui-monospace,Consolas,monospace;background:var(--sf,#f4f1ea);border:1px solid var(--bd,#e3ddd0);border-radius:8px;padding:10px 12px;white-space:pre-wrap;margin:8px 0}</style>')

def foto(nome, larg=1400):
    im = Image.open(os.path.join(IMG, nome)).convert('RGB')
    if im.width > larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=80)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def fig(nome, cap, prop=True):
    a = html.escape(cap)
    return f'<figure class="{"prop" if prop else ""}"><figcaption>{a}</figcaption><button type="button" class="zoom" aria-label="Ampliar: {a}"><img src="{foto(nome)}" alt="{a}"></button></figure>'

def item(n, titulo, texto, figs, ref='', extra=''):
    t = html.escape(titulo)
    corpo = ''.join(f'<p>{p}</p>' for p in texto)
    r = f'<p class="ref"><b>De onde vem:</b> {ref}</p>' if ref else ''
    grade = ''.join(f'<div class="lado{" cels" if c else ""}">' + ''.join(fig(*f) for f in grupo) + '</div>' for grupo, c in figs)
    return (f'<section class="it" data-n="{n}" data-t="{t}"><div class="seg"><div class="num">ITEM<span>{n}</span></div><div class="cab"><h3>{t}</h3>{corpo}{r}</div></div>'
            f'{extra}{grade}<div class="resp"><div class="voto"><input type="radio" id="r{n}_a" name="r{n}" value="Aprovado"><label for="r{n}_a" class="ok">Aprovado</label>'
            f'<input type="radio" id="r{n}_r" name="r{n}" value="Reprovado"><label for="r{n}_r" class="no">Reprovado</label></div>'
            f'<label class="com">Comentário (opcional)<textarea id="c{n}" rows="2"></textarea></label></div></section>')




E = 'suas respostas de 28/11 (20:3x a 21:xx, questionários da Água).'
prova = lambda a, b: f'<div class="lado"><div><p><b>HOJE</b></p><div class="prova">{html.escape(a)}</div></div><div><p><b>PROPOSTA</b></p><div class="prova">{html.escape(b)}</div></div></div>'
H = lambda n, c: ('h-pc-' + n + '.png', c, False)
P = lambda n, c: ('p-pc-' + n + '.png', c, True)
PC = lambda n, c: ('p-cel-' + n + '.png', c, True)
PE = lambda n, c: ('p-pc-escuro-' + n + '.png', c, True)
its = [
  item(358, 'A mesclada vem depois que todos passaram',
       ['Exemplo dos testes: 5 bebedouros (B-TESTE 1 a 5), 2 por vez. B1 e B2 coletados há 30 dias, B3 e B4 há 15. Hoje o app manda a mesclada logo depois de cada dupla conforme, e o B5 fica sem a vez.',
        'Agora a mesclada só vem quando todos passaram desde a última mesclada. A próxima é B5 (nunca coletado) + o que está há mais tempo sem a vez.'],
       [([H('1-caixa', 'HOJE · próxima: Mesclada'), P('1-caixa', 'PROPOSTA · próxima: Rodízio B5, B2')], False)], 'sua resposta "Depois que todos passaram" · ' + E),
  item(359, 'Depois da mesclada a fila continua de onde parou',
       ['A causa do embaralhamento: a mesclada contava como coleta de todos no mesmo dia, todos ficavam empatados e a fila recomeçava pelo código (B1, B2). Agora a mesclada não mexe na fila.'],
       [([H('3-caixa-mesclada', 'HOJE · depois da mesclada, volta para B1, B2'), P('3-caixa-mesclada', 'PROPOSTA · continua: B5, B2')], False)], 'sua resposta "a mesclada não mexe na fila" · ' + E),
  item(360, 'Quem sobra no ímpar e os desempates',
       ['Com número ímpar, o ponto que sobra vai com o que está há mais tempo sem a vez. Empate nos dias: o não conforme mais recente. Empate de novo: o que mais deu não conforme na história. Depois, o código.',
        'Quem acabou de entrar ou voltar ao rodízio vai na frente de todos (entre eles, o que entrou por último).'],
       [], 'suas regras de 28/11 · ' + E,
       extra=prova('Empate entre B1 e B2 (os dois há 30 dias): vai o B1, pela ordem do código.',
                   'Empate entre B1 e B2: vai o B2, que deu não conforme há 200 dias (o B1 nunca deu).\nSe os dois tiverem o mesmo não conforme mais recente, vai o que teve mais não conformes.')),
  item(361, 'As próximas 4 coletas no projeto Rodízio dos bebedouros',
       ['Na gaveta do projeto, embaixo do calendário, aparecem as próximas 4 coletas: a data, se está a confirmar ou confirmada e quais bebedouros vão em cada uma (ou a mesclada). Ela se refaz sozinha a cada mudança.'],
       [([H('2-gaveta', 'HOJE · só a do dia escolhido'), P('2b-fila', 'PROPOSTA · Próximas coletas')], False), ([PC('2b-fila', 'PROPOSTA · celular'), PE('2b-fila', 'PROPOSTA · Escuro')], True)], 'sua resposta "Sim, as próximas 4" · ' + E),
  item(362, 'O dia escolhido no calendário diz quais bebedouros vão',
       ['O cartão do dia escolhido mostrava só "confirmada por Fulano". Agora mostra também a coleta: "Rodízio · B-TESTE 5, B-TESTE 2", e depois quem confirmou.'],
       [([H('2-gaveta', 'HOJE'), P('2-gaveta', 'PROPOSTA')], False)], 'achado na conferência das fotos (a lista da coleta confirmada não aparecia)'),
  item(363, 'Os bebedouros aparecem em Coletas › Cadastros › Pontos de água',
       ['Os mesmos bebedouros do Cloro entram na tabela dos Pontos de água (sem cadastrar de novo), com a situação na água: No rodízio, Fora do rodízio, ou a situação do Cloro (ex.: "Manutenção no Cloro", "Sem verificação no Cloro").'],
       [([H('4-pontos', 'HOJE · só os outros pontos'), P('4-pontos', 'PROPOSTA · bebedouros na tabela')], False), ([PC('4-pontos', 'PROPOSTA · celular'), PE('4-pontos', 'PROPOSTA · Escuro')], True)], 'sua resposta "Serve, faz assim" · ' + E),
  item(364, 'Tirar do rodízio e voltar ao rodízio, com motivo',
       ['Tocar num bebedouro abre "Tirar do rodízio da água" (ou "Voltar"), com o motivo obrigatório. Só mexe na água: ele continua no Cloro. Fica registrado quem tirou, quando e por quê. Bebedouro em manutenção no Cloro sai da água sozinho e não tem o botão.'],
       [([P('5-tirar', 'PROPOSTA · Tirar do rodízio'), P('6-fora', 'PROPOSTA · "Fora do rodízio" na tabela')], False), ([PC('5-tirar', 'PROPOSTA · celular'), PE('5-tirar', 'PROPOSTA · Escuro')], True)], 'sua resposta "Serve, faz assim" · ' + E),
  item(365, 'Confirmar guarda a lista; quem sai é trocado, mesmo na confirmada',
       ['Confirmar a coleta (transporte alinhado) guarda a lista dela. Se um bebedouro sai do rodízio depois de confirmar (ex.: quebrou na hora), o próximo da fila entra no lugar e a linha avisa: "B-TESTE 5 saiu do rodízio: entra B-TESTE 1".'],
       [([P('7-troca', 'PROPOSTA · confirmada com a troca'), PC('7-troca', 'PROPOSTA · celular')], False)], 'sua resposta "mesmo ela estando confirmada" · ' + E),
  item(366, 'Quem volta ao rodízio vai na primeira coleta não confirmada',
       ['O B5 voltou: a coleta confirmada continua como estava, e ele vai na seguinte (15/12), junto com o que está há mais tempo sem a vez.'],
       [([P('8-voltou', 'PROPOSTA · B5 na primeira não confirmada'), PC('8-voltou', 'PROPOSTA · celular')], False)], 'sua resposta "Na primeira coleta ainda não confirmada" · ' + E),
  item(367, 'Recoleta: só o ponto não conforme + o próximo da fila',
       ['O B3 deu não conforme. A próxima coleta é a recoleta do B3 e, junto, o próximo da fila (B5), completando as 2 da vez. Dá para marcar mais um (fica 3 só nessa); as próximas voltam a 2 e a fila se organiza. A recoleta conta como a vez do B3.',
        'A recoleta ocupa a vez da coleta do calendário (o rodízio espera por ela).'],
       [([H('9-recoleta', 'HOJE · só a recoleta'), P('9-recoleta', 'PROPOSTA · "Junto, da fila do rodízio"')], False), ([PC('9-recoleta', 'PROPOSTA · celular'), PE('9-recoleta', 'PROPOSTA · Escuro')], True)], 'suas respostas "Sim, assim" e "Conta como a vez dele" · ' + E),
  item(368, 'Mesclada não conforme: uma recoleta por bebedouro',
       ['Hoje a recoleta da mesclada sai como outra mesclada (uma amostra só) e não diz de qual bebedouro veio. Agora vem uma recoleta para cada bebedouro, todas marcadas no mesmo envio; dá para tirar algum, e o que for tirado continua pendente para a próxima.'],
       [([H('10-recoleta-mesclada', 'HOJE · uma linha "Mesclada"'), P('10-recoleta-mesclada', 'PROPOSTA · os 5, um por um')], False)], 'suas respostas "Recoletar todos, um por um" e "segue sua sugestão" (todos no mesmo envio, você tira os que quiser) · ' + E),
  item(369, 'Recoleta pelo Acompanhamento vai na vez dela; a da caixa d\'água não ocupa o rodízio',
       ['Lançar a recoleta pelo Acompanhamento ocupava a primeira data do calendário, mesmo já confirmada, e desfazia a lista dela. Agora ela vai na vez dela na fila, com o próximo marcado. A recoleta de uma caixa d\'água (fora do rodízio) não ocupa a vez dos bebedouros.'],
       [], 'achado do revisor novo',
       extra=prova('01/12 confirmada (B5, B2) e recoleta do B3 pelo Acompanhamento: a recoleta grava 01/12, a confirmada vira "lançada" e B5 e B2 vão para 15/12.',
                   'A recoleta grava 15/12 (a vez dela) com o próximo da fila; 01/12 continua confirmada com B5 e B2.\nRecoleta da caixa: sem ligação com o rodízio.')),
]
CONFERIDO = open(os.path.join(os.path.dirname(__file__), 'conferido.html'), encoding='utf-8').read()
fim = ('<div class="fim"><h2>Conferido</h2>' + CONFERIDO +
       '<h2>Depois</h2><ul><li>Com o que for aprovado, você manda "pode publicar" (Cwork v0.6.54; o Vértice não muda). O que for reprovado eu tiro ou refaço antes.</li><li>A v0.6.55 (remessas de água junto das outras e o histórico na aba Coletas) vem depois desta, como você escolheu.</li></ul>'
       '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Fila do rodízio da água</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>EFCwork v0.6.54 · fila do rodízio da água</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>A fila do rodízio dos bebedouros, uma mudança por item</h1><p class="sub">Fotos do app de verdade no modo demonstração, com os bebedouros de teste B-TESTE 1 a 5 (só no simulador; nada foi para o Firebase). HOJE = o que está no ar (Cwork v0.6.53).</p>'
       '<ol class="como"><li>Toque numa foto para ampliar (Esc fecha).</li><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       '<p class="grupo">A fila</p>' + ''.join(its[:5]) + '<p class="grupo">Tirar e voltar ao rodízio</p>' + ''.join(its[5:9]) +
       '<p class="grupo">Recoletas</p>' + ''.join(its[9:]) + fim + '</main>' + JS + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag)
print(SAIDA, len(pag) // 1024, 'KB')
