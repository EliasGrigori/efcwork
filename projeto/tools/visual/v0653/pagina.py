# Página de aprovação do EFCwork v0.6.53 + Vértice v0.6.87 · sobras dos revisores. Mesmo visual das páginas anteriores.
# Uso: python3 tools/visual/v0653/pagina.py tools/visual/v0653/fotos docs/aprovacao-efcwork-v0.6.53-sobras.html
import base64, io, html, re, sys, os
from PIL import Image

IMG, SAIDA = sys.argv[1], sys.argv[2]
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
modelo = open(os.path.join(RAIZ, 'docs/aprovacao-efcwork-v0.6.41-vertice-nuvem.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0641-respostas'", "'efcwork-v0653-respostas'").replace(
    "'Respostas EFCwork v0.6.41 + Vértice v0.6.75 · nuvem (etapa 1)'", "'Respostas EFCwork v0.6.53 + Vértice v0.6.87 · sobras dos revisores'")
assert 'efcwork-v0653-respostas' in JS and 'sobras dos revisores' in JS
CSS = CSS.replace('</style>', '.prova{font:13px/1.5 ui-monospace,Consolas,monospace;background:var(--sf,#f4f1ea);border:1px solid var(--bd,#e3ddd0);border-radius:8px;padding:10px 12px;white-space:pre-wrap;margin:8px 0}</style>')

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
    grade = ''.join(f'<div class="lado{" cels" if c else ""}">' + ''.join(fig(*f) for f in grupo) + '</div>' for grupo, c in figs)
    return (f'<section class="it" data-n="{n}" data-t="{t}"><div class="seg"><div class="num">ITEM<span>{n}</span></div><div class="cab"><h3>{t}</h3>{corpo}{r}</div></div>'
            f'{extra}{grade}<div class="resp"><div class="voto"><input type="radio" id="r{n}_a" name="r{n}" value="Aprovado"><label for="r{n}_a" class="ok">Aprovado</label>'
            f'<input type="radio" id="r{n}_r" name="r{n}" value="Reprovado"><label for="r{n}_r" class="no">Reprovado</label></div>'
            f'<label class="com">Comentário (opcional)<textarea id="c{n}" rows="2"></textarea></label></div></section>')



E = 'sua escolha de 28/11 16:5x (questionário: corrigir as 12 sobras dos revisores).'
prova = lambda a, b: f'<div class="lado"><div><p><b>HOJE</b></p><div class="prova">{html.escape(a)}</div></div><div><p><b>PROPOSTA</b></p><div class="prova">{html.escape(b)}</div></div></div>'
its = [
  item(345, '@ com logins iguais sem acento: cada um chama a pessoa certa',
       ['Se duas pessoas têm o login igual sem o acento (ex.: "joão" e "joao", contas antigas), a lista do @ mostrava as duas como @joao, e escolher qualquer uma chamava sempre a mesma. Agora cada uma aparece com o próprio @ (@joão e @joao) e chama a pessoa certa.',
        'Pelo Cwork isso nem acontece em conta nova (o login é gravado sem acento e não pode repetir); fica para contas antigas.'],
       [([('h-pc-1-joao.png', 'HOJE · as duas com @joao', False), ('p-pc-1-joao.png', 'PROPOSTA · @joão e @joao', True)], False)], 'sobra do revisor da v0.6.52 · ' + E),
  item(346, 'Escolher um nome pela lista não passa das 1000 letras',
       ['O campo barra a digitação em 1000 letras, mas o nome escolhido pela lista entrava mesmo assim (e o Enviar recusava depois). Agora, se não couber, o texto não muda e aparece o aviso.'],
       [], 'sobra do revisor da v0.6.52 · ' + E,
       extra=prova('Texto com 995 letras + @car, escolher Carlos Lima: o texto vai para 1004 letras; o Enviar avisa "Mensagem longa demais".',
                   'O texto continua com 995 letras e aparece embaixo:\n"Não cabe: com o nome, a mensagem passaria de 1000 letras. Encurte o texto antes."')),
  item(347, 'A conversa no formulário de quem escreve a análise',
       ['Na v0.6.52 (ITEM 344) a conversa ficou na análise aberta para ver; quem escreve (o responsável) não via a conversa dentro do formulário. Agora ela aparece no fim do formulário, com o @ e o aviso no sino. Enviar uma mensagem não perde o que está escrito na análise.'],
       [([('h-pc-2-analise-form.png', 'HOJE · formulário sem conversa', False), ('p-pc-2-analise-form.png', 'PROPOSTA · conversa no fim do formulário', True)], False),
        ([('p-cel-2-analise-form.png', 'PROPOSTA · celular', True), ('p-pc-escuro-2-analise-form.png', 'PROPOSTA · Escuro', True)], True)], 'sobra do revisor da v0.6.52 (o limite ficou anotado no ITEM 344) · ' + E),
  item(348, 'Impressos: Excel a caminho do Vértice mostra "Levando"',
       ['O Excel antigo que você mandou "Levar para o Vértice" só sai da lista quando a planilha chega à nuvem do Vértice. Até lá, a coluna Guardado dizia "Cwork", como se nada tivesse acontecido. Agora diz "Levando".'],
       [([('h-pc-3-impressos-levando.png', 'HOJE · Guardado: Cwork', False), ('p-pc-3-impressos-levando.png', 'PROPOSTA · Guardado: Levando', True)], False)], 'sobra do revisor da v0.6.48 · ' + E),
  item(349, 'Gaveta do Excel "levando": aviso e "Abrir de novo no Vértice"',
       ['A gaveta avisa desde quando e para qual pasta está levando, e o que falta (abrir no Vértice, conferir e salvar). O botão deixa de dizer "Levar para o Vértice" (parecia que ia mandar de novo) e passa a dizer "Abrir de novo no Vértice" (abre a mesma planilha).'],
       [([('h-pc-4-impressos-gaveta.png', 'HOJE', False), ('p-pc-4-impressos-gaveta.png', 'PROPOSTA', True)], False),
        ([('p-cel-4-impressos-gaveta.png', 'PROPOSTA · celular', True), ('p-pc-escuro-4-impressos-gaveta.png', 'PROPOSTA · Escuro', True)], True)], 'sobra do revisor da v0.6.48 · ' + E),
  item(350, 'Reserva: dois arquivos com o mesmo nome entram os dois no ZIP',
       ['Dois PDFs do Vértice com o mesmo código, nome e versão iam para o mesmo caminho no ZIP da Reserva, e um cobria o outro. Agora o segundo ganha " (2)" no nome.'],
       [], 'sobra do revisor da v0.6.48 · ' + E,
       extra=prova('Vértice/Formulários/TST Mesmo nome (exemplo) v1.pdf  (só um dos dois fica)',
                   'Vértice/Formulários/TST Mesmo nome (exemplo) v1.pdf\nVértice/Formulários/TST Mesmo nome (exemplo) v1 (2).pdf')),
  item(351, 'Kit: papel do Vértice que foi para a lixeira deixa de sair',
       ['Com a lista do Vértice que acabou de chegar (para o Administrador e o Líder, que leem todas as pastas), o papel que não está mais lá conta como lixeira e não sai no kit.',
        'Sem internet, não dá para saber: o kit continua imprimindo o que está guardado no aparelho e avisa no alto da janela dos papéis para conferir. Para o Colaborador (que só vê algumas pastas) nada muda.'],
       [], 'sobra do revisor da v0.6.48 · ' + E,
       extra=prova('Papel do Vértice mandado para a lixeira continua aparecendo no kit e o Cwork tenta imprimir.',
                   'Com a lista: o papel sai do kit.\nSem a lista, aviso no alto da janela dos papéis:\n"A lista do Vértice não chegou agora (sem internet?). Os papéis do Vértice saem do que está guardado neste aparelho: confira se ainda valem."')),
  item(352, 'Remessa: um PDF por folha do pedido',
       ['Sua resposta: "Um por aba". Correção do que eu expliquei: no Vértice, as "folhas" do pedido são uma por análise (ex.: Folha 1 · QUÍMICA, Folha 2 · FÍSICA), todas da mesma aba com os campos. A aba com área de impressão de várias páginas já ia inteira num PDF só.',
        'Agora cada folha aberta por "Escrever nesta folha" e impressa (ou baixada) guarda o PDF dela na remessa, até 650 KB cada e no máximo 4 por papel. Imprimir a mesma folha de novo troca o PDF dela. O botão mostra o número da folha (F1, F2) e a data.'],
       [([('h-pc-remessa-gaveta-zoom.png', 'HOJE · duas folhas impressas, só 1 PDF guardado', False), ('p-pc-remessa-gaveta-zoom.png', 'PROPOSTA · F1 e F2', True)], False)], 'sobra do revisor da v0.6.49 · sua resposta de 28/11 17:0x ("Um por aba")'),
  item(353, 'Quem não lança não vê os botões dos anexos da remessa',
       ['O visitante via o botão da via assinada e do PDF preenchido, mas a regra do Firebase não deixa ele abrir o arquivo (dava erro). Pela sua regra "tela sem permissão some", os botões somem para ele; a situação do papel continua aparecendo.'],
       [], 'sobra do revisor da v0.6.49 · sua regra de 09/11',
       extra=prova('Visitante: vê o botão do PDF; ao tocar, erro de permissão.', 'Visitante: sem os botões dos anexos. Quem lança: igual a hoje.')),
  item(354, 'Remessa: recusa da nuvem que chega depois avisa',
       ['Para a tela não ficar presa sem internet, o Cwork considera gravado depois de 5 segundos. Se a nuvem recusasse depois disso, o registro sumia sem ninguém saber. Agora aparece um aviso para fazer de novo.'],
       [], 'sobra do revisor da v0.6.49 · ' + E,
       extra=prova('Recusa depois de 5 s: nenhum aviso; o registro some.', 'Recusa depois de 5 s:\n"A nuvem recusou o registro de <papel>: <motivo>. Faça de novo."')),
  item(355, 'Vértice: Ctrl+B no instante de "Tirar da rede" não devolve o documento à rede',
       ['Se o salvar forçado (Ctrl+B) caía bem no instante entre confirmar "Tirar da rede" e a troca de tela, ele regravava o documento antigo e ele voltava à rede. Agora o salvar atrasado de um documento que foi para a lixeira não tira ele de lá.'],
       [], 'sobra do revisor do Vértice v0.6.86 · ' + E,
       extra=prova('Teste com o código no ar: depois do salvar atrasado, o documento antigo volta a "rascunho" (na rede).', 'O documento antigo continua na lixeira; o novo (só deste aparelho) grava normal.')),
  item(356, 'Vértice: fora do Cwork, documento da rede não vai para a lixeira',
       ['Fora do Cwork a sincronia com a nuvem não liga, então mandar para a lixeira um documento que já subiu não chegava à rede e ele voltava sozinho. Agora o Vértice avisa e não manda (igual ao "Tirar da rede", que já era assim).'],
       [], 'sobra do revisor do Vértice v0.6.86 · ' + E,
       extra=prova('Fora do Cwork: vai para a lixeira aqui, mas continua na rede para todos e volta depois.', 'Fora do Cwork, aviso:\n"Este documento está na rede: para mandar para a lixeira, abra o Vértice pelo Cwork."\nDentro do Cwork, quem não salva (Colaborador): "Só o Administrador ou o Líder ★ manda um documento da rede para a lixeira."\nAdministrador e Líder dentro do Cwork, e arquivo que nunca subiu: igual a hoje.')),
  item(357, 'Vértice: cópia em conflito renomeada volta a aparecer no Cwork',
       ['O Cwork esconde a "cópia em conflito" (para ela não circular como vigente). Se você renomeava a cópia no Vértice para ficar com ela, ela continuava escondida no Cwork. Agora, renomear tira a marca de cópia em conflito e ela passa a ser um documento comum.'],
       [], 'sobra do revisor da v0.6.48 · ' + E,
       extra=prova('Cópia renomeada: continua fora dos Impressos e do kit.', 'Cópia renomeada: aparece nos Impressos e no kit como qualquer documento. Desfazer o nome devolve a marca.')),
]
CONFERIDO = open(os.path.join(os.path.dirname(__file__), 'conferido.html'), encoding='utf-8').read()
fim = ('<div class="fim"><h2>Conferido</h2>' + CONFERIDO +
       '<h2>Depois</h2><ul><li>Com o que for aprovado, você manda "pode publicar" (Cwork v0.6.53 e Vértice v0.6.87). O que for reprovado eu tiro antes.</li></ul>'
       '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sobras dos revisores</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>EFCwork v0.6.53 + Vértice v0.6.87 · sobras dos revisores</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>As 12 sobras dos revisores, uma por item</h1><p class="sub">Fotos do app de verdade (modo demonstração, pessoas e registros de teste com "(exemplo)"; o papel do kit é o modelo de teste com a marca d\'água). HOJE = o que está no ar (Cwork v0.6.52 e Vértice v0.6.86).</p>'
       '<ol class="como"><li>Toque numa foto para ampliar (Esc fecha).</li><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       '<p class="grupo">Conversas (v0.6.52)</p>' + ''.join(its[:3]) + '<p class="grupo">Impressos, Reserva e kit (v0.6.48)</p>' + ''.join(its[3:7]) +
       '<p class="grupo">Papéis da remessa (v0.6.49)</p>' + ''.join(its[7:10]) + '<p class="grupo">Vértice (v0.6.86 e v0.6.48)</p>' + ''.join(its[10:]) + fim + '</main>' + JS + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag)
print(SAIDA, len(pag) // 1024, 'KB')
