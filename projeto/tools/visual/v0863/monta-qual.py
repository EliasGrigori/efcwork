# Página de aprovação da varredura versão 2 · Qualidade (ITENS 863 a 875): HOJE (v0.6.92 no ar) x PROPOSTA (maquete proposta-qual por cima), dados inventados.
# Uso: python3 -I monta-qual.py <pasta fotos> <saida.html>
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
def GG(nome, quem, leg): return fig(foto(nome + '-pc', quem, 600), quem + ' · ' + leg + ' · PC')
add(863, 'Análise de problemas na tabela padrão, com as partes na aba', 'Hoje a Análise de problemas é a única tela da Qualidade em cartões, com um filtro separado em cima ("Em aberto · 2"). Proposta: a mesma tabela das outras telas (menu em cada coluna, colunas, planilha e impressora) e as partes na aba, como você aprovou na v0.6.92: Em aberto, Concluídas, Canceladas e Todos, com a bolinha vermelha onde há prazo vencido. Sai o filtro separado. Na imagem animada: toca na aba, a lista abre e escolhe Concluídas.',
    FF('863-h-anp', 'HOJE', 'Análise de problemas'), FF('863-n-anp', 'PROPOSTA', 'tabela, parte Em aberto'), AA(['863-q0', '863-q1', '863-q2'], 'abrindo e escolhendo Concluídas'),
    FF('863-h-anp', 'HOJE', 'Análise de problemas', 'pc'), FF('863-n-anp', 'PROPOSTA', 'tabela, parte Em aberto', 'pc'), AA(['863-q0', '863-q1', '863-q2'], 'abrindo e escolhendo Concluídas', 'pc'))
add(864, 'Bugs e sugestões: Em aberto e Finalizados como partes na aba', 'Hoje os finalizados (resolvidos e não procede) ficam atrás de um botão com o visto, ao lado de Colunas, e o nome da página muda para "Bugs e sugestões · Finalizados". Proposta: Em aberto e Finalizados viram partes na aba, com a mesma lista (e "Todos"); sai o botão do visto e o nome da página fica sempre "Bugs e sugestões". A coluna "Finalizado em" fica na tabela (em Em aberto ela vem vazia; você pode esconder em Colunas). Na imagem animada: toca na aba e escolhe Finalizados.',
    FF('864-h-bugs', 'HOJE', 'Bugs e sugestões'), FF('864-n-bugs', 'PROPOSTA', 'parte Em aberto'), AA(['864-q0', '864-q1', '864-q2'], 'abrindo e escolhendo Finalizados'),
    FF('864-h-bugs', 'HOJE', 'Bugs e sugestões', 'pc'), AA(['864-q0', '864-q1', '864-q2'], 'abrindo e escolhendo Finalizados', 'pc'))
add(865, 'Ícone de informação: cada número com o seu nome', 'A mesma regra do ITEM 842. Hoje aparece "Abertas de 7  5" (Não conformidades), "Em aberto de 4  2" (Análise de problemas) e "Realizado em 2026 · 2 h  1" (Treinamentos), que confundem. Proposta: um número por linha, cada um com o seu nome: Em aberto 5, Vencidas 4, Fechadas 2; Em aberto 2, Com prazo vencido 1, Total 4; Realizados em 2026 1, Horas em 2026 2 h.',
    FF('865-h-ncInfo', 'HOJE', 'Não conformidades'), FF('865-n-ncInfo', 'PROPOSTA', 'Não conformidades'), FF('865-h-anpInfo', 'HOJE', 'Análise de problemas'), FF('865-n-anpInfo', 'PROPOSTA', 'Análise de problemas'),
    FF('865-h-trInfo', 'HOJE', 'Treinamentos'), FF('865-n-trInfo', 'PROPOSTA', 'Treinamentos'))
