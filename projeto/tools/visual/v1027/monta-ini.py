# Página de aprovação · Início, varredura versão 2 (ITENS 1027 a 1033): HOJE (Cwork v0.6.100 no ar) x PROPOSTA (proposta-ini.js por cima). Imagens animadas.
# Uso: python3 -I monta-sub.py <pasta fotos> <saida.html>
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
def AA(nomes, leg, vp='cel', ms=900, fim=1400):  # nomes sem o -cel/-pc
    l = 900 if vp == 'pc' else 420
    return fig(anim([n + '-' + vp for n in nomes], 'PROPOSTA', l, ms, fim), 'PROPOSTA · ' + leg + ' (animada)' + (' · PC' if vp == 'pc' else ' · celular'), 'pc' if vp == 'pc' else '')
ITENS = []
def add(n, tit, txt, *figs): ITENS.append((n, 'ap', tit, txt, g(*figs), 0))
def esc2(n, tit, txt, nop, *figs): ITENS.append((n, 'esc', tit, txt, g(*figs), nop))
def GG(nome, quem, leg): return fig(foto(nome + '-pc', quem, 600), quem + ' · ' + leg + ' · PC')


def AP(nomes, leg, ms=1100, fim=1600):
    return fig(anim([n + '-pc' for n in nomes], 'PROPOSTA', 900, ms, fim), 'PROPOSTA · ' + leg + ' (animada) · PC', 'pc')

def troca(nomes, legs, larg=420, ms=1300, passos=4):
    """Imagem animada: HOJE parado, desliza para PROPOSTA, para; e volta. nomes = lista de fotos; legs = faixa de cada uma."""
    fr = [faixa(Image.open('%s/%s.png' % (F, n)), t, larg) for n, t in zip(nomes, legs)]
    W = max(x.size[0] for x in fr); H = max(x.size[1] for x in fr)
    fr = [(lambda c: (c.paste(x, (0, 0)), c)[1])(Image.new('RGB', (W, H), (251, 249, 244))) for x in fr]
    out, dur = [], []
    for i, x in enumerate(fr):
        out.append(x); dur.append(ms)
        y = fr[(i + 1) % len(fr)]
        for k in range(1, passos + 1): out.append(Image.blend(x, y, k / (passos + 1))); dur.append(60)
    b = io.BytesIO(); out[0].save(b, 'WEBP', save_all=True, append_images=out[1:], duration=dur, loop=0, quality=80, method=4)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def TT(h, n, leg, vp='cel', extra=None):
    l = 900 if vp == 'pc' else 420; sfx = '-' + vp
    nomes = [h + sfx, n + sfx] + ([x + sfx for x in extra] if extra else []); legs = ['HOJE', 'PROPOSTA'] + ['PROPOSTA'] * len(extra or [])
    return fig(troca(nomes, legs, l), 'HOJE e PROPOSTA se alternando · ' + leg + (' · PC' if vp == 'pc' else ' · celular'), 'pc' if vp == 'pc' else '')
add(1027, 'Pede atenção: o número sem caixinha',
    'Segue a sua regra: número nunca em caixinha. O número fica solto, na mesma cor de hoje (vermelho para o grave, dourado para o que pede cuidado, normal para o resto), alinhado à esquerda do texto.',
    TT('h-pn-at', 'n-pn-at', 'Pede atenção'), TT('h-pn-at', 'n-pn-at', 'Pede atenção', 'pc'))
add(1028, 'O total ao lado do nome do painel sem caixinha',
    'Em Pede atenção, Minhas tarefas e Próximas coletas, o total (4, 8, 4) fica em letra pequena, sem o fundo cinza, igual aos totais das tabelas e ao "A fazer" do Cloro (ITEM 1017).',
    TT('h-ini', 'n-ini', 'os três painéis', 'pc'), TT('h-ini', 'n-ini', 'os painéis'))
add(1029, 'Próximas coletas: o dia sem caixinha',
    'O dia da semana (hoje, amanhã, ter, sex) fica pequeno em cima e o número do dia embaixo, sem a borda. "Hoje" continua em dourado, agora só pela cor da letra.',
    TT('h-pn-px', 'n-pn-px', 'Próximas coletas'), TT('h-pn-px', 'n-pn-px', 'Próximas coletas', 'pc'))
add(1030, 'Minhas tarefas no celular: o nome da tarefa aparece inteiro',
    'Hoje o nome é cortado com "..." (por exemplo "Tarefa de teste 2 (passada p..."). Na proposta, no celular, o nome desce para a linha de baixo quando não cabe; a situação (vencida, hoje, no prazo) continua à direita. No PC não muda.',
    TT('h-pn-tf', 'n-pn-tf', 'Minhas tarefas'))
add(1031, 'Tarefa sem prazo: sai a pílula "no prazo"',
    'Hoje uma tarefa sem prazo mostra "no prazo", o que não é verdade: ela não tem prazo. Na proposta ela fica sem pílula; o grupo "Sem prazo" e a linha "sem prazo" já dizem. Se você começar a tarefa, continua aparecendo "em andamento".',
    TT('h-pn-tf', 'n-pn-tf', 'a última tarefa, "Tarefa de teste 8 (sem prazo)"', 'pc'))
add(1032, 'Nova tarefa ou rotina: a explicação da rotina vai para o ícone de informação',
    'Segue a sua regra de 05/12. Quando você escolhe que a tarefa repete, hoje aparece embaixo do campo um texto ("Depois de 19/12/2026, a próxima será em 26/12/2026..."). Na proposta ele fica atrás do ícone de informação ao lado de "Repete": tocar mostra, tocar de novo esconde. A imagem mostra o antes, o ícone e o texto aberto.',
    TT('h-tf-rep', 'n-tf-rep', 'Repete: Toda semana', extra=['n-tf-rep-ab']), TT('h-tf-rep', 'n-tf-rep', 'Repete: Toda semana', 'pc', extra=['n-tf-rep-ab']))
add(1033, 'Atalhos: quando ainda não há nenhum, o painel some',
    'Hoje, para quem acabou de entrar, aparece o painel Atalhos só com a frase "As telas que você abrir aparecem aqui...". Na proposta ele só aparece quando já há telas para voltar; quem já usa o app não vê diferença.',
    TT('h-vazio', 'n-vazio', 'primeiro acesso', 'pc'), TT('h-vazio', 'n-vazio', 'primeiro acesso'))

def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)


pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Início · varredura versão 2 · aprovação (ITENS 1027 a 1033)</title><style>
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
</style></head><body><main><h1>Início · varredura versão 2</h1>
<p class="sub">Como fizemos em Almoxarifado, Documentos, Qualidade e Inspeções. Abri o Início no PC e no celular, claro e escuro, vazio e com dados, a janela da tarefa e a Nova tarefa ou rotina. O medidor estrito não achou nada nessas telas (0 defeitos; os ajustes são as cores fixas de sempre). Estes são os pontos que fogem das suas regras. HOJE é a Cwork v0.6.100, a que está no ar. PROPOSTA é montada por cima dela só para a foto: <b>nada mudou no app e nada foi publicado</b>. Tarefas, talhões, pessoas e textos são só de teste. Cada imagem alterna sozinha entre HOJE e PROPOSTA; toque para ampliar. Marque Passa ou Não passa em cada item e copie as respostas no fim.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · Início · varredura (ITENS 1027 a 1033)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
