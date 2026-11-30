# Página de aprovação do EFCwork v0.6.66 · Monitoramento na pasta efcwork/monitoramento (Etapa 0). Mesmo visual das páginas anteriores.
# Uso: python3 tools/visual/v0666/pagina.py /tmp/f66 docs/aprovacao-efcwork-v0.6.66-monitoramento-na-pasta.html
import base64, io, html, re, sys, os
from PIL import Image
IMG, SAIDA = sys.argv[1], sys.argv[2]
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
modelo = open(os.path.join(RAIZ, 'docs/aprovacao-efcwork-v0.6.65-demonstracao.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0665-respostas'", "'efcwork-v0666-respostas'").replace(
    "'Respostas EFCwork v0.6.65 · entrar na demonstração'", "'Respostas EFCwork v0.6.66 · Monitoramento na pasta do Cwork'")
assert 'efcwork-v0666-respostas' in JS and 'na pasta do Cwork' in JS
CSS = CSS.replace('</style>', '.prova{font:13px/1.5 ui-monospace,Consolas,monospace;background:var(--c2);border:1px solid var(--bd);border-radius:8px;padding:10px 12px;white-space:pre-wrap;margin:0}'
  '.anim{position:relative;border:1px solid var(--a);border-radius:var(--rs);overflow:hidden;background:var(--c2);max-width:960px}.anim img{position:absolute;inset:0;opacity:0;transition:opacity 150ms ease-out}.anim img:first-child{position:relative}.anim img.on{opacity:1}'
  '.qs5{display:grid;grid-template-columns:repeat(5,1fr);gap:6px}.qs5 figure{border:1px solid var(--bd);border-radius:6px;overflow:hidden;background:var(--c2)}.qs5 figcaption{margin:0;padding:2px 6px;font-weight:600;font-variant-numeric:tabular-nums;border-top:1px solid var(--bd);background:var(--c)}'
  '@media(max-width:699px){.qs5{grid-template-columns:repeat(2,1fr)}}@media (prefers-reduced-motion:reduce){.anim img{transition:none}}</style>')
def foto(nome, larg=1400):
    im = Image.open(os.path.join(IMG, nome)).convert('RGB')
    if im.width > larg: im = im.resize((larg, round(im.height * larg / im.width)), Image.LANCZOS)
    b = io.BytesIO(); im.save(b, 'WEBP', quality=80)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()
def fig(nome, cap, prop=True):
    a = html.escape(cap)
    return f'<figure class="{"prop" if prop else ""}"><figcaption>{a}</figcaption><button type="button" class="zoom" aria-label="Ampliar: {a}"><img src="{foto(nome)}" alt="{a}"></button></figure>'
def item(n, titulo, texto, figs, ref='', extra=''):
    t = html.escape(titulo)
    corpo = ''.join(f'<p>{p}</p>' for p in texto)
    r = f'<p class="ref"><b>De onde vem:</b> {ref}</p>' if ref else ''
    grade = ''.join(f'<div class="lado{" par-cel" if c else ""}">' + ''.join(fig(*f) for f in grupo) + '</div>' for grupo, c in figs)
    return (f'<section class="it" data-n="{n}" data-t="{t}"><div class="seg"><div class="num">ITEM<span>{n}</span></div><div class="cab"><h3>{t}</h3>{corpo}{r}</div></div>'
            f'{extra}{grade}<div class="resp"><div class="voto"><input type="radio" id="r{n}_a" name="r{n}" value="Aprovado"><label for="r{n}_a" class="ok">Aprovado</label>'
            f'<input type="radio" id="r{n}_r" name="r{n}" value="Reprovado"><label for="r{n}_r" class="no">Reprovado</label></div>'
            f'<label class="com">Comentário (opcional)<textarea id="c{n}" rows="2"></textarea></label></div></section>')
prova = lambda a, b: f'<div class="lado"><div><p class="leg">HOJE (v0.6.65)</p><div class="prova">{html.escape(a)}</div></div><div><p class="leg">PROPOSTA (v0.6.66)</p><div class="prova">{html.escape(b)}</div></div></div>'
A = lambda n, c: ('antes-' + n + '.png', c, False)
D = lambda n, c: ('depois-' + n + '.png', c, True)
PL = 'o plano decidido com você em 30/11 (Etapa 0)'
QD = ['quadro-0040.png', 'quadro-0150.png', 'quadro-0350.png', 'quadro-0700.png', 'quadro-1500.png']
anim = ('<p class="leg">Movimento de verdade (app gravado em quadros; troca sozinho a cada 0,7 s)</p><div class="anim" data-anim>' + ''.join(f'<img src="{foto(q)}" alt="quadro {int(q[7:11])} ms"' + (' class="on"' if k == 0 else '') + '>' for k, q in enumerate(QD)) + '</div>'
        '<div class="qs5">' + ''.join(f'<figure><button type="button" class="zoom" aria-label="Ampliar quadro de {int(q[7:11])} ms"><img src="{foto(q, 700)}" alt="quadro {int(q[7:11])} ms"></button><figcaption>{int(q[7:11])} ms</figcaption></figure>' for q in QD) + '</div>')
its = [
  item(482, 'O Monitoramento v0.6.22 passa a morar na pasta efcwork/monitoramento',
       ['A versão 0.6.22 que você já aprovou (ITEM 481) vai, sem nenhuma mudança, para a pasta nova do repositório do Cwork. O endereço novo é eliasgrigori.github.io/efcwork/monitoramento/. A pasta tem manifesto, ícones e service worker próprios, como o Vértice. Quem quiser pode instalar o Monitoramento no celular por esse endereço, com o ícone dele.',
        'O repositório antigo (EliasGrigori/Monitoramento, no ar a 0.6.21) vira cópia de guarda e não é apagado. Eu não tenho permissão para enviar nada a ele: se você quiser o endereço antigo também na 0.6.22, suba o monitoramento-v0.6.22-PUBLICAR.zip lá, como estava previsto.'],
       [([D('pc-claro-janela', 'PROPOSTA · o Monitoramento aberto pelo endereço novo (PC)')], False), ([D('cel-claro-janela', 'PROPOSTA · no celular')], True)], PL + ' e o ITEM 481 aprovado'),
  item(483, 'Ícone "Monitoramento" no menu, em Apps da família',
       ['Logo abaixo do Sabiá, com o ícone do próprio app. Aparece só para o Administrador e o Líder, como os outros apps desse grupo (a sua escolha no questionário de hoje). O Colaborador não vê. Quando a atribuição "Monitoramento" for criada em Administração › Pessoas (Etapa 7), essa regra muda.'],
       [([A('pc-claro-menu', 'HOJE · menu no PC'), D('pc-claro-menu', 'PROPOSTA · Monitoramento abaixo do Sabiá')], False),
        ([A('cel-escuro-menu', 'HOJE · celular, Escuro'), D('cel-escuro-menu', 'PROPOSTA · celular, Escuro')], True),
        ([A('pc-escuro-menu', 'HOJE · PC, Escuro'), D('pc-escuro-menu', 'PROPOSTA · PC, Escuro')], False)], 'sua escolha "Só Administrador e Líder" no questionário de 30/11'),
  item(484, 'Abre numa janela com abas dentro do Cwork, com GPS e câmera liberados',
       ['Tocar no ícone abre o Monitoramento numa aba no alto, como o Vértice; a aba EFCwork volta ao Cwork sem fechar nada, e o X fecha. Esc e o voltar do celular voltam uma camada por vez, como já é com o Vértice. Ctrl + clique abre numa aba do navegador.',
        'A janela agora declara a permissão de localização (GPS) e de câmera só para o Monitoramento. Corrigindo o que eu disse no questionário: no teste, o Chrome já liberava o GPS para uma janela do mesmo endereço mesmo sem essa declaração. Ela fica como garantia explícita. No iPhone isso não foi provado.',
        'O Monitoramento continua com o tema próprio (Claro ou Escuro dele), sem seguir o do Cwork: o app não muda nesta etapa. Se quiser que ele siga o Cwork como o Vértice faz, vira uma linha do plano.'],
       [([D('pc-claro-janela', 'PROPOSTA · PC, aberto na janela com abas'), D('pc-escuro-janela', 'PROPOSTA · Cwork no Escuro, Monitoramento no tema dele')], False),
        ([D('cel-claro-janela', 'PROPOSTA · celular'), D('cel-escuro-janela', 'PROPOSTA · celular, Cwork no Escuro')], True)], 'sua escolha "Janela com abas, liberando GPS e câmera" no questionário de 30/11', extra=anim),
  item(485, 'Sem internet, o endereço do Monitoramento não mostra a tela do Cwork',
       ['O Cwork guarda a tela dele no aparelho para todos os endereços dentro de /efcwork/. Antes de o Monitoramento instalar o guardador próprio (na primeira visita), sem internet, o Cwork devolvia a tela dele no endereço do Monitoramento. Agora o Cwork deixa esse endereço passar, como já fazia com o Vértice. Cada um guarda só a própria tela e não apaga a do outro.'],
       [], PL + ' ("conferir que o service worker da pasta não briga com o do Cwork")',
       extra=prova('Sem internet, no endereço /efcwork/monitoramento/ sem ter visitado antes:\ntítulo "EFCwork" (a tela do Cwork no lugar errado).',
                   'Sem internet, sem ter visitado: o navegador diz que está sem internet (não abre o Cwork no lugar).\nSem internet, depois de visitar uma vez: abre o Monitoramento guardado.\nGuardados no aparelho: efcwork-0.6.66, monitoramento-0.6.22 e monitoramento-quadros-v1, lado a lado.')),
  item(486, 'Para você saber: os dados do Monitoramento no aparelho são os mesmos nos dois endereços',
       ['O navegador guarda os dados por site, e não por pasta. O endereço antigo (/Monitoramento/) e o novo (/efcwork/monitoramento/) são o mesmo site. Então, no mesmo celular e no mesmo navegador, os dois abrem as mesmas áreas, visitas e pontos, inclusive as áreas de teste e RU01, RU02 e RU03. Nada se perde na mudança de endereço.',
        'Cuidado enquanto os dois existirem: o endereço antigo está na 0.6.21 e o novo na 0.6.22, mexendo nos mesmos dados. Conferi que o formato dos dados não mudou entre as duas versões (a 0.6.22 só consertou o tremor do mapa). Mesmo assim, o melhor é usar só o endereço novo daqui para a frente. O ITEM 453 (nome do banco no aparelho, v0.6.23) passa a levar isto em conta.'],
       [], 'leitura do código (o banco do aparelho se chama "monitoramento" nos dois endereços)'),
]
CONF = ('<ul><li>Teste novo t_v0666: 22 de 22 conferências passaram (menu, janela, permissão, GPS dentro da janela, sem internet antes e depois de visitar, os dois caches juntos).</li>'
        '<li>Suíte inteira: 112 testes. t_v010 e t_v069 contavam 1 app no menu e passaram a contar 2 (o Sabiá e o Monitoramento). t_v034, t_v049 e t_v0654 falharam rodando em paralelo e passaram rodando sozinhos. t_v0636v segue com as 2 falhas antigas (precisa do Vértice v0.6.73 antigo, que não existe aqui).</li>'
        '<li>Medidor --estrito: 0 defeitos, igual à v0.6.65 (os mesmos 73 ajustes antigos).</li>'
        '<li>Nada foi para o Firebase. O Monitoramento abriu em demonstração, com dados inventados.</li></ul>'
        '<h2>O que NÃO deu para provar</h2><ul><li>No GitHub de verdade (https): só depois de publicar.</li><li>iPhone: GPS e câmera dentro da janela com abas.</li><li>Celular Android de verdade instalado pelo endereço novo.</li><li>GPS real e foto pela câmera de verdade.</li></ul>'
        '<h2>Olhe com atenção</h2><ul><li>O ícone do Monitoramento é escuro, ao lado do Sabiá: diga se combina no Claro.</li><li>Na janela, o Monitoramento fica no tema dele mesmo com o Cwork no Escuro (ITEM 484).</li></ul>')
fim = ('<div class="fim"><h2>Conferido</h2>' + CONF +
       '<h2>Depois</h2><ul><li>Com o que for aprovado, você manda "pode publicar": sobem a pasta efcwork/monitoramento (o app 0.6.22 sem mudança) e o Cwork v0.6.66. O que for reprovado eu tiro ou refaço antes.</li></ul>'
       '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
AN = ('<script>(function(){var r=matchMedia("(prefers-reduced-motion: reduce)").matches;document.querySelectorAll("[data-anim]").forEach(function(a){var q=a.querySelectorAll("img"),k=0;if(r)return;'
      'setInterval(function(){q[k].classList.remove("on");k=(k+1)%q.length;q[k].classList.add("on");},700);});})();</script>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>EFCwork v0.6.66 · Monitoramento na pasta</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>EFCwork v0.6.66 · Monitoramento na pasta do Cwork</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>Monitoramento dentro do Cwork, uma mudança por item</h1><p class="sub">Etapa 0 do plano de 30/11. Fotos do app de verdade no modo demonstração (nada foi para o Firebase). HOJE = Cwork v0.6.65 no ar; PROPOSTA = Cwork v0.6.66 com o Monitoramento v0.6.22 na pasta nova. O app do Monitoramento não muda. Os números dos ITENS seguem do 482, depois do último do Monitoramento (481), para os dois apps não repetirem número.</p>'
       '<ol class="como"><li>Toque numa foto para ampliar (Esc fecha).</li><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       '<p class="grupo">Na tela</p>' + ''.join(its[:3]) + '<p class="grupo">Por trás</p>' + ''.join(its[3:]) + fim + '</main>' + JS + AN + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag)
print(SAIDA, len(pag) // 1024, 'KB')
