# Página de aprovação do EFCwork v0.6.52 (o Vértice segue v0.6.86) · @nome nas Conversas. Mesmo visual das páginas anteriores.
# Uso: python3 tools/visual/v0652/pagina.py tools/visual/v0652/fotos docs/aprovacao-efcwork-v0.6.52-arroba-nome.html
import base64, io, html, re, sys, os
from PIL import Image

IMG, SAIDA = sys.argv[1], sys.argv[2]
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
modelo = open(os.path.join(RAIZ, 'docs/aprovacao-efcwork-v0.6.41-vertice-nuvem.html'), encoding='utf-8').read()
CSS = modelo[modelo.index('<style>'):modelo.index('</style>') + 8]
JS = modelo[modelo.rindex('<script>'):modelo.rindex('</script>') + 9]
JS = JS.replace("'efcwork-v0641-respostas'", "'efcwork-v0652-respostas'").replace(
    "'Respostas EFCwork v0.6.41 + Vértice v0.6.75 · nuvem (etapa 1)'", "'Respostas EFCwork v0.6.52 · @nome nas Conversas'")
assert 'efcwork-v0652-respostas' in JS and '@nome nas Conversas' in JS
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


R = 'sua resposta de 28/11 15:3x ("@nome: sim, chama e avisa").'
RF = 'seu pedido de 28/11 15:48 ("com ícone da foto").'
AVISO = ('Aviso que chega no sino de quem foi chamado (teste, 2 pessoas chamadas, um aviso só):\n'
         'Chamaram você · Documento\n'
         'Controle de limpeza (exemplo) — Joana Silva: "Pode conferir, @Rita Alves e @Carlos Lima obrigada. Meu e-mail é joana@empresa.com"\n\n'
         'Quem já estava na conversa e não foi chamado recebe "Mensagem nova · Documento", como hoje.')
CAMADA = ('Testes (PC e celular):\n'
          'ok  Esc fecha só a lista (o detalhe continua aberto)\n'
          'ok  voltar (botão do celular) fecha só a lista\n'
          'ok  sem a lista, Esc fecha o detalhe (uma camada por vez)\n'
          'ok  e-mail (joana@empresa.com) não abre a lista')
VER = ('Testes:\n'
       'ok  Rita (sem a área Documentos) vê a conversa em que foi chamada, e não as outras\n'
       'ok  a próxima mensagem avisa Rita e Carlos ("Mensagem nova")\n'
       'ok  conta bloqueada, nome que não existe e você mesma não contam como chamada')
