"""Vértice Docs — páginas de aprovação das v0.6.153 a v0.6.156 (0.7.6e e lote 0.7.7a a 0.7.7c), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06153-a-v06156.py <pasta com v0.6.15x/fotos> <pasta de saída>"""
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>06/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


def nums(linhas):
    return '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Antes</th><th>Medido</th></tr>' + ''.join(
        f'<tr{" class=acima" if acima else ""}><td>{a}</td><td>{b}</td><td>{c}</td><td>{d}</td></tr>' for a, b, c, d, acima in linhas) + '</table>'




A, B, C, S = 'A. O que entrou', 'B. Números e limites', 'C. Perguntas', 'D. Sugestões (só com o seu "aprovado")'
COMUM = ('<p><b>Regressão (no estado final, v0.6.156):</b> 1.018 regras; navegador 276/276 (2 pulados pelo servidor); das 40 suítes do Documento da lista, 39 passam e a testar-paragrafo-doc fica vermelha (pergunta V155-08); '
         'as 4 da Revisão, as 6 de Referências e as 4 novas passam; paginação 6/6 contra o LibreOffice; ida e volta 55; Word de fora 5/5. Auditoria igual à da v0.6.147 (Rapidez e Segurança contra a base antiga: nada novo). '
         'O app (o que abre primeiro) foi de 1.246.688 para 1.264.671 bytes (+1,4%); o resto só carrega quando você usa.</p>')
