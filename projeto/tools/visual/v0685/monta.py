# Página de aprovação da v0.6.85 (código do talhão livre). Uso: python3 monta.py <pasta-das-fotos> <saida.html>
import base64, io, sys, html
from PIL import Image
F, OUT = sys.argv[1], sys.argv[2]

def img(n):
    im = Image.open(F + '/' + n + '.png').convert('RGB'); im.thumbnail((780, 1700))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=82); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()

ITENS = [
    (731, 'Novo talhão aceita qualquer código', 'Não precisa começar com o prefixo de uma fazenda; aceita espaço, ponto, parênteses, barra. Exemplo: "Área velha 3.1".', '731-cadastro-livre', 'Hoje: recusa e pede o prefixo da fazenda.', 'Proposta: cadastra.'),
    (732, 'Código repetido continua recusado, mesmo escrito diferente', 'Minúscula ou espaço a mais não enganam: "tx03  (0.1)" é o mesmo que "TX03 (0.1)".', '732-repetido', 'Hoje: tira os espaços e cadastra "TX03(0.1)", quase igual ao que já existe.', 'Proposta: avisa que já existe o TX03 (0.1).'),
    (733, 'Trocar o código aceita o seu exemplo "JD0823522 (1.0)"', 'O caso do seu print. Também vale para código sem fazenda. Programações e planos de coleta vão para o código novo, com o nome inteiro.', '734-troca', 'Hoje: recusa (só letras, números, - ou _).', 'Proposta: confere e deixa trocar.'),
    (734, 'Detalhe do talhão sem fazenda', 'Quando o código não começa com o prefixo de uma fazenda, a linha Fazenda diz isso, sem erro. O rastreio da fruta fica em branco (você preenche se quiser); com o prefixo, continua sugerido como hoje.', '731-cadastro-livre', 'Hoje: não dava para cadastrar.', 'Proposta: veja a linha Fazenda, à direita.'),
    (735, 'Letras sempre maiúsculas e espaço dobrado vira um (como já era)', 'O que você escreve fica, só em maiúsculas (os outros códigos são assim e o campo já mostra maiúsculas) e sem espaço sobrando nas pontas ou dobrado no meio, que não se vê. Se preferir guardar minúsculas, reprove e diga.', None, '', ''),
    (736, 'Tamanho máximo continua 20 letras', 'É o limite de hoje, para o código caber na etiqueta e na coluna da tabela. Seu exemplo tem 15. Se precisar de mais, reprove e diga quantas.', None, '', ''),
]

def item(n, tit, txt, foto, h, p):
    fig = ''
    if foto:
        fig = ('<div class="fig"><figure><figcaption>HOJE</figcaption><img src="%s" alt="hoje" onclick="amplia(this)"><small>%s</small></figure>'
               '<figure><figcaption>PROPOSTA</figcaption><img src="%s" alt="proposta" onclick="amplia(this)"><small>%s</small></figure></div>') % (img(foto + '-hoje'), html.escape(h), img(foto + '-proposta'), html.escape(p))
    return ('<section class="it" data-n="%d"><div class="cab"><b class="num">ITEM %d</b><h2>%s</h2></div><p>%s</p>%s'
            '<div class="res"><button type="button" class="ap" onclick="marca(%d,\'Aprovado\',this)">Aprovado</button><button type="button" class="rp" onclick="marca(%d,\'Reprovado\',this)">Reprovado</button></div>'
            '<textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), fig, n, n, n)

pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cwork v0.6.85 · código do talhão livre</title><style>
:root{--f:#fbf9f4;--c:#fff;--t:#1f1d18;--s:#6b6558;--b:#e4ded1;--ok:#2e7d4f;--no:#b3261e;--o:#c9a227}
*{box-sizing:border-box}body{margin:0;background:var(--f);color:var(--t);font:16px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
main{max-width:860px;margin:0 auto;padding:20px 16px 60px}h1{font-size:22px;margin:0 0 4px}.sub{color:var(--s);margin:0 0 18px}
.it{background:var(--c);border:1px solid var(--b);border-radius:12px;padding:16px;margin:0 0 16px}.cab{display:flex;gap:12px;align-items:baseline;flex-wrap:wrap}
.num{font-size:28px;letter-spacing:.5px;color:var(--o)}h2{font-size:18px;margin:0}.it p{margin:8px 0 12px;color:var(--s)}
.fig{display:grid;grid-template-columns:1fr 1fr;gap:12px}figure{margin:0}figcaption{font-weight:700;font-size:13px;letter-spacing:.6px;margin:0 0 6px}
figure img{width:100%;border:1px solid var(--b);border-radius:8px;cursor:zoom-in;display:block}figure small{display:block;color:var(--s);margin-top:6px;font-size:13px}
.res{display:flex;gap:10px;margin:14px 0 10px}.res button{flex:1;height:44px;border-radius:8px;border:1px solid var(--b);background:var(--c);font:600 15px system-ui;cursor:pointer}
.res .on.ap{background:var(--ok);color:#fff;border-color:var(--ok)}.res .on.rp{background:var(--no);color:#fff;border-color:var(--no)}
textarea{width:100%;min-height:44px;border:1px solid var(--b);border-radius:8px;padding:10px;font:15px system-ui;background:var(--f)}
.fim{position:sticky;bottom:0;background:var(--f);padding:12px 0}.fim button{width:100%;height:48px;border:0;border-radius:8px;background:var(--o);font:700 16px system-ui;cursor:pointer}
pre{white-space:pre-wrap;background:var(--c);border:1px solid var(--b);border-radius:8px;padding:12px;font-size:13px}
#zoom{position:fixed;inset:0;background:rgba(0,0,0,.86);display:none;align-items:center;justify-content:center;padding:12px;z-index:9}#zoom img{max-width:100%;max-height:100%;border-radius:8px}
@media(max-width:560px){.fig{grid-template-columns:1fr 1fr;gap:8px}.num{font-size:24px}}
</style></head><body><main><h1>Cwork v0.6.85 · código do talhão livre</h1>
<p class="sub">Decisão sua de 05/12 ("tudo livre"): o código do talhão é livre, só não pode repetir. Fotos do app de verdade (dados inventados). Toque na foto para ampliar. Nada foi publicado: a publicação espera o revisor novo (depois de 10/12), porque mexe em dados.</p>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));mostra();}
function texto(){return 'Respostas · Cwork v0.6.85 · código do talhão livre\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).catch(fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag)
print('página', OUT, len(pag) // 1024, 'KB')
