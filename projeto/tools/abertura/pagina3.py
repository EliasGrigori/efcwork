# Página de aprovação · Cwork v0.6.69 + Monitoramento v0.7.1 · a abertura aplicada nos apps (ITENS 576 a 582). Uso: python3 pagina3.py <fotos> <saida>
import sys, os, io, base64
FOT, SAIDA = sys.argv[1], sys.argv[2]
src = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'visual', 'abertura', 'pagina.py'), encoding='utf-8').read()
MODELO_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'visual', 'abertura'); src = src.replace("AQUI = os.path.dirname(os.path.abspath(__file__))", "AQUI = MODELO_DIR"); exec(src[:src.index("REPLAY = ")].replace("SAIDA = sys.argv[1]; ", "").replace("'efc-abertura-respostas'", "'efc-abertura3-respostas'").replace("'Respostas · abertura da família'", "'Respostas · Cwork v0.6.69 e Monitoramento v0.7.1 · abertura'").replace("assert 'efc-abertura-respostas' in JS", "assert 'efc-abertura3-respostas' in JS"))
exec(src[src.index("def item("):src.index("selo = lambda")])
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from abertura import html_abertura
from PIL import Image
def img(n, cap, w=300):
    im = Image.open(os.path.join(FOT, n)).convert('RGB'); im = im.resize((w, round(im.height * w / im.width))); b = io.BytesIO(); im.save(b, 'WEBP', quality=82)
    return '<figure style="margin:0"><figcaption style="font-size:13px;color:var(--tx2);margin-bottom:4px">%s</figcaption><img src="data:image/webp;base64,%s" alt="%s" style="width:%dpx;max-width:100%%;border-radius:12px;border:1px solid var(--bd)"></figure>' % (cap, base64.b64encode(b.getvalue()).decode(), cap, min(w, 220))
VIVO = lambda fim, nome, sub: '<div class="vivo" style="position:relative;width:210px;height:400px;transform:translateZ(0);overflow:hidden;border-radius:26px;border:1px solid #2a2b3b">' + html_abertura(fim, nome, sub) + '</div>'
REP = '<p style="margin:6px 0 0"><button type="button" class="bt" onclick="this.closest(\'.it\').querySelectorAll(\'.vivo\').forEach(function(d){var n=d.cloneNode(true);d.replaceWith(n)})">Ver a abertura de novo</button></p>'
V = lambda *x: '<div class="vitr">' + ''.join(x) + '</div>'
its = [
 item(576, 'Cwork: o ícone C', ['Selo azul-noite com borda e broto dourados, nos 4 tamanhos que o Android e o iPhone pedem. A versão que o Android recorta (maskable) tem o fundo cheio e o selo na zona segura.'],
      V(img('ic-antes-cw.png', 'HOJE'), img('ic-depois-cw.png', 'PROPOSTA'), img('ic-mask-cw.png', 'PROPOSTA · recortável')), 'ITEM 561'),
 item(577, 'Monitoramento: o ícone C com o pino', ['O mesmo selo, com o pino.'], V(img('ic-antes-mon.png', 'HOJE'), img('ic-depois-mon.png', 'PROPOSTA')), 'ITEM 569'),
 item(578, 'Tela do Android no azul-noite', ['O manifesto dos dois apps passa a pedir o azul-noite (#0b0d16) para a tela que o Android desenha ao abrir, com o ícone novo no meio.'], V(img('android-antes.png', 'HOJE'), img('android-depois.png', 'PROPOSTA')), 'ITEM 562 e a sua resposta "pode botar o escuro mesmo"'),
 item(579, 'Cwork: a abertura "Abrindo..." (fusão com rastro)', ['Desenhada direto na página, aparece antes de qualquer script. Os quatro símbolos giram com rastro, se fundem num clarão e o selo aparece com "EFCwork · Quality". Se o app ficar pronto antes, ela sai na hora. Abaixo, a abertura real ao vivo e quatro momentos dela no app montado.'],
      V(VIVO('broto', 'EFCwork', 'Quality')) + REP + V(img('cw-300.png', '0,3 s', 150), img('cw-700.png', '0,7 s', 150), img('cw-1400.png', '1,4 s', 150)), 'ITENS 563 e 572'),
 item(580, 'Se demorar: a linha em espiral e, depois de 4 s, o aviso', ['Passou de 1,5 s e o app ainda não abriu: a linha fina em espiral corre em volta do selo. Passou de 4 s: aparece embaixo o aviso de sempre ("Se não sair desta tela, recarregue a página; se continuar, avise o administrador"). Com movimento reduzido, só o selo parado.'],
      V(img('cw-2600.png', '2,6 s: a linha em espiral', 180)), 'ITEM 574'),
 item(581, 'Monitoramento: a mesma abertura, terminando no pino', ['Com "Monitoramento · Família EFClaudian". Sai quando o mapa está pronto, e também quando aparece "Entre no Cwork".'], V(VIVO('pino', 'Monitoramento', 'Família EFClaudian'), img('mon-1400.png', 'no app montado', 180)) + REP, 'ITEM 569'),
 item(582, 'Vértice: a nota pronta para a conversa dele · e publicar', ['A pasta NOTA-Vertice-abertura (no pacote) leva o bloco da abertura com o triângulo e "Vértice Docs", os 4 ícones e o passo a passo. Publicar: Cwork v0.6.69 (que leva junto a v0.6.68 aprovada: os símbolos no fundo da tela de entrar) e Monitoramento v0.7.1, juntos. Para voltar atrás: Cwork v0.6.67 e Monitoramento v0.7.0.'], '', 'ITEM 570'),
]
CONF = ('<h2>Conferido por programa</h2><ul><li>Cwork: teste novo t_v0669 com 13 conferências (falha na v0.6.68). Monitoramento: t_v071 com 9 (falha na v0.7.0).</li><li>Suíte do Cwork: 117 arquivos; só as 4 falhas antigas de dezembro (t_v0635f e t_v0654 oscilaram na rodada em paralelo e passaram sozinhos). Suíte do Monitoramento: 52 arquivos sem falha. Os testes do Cwork que abrem o Monitoramento (t_v0666 e t_v0667) passam com a v0.7.1.</li></ul>'
        '<h2>O que NÃO deu para provar</h2><ul><li>Celular de verdade: como o Android corta o ícone na sua tela inicial e se a tela do Android aparece no azul novo (o Android guarda a cor antiga até reinstalar o app em alguns aparelhos).</li><li>A abertura dentro do Vértice (fica com a conversa dele).</li></ul>')
fim = ('<div class="fim">' + CONF + '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Abertura nos apps · Cwork v0.6.69 e Monitoramento v0.7.1</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>Abertura nos apps</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>A abertura aplicada: Cwork v0.6.69 e Monitoramento v0.7.1</h1><p class="sub">O desenho que você aprovou (ITENS 559 a 575), agora no código dos dois apps. HOJE = Cwork v0.6.67 e Monitoramento v0.7.0 no ar. ITENS 576 a 582.</p>'
       '<ol class="como"><li>As aberturas tocam ao vivo; use "Ver a abertura de novo".</li><li>Aprovado ou Reprovado em cada ITEM; no fim, "Copiar respostas".</li></ol>'
       + ''.join(its) + fim + '</main>' + JS + '</body></html>')
open(SAIDA, 'w', encoding='utf-8').write(pag); print(SAIDA, len(pag) // 1024, 'KB')
