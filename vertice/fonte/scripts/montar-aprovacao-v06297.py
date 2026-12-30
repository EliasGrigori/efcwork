"""Vértice Docs — páginas da v0.6.290 a v0.6.297 (oito juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06297.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import os
base = open(os.path.join(os.path.dirname(__file__), 'montar-aprovacao-v06289.py'), encoding='utf-8').read().split("pagina('v0.6.287'")[0]
base = base.replace('27/12/2026 · ', '30/12/2026 · ').replace('como você pediu em 27/12', 'como você pediu em 30/12').replace('As três versões (v0.6.287 a v0.6.289)', 'As oito versões (v0.6.290 a v0.6.297)').replace('Testes das três juntas', 'Testes das oito juntas')
exec(base)

pagina('v0.6.290', 'Propor mudança também no Documento (0.8.86)', NUMS(3) + COMUM + TESTES,
       [
           ('V290-01', 'Quem só lê pode propor mudança no texto', C, '<p>Antes só a planilha tinha isso. Agora, no documento da nuvem, quem só lê toca num parágrafo, muda e manda a proposta. O documento não muda até alguém aprovar.</p>', 'Está bom?', [('Mudando um parágrafo', 'd-propor'), ('O rascunho antes de enviar', 'd-rascunho')]),
           ('V290-02', 'Quem aprova vê o que saiu e o que entrou', C, '<p>As palavras que saíram aparecem riscadas e as novas sublinhadas, na própria folha. Vale também dentro das tabelas.</p>', 'Está bom?', [('A tela de quem decide', 'd-decidir')]),
           ('V290-03', 'O aviso no Cwork ainda fala em células', C, '<p class="alerta">No sino do Cwork, a proposta de documento aparece como "células mudadas". Para trocar a palavra preciso mexer no Cwork, com a conversa dele pausada.</p>', 'Posso trocar quando a conversa do Cwork estiver pausada?', []),
       ], 'aprovacao-vertice-v0.6.290.html')

pagina('v0.6.291', 'Um Desfazer só entre as janelas (0.8.87)', NUMS(2) + COMUM + TESTES,
       [
           ('V291-01', 'Documento em duas janelas', C, '<p>Ctrl+Z numa janela desfaz também o que foi escrito na outra. Antes, cada troca de janela recomeçava o Desfazer.</p>', 'Está bom?', []),
           ('V291-02', 'Quadro: arrastar já no primeiro toque', C, '<p>Na janela que só acompanhava, o primeiro toque só passava a edição. Agora o mesmo toque já arrasta.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.291.html')

pagina('v0.6.292', 'Excel: o que ainda ficava de fora (0.8.88)', NUMS(7) + COMUM + TESTES,
       [
           ('V292-01', 'Filtro de data por ano e mês', C, '<p>Como no Excel. Também "neste trimestre", "de janeiro até hoje" e duas condições (E / Ou). O filtro por cor agora vai e volta no .xlsx.</p>', 'Está bom?', AD('filtrodata', 'Antes: uma data por linha', 'Agora: por ano e mês')),
           ('V292-02', 'Logotipo no cabeçalho da impressão', C, '<p>Com negrito, tamanho e cor no texto, primeira página diferente, pares e ímpares, e o número em que começa a contar. Vai e volta no Excel.</p>', 'Está bom?', [('A janela do cabeçalho', 'd-cabxl')]),
           ('V292-03', 'Área de impressão em partes, que acompanha as linhas', D, AR + '<p>Inserir ou excluir linhas não mudava a área de impressão, as quebras nem os títulos: podia sair folha cortada. Agora acompanham.</p>', 'De acordo?', []),
           ('V292-04', 'Nome que vale só numa aba', C, '<p>O mesmo nome pode existir em duas abas, cada um com o seu valor, como no Excel.</p>', 'Está bom?', [('Gerenciador de Nomes', 'd-nomes')]),
           ('V292-05', 'Nome com ponto não funcionava', D, AR + '<p>Um nome como Meta.Cloro era aceito, mas a conta dava erro.</p>', 'De acordo?', []),
           ('V292-06', 'Links, plano de fundo e cores', C, '<p>Link para arquivo e para nome, plano de fundo da aba (Layout da Página › Plano de Fundo), e regras de formatação condicional que antes ficavam só guardadas.</p>', 'Está bom?', []),
           ('V292-T1', 'Um teste antigo precisa da sua autorização', 'Preciso da sua resposta', '<p class="pergunta">Um teste da v0.6.11 espera o aviso "um filtro que veio do Excel saiu". Agora o filtro de data do Excel não sai mais, então o aviso seria falso. O sistema está certo; é o teste que ficou velho. Só mudo teste antigo com o seu aprovado.</p>', 'Posso atualizar esse teste?', []),
       ], 'aprovacao-vertice-v0.6.292.html')

pagina('v0.6.293', 'Word: o que ainda ficava de fora (0.8.89)', NUMS(6) + COMUM + TESTES,
       [
           ('V293-01', 'Colar do Word, do Excel e da internet', D, AR + '<p><b>É o mais importante:</b> ao colar no Documento, só entrava o texto. A tabela virava linhas soltas (a do Excel, palavras coladas) e a lista virava texto comum.</p><p>Agora vêm negrito, cor, listas, tabelas, links e títulos. Da internet, entra com a letra do seu documento, como o Word faz.</p>', 'De acordo?', AD('colar', 'Do Word, antes', 'Do Word, agora') + AD('site', 'Da internet, antes', 'Da internet, agora')),
           ('V293-02', 'De um documento para outro', D, AR + '<p>Copiar de um documento do Vértice e colar em outro perdia a tabela, a figura e a lista. Agora vão juntas.</p><p>Texto de Arquivo tinha um defeito pior: a figura podia aparecer trocada. Consertado.</p>', 'De acordo?', []),
           ('V293-03', 'Logotipo no cabeçalho e no rodapé', C, '<p>Antes aparecia o aviso "imagem no cabeçalho chega depois".</p>', 'Está bom?', [('Agora', 'd-cabdoc')]),
           ('V293-04', 'Tabela com linhas de tamanhos diferentes', D, AR + '<p>A linha que começa mais para dentro aparecia no lugar errado, e os botões da tabela avisavam que não dava.</p>', 'De acordo?', AD('vao')),
           ('V293-05', 'Escrever dentro dos campos do Word', C, '<p>O campo de formulário que ocupa vários parágrafos agora abre para escrever, na própria folha.</p>', 'Está bom?', [('Agora', 'd-controle')]),
           ('V293-06', 'Imagem copiada junto com o texto da internet', C, '<p class="alerta"><b>Limite:</b> o navegador não deixa buscar a imagem de outro site. O texto entra e um aviso pede para copiar a imagem sozinha.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.293.html')

pagina('v0.6.294', 'Quadro (0.8.90)', NUMS(3) + COMUM + TESTES,
       [
           ('V294-01', 'O post-it mostra quando tem mais texto', D, AR + '<p>As reticências ficavam cortadas. "6…" aparecia como "6.", e parecia que o texto acabava ali.</p>', 'De acordo?', AD('reticencias')),
           ('V294-02', 'Kanban: o botão ficava por cima do nome', D, AR + '<p>O balão de comentar cobria o fim do nome do responsável.</p>', 'De acordo?', AD('kanban')),
           ('V294-03', 'Colar entre o Quadro, a Planilha e o Documento', D, AR + '<p>Do Excel para o Quadro: uma linha, um post-it, sem aspas sobrando. Do Quadro para a Planilha: cada post-it numa célula. Do Quadro para o Documento: um por parágrafo (vinham todos grudados).</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.294.html')

pagina('v0.6.295', 'Muitas horas de uso (0.8.91)', NUMS(2) + COMUM + TESTES,
       [
           ('V295-01', 'Lista com muitos arquivos gasta menos memória', C, '<p>Medido com 1.200 planilhas inventadas: o pico caiu de <b>935 MB para 423 MB</b>. A lista leva 0,2 segundo a mais para aparecer. Ajuda mais no celular, que fecha a aba quando a memória enche.</p>', 'Está bom?', []),
           ('V295-02', 'Uso o dia todo', C, '<p>Abrir e fechar o mesmo documento 24 vezes, 800 células digitadas e 9 mil letras num documento: a memória fica estável. Um documento de 202 folhas, só para ler, abre em 1,7 segundo no meu ambiente de teste.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.295.html')

pagina('v0.6.296', 'Segurança dos arquivos e das telas (0.8.92)', NUMS(3) + COMUM + TESTES,
       [
           ('V296-01', 'Comparar agora vê dentro das tabelas', D, AR + '<p><b>É o mais importante:</b> se só um valor da tabela mudasse, o Comparar não marcava nada. Quem conferia podia não perceber.</p><p>Agora marca a palavra trocada, a linha nova e a linha que saiu. Aceitar e Rejeitar valem para a linha inteira.</p>', 'De acordo?', AD('comparar', 'Antes: nada marcado', 'Agora')),
           ('V296-02', 'Tabela com campos do Word entre as linhas', C, '<p class="alerta"><b>Limite:</b> essa entra sem marca. Agora um aviso diz para conferir à mão.</p>', 'De acordo?', []),
           ('V296-03', 'Link de uma forma da planilha', D, AR + '<p>O link da forma passa pela mesma conferência de segurança do link da célula.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.296.html')

pagina('v0.6.297', 'Revisão geral, candidata à v1.0.0 (0.8.93)', NUMS(2) + COMUM + TESTES,
       [
           ('V297-01', 'Revisão com os robôs', D, '<p>' + N['robos'] + '</p>', 'De acordo?', []),
           ('V297-02', 'Para virar a v1.0.0', C, '<p>Falta você usar por <b>7 dias</b> no trabalho de verdade. Se aparecer algo, eu conserto e a contagem recomeça.</p>', 'Começamos a contar os 7 dias hoje?', []),
       ], 'aprovacao-vertice-v0.6.297.html')
