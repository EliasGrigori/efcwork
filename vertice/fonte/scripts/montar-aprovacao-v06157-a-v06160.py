"""Vértice Docs — páginas de aprovação das v0.6.157 a v0.6.160 (lote 0.7.7d a 0.7.8b), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06157-a-v06160.py <pasta com v0.6.15x/fotos e v0.6.160/fotos> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.tab{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}.tab th,.tab td{border:1px solid #d8cfbd;padding:5px 8px;text-align:left;vertical-align:top}'
         '.tab th{background:#f3ecdc}.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}.acima{background:#fde7e4;font-weight:700}'
         '.pergunta{background:#e8f0fc;border-left:4px solid #2f6fd1;padding:8px 10px}.sug{background:#eef7ea;border-left:4px solid #3c8a3a;padding:8px 10px}</style>')


def foto(pasta, nome):
    im = Image.open(os.path.join(raiz, pasta, 'fotos', nome + '.png')).convert('RGB')
    if im.width > 1400: im = im.resize((1400, im.height * 1400 // im.width))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def pagina(versao, subtitulo, pasta, resumo, itens, arquivo):
    partes, grupo = [], None
    for cod, titulo, g, texto, pergunta, fotos in itens:
        if g != grupo:
            partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
        figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(pasta, k)}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>07/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


def nums(linhas):
    return '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Antes</th><th>Medido</th></tr>' + ''.join(
        f'<tr{" class=acima" if acima else ""}><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d, acima in linhas) + '</table>'




A, B, C, S = 'A. O que entrou', 'B. Números e limites', 'C. Perguntas', 'D. Sugestões (só com o seu "aprovado")'
COMUM = ('<p><b>Regressão (no estado final, v0.6.160):</b> 1.035 regras; navegador 276/276 (2 pulados pelo servidor); as 40 suítes do Documento da lista passam (a testar-controles-doc ficou vermelha por um erro meu na v0.6.159 e foi consertada: V160-08); '
         'Revisão, Referências e as 4 do lote anterior passam (a testar-fonte-doc falhou 1 vez no Colar Especial e passou 14/14 ao repetir: tempo do teste); as 4 novas passam; paginação 6/6 contra o LibreOffice; ida e volta 55; Word de fora 5/5. '
         'Auditoria: Código e Rapidez sem piora; Segurança mostra os mesmos 2 avisos que já existem desde a v0.6.143 (a palavra SENHA no nome de uma constante de teste e numa linha da memória; nenhuma senha de verdade). '
         'O app (o que abre primeiro) foi de 1.264.671 para 1.287.172 bytes (+1,8%); o resto só carrega quando você usa.</p>')
nada = '<li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.157', '0.7.7d Modelos, Folha de Rosto, Layout, estilos de tabela e caixas ligadas', 'v0.6.157',
       '<div class="nums"><span>suíte nova 20/20 (na v0.6.156: 0/20)</span><span>5 regras novas</span><span>navegador 276/276</span></div>'
       '<ul><li>Ramo <code>lote0770</code>, em cima da v0.6.156 publicada. Modelos <b>neste aparelho</b> e Folha de Rosto <b>do Word e de qualidade</b> (suas respostas).</li>' + nada + '</ul>',
       [
           ('V157-01', 'Modelos: Novo a partir de Modelo, Salvar como Modelo e Modelos Pessoais', A,
            '<p>Em Arquivo. <b>Novo a partir de Modelo</b> abre os prontos: Documento em branco, <b>POP</b>, <b>Relatório técnico</b> e <b>Ata de reunião</b> (já com os Títulos). <b>Salvar como Modelo</b> guarda o documento aberto (texto, estilos, cabeçalhos, página) <b>neste aparelho</b>. '
            '<b>Modelos Pessoais</b> lista os seus; a lixeira no canto tira. Dois cliques num cartão criam o documento.</p>',
            'Está bom?', [('Novo a partir de Modelo', 'janela-modelos'), ('Modelos Pessoais', 'janela-modelos-pessoais')]),
           ('V157-02', 'Inserir › Folha de Rosto', A,
            '<p>Do Word: <b>Simples, Faixa, Linhas e Moldura</b>. De qualidade: <b>POP</b> (código, revisão, data, elaborado, revisado e aprovado), <b>Relatório Técnico</b> e <b>Laudo de Análise</b>. A capa entra sozinha na 1ª folha (o texto passa para a 2ª); '
            'escolher outra troca a capa, não empilha; <b>Remover Folha de Rosto Atual</b> tira só ela. Os textos entre colchetes são para trocar.</p>',
            'Está bom?', [('Antes (v0.6.156)', 'antes-inserir'), ('Depois', 'depois-inserir'), ('O menu', 'menu-folha-rosto'), ('A capa de POP', 'capa-pop')]),
           ('V157-03', 'Layout: Números de Linha, Hifenização, Direção do Texto e Alinhamento vertical', A,
            '<p><b>Números de Linha</b>: Nenhum, Contínuo, Reiniciar Cada Página, Reiniciar Cada Seção, Suprimir no Parágrafo Atual e a janela de opções (iniciar em, distância, intervalo). '
            '<b>Hifenização</b>: Nenhuma, Automática e as opções (maiúsculas, zona, limite). <b>Direção do Texto</b>: gira o texto da caixa de texto ou da célula. '
            '<b>Alinhamento vertical</b> (Superior, Centralizado, Justificado, Inferior) em Configurar Página. Tudo grava como o Word (lnNumType, autoHyphenation, vAlign).</p>',
            'Está bom?', [('Antes (v0.6.156)', 'antes-layout'), ('Depois', 'depois-layout'), ('Números de Linha', 'numeros-linha'), ('Opções de Numeração', 'janela-numeros-linha'), ('Hifenização', 'janela-hifenizacao'), ('Alinhamento vertical', 'janela-pagina-alinhamento')]),
           ('V157-04', 'Design da Tabela: Novo, Modificar e Excluir Estilo de Tabela', A,
            '<p>No fim da galeria de estilos. A janela tem bordas (cor, largura, sem bordas), a linha de cabeçalho (sombreamento, cor do texto, negrito), linhas em tiras, negrito na 1ª coluna e a <b>prévia</b>. '
            'Modificar abre com os valores do estilo da tabela; Excluir tira o estilo e a tabela volta ao normal.</p>',
            'Está bom?', [('Novo Estilo de Tabela', 'janela-estilo-tabela')]),
           ('V157-05', 'Formato da Forma › Criar Vínculo (caixas de texto ligadas)', A,
            '<p>Escolha a caixa com texto, Criar Vínculo e clique numa caixa vazia: o texto que não cabe na primeira continua na segunda, linha inteira. <b>Quebrar Vínculo</b> desliga. No Word vai como linkedTxbx.</p>',
            'Está bom?', [('As duas caixas ligadas', 'caixas-ligadas')]),
           ('V157-06', 'Números e limites', B, '<p>Limites novos: <b>L-72</b> (Direção do Texto só gira caixa de texto e célula de tabela; com o cursor no texto comum aparece um aviso: no Word é igual para documentos em português). '
            '<b>L-73</b> (na caixa ligada, a continuação segue as linhas da 1ª caixa: se as caixas tiverem larguras diferentes, o Word refaz as linhas na largura da 2ª e aqui não; para escrever, use a 1ª caixa). '
            '<b>L-74</b> (Modelos Pessoais ficam só neste aparelho, até 30; modelo com imagens muito grandes pode não caber e aparece aviso). '
            '<b>L-75</b> (a Hifenização usa o dicionário do navegador: as quebras podem cair em sílabas diferentes das do Word; zona e limite ficam gravados para o Word).</p>'
            '<p>Na tela de 1366, os botões pequenos de Layout e Inserir aparecem só com o desenho (o texto volta em telas maiores), como já acontece em outros grupos.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.157.html')

pagina('v0.6.158', '0.7.7e Efeitos Artísticos, Gradiente e Efeitos de Forma', 'v0.6.158',
       '<div class="nums"><span>suíte nova 13/13 (na v0.6.157: 0/13)</span><span>6 regras novas</span></div>'
       '<ul><li>Remover Plano de Fundo <b>ficou de fora</b> (sua resposta).</li>' + nada + '</ul>',
       [
           ('V158-01', 'Formato da Imagem › Efeitos Artísticos', A,
            '<p>Os 22 do Word e o Nenhum: Marcador, Esboço a Lápis (cinza e colorido), Desenho de Linha, Esboço a Giz, Pinceladas, Pincel, Brilho Difuso, Desfoque, Tela Clara, Esponja de Aquarela, Granulado do Filme, Mosaico de Bolhas, Vidro, '
            'Cimento, Texturizador, Gravura Cruzada, Pastéis Suaves, Plástico Filme, Recorte, Fotocópia e Bordas Brilhantes. <b>Cada miniatura é a sua própria imagem</b> com o efeito. Trocar de efeito parte sempre da original; Nenhum e Redefinir Imagem voltam a original.</p>',
            'Está bom?', [('Antes (v0.6.156)', 'antes-formato-imagem'), ('Depois', 'depois-formato-imagem'), ('A galeria', 'galeria-artisticos'), ('Esboço a Lápis', 'imagem-lapis'), ('Esponja de Aquarela', 'imagem-aquarela')]),
           ('V158-02', 'Preenchimento da Forma › Gradiente', A,
            '<p>Sem Gradiente, <b>Variações Claras</b> e <b>Variações Escuras</b> nas 9 direções do Word, a partir da cor da forma. <b>Mais Gradientes…</b> abre o Formatar Forma com Tipo Gradiente: Cor 1, Cor 2, Linear (com ângulo) ou Radial, e a prévia.</p>',
            'Está bom?', [('A galeria', 'galeria-gradiente'), ('Mais Gradientes', 'janela-mais-gradientes')]),
           ('V158-03', 'Efeitos de Forma: Sombra, Brilho e Bisel', A,
            '<p>Um botão novo no grupo Estilos de Forma, com três partes: <b>Sombra</b> (9 externas e 9 internas), <b>Brilho</b> (6 cores e 4 tamanhos) e <b>Bisel</b> (os 12 do Word). Cada um tem o seu "Sem". A galeria acende o que a forma tem.</p>',
            'Está bom?', [('Depois', 'depois-formato-forma'), ('Sombra', 'galeria-sombra'), ('Brilho', 'galeria-brilho'), ('Bisel', 'galeria-bisel'), ('Forma com gradiente, sombra e bisel', 'forma-com-efeitos')]),
           ('V158-04', 'Números e limites', B, '<p>Grava como o Word (gradFill, effectLst, scene3d e sp3d). Limites novos: <b>L-76</b> (o Efeito Artístico é feito nos pontos da imagem: o Word abre a imagem já com o efeito, mas não mostra o nome do efeito na galeria dele; a original fica guardada no arquivo para o Vértice voltar). '
            '<b>L-77</b> (o bisel e o brilho são desenhados com luz e sombra parecidas com as do Word, não iguais; o LibreOffice não mostra o bisel).</p>', 'Está bom?', []),
           ('V158-05', 'Sugestão: Efeitos de Forma no lugar do Word', S,
            '<p class="sug">No Word, Efeitos de Forma fica embaixo de Contorno, numa coluna, e o Formatar Forma só na setinha do grupo. Eu pus como botão grande ao lado, sem tirar nada. <b>Se aprovar</b>, mudo para o jeito do Word (o botão Formatar Forma sai da coluna, continua na setinha e no fim do Preenchimento).</p>', 'Aprova a mudança?', []),
       ], 'aprovacao-vertice-v0.6.158.html')

pagina('v0.6.159', '0.7.8a Exibir: Leitura, Web, Rascunho, Foco, Várias Páginas, Lado a Lado, Régua, Grade e Navegação', 'v0.6.159',
       '<div class="nums"><span>suíte nova 17/17 (na v0.6.158: 0/17)</span><span>sem regra nova de unidade</span></div>'
       '<ul><li>Modo de Leitura e Painel de Navegação <b>como no Word</b> (suas respostas).</li>' + nada + '</ul>',
       [
           ('V159-01', 'A aba Exibir com os grupos do Word', A,
            '<p><b>Modos de Exibição</b> (Modo de Leitura, Layout de Impressão, Layout da Web, Estrutura de Tópicos e Rascunho), <b>Imersivo</b> (Foco), <b>Movimento de Página</b> (Vertical e Lado a Lado), <b>Mostrar</b> (Régua, Linhas de Grade e Painel de Navegação, com a caixinha) e <b>Zoom</b> com Várias Páginas.</p>',
            'Está bom?', [('Antes (v0.6.156)', 'antes-exibir'), ('Depois', 'depois-exibir')]),
           ('V159-02', 'Painel de Navegação', A,
            '<p>A caixa <b>Pesquisar no documento</b> marca os achados no texto (setinhas e Enter passam). <b>Títulos</b>: a árvore, clicar vai, a setinha recolhe, <b>arrastar um Título leva junto o que está embaixo dele</b>. <b>Páginas</b>: as folhas pequenas, clicar vai. '
            '<b>Resultados</b>: cada achado com o trecho em volta. Fica aberto ao voltar. No celular abre embaixo.</p>',
            'Está bom?', [('Títulos e a Régua', 'navegacao-regua'), ('Resultados', 'navegacao-resultados'), ('Páginas', 'navegacao-paginas'), ('No celular', 'celular-navegacao')]),
           ('V159-03', 'Régua', A,
            '<p>Em cima: margens em cinza, centímetros contados da margem, os marcadores de recuo (primeira linha, deslocado, esquerdo, direito) e as tabulações do parágrafo do cursor. <b>Arrastar</b> muda o recuo; <b>clicar</b> põe uma tabulação do tipo do canto (Esquerda, Centralizada, Direita, Decimal: clique no canto para trocar); '
            'arrastar a tabulação para fora tira; arrastar a borda do cinza muda a margem. Do lado: as margens de cima e de baixo.</p>', 'Está boa?', []),
           ('V159-04', 'Linhas de Grade, Várias Páginas e Lado a Lado', A,
            '<p><b>Linhas de Grade</b> na altura da linha da grade do documento. <b>Várias Páginas</b>: as folhas inteiras lado a lado. <b>Lado a Lado</b>: de duas em duas, como livro, com as setas. Nos dois, <b>dois cliques numa folha voltam a editar nela</b>.</p>',
            'Está bom?', [('Linhas de Grade', 'linhas-grade'), ('Várias Páginas', 'varias-paginas'), ('Lado a Lado', 'lado-a-lado')]),
           ('V159-05', 'Layout da Web, Rascunho e Foco', A,
            '<p><b>Layout da Web</b>: sem folhas e sem quebras. <b>Rascunho</b>: só o texto; a quebra de página vira linha pontilhada. <b>Foco</b>: some com a faixa, o menu e a barra; Esc ou o botão Sair do Foco volta.</p>',
            'Está bom?', [('Layout da Web', 'layout-web'), ('Rascunho', 'rascunho'), ('Foco', 'foco')]),
           ('V159-06', 'Modo de Leitura', A,
            '<p>Tela cheia, só para ler. <b>Layout de Coluna</b>: o texto em colunas, de tela em tela com as setas da tela e do teclado. Em Exibir: <b>Editar Documento</b>, <b>Largura da Coluna</b> (Estreita, Padrão, Larga), <b>Cor da Página</b> (Nenhuma, Sépia, Inverso) e <b>Layout de Papel</b> (as folhas lado a lado). Guarda a escolha. Esc sai.</p>',
            'Está bom?', [('Layout de Coluna', 'leitura'), ('O menu Exibir', 'leitura-menu'), ('Sépia', 'leitura-sepia'), ('Layout de Papel e Inverso', 'leitura-papel-inverso')]),
           ('V159-07', 'Números e limites', B, '<p>Limites novos: <b>L-78</b> (Várias Páginas e Lado a Lado são para ver: para escrever, dois cliques na folha; no Word dá para escrever direto). '
            '<b>L-79</b> (o Layout da Web mantém a largura do texto da folha; o Word estica até a janela). <b>L-80</b> (no Modo de Leitura não há zoom, comentários nem o menu Ferramentas; imagem flutuante aparece no meio do texto). '
            '<b>L-81</b> (a Régua não aparece no celular; a régua do lado só no Layout de Impressão).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.159.html')

pagina('v0.6.160', '0.7.8b Estrutura de Tópicos, Localização Avançada, Ir Para e teclas', 'v0.6.160',
       '<div class="nums"><span>suíte nova 19/19 (na v0.6.159: 0/19)</span><span>6 regras novas</span></div><ul>' + nada + '</ul>' + COMUM,
       [
           ('V160-01', 'Estrutura de Tópicos', A,
            '<p>Em Exibir. Abre a aba <b>Estrutura de Tópicos</b> antes da Página Inicial, como no Word: Promover para Título 1, Promover, Nível, Rebaixar, Rebaixar para Corpo de Texto, Mover para Cima e para Baixo, Expandir, Recolher, <b>Mostrar Nível</b>, Mostrar Formatação do Texto, Mostrar Somente a Primeira Linha e Fechar. '
            'Cada parágrafo tem o sinal (com e sem conteúdo embaixo) e o recuo do nível; o Título recolhido fica com o sublinhado ondulado e, ao mover, leva o que está embaixo. Teclas: Alt+Shift+Setas, Alt+Shift+Mais e Menos.</p>',
            'Está bom?', [('Antes (v0.6.156)', 'antes-exibir'), ('Depois', 'depois-exibir'), ('Estrutura de Tópicos', 'topicos'), ('Recolhidos', 'topicos-recolhidos')]),
           ('V160-02', 'Localização Avançada (Localizar e Substituir)', A,
            '<p>Na setinha do Localizar. <b>Mais &gt;&gt;</b>: Pesquisar Tudo, Abaixo ou Acima; Diferenciar maiúsculas, palavras inteiras, <b>curingas</b> (? * [ ] &lt; &gt; @ {n,m}), prefixo, sufixo, ignorar pontuação e espaços. <b>Formatar</b> (negrito, itálico, sublinhado, realce, estilo). '
            '<b>Especial</b> (^p, ^t, ^#, ^$, ^? e outros; vale para a caixa com o cursor). <b>Realce de Leitura</b> (Realçar Tudo, Limpar). <b>Localizar em</b> (escolhe todos de uma vez). Substituir e Substituir Tudo (o ^p faz parágrafo novo).</p>',
            'Está bom?', [('Antes (v0.6.156)', 'antes-inicio'), ('O menu Localizar', 'menu-localizar'), ('Localização Avançada', 'janela-localizar-avancada'), ('Substituir e Especial', 'janela-substituir-especial')]),
           ('V160-03', 'Ir Para (F5)', A,
            '<p>Página, Seção, Linha, Indicador, Comentário, Nota de Rodapé, Nota de Fim, Campo, Tabela, Elemento Gráfico, Equação, Objeto e Título. Número, +n e -n; sem número, Anterior e Próximo.</p>',
            'Está bom?', [('Ir Para', 'janela-ir-para')]),
           ('V160-04', 'Selecionar Texto com Formatação Semelhante', A,
            '<p>No Selecionar. Escolhe de uma vez todo o texto com a mesma formatação do cursor (vários trechos, como no Word): negrito, fonte, cor e estilo valem para todos; digitar troca todos e o texto novo fica no último.</p>',
            'Está bom?', [('Os 4 Títulos 1 escolhidos', 'selecionar-semelhante')]),
           ('V160-05', 'Alt+X, F8 e Shift+F5', A,
            '<p><b>Alt+X</b>: o código (00E9 ou U+00E9) vira a letra, e a letra vira o código. <b>F8</b>: Modo de Extensão (setas e clique estendem; F8 de novo: palavra, frase, parágrafo, documento; Shift+F8 volta; Esc sai). <b>Shift+F5</b>: volta aos últimos lugares em que você mexeu.</p>',
            'Está bom?', []),
           ('V160-06', 'Números e limites', B, '<p>Limites novos: <b>L-82</b> ("Semelhantes" e "Todas as formas" da Localização Avançada ficaram de fora: no Word só funcionam em inglês). <b>L-83</b> (o Shift+F5 lembra os 4 últimos lugares só enquanto o documento está aberto; o Word também lembra ao reabrir). '
            '<b>L-84</b> (no Ctrl+G fica o Alinhar à Direita, como no Word em português; o Ir Para é o F5 e o menu).</p>', 'Está bom?', []),
           ('V160-07', 'Pergunta: o Enter depois de um Título', C,
            '<p class="pergunta">Vi nas fotos (e já era assim na v0.6.156): escrevendo um Título e apertando Enter, o parágrafo seguinte continua Título. No Word volta para Normal. '
            '<b>A (recomendado):</b> faço na próxima etapa, como o Word (o Enter no fim de um Título leva para o estilo seguinte do Título, que é Normal). <b>B:</b> deixar como está.</p>', 'A ou B?', []),
           ('V160-08', 'Erros meus achados na regressão, já consertados', B,
            '<p class="alerta">1) Na v0.6.159, depois de eu mexer no contexto da faixa, a aba Desenvolvedor sumia ao recarregar (testar-controles-doc). 2) Na Web, no Rascunho e nos Tópicos, clicar perto do alto ou do pé de uma folha não punha o cursor (a tela achava que era o cabeçalho). '
            '3) O Ctrl+G tinha ficado para o Ir Para, mas ele é o Alinhar à Direita. Os três foram consertados na v0.6.160 e têm teste.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.160.html')
