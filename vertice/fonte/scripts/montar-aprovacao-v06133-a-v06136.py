"""Vértice Docs — páginas de aprovação das v0.6.133 a v0.6.136 (0.7.3c, 0.7.3d, 0.7.3e e 0.7.3f), entregues juntas.
Uso: python3 scripts/montar-aprovacao-v06133-a-v06136.py <pasta-saida>
Lê os PNG que o crítico visual viu (/tmp/p133b, /tmp/p134c, /tmp/p135, /tmp/p136) e põe dentro de cada página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

SAIDA = sys.argv[1]
os.makedirs(SAIDA, exist_ok=True)
PASTAS = {'v0.6.133': '/tmp/p133b', 'v0.6.134': '/tmp/p134c', 'v0.6.135': '/tmp/p135', 'v0.6.136': '/tmp/p136'}


def foto(pasta, nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    if im.width > 1600: im = im.resize((1600, round(im.height * 1600 / im.width)))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=82, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


REGRESSAO = ('<p>Regressão completa na v0.6.136 (que já traz as três de baixo): as 32 suítes do Documento, o navegador 276/276 (console sem erros), '
             'paginação 6/6, ida e volta 55 (0 diferença), Word de fora 5/5 e as auditorias (nenhuma lente piorou). '
             'Em cada versão: os testes de regras e o teste novo no navegador.</p>')
TESTE_VERMELHO = ('<p>O teste antigo <code>imagemDoc.test.mjs</code> (da v0.6.131) diz que a imagem <b>flutuante</b> não é editável. '
                  'Desde a v0.6.133 ela é (era o pedido da 0.7.3c), então ele ficou vermelho. Pela sua regra, não mexi nele.</p>')

V = {}
# ---------------------------------------------------------------- v0.6.133
GA, GB, GC = 'A. v0.6.133 (0.7.3c): imagem flutuante, Girar, Cortar, cores e Borda', 'B. Perguntas, sugestão e crítico', 'C. Números e o que não deu para provar'
V['v0.6.133'] = dict(sub='0.7.3c: Posição, Quebra de Texto, Girar, Cortar, cores, Borda e Compactar', base='v0.6.132', itens=[
    ('V133-01', 'Quebra de Texto Automática e Posição', GA,
     '<p>Na aba <b>Formato da Imagem</b>, grupo Organizar, entraram as 7 opções do Word: Alinhado com o Texto, Quadrado, Comprimido, Através, '
     'Superior e Inferior, Atrás do Texto e Na Frente do Texto.</p><ul>'
     '<li>A imagem flutuante pode ser <b>arrastada</b> na folha, e o texto corre em volta;</li>'
     '<li><b>Posição</b> tem a galeria dos 9 lugares da página e <b>Mais Opções</b> abre a janela Layout (Posição, Quebra de Texto e Tamanho), como no Word.</li></ul>'
     '<p>Como você escolheu, Comprimido e Através contornam o retângulo da imagem (não o desenho de dentro).</p>',
     'Está bom?',
     [('Antes (v0.6.132): Formato da Imagem', 'antes-pc-claro-formato'), ('Depois: Organizar completo', 'depois-pc-claro-formato'), ('Quebra de Texto', 'depois-pc-claro-menu-quebra'),
      ('A galeria Posição', 'depois-pc-escuro-galeria-posicao'), ('Na folha: Quadrado', 'depois-pc-claro-folha-quadrado'), ('Celular', 'depois-celular-claro-formato')], ''),
    ('V133-02', 'Girar, Espelhar, Avançar e Recuar', GA,
     '<p>A imagem escolhida tem a <b>alça de girar</b> em cima (com Shift, de 15 em 15 graus). O menu <b>Girar</b> traz Girar 90° para a direita e para a esquerda, '
     'Espelhar na vertical e na horizontal. <b>Avançar</b> e <b>Recuar</b> mudam quem fica por cima quando duas se cruzam.</p>',
     'Está bom?', [('O menu Girar', 'depois-pc-claro-menu-girar'), ('Na folha: girada', 'depois-pc-escuro-folha-girada'), ('Organizar', 'depois-pc-claro-layout-organizar')], ''),
    ('V133-03', 'Cortar na folha', GA,
     '<p><b>Cortar</b> mostra as alças pretas nos cantos e lados, como no Word; a foto inteira aparece clarinha atrás e puxar uma alça esconde aquela parte. Enter, Esc ou Cortar de novo termina. '
     'O Word salvo leva o corte (a:srcRect) e a foto inteira.</p>'
     '<p class="alerta">Os campos do corte em cm, que estavam na sua escolha, <b>não entraram</b>: o corte é só pelas alças. Ficou anotado como limite (L-46).</p>',
     'Está bom?', [('Cortando', 'depois-pc-claro-cortar'), ('Cortando, escuro', 'depois-pc-escuro-cortar')], ''),
    ('V133-04', 'Correções, Cor e Transparência', GA,
     '<p>No grupo Ajustar, o básico do controle de qualidade que você escolheu: <b>Correções</b> (brilho e contraste), <b>Cor</b> (tons de cinza, preto e branco, desbotado) '
     'e <b>Transparência</b>. Cada um com a galeria de prévias da própria foto.</p>',
     'Está bom?', [('Correções', 'depois-pc-claro-galeria-correcoes'), ('Cor', 'depois-pc-escuro-galeria-cor'), ('Transparência', 'depois-pc-claro-galeria-transparencia')], ''),
    ('V133-05', 'Borda e Estilos de Imagem', GA,
     '<p><b>Borda</b> com cor, espessura e traço, e 6 <b>estilos</b> simples prontos (Moldura Simples Branca, Sombra Suave, Retângulo Arredondado, Moldura Preta, Oval Suave e Moldura Dupla).</p>',
     'Está bom?', [('Borda', 'depois-pc-claro-menu-borda'), ('Estilos', 'depois-pc-escuro-galeria-estilos')], ''),
    ('V133-06', 'Janela Layout e Compactar Imagens', GA,
     '<p>A janela <b>Layout</b> (Mais Opções) tem as abas Posição, Quebra de Texto e Tamanho. <b>Compactar Imagens</b> reduz as fotos do documento '
     '(só a escolhida ou todas, e apagar as partes cortadas), para o arquivo ficar leve.</p>',
     'Está bom?', [('Layout: Posição', 'depois-pc-claro-janela-layout-posicao'), ('Layout: Quebra de Texto', 'depois-pc-escuro-janela-layout-quebra'),
                   ('Layout: Tamanho', 'depois-pc-claro-janela-layout-tamanho'), ('Compactar Imagens', 'depois-pc-claro-janela-compactar')], ''),
    ('V133-07', 'Pergunta: o teste antigo da imagem flutuante', GB,
     TESTE_VERMELHO + '<p>Posso trocar a linha do teste para "a flutuante é editável"?</p>', 'Aprovado = posso trocar o teste.', [], ''),
    ('V133-08', 'Sugestão S1: o Cortar carregado só no uso', GB,
     '<p class="alerta"><b>Sugestão, só começa com o seu "aprovado".</b> A parte do Documento cresceu 5,0% nesta versão (item V133-10). '
     'Dá para tirar o modo Cortar e as alças de girar do que baixa ao abrir um Documento e carregar no primeiro uso, como já fiz com os comandos da imagem. '
     'Estimo recuperar perto de 1 ponto. Fica para uma versão pequena depois das quatro.</p>', 'Aprova a S1?', [], ''),
    ('V133-09', 'Crítico visual: o que sobrou', GB,
     '<p>2 rodadas; os Importantes foram resolvidos (o giro levava a caixa junto, a Borda virou três botões, as alças do Cortar, o celular). Ficaram só detalhes:</p><ul>'
     '<li>no celular, a grade de Estilos fica apertada;</li><li>o desenho do botão Traços é parecido com o de Espessura;</li>'
     '<li>no escuro, a marca da cor escolhida na paleta aparece pouco;</li><li>em 1366 px alguns nomes da faixa ficam curtos;</li>'
     '<li>as alças da imagem ficam por cima do texto vizinho (no Word também).</li></ul>', 'Pode ficar assim?', [], ''),
    ('V133-10', 'Números: meta, base e medido', GC,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.132)</th><th>Medido</th></tr>'
     '<tr><td>Trocar a Quebra de Texto</td><td>&lt; 100 ms</td><td>não existia</td><td>24 a 28 ms</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>0</td><td>0 a 0,066</td></tr>'
     '<tr><td>O que baixa ao abrir o app (compactado)</td><td>+2%</td><td>738,3 KB</td><td>743,0 KB (+0,64%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>55,3 KB</td><td>56,6 KB (+2,33%)</td></tr>'
     '<tr><td>Parte do Documento</td><td>+2%</td><td>122,8 KB</td><td><b>129,0 KB (+5,01%)</b></td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>895 regras</td><td>900 regras (1 vermelho: V133-07) · flutuante 19/19 (na v0.6.132: 1/19) · navegador 276/276</td></tr></table>'
     '<p class="alerta"><b>Acima da meta:</b> a parte do Documento (+5,01%) e o CSS (+2,33%). Motivo: a imagem flutuante precisa estar pronta ao abrir o documento '
     '(medir o texto em volta, desenhar atrás e na frente, a posição da página); sem isso um Word com imagem flutuante abriria errado. '
     'Os comandos da imagem (galerias, janelas, Compactar) já carregam só no uso. A S1 (V133-08) recupera uma parte.</p>' + REGRESSAO,
     'Aceita os números?', [], ''),
    ('V133-11', 'O que não deu para provar e os limites', GC,
     '<ul><li><b>Não testado:</b> Word de verdade, Safari do iPhone (o corte usa object-view-box; no Safari antigo a foto aparece inteira) e Android de verdade.</li>'
     '<li><b>Limites:</b> o corte é só pelas alças (sem os campos em cm); a imagem flutuante fica presa ao parágrafo dela; se o parágrafo muda de página ela vai junto, e uma imagem maior que o espaço da folha não passa para a seguinte; '
     'Comprimido e Através contornam o retângulo; sem Efeitos Artísticos e sem Remover Plano de Fundo.</li></ul>', 'De acordo?', [], ''),
])
# ---------------------------------------------------------------- v0.6.134
GA, GB, GC = 'A. v0.6.134 (0.7.3d): Formas e Caixa de Texto', 'B. Crítico', 'C. Números e o que não deu para provar'
V['v0.6.134'] = dict(sub='0.7.3d: Formas (154 do Word), Caixa de Texto e a aba Formato da Forma', base='v0.6.133', itens=[
    ('V134-01', 'Inserir › Formas: as formas do Word', GA,
     '<p>O botão <b>Formas</b> abre a galeria com <b>154 formas do Word</b>, nos grupos do Word: Linhas, Retângulos, Formas Básicas, Setas Largas, Formas de Equação, '
     'Fluxograma, Estrelas e Faixas, Textos Explicativos.</p><ul>'
     '<li>Clique na forma e arraste na folha para desenhar; um clique só põe uma de 2,54 cm;</li>'
     '<li>Shift mantém a proporção, como no Word.</li></ul>'
     '<p>Das cerca de 170, ficaram de fora só as três de desenho à mão: Curva, Forma Livre e Rabisco.</p>',
     'Está bom?', [('Antes (v0.6.133): Inserir', 'antes-pc-claro-inserir'), ('Depois: Formas e Caixa de Texto', 'depois-pc-claro-inserir'), ('A galeria', 'depois-pc-claro-galeria-formas'),
                   ('Um fluxograma na folha', 'depois-pc-claro-folha'), ('Celular: a galeria', 'depois-celular-escuro-galeria-formas')], ''),
    ('V134-02', 'Escrever dentro da forma', GA,
     '<p>Duplo clique na forma (ou o botão Editar Texto) e já dá para escrever; o texto fica no meio, como no Word. Clicar fora termina.</p>',
     'Está bom?', [('Escrevendo', 'depois-pc-claro-escrevendo'), ('Celular', 'depois-celular-claro-escrevendo')], ''),
    ('V134-03', 'A aba Formato da Forma', GA,
     '<p>Com uma forma escolhida aparece a aba <b>Formato da Forma</b>: Alterar Forma, Estilos de Forma prontos, Preenchimento, Contorno, Espessura, Traços, Setas, '
     'Direção e Alinhar Texto, Organizar e Tamanho.</p>',
     'Está bom?', [('A aba', 'depois-pc-claro-formato'), ('Estilos', 'depois-pc-escuro-galeria-estilos'), ('Alterar Forma', 'depois-pc-claro-alterar'),
                   ('Preenchimento', 'depois-pc-claro-preenchimento'), ('Setas', 'depois-pc-escuro-setas'), ('Direção do texto', 'depois-pc-claro-direcao')], ''),
    ('V134-04', 'Caixa de Texto: desenhada e modelos prontos', GA,
     '<p>Como você escolheu, as duas: <b>Desenhar Caixa de Texto</b> e os <b>modelos prontos</b> (Caixa de Texto Simples, Caixa com Título, Destaque, Citação, Atenção, Nota e outros), '
     'com o texto em volta já arrumado.</p>',
     'Está bom?', [('Os modelos', 'depois-pc-claro-galeria-caixa'), ('Celular', 'depois-celular-claro-galeria-caixa')], ''),
    ('V134-05', 'A janela Formatar Forma', GA,
     '<p>Mais Opções abre a janela <b>Formatar Forma</b>: preenchimento, linha, tamanho e, na aba Texto, as margens de dentro e a direção.</p>',
     'Está bom?', [('Formatar Forma', 'depois-pc-claro-janela-forma'), ('A aba Texto', 'depois-pc-escuro-janela-forma-texto')], ''),
    ('V134-06', 'Crítico visual: o que sobrou', GB,
     '<p>3 rodadas; os Importantes foram resolvidos (a galeria que não rolava, o celular, o aviso que cobria a folha, escrever na forma mantendo a aba, a seta nas listas). Ficaram só detalhes:</p><ul>'
     '<li>o subtítulo da galeria um pouco deslocado;</li><li>a seta das listas clara no tema claro;</li><li>a barra de rolar da galeria não aparece até rolar;</li>'
     '<li>no celular, a galeria passa por cima da barra de baixo;</li><li>ao escrever, o texto fica um pouco acima do meio;</li><li>o ícone do arco aparece cortado;</li>'
     '<li>a caixa ATENÇÃO encosta no texto;</li><li>depois de inserir, a faixa troca para Formato da Forma (no Word também).</li></ul>', 'Pode ficar assim?', [], ''),
    ('V134-07', 'Números: meta, base e medido', GC,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.133)</th><th>Medido</th></tr>'
     '<tr><td>Pôr uma caixa pronta</td><td>&lt; 100 ms</td><td>não existia</td><td>19 a 31 ms</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0</td></tr>'
     '<tr><td>O que baixa ao abrir o app</td><td>+2%</td><td>743,0 KB</td><td>750,0 KB (+0,93%)</td></tr>'
     '<tr><td>Estilos CSS</td><td>+2%</td><td>56,6 KB</td><td>57,3 KB (+1,22%)</td></tr>'
     '<tr><td>Parte do Documento</td><td>+2%</td><td>129,0 KB</td><td>131,6 KB (+1,99%)</td></tr>'
     '<tr><td>As 154 formas e os comandos</td><td>—</td><td>—</td><td>só no uso (cerca de 20 KB)</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>900 regras</td><td>907 regras (o mesmo vermelho da V133-07) · Formas 16/16 (na v0.6.133: 2/16) · navegador 276/276</td></tr></table>'
     '<p><b>Nada acima da meta.</b></p>' + REGRESSAO, 'Aceita os números?', [], ''),
    ('V134-08', 'O que não deu para provar e os limites', GC,
     '<ul><li><b>Não testado:</b> Word de verdade e Android de verdade. As formas foram conferidas no PDF do LibreOffice e no python-docx.</li>'
     '<li><b>Limites:</b> sem Curva, Forma Livre e Rabisco; sem os pontos amarelos de ajuste (o tamanho da ponta da seta, por exemplo); sem efeitos 3D, sombra e brilho; '
     'as formas são desenhadas no nosso estilo pelas medidas do Word (a mesma conta do padrão ECMA-376).</li></ul>', 'De acordo?', [], ''),
])
# ---------------------------------------------------------------- v0.6.135
GA, GB, GC = 'A. v0.6.135 (0.7.3e): Selecionar Objetos, Alinhar, Agrupar e Painel de Seleção', 'B. Pergunta, o que veio junto e crítico', 'C. Números e o que não deu para provar'
V['v0.6.135'] = dict(sub='0.7.3e: Selecionar Objetos, Painel de Seleção, Alinhar e Agrupar', base='v0.6.134', itens=[
    ('V135-01', 'Página Inicial › Selecionar', GA,
     '<p>O botão <b>Selecionar</b> do grupo Edição virou um menu, como no Word: <b>Selecionar Tudo</b>, <b>Selecionar Objetos</b> e <b>Painel de Seleção</b>.</p>',
     'Está bom?', [('Antes (v0.6.134)', 'antes-pc-claro-inicial'), ('Depois: o menu', 'depois-pc-claro-selecionar'), ('Celular', 'depois-celular-escuro-selecionar')], ''),
    ('V135-02', 'Escolher várias: Ctrl + clique e o laço', GA,
     '<p><b>Ctrl ou Shift + clique</b> escolhe várias formas e imagens flutuantes; cada uma fica marcada. Em <b>Selecionar Objetos</b>, arrastar na folha desenha um laço '
     'e escolhe tudo o que ficar dentro; Esc sai.</p>',
     'Está bom?', [('Três escolhidas', 'depois-pc-claro-varias'), ('O laço', 'depois-pc-escuro-laco'), ('Celular', 'depois-celular-claro-varias')], ''),
    ('V135-03', 'Alinhar e Distribuir', GA,
     '<p>O menu <b>Alinhar</b> (Formato da Forma e Formato da Imagem) alinha à esquerda, ao centro, à direita, em cima, ao meio e embaixo, e distribui na horizontal e na vertical. '
     'Embaixo: alinhar à página, à margem ou às escolhidas umas com as outras, como no Word.</p>',
     'Está bom?', [('O menu', 'depois-pc-claro-alinhar'), ('Alinhadas ao meio e distribuídas', 'depois-pc-claro-alinhadas'), ('Celular', 'depois-celular-escuro-alinhar')], ''),
    ('V135-04', 'Agrupar e Desagrupar', GA,
     '<p><b>Agrupar</b> junta as escolhidas num grupo do Word, no mesmo lugar; o grupo anda, muda de tamanho e gira como uma peça só. <b>Desagrupar</b> separa de novo.</p>',
     'Está bom?', [('O menu', 'depois-pc-claro-agrupar'), ('O grupo escolhido', 'depois-pc-escuro-grupo'), ('Celular', 'depois-celular-claro-grupo')], ''),
    ('V135-05', 'Painel de Seleção', GA,
     '<p>O <b>Painel de Seleção</b> lista as formas, imagens e gráficos flutuantes da página (o de cima primeiro): clicar escolhe, duplo clique renomeia, '
     'o olho mostra ou oculta (a linha oculta fica apagada e em itálico), Mostrar Todos, Ocultar Todos, Avançar e Recuar. No celular ele fica embaixo.</p>'
     '<p>Nos prints, a estrela ("Forma 5") foi ocultada de propósito pelo olho, por isso não aparece na folha.</p>',
     'Está bom?', [('O painel', 'depois-pc-claro-painel'), ('Escuro', 'depois-pc-escuro-painel'), ('Celular', 'depois-celular-claro-painel')], ''),
    ('V135-06', 'Pergunta: o teste antigo do botão Selecionar Tudo', GB,
     '<p>O teste antigo <code>testar-edicao-doc</code> procura o botão <b>Selecionar Tudo</b> direto na faixa. Agora ele está dentro do menu Selecionar (como no Word), '
     'então 2 das 16 conferências ficaram vermelhas. Pela sua regra, não mexi no teste.</p><p>Posso trocar o teste para abrir o menu e clicar em Selecionar Tudo?</p>',
     'Aprovado = posso trocar o teste.', [], ''),
    ('V135-07', 'O que veio junto', GB,
     '<ul><li>A dica do botão Painel de Seleção, que faltava no catálogo de dicas.</li>'
     '<li>Na aba Formato da Forma, o botão do grupo Texto voltou a se chamar <b>Alinhar Texto</b> (o crítico achou confuso ter dois "Alinhar").</li>'
     '<li>O item Selecionar Tudo do menu ganhou o ícone que ele já tinha na faixa.</li></ul>', 'Pode ficar?', [], ''),
    ('V135-08', 'Crítico visual: o que sobrou', GB,
     '<p>2 rodadas. Na 1ª, o Painel de Seleção tinha ícones gigantes e sem nome, e no celular cobria a lista; consertei e na 2ª ficou <b>sem bloqueio</b>. Ficaram detalhes:</p><ul>'
     '<li>no celular a folha do painel cobre a metade de baixo das formas (dá para rolar a página);</li><li>no celular Avançar e Recuar são só ícones;</li>'
     '<li>o menu Selecionar cobre o nome "Edição" do grupo;</li><li>no celular o menu Alinhar encosta na borda e cobre as formas;</li>'
     '<li>no celular as alças da forma principal são grandes e o tracejado das outras escolhidas é fraco;</li>'
     '<li>Desagrupar não fica apagado quando não há grupo;</li><li>os itens do menu Alinhar não têm ícones.</li></ul>', 'Pode ficar assim?', [], ''),
    ('V135-09', 'Sugestão S2: o laço e a escolha de várias só no uso', GB,
     '<p class="alerta"><b>Sugestão, só começa com o seu "aprovado".</b> A parte do Documento passou 0,13 ponto da meta (item V135-10). '
     'Dá para levar o resto do objetosVista (o laço e as medidas) para o arquivo que carrega no uso, deixando só o Ctrl + clique ao abrir. '
     'Estimo recuperar perto de 1,5 KB. Junto com a S1, numa versão pequena depois das quatro.</p>', 'Aprova a S2?', [], ''),
    ('V135-10', 'Números: meta, base e medido', GC,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.134)</th><th>Medido</th></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>0</td><td>0</td></tr>'
     '<tr><td>O que baixa ao abrir o app</td><td>+2%</td><td>750,0 KB</td><td>750,9 KB (+0,13%)</td></tr>'
     '<tr><td>Estilos CSS</td><td>+2%</td><td>57,3 KB</td><td>57,7 KB (+0,74%)</td></tr>'
     '<tr><td>Parte do Documento</td><td>+2%</td><td>131,6 KB</td><td><b>134,4 KB (+2,13%)</b></td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>907 regras</td><td>911 regras (o vermelho da V133-07) · Objetos 16/16 (na v0.6.134: 1/16) · Formas 16/16 · edição 14/16 (V135-06)</td></tr></table>'
     '<p class="alerta"><b>Acima da meta:</b> a parte do Documento, +2,13% (0,13 ponto acima). Motivo: Ctrl + clique e o laço precisam responder já no primeiro clique. '
     'As contas de Alinhar, Agrupar e o Painel carregam só no uso. A S2 (V135-09) recupera.</p>' + REGRESSAO, 'Aceita os números?', [], ''),
    ('V135-11', 'O que não deu para provar e os limites', GC,
     '<ul><li><b>Não testado:</b> Word de verdade (o grupo abre no LibreOffice e no python-docx) e Android de verdade.</li>'
     '<li><b>Limites:</b> o laço e o Ctrl + clique valem para os objetos flutuantes (imagem alinhada com o texto fica fora, como no Painel do Word); '
     'o grupo é desenhado no nosso estilo e volta igual no Word salvo.</li></ul>', 'De acordo?', [], ''),
])
# ---------------------------------------------------------------- v0.6.136
GA, GB, GC = 'A. v0.6.136 (0.7.3f): Gráfico e Ícones', 'B. O que veio junto e crítico', 'C. Números e o que não deu para provar'
V['v0.6.136'] = dict(sub='0.7.3f: Inserir › Gráfico (mini planilha do Vértice) e Ícones', base='v0.6.135', itens=[
    ('V136-01', 'Inserir › Gráfico: a mini planilha com a prévia', GA,
     '<p>Na aba Inserir, grupo Ilustrações, entraram <b>Ícones</b> e <b>Gráfico</b>. Gráfico abre a janela com:</p><ul>'
     '<li>os tipos: Colunas, Barras, Linha, Área, Pizza, Rosca, Dispersão e Colunas + Linha;</li>'
     '<li>o título e a <b>mini planilha do Vértice</b> para digitar categorias e séries (até 12 categorias e 8 séries), com a coluna das categorias e o cabeçalho presos ao rolar;</li>'
     '<li>a prévia ao vivo, a legenda e "Mostrar os valores". No celular a prévia fica em cima.</li></ul>'
     '<p>O desenho é o mesmo motor de gráficos da Planilha.</p>',
     'Está bom?', [('Antes (v0.6.135): Inserir', 'antes-pc-claro-inserir'), ('Depois: Ícones e Gráfico', 'depois-pc-claro-inserir'), ('A janela', 'depois-pc-claro-janela-grafico'),
                   ('Com os dados digitados', 'depois-pc-escuro-janela-grafico-dados'), ('Celular', 'depois-celular-claro-janela-grafico-dados')], ''),
    ('V136-02', 'O gráfico na folha e a aba Design do Gráfico', GA,
     '<p>Com o gráfico escolhido (alças nos cantos e lados; ele não gira, como no Word) aparece a aba <b>Design do Gráfico</b>: Editar Dados (a mini planilha de novo), '
     'Alterar Tipo, Título, Legenda, Rótulos de Dados, Texto Alternativo, Organizar (Posição, Quebra de Texto, Avançar, Recuar, Alinhar, Painel) e Tamanho. '
     'Puxar uma alça redesenha o gráfico no tamanho novo.</p>',
     'Está bom?', [('A aba', 'depois-pc-claro-design'), ('Alterar Tipo', 'depois-pc-claro-tipo'), ('Legenda', 'depois-pc-escuro-legenda'),
                   ('Editar Dados', 'depois-pc-claro-editar-dados'), ('1366 px', 'depois-pc1366-claro-design'), ('Celular', 'depois-celular-escuro-design')], ''),
    ('V136-03', 'O gráfico no Word salvo', GA,
     '<p>Como você escolheu, o Word salvo leva o <b>gráfico do Word</b> (word/charts/chart1.xml) com a <b>planilha do Excel dentro</b> (os dados), '
     'então no Word ele abre como gráfico e "Editar Dados" funciona lá também. Conferido: o openpyxl lê os números da planilha de dentro, o LibreOffice desenha o gráfico no PDF, '
     'e o Vértice reabre o arquivo com o gráfico desenhado.</p>', 'Está bom?', [], ''),
    ('V136-04', 'Inserir › Ícones', GA,
     '<p>A janela <b>Ícones</b> tem 312 desenhos da biblioteca aberta <b>Tabler Icons (licença MIT, com o crédito no rodapé)</b>, em categorias do nosso trabalho: '
     'Segurança e EPI, Qualidade e Inspeção, Agricultura e Natureza, Pessoas, Transporte, Documentos e outras. A busca entende português ("capacete", "caminhão").</p><ul>'
     '<li>Dá para escolher vários e o botão mostra "Inserir (3)";</li>'
     '<li>entram pretos e com 2,54 cm, como o Word põe; no Word salvo vão em SVG com uma cópia PNG.</li></ul>',
     'Está bom?', [('A janela', 'depois-pc-claro-icones'), ('Três escolhidos', 'depois-pc-escuro-icones-escolhidos'), ('Na folha', 'depois-pc-claro-folha'),
                   ('Celular', 'depois-celular-claro-icones')], ''),
    ('V136-05', 'O que veio junto', GB,
     '<ul><li>O comando Gráfico é o mesmo da Planilha. No catálogo, o Documento dizia que o Gráfico chegaria na v0.7.0; agora diz v0.6.136.</li>'
     '<li>O Organizar do gráfico usa os mesmos botões da imagem (Posição, Quebra de Texto e os outros).</li></ul>', 'Pode ficar?', [], ''),
    ('V136-06', 'Crítico visual: o que sobrou', GB,
     '<p>3 rodadas. Os bloqueios foram a mini planilha do celular (colunas largas, números que pareciam sumir e depois os nomes das categorias cortados); '
     'na 3ª ficou <b>sem bloqueio</b>. Também consertei antes do crítico: a janela que saía estreita, o ícone em branco no título e as alças do gráfico. Ficaram detalhes:</p><ul>'
     '<li>no celular, o cabeçalho "Bloqueados" perde o "s";</li><li>os menus Alterar Tipo e Legenda não marcam a opção atual;</li>'
     '<li>a lista da Legenda, a caixinha "Mostrar os valores" e as setinhas de Altura e Largura são as do navegador (no escuro a caixinha fica branca);</li>'
     '<li>no PC a prévia é pequena e sobra espaço ao lado da planilha;</li><li>os ícones na folha ficam com traço grosso (são de contorno; os do Word são cheios) e o capacete é difícil de reconhecer;</li>'
     '<li>o ícone escolhido ganha só o fundo, sem visto;</li><li>no celular, Título, Legenda e Rótulos têm desenhos parecidos;</li>'
     '<li>no celular, as alças grandes cobrem uma parte da legenda;</li><li>"Desfazer: Texto" na barra de baixo depois de inserir.</li></ul>', 'Pode ficar assim?', [], ''),
    ('V136-07', 'Números: meta, base e medido', GC,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.135)</th><th>Medido</th></tr>'
     '<tr><td>Abrir a janela do Gráfico (1ª vez, carregando o motor)</td><td>&lt; 1 s</td><td>não existia</td><td>830 a 870 ms</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>0</td><td>0</td></tr>'
     '<tr><td>O que baixa ao abrir o app</td><td>+2%</td><td>750,9 KB</td><td>752,9 KB (+0,27%)</td></tr>'
     '<tr><td>Estilos CSS</td><td>+2%</td><td>57,7 KB</td><td>58,3 KB (+0,92%)</td></tr>'
     '<tr><td>Parte do Documento</td><td>+2%</td><td>134,4 KB</td><td>135,9 KB (+1,13%)</td></tr>'
     '<tr><td>Motor do gráfico, janela e os 312 ícones</td><td>—</td><td>—</td><td>só no uso</td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>911 regras</td><td>916 regras (o vermelho da V133-07) · Gráfico e Ícones 12/12 (na v0.6.135: 1/12) · navegador 276/276</td></tr></table>'
     '<p><b>Nada acima da meta.</b> <b>Auditorias (5 lentes): nenhuma piorou.</b></p>' + REGRESSAO, 'Aceita os números?', [], ''),
    ('V136-08', 'O que não deu para provar e os limites', GC,
     '<ul><li><b>Não testado:</b> Word e Excel de verdade (o "Editar Dados" do Word abrindo a planilha de dentro) e Android de verdade.</li>'
     '<li><b>Limites:</b> o Vértice redesenha no nosso estilo os gráficos que vêm de outro Word (cores e letras podem mudar um pouco na tela; o arquivo volta igual se não for editado); '
     'sem Estilos de Gráfico e Cores prontos, sem Elementos do Gráfico um por um (eixos, linhas de grade); os ícones são de contorno (os do Word são cheios); '
     'sem pintar o ícone (fica para a aba Formato de Gráficos).</li></ul>'
     '<p><b>Próxima:</b> as sobras da 0.7.2 e a 0.7.4 do plano (lista no features-word.csv), depois do seu OK nas quatro.</p>', 'De acordo?', [], ''),
])


def montar(ver, d):
    pasta, itens = PASTAS[ver], d['itens']
    n = len(itens)
    partes, grupo = [], None
    for cod, titulo, g, texto, pergunta, fotos, estilo in itens:
        if g != grupo:
            partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
        figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(pasta, k)}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
        fotos_html = f'<div class="fotos {estilo}">{figs}</div>' if fotos else ''
        q = f'<p class="q">{html.escape(pergunta)}</p>' if pergunta else ''
        partes.append(f'''<article class="item" data-cod="{cod}" data-titulo="{html.escape(titulo)}">
  <div class="cab"><b class="cod">{cod}</b><h3>{html.escape(titulo)}</h3></div>
  <div class="txt">{texto}{q}</div>
  {fotos_html}
  <div class="resp">
    <label class="op sim"><input type="radio" name="{cod}" value="APROVADO">Aprovado</label>
    <label class="op nao"><input type="radio" name="{cod}" value="REPROVADO">Reprovado</label>
    <textarea placeholder="Comentário (opcional)" aria-label="Comentário {cod}"></textarea>
  </div>
</article>''')
    resumo = ('<div class="nums"><span>' + str(n) + ' itens</span><span>entregue junto com as outras três (v0.6.133 a v0.6.136)</span><span>auditorias: nenhuma piorou</span></div>'
              f'<ul><li>{html.escape(ver)} ({html.escape(d["sub"])}), em cima da {d["base"]}.</li>'
              '<li>As quatro estão em ramos empilhados (lote0723, lote0724, lote0725 e lote0726). Pode aprovar uma de cada vez ou todas juntas.</li>'
              '<li>Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>')
    extra = ('<style>.tab{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}.tab th,.tab td{border:1px solid #d8cfbd;padding:5px 8px;text-align:left;vertical-align:top}'
             '.tab th{background:#f3ecdc}.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}</style>')
    modelo = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
    out = (modelo.replace('{{ITENS}}', extra + '\n'.join(partes)).replace('{{RESUMO}}', resumo).replace('{{VERSAO}}', ver)
           .replace('{{SUBTITULO}}', d['sub']).replace('{{N}}', str(n)))
    out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')
    assert out.count('class="item"') == n and '{{' not in out
    arq = os.path.join(SAIDA, f'aprovacao-vertice-{ver}.html')
    open(arq, 'w', encoding='utf-8').write(out)
    print('página de aprovação:', arq, round(len(out) / 1024), 'KB')


for ver, d in V.items():
    montar(ver, d)
