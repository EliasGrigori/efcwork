# Página de aprovação · Faixa das abas e o Vértice (ITENS 1039 a 1042): HOJE (Cwork v0.6.102 no ar) x AGORA (v0.6.103). Fotos: cap-faixa.js.
# Uso: python3 -I monta-faixa.py <pasta fotos> <saida.html>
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


def par(n1, n2, vp, l1, l2, larg=900):
    c = '' if vp == 'cel' else 'pc'
    return fig(foto('antes-%s-%s' % (n1, vp), 'HOJE', 420 if vp == 'cel' else larg), l1, c) + fig(foto('depois-%s-%s' % (n2, vp), 'AGORA', 420 if vp == 'cel' else larg), l2, c)
ITENS = [
 (1039, 'sim', 'Janela aberta no Vértice: a faixa das abas escurece junto', 'Hoje só o Vértice escurece, e a faixa de cima fica acesa. Agora escurece tudo por igual, no claro, no escuro e no celular. Tocar na faixa escura fecha só a janela. O toque seguinte troca de aba.',
  g(par('faixa', 'faixa', 'pc', 'PC: a faixa fica branca em cima da tela escura.', 'PC: a faixa escurece junto.'), par('faixa', 'faixa', 'esc', 'Tema escuro, hoje.', 'Tema escuro, agora.'), par('faixa', 'faixa', 'cel', 'Celular, hoje.', 'Celular, agora.')), 0),
 (1040, 'sim', 'Esc na faixa das abas volta para o EFCwork', 'É para quem tocou na aba e depois apertou Esc. Hoje isso fecha o arquivo e deixa a pessoa na lista do Vértice. Agora volta para o EFCwork, e o arquivo continua aberto na aba dele. Se houver uma janela aberta, o Esc fecha só a janela.',
  g(fig(foto('depois-arq-pc', 'ANTES DO ESC', 900), 'A planilha aberta, com o foco na aba.', 'pc') + par('esc1', 'esc1', 'pc', 'Depois do Esc: o arquivo fechou e apareceu a lista do Vértice.', 'Depois do Esc: o EFCwork, com a planilha ainda aberta na outra aba.')), 0),
 (1041, 'sim', 'Pergunta ao fechar a aba do Vértice', 'O texto de hoje assusta, e deixou de valer: desde a v0.6.229 o Vértice guarda o que está sendo digitado. Testei fechando a aba no meio da digitação na Planilha, no Documento e no Quadro, e o texto estava lá ao abrir de novo. Só não entra o que a célula não aceita, como uma conta pela metade. Sabiá e Monitoramento continuam com o texto de hoje.',
  g(par('fechar', 'fechar', 'pc', 'Hoje: "pode se perder".', 'Agora: "fica guardado".'), par('fechar', 'fechar', 'cel', 'Celular, hoje.', 'Celular, agora.')), 0),
 (1042, 'sim', 'Voltar do celular com uma janela aberta no Vértice', 'Achei este defeito ao testar os outros três, e já consertei. Acontecia assim: abrir e fechar uma janela no Vértice, ir ao EFCwork, voltar ao Vértice, abrir outra janela e usar o Voltar do celular. Hoje a pessoa cai no EFCwork, e a janela continua aberta lá no Vértice. Agora o Voltar fecha a janela e fica no arquivo.',
  g(par('volta1', 'volta1', 'cel', 'Depois do Voltar, hoje: saiu do Vértice.', 'Depois do Voltar, agora: a janela fechou e a planilha continua na tela.')), 0),
]


def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)


pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cwork v0.6.103 · faixa das abas e Vértice · aprovação (ITENS 1039 a 1042)</title><style>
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
</style></head><body><main><h1>Cwork v0.6.103 · faixa das abas e o Vértice</h1>
<p class="sub">Os três ajustes que você aprovou na página da v0.6.229 (V229-S1), e um defeito que achei testando. HOJE é o Cwork v0.6.102, que está no ar. AGORA é a v0.6.103, pronta e ainda não publicada. Os dados das fotos são inventados.</p>
<div class="ref"><b>Toque numa foto para ampliar.</b> No fim da página, use "Copiar respostas" e cole na conversa.</div>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · Cwork v0.6.103 · faixa das abas (ITENS 1039 a 1042)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
