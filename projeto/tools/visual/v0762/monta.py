# Página de aprovação da Cwork v0.6.87 (ITENS 762 a 766): Resumo do envio por cima do Vértice + Nº do frasco.
# Fotos do app de verdade (t_v0687.js com TELAS; HOJE = v0.6.86 no ar, PROPOSTA = v0.6.87), dados inventados, modelo de TESTE com marca d'água.
# Uso: python3 -I monta.py <pasta fotos> <saida.html>
import base64, io, sys, html
from PIL import Image, ImageDraw, ImageFont
F, OUT = sys.argv[1:3]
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

def item(n, tipo, tit, txt, corpo, nop):
    if tipo == 'esc':
        bts = ''.join('<button type="button" onclick="marca(%d,\'OPÇÃO %d\',this)">OPÇÃO %d</button>' % (n, k, k) for k in range(1, nop + 1)) + '<button type="button" class="rp" onclick="marca(%d,\'Nenhuma\',this)">Nenhuma</button>' % n
    else:
        bts = '<button type="button" class="ap" onclick="marca(%d,\'Aprovado\',this)">Aprovado</button><button type="button" class="rp" onclick="marca(%d,\'Reprovado\',this)">Reprovado</button>' % (n, n)
    return ('<section class="it" data-n="%d"><div class="num">ITEM %d</div><h2>%s</h2><p class="ex">%s</p>%s'
            '<div class="res">%s</div><p class="esc" id="e%d"></p><textarea id="c%d" placeholder="Comentário (opcional)" oninput="mostra()"></textarea></section>') % (n, n, html.escape(tit), html.escape(txt), corpo, bts, n, n)


def cel(n, rot, cls=''):
    return fig(foto(n, rot, 420), rot + ' · celular', cls)
def pc(n, rot):
    return fig(foto(n, rot, 900), rot + ' · PC', 'pc')
H = lambda n: 'hoje/' + n
c762 = ('<div class="g4">' + fig(foto(H('v0687-kit-cel'), 'HOJE', 420), 'HOJE · o kit manda os dados e o Vértice tenta preencher') + cel('v0687-vertice-com-resumo-cel', 'PROPOSTA') + '</div><div class="g4">' + pc('v0687-vertice-com-resumo', 'PROPOSTA') + '</div>'
        '<p class="ex">A ficha do laboratório (aqui um modelo de TESTE com marca d\'água) abre no Vértice, dentro do Cwork, e o Resumo do envio fica por cima. Vale para Excel e Word (o Word já abre no Vértice desde a v0.6.149 dele). PDF continua imprimindo direto, como hoje. A remessa anota "Aberto no Vértice".</p>')
c763 = ('<div class="g4">' + fig(anim([('v0687-vertice-com-resumo-cel', '1 · abre'), ('v0687-copiado-cel', '2 · copia'), ('v0687-folha-cel', '3 · passa para a Folha'), ('v0687-recolhida-cel', '4 · recolhe')], 420, 1700), 'O movimento no celular (imagem animada)') + fig(anim([('v0687-vertice-com-resumo', '1 · abre'), ('v0687-folha', '2 · passa para a Folha'), ('v0687-recolhida', '3 · recolhe')], 900, 1700), 'O movimento no PC (imagem animada)', 'pc') + '</div>'
        '<p class="ex">Uma página por análise (Solo · SOLO COMPLETO, Folha · FOLIAR...), com a quantidade da análise, a data e a hora, a lista das amostras e o envio (laboratório, data de envio, coletor, total da remessa). Troca de página pelas setas, tocando no nome ou passando o dedo para o lado. Arrasta pelo cabeçalho (o lugar fica guardado no aparelho), o "−" recolhe, o X, o Esc e o voltar do celular fecham. Não sai na impressão. Sem O.S. Nada fica guardado.</p>')
c764 = ('<div class="g4">' + cel('v0687-copiado-cel', 'PROPOSTA') + pc('v0687-copiado', 'PROPOSTA') + '</div>'
        '<p class="ex">Cada dado tem o seu botão de copiar, um por um (nunca tudo de uma vez). Depois de copiar, o botão vira um visto por 1 segundo. Tocar no próprio valor também copia. Aí é só colar na célula da ficha.</p>')
c765 = ('<div class="g4">' + fig(foto(H('v0687-kit-cel'), 'HOJE', 420), 'HOJE · Papéis deste envio') + cel('v0687-kit-cel', 'PROPOSTA') + '</div>'
        '<p class="ex">Saem a pergunta "Como preencher: uma ficha por análise ou tudo numa só" e os campos Análise, Pontos e Observação, que só serviam para o preenchimento automático. Ficam Amostras e Caixas, que o rótulo usa, com o título "Dados do rótulo". Entra "Ver o resumo do envio", para abrir a janelinha de novo se você fechar.</p>')
c766 = ('<div class="g4">' + cel('v0687-nova-agua-cel', 'PROPOSTA') + cel('v0687-agua-cel', 'PROPOSTA') + '</div>'
        '<p class="ex">Campo "Nº do frasco" (opcional) na Nova coleta de água. Lançando vários pontos ou 2 amostras por ponto, os números seguem a ordem (20, 21... ou 20–21). Na coleta lançada, o lápis no alto corrige o número. Na janelinha, a água mostra "3 frascos" e o Nº, a data e a hora de cada um.</p>')