add(866, 'Bugs e sugestões no celular: o botão com a largura do nome', 'Hoje, no celular, "Reportar ou sugerir" ocupa a linha inteira. Proposta: a largura do nome, encostado à direita, como nas outras páginas (regra de 06/12).',
    FF('866-h-bugsCab', 'HOJE', 'Bugs e sugestões'), FF('866-n-bugsCab', 'PROPOSTA', 'Bugs e sugestões'))
add(867, 'Rodapé das janelas: botões com a largura do nome', 'Hoje, na janela do apontamento com NC, os 4 botões ficam em duas linhas de metades (escolha de 14/11, antes da regra nova de 06/12); na NC da auditoria e no relato de Bugs, dois botões de metade. Proposta: cada botão com a largura do nome, na mesma altura; o principal (Resolver, Resolvido, Mudar o retorno) fica à direita. Quando não cabem numa linha, o principal desce sozinho para a de baixo, à direita. Vale também em Inspeções › Apontamentos, que usa a mesma janela.',
    FF('867-h-gvNcAp', 'HOJE', 'apontamento com NC'), FF('867-n-gvNcAp', 'PROPOSTA', 'apontamento com NC'), FF('867-h-gvBug', 'HOJE', 'relato de Bugs'), FF('867-n-gvBug', 'PROPOSTA', 'relato de Bugs'),
    GG('867-h-gvNcAp', 'HOJE', 'apontamento com NC'), GG('867-n-gvNcAp', 'PROPOSTA', 'apontamento com NC'))
add(868, 'DEFEITO: o texto pequeno da janela começa com "·"', 'Quando o texto pequeno embaixo do nome da janela não cabe ao lado dos selos e desce para a linha de baixo, ele começa com "·" (ex.: "· Setor de teste 1 · 25/11/2026"). Proposta: sem o "·" quando ele começa a linha.',
    GG('868-h-gvNcAp', 'HOJE', 'apontamento com NC'), GG('868-n-gvNcAp', 'PROPOSTA', 'apontamento com NC'), GG('868-h-gvNcAu', 'HOJE', 'NC da auditoria'), GG('868-n-gvNcAu', 'PROPOSTA', 'NC da auditoria'))
add(869, 'DEFEITO: "Registrado por" sem o nome começa com "·"', 'No treinamento que veio sem o nome de quem registrou (o que vem do Sabiá, por exemplo), a linha mostra "· 01/11/2026". Proposta: só a data, sem o "·".',
    GG('869-h-gvTreino', 'HOJE', 'treinamento'), GG('869-n-gvTreino', 'PROPOSTA', 'treinamento'))
add(870, 'DEFEITO: "Abertas (inclui as vencidas)" cortado na Folha por pessoa', 'O nome da opção não cabe e aparece "Abertas (inclui as ve…", no PC e no celular. Proposta: "Abertas e vencidas", que cabe inteiro e diz o mesmo.',
    FF('870-h-fmFolha', 'HOJE', 'Folha por pessoa'), FF('870-n-fmFolha', 'PROPOSTA', 'Folha por pessoa'), GG('870-h-fmFolha', 'HOJE', 'Folha por pessoa'), GG('870-n-fmFolha', 'PROPOSTA', 'Folha por pessoa'))
add(871, 'Análise: o quadro do problema sem caixa', 'No alto da análise, o problema (nome, descrição, origem) está dentro de uma caixa. Proposta: sem caixa, só o texto com uma linha embaixo, como o grupo do documento (ITEM 846). Vale também na análise da NC da auditoria, que usa o mesmo quadro.',
    GG('871-h-gvAnp', 'HOJE', 'análise'), GG('871-n-gvAnp', 'PROPOSTA', 'análise'))
