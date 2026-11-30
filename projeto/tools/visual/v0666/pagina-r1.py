# Página de aprovação da v0.6.66 refeita (ITEM 483 reprovado e comentário do 484, 30/11 13:51) + Monitoramento v0.6.23.
# Uso: python3 tools/visual/v0666/pagina-r1.py /tmp/f66r docs/aprovacao-efcwork-v0.6.66-refeita-menu-e-tema.html
import base64, io, html, re, sys, os
from PIL import Image
IMG, SAIDA = sys.argv[1], sys.argv[2]
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
modelo = open(os.path.join(RAIZ, 'docs/aprovacao-efcwork-v0.6.65-demonstracao.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0665-respostas'", "'efcwork-v0666r-respostas'").replace(
    "'Respostas EFCwork v0.6.65 · entrar na demonstração'", "'Respostas EFCwork v0.6.66 (refeita) · Monitoramento no menu e no tema do Cwork'")
assert 'efcwork-v0666r-respostas' in JS and 'no tema do Cwork' in JS
CSS = CSS.replace('</style>', '.prova{font:13px/1.5 ui-monospace,Consolas,monospace;background:var(--c2);border:1px solid var(--bd);border-radius:8px;padding:10px 12px;white-space:pre-wrap;margin:0}'
  '.anim{position:relative;border:1px solid var(--a);border-radius:var(--rs);overflow:hidden;background:var(--c2);max-width:960px}.anim img{position:absolute;inset:0;opacity:0;transition:opacity 150ms ease-out}.anim img:first-child{position:relative}.anim img.on{opacity:1}'
  '.qs5{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.qs5 figure{border:1px solid var(--bd);border-radius:6px;overflow:hidden;background:var(--c2)}.qs5 figcaption{margin:0;padding:2px 6px;font-weight:600;font-variant-numeric:tabular-nums;border-top:1px solid var(--bd);background:var(--c)}'
  '@media(max-width:699px){.qs5{grid-template-columns:repeat(2,1fr)}}@media (prefers-reduced-motion:reduce){.anim img{transition:none}}</style>')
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
    grade = ''.join(f'<div class="lado{" par-cel" if c else ""}">' + ''.join(fig(*f) for f in grupo) + '</div>' for grupo, c in figs)
    return (f'<section class="it" data-n="{n}" data-t="{t}"><div class="seg"><div class="num">ITEM<span>{n}</span></div><div class="cab"><h3>{t}</h3>{corpo}{r}</div></div>'
            f'{extra}{grade}<div class="resp"><div class="voto"><input type="radio" id="r{n}_a" name="r{n}" value="Aprovado"><label for="r{n}_a" class="ok">Aprovado</label>'
            f'<input type="radio" id="r{n}_r" name="r{n}" value="Reprovado"><label for="r{n}_r" class="no">Reprovado</label></div>'
            f'<label class="com">Comentário (opcional)<textarea id="c{n}" rows="2"></textarea></label></div></section>')
prova = lambda a, b: f'<div class="lado"><div><p class="leg">HOJE (v0.6.65)</p><div class="prova">{html.escape(a)}</div></div><div><p class="leg">PROPOSTA (v0.6.66)</p><div class="prova">{html.escape(b)}</div></div></div>'
A = lambda n, c: ('antes-' + n + '.png', c, False)
R = lambda n, c: ('reprovado-' + n + '.png', c, False)
D = lambda n, c: ('depois-' + n + '.png', c, True)
QD = [('tema-1-cwork-claro.png', 'Cwork no Claro'), ('tema-2-cwork-escuro.png', 'troca o Cwork para o Escuro'), ('tema-3-monitoramento-escuro.png', 'o Monitoramento já está no Escuro'), ('tema-5-monitoramento-claro.png', 'volta ao Claro: troca junto')]
anim = ('<p class="leg">O tema trocando junto (app gravado em quadros; troca sozinho a cada 0,7 s)</p><div class="anim" data-anim>' + ''.join(f'<img src="{foto(q)}" alt="{html.escape(c)}"' + (' class="on"' if k == 0 else '') + '>' for k, (q, c) in enumerate(QD)) + '</div>'
        '<div class="qs5">' + ''.join(f'<figure><button type="button" class="zoom" aria-label="Ampliar: {html.escape(c)}"><img src="{foto(q, 700)}" alt="{html.escape(c)}"></button><figcaption>{k + 1}. {html.escape(c)}</figcaption></figure>' for k, (q, c) in enumerate(QD)) + '</div>')
its = [
  item(487, 'O Monitoramento no menu principal, logo abaixo do Vértice Docs (refaz o ITEM 483)',
       ['Saiu de "Apps da família" e virou um item do menu, igual ao Vértice Docs, com ícone de linha (um marcador de lugar) como os outros itens. Tocar abre a tela inteira com abas no alto, como no ITEM 484. Ctrl + clique abre numa aba do navegador.',
        'Quem vê: Administrador e Líder, como o Vértice. Para o Colaborador o item some, e o endereço #/monitoramento também não abre. Na Etapa 7, quando nascer a atribuição "Monitoramento" em Administração › Pessoas, quem tiver a atribuição passa a ver.'],
       [([R('pc-claro-menu', 'REPROVADO (ITEM 483) · em Apps da família'), D('pc-claro-menu', 'PROPOSTA · no menu, abaixo do Vértice Docs')], False),
        ([R('cel-escuro-menu', 'REPROVADO · celular, Escuro'), D('cel-escuro-menu', 'PROPOSTA · celular, Escuro')], True),
        ([A('pc-escuro-menu', 'HOJE (v0.6.65 no ar) · PC, Escuro'), D('pc-escuro-menu', 'PROPOSTA · PC, Escuro')], False)],
       'seu comentário no ITEM 483 (30/11 13:51): "monitoramento tem que ser igual ao vértice"'),
  item(488, 'Dentro do Cwork, o Monitoramento segue o tema do Cwork e troca junto (Monitoramento v0.6.23)',
       ['Aberto pelo Cwork, o Monitoramento usa o Claro ou o Escuro do Cwork e troca na hora em que o Cwork troca, como o Vértice. O botão de tema dele fica apagado, com a dica "Aberto pelo Cwork: o tema é o do Cwork (troque no Cwork)". A escolha guardada no aparelho não muda: aberto sozinho, pelo endereço ou pelo ícone instalado, ele continua com o tema dele e o botão funciona.',
        'Cores, letras e cantos já eram os da família (marfim e ouro, Fraunces e Source Sans, cantos de 7 e 10 px). Por isso só o tema precisou mudar. Esta mudança no app virou a versão 0.6.23 do Monitoramento, e a fila andou uma casa: dados seguros (452 e 453) agora é a v0.6.24.'],
       [([D('pc-claro-janela', 'PROPOSTA · Cwork no Claro'), ('tema-3-monitoramento-escuro.png', 'PROPOSTA · Cwork no Escuro: o Monitoramento também', True)], False),
        ([D('cel-claro-janela', 'PROPOSTA · celular, Claro'), D('cel-escuro-janela', 'PROPOSTA · celular, Escuro')], True),
        ([('tema-4-botao.png', 'PROPOSTA · o botão de tema apagado (ao lado da lista)', True)], False)],
       'seu comentário no ITEM 484 e a escolha "Monitoramento v0.6.23 = tema" no questionário de 30/11', extra=anim),
]
CONF = ('<ul><li>ITENS 482, 484, 485 e 486 já aprovados; esta página traz só o refeito.</li>'
        '<li>Cwork: teste t_v0666 com 27 conferências, todas passando (menu, Colaborador sem o item, janela, GPS, tema trocando junto, sem internet, os dois caches). A bateria inteira de 112 testes passa; o t_v010 passou a contar 10 itens no menu, e o t_v0636v segue com as 2 falhas antigas. Medidor: 0 defeitos, igual à v0.6.65.</li>'
        '<li>Monitoramento v0.6.23: teste novo t_v0623, que deu 4 falhas na 0.6.22 e 12 de 12 na 0.6.23. A bateria inteira do Monitoramento (42 testes) passa; o t_v041 oscilou rodando junto com outros e passou sozinho. A auditoria visual das telas Mapa, Semana, Notas e Mais deu o mesmo resultado da 0.6.22 no celular e no PC, no Claro e no Escuro. A varredura de dado sensível não achou nada, mas rodou sem a sua lista de palavras.</li></ul>'
        '<h2>O que NÃO deu para provar</h2><ul><li>No GitHub de verdade (https): só depois de publicar.</li><li>iPhone: o tema e o GPS dentro da janela.</li><li>Android com o app instalado pelo endereço novo.</li></ul>')
fim = ('<div class="fim"><h2>Conferido</h2>' + CONF +
       '<h2>Depois</h2><ul><li>Com os dois aprovados, você manda "pode publicar": sobem o Cwork v0.6.66 e a pasta efcwork/monitoramento já com a v0.6.23.</li></ul>'
       '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
AN = ('<script>(function(){var r=matchMedia("(prefers-reduced-motion: reduce)").matches;document.querySelectorAll("[data-anim]").forEach(function(a){var q=a.querySelectorAll("img"),k=0;if(r)return;'
      'setInterval(function(){q[k].classList.remove("on");k=(k+1)%q.length;q[k].classList.add("on");},700);});})();</script>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EFCwork v0.6.66 refeita · menu e tema</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>EFCwork v0.6.66 refeita · Monitoramento igual ao Vértice</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>Monitoramento igual ao Vértice: menu e tema</h1><p class="sub">Só os itens refeitos a partir das suas respostas de 30/11 13:51. Fotos do app de verdade no modo demonstração (nada foi para o Firebase). HOJE = Cwork v0.6.65 no ar; REPROVADO = a primeira proposta (ITEM 483); PROPOSTA = Cwork v0.6.66 com o Monitoramento v0.6.23.</p>'
       '<ol class="como"><li>Toque numa foto para ampliar (Esc fecha).</li><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       + ''.join(its) + fim + '</main>' + JS + AN + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag)
print(SAIDA, len(pag) // 1024, 'KB')
