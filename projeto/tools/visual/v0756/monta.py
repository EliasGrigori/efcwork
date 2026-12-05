# Página de aprovação da Cwork v0.6.86 (ITENS 756 a 761): sequência de 05/12. Fotos do app de verdade (cap.js: HOJE = no ar, PROPOSTA = nova).
# Uso: python3 -I monta.py <pasta fotos> <rapidez antes.json> <rapidez nova.json> <saida.html>
import base64, io, sys, html, json
from PIL import Image, ImageDraw, ImageFont
F, RA, RN, OUT = sys.argv[1:5]
FONTE = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

def faixa(im, txt, larg):
    im = im.convert('RGB'); im.thumbnail((larg, 4000)); w, h = im.size; fh = max(30, w // 14)
    o = Image.new('RGB', (w, h + fh), (31, 29, 24)); o.paste(im, (0, fh)); d = ImageDraw.Draw(o)
    f = ImageFont.truetype(FONTE, int(fh * .5)); tw = d.textlength(txt, font=f); d.text(((w - tw) / 2, fh * .22), txt, fill=(201, 162, 39), font=f)
    return o
def foto(nome, txt, larg=480):
    im = faixa(Image.open('%s/%s.png' % (F, nome)), txt, larg); b = io.BytesIO(); im.save(b, 'WEBP', quality=80)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def anim(pares, larg=480, ms=1600):
    fr = [faixa(Image.open('%s/%s.png' % (F, n)), t, larg) for n, t in pares]; W = max(x.size[0] for x in fr); H = max(x.size[1] for x in fr)
    fr = [(lambda c: (c.paste(x, (0, 0)), c)[1])(Image.new('RGB', (W, H), (251, 249, 244))) for x in fr]
    b = io.BytesIO(); fr[0].save(b, 'WEBP', save_all=True, append_images=fr[1:], duration=ms, loop=0, quality=75, method=4)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def fig(src, leg, cls=''):
    return '<figure class="%s"><img src="%s" alt="" onclick="amplia(this)"><small>%s</small></figure>' % (cls, src, html.escape(leg))
def par(n, leg, larg=480, cls=''):
    return fig(foto('hoje-' + n, 'HOJE', larg), 'HOJE · ' + leg, cls) + fig(foto('nova-' + n, 'PROPOSTA', larg), 'PROPOSTA · ' + leg, cls)

def ms(arq, nome, lento):
    d = json.load(open(arq)); x = [a for a in d['acoes'] if a['nome'] == nome and a['lento'] == lento][0]; return x['mediana']
lin = ''
for nome, rot in [('abrir a ficha de uma programação', 'Abrir a ficha de uma programação'), ('abrir o formulário "Coletado"', 'Abrir o formulário Coletado'), ('abrir Coletas › Programação (600)', 'Abrir Coletas › Programação (a lista)'), ('abrir Coletas › Amostras (1.500)', 'Abrir Coletas › Amostras (a lista)'), ('abrir a ficha de uma amostra', 'Abrir a ficha de uma amostra')]:
    lin += '<tr><td>%s</td><td>%s ms</td><td><b>%s ms</b></td></tr>' % (html.escape(rot), round(ms(RA, nome, 4)), round(ms(RN, nome, 4)))
tab = '<table class="tb"><thead><tr><th>Celular 4 vezes mais lento (meta das duas primeiras: 300 ms)</th><th>HOJE</th><th>PROPOSTA</th></tr></thead><tbody>' + lin + '</tbody></table>'

c756 = ('<div class="g4">' + par('caixa-cel', 'Coletas › Água, a caixa do rodízio') + par('projeto-cel', 'o projeto aberto (calendário)') + '</div>'
        '<p class="ex">O caso montado igual ao seu: rodízio quinzenal às terças, coleta feita na terça 01/12 e uma remarcação antiga que contava de 15 em 15 dias. '
        'HOJE a próxima sai na quinta 17/12; na PROPOSTA, na terça 15/12, e as seguintes 29/12, 12/01... sempre terça. O dia 2 em verde é a coleta de 01/12, que já tinha ficado ligada à data antiga: o passado fica como estava.</p>'
        '<div class="g4">' + par('projeto-pc', 'no PC', 900, 'pc') + '</div>')
c757 = '<div class="g4">' + par('remarcar-cel', 'Remarcar a coleta') + '</div>'
c758 = '<div class="g4">' + par('dialista-cel', 'Editar projeto › Dia') + '</div>'
c759 = ('<table class="tb"><thead><tr><th></th><th>Texto</th></tr></thead><tbody>'
        '<tr><td>HOJE</td><td>o Rateio, a Semana, o Almoxarifado do mês, os Documentos e os Apontamentos estão prontos aqui; <b>Coletas em aberto vem depois</b></td></tr>'
        '<tr><td>PROPOSTA</td><td>o Rateio, a Semana, o Almoxarifado do mês, os Documentos e os Apontamentos estão prontos aqui</td></tr></tbody></table>'
        '<p class="ex">A lista "O que vem aqui" da tela de Relatórios em construção também deixa de citar Coletas em aberto.</p>')
c760 = tab + '<p class="ex">Medido com 150 talhões, 600 programações e 1.500 amostras inventadas, no celular simulado 4 vezes mais lento (como um celular simples). Nada muda na tela: a ordem das listas é a mesma.</p>'
c761 = ('<table class="tb"><thead><tr><th>Teste</th><th>Por que falhava</th><th>Conserto</th></tr></thead><tbody>'
        '<tr><td>t_v047</td><td>contava que hoje é antes de 1º de dezembro</td><td>data fixa: 12/11/2026</td></tr>'
        '<tr><td>t_v0621</td><td>esperava "Novembro de 2026" como mês atual</td><td>data fixa: 20/11/2026</td></tr>'
        '<tr><td>t_v0624</td><td>em dezembro o sino também sugere renovar o plano de 2026 (9 avisos, não 8)</td><td>data fixa: 20/11/2026</td></tr>'
        '<tr><td>t_v0636v</td><td>precisa de uma cópia do Vértice antigo que não existe nesta máquina</td><td>as 2 provas que dependem dela são puladas, com aviso</td></tr>'
        '<tr><td>t_v067</td><td>conferia o realinho de 15 dias, que o ITEM 756 tira</td><td>confere o novo: remarcar muda só aquela data</td></tr>'
        '<tr><td>t_v0633</td><td>esperava 0,4 s fixos; com o computador carregado às vezes não dava</td><td>espera até o pedido aparecer</td></tr></tbody></table>')

ITENS = [
    (756, 'ap', 'Rodízio dos bebedouros sempre no dia do projeto', 'O calendário segue só o Dia da semana, o Repete (semanal, quinzenal, mensal...) e o "A partir de" do projeto. Coleta feita em outro dia não muda o calendário. Decisão sua (questionário): o app passa a ignorar os realinhos já gravados (nada é apagado). Se havia uma data já confirmada no calendário antigo, ela volta para a terça e pede confirmação de novo. A contagem das terças parte do "A partir de"; se a terça certa for a outra semana, mude o "A partir de" em Editar.', c756, 0),
    (757, 'ap', 'Remarcar muda só aquela data', 'Para a logística (enviar antes ou depois, transporte): a coleta remarcada vai para o dia escolhido e as próximas continuam no dia do projeto. Os botões "Mudar todas" e "Só as automáticas" saem, porque não existe mais realinhar.', c757, 0),
    (758, 'ap', 'Domingo no Dia do projeto', 'Pedido seu: de segunda a domingo. Hoje a lista vai de segunda a sábado.', c758, 0),
    (759, 'ap', 'Tirar o texto de Coletas em aberto', 'Você cancelou Relatórios › Coletas em aberto; os textos param de prometer essa aba.', c759, 0),
    (760, 'ap', 'Rapidez: ficha da programação e formulário Coletado', 'O app comparava nomes criando um "comparador de português" novo a cada comparação, e conferia as 1.500 amostras para cada uma das 600 programações. Agora usa um comparador só e lê as amostras uma vez. Vale para todas as tabelas que ordenam por nome.', c760, 0),
    (761, 'ap', 'Os 6 testes antigos consertados', 'Sua regra de 05/12: teste que envelheceu é consertado. Nada muda no app. Todos passam agora.', c761, 0),
]

def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Nenhuma\',this)">Nenhuma</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Aprovado\',this)">Aprovado</button><button type="button" class="rp" onclick="marca(%d,\'Reprovado\',this)">Reprovado</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)

pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cwork v0.6.86 · aprovação</title><style>
:root{--f:#fbf9f4;--c:#fff;--t:#1f1d18;--s:#6b6558;--b:#e4ded1;--ok:#2e7d4f;--no:#b3261e;--o:#a8841c}
*{box-sizing:border-box}body{margin:0;background:var(--f);color:var(--t);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:980px;margin:0 auto;padding:20px 14px 60px}h1{font-size:22px;margin:0 0 4px}.sub{color:var(--s);margin:0 0 8px}
.it{background:var(--c);border:1px solid var(--b);border-radius:10px;padding:16px;margin:0 0 18px}.num{font-size:30px;color:var(--o);font-weight:800;letter-spacing:.5px}h2{font-size:19px;margin:2px 0 4px}.ex{margin:0 0 12px;color:var(--s)}
.op{border-top:1px solid var(--b);padding:12px 0 4px}.opn{font-size:26px;font-weight:800;color:var(--t);letter-spacing:.5px}.op h3{margin:0 0 2px;font-size:17px}.op p{margin:0 0 10px;color:var(--s)}
.g4{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.g4 figure.pc{grid-column:span 2}
@media(max-width:700px){.g4{grid-template-columns:repeat(2,minmax(0,1fr))}}
figure{margin:0}figure img{width:100%;border:1px solid var(--b);border-radius:6px;display:block;cursor:zoom-in}figure small{display:block;color:var(--s);margin-top:4px;font-size:13px}
.res{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 6px}.res button{flex:1 1 120px;height:48px;border-radius:8px;border:1px solid var(--b);background:var(--f);font:700 16px system-ui;cursor:pointer;color:var(--t)}
.res button.on{background:var(--ok);color:#fff;border-color:var(--ok)}.res button.rp.on{background:var(--no);border-color:var(--no)}
.esc{margin:0 0 8px;font-weight:700;color:var(--ok);min-height:1.2em}
textarea{width:100%;min-height:48px;border:1px solid var(--b);border-radius:8px;padding:10px;font:15px system-ui;background:var(--f)}
.fim{position:sticky;bottom:0;background:var(--f);padding:12px 0}.fim button{width:100%;height:50px;border:0;border-radius:8px;background:var(--o);color:#fff;font:700 17px system-ui;cursor:pointer}
pre{white-space:pre-wrap;background:var(--c);border:1px solid var(--b);border-radius:8px;padding:12px;font-size:14px}
.ref{font-size:14px;color:var(--s);background:var(--c);border:1px solid var(--b);border-radius:8px;padding:10px 12px;margin:0 0 18px}.ref b{color:var(--t)}
#zoom{position:fixed;inset:0;background:rgba(0,0,0,.9);display:none;align-items:center;justify-content:center;padding:10px;z-index:9}#zoom img{max-width:100%;max-height:100%;border-radius:6px}
.tb{width:100%;border-collapse:collapse;font-size:14px;margin:0 0 10px}.tb th,.tb td{border:1px solid var(--b);padding:8px;text-align:left;vertical-align:top}.tb th{background:var(--f)}</style></head><body><main><h1>Cwork v0.6.86 · a sequência de 05/12</h1>
<p class="sub">Rodízio nas terças, texto de Coletas em aberto, rapidez e testes. Fotos do app de verdade (HOJE = Cwork v0.6.85 no ar; PROPOSTA = v0.6.86), com dados inventados. <b>Nada foi publicado.</b> O ITEM 756 mexe em datas: pela sua escolha, só vai ao ar depois do revisor novo (depois de 10/12), a menos que você diga outra coisa. Toque numa imagem para ampliar.</p>
<div class="ref"><b>Os 5 detalhes da tela de restaurar</b> (senha cinza, Continuar e Cancelar, caixinhas claras, "Baixar a lista" e "Concluir", ícone do Restaurar) <b>já estavam feitos</b>: você aprovou na v0.6.62 (ITENS 408 a 412) e o teste daquela versão passa nos 36 pontos. A linha da lista era antiga; ela sai. Nada a aprovar.</div>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · Cwork v0.6.86 (ITENS 756 a 761)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
