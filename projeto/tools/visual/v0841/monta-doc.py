# Página de aprovação da varredura versão 2 · Documentos (ITENS 841 a 853): HOJE (v0.6.90 no ar) x PROPOSTA (maquete proposta-doc por cima), dados inventados.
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


GV = ('gvDoc', 'gvCaixa', 'gvImp', 'fmLancar', 'fmNovo')
def F2(arq, quem, leg, vp):
    larg = 900 if vp == 'pc' and not arq.split('-')[2].startswith(GV) else 420
    cls = 'pc' if larg == 900 else ''
    return fig(foto(arq + '-' + vp, quem, larg), quem + ' · ' + leg + (' · PC' if vp == 'pc' else ' · celular'), cls)
def H(n, cena, leg, vp='cel'): return F2('%s-h-%s' % (n, cena), 'HOJE', leg, vp)
def N(n, cena, leg, vp='cel', m='n'): return F2('%s-%s-%s' % (n, m, cena), 'PROPOSTA', leg, vp)
def HN(n, cena, leg, vp='cel'): return H(n, cena, leg, vp) + N(n, cena, leg, vp)
ITENS = []
def add(n, tit, txt, *figs): ITENS.append((n, 'ap', tit, txt, g(*figs), 0))
add(841, 'Documentos e Caixas d’água sem as caixinhas de número', 'As 4 caixinhas (Vencidos, Vencem em 15 dias, Sem data, Em dia) saem. Os números vão para o ícone de informação ao lado do nome, como você aprovou no Painel do Almoxarifado (ITEM 828, OPÇÃO 1).',
    HN(841, 'docs', 'Documentos'), HN(841, 'caixas', 'Caixas d’água'), N(841, 'docsInfo', 'Documentos, ícone aberto'), HN(841, 'docs', 'Documentos', 'pc'))
add(842, 'Janelinha do ícone: "Ativos" e "Desativados" separados', 'DEFEITO: a janelinha mostra "Ativos · 1 desativados  8", tudo numa linha. Proposta: "Ativos 8" e "Desativados 1" em linhas separadas, cada um com o seu número. Vale também para as Caixas d’água.',
    HN(842, 'docsInfo', 'Documentos, ícone aberto'), HN(842, 'docsInfo', 'Documentos, ícone aberto', 'pc'))
add(843, 'Tabela | Calendário com a peça que desliza, igual às abas', 'A troca entre Tabela e Calendário ainda usa o traço dourado embaixo. Proposta: o mesmo desenho das abas que você aprovou (ITEM 773, OPÇÃO 2): o escolhido fica numa peça mais clara dentro de uma faixa.',
    HN(843, 'docs', 'Documentos, Tabela'), N(843, 'cal', 'Documentos, Calendário'), HN(843, 'docs', 'Documentos', 'pc'))
add(844, 'Calendário sem uma caixinha em cada dia', 'Cada dia do calendário está numa caixinha com borda. Proposta: os dias sem caixa, só o número e a bolinha do que vence; o dia de hoje continua com o contorno dourado.',
    HN(844, 'cal', 'Calendário'), HN(844, 'cal', 'Calendário', 'pc'))
add(845, 'Impressos: botões com a largura do nome, à direita', 'No celular, Reserva e Importar ocupam a largura toda, cada um com metade da tela (a regra antiga de mesma largura). Proposta: cada um da largura do nome, encostados à direita, como nas outras telas (regra de 06/12).',
    HN(845, 'imp', 'Impressos'))
add(846, 'Janela do documento: o grupo sem caixa', 'O "Formulários · Mover para Regulatórios" fica numa caixa com borda no alto da janela. Proposta: a mesma linha, sem a caixa.',
    HN(846, 'gvDoc', 'janela do documento'), N(846, 'gvDoc', 'janela do documento', 'pc'))
add(847, 'Últimas entregas e limpezas em linhas, sem caixa', 'A lista das últimas entregas (e das últimas limpezas da caixa d’água) fica dentro de uma caixa com borda. Proposta: linhas com divisória fina, como as listas das janelas que você aprovou no ITEM 838.',
    HN(847, 'gvDoc', 'janela do documento'), HN(847, 'gvCaixa', 'janela da caixa d’água'))
add(848, 'Nomes dos campos das janelas numa linha só', 'Nas janelas, "Último preenchimento" e "Preenchimento prévio" quebram em 2 linhas porque a coluna dos nomes é estreita. Proposta: a coluna dos nomes cresce até o nome mais comprido (no máximo quase metade da janela). Vale para todas as janelas laterais.',
    HN(848, 'gvDoc', 'janela do documento'), N(848, 'gvDoc', 'janela do documento', 'pc'))
add(849, 'Avisos azuis dos formulários sem caixa', 'Os avisos de informação dos formulários ("Último no app…", "Entregue em…", "Tudo o que mudar fica registrado…") ficam numa caixa. Proposta: só o letreiro com o ícone, sem a caixa, como o aviso vermelho do ITEM 800. Vale para todos os formulários.',
    HN(849, 'fmLancar', 'Lançar entrega'), HN(849, 'fmNovo', 'Novo documento'))
add(850, 'Aviso amarelo sem caixa', 'O aviso amarelo da janela do impresso ("Ainda sem cópia em PDF…") fica numa caixa amarela. Proposta: só o letreiro com o ícone amarelo, sem a caixa. Vale para os avisos amarelos de todo o app.',
    HN(850, 'gvImp', 'janela do impresso'))
add(851, 'Lançar entrega: "Preenchido em" no lugar de "Data do último preenchimento"', 'O nome "Data do último preenchimento" quebra em 2 linhas e empurra o campo da data para baixo, desalinhado de "Quem entregou". Proposta: "Preenchido em", o mesmo nome da coluna do Histórico; os dois campos ficam na mesma linha e altura.',
    HN(851, 'fmLancar', 'Lançar entrega'), N(851, 'fmLancar', 'Lançar entrega', 'pc'))
add(852, 'Caixa d’água: sem o "·" sobrando', 'DEFEITO: na janela da caixa d’água o texto pequeno termina com um "·" sem nada depois ("Caixa d’água ·"). Proposta: o ponto só aparece quando há o que vem depois.',
    HN(852, 'gvCaixa', 'janela da caixa d’água'))
add(853, 'Tema claro', 'As mesmas mudanças do alto da tela (841, 842 e 843) no tema claro.',
    fig(foto('claro-h-docs-pc', 'HOJE', 900), 'HOJE · Documentos, tema claro · PC', 'pc'), fig(foto('claro-a-docs-pc', 'PROPOSTA', 900), 'PROPOSTA · Documentos, tema claro · PC', 'pc'))

def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)


pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Documentos · varredura versão 2 · aprovação (ITENS 841 a 853)</title><style>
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
</style></head><body><main><h1>Documentos · varredura "sem cara de IA" (versão 2)</h1>
<p class="sub">Escolhido no questionário de 07/12, depois da v0.6.90: a área Documentos (só o lado do Cwork; nada no Vértice). Aqui está só o que ainda estava fora do padrão; o que você já aprovou (Coletas, cabeçalho, congelamento e o Almoxarifado) já vale e não volta. Fotos do app de verdade (v0.6.90, o que está no ar) com dados inventados (nomes de teste, nenhum documento de verdade); a PROPOSTA é só uma maquete por cima, <b>nada foi mudado no app</b>. A data dos campos aparece no formato do navegador de teste; no seu celular continua dia/mês/ano. Toque numa imagem para ampliar. Marque a resposta de cada item e copie as respostas no fim.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · Documentos, varredura versão 2 (ITENS 841 a 853)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
