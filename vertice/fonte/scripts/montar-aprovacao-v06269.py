"""Vértice Docs — páginas de aprovação da v0.6.266 a v0.6.269 (quatro juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06269.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}'
         '.pergunta{background:#e8f0fc;border-left:4px solid #2f6fd1;padding:8px 10px}.sug{background:#eef7ea;border-left:4px solid #3c8a3a;padding:8px 10px}'
         'table.med{border-collapse:collapse;margin:6px 0}table.med td,table.med th{border:1px solid #d5dbe3;padding:4px 8px;text-align:right}table.med td:first-child,table.med th:first-child{text-align:left}</style>')


def foto(nome):
    im = Image.open(os.path.join(raiz, 'fotos', nome + '.png')).convert('RGB')
    if im.width > 1400: im = im.resize((1400, im.height * 1400 // im.width))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def pagina(versao, subtitulo, resumo, itens, arquivo):
    partes, grupo = [], None
    for cod, titulo, g, texto, pergunta, fotos in itens:
        if g != grupo:
            partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
        figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(k)}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
        partes.append(f'''<article class="item" data-cod="{cod}" data-titulo="{html.escape(titulo)}">
  <div class="cab"><b class="cod">{cod}</b><h3>{html.escape(titulo)}</h3></div>
  <div class="txt">{texto}<p class="q">{html.escape(pergunta)}</p></div>
  {f'<div class="fotos">{figs}</div>' if fotos else ''}
  <div class="resp">
    <label class="op sim"><input type="radio" name="{cod}" value="APROVADO">Aprovado</label>
    <label class="op nao"><input type="radio" name="{cod}" value="REPROVADO">Reprovado</label>
    <textarea placeholder="Comentário (opcional)" aria-label="Comentário {cod}"></textarea>
  </div>
</article>''')
    n = len(itens)
    out = (MODELO.replace('{{ITENS}}', EXTRA + '\n'.join(partes)).replace('{{RESUMO}}', resumo).replace('{{VERSAO}}', versao)
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>26/12/2026 · ').replace('nada vai ao GitHub antes da sua aprovação', 'já publicada, com a sua autorização de 26/12'))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
COMUM = ('<ul><li><b>Já está no ar</b>, como você autorizou em 26/12. Se reprovar algo, eu corrijo na próxima versão.</li>'
         '<li>As quatro versões (v0.6.266 a v0.6.269) foram juntas. <b>Nada a configurar no Firebase. Nada do Cwork mudou.</b></li>'
         '<li>Todo aparelho precisa abrir a versão nova. O que ficar na antiga ainda conta sozinho e pode repetir número.</li></ul>'
         '<p class="alerta"><b>Não testado:</b> no Firebase de verdade, com a sua conta. Testei com dois aparelhos simulados, usando a ligação verdadeira do Cwork e as regras dele.</p>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D = 'O que mudou', 'Defeitos que achei e consertei'
AR = '<p class="alerta">Estava assim na versão que estava no ar.</p>'

pagina('v0.6.266', 'Lançamentos na nuvem e número único (0.8.62)', NUMS(5) + COMUM + TESTES,
       [
           ('V266-01', 'O registro lançado aparece nos outros aparelhos', C, '<p>Antes ele ficava só no aparelho de quem lançou. Agora vai para a nuvem, e a coluna Nuvem mostra se já foi.</p><p>Os registros que já existem sobem sozinhos quando você abrir a versão nova. Eles não aparecem nos Impressos do Cwork.</p>', 'Está bom?', AD('pasta')),
           ('V266-02', 'Um número só para todos os aparelhos', C, '<p>Quem dá o número agora é a nuvem. Se duas pessoas lançam no mesmo instante, cada uma recebe um número diferente.</p><p>Nas fotos, o computador já tinha lançado o 0001 e o 0002. Antes, o celular repetia o 0001. Agora recebe o 0003.</p><p><b>Limite:</b> se a internet cair bem na hora de gravar, um número pode ficar pulado.</p>', 'Está bom?', AD('faixa', 'Antes: 0001 de novo', 'Depois: 0003')),
           ('V266-03', 'Duas pessoas mexem no mesmo registro', C, '<p>Se uma cancela e a outra arquiva, as duas mudanças ficam. Não nasce cópia em conflito.</p>', 'De acordo?', []),
           ('V266-04', 'Texto espremido no celular', D, AR + '<p>O texto do registro lançado ficava numa coluna de uma palavra, como mostra a foto do item 2. O botão "Ver na pasta" do aviso quebrava em várias linhas.</p>', 'De acordo?', []),
           ('V266-05', 'A nuvem é conferida com menos frequência quando há muitos arquivos', C, '<p>Isso evita gastar a cota de leituras do Firebase. Com poucos itens, confere a cada 2 minutos; com muitos, até a cada 30 minutos. Ao abrir uma pasta, confere na hora.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.266.html')

pagina('v0.6.267', 'Lançar sem internet e números repetidos (0.8.63)', NUMS(2) + COMUM + TESTES,
       [
           ('V267-01', 'Lançar sem internet', C, '<p>Como você escolheu: o registro fica travado e escrito "Aguardando número". Quando a internet volta, ele recebe o número sozinho.</p><p>Enquanto espera, não dá para fazer nova revisão dele.</p>', 'Está bom?', [('A janela sem internet', 'd-semnet'), ('Na pasta, esperando', 'd-aguarda'), ('A internet voltou', 'd-numerado'), ('No celular', 'dc-aguarda')]),
           ('V267-02', 'Números repetidos de antes', C, '<p>Dois aparelhos podem ter usado o mesmo número antes desta versão. O mais novo aparece como "Número repetido".</p><p>O botão <b>Dar número novo</b> usa o próximo da nuvem e guarda o antigo no histórico. Nada muda sozinho: quem decide é você.</p>', 'Está bom?', [('Marcado na lista', 'd-repetido'), ('O botão', 'd-rep-gaveta'), ('Depois', 'd-rep-depois')]),
       ], 'aprovacao-vertice-v0.6.267.html')

pagina('v0.6.268', 'Pastas próprias em todos os aparelhos (0.8.64)', NUMS(3) + COMUM + TESTES,
       [
           ('V268-01', 'As 5 do Cwork mais as próprias', C, '<p>Treinamentos, Avaliação de Eficácia e as que você criar aparecem junto das 5 do Cwork. Só Administrador e Líder veem.</p><p><b>Limite:</b> quem só lê não vê essas pastas na tela, mas o bloqueio é do Vértice, não do Firebase. Não guarde nelas nada sigiloso.</p>', 'Está bom?', AD('pastas')),
           ('V268-02', 'Criar, renomear e arquivar valem para todos', C, '<p>A pasta criada num aparelho aparece nos outros. Se duas pessoas criam o mesmo nome ao mesmo tempo, a segunda ganha "(2)" e outra sigla.</p><p>Se alguém exclui uma pasta vazia e outra pessoa lança nela no mesmo momento, a pasta volta, para não perder o registro.</p>', 'Está bom?', [('A pasta Calibração, no outro aparelho', 'd-outro')]),
           ('V268-03', 'Lançamento na pasta própria', C, '<p>Numera e sobe do mesmo jeito que nas pastas do Cwork.</p>', 'Está bom?', [('No computador', 'd-tre'), ('No celular', 'dc-tre')]),
       ], 'aprovacao-vertice-v0.6.268.html')

pagina('v0.6.269', 'Validade e avisos na nuvem (0.8.65)', NUMS(2) + COMUM + TESTES,
       [
           ('V269-01', 'O "Entendi" do aviso vale para a sua conta', C, '<p>Você clica em Entendi no computador, e o aviso daquele documento não volta no celular. Cada pessoa tem o seu.</p><p><b>Limite:</b> para quem só lê, continua valendo só no aparelho.</p>', 'Está bom?', [('O aviso', 'd-aviso')]),
           ('V269-02', 'PDF igual virava cópia em conflito', D, AR + '<p>Se dois aparelhos mudavam os dados do mesmo PDF (o nome ou a validade, por exemplo), nascia uma cópia. Agora vale a mudança mais nova.</p><p><b>Limite:</b> se os dois renovam o mesmo documento ao mesmo tempo, com arquivos diferentes, os dois ficam guardados.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.269.html')
