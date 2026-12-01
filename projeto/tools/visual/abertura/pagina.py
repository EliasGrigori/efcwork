# Página de aprovação · Abertura da família (ícone, tela do Android, "Abrindo...", Monitoramento e Vértice). ITENS 559 a 570.
# Uso: python3 pagina.py <saida.html>
import re, sys, os, html
SAIDA = sys.argv[1]; AQUI = os.path.dirname(os.path.abspath(__file__))
modelo = open(os.path.join(AQUI, 'modelo-pagina.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0665-respostas'", "'efc-abertura-respostas'").replace("'Respostas EFCwork v0.6.65 · entrar na demonstração'", "'Respostas · abertura da família'")
assert 'efc-abertura-respostas' in JS
G = 'linear-gradient(135deg,#f7df9e 0%,#d9b46a 45%,#b4862f 100%)'
EASE = 'cubic-bezier(.22,1,.36,1)'; BOUNCE = 'cubic-bezier(.34,1.36,.64,1)'
SV = {
 'broto': '<path d="M24 44V24" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M24 26C24 16 17 11 8 11c0 9 6 15 16 15z" fill="currentColor"/><path d="M24 22C24 12 31 7 40 7c0 9-6 15-16 15z" fill="currentColor"/>',
 'broto-traco': '<path d="M24 44V24" stroke="currentColor" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M24 26C24 16 17 11 8 11c0 9 6 15 16 15z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><path d="M24 22C24 12 31 7 40 7c0 9-6 15-16 15z" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>',
 'pino': '<path d="M24 43s-13-11-13-22a13 13 0 0 1 26 0c0 11-13 22-13 22z" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/><circle cx="24" cy="21" r="4.5" fill="none" stroke="currentColor" stroke-width="3.4"/>',
 'tri': '<path d="M24 7 6 40h36z" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linejoin="round"/>',
 'sabia': '<path d="M7 31c2-10 10-16 19-16 3 0 6 1 8 3l8-2-5 6c1 2 1 4 1 6 0 8-7 13-15 13-5 0-9-2-12-5l-9 3 5-8z" fill="currentColor"/>'}
svg = lambda k, s, extra='': '<svg width="%d" height="%d" viewBox="0 0 48 48" aria-hidden="true"%s>%s</svg>' % (s, s, extra, SV[k])
CSS = CSS.replace('</style>', '''
.prova{font:13px/1.5 ui-monospace,Consolas,monospace}
table.tb2{border-collapse:collapse;width:100%;font-size:14px}table.tb2 td,table.tb2 th{border-bottom:1px solid var(--bd);padding:6px 8px;text-align:left;vertical-align:top}
.vitr{display:flex;flex-wrap:wrap;gap:16px;align-items:flex-start;margin:6px 0 4px}
.tel{position:relative;width:210px;height:380px;border-radius:26px;background:#0b0d16;border:1px solid #2a2b3b;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;overflow:hidden;color:#d9b46a}
.tel.cl{background:#f7f5ef;border-color:#e6dfcf}
.tel small{position:absolute;bottom:10px;font-size:12px;color:#80796a}
.palco{position:relative;width:150px;height:150px}
.selo{position:absolute;left:45px;top:45px;width:60px;height:60px;border-radius:16px;background:''' + G + ''';box-shadow:0 12px 30px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.45);display:flex;align-items:center;justify-content:center;color:#1c1406}
.sm{position:absolute;left:57px;top:57px;width:36px;height:36px;display:flex;align-items:center;justify-content:center}
.nm{text-align:center;color:#f3eee3}.nm b{display:block;font:600 19px Fraunces,Georgia,serif}.nm span{font-size:12px;color:#bcb3a1}
.ic{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;color:var(--tx2)}
.ico{width:96px;height:96px;border-radius:24px;display:flex;align-items:center;justify-content:center;color:#1c1406}
.home{display:grid;grid-template-columns:repeat(4,56px);gap:14px 16px;padding:16px;border-radius:18px;background:#2b3a4a}
.home div{width:56px;height:56px;border-radius:14px;background:#4a5a6b}
/* V1 órbita */
@keyframes v1o{0%{transform:rotate(-120deg)}100%{transform:rotate(240deg)}}
@keyframes v1j{0%,55%{transform:translate(var(--x),var(--y));opacity:1}100%{transform:translate(0,0) scale(.2);opacity:0}}
@keyframes v1s{0%,55%{transform:scale(.4) rotate(-30deg);opacity:0}100%{transform:none;opacity:1}}
.v1 .rd{position:absolute;inset:0;animation:v1o 1s ''' + EASE + ''' both}.v1 .sm{animation:v1j 1s ''' + EASE + ''' both}.v1 .selo{animation:v1s 1.1s ''' + BOUNCE + ''' both}
/* V2 quadrangular */
@keyframes v2q{0%{transform:rotate(0)}25%,40%{transform:rotate(90deg)}0%,80%{opacity:1}65%,80%{transform:rotate(180deg)}100%{transform:rotate(180deg) scale(.15);opacity:0}}
@keyframes v2s{0%,82%{transform:scale(.5);opacity:0}100%{transform:none;opacity:1}}
.v2 .rd{position:absolute;inset:0;animation:v2q 1.1s ''' + EASE + ''' both}.v2 .selo{animation:v2s 1.2s ''' + BOUNCE + ''' both}
.v2 .sm.a{left:12px;top:12px}.v2 .sm.b{left:102px;top:12px}.v2 .sm.c{left:102px;top:102px}.v2 .sm.d{left:12px;top:102px}
/* V3 revezamento */
@keyframes v3x{0%{opacity:0;transform:rotateY(90deg)}10%,22%{opacity:1;transform:none}30%{opacity:0;transform:rotateY(-90deg)}100%{opacity:0}}
@keyframes v3f{0%,78%{opacity:0;transform:rotateY(90deg)}100%{opacity:1;transform:none}}
@keyframes v3s{0%{transform:scale(.6);opacity:0}20%{transform:none;opacity:1}100%{transform:none}}
.v3 .selo{animation:v3s 1.1s ''' + BOUNCE + ''' both}.v3 .selo i{position:absolute;display:flex;opacity:0}
.v3 .selo i.k0{animation:v3x 1.1s linear 0s both}.v3 .selo i.k1{animation:v3x 1.1s linear .2s both}.v3 .selo i.k2{animation:v3x 1.1s linear .4s both}.v3 .selo i.f{animation:v3f 1.1s ''' + EASE + ''' both}
/* V4 constelação */
@keyframes v4p{0%{opacity:0;transform:scale(.4)}25%,60%{opacity:1;transform:none}100%{opacity:0;transform:translate(var(--x),var(--y)) scale(.2)}}
@keyframes v4l{0%,20%{stroke-dashoffset:300}55%{stroke-dashoffset:0;opacity:1}100%{stroke-dashoffset:0;opacity:0}}
@keyframes v4s{0%,72%{transform:scale(.4);opacity:0}100%{transform:none;opacity:1}}
.v4 .sm{animation:v4p 1.1s ''' + EASE + ''' both}.v4 .ln{position:absolute;inset:0}.v4 .ln path{stroke-dasharray:300;animation:v4l 1.1s ''' + EASE + ''' both}.v4 .selo{animation:v4s 1.2s ''' + BOUNCE + ''' both}
.v4 .sm.a{left:57px;top:0}.v4 .sm.b{left:114px;top:57px}.v4 .sm.c{left:57px;top:114px}.v4 .sm.d{left:0;top:57px}
/* V5 respiro */
@keyframes v5s{0%{transform:scale(.5);opacity:0}35%{transform:none;opacity:1}}
@keyframes v5p{0%,30%{opacity:0;transform:translate(0,0) scale(.3)}55%{opacity:1;transform:translate(var(--x),var(--y))}85%{opacity:1;transform:translate(var(--x),var(--y))}100%{opacity:0;transform:translate(0,0) scale(.3)}}
.v5 .selo{animation:v5s 1.1s ''' + BOUNCE + ''' both}.v5 .sm{animation:v5p 1.1s ''' + EASE + ''' both}
.v5 .sm.b{animation-delay:.04s}.v5 .sm.c{animation-delay:.08s}.v5 .sm.d{animation-delay:.12s}
/* enquanto carrega */
@keyframes resp{0%,100%{transform:scale(1)}50%{transform:scale(1.05)}}
.resp .selo{animation:resp 1.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.tel *{animation:none!important}.v1 .sm,.v2 .rd,.v4 .sm,.v4 .ln,.v5 .sm,.v3 .selo i.k0,.v3 .selo i.k1,.v3 .selo i.k2{opacity:0}}
</style>''')
REPLAY = '<p style="margin:6px 0 0"><button type="button" class="bt" onclick="var t=this.closest(\'.it\').querySelectorAll(\'.tel\');t.forEach(function(d){var n=d.cloneNode(true);d.replaceWith(n)})">Ver o movimento de novo</button></p>'
def item(n, titulo, texto, corpo, ref=''):
    t = html.escape(titulo); p = ''.join('<p>%s</p>' % x for x in texto); r = '<p class="ref"><b>De onde vem:</b> %s</p>' % ref if ref else ''
    return ('<section class="it" data-n="%d" data-t="%s"><div class="seg"><div class="num">ITEM<span>%d</span></div><div class="cab"><h3>%s</h3>%s%s</div></div>%s'
            '<div class="resp"><div class="voto"><input type="radio" id="r%d_a" name="r%d" value="Aprovado"><label for="r%d_a" class="ok">Aprovado</label>'
            '<input type="radio" id="r%d_r" name="r%d" value="Reprovado"><label for="r%d_r" class="no">Reprovado</label></div>'
            '<label class="com">Comentário (opcional)<textarea id="c%d" rows="2"></textarea></label></div></section>') % (n, t, n, t, p, r, corpo, n, n, n, n, n, n, n)
selo = lambda k='broto', s=36: '<div class="selo">' + svg(k, s) + '</div>'
nome = lambda a, b='Quality': '<div class="nm"><b>%s</b><span>%s</span></div>' % (a, b)
def tel(cls, palco, nm, rot): return '<div class="tel %s"><div class="palco">%s</div>%s<small>%s</small></div>' % (cls, palco, nm, rot)
sims4 = lambda: [svg('broto', 28), svg('pino', 26), svg('tri', 26), svg('sabia', 30)]
def v1(fim='broto', nm=nome('EFCwork')):
    s = sims4(); pos = [('0px', '-56px'), ('56px', '0px'), ('0px', '56px'), ('-56px', '0px')]
    return tel('v1', '<div class="rd">' + ''.join('<div class="sm" style="--x:%s;--y:%s">%s</div>' % (x, y, s[i]) for i, (x, y) in enumerate(pos)) + '</div>' + selo(fim), nm, 'órbita e junta · 1 s')
def v2():
    s = sims4(); return tel('v2', '<div class="rd">' + ''.join('<div class="sm %s">%s</div>' % (c, s[i]) for i, c in enumerate('abcd')) + '</div>' + selo(), nome('EFCwork'), 'quadrangular · 1,1 s')
def v3():
    return tel('v3', '<div class="selo"><i class="k0">' + svg('pino', 34) + '</i><i class="k1">' + svg('tri', 34) + '</i><i class="k2">' + svg('sabia', 38) + '</i><i class="f">' + svg('broto', 36) + '</i></div>', nome('EFCwork'), 'revezamento · 1,1 s')
def v4():
    s = sims4(); pos = [('0px', '57px', 'a'), ('-57px', '0px', 'b'), ('0px', '-57px', 'c'), ('57px', '0px', 'd')]
    ln = '<svg class="ln" viewBox="0 0 150 150" aria-hidden="true"><path d="M75 18 132 75 75 132 18 75z" fill="none" stroke="#d9b46a" stroke-width="1.2"/></svg>'
    return tel('v4', ln + ''.join('<div class="sm %s" style="--x:%s;--y:%s">%s</div>' % (c, x, y, s[i]) for i, (x, y, c) in enumerate(pos)) + selo(), nome('EFCwork'), 'constelação · 1,1 s')
def v5():
    s = sims4(); pos = [('0px', '-62px', 'a'), ('62px', '0px', 'b'), ('0px', '62px', 'c'), ('-62px', '0px', 'd')]
    return tel('v5', ''.join('<div class="sm %s" style="--x:%s;--y:%s">%s</div>' % (c, x, y, s[i]) for i, (x, y, c) in enumerate(pos)) + selo(), nome('EFCwork'), 'respiro · 1,1 s')
ICO = lambda bg, k, rot, extra='': '<div class="ic"><div class="ico" style="background:%s%s">%s</div>%s</div>' % (bg, extra, svg(k, 58), rot)
HOME = lambda bg, k: '<div class="home">' + '<div></div>' * 5 + '<div style="background:%s;display:flex;align-items:center;justify-content:center;color:#1c1406">%s</div>' % (bg, svg(k, 34)) + '<div></div>' * 2 + '</div>'
its = [
 item(559, 'Ícone A · selo dourado com o broto cheio', ['O ícone do app passa a ser o selo dourado com o broto escuro, cheio, como na opção 3. É o mesmo desenho na tela inicial do celular, na abertura e dentro do app.'],
      '<div class="vitr">' + ICO(G, 'broto', 'ícone') + HOME(G, 'broto') + '</div>', 'opção 3 escolhida em 01/12 17:56'),
 item(560, 'Ícone B · selo dourado com o broto em traço', ['O mesmo selo, com o broto desenhado só no contorno (mais leve, combina com os ícones de traço do app). Escolha A ou B; aprove só um.'],
      '<div class="vitr">' + ICO(G, 'broto-traco', 'ícone') + HOME(G, 'broto-traco') + '</div>'),
 item(561, 'Ícone C · selo azul-noite com o broto dourado', ['O inverso: o selo escuro com o broto e a borda dourados. Destaca menos na tela inicial, mas casa com o fundo da abertura.'],
      '<div class="vitr">' + ICO('#121524', 'broto', 'ícone', ';color:#d9b46a;border:2px solid #d9b46a') + HOME('#121524', 'broto') + '</div>'),
 item(562, 'Tela do Android: o mesmo azul-noite da tela seguinte', ['A tela que o Android desenha ao abrir fica no azul-noite (#0b0d16) com o selo no meio. A tela "Abrindo..." do app começa igual, no mesmo azul, mesmo no tema Claro: não pisca de escuro para claro. Só quando o app abre, ele vai para o tema escolhido.'],
      '<div class="vitr">' + '<div class="tel"><div class="palco">' + selo() + '</div><small>Android (parado)</small></div>' + '<div class="tel"><div class="palco">' + selo() + '</div>' + nome('EFCwork') + '<small>app: "Abrindo..."</small></div>' + '</div>', 'continuidade entre as duas telas (referências da Apple e do Android)'),
 item(563, 'Movimento 1 · órbita e junta', ['Os quatro símbolos giram em volta e se juntam no selo. É o esboço que você aprovou, encurtado para 1 segundo, como o Android recomenda.'], '<div class="vitr">' + v1() + '</div>' + REPLAY, 'esboço aprovado em 01/12 17:56'),
 item(564, 'Movimento 2 · quadrangular', ['Os símbolos nos quatro cantos de um quadrado que gira em dois passos de 90° e fecha no selo. O "quadrangulando" que você falou.'], '<div class="vitr">' + v2() + '</div>' + REPLAY),
 item(565, 'Movimento 3 · revezamento', ['O selo já aparece; o símbolo dentro dele troca, virando como uma carta (pino, triângulo, sabiá) até parar no broto.'], '<div class="vitr">' + v3() + '</div>' + REPLAY),
 item(566, 'Movimento 4 · constelação', ['Os quatro símbolos acendem nos cantos, uma linha dourada fina liga um ao outro e tudo se fecha no selo.'], '<div class="vitr">' + v4() + '</div>' + REPLAY),
 item(567, 'Movimento 5 · respiro', ['O selo aparece primeiro; os quatro símbolos saem dele um depois do outro, fazem a volta e entram de novo. O mais calmo.'], '<div class="vitr">' + v5() + '</div>' + REPLAY),
 item(568, 'Se o app demorar: o selo "respira"', ['O movimento escolhido toca uma vez. Se o app ainda não abriu, o selo pulsa de leve (cresce 5% e volta) até abrir, como o Android pede para carregamentos longos. Se o app abrir antes do fim, o movimento é pulado.'],
      '<div class="vitr"><div class="tel resp"><div class="palco">' + selo() + '</div>' + nome('EFCwork', 'Abrindo...') + '<small>enquanto carrega</small></div></div>', 'Android: até 1.000 ms; carregamento longo, laço'),
 item(569, 'Monitoramento: a mesma abertura, terminando no pino', ['O Monitoramento usa o mesmo movimento que você escolher, e o selo termina com o pino dentro e o nome "Monitoramento". O ícone dele vira o selo com o pino.'],
      '<div class="vitr">' + v1('pino', nome('Monitoramento', 'Família EFClaudian')) + ICO(G, 'pino', 'ícone') + '</div>' + REPLAY),
 item(570, 'Vértice: o mesmo, terminando no triângulo (feito na conversa do Vértice)', ['O Vértice termina com o triângulo no selo e o nome "Vértice Docs". Aqui só se aprova o desenho: o código fica com a conversa do Vértice, numa nota pronta (como você escolheu). O Sabiá entra só como símbolo, por enquanto.'],
      '<div class="vitr">' + v1('tri', nome('Vértice Docs', 'Família EFClaudian')) + ICO(G, 'tri', 'ícone') + '</div>' + REPLAY, 'escolhas de 01/12 18:3x'),
]
CONF = ('<h2>Como responder</h2><ul><li>Ícone: aprove só um entre A, B e C (559 a 561).</li><li>Movimento: aprove só um entre 1 e 5 (563 a 567), ou diga no comentário qual mistura quer.</li>'
        '<li>Os outros itens valem para todos.</li></ul><h2>O que NÃO deu para provar</h2><ul><li>Como o Android desenha o ícone na sua tela inicial (cada fabricante corta o ícone de um jeito; o desenho já respeita a zona segura).</li><li>A velocidade em celular de verdade.</li></ul>')
fim = ('<div class="fim">' + CONF + '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Abertura da família · propostas</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>Abertura da família · propostas</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>A abertura do EFCwork, do Monitoramento e do Vértice</h1><p class="sub">Rumo escolhido: selo dourado com a família girando (01/12 17:56). Os movimentos tocam ao vivo nesta página; use "Ver o movimento de novo". ITENS 559 a 570.</p>'
       '<ol class="como"><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       + ''.join(its) + fim + '</main>' + JS + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag); print(SAIDA, len(pag) // 1024, 'KB')
