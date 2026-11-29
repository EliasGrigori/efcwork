# Página de aprovação do EFCwork v0.6.56 · pacote das pequenas já decididas. Mesmo visual das páginas anteriores.
# Uso: python3 tools/visual/v0656/pagina.py tools/visual/v0656/fotos docs/aprovacao-efcwork-v0.6.56-pequenas.html
import base64, io, html, re, sys, os
from PIL import Image

IMG, SAIDA = sys.argv[1], sys.argv[2]
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
modelo = open(os.path.join(RAIZ, 'docs/aprovacao-efcwork-v0.6.41-vertice-nuvem.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0641-respostas'", "'efcwork-v0656-respostas'").replace(
    "'Respostas EFCwork v0.6.41 + Vértice v0.6.75 · nuvem (etapa 1)'", "'Respostas EFCwork v0.6.56 · pequenas decididas'")
assert 'efcwork-v0656-respostas' in JS and 'pequenas decididas' in JS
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






E = 'suas respostas de 28/11 19:0x a 20:27 (perguntas pendentes) e o questionário de 29/11 02:37.'
prova = lambda a, b: f'<div class="lado"><div><p><b>HOJE</b></p><div class="prova">{html.escape(a)}</div></div><div><p><b>PROPOSTA</b></p><div class="prova">{html.escape(b)}</div></div></div>'
H = lambda n, c: ('h-' + n + '.png', c, False)
P = lambda n, c: ('p-' + n + '.png', c, True)
its = [
  item(378, 'Celular: a barra da tabela sem "N amostras"',
       ['No celular, a barra de cima das tabelas deixa de mostrar a contagem ("4 amostras", "12 materiais"…). Ficam só os ícones (etiqueta, colunas, planilha, imprimir), no mesmo lugar. No PC nada muda.'],
       [([H('i1-cel-amostras', 'HOJE · celular, com "4 amostras"'), P('i1-cel-amostras', 'PROPOSTA · celular, só os ícones')], True)], 'item 44 · ' + E),
  item(379, 'Tarefa: caixinha "Conferir quando terminar", desligada',
       ['No formulário da tarefa aparece a caixinha "Conferir quando terminar", sempre desmarcada no começo. Ela só aparece quando a tarefa é para outra pessoa (para você mesmo não há quem confira). Marcada, a pessoa termina em "Para conferir" e você toca em "Conferido", como já acontecia com as tarefas passadas pelo EFClaudian.',
        'Ao editar, a caixinha volta como estava. No celular a linha inteira tem 44 px para tocar, e o quadradinho começa na mesma margem dos campos de cima.'],
       [([H('i2-pc-form', 'HOJE · sem a caixinha'), P('i2-pc-form', 'PROPOSTA · tarefa para o Carlos')], False), ([P('i2-cel-escuro-form', 'PROPOSTA · celular, Escuro')], True)], 'sua resposta "desligada por padrão" · ' + E),
  item(380, 'Letra das iniciais na lista do @ que acompanha a tela',
       ['Na lista que abre ao escrever @ numa conversa, as iniciais de quem não tem foto tinham 13 px, um tamanho fora da escala do app. Agora são 12 px no celular estreito (até 399 px de largura) e 14 px no celular largo. O PC continua 12 px.'],
       [([H('i5-cel-390', 'HOJE · 390 px, 13 px'), P('i5-cel-390', 'PROPOSTA · 390 px, 12 px')], True), ([H('i5-cel-412', 'HOJE · 412 px, 13 px'), P('i5-cel-412', 'PROPOSTA · 412 px, 14 px')], True)], 'sua resposta "adaptativa pela largura" · ' + E),
  item(381, 'Abas do Vértice: 10 no PC, 6 no celular',
       ['Cada aba do Vértice é um app inteiro aberto na memória do aparelho. O teto era 10 em qualquer aparelho. Agora é 10 no PC e 6 no celular. Na 7ª aba do celular aparece o aviso "Já há 6 abas do Vértice Docs abertas. Feche uma para abrir outra."'],
       [], 'sua resposta "10 PC / 6 celular" · ' + E,
       extra=prova('PC: até 10 abas. Celular: até 10 abas.', 'PC: até 10 abas. Celular: até 6 abas, com o aviso na 7ª.')),
  item(382, 'Backup com os documentos do Vértice (já estava no app)',
       ['Conferi no código: desde a v0.6.48 o backup já leva vtd_arquivos e vtd_partes. A pendência que pedia para incluir estava desatualizada. Para o arquivo não crescer sem fim, ele leva só os pedaços da versão atual de cada documento (as versões antigas ficam na nuvem). Nada mudou nesta versão; só ficou provado por teste.'],
       [], 'sua resposta "sim, incluir" · ' + E,
       extra=prova('Backup: vtd_arquivos (1) e vtd_partes só da versão atual (vt1_2_u1_0).', 'Igual. Nada muda; agora com teste.')),
  item(383, 'Pedido de várias folhas sai do aparelho quando o laudo chega',
       ['Quando um papel do Vértice tem várias folhas, o pedido fica guardado no aparelho para receber cada folha que volta. Antes ele ficava 30 dias. Agora sai assim que o laudo da remessa chega: no campo, quando todas as amostras da remessa têm "Laudo recebido"; na água, quando todas têm o resultado registrado. O limite de 30 dias continua para o que nunca recebe laudo.'],
       [], 'sua resposta de 28/11 20:27 · ' + E,
       extra=prova('Remessa com laudo das 2 amostras: o pedido continua no aparelho até completar 30 dias.', 'Laudo de 1 das 2: o pedido continua. Laudo das 2: o pedido sai. Água com resultado registrado: sai. Mais de 30 dias: sai, como antes.')),
]
CONFERIDO = open(os.path.join(os.path.dirname(__file__), 'conferido.html'), encoding='utf-8').read()
fim = ('<div class="fim"><h2>Conferido</h2>' + CONFERIDO +
       '<h2>Depois</h2><ul><li>Com o que for aprovado, você manda "pode publicar" (Cwork v0.6.56; o Vértice não muda). O que for reprovado eu tiro ou refaço antes.</li></ul>'
       '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Pequenas decididas</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>EFCwork v0.6.56 · pacote das pequenas já decididas</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>Pequenas já decididas, uma mudança por item</h1><p class="sub">Fotos do app de verdade no modo demonstração, com nomes de teste ("(exemplo)"; nada foi para o Firebase). HOJE = o que está no ar (Cwork v0.6.55). PROPOSTA = a v0.6.56. Os ITENS 381 a 383 não mudam a tela: vão com a prova do teste.</p>'
       '<ol class="como"><li>Toque numa foto para ampliar (Esc fecha).</li><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       '<p class="grupo">Mudam a tela</p>' + ''.join(its[:3]) + '<p class="grupo">Não mudam a tela</p>' + ''.join(its[3:]) + fim + '</main>' + JS + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag)
print(SAIDA, len(pag) // 1024, 'KB')
