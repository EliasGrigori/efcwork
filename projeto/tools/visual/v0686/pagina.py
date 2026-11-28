# Página de aprovação do Vértice v0.6.86 (o Cwork segue v0.6.51) · cada arquivo mora num lugar só. Mesmo visual das páginas anteriores.
# Uso: python3 tools/visual/v0686/pagina.py tools/visual/v0686/fotos docs/aprovacao-vertice-v0.6.86-um-lugar-so.html
import base64, io, html, re, sys, os
from PIL import Image

IMG, SAIDA = sys.argv[1], sys.argv[2]
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
modelo = open(os.path.join(RAIZ, 'docs/aprovacao-efcwork-v0.6.41-vertice-nuvem.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0641-respostas'", "'vertice-v0686-respostas'").replace(
    "'Respostas EFCwork v0.6.41 + Vértice v0.6.75 · nuvem (etapa 1)'", "'Respostas Vértice v0.6.86 · cada arquivo num lugar só'")
assert 'vertice-v0686-respostas' in JS and 'num lugar só' in JS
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

P = 'sua sugestão de 28/11 12:51 e a resposta do questionário ("ao mover para documento interno, documento externo ou a pasta, ele sai de onde estava e fica só lá").'
PT = 'seu questionário de 28/11 ("Tirar da rede: sai da rede para todos").'
PROVA_HOJE = ('Teste no app de hoje (v0.6.85), o mesmo arquivo nos dois lugares:\n'
              '1) Na lista Planilhas: Planilha de teste (exemplo) · Em Documentos internos: Planilha de teste (exemplo) (o mesmo arquivo)\n'
              '2) Mandei para a lixeira pela lista Planilhas. Na nuvem ficou: lixeira\n'
              '3) No aparelho da outra pessoa, o documento interno ficou: lixeira')
PROVA_NOVA = ('Testes da v0.6.86 (nuvem de teste, dois aparelhos):\n'
              'ok  lixeira nas abas de edição não mexe na rede (o documento continua para a outra pessoa)\n'
              'ok  lixeira na rede (outra pessoa excluiu) não mexe nas abas de edição\n'
              'ok  no app de verdade: a planilha das abas foi para a lixeira; o documento da rede continua; ela nunca subiu')
its = [
  item(329, 'Planilhas, Documentos e Quadros mostram só os seus arquivos',
       ['As abas de edição (Planilhas, Documentos, Quadros) deixam de mostrar o que está na rede (Documentos internos, Documentos externos, pastas). O número ao lado de Planilhas no menu conta só o que está lá.',
        'O que hoje está nos dois lugares fica só em Documentos internos, sem perder nada (mesmo arquivo, mesmo conteúdo).'],
       [([('h-pc-4-planilhas-depois.png', 'HOJE · a planilha A já está em Documentos internos e continua em Planilhas (2)', False), ('p-pc-4-planilhas-depois.png', 'PROPOSTA · Planilhas só com a B (1)', True)], False)], P),
  item(330, 'Início › Recentes também só mostra os seus arquivos',
       ['A lista Recentes do Início segue a mesma regra: o que está na rede se abre por Documentos internos ou externos.'],
       [([('h-pc-4a-inicio-depois.png', 'HOJE · Recentes com a A (que está na rede)', False), ('p-pc-4a-inicio-depois.png', 'PROPOSTA · Recentes só com a B', True)], False)], 'decisão minha (o Início é a porta das abas de edição), para você confirmar.'),
  item(331, 'Ao mover para Documentos internos, o aviso diz de onde saiu',
       ['A janela Documento interno ganha a frase "Ao salvar, o arquivo sai das suas abas de edição e fica só em Documentos internos." Depois de salvar, o aviso diz: "… foi para Documentos internos › Fichas e custódias. Saiu de Planilhas."'],
       [([('h-pc-2-janela-mover.png', 'HOJE · a janela sem a frase', False), ('p-pc-2-janela-mover.png', 'PROPOSTA · a janela com a frase', True), ('p-pc-4-planilhas-depois.png', 'PROPOSTA · o aviso embaixo', True)], False)], P),
  item(332, 'Excluir num lugar nunca mexe no outro',
       ['Como cada arquivo mora num lugar só, a lixeira de Planilhas, Documentos e Quadros nunca chega à rede, e a lixeira da rede (você ou outra pessoa) nunca chega às suas abas de edição. Hoje a lixeira de Planilhas apaga o documento da rede para todos (prova abaixo).'],
       [], P, extra=f'<div class="lado"><div><p><b>HOJE</b></p><div class="prova">{html.escape(PROVA_HOJE)}</div></div><div><p><b>PROPOSTA</b></p><div class="prova">{html.escape(PROVA_NOVA)}</div></div></div>'),
  item(333, '"Tirar da rede" no lugar de "Tirar dos documentos internos", e pergunta antes',
       ['O botão da janela Documento interno passa a se chamar "Tirar da rede". Como some para todos, pergunta antes: "Ele volta para Planilhas como arquivo só deste aparelho. Na rede, vai para a lixeira e some para todos (o Cwork deixa de achar este documento). Na Lixeira, Restaurar devolve à rede." Voltar ou Tirar da rede (vermelho).',
        'Só o Administrador ou o Líder ★ tira da rede (os mesmos que sobem para a rede). Arquivo de Recebidos do Cwork (que nunca subiu) mostra "Tirar desta pasta" e volta sem perguntar.'],
       [([('h-pc-5a-janela-tirar.png', 'HOJE · "Tirar dos documentos internos", sem pergunta', False), ('p-pc-5a-janela-tirar.png', 'PROPOSTA · "Tirar da rede"', True), ('p-pc-5-pergunta-tirar.png', 'PROPOSTA · a pergunta', True)], False)], PT),
  item(334, 'Depois de tirar: arquivo novo nas suas abas; o da rede vai para a lixeira',
       ['Volta para Planilhas como arquivo novo, só deste aparelho (mesmo nome e conteúdo, sem pasta e sem código). O da rede vai para a lixeira e some de Documentos internos e dos Impressos do Cwork em todos os aparelhos. Na sua Lixeira ele aparece com o mesmo nome: Restaurar devolve à rede; Apagar para sempre não leva o arquivo novo.',
        'Hoje, tirar deixa o documento na rede para os outros, e quando alguém salva lá ele volta sozinho para os seus Documentos internos.'],
       [([('h-pc-6-planilhas-tirado.png', 'HOJE · voltou para Planilhas, mas continua na rede para os outros', False), ('p-pc-6-planilhas-tirado.png', 'PROPOSTA · Planilhas com o arquivo novo', True), ('p-pc-7-lixeira.png', 'PROPOSTA · a Lixeira com o da rede (e a B)', True)], False)], PT),
  item(335, 'No celular, os botões das duas janelas com a mesma largura',
       ['Achado da auditoria visual (sua regra de 11/11: lado a lado, mesma linha, altura e largura). Na janela Documento interno e nas perguntas do Vértice (como a de Tirar da rede), os botões dividem a linha por igual no celular. No PC não muda.'],
       [([('h-cel-2.png', 'HOJE · celular: larguras diferentes', False), ('p-cel-2.png', 'PROPOSTA · celular: mesma largura', True), ('p-cel-5.png', 'PROPOSTA · a pergunta (Claro)', True), ('p-cel-5-escuro.png', 'PROPOSTA · a pergunta (Escuro)', True)], True)], 'auditoria visual desta versão.'),
]
CONFERIDO = open(os.path.join(os.path.dirname(__file__), 'conferido.html'), encoding='utf-8').read()
fim = ('<div class="fim"><h2>Conferido</h2>' + CONFERIDO +
       '<h2>Depois</h2><ul><li>Com tudo aprovado, você manda "pode publicar" (só o Vértice muda; o Cwork segue v0.6.51).</li></ul>'
       '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Um lugar só</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>Vértice v0.6.86 · cada arquivo num lugar só</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>Abas de edição e rede separadas: mover tira de onde estava, excluir num lugar não mexe no outro</h1><p class="sub">Fotos do app de verdade (Cwork no modo demonstração com o Vértice dentro), com duas planilhas vazias de teste: "Planilha de teste A (exemplo)" e "B". HOJE = o que está no ar (Vértice v0.6.85). Nenhum documento seu foi usado nem inventado.</p>'
       '<ol class="como"><li>Toque numa foto para ampliar (Esc fecha).</li><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       '<p class="grupo">Onde cada arquivo aparece</p>' + ''.join(its[:3]) + '<p class="grupo">Excluir e tirar da rede</p>' + ''.join(its[3:6]) + '<p class="grupo">Auditoria visual</p>' + its[6] + fim + '</main>' + JS + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag)
print(SAIDA, len(pag) // 1024, 'KB')