prova = lambda a, b: f'<div class="lado"><div><p><b>HOJE</b></p><div class="prova">{html.escape(a)}</div></div><div><p><b>PROPOSTA</b></p><div class="prova">{html.escape(b)}</div></div></div>'
its = [
  item(336, 'Escrever @ abre a lista de pessoas, com o ícone da foto',
       ['No campo da conversa, @ e as primeiras letras do nome (ou do login) abrem uma lista com até 6 pessoas, por cima do campo (no celular o teclado cobre o que fica embaixo). Cada pessoa com a foto dela; sem foto, as iniciais. Não aparecem você nem conta bloqueada.',
        'O campo passa a dizer "Escrever uma mensagem (@ chama alguém)".'],
       [([('h-pc-1-lista.png', 'HOJE · @ri não faz nada', False), ('p-pc-1-lista.png', 'PROPOSTA · a lista com a foto (Rita) e as iniciais (Ricardo)', True)], False)], R + ' A foto: ' + RF),
  item(337, 'Escolher: setas e Enter (ou Tab), ou tocar no nome',
       ['A seta anda na lista; Enter ou Tab escolhe (sem pular linha); tocar no nome também escolhe, e o cursor continua no campo. O texto fica com @login (rita.alves), como o EFClaudian guarda. A linha de baixo já mostra quem será chamado: "Avisa no sino: Carlos Lima, Rita Alves (chamado)".'],
       [([('p-pc-2-escolhido.png', 'PROPOSTA · depois de escolher', True)], False)], R),
  item(338, 'Na conversa aparece @Nome em negrito',
       ['Na mensagem enviada, @rita.alves aparece como @Rita Alves, em negrito. E-mail (joana@empresa.com) fica como texto normal.'],
       [([('p-pc-3-enviada.png', 'PROPOSTA · Claro', True), ('p-pc-3-enviada-escuro.png', 'PROPOSTA · Escuro', True)], False)], R),
  item(339, 'Quem foi chamado recebe "Chamaram você"',
       ['Um aviso no sino para quem foi chamado, com os nomes no texto. Quem foi chamado e já estava na conversa não recebe aviso repetido.'],
       [], R, extra=prova('Não existe: só quem já participa (e o responsável) recebe "Mensagem nova".', AVISO)),
  item(340, 'Quem foi chamado entra na conversa',
       ['Passa a ver aquela conversa (mesmo sem acesso à área do registro: abre só a conversa), e recebe as próximas mensagens. As outras conversas da área continuam escondidas para ele.'],
       [], R, extra=prova('Quem não é da área e não escreveu nada não vê a conversa.', VER)),
  item(341, 'Esc e o voltar do celular fecham só a lista',
       ['A lista é uma camada: Esc (ou o voltar do celular) fecha a lista e o detalhe continua aberto; o próximo Esc fecha o detalhe.'],
       [], 'sua regra de 05/11 (uma camada por vez).', extra=prova('—', CAMADA)),
  item(342, 'No celular',
       ['A lista ocupa a largura do campo, linhas de 44 px, foto um pouco maior. Claro e Escuro.'],
       [([('h-cel-1-lista.png', 'HOJE · celular', False), ('p-cel-1-lista.png', 'PROPOSTA · Claro', True), ('p-cel-1-lista-escuro.png', 'PROPOSTA · Escuro', True), ('p-cel-3-enviada.png', 'PROPOSTA · enviada', True)], True)], R),
  item(343, 'A conversa também na Tarefa',
       ['Correção do que eu disse na conversa: as Tarefas ainda NÃO tinham conversa (o "trf" da lista era Transferência, do EFClaudian). Proposta: a Conversa no fim do detalhe da tarefa, com o @nome. Quem vê: quem recebeu a tarefa, quem passou e o Administrador; avisa o responsável.',
        'Reprovado = a tarefa fica sem conversa.'],
       [([('h-pc-4-tarefa.png', 'HOJE · tarefa sem conversa', False), ('p-pc-4-tarefa.png', 'PROPOSTA · tarefa com conversa', True)], False)], 'pergunta da página da v0.6.51 (você respondeu "não entendi"; aqui está o exemplo).'),
  item(344, 'A conversa também na Análise de problema',
       ['Proposta: a Conversa no fim da análise aberta para ver (o líder e quem é da Qualidade); avisa o responsável pela resposta e quem abriu. Quem escreve a análise vê a conversa ao abrir pelo aviso do sino ou pela aba Conversas; dentro do formulário de escrever a análise ela não aparece.',
        'Reprovado = a análise fica sem conversa.'],
       [([('h-pc-5-analise.png', 'HOJE · análise sem conversa', False), ('p-pc-5-analise.png', 'PROPOSTA · análise com conversa', True)], False)], 'pergunta da página da v0.6.51.'),
]
CONFERIDO = open(os.path.join(os.path.dirname(__file__), 'conferido.html'), encoding='utf-8').read()
fim = ('<div class="fim"><h2>Conferido</h2>' + CONFERIDO +
       '<h2>Depois</h2><ul><li>Com o que for aprovado, você manda "pode publicar" (só o Cwork muda; o Vértice segue v0.6.86).</li></ul>'
       '<p class="sub">Responda cada ITEM e toque em "Copiar respostas".</p><button type="button" class="bt pr gr" data-copiar>Copiar respostas</button><p id="copiado"></p><textarea id="saida" hidden rows="8"></textarea></div>')
pag = ('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>@nome nas Conversas</title>'
       + CSS + '</head><body><div class="topo"><div class="topo-in"><b>EFCwork v0.6.52 · @nome nas Conversas</b><span id="cont"></span><span class="sp"></span><button type="button" class="bt pr" data-copiar>Copiar respostas</button></div></div><main>'
       '<h1>@nome nas Conversas: chamar alguém, com a foto, e o aviso no sino</h1><p class="sub">Fotos do app de verdade (modo demonstração, pessoas e registros de teste com "(exemplo)"; a "foto" da Rita é um desenho liso de teste, não é foto de ninguém). HOJE = o que está no ar (Cwork v0.6.51).</p>'
       '<ol class="como"><li>Toque numa foto para ampliar (Esc fecha).</li><li>Em cada ITEM, Aprovado ou Reprovado; o comentário é opcional.</li><li>No fim, "Copiar respostas" e cole na conversa.</li></ol>'
       '<p class="grupo">@nome</p>' + ''.join(its[:7]) + '<p class="grupo">Para você decidir: a conversa em mais telas</p>' + ''.join(its[7:]) + fim + '</main>' + JS + '</body></html>')
assert not re.search(r'[\U0001F300-\U0001FAFF]', pag)
open(SAIDA, 'w', encoding='utf-8').write(pag)
print(SAIDA, len(pag) // 1024, 'KB')
