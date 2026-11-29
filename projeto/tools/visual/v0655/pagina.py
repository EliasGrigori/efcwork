# Página de aprovação do EFCwork v0.6.55 · remessas de água junto das outras. Mesmo visual das páginas anteriores.
# Uso: python3 tools/visual/v0655/pagina.py tools/visual/v0655/fotos docs/aprovacao-efcwork-v0.6.55-remessas-agua.html
import base64, io, html, re, sys, os
from PIL import Image

IMG, SAIDA = sys.argv[1], sys.argv[2]
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
modelo = open(os.path.join(RAIZ, 'docs/aprovacao-efcwork-v0.6.41-vertice-nuvem.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0641-respostas'", "'efcwork-v0655-respostas'").replace(
    "'Respostas EFCwork v0.6.41 + Vértice v0.6.75 · nuvem (etapa 1)'", "'Respostas EFCwork v0.6.55 · remessas de água'")
assert 'efcwork-v0655-respostas' in JS and 'remessas de água' in JS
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





E = 'suas respostas de 28/11 22:4x (questionário da v0.6.55).'
prova = lambda a, b: f'<div class="lado"><div><p><b>HOJE</b></p><div class="prova">{html.escape(a)}</div></div><div><p><b>PROPOSTA</b></p><div class="prova">{html.escape(b)}</div></div></div>'
H = lambda n, c: ('h-pc-' + n + '.png', c, False)
P = lambda n, c: ('p-pc-' + n + '.png', c, True)
PC = lambda n, c: ('p-cel-' + n + '.png', c, True)
PE = lambda n, c: ('p-pc-escuro-' + n + '.png', c, True)
its = [
  item(370, 'Remessas de água em Coletas › Envio › Remessas',
       ['As remessas de água entram na mesma tabela das de solo, folha e fruta, com Material "Água". O filtro da coluna Materiais separa quando você quiser. A água vai sempre numa remessa própria, mesmo no mesmo dia e laboratório.'],
       [([H('1-remessas', 'HOJE · só a de solo'), P('1-remessas', 'PROPOSTA · a de água junto')], False), ([PC('1-remessas', 'PROPOSTA · celular'), PE('1-remessas', 'PROPOSTA · Escuro')], True)], 'seu pedido "remessas junto das remessas" e sua escolha "Faz, sem o uma só" · ' + E),
  item(371, 'Coluna Transporte na tabela das remessas',
       ['A tabela ganha a coluna Transporte (Correios, Carro de linha, Transportadora, Em mão). Ela se esconde e se mostra em Colunas, como as outras.'],
       [([P('1-remessas', 'PROPOSTA · coluna Transporte')], False)], 'sua escolha "Correios, Carro de linha, Transportadora, Em mão" · ' + E),
  item(372, 'Remessa de água com NF, cupom e rastreio',
       ['Tocar na linha da água abre a gaveta da remessa de água, que agora tem a parte "Envio · NF, cupom e rastreio" e o ícone da foto no topo para anexar, igual à do campo.'],
       [([H('2-gaveta-agua', 'HOJE · sem NF, cupom e rastreio'), P('2-gaveta-agua', 'PROPOSTA · com a parte do envio')], False), ([PC('2-gaveta-agua', 'PROPOSTA · celular'), PE('2-gaveta-agua', 'PROPOSTA · Escuro')], True)], 'sua resposta "deixa assim igual ao campo" · ' + E),
  item(373, 'Transporte no lugar do rastreio quando não é Correios',
       ['Na água, que vai de carro de linha e é entregue em mão no laboratório, o formulário mostra Transporte e NF; o campo do rastreio só aparece quando o Transporte é Correios.'],
       [([P('3-anexos-agua', 'PROPOSTA · Carro de linha, sem rastreio'), P('5-transporte', 'PROPOSTA · Correios, com rastreio')], False), ([PC('3-anexos-agua', 'PROPOSTA · celular'), PE('3-anexos-agua', 'PROPOSTA · Escuro')], True)], 'sua resposta sobre o carro de linha (análise em até 24 h) · ' + E),
  item(374, 'O mesmo Enviar para o campo e para a água',
       ['O Enviar de Coletas lista também as coletas de água não enviadas (Material "Água" no filtro). Marcar solo e água juntos avisa: "a água vai em remessa separada". Depois de enviar, abrem os papéis do kit, como já acontecia no campo.',
        'O Enviar do campo começa com Correios; o da água, com Carro de linha (você troca).'],
       [([H('4-enviar', 'HOJE · só o campo'), P('4-enviar', 'PROPOSTA · campo e água')], False), ([PC('4-enviar', 'PROPOSTA · celular'), PE('4-enviar', 'PROPOSTA · Escuro')], True)], 'sua resposta "Sim, o mesmo Enviar" · ' + E),
  item(375, 'Na aba Água: "Enviar" no lugar de "Informar envio"',
       ['A coleta de água não enviada ganha o botão "Enviar" (abre o mesmo Enviar, com ela marcada). A já enviada continua com "Corrigir envio" (data, laboratório, O.S e nº da solicitação). No topo da aba Água aparece "Enviar (N)" quando há coletas para enviar.'],
       [([H('6-coleta-agua', 'HOJE · Informar envio'), P('6-coleta-agua', 'PROPOSTA · Enviar')], False), ([PC('6-coleta-agua', 'PROPOSTA · celular'), PE('6-coleta-agua', 'PROPOSTA · Escuro')], True)], 'seu plano aprovado (item 1) · ' + E),
  item(376, 'Envio da água com data passada segue a regra do campo',
       ['No campo, quem não é Líder ★ nem Administrador e põe uma data de envio anterior a hoje gera um pedido de confirmação; até confirmarem, a amostra fica como não enviada. Como a água passa a usar o mesmo Enviar, ela segue a mesma regra.'],
       [], 'consequência do "mesmo Enviar" (decida aqui se quer)',
       extra=prova('Água: qualquer pessoa que lança informa um envio de dias atrás (ou muda a data para trás em "Corrigir envio"), sem pedir confirmação.', 'Água: Colaborador com data passada, no Enviar ou no "Corrigir envio" → pedido ao Líder ★ ou ao Administrador (igual ao campo); enquanto espera, a coleta mostra "Envio aguardando confirmação". Colaborador não apaga o envio. Líder e Administrador: grava direto e avisa.\nA água também não aceita envio depois de hoje nem depois da data do laudo.')),
  item(377, 'O contador "não enviadas" conta a água',
       ['O aviso no alto de Coletas ("N não enviadas") passa a somar as coletas de água ainda sem envio.'],
       [], 'para o número bater com o Enviar',
       extra=prova('1 não enviada (só a de solo; as 2 de água não contavam).', '3 não enviadas (1 de solo + 2 de água).')),
]
CONFERIDO = open(os.path.join(os.path.dirname(__file__), 'conferido.html'), encoding='utf-8').read()
fim = ('<div class="fim"><h2>Conferido</h2>' + CONFERIDO +
       '<h2>Depois</h2><ul><li>Com o que for aprovado, você manda "pode publicar" (Cwork v0.6.55; o Vértice não muda). O que for reprovado eu tiro ou refaço antes.</li><li>O histórico da água continua só na aba Água (sua aprovação da minha sugestão).</li></ul>'
       '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Remessas de água</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>EFCwork v0.6.55 · remessas de água junto das outras</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>Remessas de água junto das outras, uma mudança por item</h1><p class="sub">Fotos do app de verdade no modo demonstração, com nomes de teste (B-TESTE, TALHÃO-TESTE, LAB-TESTE; nada foi para o Firebase). HOJE = o que está no ar (Cwork v0.6.54).</p>'
       '<ol class="como"><li>Toque numa foto para ampliar (Esc fecha).</li><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       '<p class="grupo">Remessas</p>' + ''.join(its[:4]) + '<p class="grupo">Enviar</p>' + ''.join(its[4:]) + fim + '</main>' + JS + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag)
print(SAIDA, len(pag) // 1024, 'KB')
