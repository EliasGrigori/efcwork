"""Vértice Docs — páginas de aprovação da v0.6.229 (etapa 0.8.26 "Revisão geral dentro do Cwork"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06229.py <pasta com fotos/> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>23/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

A, B = 'A. O que a revisão achou e eu consertei no Vértice', 'B. Sugestão (não comecei; precisa do seu aprovado)'
D = lambda n: [('Antes', n + '-antes'), ('Depois', n + '-depois')]
RES = ('<ul><li>Ramo <code>lote08260</code>. Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. <b>Nada do Cwork mudou.</b></li>'
       '<li>A <b>v0.6.228 já está no ar</b> (commit <code>b52b8d5</code>).</li></ul>'
       '<p><b>Como revisei:</b> abri o Vértice dentro do Cwork de verdade, na demonstração dele (sem nuvem e com dados inventados), no PC, em tela baixa, no celular em pé e deitado, claro e escuro. Passei por mais de 300 comandos da Planilha, do Documento e do Quadro medindo se as janelas cabem.</p>'
       '<p><b>O que já estava certo:</b> janelas cabem na tela, nome do arquivo na aba, troca de tema pelo Cwork, pastas, envio para a nuvem (a da demonstração), segunda aba do mesmo arquivo só para ver.</p>'
       '<p class="alerta"><b>Não testado:</b> a nuvem de verdade (Firebase), um celular de verdade e o perfil comum. O Voltar foi testado pelo navegador; vale conferir no seu Android.</p>'
       '<p><b>Testes:</b> 15 conferências novas dentro do Cwork (na v0.6.228, 2 passam) e 3 de regras. <b>Regressão completa, com Documento e Quadro:</b> 1.264 regras; fidelidade 46/46; navegador 63/63, 75/75, 70/70 e 85/89 (as 4 falhas conhecidas); 191 testes de tela, com 5 falhas que não vêm desta versão: as 3 de sempre, uma que precisa de um Word de teste que não está no projeto e a medida do zoom do Quadro com o processador lento, que falha igual na v0.6.228.</p>')
pagina('v0.6.229', 'Revisão geral dentro do Cwork (0.8.26)',
       '<div class="nums"><span>6 itens</span><span>1 sugestão</span></div>' + RES,
       [
           ('V229-01', 'O que você está digitando não se perde mais ao sair', A,
            '<p><b>O defeito mais sério.</b> Na Planilha, o que estava sendo digitado numa célula sumia se você saísse sem apertar Enter: pela lista, pelo Voltar, fechando a aba do Cwork ou recarregando. No Documento, sumia o último meio segundo de texto ao sair pela lista ou pelo Voltar. No Quadro, o texto do post-it, só pelo Voltar.</p>'
            '<p>Agora fica guardado nos três. Só não entra na Planilha a conta pela metade ou com erro, e o valor que a validação da célula não aceita.</p>', 'De acordo?', [('Antes: "L-03" digitado sem Enter sumiu', 'digitar-antes'), ('Depois', 'digitar-depois')]),
           ('V229-02', 'Voltar do celular fecha a janela, em vez de sair', A,
            '<p>Com uma janela ou o menu lateral aberto, o Voltar tirava você do arquivo ou do Vértice. Agora fecha primeiro o que está por cima; o próximo Voltar sai.</p>', 'Está bom?', [('Janela aberta', 'janela-depois'), ('Voltar, antes: saiu do arquivo', 'voltar-antes'), ('Voltar, depois: só fechou a janela', 'voltar-depois')]),
           ('V229-03', 'O botão de tema funciona dentro do Cwork', A, '<p>O botão da lua não fazia nada lá dentro. Agora troca o tema do Cwork e do Vértice juntos.</p>', 'Está bom?', [('Antes: tocou na lua e nada mudou', 'tema-antes'), ('Depois', 'tema-depois')]),
           ('V229-04', 'Documento: clicar no branco da folha põe o cursor', A,
            '<p>Só dava para começar a escrever clicando bem em cima da linha. Agora vale a folha toda, como no Word, e o documento em branco já abre com o cursor (no celular não, para o teclado não subir sozinho).</p>', 'Está bom?', D('folha')),
           ('V229-05', 'Fórmula com o celular deitado', A, '<p>A ajuda da fórmula cobria todas as células e passava do alto da tela. Agora ocupa uma linha, e os botões ficam ao lado do campo.</p>', 'Está bom?', D('deitado')),
           ('V229-06', 'Pequenos acertos', A,
            '<p>"Compartilhar com o Cwork" dizia "Abra o EFCwork neste aparelho", mesmo já dentro dele: agora diz "foi para o Cwork". Os textos da barra de baixo ficaram na mesma altura. O + das abas da planilha ficou no meio da linha no celular. A ajuda de fórmula dizia "1 parte separadas".</p>', 'De acordo?', []),
           ('V229-S1', 'Três ajustes do lado do Cwork', B,
            '<p>Achei no Cwork e <b>não mexi</b>:</p><p>1. Com uma janela aberta no Vértice, a faixa das abas do Cwork deveria escurecer junto. O Vértice já avisa desde a v0.6.150, mas o Cwork ainda não usa o aviso.</p>'
            '<p>2. Com o foco na faixa das abas, o Esc sai do arquivo do Vértice, em vez de voltar para o EFCwork.</p>'
            '<p>3. Ao fechar a aba, a pergunta diz que o que está aberto "pode se perder". Com o item 01, dá para trocar por um texto mais tranquilo.</p>'
            '<p>Se aprovar, eu faço numa versão do Cwork. Antes você pausa a conversa do Cwork. Ou eu escrevo o pedido para você colar lá.</p>', 'Quer que eu faça?', []),
       ], 'aprovacao-vertice-v0.6.229.html')