c767 = ('<table class="tb"><thead><tr><th>Teste</th><th>O que provava</th></tr></thead><tbody>'
        + ''.join('<tr><td>%s</td><td>%s</td></tr>' % x for x in [('t_v0633', 'pedido e resposta pela caixa de troca'), ('t_v0644', 'papéis do Vértice abrindo já preenchidos'), ('t_v0645', 'uma folha por análise e Como preencher'), ('t_v0646', 'kit da água preenchido'), ('t_v0649', 'PDF preenchido devolvido pelo Vértice'), ('t_v0653v', 'um PDF por folha do pedido'), ('t_v0681v', 'pedido numa planilha com duas abas')])
        + '</tbody></table><p class="ex">Também acertei o t_v0610 (o kit): agora ele confere só Amostras e Caixas, e aceita "Aberto no Vértice" na gaveta da remessa.</p>')
ITENS = [
    (762, 'ap', 'O papel do laboratório abre no Vértice com o Resumo do envio por cima', 'No kit, ao imprimir a ficha ou a cadeia (Excel ou Word), o Cwork abre o arquivo no Vértice sem mandar dados para preencher, e a janelinha aparece por cima.', c762, 0),
    (763, 'ap', 'A janelinha: uma página por análise, arrastar, recolher', 'Como no seu protótipo, com as cores e os botões do Cwork.', c763, 0),
    (764, 'ap', 'Um botão de copiar para cada dado', 'Pedido seu de 06/12: copiar dado por dado.', c764, 0),
    (765, 'ap', 'Kit sem o preenchimento automático', 'Fim do "Como preencher" e dos campos que só serviam para preencher.', c765, 0),
    (766, 'ap', 'Nº do frasco na coleta de água', 'Campo novo, pedido seu de 06/12.', c766, 0),
    (767, 'ap', 'Guardar 7 testes que provavam o preenchimento automático', 'Sua regra de 05/12 é consertar teste que envelhece. Estes não envelheceram: eles provavam o pedido ao Vértice e a ficha preenchida sozinha, que saem por decisão sua. Ficam guardados em tools/testes/aposentados (com a explicação), sem rodar. O fluxo novo tem o teste t_v0687 (28 conferências no PC e 28 no celular), e o kit continua no t_v0610.', c767, 0),
]
pag = '''<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Cwork v0.6.87 · aprovação</title><style>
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
.tb{width:100%;border-collapse:collapse;font-size:14px;margin:0 0 10px}.tb th,.tb td{border:1px solid var(--b);padding:8px;text-align:left;vertical-align:top}.tb th{background:var(--f)}</style></head><body><main><h1>Cwork v0.6.87 · Resumo do envio por cima do Vértice</h1>
<p class="sub">Fotos do app de verdade (HOJE = Cwork v0.6.86 no ar; PROPOSTA = v0.6.87), com dados inventados e um modelo de TESTE com marca d\'água no lugar da ficha. <b>Nada foi publicado.</b> Toque numa imagem para ampliar.</p>
<div class="ref"><b>O que depende do Vértice (zip da outra conversa):</b> hoje a planilha aberta pelo Cwork entra no "modo documento", que só deixa escrever nas células liberadas (na foto, o modelo de teste não tem nenhuma, por isso aparece "aqui é só para imprimir"). O <b>modo preencher</b> (digitar em qualquer célula, trocar de aba, imprimir, não mudar o modelo, nada fica salvo) e o fim da tela Campos do Cwork são da conversa do Vértice. A janelinha do Cwork funciona já, com o Vértice de hoje e com o de depois.</div>
''' + ''.join(item(*x) for x in ITENS) + '''
<div class="fim"><button type="button" onclick="copia()">Copiar respostas</button></div><pre id="txt"></pre></main>
<div id="zoom" onclick="this.style.display='none'"><img alt=""></div>
<script>
const R={};function marca(n,v,b){R[n]=v;b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));document.getElementById('e'+n).textContent='Sua resposta: '+v;mostra();}
function texto(){return 'Respostas · Cwork v0.6.87 (ITENS 762 a 767)\\n'+[...document.querySelectorAll('.it')].map(s=>{const n=s.dataset.n,c=document.getElementById('c'+n).value.trim();return 'ITEM '+n+': '+(R[n]||'sem resposta')+(c?' · '+c:'');}).join('\\n');}
function mostra(){document.getElementById('txt').textContent=texto();}
function copia(){const t=texto();mostra();const fb=()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');}catch(e){}a.remove();};if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>{},fb);else fb();}
function amplia(i){const z=document.getElementById('zoom');z.querySelector('img').src=i.src;z.style.display='flex';}
document.addEventListener('keydown',e=>{if(e.key==='Escape')document.getElementById('zoom').style.display='none';});mostra();
</script></body></html>'''
open(OUT, 'w').write(pag); print('página', OUT, len(pag) // 1024, 'KB')