nada = '<li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.153', '0.7.6e Códigos de campo e Índice de Autoridades', 'v0.6.153',
       '<div class="nums"><span>suíte nova 13/13 (na v0.6.152: 1/13)</span><span>5 regras novas</span><span>navegador 276/276</span></div>'
       '<ul><li>Ramo <code>lote0760</code>, em cima da v0.6.152 publicada. O Índice de Autoridades entrou agora (sua resposta de hoje).</li>' + nada + '</ul>',
       [
           ('V153-01', 'O grupo Índice de Autoridades na aba Referências', A,
            '<p>Como no Word: <b>Marcar Citação</b>, <b>Inserir Índice de Autoridades</b> e <b>Atualizar Tabela</b>. Com isso a aba Referências do Word fica completa.</p>',
            'Está bom?', [('Antes (v0.6.152)', 'antes-referencias'), ('Depois', 'depois-referencias')]),
           ('V153-02', 'Códigos de campo (Alt+F9, Shift+F9, F11)', A,
            '<p><b>Alt+F9</b> mostra o código de todos os campos no lugar do resultado ({ DATE \\@ "dd/MM/yyyy" }, { PAGE }); de novo, volta. <b>Shift+F9</b> troca só o do cursor. <b>F11</b> e <b>Shift+F11</b> escolhem o próximo campo e o anterior. Só muda a tela: o arquivo fica igual.</p>',
            'Está bom?', [('Alt+F9 ligado', 'codigos-alt-f9')]),
           ('V153-03', 'Editar, travar e desvincular campos', A,
            '<p>Em Inserir › Partes Rápidas (no Word ficam no botão direito): <b>Editar Campo</b> (troca o código, por exemplo o formato da data), <b>Bloquear</b> (Ctrl+F11: o F9 não muda mais) e <b>Desbloquear</b> (Ctrl+Shift+F11), <b>Desvincular</b> (Ctrl+Shift+F9: vira texto comum), Próximo e Anterior.</p>',
            'Está bom?', []),
           ('V153-04', 'Marcar Citação e o índice por categoria', A,
            '<p>Escolha a lei, o processo ou a norma e Marcar Citação: citação longa (como sai no índice), abreviada (como está no texto) e a categoria (Casos, Estatutos, Regras, Tratados…). <b>Marcar Todas</b> procura as outras vezes no texto. O índice sai por categoria, em ordem, com os pontinhos e as páginas (passim com 5 ou mais). As marcas ficam escondidas e aparecem com o ¶.</p>',
            'Está bom?', [('Marcar Citação', 'janela-marcar-citacao'), ('Inserir Índice', 'janela-indice-autoridades'), ('O índice e as marcas com o ¶', 'depois-indice-marcas')]),
           ('V153-05', 'Números e limites', B, '<p>Vai como o Word grava (campos TA e TOA, w:fldLock). Limites: L-68 (o Alt+F9 não troca os campos que moram dentro do Sumário e dos índices) e L-71 (o F11 pode ser pego pelo navegador para a tela cheia; os botões fazem o mesmo).</p>' + COMUM, 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.153.html')

pagina('v0.6.154', '0.7.7a Janela Fonte e Área de Transferência', 'v0.6.154',
       '<div class="nums"><span>suíte nova 14/14 (na v0.6.152: 1/14)</span><span>12 regras novas</span></div>'
       '<ul><li>Janela Fonte <b>igual ao Word</b> e o painel <b>como no Word</b> (suas respostas de hoje).</li>' + nada + '</ul>',
       [
           ('V154-01', 'Fonte: Efeitos de Texto e a setinha da janela; Área de Transferência com Pincel e a setinha do painel', A,
            '<p>Na Página Inicial: o botão <b>Efeitos de Texto e Tipografia</b> (Contorno, Sombra, Relevo, Baixo-relevo, Sombreamento e Borda do Caractere), a setinha do grupo Fonte (janela Fonte), o <b>Pincel de Formatação</b> e a setinha do grupo Área de Transferência (o painel). O Colar ganhou Mesclar Formatação e Colar Especial.</p>',
            'Está bom?', [('Antes (v0.6.152)', 'antes-inicio'), ('Depois', 'depois-inicio'), ('Efeitos de Texto', 'menu-efeitos')]),
           ('V154-02', 'A janela Fonte (Ctrl+D)', A,
            '<p>Aba <b>Fonte</b>: fonte, estilo, tamanho, cor, sublinhado com estilo (simples, duplo, grosso, pontilhado, tracejado, ondulado, só palavras) e cor, tachado, tachado duplo, sobrescrito, subscrito, versalete, todas em maiúsculas, oculto, contorno, sombra, relevo, baixo-relevo e sinal de ênfase. Aba <b>Avançado</b>: escala, espaçamento (expandido ou condensado), posição (elevado ou rebaixado) e kerning. Prévia embaixo e <b>Definir como Padrão</b> (o Normal deste documento).</p>',
            'Está bom?', [('Aba Fonte', 'janela-fonte'), ('Aba Avançado', 'janela-fonte-avancado'), ('No celular', 'celular-janela-fonte')]),
           ('V154-03', 'Pincel de Formatação, Ctrl+Shift+C e Ctrl+Shift+V', A,
            '<p>Um clique no Pincel pinta uma vez (arraste por cima do texto ou clique numa palavra); <b>dois cliques</b> deixam ligado até o Esc. Com o cursor ou o parágrafo inteiro, o formato do parágrafo vai junto, como no Word. Ctrl+Shift+C copia o formato e Ctrl+Shift+V cola; sem formato copiado, o Ctrl+Shift+V continua colando só o texto.</p>', 'Está bom?', []),
           ('V154-04', 'Colar Especial, Mesclar e o painel da Área de Transferência', A,
            '<p><b>Colar Especial</b> (Ctrl+Alt+V): Formato HTML, Texto não formatado, Mesclar formatação ou Imagem. <b>Mesclar</b> cola com a letra daqui, mantendo negrito, itálico e sublinhado. O <b>painel</b> guarda os últimos 24 copiados ou recortados nos documentos (só neste aparelho, somem ao fechar o app): clique para colar, Colar Tudo, Limpar Tudo e a lixeira de cada um.</p>',
            'Está bom?', [('O painel', 'painel-transferencia')]),
           ('V154-05', 'Números e limites', B, '<p>Tudo vai como o Word grava no w:rPr (smallCaps, dstrike, u com cor, w, spacing, position, kern, vanish, outline, shadow, emboss, imprint, em, shd, bdr); o oculto não sai no PDF. Limites: L-64 (a escala aparece aproximada na tela; no arquivo vai exata), L-65 (efeitos modernos do Word, como brilho e reflexo, ficam fora; o painel guarda só cópias feitas no Vértice) e L-66 (Guia Fonético e Circundar Caracteres, da escrita asiática, ficam fora).</p>' + COMUM, 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.154.html')

pagina('v0.6.155', '0.7.7b Parágrafo e Letra Capitular', 'v0.6.155',
       '<div class="nums"><span>suíte nova 11/11 (na v0.6.152: 1/11)</span><span>15 regras novas</span></div>'
       '<ul><li>Letra Capitular <b>nas duas formas</b> (sua resposta de hoje). A janela Parágrafo já existia desde a v0.6.108: agora tem as abas do Word.</li>' + nada + '</ul>',
       [
           ('V155-01', 'Parágrafo: Classificar, Sombreamento e Bordas; Inserir › Letra Capitular', A,
            '<p>Na Página Inicial › Parágrafo: <b>Classificar</b>, <b>Sombreamento</b> e <b>Bordas</b>, como no Word. No Inserir › Texto: <b>Letra Capitular</b>.</p>',
            'Está bom?', [('Antes (v0.6.152)', 'antes-inicio'), ('Depois', 'depois-inicio'), ('Menu Bordas', 'menu-bordas')]),
           ('V155-02', 'A janela Parágrafo com as duas abas do Word', A,
            '<p><b>Recuos e espaçamento</b>: alinhamento (com Distribuído), <b>Nível do tópico</b> (entra no Sumário), <b>Direção</b>, recuos com <b>Espelhar recuos</b> e o espaçamento. <b>Quebras de linha e de página</b>: órfãs e viúvas, manter com o próximo, manter linhas juntas, quebra antes e as exceções (Suprimir números de linha, Não hifenizar). Botão <b>Tabulação…</b> embaixo.</p>',
            'Está bom?', [('Recuos e espaçamento', 'janela-paragrafo'), ('Quebras de linha e de página', 'janela-paragrafo-quebras')]),
           ('V155-03', 'Tabulação desenhada na folha', A,
            '<p>Paradas Esquerda, Centralizada, Direita e Decimal com preenchimento (pontinhos, traços ou linha), contadas da margem como no Word, e as paradas padrão. Ficam certas na tela, na contagem das páginas e na impressão: "Nome do coletor ........ Data" com a Data acabando em 12 cm.</p>',
            'Está bom?', [('Janela Tabulação', 'janela-tabulacao'), ('Tabulação, capitular e a caixa na folha', 'depois-folha')]),
           ('V155-04', 'Bordas e Sombreamento', A,
            '<p>Borda inferior, superior, esquerda, direita, nenhuma, todas, externas e internas; dois parágrafos seguidos com a mesma borda viram <b>uma caixa só</b>, como no Word. <b>Linha Horizontal</b> põe a linha de lado a lado. A janela <b>Bordas e Sombreamento</b> tem Nenhuma, Caixa, Sombra e Personalizada, estilo (simples, dupla, pontilhada…), cor, largura e o preenchimento.</p>',
            'Está bom?', []),
           ('V155-05', 'Classificar, Distribuído e direção', A,
            '<p><b>Classificar</b> os parágrafos escolhidos por texto, número ou data, crescente ou decrescente, com ou sem cabeçalho (o formato vai junto). <b>Distribuído</b> (Ctrl+Shift+J) espalha até a última linha. Direção da direita para a esquerda pela janela.</p>', 'Está bom?', []),
           ('V155-06', 'Letra Capitular', A,
            '<p>Capitular (no texto, ocupando 3 linhas) ou Na Margem, e Nenhuma devolve a letra. Opções: fonte, linhas e distância do texto. Vai como o Word grava (framePr dropCap).</p>', 'Está bom?', []),
           ('V155-07', 'Números e limites', B, '<p>Limite L-67: (a) a parada Barra é gravada, mas não desenhada; (b) parágrafo sem paradas próprias continua com o Tab de passo fixo; (c) a altura da capitular é calculada pelas linhas; (d) a caixa junta só parágrafos vizinhos com a mesma borda. Tipografia asiática (W109) fica fora.</p>' + COMUM, 'De acordo?', []),
           ('V155-08', 'Pergunta: o teste antigo da janela Parágrafo', C,
            '<p class="pergunta">O teste <code>testar-paragrafo-doc</code> (da v0.6.108) marca "Manter com o próximo" logo que a janela abre. Com as abas do Word, esse campo fica na aba <b>Quebras de linha e de página</b>, então o teste para ali e o resto cai junto. Numa cópia local com só o clique na aba antes, ele passa 11 de 11. '
            '<b>A (recomendado):</b> o teste passa a clicar na aba antes de marcar. <b>B:</b> deixar o "Manter com o próximo" também na primeira aba.</p>'
            '<p class="alerta">Erro meu, já corrigido: a suíte nova tinha sido gravada por cima desse teste antigo. Ele voltou como estava (commit à parte) e a nova se chama <code>testar-paragrafo-word-doc</code>.</p>', 'A ou B?', []),
           ('V155-09', 'Pergunta: o teste testar-documento (de antes deste lote)', C,
            '<p class="pergunta">O teste <code>testar-documento</code> (fora da lista da regressão) já falhava na v0.6.152 publicada: ele espera "\\trecuado com tab", mas a AutoCorreção da v0.6.146 põe a maiúscula depois do Tab ("\\tRecuado com tab"), como o Word faz. '
            '<b>A (recomendado):</b> o teste passa a esperar a maiúscula, como o Word. <b>B:</b> a AutoCorreção não põe maiúscula depois do Tab.</p>', 'A ou B?', []),
       ], 'aprovacao-vertice-v0.6.155.html')

pagina('v0.6.156', '0.7.7c Estilos e aba Design', 'v0.6.156',
       '<div class="nums"><span>suíte nova 16/16 (na v0.6.152: 2/16)</span><span>4 regras novas</span></div>'
       '<ul><li>Painel de Estilos <b>ao lado</b> (no celular embaixo) e os <b>temas do Word</b> (suas respostas de hoje).</li>' + nada + '</ul>',
       [
           ('V156-01', 'A galeria de Estilos com os estilos rápidos do Word', A,
            '<p>Normal, Sem Espaçamento, Títulos 1 a 3, Título, Subtítulo, Ênfase Sutil, Ênfase, Ênfase Intensa, Forte, Citação, Citação Intensa, Referência Sutil, Referência Intensa, Título do Livro e Parágrafo da Lista (criados no documento só quando usados), e embaixo Criar um Estilo, Limpar Formatação e Aplicar Estilos. A setinha do grupo abre o painel.</p>',
            'Está bom?', [('A galeria', 'galeria-estilos')]),
           ('V156-02', 'O painel de Estilos', A,
            '<p>Os estilos do documento com <b>Mostrar Visualização</b> (o nome no jeito do estilo) e Mostrar todos; o do cursor fica aceso; um clique aplica. No menu de cada um: <b>Atualizar para Corresponder à Seleção</b>, <b>Modificar…</b> e <b>Excluir</b> (os do Word não se excluem). Embaixo: Novo Estilo, <b>Inspetor de Estilo</b> (o estilo e o formato direto do parágrafo e do texto, com Limpar) e Gerenciar Estilos. Ctrl+Shift+S abre Aplicar Estilos pelo nome.</p>',
            'Está bom?', [('Painel com o Inspetor', 'painel-estilos'), ('No celular', 'celular-painel-estilos'), ('Tema escuro', 'escuro-painel-estilos')]),
           ('V156-03', 'Criar e Modificar Estilo', A,
            '<p>Nome, tipo (parágrafo ou caractere), baseado em, estilo do parágrafo seguinte, fonte, tamanho, cor, negrito, itálico, sublinhado, alinhamento, entre linhas, antes, depois e recuos, com a prévia e "Adicionar à galeria". Modificar muda todo texto que usa o estilo.</p>',
            'Está bom?', [('Criar Novo Estilo', 'janela-estilo')]),
           ('V156-04', 'A aba Design', A,
            '<p><b>Temas</b> (Office, Office 2013 - 2022, Office 2007 - 2010, Faceta, Íon, Retrospectiva, Integral), <b>Conjunto de Estilos</b>, <b>Cores</b>, <b>Fontes</b>, <b>Espaçamento entre Parágrafos</b>, <b>Definir como Padrão</b> (os documentos novos deste aparelho nascem assim), <b>Cor da Página</b> (só na tela, como o Word) e <b>Bordas da Página</b> (aba nova Borda da Página na janela Bordas e Sombreamento).</p>',
            'Está bom?', [('Antes (v0.6.152)', 'antes-design'), ('Depois', 'depois-design'), ('Borda da Página', 'janela-borda-pagina'), ('Tema Faceta, Linhas (Simples), cor e borda', 'depois-folha')]),
           ('V156-05', 'Números e limites', B, '<p>Vai como o Word grava (styles.xml, theme1.xml, w:background, w:pgBorders); a cor do tema nos estilos também troca com Cores. Limites: L-69 (as cores dos temas além do Office podem ter pequena diferença; Efeitos do Design fica fora) e L-70 (Cor da Página só na tela; borda da página com arte não; a borda vai para todas as seções).</p>' + COMUM, 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.156.html')
