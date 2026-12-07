# Página de aprovação da varredura versão 2 · Almoxarifado (ITENS 828 a 840): HOJE (v0.6.89 no ar) x PROPOSTA (maquete proposta-alm por cima), dados inventados.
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


GV = ('gvEq', 'gvEqCv', 'gvItem', 'gvSol', 'fmSaida', 'fmEnt')
def F2(arq, quem, leg, vp):
    larg = 900 if vp == 'pc' and not arq.split('-')[2].startswith(GV) else 420
    cls = 'pc' if larg == 900 else ''
    return fig(foto(arq + '-' + vp, quem, larg), quem + ' · ' + leg + (' · PC' if vp == 'pc' else ' · celular'), cls)
def H(n, cena, leg, vp='cel'): return F2('%s-h-%s' % (n, cena), 'HOJE', leg, vp)
def N(n, cena, leg, vp='cel', m='n'): return F2('%s-%s-%s' % (n, m, cena), 'PROPOSTA', leg, vp)
def HN(n, cena, leg, vp='cel'): return H(n, cena, leg, vp) + N(n, cena, leg, vp)
ITENS = []
def add(n, tit, txt, *figs): ITENS.append((n, 'ap', tit, txt, g(*figs), 0))
add(829, 'Painel: o aviso sem caixa, só o letreiro', 'O aviso "1 item tem lote vencendo… · 2 solicitações pendentes" sai da caixa com borda e fica só o letreiro com o ícone, igual ao aviso vermelho dos formulários que você aprovou no ITEM 800. Na foto do tema claro está junto com a OPÇÃO 1 do ITEM 828.',
    HN(829, 'painel', 'Painel'), HN(829, 'painel', 'Painel', 'pc'),
    fig(foto('claro-h-painel-pc', 'HOJE', 900), 'HOJE · Painel, tema claro · PC', 'pc'), fig(foto('claro-a-painel-pc', 'PROPOSTA', 900), 'PROPOSTA · Painel, tema claro (com a OPÇÃO 1 do 828) · PC', 'pc'))
add(830, 'Calibração sem as caixinhas de número', 'As 4 caixinhas do alto (vencidas, a vencer, em andamento, precisam) saem. Os números vão para o ícone de informação ao lado do nome, junto com os passos da calibração que ele já mostra. É o mesmo padrão do cabeçalho que você aprovou (ITEM 814).',
    HN(830, 'cal', 'Calibração'), N(830, 'calInfo', 'Calibração, ícone aberto'), HN(830, 'cal', 'Calibração', 'pc'))
add(831, 'Calibração com um ícone próprio (mostrador), não o "sol"', 'Hoje o ícone da Calibração é igual ao sol do botão do tema (o mesmo engano da engrenagem da Água, ITEM 794). Proposta: um mostrador com ponteiro, de medição. Muda em tudo que é de calibração: o botão Calibração em Equipamentos, a janela do equipamento, o Pedir calibração, o aviso do Painel e a tela vazia da Calibração.',
    HN(831, 'equip', 'Equipamentos'), HN(831, 'gvEq', 'janela do equipamento'), N(831, 'equip', 'Equipamentos', 'pc'))
add(832, 'Números das janelas laterais sem caixinha', 'Os 3 números do alto da janela (utilizável, mínimo, em estoque; última e próxima calibração) saem das caixinhas e ficam soltos, separados por uma linha fina. Vale para todas as janelas laterais do app que mostram números assim.',
    HN(832, 'gvItem', 'janela do material'), HN(832, 'gvItem', 'janela do material', 'pc'))
add(833, 'Linha de cima das janelas: só os botões, sem texto cortado', 'Na linha de cima da janela, o texto pequeno ("Material · código MT-006", "Equipamento · EQ-01") aparece cortado com reticências por causa dos botões. Proposta: a linha de cima fica só com o ícone e os botões, e o texto pequeno desce para a linha da situação, inteiro. Os botões continuam onde você pediu no ITEM 9. Vale para todas as janelas laterais.',
    HN(833, 'gvItem', 'janela do material'), HN(833, 'gvSol', 'janela da solicitação'), N(833, 'gvItem', 'janela do material', 'pc'))
add(834, 'Botões − e + da quantidade com a largura certa', 'DEFEITO: no formulário de saída, os botões de menos e mais ficam espremidos (mais estreitos que altos) e não seguem os outros botões só de ícone. Proposta: os dois ficam quadrados, com a altura do campo, e o campo do número encolhe para caber.',
    HN(834, 'fmSaida', 'Saída'), HN(834, 'fmSaida', 'Saída', 'pc'))
add(835, 'Campo Lote igual aos outros campos', 'Quando o material tem um lote só, o campo Lote aparece com borda tracejada e o texto quebrado em 2 linhas ("L2400 · vence / 25/06/2027 · 7"). Proposta: o campo fica igual aos outros, numa linha só, com o lote e o saldo com a unidade ("L2400 · 7 L"); a validade vai para o lado do nome do campo, como o "opcional" dos outros campos.',
    HN(835, 'fmSaida', 'Saída'), N(835, 'fmSaida', 'Saída', 'pc'))
