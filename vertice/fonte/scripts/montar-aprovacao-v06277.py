"""Vértice Docs — páginas de aprovação da v0.6.274 a v0.6.277 (quatro juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06277.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>26/12/2026 · ').replace('nada vai ao GitHub antes da sua aprovação', 'já publicada, como você pediu em 26/12'))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')

import json
N = json.load(open(os.path.join(raiz, 'numeros.json'), encoding='utf-8'))  # os números da regressão, medidos no fim
AD = lambda n, a='Antes', d='Depois': [(a, 'a-' + n), (d, 'd-' + n)]
COMUM = ('<ul><li><b>Já está no ar</b>, como você pediu em 26/12 ("Sem necessidade mais aprovação alguma"). Se reprovar algo, eu corrijo na próxima versão.</li>'
         '<li>As quatro versões (v0.6.274 a v0.6.277) foram juntas. O Cwork não mudou. <b>Nada a configurar no Firebase.</b></li></ul>')
TESTES = '<p><b>Testes das quatro juntas:</b> ' + N['texto'] + '</p>'
NUMS = lambda n: f'<div class="nums"><span>{n} itens</span></div>'
C, D = 'O que mudou', 'Defeitos que achei e consertei'
AR = '<p class="alerta">Estava assim na versão que estava no ar.</p>'

pagina('v0.6.274', 'Abrir .rtf, LibreOffice, página da web e texto (0.8.70)', NUMS(5) + COMUM
       + '<p class="alerta"><b>Não testado:</b> no Word de verdade. Conferi contra o LibreOffice, com mais de 1.700 arquivos públicos. Abra os seus arquivos Teste, que mandei junto.</p>' + TESTES,
       [
           ('V274-01', 'O .rtf abre como documento', C, '<p>Muitos sistemas de laboratório e de governo exportam laudo em .rtf. Agora ele abre com tabela, listas, foto, nota de rodapé, cabeçalho e caixa de texto.</p>', 'Está bom?', AD('rtf') + [('No celular', 'dc-rtf')]),
           ('V274-02', 'O documento do LibreOffice (.odt) abre', C, '<p>Com estilos, tabelas, fotos, caixas e fórmulas.</p><p><b>Limite:</b> gráfico, desenho livre e botão de formulário não vêm.</p>', 'Está bom?', AD('odt')),
           ('V274-03', 'Página da web, XML do Word e texto simples abrem', C, '<p>Vale para .html, .mht, .txt, o XML do Word 2003 e o .doc que por dentro é página da web (os certificados de muitos sistemas são assim).</p><p><b>Limite:</b> foto que está só na internet não é buscada.</p>', 'Está bom?', [('Certificado', 'd-web')]),
           ('V274-04', 'O .xls que por dentro é só texto abre', C, '<p>Era a sugestão que ficou da v0.6.272. O código 001 continua com os zeros, e valor em reais e data entram certos.</p>', 'Está bom?', AD('xlst')),
           ('V274-05', 'O que continua sem abrir', C, '<p>O Word 95 (e mais antigo) e arquivo cortado pela metade. O Vértice explica o que fazer. Ao salvar, sai sempre em .docx ou PDF: o Vértice não grava em .rtf nem .odt.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.274.html')

pagina('v0.6.275', 'Usar com o dedo, e arrastar a borda da tabela (0.8.71)', NUMS(7) + COMUM
       + '<p class="alerta"><b>Não testado:</b> num aparelho de verdade. Usei toques simulados no navegador, no tamanho do computador e do celular. Teste no seu computador com tela de toque.</p>' + TESTES,
       [
           ('V275-01', 'Arrastar a borda da tabela no Documento', C, '<p>Antes não dava, nem com o mouse. Agora é como no Word: chegue na borda da coluna ou da linha e arraste. Com Shift, só a coluna da esquerda muda.</p>', 'Está bom?', [('Arrastando com o mouse', 'd-guia')]),
           ('V275-02', 'A tabela pelo dedo', C, '<p>Toque na tabela: aparecem as bolinhas nas bordas. Arraste a bolinha para mudar a largura ou a altura.</p>', 'Está bom?', [('No computador com toque', 'd-alcas'), ('No celular', 'dc-alcas')]),
           ('V275-03', 'A planilha pelo dedo', C, '<p>No computador com tela de toque, a célula agora mostra as duas bolinhas para aumentar a escolha, que só o celular tinha.</p><p>Toque na letra da coluna: aparece a alça que muda a largura. No número da linha, a altura. Vale também no celular.</p>', 'Está bom?', [('Aumentando a escolha', 'd-escolha'), ('Largura da coluna', 'd-largura'), ('No celular', 'dc-largura')]),
           ('V275-04', 'No Kanban, segurar e arrastar', C, '<p>Segure o post-it um instante e arraste. Passar o dedo rápido continua rolando a tela.</p>', 'Está bom?', [('No computador', 'd-kanban'), ('No celular', 'dc-kanban')]),
           ('V275-05', 'As alças ficaram mais fáceis de pegar', C, '<p>A área que o dedo pega cresceu em formas, fotos, gráficos e post-its. O desenho da alça não mudou.</p>', 'Está bom?', []),
           ('V275-06', 'A barrinha de cima escondia o Recortar', D, AR + '<p>Em tela mais baixa, o menu do botão direito da planilha passava por baixo da barrinha, e o Recortar sumia. No celular a barrinha também saía da tela.</p>', 'De acordo?', AD('menu')),
           ('V275-07', 'Forma pequena não se movia no celular', D, AR + '<p>As alças cobriam a forma toda. Agora o meio dela arrasta. A alça de girar também ficou mais fácil de pegar.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.275.html')

pagina('v0.6.276', 'Uma semana de uso, sem perder nada (0.8.72)', NUMS(6) + COMUM
       + '<p>Montei uma semana de uso no mesmo navegador: escrever todo dia, trocar de versão no meio, ficar sem internet, cair a energia, abrir em duas abas e encher a memória. No fim, tudo o que foi escrito tinha de estar lá. No começo não estava. Agora está, no computador e no celular.</p>' + TESTES,
       [
           ('V276-01', 'Aparelho sem espaço: a mudança podia se perder', D, AR + '<p>O aviso sumia em 3 segundos e a tela ficava em "Salvando…". Se fechasse, a mudança se perdia.</p><p>Agora o aviso fica, a mudança vai para um diário de segurança e o Vértice tenta de novo sozinho.</p>', 'De acordo?', AD('cheia')),
           ('V276-02', 'Editar aqui, com o arquivo em duas abas', D, AR + '<p>Depois de "Editar aqui", a primeira aba podia voltar a editar junto, e uma das duas perdia mudanças. Agora só uma edita.</p>', 'De acordo?', []),
           ('V276-03', 'O navegador derrubava o banco e nada mais gravava', D, AR + '<p>Podia acontecer ao voltar da suspensão. Só recarregando a página voltava a gravar. Agora o Vértice abre o banco de novo sozinho.</p>', 'De acordo?', []),
           ('V276-04', 'Gravar ficou mais leve', C, '<p>A cada mudança, o Vértice lia todos os arquivos do aparelho. Com 300 arquivos, a tela prendia por até 0,09 segundo a cada célula. Agora ele mexe só no arquivo que mudou, e não prende mais.</p>', 'Está bom?', []),
           ('V276-05', 'Mais seguro na queda de energia', C, '<p>Só aparece "Salvo" quando o arquivo chegou mesmo ao disco. O Vértice também pede ao navegador para não apagar os arquivos quando faltar espaço (Chrome e Edge).</p>', 'Está bom?', []),
           ('V276-06', 'Versão nova para quem deixa o app aberto', C, '<p>O Vértice agora procura versão nova de hora em hora. Antes, só ao abrir a página.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.276.html')

pagina('v0.6.277', 'Revisão geral de defeitos, parte 3 (0.8.73)', NUMS(6) + COMUM
       + '<p>Fiz um robô que clica e digita ao acaso e confere: nada dá erro, desfazer tudo volta ao começo, refazer tudo chega ao mesmo lugar e abrir de novo mostra o mesmo. Outro robô abriu cada comando e saiu da tela sem fechar nada.</p>' + TESTES,
       [
           ('V277-01', 'O app ficava em branco', D, AR + '<p>Com o Localizar aberto no Documento, sair para outra tela deixava o app todo em branco. Só voltava recarregando.</p><p>Corrigi a causa. E, se outro erro assim acontecer um dia, o app se refaz sozinho.</p>', 'De acordo?', AD('sair')),
           ('V277-02', 'Localizar com o cabeçalho aberto derrubava o documento', D, AR + '<p>Agora ele procura no texto.</p>', 'De acordo?', AD('cab')),
           ('V277-03', 'Esc e letra perdidos com a célula aberta', D, AR + '<p>Se você clicasse num botão da faixa no meio da digitação, o Esc não cancelava e a letra seguinte sumia.</p>', 'De acordo?', []),
           ('V277-04', 'O aviso cobria o botão', D, AR + '<p>No celular, com um painel aberto, o aviso preto cobria o Refazer por 3 segundos. Agora o toque passa por ele.</p>', 'De acordo?', []),
           ('V277-05', 'Janela por cima da tela errada', D, AR + '<p>A janela aberta num arquivo podia ficar aberta por cima da tela seguinte. Agora ela fecha.</p>', 'De acordo?', []),
           ('V277-06', 'Virada do ano', C, '<p>Passei todos os testes internos com a data em 01/01/2027 e em 29/02/2028. Nenhum falhou.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.277.html')