add(872, 'Análise: Planejar, Fazer, Checar e Agir com a peça das abas', 'Hoje são 4 caixinhas, cada uma com um texto pequeno embaixo (no celular, em duas linhas de duas). Proposta: a mesma peça das abas (como Tabela | Calendário, ITEM 843), as 4 numa linha só, com a letra e o nome; o texto pequeno sai (o que cada etapa pede já aparece embaixo dela).',
    GG('872-h-gvAnp', 'HOJE', 'análise'), GG('872-n-gvAnp', 'PROPOSTA', 'análise'), FF('872-h-gvAnp', 'HOJE', 'análise'), FF('872-n-gvAnp', 'PROPOSTA', 'análise'))
add(873, 'Análise: só o que falta, em amarelo; a regra no ícone de informação', 'Hoje um parágrafo diz tudo o que a análise pede e, no fim, o que falta. Proposta: uma linha só com "Falta: ..." (em amarelo, com o alerta); o que a análise pede fica atrás do ícone de informação no fim da linha. Quando nada falta: "Análise completa."',
    GG('873-h-gvAnp', 'HOJE', 'análise'), GG('873-n-gvAnp', 'PROPOSTA', 'análise'))
add(874, 'Formulários da Qualidade: as explicações longas vão para o ícone de informação', 'A sua regra de 05/12 (nada de texto longo embaixo dos campos). Saem de baixo dos campos e vão para o ícone de informação ao lado do nome da janela: em Reportar ou sugerir ("O app anota sozinho a versão..." e "Um print da tela..."), Nova análise ("Só o responsável escreve..."), Novo treinamento ("A lista pode ficar em branco...") e Folha por pessoa ("Escolha a pessoa: entram as NCs..."). Os avisos de situação (o que falta, prazo vencido, quantas NCs vão na folha) continuam onde estão.',
    GG('874-h-fmBug', 'HOJE', 'Reportar ou sugerir'), GG('874-n-fmBug', 'PROPOSTA', 'Reportar ou sugerir'), GG('874-h-fmAnp', 'HOJE', 'Nova análise'), GG('874-n-fmAnp', 'PROPOSTA', 'Nova análise'),
    GG('874-h-fmTreino', 'HOJE', 'Novo treinamento'), GG('874-n-fmTreino', 'PROPOSTA', 'Novo treinamento'), GG('874-h-fmFolha', 'HOJE', 'Folha por pessoa'), GG('874-n-fmFolha', 'PROPOSTA', 'Folha por pessoa'))
add(875, 'Tema claro', 'As mesmas propostas no tema claro (Análise de problemas, Bugs e sugestões e a janela da análise).',
    fig(foto('claro-h-anp-pc', 'HOJE', 900), 'HOJE · Análise de problemas · tema claro · PC', 'pc'), fig(foto('claro-n-anp-pc', 'PROPOSTA', 900), 'PROPOSTA · Análise de problemas · tema claro · PC', 'pc'),
    fig(foto('claro-n-bugs-pc', 'PROPOSTA', 900), 'PROPOSTA · Bugs e sugestões · tema claro · PC', 'pc'), GG('claro-h-gvanp', 'HOJE', 'análise · tema claro'), GG('claro-n-gvanp', 'PROPOSTA', 'análise · tema claro'))

def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Passa\',this)">Passa</button><button type="button" class="rp" onclick="marca(%d,\'Não passa\',this)">Não passa</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)


pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Varredura versão 2 · Qualidade · aprovação (ITENS 863 a 875)</title><style>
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
</style></head><body><main><h1>Varredura versão 2 · Qualidade</h1>
<p class="sub">A 3ª área da varredura versão 2 (depois de Almoxarifado e Documentos): Não conformidades, Análise de problemas, Treinamentos, Conversas e Bugs e sugestões. Fotos do app de verdade (v0.6.92, o que está no ar) com dados inventados (só nomes de teste); a PROPOSTA é só uma maquete por cima, <b>nada foi mudado no app</b>. Conversas e a tabela das Não conformidades já estão no padrão e não têm item. Toque numa imagem para ampliar; as animadas repetem sozinhas. Marque a resposta de cada item e copie as respostas no fim.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · varredura versão 2 · Qualidade (ITENS 863 a 875)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
