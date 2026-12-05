# Página de aprovação do TAMANHO DA LETRA (ITENS 750 a 755). Fotos do app de verdade (cap.js e cap2.js); movimento em IMAGEM ANIMADA (WebP), nunca vídeo.
# Uso: python3 -I monta.py <pasta fotos cap.js> <pasta fotos cap2.js> <saida.html>
import base64, io, sys, html
from PIL import Image, ImageDraw, ImageFont
F, FL, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
FONTE = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
NOME = {100: 'NORMAL · 100%', 115: 'GRANDE · 115%', 130: 'MAIOR · 130%', 125: 'GRANDE · 125%', 150: 'MAIOR · 150%'}

def faixa(im, txt, larg):
    """A faixa com o nome do tamanho fica FORA da foto do app (em cima), para não parecer parte da tela."""
    im = im.convert('RGB'); im.thumbnail((larg, 4000)); w, h = im.size; fh = max(30, w // 14)
    o = Image.new('RGB', (w, h + fh), (31, 29, 24)); o.paste(im, (0, fh)); d = ImageDraw.Draw(o)
    f = ImageFont.truetype(FONTE, int(fh * .5)); tw = d.textlength(txt, font=f); d.text(((w - tw) / 2, fh * .22), txt, fill=(201, 162, 39), font=f)
    return o

def anim(arqs_txts, larg=480, ms=1500):
    fr = [faixa(Image.open(a), t, larg) for a, t in arqs_txts]
    b = io.BytesIO(); fr[0].save(b, 'WEBP', save_all=True, append_images=fr[1:], duration=ms, loop=0, quality=72, method=4)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def foto(a, larg=480, txt=None):
    im = faixa(Image.open(a), txt, larg) if txt else Image.open(a).convert('RGB')
    if not txt: im.thumbnail((larg, 4000))
    b = io.BytesIO(); im.save(b, 'WEBP', quality=78); return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()

def serie(tela, vp, modo, esc, larg=480):
    return anim([('%s/%s-%s-%s-%d.png' % (F, tela, vp, modo, x), NOME[x]) for x in esc], larg)

def fig(src, leg, cls=''):
    return '<figure class="%s"><img src="%s" alt="" onclick="amplia(this)"><small>%s</small></figure>' % (cls, src, html.escape(leg))

TELAS = [('tabela', 'Tabela (Coletas › Cadastros)'), ('ficha', 'Ficha do talhão'), ('perfil', 'Formulário (Meu perfil)'), ('mon', 'Monitoramento (Editar o pivô)')]
E1, E2 = [100, 115, 130], [100, 125, 150]

def opcao(n, tit, txt, figs):
    return '<div class="op"><div class="opn">OPÇÃO %d</div><h3>%s</h3><p>%s</p><div class="g4">%s</div></div>' % (n, html.escape(tit), html.escape(txt), figs)

# ITEM 750: como cresce
op750 = ''.join(opcao(n, t, x, ''.join(fig(serie(tl, 'cel', modo, E1), nm) for tl, nm in TELAS) +
                      ''.join(fig(serie(tl, 'pc', modo, E1, 900), nm + ' · PC', 'pc') for tl, nm in [TELAS[0], TELAS[3]]))
                for n, modo, t, x in [
    (1, 'tudo', 'Tudo cresce junto', 'A letra, os botões, os ícones e os espaços crescem juntos, como a lupa do celular. Fica tudo na mesma proporção de hoje, mas cabe menos coisa na tela: a tabela esconde as colunas da direita (arrasta para o lado) e títulos longos encurtam com "…".'),
    (2, 'letra', 'Só a letra cresce', 'Só a letra fica maior. Botões, campos, ícones e espaços ficam do tamanho de hoje (os 44 px de toque continuam). Cabe mais coisa na tela do que na OPÇÃO 1; um texto longo pode ir para uma segunda linha.')])

# ITEM 751: quanto cresce (as duas formas do ITEM 750, para comparar)
op751 = ''.join(opcao(n, t, x, ''.join(fig(serie(tl, 'cel', modo, esc), nm) for tl in ['tabela', 'mon'] for modo, nm in [('tudo', 'Tudo junto'), ('letra', 'Só a letra')]))
                for n, esc, t, x in [
    (1, E1, 'Grande 115% e Maior 130%', 'Os mesmos passos do Android (Configurações › Tamanho da fonte: Padrão, Grande, Maior). Mudança mais suave.'),
    (2, E2, 'Grande 125% e Maior 150%', 'Passos maiores, para quem enxerga bem pouco. No Maior, cabe bem menos coisa na tela.')])

# ITEM 752: onde escolher
L = lambda n, vp, leg, larg=480: fig(foto('%s/%s-%s.png' % (FL, n, vp), larg), leg, 'pc' if vp == 'pc' else '')
op752 = (opcao(1, 'Em Administração › Meu perfil', 'Um painel "Tamanho da letra" no Meu perfil, com a janela retrátil Normal, Grande, Maior. Fica junto das outras escolhas da pessoa; não ocupa lugar no alto da tela.',
               L('lugar1-fechado', 'cel', 'Fechado') + L('lugar1-aberto', 'cel', 'Aberto') + L('lugar1-aberto', 'pc', 'PC', 900)) +
         opcao(2, 'Botão "Aa" no alto, ao lado da lua', 'Um botão "Aa" do mesmo tamanho do botão da lua (tema) e do sino, em toda tela. Toque abre a mesma janela retrátil. Mais rápido de achar; mais um botão no alto.',
               L('lugar2-fechado', 'cel', 'Fechado') + L('lugar2-aberto', 'cel', 'Aberto') + L('lugar2-aberto', 'pc', 'PC', 900)) +
         opcao(3, 'Os dois', 'O botão "Aa" no alto e o painel no Meu perfil, os dois mudando a mesma escolha.', ''))

# ITEM 753: o Monitoramento segue junto
f753 = ''.join(fig(serie('mon', 'cel', m, E1), nm) for m, nm in [('tudo', 'Tudo junto'), ('letra', 'Só a letra')])

# ITEM 754: onde a escolha fica guardada (sem foto: não aparece na tela)
op754 = (opcao(1, 'Neste aparelho', 'Cada celular ou computador guarda a sua escolha, como já acontece com o tema claro ou escuro. Não grava nada na nuvem. Quem usa o celular de outra pessoa vê o tamanho daquele celular.', '') +
         opcao(2, 'Na conta da pessoa', 'A escolha vai junto com a pessoa para qualquer aparelho em que ela entrar. Grava um campo novo no cadastro dela na nuvem; antes de publicar eu confiro se a regra do Firebase aceita (e mando o texto pronto se precisar).', ''))

ITENS = [
    (750, 'esc', 'Como o tamanho cresce', 'Escolha UMA. As imagens passam sozinhas por Normal, Grande e Maior (115% e 130%). Toque para ampliar.', op750, 2),
    (751, 'esc', 'Quanto cresce', 'Escolha UMA. Cada imagem mostra os 3 tamanhos; à esquerda o jeito "Tudo junto", à direita "Só a letra", para comparar com o que você escolher no ITEM 750.', op751, 2),
    (752, 'esc', 'Onde se escolhe o tamanho', 'Escolha UMA. O controle foi desenhado em cima do app de verdade, com as peças do próprio app, só para a foto.', op752, 3),
    (753, 'ap', 'O Monitoramento segue o mesmo tamanho', 'Dentro do Cwork, o Monitoramento usa o tamanho escolhido no Cwork, como já faz com o tema claro ou escuro. Não precisa escolher duas vezes.', '<div class="g4">' + f753 + '</div>', 0),
    (754, 'esc', 'Onde a escolha fica guardada', 'Escolha UMA.', op754, 2),
    (755, 'ap', 'O que sai na impressora não muda', 'O tamanho vale só para a tela. Etiquetas, a folha dos pontos de coleta, cadeias e outros documentos impressos continuam exatamente como hoje.', '', 0),
]

def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Nenhuma\',this)">Nenhuma</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Aprovado\',this)">Aprovado</button><button type="button" class="rp" onclick="marca(%d,\'Reprovado\',this)">Reprovado</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)

pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Tamanho da letra · aprovação</title><style>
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
</style></head><body><main><h1>Tamanho da letra no app · Cwork e Monitoramento</h1>
<p class="sub">Sua ideia anotada em 05/12: o app trava a ampliação com dois dedos, então quem enxerga pouco precisa de um ajuste de tamanho dentro do app. Fotos do app de verdade (Cwork v0.6.85 + Monitoramento v0.7.24, dados inventados); o tamanho foi aplicado só para a foto. <b>Nada mudou no app.</b> Toque numa imagem para ampliar; toque de novo (ou Esc) para fechar.</p>
<div class="ref"><b>Referências usadas:</b> Android, Configurações › Acessibilidade: tamanho da fonte Padrão 100%, Grande 115%, Maior 130%, e um ajuste separado que aumenta tudo (tamanho da exibição). W3C, regra de acessibilidade 1.4.4 (técnica G178): um controle na própria página para aumentar a letra. Apple: o app pode ter o próprio controle de tamanho da letra. No PC, o Ctrl + e o Ctrl − do navegador já funcionam hoje.</div>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · Tamanho da letra (ITENS 750 a 755)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
