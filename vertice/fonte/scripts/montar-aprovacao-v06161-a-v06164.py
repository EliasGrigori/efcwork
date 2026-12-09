"""Vértice Docs — páginas de aprovação das v0.6.161 a v0.6.164 (lote 0.7.8c e 0.7.9 Mala Direta), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06161-a-v06164.py <pasta com v0.6.16x/fotos> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.tab{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}.tab th,.tab td{border:1px solid #d8cfbd;padding:5px 8px;text-align:left;vertical-align:top}'
         '.tab th{background:#f3ecdc}.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}'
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
        figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(p, k)}" alt="{html.escape(leg)}"></figure>' for leg, k, p in [(f[0], f[1], f[2] if len(f) > 2 else pasta) for f in fotos])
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>08/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B, C = 'A. O que entrou', 'B. Números e limites', 'C. Perguntas (a recomendada é a A)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.164):</b> 1.052 regras (17 novas); navegador 276/276 (2 pulados pelo servidor de teste); as 39 suítes do Documento da lista passam; '
         'Revisão (alterações, comentários, comparar, ortografia) e Referências (bibliografia, campos do Word 16/16, códigos, legendas, notas, sumário) passam; '
         'a testar-partes-doc dá 8 de 9: o caso que falta usa um Word de teste que fica na pasta do Cwork e não está nesta máquina (falha igual na v0.6.160 publicada); '
         'as do lote anterior passam (modelos 20, efeitos 13, exibir 17, localizar 19, fonte 14, estilos 16, parágrafo 11); paginação 6/6 contra o LibreOffice; ida e volta 55; Word de fora 5/5. '
         'Auditoria: Código e Rapidez sem piora; Segurança com os mesmos 2 avisos de sempre (a palavra SENHA no nome de uma constante de teste e numa linha da memória; nenhuma senha de verdade). '
         'O app (o que abre primeiro) foi de 1.287.172 para 1.298.642 bytes (+0,9%); o resto só carrega quando você usa.</p>')
nada = '<li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.161', '0.7.8c Dividir, Lado a Lado, Ler em Voz Alta, Acessibilidade, Inspecionar, Compatibilidade e Alt+arrastar', 'v0.6.161',
       '<div class="nums"><span>suíte nova 18/18 (na v0.6.160: 1/18)</span><span>7 regras novas</span><span>navegador 276/276</span></div>'
       '<ul><li>Ramo <code>lote0780</code>, em cima da v0.6.160 publicada. Ler em Voz Alta <b>como no Word</b> e Alt+arrastar <b>em bloco</b> (suas respostas).</li>' + nada + '</ul>' + COMUM,
       [
           ('V161-01', 'Efeitos de Forma embaixo do Contorno (a sugestão V158-05 que você aprovou)', A,
            '<p>Formato da Forma › Estilos de Forma agora é como no Word: <b>Preenchimento, Contorno e Efeitos de Forma</b> numa coluna. O botão Formatar Forma saiu da coluna; continua na setinha do grupo e no fim do Preenchimento.</p>',
            'Está bom?', [('Antes (v0.6.160)', 'antes-formato-forma'), ('Depois', 'depois-formato-forma'), ('Efeitos de Forma', 'efeitos-forma')]),
           ('V161-02', 'Enter no fim do Título: o parágrafo novo é Normal (a V160-07, opção A)', A,
            '<p>Como no Word: Enter no fim de um Título faz o parágrafo seguinte no estilo que o Título manda (no Título 1 a 9, o Normal). Enter no meio do Título continua Título nas duas partes.</p>',
            'Está bom?', [('Título e o parágrafo Normal depois do Enter', 'enter-titulo')]),
           ('V161-03', 'Exibir › Janela › Dividir', A,
            '<p>A tela fica em duas partes do <b>mesmo documento</b>. A de baixo também edita: o que muda numa aparece na outra, e o Ctrl+Z desfaz nas duas. A barra do meio arrasta; <b>dois cliques na barra tiram a divisão</b> (ou clique em Dividir de novo).</p>',
            'Está bom?', [('Antes (v0.6.160)', 'antes-exibir'), ('Depois', 'depois-exibir'), ('Dividir', 'dividir')]),
           ('V161-04', 'Exibir Lado a Lado, Rolagem Sincronizada e Redefinir Posição da Janela', A,
            '<p>Escolha o outro documento: um <b>documento do Vértice</b>, uma <b>versão deste</b> (Histórico de Versões) ou um <b>.docx</b>. Ele aparece ao lado com as folhas. <b>Rolagem Sincronizada</b> (ligada ao abrir) faz os dois rolarem juntos; '
            'a barra entre eles arrasta e <b>Redefinir Posição da Janela</b> volta as metades iguais. Clicar em Exibir Lado a Lado de novo fecha.</p>',
            'Está bom?', [('Comparar Lado a Lado', 'janela-lado'), ('Os dois lado a lado', 'lado-a-lado')]),
           ('V161-05', 'Revisão › Ler em Voz Alta', A,
            '<p>Como no Word: abre a barra e já lê do cursor (ou só o texto escolhido), parágrafo por parágrafo. A <b>palavra lida fica amarela</b> e o parágrafo com fundo azul claro; a folha rola junto. '
            'Botões Anterior, Reproduzir/Pausar e Próximo; em Configurações, a <b>Velocidade</b> e a <b>Voz</b> (as do navegador, as de português primeiro), que ficam guardadas. '
            'Teclas do Word: Ctrl+Alt+Espaço abre e fecha, Ctrl+Espaço pausa, Ctrl+seta esquerda/direita troca o parágrafo, Alt+seta muda a velocidade.</p>',
            'Está bom?', [('Antes (v0.6.160)', 'antes-revisao'), ('Depois', 'depois-revisao'), ('Lendo (a palavra pintada)', 'ler-voz'), ('Configurações', 'ler-voz-config')]),
           ('V161-06', 'Revisão › Verificar Acessibilidade', A,
            '<p>Painel à direita com <b>Erros, Avisos e Dicas</b>. Erros: texto alternativo ausente (imagem, gráfico, forma sem texto) e cabeçalho de tabela ausente. Avisos: contraste difícil de ler, texto de link pouco claro, células mescladas, objeto não embutido e caracteres em branco repetidos. '
            'Dicas: nível de título pulado e documento sem Títulos. Clicar num item leva até ele e mostra o porquê e as <b>ações recomendadas</b> (Adicionar uma descrição, Marcar como decorativa, Alinhado com o Texto, Usar a 1ª linha como cabeçalho, Cor da Fonte Automática). O painel confere de novo a cada mudança. '
            'Na setinha do botão está o Texto Alternativo.</p>',
            'Está bom?', [('O painel com os erros', 'acessibilidade')]),
           ('V161-07', 'Arquivo › Verificar se Há Problemas › Inspecionar Documento', A,
            '<p>As categorias do Word: Comentários, Revisões e Versões; Propriedades do Documento e Informações Pessoais; Dados XML Personalizados; Cabeçalhos, Rodapés e Marcas d’Água; Texto Oculto; Conteúdo Invisível. '
            '<b>Inspecionar</b> diz o que achou; <b>Remover Tudo</b> em cada uma. O mesmo menu tem Verificar Acessibilidade e Verificar Compatibilidade.</p>',
            'Está bom?', [('Antes (v0.6.160)', 'antes-arquivo'), ('Depois', 'depois-arquivo'), ('O menu', 'menu-problemas'), ('O que procurar', 'inspecionar-1'), ('O resultado', 'inspecionar-2')]),
           ('V161-08', 'Verificar Compatibilidade', A,
            '<p>Mostra o modo do arquivo (Word 2013 ou posterior, ou modo de compatibilidade) e o que o <b>Word 97-2003, 2007 e 2010</b> não mostram deste documento (efeitos de texto, controles, equações, SmartArt, gráficos, formas, efeitos artísticos, imagem decorativa, comentários resolvidos...), quantas vezes e em qual versão. As caixinhas escolhem as versões.</p>',
            'Está bom?', [('O verificador', 'compatibilidade')]),
           ('V161-09', 'Alt + arrastar: bloco de texto em coluna', A,
            '<p>Segure Alt e arraste: escolhe um retângulo, um pedaço de cada linha. <b>Negrito, cor e as outras formatações valem para todo o bloco</b>; Delete apaga o bloco; <b>Ctrl+C copia uma linha por pedaço</b>.</p>',
            'Está bom?', [('O bloco escolhido', 'bloco')]),
           ('V161-10', 'Números e limites', B,
            '<p>Limites novos: <b>L-85</b> (o outro documento do Lado a Lado fica só para ler; no Word as duas janelas editam: para mudar o outro, abra ele). '
            '<b>L-86</b> (no Dividir, a parte de baixo mostra o texto corrido, sem as folhas; com o cursor nela, a faixa vale para o que está escolhido embaixo). '
            '<b>L-87</b> (Ler em Voz Alta usa as vozes que o navegador e o Windows têm; sem voz em português, lê com a voz padrão). '
            '<b>L-88</b> (Acessibilidade não confere a ordem de leitura das caixas de texto nem cores que vêm do estilo; o aviso de acessibilidade na barra de baixo do Word não foi feito). '
            '<b>L-89</b> (em Inspecionar, Remover Tudo de Comentários, Revisões e Versões apaga os comentários, aceita as alterações e apaga as versões guardadas). '
            '<b>L-90</b> (a Compatibilidade só mostra; o botão Converter do Word não entrou).</p>', 'Está bom?', []),
           ('V161-11', 'A faixa cabendo em 1366 px', C,
            '<p class="pergunta">Os grupos novos empurravam botões para o "Mais" na tela de 1366: o Cwork (Arquivo), o Comparar e o Proteger (Revisão) e o Do Vértice (Exibir). Para tudo caber, deixei <b>pequenos (só o desenho)</b>: Dividir, Exibir Lado a Lado, Rolagem e Redefinir (Exibir › Janela), '
            'o Desenvolvedor (Exibir › Mostrar), Ler em Voz Alta e Verificar Acessibilidade (Revisão), e o Verificar se Há Problemas (Arquivo, junto do Imprimir Marcações). '
            '<b>A (recomendada):</b> fica assim. <b>B:</b> botões grandes como no Word, e na tela de 1366 esses grupos vão para o "Mais".</p>',
            'A ou B?', [('Exibir', 'depois-exibir'), ('Revisão', 'depois-revisao'), ('Arquivo', 'depois-arquivo')]),
       ], 'aprovacao-vertice-v0.6.161.html')

pagina('v0.6.162', '0.7.9a Mala Direta: destinatários e campos', 'v0.6.162',
       '<div class="nums"><span>suíte nova 20/20 nas três versões (na v0.6.160: 1/20)</span><span>10 regras novas</span></div>'
       '<ul><li>Destinatários de uma <b>Planilha do Vértice, .xlsx ou .csv</b> (sua resposta). A lista fica guardada dentro do documento.</li>' + nada + '</ul>',
       [
           ('V162-01', 'A aba Correspondências', A,
            '<p>Entre Referências e Revisão, como no Word: <b>Criar</b> (Envelopes e Etiquetas, na v0.6.164), <b>Iniciar Mala Direta</b> (Cartas, Envelopes, Etiquetas, Diretório e Documento Normal do Word), <b>Gravar e Inserir Campos</b>, <b>Visualizar Resultados</b> e <b>Concluir</b>.</p>',
            'Está bom?', [('Antes (v0.6.160)', 'antes-abas'), ('Depois', 'depois-aba'), ('Iniciar Mala Direta', 'menu-iniciar')]),
           ('V162-02', 'Selecionar Destinatários: Digitar uma Nova Lista e Usar uma Lista Existente', A,
            '<p><b>Nova Lista de Endereços</b> com as colunas do Word (Tratamento, Nome, Sobrenome, Empresa, Endereço 1 e 2, Cidade, Estado, CEP, País, Telefone, Email), Nova Entrada, Excluir Entrada e Personalizar Colunas. '
            '<b>Usar uma Lista Existente</b>: as Planilhas do Vértice, ou um <b>.xlsx</b> (escolhe a aba) ou <b>.csv</b> (ponto e vírgula ou vírgula, aspas do Excel), com "A primeira linha contém cabeçalhos" e a prévia.</p>',
            'Está bom?', [('Nova Lista', 'nova-lista'), ('Selecionar Tabela (do .csv)', 'usar-lista')]),
           ('V162-03', 'Editar Lista de Destinatários', A,
            '<p>Caixinha para cada registro (e Marcar todos), <b>clicar no nome da coluna classifica</b> (subindo, descendo, sem), <b>Filtrar registros</b> com até 6 condições (Igual a, Diferente de, Menor, Maior, Está em branco, Contém...) ligadas por E/Ou, e <b>Localizar Duplicatas</b> (desmarca as repetidas). Editar… volta à lista nova.</p>',
            'Está bom?', [('Destinatários com filtro', 'editar-lista')]),
           ('V162-04', 'Inserir Campo de Mesclagem e Realçar Campos', A,
            '<p>Na setinha, cada campo da lista; no botão, a janela com a lista (dois cliques inserem). O campo vai como o do Word (MERGEFIELD) e aparece como «Nome». <b>Realçar Campos de Mesclagem</b> pinta os campos de cinza.</p>',
            'Está bom?', [('Os campos na setinha', 'menu-campos'), ('Campos realçados', 'campos-realcados')]),
           ('V162-05', 'Bloco de Endereço, Linha de Saudação e Coincidir Campos', A,
            '<p><b>Bloco de Endereço</b>: tratamento, nome, empresa (opcional), endereço, cidade, estado, CEP e país (opcional), <b>sem as linhas vazias</b>, com a prévia registro a registro. <b>Linha de Saudação</b>: Prezado(a), Caro(a), Olá...; o jeito do nome (Sr. Silva, Sr. João Silva, João...); a pontuação; e a frase para quem não tem nome. '
            '<b>Coincidir Campos</b> diz qual coluna é cada parte (o Vértice já acerta os nomes parecidos).</p>',
            'Está bom?', [('Linha de Saudação', 'saudacao'), ('Bloco de Endereço', 'bloco-endereco'), ('Coincidir Campos', 'coincidir')]),
           ('V162-06', 'Números e limites', B,
            '<p><b>L-91</b> (a lista de destinatários fica dentro do documento no Vértice; no .docx os campos vão como os do Word, mas sem a fonte de dados ligada: o Word abre como documento comum com os «Campos»). '
            '<b>L-92</b> (a lista vem da Planilha ou do arquivo no momento em que você escolhe; mudou a planilha, escolha de novo).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.162.html')

pagina('v0.6.163', '0.7.9b Mala Direta: Regras, Visualizar Resultados e Concluir e Mesclar', 'v0.6.163',
       '<div class="nums"><span>Concluir: documento com as cartas e PDF</span></div>'
       '<ul><li>Concluir e Mesclar: <b>documento com as cartas e PDF</b>, sem um arquivo por registro e sem e-mail (suas respostas).</li>' + nada + '</ul>',
       [
           ('V163-01', 'Regras', A,
            '<p>As 9 do Word: <b>Perguntar, Preencher, Se...Então...Senão, Mesclar Número do Registro, Mesclar Número da Sequência, Próximo Registro, Próximo Registro Se, Definir Indicador e Ignorar Registro Se</b>. '
            'As com condição têm campo, comparação (Igual a, Diferente de, Menor, Maior, Está em branco...) e valor; números comparam como números e * e ? valem no Igual a. Gravam como os campos do Word (IF, ASK, FILLIN, NEXT, SKIPIF...).</p>',
            'Está bom?', [('O menu Regras', 'menu-regras'), ('Se...Então...Senão', 'regra-se')]),
           ('V163-02', 'Visualizar Resultados', A,
            '<p>Os «Campos» mostram os dados de um destinatário. Primeiro, Anterior, Próximo, Último e a caixa com o número e o nome do registro; <b>Localizar Destinatário</b> procura pelo texto (todos os campos ou um). Desligar volta aos «Campos».</p>',
            'Está bom?', [('Registro 1', 'visualizar-1'), ('Registro 2', 'visualizar-2')]),
           ('V163-03', 'Verificar Erros', A,
            '<p>Simula a mesclagem: diz quantas cartas sairão, as puladas pelo Ignorar Registro Se, os campos do texto que a lista não tem e os campos em branco em algum registro.</p>',
            'Está bom?', [('O relatório', 'verificar')]),
           ('V163-04', 'Concluir e Mesclar', A,
            '<p>Todos, o registro atual ou De… Até…. <b>Um documento com todos</b>: cria um documento novo com uma carta por registro, <b>cada uma começando em folha nova</b> (uma seção para cada, como no Word), sem os campos. '
            '<b>Imprimir ou PDF</b>: abre a janela de imprimir com todas as folhas; nela, "Salvar como PDF" faz o arquivo. As perguntas das regras Perguntar e Preencher aparecem nesta janela.</p>',
            'Está bom?', [('O menu', 'menu-concluir'), ('Concluir e Mesclar', 'concluir'), ('O documento com as cartas', 'cartas')]),
           ('V163-05', 'Números e limites', B,
            '<p><b>L-93</b> (com a Visualização ligada, os dados do registro mostrado ficam como resultado dos campos, como o Word guarda; o .docx salvo assim leva esses dados). '
            '<b>L-94</b> (campo de mala que vem de um Word com campos dentro de campos aparece certo na mesclagem; na Visualização, só os campos simples e as Regras feitas aqui).</p>', 'Está bom?', []),
           ('V163-06', 'Perguntar e Preencher: uma vez ou a cada carta?', C,
            '<p class="pergunta">No Word, Perguntar e Preencher perguntam <b>a cada carta</b> (a não ser com "Perguntar uma vez"). Com muitos registros isso vira dezenas de janelas. '
            '<b>A (recomendada):</b> pergunta <b>uma vez</b>, na janela do Concluir e Mesclar, e a resposta vale para todas. <b>B:</b> como no Word, uma pergunta por carta quando "Perguntar uma vez" estiver desmarcado.</p>',
            'A ou B?', []),
       ], 'aprovacao-vertice-v0.6.163.html')

pagina('v0.6.164', '0.7.9c Envelopes e Etiquetas', 'v0.6.164',
       '<div class="nums"><span>20 etiquetas Pimaco + Personalizada</span><span>7 envelopes do Word + Personalizado</span></div>'
       '<ul><li>Etiquetas <b>Pimaco e Personalizada</b>, com as regras do Word (sua resposta).</li>' + nada + '</ul>',
       [
           ('V164-01', 'Criar › Etiquetas', A,
            '<p>O endereço, <b>Página inteira com a mesma etiqueta</b> ou <b>Etiqueta única</b> (linha e coluna), e o produto: <b>Pimaco</b> Carta (6080/6180/6280, 6181, 6182, 6183, 6184, 6185, 6186, 6187, 6188, 6089, 8296, 8099F) e A4 (A4249, A4350, A4351, A4256, A4362, A4263/A4363, A4365, A4267/A4367), com o desenho da folha; '
            'ou <b>Personalizada</b> (papel, margens, distâncias, altura, largura, etiquetas por linha e linhas). <b>Novo Documento</b> cria a folha; <b>Imprimir ou PDF</b> vai direto.</p>',
            'Está bom?', [('Envelopes e Etiquetas', 'janela-etiquetas'), ('Personalizada', 'etiqueta-personalizada'), ('A folha (Pimaco 6180)', 'folha-etiquetas')]),
           ('V164-02', 'Criar › Envelopes', A,
            '<p>Destinatário, remetente (fica guardado neste aparelho; Omitir tira), tamanho do Word (Tamanho 10, DL, C5, C4, C6, Monarch, 6 3/4) ou Personalizado, e a posição do endereço (automática ou em cm). '
            '<b>Adicionar ao Documento</b> põe o envelope numa seção própria no começo (deitado, no tamanho dele); <b>Imprimir ou PDF</b> vai direto.</p>',
            'Está bom?', [('Envelopes', 'janela-envelopes'), ('O envelope no começo do documento', 'envelope-no-documento')]),
           ('V164-03', 'Mala direta de Etiquetas e de Envelopes', A,
            '<p>Iniciar Mala Direta › Etiquetas: escolha a etiqueta e o documento vira a folha (a 1ª para preencher, as outras com «Próximo Registro»). Ponha o Bloco de Endereço na 1ª e clique em <b>Atualizar Etiquetas</b>: todas copiam a 1ª. '
            'Concluir põe um destinatário em cada etiqueta. Iniciar › Envelopes faz o mesmo com o envelope (remetente guardado e o lugar do endereço).</p>',
            'Está bom?', [('Opções de Etiqueta', 'opcoes-etiqueta'), ('Depois do Atualizar Etiquetas', 'etiquetas-atualizadas'), ('Visualizar', 'etiquetas-visualizar'), ('Mescladas', 'etiquetas-mescladas')]),
           ('V164-04', 'Números e limites', B,
            '<p>As medidas das etiquetas Pimaco vêm da tabela de impressão dos fabricantes (margem superior, lateral, distâncias, altura, largura, por linha e linhas, em cm). Limites novos: '
            '<b>L-95</b> (a folha de etiquetas tem a margem de baixo 2 mm menor, para o parágrafo vazio que o Word exige depois da tabela caber na mesma folha). '
            '<b>L-96</b> (a posição automática do endereço no envelope é aproximada; dá para pôr em cm).</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.164.html')
