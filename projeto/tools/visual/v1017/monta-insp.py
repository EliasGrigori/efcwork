# Página de aprovação · Inspeções, varredura versão 2 (ITENS 1017 a 1026): HOJE (Cwork v0.6.99 no ar) x PROPOSTA (cópia local).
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
add(1017, 'Cloro: o número do "A fazer" sem caixinha',
    'O número fica em letra pequena, sem a caixinha, igual aos totais das tabelas.',
    FF('h-cloro', 'HOJE', 'número na caixinha'), FF('n-cloro', 'PROPOSTA', 'número sem caixinha'))
add(1018, 'Cloro no celular: o nome do "A fazer" aparece inteiro',
    'Hoje os botões (Recusar e Liberar, Justificar e Lançar) cortam o nome, por exemplo "BT 06 · Local Test...". Na proposta, no celular, os botões descem para a linha de baixo, encostados à direita. No PC não muda nada.',
    FF('h-cloro', 'HOJE', 'nome cortado'), FF('n-cloro', 'PROPOSTA', 'nome inteiro, botões embaixo'))
add(1019, 'As explicações saem de baixo dos campos e vão para o ícone de informação',
    'Segue a sua regra de 05/12. Muda em quatro lugares: a Foto da Nova verificação ("Fotografe o clorímetro..."), a Foto e a Gravidade do Novo apontamento, a nota do fim de Bebedouros e a nota de Setores. Tocar no ícone mostra o texto; tocar de novo esconde.',
    FF('h-cl-nova', 'HOJE', 'Nova verificação'), FF('n-cl-nova', 'PROPOSTA', 'Nova verificação'), FF('h-ap-novo', 'HOJE', 'Novo apontamento'), FF('n-ap-novo', 'PROPOSTA', 'Novo apontamento'),
    FF('h-cl-bebs', 'HOJE', 'Bebedouros'), FF('n-cl-bebs', 'PROPOSTA', 'Bebedouros'), FF('h-ap-setores', 'HOJE', 'Setores'), FF('n-ap-setores', 'PROPOSTA', 'Setores'))
add(1020, 'Fotos: "Tirar foto" com o ícone da câmera e "Galeria" com o ícone de imagem',
    'Hoje "Tirar foto" usa o ícone de imagem e "Galeria" não tem ícone. Os dois botões ficam iguais, cada um com o seu ícone, na Nova verificação e no Novo apontamento.',
    FF('h-cl-nova', 'HOJE', 'Galeria sem ícone'), FF('n-cl-nova', 'PROPOSTA', 'cada botão com o seu ícone'))
add(1021, 'Apontamentos no celular: os três botões do topo cabem numa linha',
    'No celular, Pareto e Setores ficam só com o ícone (o nome aparece ao segurar o dedo e é lido pelo leitor de tela). Novo apontamento continua com o nome. No PC não muda.',
    FF('h-ap', 'HOJE', 'botões em duas linhas'), FF('n-ap', 'PROPOSTA', 'uma linha só'))
add(1022, 'Apontamentos: a tabela padrão, com as partes na própria aba',
    'Como fizemos na Análise de problemas (ITEM 863). Os cartões viram a tabela de sempre, com os menus das colunas: Categoria, Setor, O que foi visto, Gravidade, Situação, Data, Quem e Encarregado. A aba vira a lista das partes: Em aberto, Resolvidos, Não procede e Todos. Abre na última escolhida. O botão vermelho "1 urgente em aberto" sai: o urgente acende a bolinha vermelha na parte Em aberto. "Esta semana" e "Meus" passam a ser filtros das colunas Data e Quem. Quem tem foto ganha o clipe ao lado da categoria.',
    FF('h-ap', 'HOJE', 'cartões e filtro', 'pc'), FF('n-ap', 'PROPOSTA', 'a tabela', 'pc'), FF('n-ap-pd', 'PROPOSTA', 'a lista das partes na aba'), FF('n-ap', 'PROPOSTA', 'a tabela no celular'))
add(1023, 'Pareto no celular: o nome da categoria inteiro, em cima da barra',
    'Hoje os nomes são cortados ("Produtos quí…"). No celular, o nome vai para cima da barra. No PC não muda.',
    FF('h-ap-pareto', 'HOJE', 'nomes cortados'), FF('n-ap-pareto', 'PROPOSTA', 'nomes inteiros'))
add(1024, 'Auditoria: Agrupar e Dentro num botão só',
    'Segue a sua regra do filtro único: um botão com o resumo ("Agrupado por responsável · por local"). Tocar nele abre o painel com as duas escolhas; tocar de novo, ou Esc e o voltar do celular, fecha.',
    FF('h-au', 'HOJE', 'dois menus'), AA(['n-au', 'n-au-ag'], 'o botão abre o painel'))
add(1025, 'Auditoria: no grupo, o número sem caixinha e Apresentar só com o ícone',
    'O número de NCs do grupo fica sem a caixinha. O botão grande "Apresentar" de cada grupo vira um ícone, ao lado do ícone de imprimir. Os dois ficam juntos.',
    FF('h-au', 'HOJE', 'Apresentar grande em cada grupo'), FF('n-au', 'PROPOSTA', 'dois ícones'), FF('h-au', 'HOJE', 'PC', 'pc'), FF('n-au', 'PROPOSTA', 'PC', 'pc'))
add(1026, 'Auditoria: a escolha da RNC vai para a aba',
    'Igual às partes das tabelas: com mais de uma RNC, a própria aba "Auditoria interna" abre a lista das RNCs, com a situação de cada uma, e abre na última escolhida. A lista some do topo, que fica com menos linhas. No celular, Apresentar fica só com o ícone. Com uma RNC só, a aba fica como hoje.',
    FF('h-au', 'HOJE', 'a RNC escolhida no topo'), AA(['n-au', 'n-au-pd'], 'a aba abre a lista das RNCs'), FF('h-au', 'HOJE', 'PC', 'pc'), FF('n-au-pd', 'PROPOSTA', 'PC', 'pc'))

def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)


pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Inspeções · varredura versão 2 · aprovação (ITENS 1017 a 1026)</title><style>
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
</style></head><body><main><h1>Inspeções · varredura versão 2</h1>
<p class="sub">Como fizemos em Almoxarifado, Documentos e Qualidade. Abri Cloro, Apontamentos e Auditoria interna no PC e no celular. O medidor não achou nada (as cores fixas da auditoria são só da impressão); estes são os pontos que fogem das suas regras. HOJE é a Cwork v0.6.99, a que está no ar. PROPOSTA é uma cópia montada aqui, <b>nada foi publicado</b>. Bebedouros BT 0x, locais, pessoas e textos são só de teste. Toque numa imagem para ampliar. Marque Passa ou Não passa em cada item e copie as respostas no fim.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · Inspeções · varredura (ITENS 1017 a 1026)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
