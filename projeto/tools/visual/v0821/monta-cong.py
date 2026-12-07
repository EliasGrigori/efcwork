# Página de aprovação do congelamento em dois níveis (ITENS 821 a 827): HOJE (v0.6.88 + cabeçalho aprovado) x NOVO (+ proposta-cong), dados inventados.
# Uso: python3 -I monta4.py <pasta fotos> <saida.html>
import base64, io, sys, html
from PIL import Image, ImageDraw, ImageFont
F, OUT = sys.argv[1:3]
FONTE = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def faixa(im, txt, larg):
    im = im.convert('RGB'); im.thumbnail((larg, 5000)); w, h = im.size; fh = max(30, min(46, w // 12))
    o = Image.new('RGB', (w, h + fh), (31, 29, 24)); o.paste(im, (0, fh)); d = ImageDraw.Draw(o)
    f = ImageFont.truetype(FONTE, int(fh * .5)); tw = d.textlength(txt, font=f); d.text(((w - tw) / 2, fh * .22), txt, fill=(217, 180, 106), font=f)
    return o
def b64(im, anim=None, ms=600):
    b = io.BytesIO()
    if anim: anim[0].save(b, 'WEBP', save_all=True, append_images=anim[1:], duration=ms, loop=0, quality=78, method=4)
    else: im.save(b, 'WEBP', quality=80)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def foto(nome, txt, larg=420):
    return b64(faixa(Image.open('%s/%s.png' % (F, nome)), txt, larg))
def anim(nomes, txt, larg=420, ms=500, fim=1400):
    fr = [faixa(Image.open('%s/%s.png' % (F, n)), txt, larg) for n in nomes]; W = max(x.size[0] for x in fr); H = max(x.size[1] for x in fr)
    fr = [(lambda c: (c.paste(x, (0, 0)), c)[1])(Image.new('RGB', (W, H), (11, 13, 22))) for x in fr]
    fr = fr + [fr[-1]] * max(1, fim // ms)   # para no fim antes de recomeçar
    return b64(None, fr, ms)
def fig(src, leg, cls=''):
    return '<figure class="%s"><img src="%s" alt="" onclick="amplia(this)"><small>%s</small></figure>' % (cls, src, html.escape(leg))
def op(k, tit, txt, figs):
    return '<div class="op"><div class="opn">OPÇÃO %d</div><h3>%s</h3><p>%s</p><div class="g">%s</div></div>' % (k, html.escape(tit), html.escape(txt), figs)
def g(*figs): return '<div class="g">' + ''.join(figs) + '</div>'


from PIL import Image as _I
def corta(nome, x0, larg, txt):
    im = _I.open('%s/%s.png' % (F, nome)); w, h = im.size; return faixa(im.crop((int(w * x0), 0, w, h)), txt, larg)
def animc(nomes, x0, txt, larg=900, ms=500, fim=1400):
    fr = [corta(n, x0, larg, txt) for n in nomes]; W = max(x.size[0] for x in fr); H = max(x.size[1] for x in fr)
    fr = [(lambda c: (c.paste(x, (0, 0)), c)[1])(_I.new('RGB', (W, H), (11, 13, 22))) for x in fr]
    return b64(None, fr + [fr[-1]] * max(1, fim // ms), ms)

def P(n, vp): return '%s-%s' % (n, vp)
def par(n, vp, leg, larg=None, cls=''):
    l = larg or (900 if vp == 'pc' else 420); c = 'pc' if vp == 'pc' else cls
    return fig(foto('h-' + P(n, vp), 'HOJE', l), 'HOJE · ' + leg, c) + fig(foto('n-' + P(n, vp), 'NOVO', l), 'NOVO · ' + leg, c)
def mov(pref, n, vp, leg, ms=450, fim=1600):
    nomes = ['n-%s-q%d-%s' % (pref, i, vp) for i in range(n)]
    return fig(anim(nomes, 'NOVO', 900 if vp == 'pc' else 420, ms, fim), 'NOVO · ' + leg + ' (animada)', 'pc' if vp == 'pc' else '')
ITENS = []
def add(n, tit, txt, *figs): ITENS.append((n, 'ap', tit, txt, g(*figs), 0))
def so(nome, leg, vp='cel', quem='NOVO'):
    l = 900 if vp == 'pc' else 420
    return fig(foto(nome + '-' + vp, quem, l), quem + ' · ' + leg, 'pc' if vp == 'pc' else '')
def rola(pre, nome, vp, quem, leg, qs=range(6), ms=700):
    l = 900 if vp == 'pc' else 420
    return fig(anim(['%s-%s-q%d-%s' % (pre, nome, i, vp) for i in qs], quem, l, ms, 1400), quem + ' · ' + leg + ' (animada)', 'pc' if vp == 'pc' else '')
add(821, 'Nível 1: o topo fica parado e só o que está abaixo das abas rola', 'Ao rolar a tela, a barra de cima, o nome, os botões e as abas ficam parados. Só o que está abaixo das abas se mexe. Vale para todas as páginas do Cwork. Nos dois lados o cabeçalho já aprovado (813 a 820) está aplicado; a única diferença é o congelamento.',
    rola('h', 'amostras', 'cel', 'HOJE', 'Amostras rolando'), rola('n', 'amostras', 'cel', 'NOVO', 'Amostras rolando'))
add(822, 'Celular: ao rolar, o caminho some e o nome fica menor', 'Assim que a tela começa a rolar, o caminho ("Coletas / Amostras") some e o nome diminui, para sobrar mais espaço. Os botões e as abas continuam à vista. Voltando ao topo, tudo volta ao tamanho normal. Leva 150 ms.',
    fig(anim(['n-encolhe-q%d-cel' % i for i in (0, 0, 1, 2, 3, 4, 4, 4, 5)], 'NOVO', 420, 300, 900), 'NOVO · começando a rolar e voltando ao topo (animada)'))
add(823, 'Nível 2: o título das colunas fica preso logo abaixo das abas', 'A faixa de ferramentas (etiqueta, colunas, planilha, imprimir) rola junto e some, como no seu desenho. Quando o título das colunas encosta nas abas, ele fica preso ali enquanto a tabela rola. Tocar no título preso abre o mesmo menu da coluna de sempre.',
    so('n-amostras-q1', 'começando a rolar: a faixa de ferramentas já subiu'), so('n-amostras-q4', 'o título das colunas preso'), so('n-menu', 'tocando no título preso: o menu da coluna abre'))
add(824, 'Rolando a tabela para o lado, o título preso acompanha', 'Com o título preso, arrastar a tabela para o lado leva o título junto, coluna por coluna.',
    fig(anim(['n-lado-q%d-cel' % i for i in range(5)], 'NOVO', 420, 600, 1200), 'NOVO · tabela rolando para o lado (animada)'))
add(825, 'No PC, a mesma regra', 'Hoje, no PC, a página fica travada e só a tabela rola por dentro. No novo, a página rola como no celular: o topo (nome, busca, botões e a linha das abas com as ferramentas) fica parado, e o título das colunas fica preso logo abaixo. No PC o nome não encolhe.',
    rola('h', 'amostras', 'pc', 'HOJE', 'Amostras, PC'), rola('n', 'amostras', 'pc', 'NOVO', 'Amostras, PC'))
add(826, 'Tela sem tabela: só o topo fica parado', 'Onde não tem tabela (Início, painéis, cartões), vale só o nível 1: o topo fica parado e o resto rola.',
    rola('h', 'inicio', 'cel', 'HOJE', 'Início rolando'), rola('n', 'inicio', 'cel', 'NOVO', 'Início rolando'))
add(827, 'Tema claro', 'O mesmo congelamento no tema claro.', so('n-claro', 'Amostras, claro, rolada'), so('n-claro', 'Amostras, claro, PC', 'pc'))
def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)

pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Congelamento em dois níveis · aprovação (ITENS 821 a 827)</title><style>
:root{--f:#fbf9f4;--c:#fff;--t:#1f1d18;--s:#6b6558;--b:#e4ded1;--ok:#2e7d4f;--no:#b3261e;--o:#a8841c}
*{box-sizing:border-box}body{margin:0;background:var(--f);color:var(--t);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:980px;margin:0 auto;padding:20px 14px 60px}h1{font-size:22px;margin:0 0 4px}.sub{color:var(--s);margin:0 0 8px}
.it{background:var(--c);border:1px solid var(--b);border-radius:10px;padding:16px;margin:0 0 18px}.num{font-size:34px;color:var(--o);font-weight:800;letter-spacing:.5px}h2{font-size:19px;margin:2px 0 4px}.ex{margin:0 0 12px;color:var(--s)}
.op{border-top:1px solid var(--b);padding:12px 0 4px;margin-top:10px}.opn{font-size:28px;font-weight:800;color:var(--t);letter-spacing:.5px}.op h3{margin:0 0 2px;font-size:17px}.op p{margin:0 0 10px;color:var(--s)}
.g{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;align-items:start}.g figure.pc{grid-column:1/-1}
figure{margin:0}figure img{width:100%;border:1px solid var(--b);border-radius:6px;display:block;cursor:zoom-in}figure small{display:block;color:var(--s);margin-top:4px;font-size:13px}
.res{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 6px}.res button{flex:1 1 110px;height:48px;border-radius:8px;border:1px solid var(--b);background:var(--f);font:700 16px system-ui;cursor:pointer;color:var(--t)}
.res button.on{background:var(--ok);color:#fff;border-color:var(--ok)}.res button.rp.on{background:var(--no);border-color:var(--no)}
.esc{margin:0 0 8px;font-weight:700;color:var(--ok);min-height:1.2em}
textarea{width:100%;min-height:48px;border:1px solid var(--b);border-radius:8px;padding:10px;font:15px system-ui;background:var(--f)}
.fim{position:sticky;bottom:0;background:var(--f);padding:12px 0}.fim button{width:100%;height:50px;border:0;border-radius:8px;background:var(--o);color:#fff;font:700 17px system-ui;cursor:pointer}
pre{white-space:pre-wrap;background:var(--c);border:1px solid var(--b);border-radius:8px;padding:12px;font-size:14px}
.ref{font-size:14px;color:var(--s);background:var(--c);border:1px solid var(--b);border-radius:8px;padding:10px 12px;margin:0 0 18px}.ref b{color:var(--t)}.ref ul{margin:6px 0 0;padding-left:18px}
#zoom{position:fixed;inset:0;background:rgba(0,0,0,.9);display:none;align-items:center;justify-content:center;padding:10px;z-index:9}#zoom img{max-width:100%;max-height:100%;border-radius:6px}
</style></head><body><main><h1>Congelamento em dois níveis</h1>
<p class="sub">Seu pedido de 07/12, 03:17: ao rolar, só mexe o que está abaixo das abas; quando o título das colunas encosta nas abas, ele fica preso ali. Respostas do questionário: no celular o nome encolhe ao rolar; a faixa de ferramentas rola e some; Cwork inteiro agora e o Monitoramento na versão 3. Fotos do app de verdade (v0.6.88) com dados inventados; o cabeçalho aprovado e o congelamento são maquete por cima, <b>nada foi mudado no app</b>. Toque numa imagem para ampliar; as animadas repetem sozinhas. Marque Passa ou Não passa e copie as respostas no fim.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · congelamento (ITENS 821 a 827)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