add(836, 'Botão de confirmar dos formulários com a bolinha e o ícone', 'O Cancelar já tem a bolinha com o X avermelhado, mas o botão de confirmar ("Registrar saída", "Registrar entrada") está sem a bolinha. Proposta: ganha a bolinha dourada com o ícone de visto, como os outros botões principais. Vale para todos os formulários do app que usam esse rodapé.',
    HN(836, 'fmSaida', 'Saída'), HN(836, 'fmEnt', 'Entrada'), N(836, 'fmSaida', 'Saída', 'pc'))
add(837, 'Conversa: enviar ao lado do campo e sem os textos longos', 'Na Conversa das janelas, o botão Enviar ocupa a largura toda e há dois textos de explicação ("Nenhuma mensagem ainda. Pergunte ou combine…" e "Ninguém mais está nesta conversa… Escreva @…"). Proposta: o envio vira um botão de ícone ao lado do campo, e as explicações vão para o ícone de informação ao lado de "Conversa". Quem recebe o aviso continua aparecendo depois que a conversa tem alguém. Vale para todas as janelas que têm Conversa.',
    HN(837, 'gvEqCv', 'janela do equipamento, fim'), HN(837, 'gvEqCv', 'janela do equipamento, fim', 'pc'))
add(838, 'Listas dentro das janelas sem caixinha em cada linha', 'Os itens da solicitação e os lotes do material aparecem cada um numa caixinha com borda. Proposta: viram linhas com uma divisória fina, como as tabelas. Vale para as listas assim em todas as janelas laterais.',
    HN(838, 'gvSol', 'janela da solicitação'), N(838, 'gvItem', 'janela do material'), N(838, 'gvSol', 'janela da solicitação', 'pc'))
add(839, 'Janelinha do ícone de informação: nomes com letra maiúscula e o total com o nome certo', 'Na janelinha do ícone ao lado do nome, os nomes vinham em minúscula ("itens ativos") e o total aparecia como "Total R$ 1.070,95 em estoque". Proposta: "Itens ativos", "Pedem atenção" e "Valor em estoque R$ 1.070,95". A letra maiúscula vale para a janelinha de todas as telas.',
    HN(839, 'matInfo', 'Materiais, ícone aberto'), HN(839, 'matInfo', 'Materiais, ícone aberto', 'pc'))
add(840, 'Textos sem "(s)" e "(ns)"', 'Os textos com "item(ns)" e "equipamento(s)" passam a sair certos pelo número: "1 item", "2 itens", "3 equipamentos precisam de calibração".',
    HN(840, 'fmEnt', 'Entrada'), HN(840, 'cal', 'Calibração'))
op828 = (H(828, 'painel', 'Painel') + H(828, 'painel', 'Painel', 'pc') +
    '<div class="op" style="grid-column:1/-1">' + '<div class="opn">OPÇÃO 1</div><h3>Os números vão para o ícone de informação</h3><p>As caixinhas saem. Itens ativos, pedem atenção, calibrações e o valor em estoque ficam na janelinha do ícone ao lado do nome, como nas outras telas. As listas de baixo (Pedem atenção, Calibrações) continuam mostrando o que precisa de ação.</p><div class="g">' +
    N(828, 'painel', 'Painel', m='a') + N(828, 'painelInfo', 'Painel, ícone aberto', m='a') + N(828, 'painel', 'Painel', 'pc', 'a') + N(828, 'painelInfo', 'Painel, ícone aberto', 'pc', 'a') + '</div></div>' +
    '<div class="op" style="grid-column:1/-1"><div class="opn">OPÇÃO 2</div><h3>Os números ficam numa linha de texto, sem caixa</h3><p>As caixinhas saem e os 4 números ficam numa linha de texto logo abaixo das abas. Cada um continua levando para a lista filtrada. Cor só no que tem problema.</p><div class="g">' +
    N(828, 'painel', 'Painel', m='b') + N(828, 'painel', 'Painel', 'pc', 'b') + '</div></div>')
ITENS.insert(0, (828, 'esc', 'Painel sem as caixinhas de número', 'As 4 caixinhas grandes do alto do Painel (12 itens ativos, 5 pedem atenção, R$ 1.070,95, 3 calibrações) são as "caixinhas de número" que você não quer. Escolha para onde vão os números.', '<div class="g">' + op828 + '</div>', 2))

def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)


pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Almoxarifado · varredura versão 2 · aprovação (ITENS 828 a 840)</title><style>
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
</style></head><body><main><h1>Almoxarifado · varredura "sem cara de IA" (versão 2)</h1>
<p class="sub">Escolhido no questionário de 07/12: as outras áreas do Cwork, uma área por vez, começando pelo Almoxarifado. Aqui está só o que ainda estava fora do padrão; o que você já aprovou em Coletas (botões, relevo, X avermelhado, tabela, cabeçalho e congelamento) já vale e não volta. Fotos do app de verdade (v0.6.89, o que está no ar) com dados inventados; a PROPOSTA é só uma maquete por cima, <b>nada foi mudado no app</b>. A data dos campos aparece no formato do navegador de teste; no seu celular continua dia/mês/ano. Toque numa imagem para ampliar. Marque a resposta de cada item e copie as respostas no fim.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · Almoxarifado, varredura versão 2 (ITENS 828 a 840)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
