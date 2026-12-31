"""Vértice Docs — páginas da v0.6.298 a v0.6.305 (oito juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06305.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import os
base = open(os.path.join(os.path.dirname(__file__), 'montar-aprovacao-v06289.py'), encoding='utf-8').read().split("pagina('v0.6.287'")[0]
HOJE = os.environ.get('HOJE', '31/12/2026')
base = base.replace('27/12/2026 · ', HOJE + ' · ').replace('como você pediu em 27/12', 'como você pediu em 30/12').replace('As três versões (v0.6.287 a v0.6.289)', 'As oito versões (v0.6.298 a v0.6.305)').replace('Testes das três juntas', 'Testes das oito juntas')
exec(base)

pagina('v0.6.298', 'Controlar Alterações completo (0.8.94)', NUMS(3) + COMUM + TESTES,
       [
           ('V298-01', 'Inserir uma linha marcava a tabela inteira', D, AR + '<p><b>É o mais importante:</b> com o controle ligado, inserir uma linha marcava a tabela toda como nova. Quem rejeitasse a mudança perdia o texto da tabela.</p><p>Agora só a linha nova fica marcada.</p>', 'De acordo?', AD('linha')),
           ('V298-02', 'Imagem apagada fica marcada', D, AR + '<p>A imagem sumia na hora, sem deixar marca, e não dava para rejeitar. Agora ela aparece como excluída até alguém aceitar.</p>', 'De acordo?', AD('imagem')),
           ('V298-03', 'Juntar e separar parágrafos', D, AR + '<p>Com o controle ligado, juntar dois parágrafos com Backspace ou Delete não fazia nada. Agora junta e fica marcado, como no Word. Vale também para apagar o que outra pessoa inseriu.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.298.html')

pagina('v0.6.299', 'Comparar também a formatação e as imagens (0.8.95)', NUMS(2) + COMUM + TESTES,
       [
           ('V299-01', 'Mostra letra, alinhamento e imagem que mudaram', C, '<p>Antes o Comparar só via as palavras. A imagem que saiu nem aparecia. Na janela há uma caixa para desligar a formatação, se você quiser ver só o texto.</p>', 'Está bom?', AD('compformato')),
           ('V299-02', 'Tabela com campos do Word', C, '<p>Era o limite da v0.6.296: entrava sem marca. Agora é comparada também.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.299.html')

pagina('v0.6.300', 'Notas, sumário e comentários (0.8.96)', NUMS(4) + COMUM + TESTES,
       [
           ('V300-01', 'O comentário mostra o negrito do Word', D, AR + '<p>E editar um comentário ou uma nota não tira mais a formatação do que você não mexeu.</p>', 'De acordo?', AD('coment')),
           ('V300-02', 'Referência Cruzada para nota de rodapé', C, '<p>E a opção "acima ou abaixo". Atualiza com F9, como no Word.</p>', 'Está bom?', [('Agora', 'd-refnota')]),
           ('V300-03', 'Título dentro de tabela entra no sumário', C, '<p>Antes ficava de fora.</p>', 'Está bom?', []),
           ('V300-04', 'Celular: o lápis do comentário não abria', D, AR + '<p>Tocar no lápis só escolhia o comentário. Agora abre para editar.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.300.html')

pagina('v0.6.301', 'Copiar e colar, parte 2 (0.8.97)', NUMS(4) + COMUM + TESTES,
       [
           ('V301-01', 'Notas e comentários vão junto', C, '<p>De um documento para outro, em Texto de Arquivo e ao colar do Word.</p>', 'Está bom?', AD('colarnota')),
           ('V301-02', 'Copiar no mesmo documento dividia a mesma nota', D, AR + '<p>As duas marcas apontavam para a mesma nota: mudar uma mudava a outra. Agora a cópia tem a dela.</p>', 'De acordo?', []),
           ('V301-03', 'Nota apagada continuava contando', D, AR + '<p>Num arquivo do Word, a nota apagada ainda contava na numeração e ia para o arquivo salvo.</p>', 'De acordo?', []),
           ('V301-04', 'Cópia grande entre duas abas', C, '<p>Antes, acima de 1,5 MB (duas ou três fotos) entrava só o texto. Agora vai até uns 60 MB.</p><p class="alerta"><b>Limite que fica:</b> imagem que está em outro site não vem. O navegador não deixa.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.301.html')

pagina('v0.6.302', 'Excel: altura da linha e a vista de cada aba (0.8.98)', NUMS(4) + COMUM + TESTES,
       [
           ('V302-01', 'A linha cresce com o texto', C, '<p>Arquivo feito por outro programa abria com o texto cortado. Agora a linha abre na altura certa, e acompanha quando você digita ou liga Quebrar Texto. Altura escolhida à mão não muda.</p>', 'Está bom?', AD('altura')),
           ('V302-02', 'Cada aba volta onde você parou', C, '<p>A célula escolhida e o ponto da tela, ao reabrir e no arquivo do Excel. O Excel abre na aba em que você estava.</p>', 'Está bom?', []),
           ('V302-03', 'Planilha muito grande travava ao salvar como Excel', D, AR + '<p>Desde a v0.6.285 ela era montada de uma vez, com a tela presa. Voltou a ser montada aos poucos.</p>', 'De acordo?', []),
           ('V302-04', 'O .ods perdia o zoom', D, AR + '<p>Saía sempre com 100%.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.302.html')

pagina('v0.6.303', 'Tabela dinâmica (0.8.99)', NUMS(6) + COMUM + TESTES,
       [
           ('V303-01', 'Mostrar valores como, completo', C, '<p>Diferença para o anterior, soma acumulada, posição, % do grupo e os outros do Excel. Conferi o "% de" com um arquivo calculado pelo próprio Excel: 126 células, todas iguais. Os outros, com a documentação e o LibreOffice.</p>', 'Está bom?', [('A janela', 'd-como'), ('Diferença para o anterior', 'd-dif')]),
           ('V303-02', 'Valores um embaixo do outro', C, '<p>Com dois valores ou mais, aparece "Valores" em Colunas. Arraste para Linhas, ou toque nele.</p>', 'Está bom?', [('Valores em Linhas', 'd-emlinhas')]),
           ('V303-03', 'Mais contas', C, '<p>Contar Números, Produto, e desvio e variância da população.</p>', 'Está bom?', []),
           ('V303-04', 'Menu que fechava sem fazer nada', D, AR + '<p>Às vezes, ao escolher um item logo depois de fechar outro menu, o menu sumia e nada acontecia. Era nos três editores.</p>', 'De acordo?', []),
           ('V303-05', 'Documento: Ir Para não saía do lugar', D, AR + '<p>Com a janela Ir Para na frente do texto, "Página 1" rolava a tela mas o cursor ficava onde estava, e "Linha 9" podia não ir.</p>', 'De acordo?', []),
           ('V303-T1', 'Um teste antigo precisa da sua autorização', 'Preciso da sua resposta', '<p class="pergunta">O desvio padrão da amostra (DesvPad) também está pronto, mas um teste antigo diz que ele tem de continuar guardado, sem abrir. Deixei desligado. Só mudo teste antigo com o seu aprovado.</p>', 'Posso atualizar esse teste e ligar o DesvPad?', []),
       ], 'aprovacao-vertice-v0.6.303.html')

pagina('v0.6.304', 'Lista de arquivos mais leve (0.9.00)', NUMS(1) + COMUM + TESTES,
       [
           ('V304-01', 'A lista não lê mais os arquivos inteiros', C, '<p>Medido com 1.500 arquivos inventados (600 MB): a tela Início abria em <b>1,1 segundo</b> e agora abre em <b>0,2</b>. No celular o ganho deve ser maior. A primeira vez depois da atualização ainda é a lenta.</p><p>Vale quando há mais de 450 arquivos ou mais de 30 MB; abaixo disso já era rápido. Se você tiver uma aba antiga aberta, ela continua funcionando.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.304.html')

pagina('v0.6.305', 'Revisão geral (0.9.01)', NUMS(2) + COMUM + TESTES,
       [
           ('V305-01', 'Revisão com os robôs', D, '<p>' + N['robos'] + '</p>', 'De acordo?', []),
           ('V305-02', 'Os 7 dias para a v1.0.0', C, '<p>Contam a partir desta versão, com você usando no trabalho de verdade. Se aparecer algo, eu conserto e a contagem recomeça.</p>', 'Começamos a contar?', []),
       ], 'aprovacao-vertice-v0.6.305.html')
