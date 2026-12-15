# Página de aprovação · Mosca na Cwork (ITENS 1009 a 1016): HOJE (Cwork v0.6.98 e Monitoramento v0.7.42 no ar) x PROPOSTA (cópia local).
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

TXT = open('%s/texto.txt' % F, encoding='utf-8').read()
def AP(nomes, leg, ms=1100, fim=1600):
    return fig(anim([n + '-pc' for n in nomes], 'PROPOSTA', 900, ms, fim), 'PROPOSTA · ' + leg + ' (animada) · PC', 'pc')
add(1009, 'A aba Monitoramento ganha duas partes: Resumo do dia e Mosca-das-frutas',
    'Segue a sua regra das partes: a própria aba vira a lista suspensa e mostra uma parte por vez. Ela abre na última parte escolhida neste aparelho. Sem "Todos", porque as duas partes são telas diferentes.',
    FF('h-dia', 'HOJE', 'só o resumo do dia'), AA(['n-dia', 'n-pd', 'n-mosca'], 'a aba abre a lista e troca de parte'),
    AP(['n-dia', 'n-pd', 'n-mosca'], 'a aba abre a lista e troca de parte'))
add(1010, 'A tabela da mosca: uma linha por armadilha, com a coleta mais nova',
    'Esta é a minha sugestão para o período: o retrato de agora, que é o que pinta o talhão. Colunas: Armadilha, Talhão, Cultura, Última coleta, Moscas, Dias, MAD e Situação. A Situação compara o MAD com o limite da cultura e mostra Equilíbrio, Controle ou Dano. Também pode mostrar Vencida (passou do Limite de dias, que no teste é 7), Sem limite (cultura sem números) ou Primeira coleta (ainda sem MAD). Os totais (armadilhas, acima do limite, em Dano) ficam no ícone de informação ao lado do nome. Os números são todos de teste.',
    FF('n-mosca', 'PROPOSTA', 'a tabela'), FF('n-mosca', 'PROPOSTA', 'a tabela', 'pc'))
add(1011, 'Tocar na armadilha abre o histórico dela',
    'A janela mostra o talhão, a cultura, o limite e há quantos dias foi a leitura. Embaixo ficam as últimas 12 coletas, com moscas, dias e MAD. Assim as coletas antigas não somem do relatório.',
    AA(['n-mosca', 'n-gv'], 'tocar na AR-02 abre o histórico'), GG('n-gv', 'PROPOSTA', 'a janela da armadilha'))
add(1012, 'Botão Limites: Controle e Dano de cada cultura',
    'Só aparece para o Líder ★ e o Administrador. Tem uma linha por cultura dos talhões cadastrados. Deixar os dois vazios quer dizer sem limite. Nada vem preenchido: os números da foto são de teste. Se o Controle passar do Dano, o app avisa e não grava. Grava na configuração do Monitoramento, que as regras do Firebase já deixam o Líder gravar. Nada novo no Firebase.',
    AA(['n-mosca', 'n-lim', 'n-limerr'], 'abre os limites; Controle maior que o Dano é recusado'), GG('n-lim', 'PROPOSTA', 'os limites'), GG('n-limerr', 'PROPOSTA', 'o aviso'))
add(1013, 'Copiar e Compartilhar: o texto pronto para o WhatsApp',
    'Igual ao resumo do dia. O texto traz as armadilhas acima do limite, da pior para a melhor, e o maior MAD de cada talhão. A leitura vencida fica fora. Este é o texto dos dados de teste:',
    FF('n-mosca', 'PROPOSTA', 'os botões no topo'), '<pre>' + html.escape(TXT) + '</pre>')
add(1014, 'No Monitoramento, a mosca entra na cor do talhão (ITEM 953)',
    'Como você escolheu: a mosca conta como mais uma praga, e vale o pior nível. Com várias armadilhas no talhão, vale o maior MAD. A leitura vale pelo mesmo Limite de dias das visitas. No resumo do talhão aparece a linha "Mosca-das-frutas" com o MAD, a armadilha e a data. No teste, a TST-01 não tem visita de pragas, mas a AR-02 deu MAD 5, acima do Dano (4): o talhão fica vermelho.',
    FF('h-mapa', 'HOJE', 'TST-01 cinza'), FF('n-mapa', 'PROPOSTA', 'TST-01 vermelho pela mosca'), FF('h-res1', 'HOJE', 'sem a mosca'), FF('n-res1', 'PROPOSTA', 'a linha da mosca'),
    FF('n-res1', 'PROPOSTA', 'a linha da mosca', 'pc'))
add(1015, 'Sem visita de pragas, o verde da mosca não pinta',
    'Decisão minha, para você confirmar. Se o talhão não tem visita de pragas (ou ela venceu), só a mosca em Controle ou Dano muda a cor. A mosca em Equilíbrio não pinta de verde, para não esconder que falta visitar. No teste, a TST-02 tem MAD 1 (Equilíbrio) e continua "Sem visita". Com visita válida, vale sempre o pior dos dois.',
    FF('n-res2', 'PROPOSTA', 'TST-02 continua Sem visita'), FF('n-mapa', 'PROPOSTA', 'TST-02 cinza'))
add(1016, 'No filtro do mapa: a opção Mosca-das-frutas (MAD)',
    'Uma opção nova no filtro "Pintar por indicador". Ela só aparece quando existe alguma armadilha. Pinta o mapa só pela mosca. Na cultura sem limite, o talhão fica "Sem situação". Em "Todas as pragas" a mosca já entra junto.',
    FF('n-mapamosca', 'PROPOSTA', 'pintado só pela mosca'), FF('n-mapamosca', 'PROPOSTA', 'pintado só pela mosca', 'pc'))

def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)


pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mosca na Cwork · aprovação (ITENS 1009 a 1016)</title><style>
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
</style></head><body><main><h1>Mosca na Cwork · limites, relatório e cor do talhão</h1>
<p class="sub">Feito com as 7 decisões que você deu no questionário de 15/12. As fotos são da Cwork e do Monitoramento de verdade. HOJE é a versão no ar (Cwork v0.6.98 e Monitoramento v0.7.42). PROPOSTA é uma cópia montada aqui, <b>nada foi publicado</b>. Os talhões TST-0x, as armadilhas AR-0x e todos os números são só de teste. Toque numa imagem para ampliar. Marque Passa ou Não passa em cada item e copie as respostas no fim.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · Mosca na Cwork (ITENS 1009 a 1016)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
