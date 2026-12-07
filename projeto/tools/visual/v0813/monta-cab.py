# Página de aprovação do cabeçalho padrão (ITENS 813 a 820): HOJE (v0.6.88 no ar) x NOVO (maquete proposta-cab por cima), dados inventados.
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
def troca(pre, quem):
    return fig(anim(['%s-troca-q%d-cel' % (pre, i) for i in range(5)], quem, 420, 1100, 1100), quem + ' · passando pelas 5 abas de Coletas (animada)')
add(813, 'A legenda some de todas as telas', 'Some a linha de baixo do nome ("6 não enviadas", "R$ 9.661", "29 talhões ativos", "1 laudo atrasado" e as outras). Vale para o app inteiro, PC e celular. Nada se perde: tudo vai para o ícone do ITEM 814.',
    par('envio', 'cel', 'Envio'), par('cad', 'cel', 'Cadastros'), par('amostras', 'cel', 'Amostras'), par('almox', 'cel', 'Almoxarifado'))
add(814, 'Ícone de informação ao lado do nome, com o que a legenda dizia', 'Um ícone redondo de informação ao lado do nome, só nas telas que têm o que mostrar. Um toque abre a janelinha com cada número (atrasados em vermelho e o total por último); toque fora ou Esc fecha. Em Amostras ele substitui a setinha do total (ITEM 792). Sem bolinha vermelha no ícone, como você escolheu.',
    fig(anim(['n-abre-q%d-cel' % i for i in (0, 0, 1, 2, 3, 4, 4, 4, 5)], 'NOVO', 420, 260, 900), 'NOVO · tocando no ícone (animada)'),
    so('n-amostras-aberto', 'Amostras, com o total'), so('n-envio-aberto', 'Envio'), so('n-contagem-aberto', 'Contagem ("Às cegas")'), so('n-inicio-aberto', 'Início'))
add(815, 'O (!) da Programação vira o mesmo ícone', 'Para ser um ícone só em todas as telas, o (!) da Programação vira o ícone de informação, e a legenda das cores das áreas fica dentro dele. O que mostra é o mesmo de hoje.',
    par('prog', 'cel', 'Programação'), so('n-prog-aberto', 'Programação, ícone aberto'))
add(816, 'Botões sempre na linha logo abaixo do nome, à direita', 'Em todas as abas, os botões ficam na linha logo embaixo do nome, encostados à direita, e as abas começam na mesma altura. Medido no celular: hoje as abas de Coletas começam em 166, 198, 218 e 240 px (cada aba num lugar); no novo, 190 px em todas. Na Água, os botões saem do lado do nome e descem também.',
    troca('h', 'HOJE'), troca('n', 'NOVO'), par('agua', 'cel', 'Água'), par('prog', 'cel', 'Programação'))
add(817, 'Outras áreas no mesmo padrão', 'A mesma regra nas outras áreas: Início, Almoxarifado, Contagem, Cloro, Documentos e Pessoas.',
    par('inicio', 'cel', 'Início'), par('contagem', 'cel', 'Contagem'), par('cloro', 'cel', 'Cloro'), par('docs', 'cel', 'Documentos'), par('pessoas', 'cel', 'Pessoas'))
add(818, 'Tela sem botão: as abas sobem', 'Onde a tela não tem botão (Não conformidades, Empresa), a linha dos botões não ocupa espaço: as abas ou o conteúdo vêm logo abaixo do nome, sem um vão vazio.',
    par('nc', 'cel', 'Não conformidades'), par('empresa', 'cel', 'Empresa'))
add(819, 'No PC, a mesma regra', 'No PC a linha de cima continua com o nome à esquerda e a busca, o tema e o sino à direita. A legenda sai da segunda linha e os botões ficam nela, à direita, em todas as abas.',
    par('envio', 'pc', 'Envio, PC'), par('amostras', 'pc', 'Amostras, PC'), so('n-amostras-aberto', 'Amostras, PC, ícone aberto', 'pc'))
add(820, 'Tema claro', 'O mesmo cabeçalho no tema claro.', fig(foto('h-amostras-claro-cel', 'HOJE', 420), 'HOJE · Amostras, claro'), fig(foto('n-amostras-claro-cel', 'NOVO', 420), 'NOVO · Amostras, claro'))
def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)

pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cabeçalho padrão · aprovação (ITENS 813 a 820)</title><style>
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
</style></head><body><main><h1>Cabeçalho padrão das páginas</h1>
<p class="sub">Seu pedido de 07/12, 02:11: arrancar a legenda e pôr os botões todos no nível logo abaixo do nome da página. Respostas do questionário: vale para o app inteiro; os avisos vão para um ícone de informação ao lado do nome; botões à direita; aprovação antes. Fotos do app de verdade (v0.6.88, o que está no ar) com dados inventados; o NOVO é só uma maquete por cima, <b>nada foi mudado no app</b>. Toque numa imagem para ampliar; as animadas repetem sozinhas. Marque Passa ou Não passa e copie as respostas no fim.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · cabeçalho padrão (ITENS 813 a 820)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
