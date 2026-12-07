# Página de aprovação da lista suspensa das partes (ITENS 854 a 862): HOJE (v0.6.91 no ar) x PROPOSTA (maquete proposta-partes por cima), dados inventados.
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


def FF(nome, quem, leg, vp='cel'):
    l = 900 if vp == 'pc' else 420
    return fig(foto(nome + '-' + vp, quem, l), quem + ' · ' + leg + (' · PC' if vp == 'pc' else ' · celular'), 'pc' if vp == 'pc' else '')
def AA(nomes, leg, vp='cel', ms=900, fim=1400):
    l = 900 if vp == 'pc' else 420
    return fig(anim([n + '-' + vp for n in nomes], 'PROPOSTA', l, ms, fim), 'PROPOSTA · ' + leg + ' (animada)' + (' · PC' if vp == 'pc' else ' · celular'), 'pc' if vp == 'pc' else '')
ITENS = []
def add(n, tit, txt, *figs): ITENS.append((n, 'ap', tit, txt, g(*figs), 0))
add(854, 'Uma parte por vez: a aba mostra o nome da parte, com a setinha', 'Seu pedido no ITEM 841. A tabela deixa de mostrar Formulários, Regulatórios e Desativados juntos: mostra só a parte escolhida. A aba Documentos passa a mostrar o nome dessa parte ("Formulários") com uma setinha. O nome da página continua "Documentos" no alto.',
    FF('h-docs', 'HOJE', 'Documentos'), FF('n-docs', 'PROPOSTA', 'Documentos, parte Formulários'), FF('h-docs', 'HOJE', 'Documentos', 'pc'), FF('n-docs', 'PROPOSTA', 'Documentos, parte Formulários', 'pc'))
add(855, 'Tocar na aba já aberta abre a lista suspensa', 'Com a aba aberta, um toque nela abre a lista das partes. Cada parte tem o seu número, e as que têm algo vencido têm uma bolinha vermelha. A escolhida tem o visto. Tocar numa parte troca a tabela e fecha a lista; tocar fora ou Esc fecha sem trocar. Na imagem animada: abre, escolhe Regulatórios e a tabela troca.',
    AA(['n-abre-q0', 'n-abre-q1', 'n-abre-q2', 'n-abre-q3'], 'abrindo e escolhendo Regulatórios'), FF('n-abre-q1', 'PROPOSTA', 'lista aberta'), AA(['n-abre-q0', 'n-abre-q1', 'n-abre-q2', 'n-abre-q3'], 'abrindo e escolhendo Regulatórios', 'pc'))
add(856, '"Todos" no fim da lista', 'A última opção da lista é "Todos", com o total: mostra a tabela como hoje, com as partes juntas e os nomes das partes, para quando você precisar procurar um documento sem saber em que parte ele está.',
    FF('n-todos-aberto', 'PROPOSTA', 'lista com Todos escolhido'), FF('n-todos', 'PROPOSTA', 'Todos: a tabela como hoje'))
add(857, 'Volta na última parte escolhida, neste aparelho', 'Quando você sai e volta para a aba, ela abre na última parte que você escolheu. Fica guardado neste aparelho, como a largura das colunas: o celular e o PC lembram cada um a sua escolha, e nada muda no Firebase. Na imagem animada: Regulatórios escolhido, vai para Caixas d’água e volta: continua em Regulatórios.',
    AA(['n-lembra-q0', 'n-lembra-q1', 'n-lembra-q2'], 'sai e volta', ms=1300, fim=1600))
add(858, 'Caixas d’água: Ativas e Desativadas', 'A mesma regra nas Caixas d’água: a parte "Ativas" (hoje sem nome na tabela) e a parte "Desativadas".',
    FF('h-caixas', 'HOJE', 'Caixas d’água'), FF('n-caixas-aberto', 'PROPOSTA', 'Caixas d’água, lista aberta'))
add(859, 'Impressos: uma parte por pasta, e os obsoletos', 'Nos Impressos, cada pasta vira uma parte (Formulários, Fichas e as outras) e os obsoletos ficam numa parte própria.',
    FF('h-imp', 'HOJE', 'Impressos'), FF('n-imp-aberto', 'PROPOSTA', 'Impressos, lista aberta'), FF('n-imp-aberto', 'PROPOSTA', 'Impressos, lista aberta', 'pc'))
add(860, 'Treinamentos: Programados, Realizados e Cancelados', 'Em Qualidade › Treinamentos, uma parte por situação.',
    FF('h-tr', 'HOJE', 'Treinamentos'), FF('n-tr-aberto', 'PROPOSTA', 'Treinamentos, lista aberta'))
add(861, 'Pessoas: Com acesso e Bloqueados', 'Em Administração › Pessoas, as duas partes.',
    FF('h-pes', 'HOJE', 'Pessoas'), FF('n-pes-aberto', 'PROPOSTA', 'Pessoas, lista aberta'))
add(862, 'Não conformidades e Conversas: a mesma regra', 'Em Qualidade › Não conformidades (Vencidas, Abertas, Fechadas) e nas Conversas (Não lidas, Lidas) vale a mesma lista suspensa, com a bolinha vermelha nas Vencidas e nas Não lidas. Sem fotos aqui porque os dados de teste não têm NC nem conversa; o desenho é o mesmo das outras tabelas.')

def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)


pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Uma parte por vez · lista suspensa · aprovação (ITENS 854 a 862)</title><style>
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
</style></head><body><main><h1>Tabelas: uma parte por vez, com a lista suspensa na aba</h1>
<p class="sub">Seu pedido no comentário do ITEM 841, e o questionário de 07/12: a sua ideia com os detalhes (número, bolinha vermelha e "Todos"), lembrada neste aparelho, nas 7 tabelas que têm partes. Fotos do app de verdade (v0.6.91, o que está no ar) com dados inventados (nomes de teste); a PROPOSTA é só uma maquete por cima, <b>nada foi mudado no app</b>. Toque numa imagem para ampliar; as animadas repetem sozinhas. Marque a resposta de cada item e copie as respostas no fim.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · uma parte por vez, lista suspensa (ITENS 854 a 862)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
