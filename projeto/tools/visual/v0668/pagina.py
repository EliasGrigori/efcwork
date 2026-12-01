# Página de aprovação do Monitoramento v0.7.0 + Cwork v0.6.67 · A Ligação (ITENS 549 a 555).
# Uso: python3 tools/visual/v070/pagina.py /tmp/f70 docs/aprovacao-monitoramento-v0.7.0.html
import base64, io, html, re, sys, os
from PIL import Image
IMG, SAIDA = sys.argv[1], sys.argv[2]
AQUI = os.path.dirname(os.path.abspath(__file__))
modelo = open(os.path.join(AQUI, 'modelo-pagina.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0665-respostas'", "'efcwork-v0668-respostas'").replace("'Respostas EFCwork v0.6.65 · entrar na demonstração'", "'Respostas Cwork v0.6.68 · fundo da tela de entrar'")
assert 'efcwork-v0668-respostas' in JS and 'fundo da tela de entrar' in JS
CSS = CSS.replace('</style>', '@keyframes fam{from{opacity:0;transform:translate(var(--dx),var(--dy)) rotate(var(--r0))}to{opacity:.17;transform:rotate(var(--r1))}}.demo{position:relative;height:260px;border-radius:12px;background:#0b0d16;overflow:hidden;max-width:520px}.demo i{position:absolute;opacity:.17;color:#d9b46a;transform:rotate(var(--r1));animation:fam 500ms cubic-bezier(.22,1,.36,1) calc(150ms + var(--k) * 40ms) both}.demo svg{width:100%;height:100%;display:block}@media (prefers-reduced-motion:reduce){.demo i{animation:none}}.prova{font:13px/1.5 ui-monospace,Consolas,monospace;background:var(--c2);border:1px solid var(--bd);border-radius:8px;padding:10px 12px;white-space:pre-wrap;margin:0}'
  '.anim{position:relative;border:1px solid var(--bd);border-radius:var(--rs);overflow:hidden;background:var(--c2);max-width:330px}.anim img{position:absolute;inset:0;width:100%;opacity:0;transition:opacity 150ms ease-out}.anim img:first-child{position:relative}.anim img.on{opacity:1}'
  '.anims{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,330px));gap:14px;margin:8px 0 14px}.anims p{margin:0 0 4px}'
  'table.tb2{border-collapse:collapse;width:100%;font-size:14px}table.tb2 td,table.tb2 th{border-bottom:1px solid var(--bd);padding:6px 8px;text-align:left;vertical-align:top}'
  '@media (prefers-reduced-motion:reduce){.anim img{transition:none}}</style>')
def foto(nome, larg=900):
    im = Image.open(os.path.join(IMG, nome)).convert('RGB')
    if im.width > larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=80)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def fig(nome, cap, prop=True):
    a = html.escape(cap)
    return f'<figure class="{"prop" if prop else ""}"><figcaption>{a}</figcaption><button type="button" class="zoom" aria-label="Ampliar: {a}"><img src="{foto(nome, 1400 if nome.startswith(("antes-pc", "depois-pc")) else 900)}" alt="{a}"></button></figure>'
def item(n, titulo, texto, figs, ref='', extra=''):
    t = html.escape(titulo); corpo = ''.join(f'<p>{p}</p>' for p in texto)
    r = f'<p class="ref"><b>De onde vem:</b> {ref}</p>' if ref else ''
    grade = ''.join(f'<div class="lado{" par-cel" if c else ""}">' + ''.join(fig(*f) for f in grupo) + '</div>' for grupo, c in figs)
    return (f'<section class="it" data-n="{n}" data-t="{t}"><div class="seg"><div class="num">ITEM<span>{n}</span></div><div class="cab"><h3>{t}</h3>{corpo}{r}</div></div>'
            f'{extra}{grade}<div class="resp"><div class="voto"><input type="radio" id="r{n}_a" name="r{n}" value="Aprovado"><label for="r{n}_a" class="ok">Aprovado</label>'
            f'<input type="radio" id="r{n}_r" name="r{n}" value="Reprovado"><label for="r{n}_r" class="no">Reprovado</label></div>'
            f'<label class="com">Comentário (opcional)<textarea id="c{n}" rows="2"></textarea></label></div></section>')
A = lambda n, c: ('antes-' + n + '.png', 'HOJE (v0.6.67) · ' + c, False)
D = lambda n, c: ('depois-' + n + '.png', 'PROPOSTA (v0.6.68) · ' + c, True)
parpc = lambda n, a, d: ([A('pc-' + n, a), D('pc-' + n, d)], False)
par = lambda n, a, d: ([A('cel-' + n, a), D('cel-' + n, d)], True)
SV = ['<path d="M24 44V24" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" fill="none"/><path d="M24 26C24 16 17 11 8 11c0 9 6 15 16 15z" fill="currentColor"/><path d="M24 22C24 12 31 7 40 7c0 9-6 15-16 15z" fill="currentColor"/>',
  '<path d="M24 43s-13-11-13-22a13 13 0 0 1 26 0c0 11-13 22-13 22z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="24" cy="21" r="4.5" fill="none" stroke="currentColor" stroke-width="2.4"/>',
  '<path d="M24 7 6 40h36z" fill="none" stroke="currentColor" stroke-width="2.4"/>',
  '<path d="M7 31c2-10 10-16 19-16 3 0 6 1 8 3l8-2-5 6c1 2 1 4 1 6 0 8-7 13-15 13-5 0-9-2-12-5l-9 3 5-8z" fill="currentColor"/>']
POS = ['--r0:-30deg;--r1:-12deg;--dx:-24px;--dy:-18px;left:38%;top:6%;width:120px;height:120px', '--r0:22deg;--r1:8deg;--dx:24px;--dy:-12px;right:-12px;top:44%;width:110px;height:110px', '--r0:-18deg;--r1:-6deg;--dx:-18px;--dy:22px;left:44%;bottom:4%;width:96px;height:96px', '--r0:16deg;--r1:5deg;--dx:-24px;--dy:18px;left:-12px;top:34%;width:116px;height:116px']
DEMO = ('<div class="demo" id="demo" aria-hidden="true">' + ''.join('<i style="--k:' + str(k) + ';' + POS[k] + '"><svg viewBox="0 0 48 48">' + SV[k] + '</svg></i>' for k in range(4)) + '</div>'
        '<p><button type="button" class="bt" onclick="var d=document.getElementById(\'demo\');var n=d.cloneNode(true);d.replaceWith(n)">Ver o movimento de novo</button></p>')
its = [
  item(556, 'Os símbolos da família no fundo da tela de entrar',
       ['Atrás de tudo, grandes, dourados e apagados: o broto (Cwork), o pino (Monitoramento), o triângulo (Vértice) e o sabiá (Sabiá). Ficam nos espaços livres, entre a foto e a caixa e nas beiradas, sempre atrás da palavra, da foto e dos avisos.',
        'Ao abrir a tela, cada um entra girando de leve, um depois do outro (meio segundo), e para. Com "movimento reduzido" ligado no celular, aparecem já parados. Funciona no Claro e no Escuro, no PC e no celular.'],
       [parpc('claro-entrar', 'Claro', 'Claro, com os símbolos'), parpc('escuro-entrar', 'Escuro', 'Escuro, com os símbolos'), par('claro-entrar', 'celular, Claro', 'celular, Claro'), par('escuro-entrar', 'celular, Escuro', 'celular, Escuro')], 'a sua escolha de 01/12 18:08 (o efeito da opção 2, sem mudar a tela)', DEMO),
  item(557, 'A caixa de entrar não muda', ['Campos, textos, botões, cores e tamanhos da caixa continuam exatamente iguais: o teste compara o HTML da caixa com o da v0.6.67 e ele é o mesmo.'], [], 'a sua regra: "sem alterar nada do que a gente já tem hoje"'),
  item(558, 'Publicar: Cwork v0.6.68', ['Sobe só o Cwork (a raiz do efcwork). O Monitoramento continua na v0.7.0. Nenhum dado nem regra muda. Para voltar atrás, é republicar a v0.6.67.'], [], ''),
]
CONF = ('<h2>Conferido por programa</h2><ul><li>Teste novo (t_v0668): 27 conferências; na v0.6.67, 5 falhas (o resto do teste nem chegava a rodar sem os símbolos).</li>'
  '<li>Suíte do Cwork: 116 arquivos; só as 4 falhas antigas de dezembro, iguais às da v0.6.66 e v0.6.67. O teste de segurança pediu que os símbolos entrassem como texto fixo (feito); o t_v0667 passou a aceitar versões novas.</li>'
  '<li>Nos 4 jeitos (PC e celular, Claro e Escuro): sem rolagem para o lado, o toque passa direto pelos símbolos e o leitor de tela não os lê.</li></ul>'
  '<h2>O que NÃO deu para provar</h2><ul><li>Celular de verdade (usei o navegador de teste).</li></ul>')
fim = ('<div class="fim">' + CONF + '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Cwork v0.6.68 · fundo da tela de entrar</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>Cwork v0.6.68 · fundo da tela de entrar</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>Os símbolos da família no fundo da tela de entrar</h1><p class="sub">Fotos do app de verdade, no modo demonstração. HOJE = Cwork v0.6.67 no ar; PROPOSTA = v0.6.68. ITENS 556 a 558.</p>'
       '<ol class="como"><li>Toque numa foto para ampliar (Esc fecha).</li><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       + ''.join(its) + fim + '</main>' + JS + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag)
print(SAIDA, len(pag) // 1024, 'KB')
