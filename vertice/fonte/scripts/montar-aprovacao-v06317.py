"""Vértice Docs — páginas da v0.6.314 a v0.6.317 (quatro juntas, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06317.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import os
base = open(os.path.join(os.path.dirname(__file__), 'montar-aprovacao-v06289.py'), encoding='utf-8').read().split("pagina('v0.6.287'")[0]
HOJE = os.environ.get('HOJE', '31/12/2026')
base = (base.replace('27/12/2026 · ', HOJE + ' · ').replace('como você pediu em 27/12', 'como você pediu em 31/12').replace('As três versões (v0.6.287 a v0.6.289)', 'As quatro versões (v0.6.314 a v0.6.317)')
        .replace('Testes das três juntas', 'Testes das quatro juntas'))
exec(base)

pagina('v0.6.314', 'Letra diferente na célula: também no .ods e no .xls antigo (0.9.10)', NUMS(3) + COMUM + TESTES,
       [
           ('V314-01', 'A palavra em negrito ou vermelho aparece nos outros formatos', C, '<p>Na v0.6.310 isso valia só para o Excel novo (.xlsx). Agora vale para o .xls antigo e para o .ods do LibreOffice. No .ods também é gravado de volta.</p>', 'Está bom?', AD('xls')),
           ('V314-02', 'Texto riscado do LibreOffice sumia', D, AR + '<p>O riscado de um .ods se perdia ao abrir. Agora aparece.</p>', 'De acordo?', []),
           ('V314-03', 'A largura das colunas vem ao colar do Excel', C, '<p>Só em coluna que estava vazia e sem largura escolhida por você. As outras ficam como estão.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.314.html')

pagina('v0.6.315', 'Localizar e Substituir completo na planilha (0.9.11)', NUMS(3) + COMUM + TESTES,
       [
           ('V315-01', 'A janela fica no canto e você continua vendo a planilha', C, '<p>"Localizar tudo" lista as células achadas. Um toque leva até ela.</p>', 'Está bom?', [('Agora', 'd-localizar')]),
           ('V315-02', 'Onde procurar fica num botão só, recolhido', C, '<p>Nesta aba, em todas as abas ou só no que está escolhido. Também dentro das fórmulas e dos comentários.</p>', 'Está bom?', []),
           ('V315-03', 'Trocar uma palavra não apaga a letra do resto', C, '<p>Se a célula tem uma parte em negrito, ela continua em negrito. Troca que deixaria uma fórmula com erro não é feita, e a janela avisa.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.315.html')

pagina('v0.6.316', 'Lista filtrada, Ir Para Especial, Série e Nomes (0.9.12)', NUMS(5) + COMUM + TESTES,
       [
           ('V316-01', 'Com o filtro ligado, mexia nas linhas escondidas', D, AR + '<p><b>É o mais importante deste lote.</b> Copiar, apagar, formatar, preencher e excluir linhas pegavam também as linhas que o filtro escondia. Quem apagava "só o Mamão" apagava o resto sem ver.</p><p>Agora mexe só no que aparece, como no Excel. A soma do rodapé e o AutoSoma também.</p><p class="alerta"><b>Vale conferir:</b> planilhas filtradas em que você apagou ou excluiu linhas pelo Vértice antes de hoje.</p>', 'De acordo?', AD('filtro')),
           ('V316-02', 'Colar várias linhas por cima da lista filtrada', C, '<p>Escreve também nas escondidas, como no Excel. A diferença é que aqui aparece um aviso com o botão Desfazer.</p>', 'De acordo?', []),
           ('V316-03', 'Ir Para Especial', C, '<p>Escolhe de uma vez as células em branco, as fórmulas, as com comentário e outras. Fica em Localizar e Selecionar, em "Especial…".</p>', 'Está bom?', [('Agora', 'd-irespecial')]),
           ('V316-04', 'Preencher Série, para cima e para a esquerda', C, '<p>De tanto em tanto, multiplicando, ou por data: dia, dia útil, mês ou ano.</p>', 'Está bom?', [('Agora', 'd-serie')]),
           ('V316-05', 'Nomes pelos títulos da tabela, e setas no lugar certo', C, '<p>"Criar a partir da Seleção" dá nome a cada coluna de uma vez. "Usar em Fórmula" (F3) mostra a lista. Na mesma faixa, as setinhas da Biblioteca de Funções ficavam em cima dos ícones.</p>', 'Está bom?', AD('setas')),
       ], 'aprovacao-vertice-v0.6.316.html')

pagina('v0.6.317', 'Colar Especial do Excel, mescladas e Pincel (0.9.13)', NUMS(6) + COMUM + TESTES,
       [
           ('V317-01', 'Colar Especial também com o que veio do Excel', C, '<p>Só os valores, somar com o que já está, transpor, ignorar em branco. Antes valia só para o que foi copiado aqui dentro.</p><p class="alerta"><b>Não testei com o Excel instalado.</b> Usei uma cópia do que ele põe na área de transferência.</p>', 'Está bom?', [('Agora', 'd-ce')]),
           ('V317-02', 'Célula mesclada se desfazia ao copiar e colar', D, AR + '<p>Copiar uma tabela com título mesclado e colar aqui dentro separava o título. Agora ele vai inteiro.</p>', 'De acordo?', AD('mescla')),
           ('V317-03', 'O Pincel leva a tabela inteira', C, '<p>Antes copiava o formato de uma célula só (veja à direita nas fotos acima). Dois toques no botão deixam o Pincel ligado até o Esc.</p>', 'Está bom?', []),
           ('V317-04', 'O botão Colar trazia a cópia velha', D, AR + '<p>Quem copiava aqui, ia ao Excel, copiava lá e voltava recebia a cópia antiga. Agora vem a última. O Ctrl+V já estava certo.</p>', 'De acordo?', []),
           ('V317-05', 'Três defeitos menores', D, AR + '<p>Preencher com a linha ou a coluna inteira escolhida dava erro. A Caixa de Nome escolhia só um pedaço da célula mesclada. Comentário do Excel sem autor voltava assinado "Vértice Docs".</p>', 'De acordo?', []),
           ('V317-06', 'Os 7 dias para a v1.0.0', C, '<p>' + N['robos'] + '</p><p>A contagem recomeça nesta versão, com você usando no trabalho de verdade.</p>', 'Começamos a contar?', []),
       ], 'aprovacao-vertice-v0.6.317.html')
