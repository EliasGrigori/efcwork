# Página de aprovação · Abertura da família (ícone, tela do Android, "Abrindo...", Monitoramento e Vértice). ITENS 559 a 570.
# Uso: python3 pagina.py <saida.html>
import re, sys, os, html
SAIDA = sys.argv[1]; AQUI = os.path.dirname(os.path.abspath(__file__))
modelo = open(os.path.join(AQUI, 'modelo-pagina.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0665-respostas'", "'efc-abertura2-respostas'").replace("'Respostas EFCwork v0.6.65 · entrar na demonstração'", "'Respostas · abertura da família (2ª rodada)'")
assert 'efc-abertura2-respostas' in JS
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
.selo{position:absolute;left:45px;top:45px;width:60px;height:60px;box-sizing:border-box;border-radius:16px;background:#121524;border:2px solid #d9b46a;box-shadow:0 12px 30px rgba(0,0,0,.5),0 0 0 1px rgba(217,180,106,.15);display:flex;align-items:center;justify-content:center;color:#d9b46a}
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

def item(n, titulo, texto, corpo, ref=''):
    t = html.escape(titulo); p = ''.join('<p>%s</p>' % x for x in texto); r = '<p class="ref"><b>De onde vem:</b> %s</p>' % ref if ref else ''
    return ('<section class="it" data-n="%d" data-t="%s"><div class="seg"><div class="num">ITEM<span>%d</span></div><div class="cab"><h3>%s</h3>%s%s</div></div>%s'
            '<div class="resp"><div class="voto"><input type="radio" id="r%d_a" name="r%d" value="Aprovado"><label for="r%d_a" class="ok">Aprovado</label>'
            '<input type="radio" id="r%d_r" name="r%d" value="Reprovado"><label for="r%d_r" class="no">Reprovado</label></div>'
            '<label class="com">Comentário (opcional)<textarea id="c%d" rows="2"></textarea></label></div></section>') % (n, t, n, t, p, r, corpo, n, n, n, n, n, n, n)

NOVO_CSS = """
.f1 .gx{position:absolute;inset:0;filter:url(#goo)}
@keyframes f1o{0%{transform:rotate(-200deg)}100%{transform:rotate(160deg)}}
@keyframes f1j{0%,45%{transform:translate(var(--x),var(--y)) scale(1)}100%{transform:translate(0,0) scale(.55)}}
@keyframes f1b{0%,62%{opacity:0;transform:scale(.3)}80%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.15)}}
@keyframes f1s{0%,72%{opacity:0;transform:scale(.7)}100%{opacity:1;transform:none}}
.f1 .rd{position:absolute;inset:0;animation:f1o 1.2s cubic-bezier(.65,0,.35,1) both}
.f1 .sm{animation:f1j 1.2s cubic-bezier(.65,0,.35,1) both}
.f1 .bolha{position:absolute;left:51px;top:51px;width:48px;height:48px;border-radius:50%;background:#d9b46a;animation:f1b 1.2s cubic-bezier(.65,0,.35,1) both}
.f1 .selo{animation:f1s 1.3s cubic-bezier(.22,1,.36,1) both}
@keyframes f2o{0%{transform:rotate(-260deg)}100%{transform:rotate(100deg)}}
@keyframes f2j{0%,50%{transform:translate(var(--x),var(--y));opacity:var(--o)}100%{transform:translate(0,0) scale(.3);opacity:0}}
@keyframes f2g{0%,70%{opacity:0;transform:scale(.4)}82%{opacity:.9;transform:scale(1.4)}100%{opacity:0;transform:scale(1.8)}}
@keyframes f2s{0%,74%{opacity:0;transform:scale(.8)}100%{opacity:1;transform:none}}
.f2 .rd{position:absolute;inset:0;animation:f2o 1.2s cubic-bezier(.65,0,.35,1) both}
.f2 .sm{animation:f2j 1.2s cubic-bezier(.65,0,.35,1) both}
.f2 .brilho{position:absolute;left:35px;top:35px;width:80px;height:80px;border-radius:50%;background:radial-gradient(circle,rgba(247,223,158,.9),rgba(217,180,106,.25) 45%,transparent 70%);animation:f2g 1.3s ease-out both}
.f2 .selo{animation:f2s 1.3s cubic-bezier(.22,1,.36,1) both}
@keyframes f3v{0%{transform:rotate(0)}100%{transform:rotate(540deg)}}
@keyframes f3r{0%{transform:translateY(-62px) scale(1);opacity:1;filter:blur(0)}70%{opacity:1;filter:blur(0)}100%{transform:translateY(0) scale(.2);opacity:0;filter:blur(3px)}}
@keyframes f3s{0%,70%{opacity:0;transform:scale(.6) rotate(-40deg)}100%{opacity:1;transform:none}}
.f3 .vx{position:absolute;left:57px;top:57px;width:36px;height:36px;animation:f3v 1.2s cubic-bezier(.65,0,.35,1) both}
.f3 .vx>div{display:flex;align-items:center;justify-content:center;width:36px;height:36px;animation:f3r 1.2s cubic-bezier(.65,0,.35,1) both}
.f3 .selo{animation:f3s 1.3s cubic-bezier(.34,1.36,.64,1) both}
@keyframes esp{0%{stroke-dashoffset:0}100%{stroke-dashoffset:-220}}
.espiral path{stroke-dasharray:60 160;animation:esp 1.4s linear infinite}
@media (prefers-reduced-motion:reduce){.espiral path{animation:none}}
"""
CSS = CSS.replace('</style>', NOVO_CSS + '</style>')
GOO = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="goo"><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/><feColorMatrix in="b" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"/></filter></svg>'
REPLAY = '<p style="margin:6px 0 0"><button type="button" class="bt" onclick="var t=this.closest(\'.it\').querySelectorAll(\'.tel\');t.forEach(function(d){var n=d.cloneNode(true);d.replaceWith(n)})">Ver o movimento de novo</button></p>'
selo = lambda k='broto', s=34: '<div class="selo">' + svg(k, s) + '</div>'
nome = lambda a, b='Quality': '<div class="nm"><b>%s</b><span>%s</span></div>' % (a, b)
def tel(cls, palco, nm, rot): return '<div class="tel %s"><div class="palco">%s</div>%s<small>%s</small></div>' % (cls, palco, nm, rot)
S4 = lambda: [svg('broto', 28), svg('pino', 26), svg('tri', 26), svg('sabia', 30)]
POS = [('0px', '-58px'), ('58px', '0px'), ('0px', '58px'), ('-58px', '0px')]
def f1(fim='broto', nm=None):
    s = S4(); return tel('f1', '<div class="rd"><div class="gx">' + ''.join('<div class="sm" style="--x:%s;--y:%s">%s</div>' % (x, y, s[i]) for i, (x, y) in enumerate(POS)) + '</div></div><div class="bolha"></div>' + selo(fim), nm or nome('EFCwork'), 'fusão líquida · 1,2 s')
def f2(fim='broto', nm=None):
    s = S4(); h = ''
    for i, (x, y) in enumerate(POS):
        for g, o in ((3, .16), (2, .3), (1, .55), (0, 1)):
            h += '<div class="rd" style="animation-delay:%dms"><div class="sm" style="--x:%s;--y:%s;--o:%s;animation-delay:%dms">%s</div></div>' % (g * 45, x, y, o, g * 45, s[i])
    return tel('f2', h + '<div class="brilho"></div>' + selo(fim), nm or nome('EFCwork'), 'fusão com rastro · 1,2 s')
def f3(fim='broto', nm=None):
    s = S4(); h = ''.join('<div class="vx" style="transform:rotate(%ddeg);animation-delay:0s"><div style="--k:%d">%s</div></div>' % (i * 90, i, s[i]) for i in range(4))
    h = ''.join('<div style="position:absolute;inset:0;transform:rotate(%ddeg)"><div class="vx"><div>%s</div></div></div>' % (i * 90, s[i]) for i in range(4))
    return tel('f3', h + selo(fim), nm or nome('EFCwork'), 'fusão em espiral · 1,2 s')
ESP = '<svg class="espiral" width="150" height="150" viewBox="0 0 150 150" style="position:absolute;inset:0" aria-hidden="true"><path d="M75 75m0-52a52 52 0 1 1-1 0M75 75m0-42a42 42 0 1 0 1 0" fill="none" stroke="#d9b46a" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></svg>'
its = [
 item(571, 'Fusão 1 · líquida', ['Os quatro símbolos giram em volta com entrada e saída suaves; ao se aproximarem, se derretem uns nos outros como uma gota dourada, e dessa gota nasce o selo.'], '<div class="vitr">' + f1() + '</div>' + REPLAY, 'o seu comentário no ITEM 563 ("transição mais suave, com cara de fusão")'),
 item(572, 'Fusão 2 · com rastro', ['O giro deixa um rastro dourado atrás de cada símbolo, como um movimento rápido de olho que gira; no centro, um clarão suave e o selo aparece.'], '<div class="vitr">' + f2() + '</div>' + REPLAY),
 item(573, 'Fusão 3 · em espiral', ['Os símbolos descem em espiral para o centro, como um redemoinho, se desfazem ao chegar e o selo surge girando de leve.'], '<div class="vitr">' + f3() + '</div>' + REPLAY),
 item(574, 'Se o app demorar: uma linha fina em espiral', ['Depois do movimento, se o app ainda não abriu, uma linha dourada fina corre em espiral em volta do selo até abrir (desenho próprio). Só aparece enquanto carrega.'],
      '<div class="vitr"><div class="tel"><div class="palco">' + ESP + selo() + '</div>' + nome('EFCwork', 'Abrindo...') + '<small>enquanto carrega</small></div></div>', 'a sua resposta ao ITEM 568'),
 item(575, 'O selo do ícone C dentro da abertura', ['Como você aprovou o ícone C, o selo da abertura também fica azul-noite com borda e broto dourados (nas fotos acima). A tela do Android fica no azul-noite, como você confirmou.'], '<div class="vitr"><div class="ic"><div class="ico" style="background:#121524;border:2px solid #d9b46a;color:#d9b46a;box-sizing:border-box">' + svg('broto', 58) + '</div>ícone C</div></div>', 'ITENS 561 e 562'),
]
CONF = ('<h2>Como responder</h2><ul><li>Movimento: aprove uma entre 571, 572 e 573 (ou diga a mistura no comentário).</li><li>Já aprovado na 1ª rodada: ícone C, Monitoramento no pino, Vértice no triângulo, o azul-noite na tela do Android.</li></ul>'
        '<h2>O que NÃO deu para provar</h2><ul><li>O efeito de gota (571) usa um filtro que pesa um pouco mais em celular antigo; confiro a rapidez quando for para o app.</li></ul>')
fim = ('<div class="fim">' + CONF + '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Abertura da família · 2ª rodada</title>'
       + CSS + '</head><body>' + GOO + '<div class="topo"><div class="topo-in"><b>Abertura · 2ª rodada (fusão)</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>O movimento 1, com fusão</h1><p class="sub">Três jeitos de deixar a órbita mais suave e com cara de fusão, já com o selo do ícone C. ITENS 571 a 575.</p>'
       '<ol class="como"><li>Use "Ver o movimento de novo" em cada um.</li><li>Aprovado ou Reprovado em cada ITEM; no fim, "Copiar respostas".</li></ol>'
       + ''.join(its) + fim + '</main>' + JS + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag); print(SAIDA, len(pag) // 1024, 'KB')
