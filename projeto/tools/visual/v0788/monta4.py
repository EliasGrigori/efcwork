# Página de conferência da v0.6.88 (ITENS 797 a 812): fotos do app de verdade, HOJE (v0.6.87 no ar) x NOVO (v0.6.88), dados inventados.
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
add(797, 'Botões com texto: pílula, ícone na bolinha, largura pelo nome', 'Forma de pílula, principal em dourado clarinho, comuns no relevo. Ícone numa bolinha do mesmo tamanho em todos. Largura pelo nome, no lugar de sempre. Nomes curtos: Nova, Avulsa, Plano, Novo.',
    par('agua', 'cel', 'Água'), par('prog', 'cel', 'Programação'), par('cad', 'cel', 'Cadastros'), par('agua-claro', 'cel', 'Água, tema claro'), par('agua', 'pc', 'Água, PC'))
add(798, 'O número vira a bolinha de notificação', '"Enviar (1)" e "Acompanhamento (1)" ficam com a bolinha do número no canto, igual à do sino.', par('agua', 'cel', 'Água'))
add(799, 'Botões só de ícone com relevo', 'Colunas, planilha, impressora, editar, excluir: botão com relevo (34 px no PC, 40 px no toque), desce 1 px ao apertar.', par('tabela', 'pc', 'tabela e barra'), par('gaveta', 'pc', 'ficha'))
add(800, 'Fechar e cancelar com X avermelhado', 'Botão só de ícone com X tem o X avermelhado; "Cancelar" de texto ganha o X numa bolinha avermelhada.', par('gaveta', 'cel', 'ficha'), par('cancelar', 'cel', 'Cancelar a coleta'))
add(801, 'Prazos da água com relógio', 'O botão de Prazos troca a engrenagem por um relógio (a engrenagem parecia o botão do tema). Mesmo lugar, mesma função.', par('agua', 'pc', 'Água, PC'))
add(802, 'Topo: total inteiro e só a setinha, com janelinha abaixo da barra de cima', 'Total inteiro sem centavos ("R$ 1.874"), setinha clara com bolinha de atraso. A janelinha abre com cada número, fica presa ao topo da página, rola junto e passa POR BAIXO da barra de cima.',
    par('amostras', 'cel', 'Amostras'), fig(foto('n-topo-aberto-cel', 'NOVO'), 'NOVO · janelinha aberta'), fig(foto('n-topo-rola-cel', 'NOVO'), 'NOVO · página rolada: a janelinha passa por baixo da barra de cima'))
add(803, 'Etiqueta vermelha com bolinha', 'A etiqueta de atraso (Lote vencido, Sem saldo, Atrasado) fica sem fundo, com bolinha de 8 px, como as outras.', par('etiquetas', 'pc', 'Almoxarifado'))
add(804, 'Barra de baixo do celular: sem a bolha, só o quadradinho com relevo', 'Some a bolha; a área aberta ganha um quadradinho com relevo atrás do ícone.', par('agua', 'cel', 'barra de baixo'))
add(805, 'Abas internas em faixa com peça clara que escorrega', 'A aba aberta é uma peça clara numa faixa; ela escorrega em 250 ms da aba anterior à nova.', par('amostras', 'pc', 'Amostras, PC'), mov('aba', 4, 'pc', 'trocando de aba', 400))
add(806, 'Busca com fundo embaçado', 'Ao abrir a busca, o fundo fica embaçado (150 ms) e a caixa desce de leve.', par('busca', 'cel', 'busca aberta'))
add(807, 'Listas de escolha: destaque que escorrega', 'A lista abre de leve; o destaque é um quadradinho com relevo que escorre de um item ao outro; o visto do escolhido é dourado.', par('lista', 'pc', 'Envio · vista'), mov('lista-q', 0, 'pc', '') if False else fig(anim(['n-lista-q%d-pc' % i for i in range(3)], 'NOVO', 380, 400), 'NOVO · o destaque escorrega (animada)'))
add(808, 'Segurar para cancelar, com a ponta ondulada que mexe', 'O botão diz "Segure para cancelar". Ao apertar, afunda; a cor enche em 1 s com a ponta ondulada, como ondinhas crescendo; ao completar, o anel se abre e o texto troca para "Cancelada". Soltou antes: volta e nada acontece.',
    fig(foto('h-cancelar-cel', 'HOJE'), 'HOJE · botão Cancelar comum'), mov('seg', 9, 'cel', 'segurando até completar', 420, 1800))
add(809, 'Linha do tempo da ficha, fina e sem brilho', 'Linha de 2 px, parte feita em dourado sólido, nós sem sombra; ela se desenha até o passo atual ao abrir.', par('ficha', 'cel', 'ficha da amostra'))
add(810, 'Tabela afundada, de ponta a ponta, colunas ajustáveis', 'Tabela um degrau abaixo, de ponta a ponta, com divisórias. Arrastar a borda do título muda a largura; dois cliques (dois toques) ajustam ao maior texto; a largura fica guardada.',
    par('tabela', 'pc', 'tabela, PC'), par('tabela', 'cel', 'tabela, celular'), mov('col', 6, 'pc', 'PC: arrastando a borda da coluna', 400), mov('col', 6, 'cel', 'celular: arrastando com o dedo', 400))
add(811, 'Janela lateral no PC por cima da página', 'A gaveta abre por cima, sem apertar a página; o topo não quebra em 3 linhas.', par('gaveta', 'pc', 'ficha aberta'))
add(812, 'Defeito: a lista do "Enviar amostras" não encolhe as linhas', 'Cada linha da lista mantém a altura.', par('enviar', 'cel', 'Enviar amostras'))
def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)

pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Varredura de Coletas · conferência da v0.6.88 (ITENS 797 a 812)</title><style>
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
</style></head><body><main><h1>Conferência da v0.6.88 · Coletas</h1>
<p class="sub">O app pronto (v0.6.88, ainda <b>não publicado</b>) ao lado do que está no ar (v0.6.87). Cada item é uma das mudanças que você aprovou na varredura de Coletas (ITENS 768 a 796). Dados inventados. Toque numa imagem para ampliar; as animadas repetem sozinhas. Marque Passa ou Não passa e copie as respostas no fim.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · conferência v0.6.88 (ITENS 797 a 812)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
