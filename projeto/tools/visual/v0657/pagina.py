# Página de aprovação do EFCwork v0.6.57 · espera depois de senhas erradas. Mesmo visual das páginas anteriores.
# Uso: python3 tools/visual/v0657/pagina.py tools/visual/v0657/fotos docs/aprovacao-efcwork-v0.6.57-espera-login.html
import base64, io, html, re, sys, os
from PIL import Image

IMG, SAIDA = sys.argv[1], sys.argv[2]
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
modelo = open(os.path.join(RAIZ, 'docs/aprovacao-efcwork-v0.6.41-vertice-nuvem.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0641-respostas'", "'efcwork-v0657-respostas'").replace(
    "'Respostas EFCwork v0.6.41 + Vértice v0.6.75 · nuvem (etapa 1)'", "'Respostas EFCwork v0.6.57 · espera no login'")
assert 'efcwork-v0657-respostas' in JS and 'espera no login' in JS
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






E = 'suas respostas do questionário de 29/11 03:3x (5 tentativas; 5, 15 e 60 min; contador com o Esqueci liberado; aviso ao entrar).'
prova = lambda a, b: f'<div class="lado"><div><p><b>HOJE</b></p><div class="prova">{html.escape(a)}</div></div><div><p><b>PROPOSTA</b></p><div class="prova">{html.escape(b)}</div></div></div>'
H = lambda n, c: ('h-' + n + '.png', c, False)
P = lambda n, c: ('p-' + n + '.png', c, True)
its = [
  item(384, 'Na 5ª senha errada, a entrada espera 5 minutos',
       ['Cinco senhas erradas seguidas no mesmo login e no mesmo aparelho: o botão Entrar fica apagado com o tempo que falta ("Tente de novo em 4:58"), que anda sozinho a cada segundo. A mensagem diz para esperar ou usar o "Esqueci a senha". Na espera, nem a senha certa entra: o app nem chega a perguntar ao Firebase. Recarregar a página não tira a espera.'],
       [([H('pc-2-espera-5', 'HOJE · depois da 5ª senha errada'), P('pc-2-espera-5', 'PROPOSTA · espera de 5 minutos')], False), ([H('cel-escuro-2-espera-5', 'HOJE · celular, Escuro'), P('cel-escuro-2-espera-5', 'PROPOSTA · celular, Escuro')], True)], E),
  item(385, 'A partir do 3º erro, avisa quantos faltam',
       ['Na 3ª e na 4ª senha errada, a mensagem de sempre ganha o aviso "Mais 2 erros e a entrada espera 5 minutos" / "Mais 1 erro…". Assim quem só errou a digitação sabe que está perto do limite. Nas duas primeiras, fica a mensagem de sempre.'],
       [([H('pc-1-aviso-4', 'HOJE · 4º erro'), P('pc-1-aviso-4', 'PROPOSTA · 4º erro, avisa que falta 1')], False), ([P('cel-escuro-1-aviso-4', 'PROPOSTA · celular, Escuro')], True)], E),
  item(386, 'A espera cresce: 5, depois 15, depois 60 minutos',
       ['Depois de cada espera, a pessoa tem de novo 5 tentativas. Errando as 5 outra vez, a próxima espera é de 15 minutos; depois, 60; e daí em diante fica em 60. Acertar a senha zera tudo. Se o relógio do celular for mudado, a espera nunca passa da do nível (ex.: no 1º nível, no máximo 5 minutos).'],
       [([P('pc-3-espera-60', 'PROPOSTA · terceiro limite, 60 minutos')], False), ([P('cel-escuro-3-espera-60', 'PROPOSTA · celular, Escuro')], True)], E + ' Decisão minha (diga se era outra a ideia): depois de cada espera, 5 tentativas de novo, não uma só.'),
  item(387, '"Esqueci a senha" liberado; o login conta de qualquer jeito que for escrito',
       ['Durante a espera, o "Esqueci a senha" abre e manda o link no e-mail normalmente. Outro login no mesmo aparelho não fica preso. O mesmo login escrito de outro jeito ("Joana.Silva", "joana silva", "joana.silva!", "jóana.silva") continua preso, porque a entrada trata todos como o mesmo login.'],
       [], E,
       extra=prova('Não existe espera: depois de errar, pode tentar quantas vezes quiser.', 'Espera em "joana.silva" também vale para "joana silva" e "joana.silva!". "outra.pessoa" entra normal. O Esqueci a senha funciona durante a espera.')),
  item(388, 'Ao entrar, a pessoa vê quantas senhas erradas houve',
       ['Quando a pessoa acerta a senha, aparece o aviso: "Houve N senhas erradas na sua conta neste aparelho desde a última entrada. Se não foi você, troque a senha em Meu perfil." Ele soma o que foi tentado pelo usuário e pelo e-mail da conta. Sem erros, não aparece nada. O número só é apagado depois que o aviso aparece.'],
       [([P('pc-4-aviso-entrou', 'PROPOSTA · aviso ao entrar')], False), ([P('cel-escuro-4-aviso-entrou', 'PROPOSTA · celular, Escuro')], True)], E),
  item(389, 'O que não conta como senha errada',
       ['Só senha errada conta. Sem internet não conta. O bloqueio do próprio Firebase ("Muitas tentativas. Aguarde alguns minutos") continua com a mensagem dele e não soma. E-mail mal escrito ("joana@") também não conta.'],
       [], E,
       extra=prova('Nada conta (não há espera).', '6 tentativas sem internet: o botão segue normal. Bloqueio do Firebase: mensagem dele, sem somar. 6 tentativas com "joana@": não soma.')),
  item(390, 'O que esta proteção não cobre (para você saber)',
       ['A espera fica guardada no aparelho. Quem apagar os dados do navegador, usar outro aparelho ou chamar o Firebase direto não passa por ela; aí vale o bloqueio do próprio Firebase. Também: antes de entrar, a tela não sabe que o usuário e o e-mail são a mesma conta, então quem esgotou as 5 tentativas pelo usuário ainda tem 5 pelo e-mail. Para proteger de verdade fora do aparelho, só com a segunda etapa (o código do app autenticador), que você deixou de fora.'],
       [], 'sua escolha "Só o bloqueio com espera" (29/11 03:2x)'),
]
CONFERIDO = open(os.path.join(os.path.dirname(__file__), 'conferido.html'), encoding='utf-8').read()
fim = ('<div class="fim"><h2>Conferido</h2>' + CONFERIDO +
       '<h2>Depois</h2><ul><li>Com o que for aprovado, você manda "pode publicar" (Cwork v0.6.57; o Vértice não muda). O que for reprovado eu tiro ou refaço antes.</li></ul>'
       '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Espera no login</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>EFCwork v0.6.57 · espera depois de senhas erradas</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>Espera depois de senhas erradas, uma mudança por item</h1><p class="sub">Fotos do app de verdade no modo demonstração, com uma conta de teste (nada foi para o Firebase). HOJE = o que está no ar (Cwork v0.6.56). PROPOSTA = a v0.6.57.</p>'
       '<ol class="como"><li>Toque numa foto para ampliar (Esc fecha).</li><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       '<p class="grupo">Na tela</p>' + ''.join(its[:3]) + '<p class="grupo">Regras</p>' + ''.join(its[3:]) + fim + '</main>' + JS + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag)
print(SAIDA, len(pag) // 1024, 'KB')
