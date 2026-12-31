"""Vértice Docs — páginas da v0.6.306 a v0.6.313 (oito juntas, com o Cwork v0.6.105, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06313.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import os
base = open(os.path.join(os.path.dirname(__file__), 'montar-aprovacao-v06289.py'), encoding='utf-8').read().split("pagina('v0.6.287'")[0]
HOJE = os.environ.get('HOJE', '31/12/2026')
base = (base.replace('27/12/2026 · ', HOJE + ' · ').replace('como você pediu em 27/12', 'como você pediu em 31/12').replace('As três versões (v0.6.287 a v0.6.289)', 'As oito versões (v0.6.306 a v0.6.313)')
        .replace('Testes das três juntas', 'Testes das oito juntas').replace('O Cwork não mudou.', 'O Cwork foi junto, na v0.6.105 (página da v0.6.307).'))
exec(base)

pagina('v0.6.306', 'Comparar planilhas completo (0.9.02)', NUMS(3) + COMUM + TESTES,
       [
           ('V306-01', 'Mostra também formatação, comentários, gráficos e imagens', C, '<p>Antes o Comparar só via os valores. No exemplo, das 15 diferenças ele achava 1. O relatório em planilha também traz tudo.</p>', 'Está bom?', AD('comparar')),
           ('V306-02', 'Um filtro só, recolhível', C, '<p>O botão "Mostrar" abre os quatro assuntos, com a quantidade de cada um. Fechado, ele diz o que está ligado.</p>', 'Está bom?', [('Agora', 'd-filtro')]),
           ('V306-03', 'Os dois testes antigos que você aprovou', C, '<p>V292-T1 e V303-T1 aplicados. Com isso, o desvio padrão da amostra (DesvPad) já funciona na tabela dinâmica.</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.306.html')

pagina('v0.6.307', 'Proposta de revisão com formatação, e Cwork v0.6.105 (0.9.03)', NUMS(3) + COMUM + TESTES,
       [
           ('V307-01', 'Propor também a formatação', C, '<p>Quem propõe pode mudar negrito, itálico, sublinhado, riscado, tamanho, cor, realce e alinhamento. Antes só o texto ia. Quem decide vê o que mudou em cada trecho.</p>', 'Está bom?', [('A janela de propor', 'd-janela'), ('Quem decide vê assim', 'd-decidir')]),
           ('ITEM 1047', 'Cwork: o sino fala certo', 'Cwork v0.6.105', '<p>A proposta num documento aparecia como "células mudadas". Agora aparece, por exemplo, "2 mudanças no texto e 1 na formatação".</p>', 'De acordo?', []),
           ('ITEM 1048', 'Cwork: o login diz por que recusou', 'Cwork v0.6.105', '<p>É o seu caso no navegador do Claude Duet. A causa provável é a proteção contra robôs do Firebase, que não reconhece navegador na nuvem. Agora o aviso diz isso.</p><p class="alerta"><b>Continua sem entrar por lá.</b> Não tirei a proteção, porque ela guarda os dados da empresa. Pelo Duet, use a demonstração: eliasgrigori.github.io/efcwork/?demo=1</p>', 'De acordo?', [('O aviso novo (celular)', 'login-protecao-390')]),
       ], 'aprovacao-vertice-v0.6.307.html')

pagina('v0.6.308', 'Copiar seções entre documentos (0.9.04)', NUMS(1) + COMUM + TESTES,
       [
           ('V308-01', 'A página deitada chega deitada', C, '<p>Copiar um trecho com quebra de seção leva junto o papel, as margens, o cabeçalho e o rodapé. Antes a tabela larga saía da folha.</p><p class="alerta"><b>Limite que fica:</b> Ctrl+A não leva a página da última seção (o Word também não).</p>', 'Está bom?', AD('secoes')),
       ], 'aprovacao-vertice-v0.6.308.html')

pagina('v0.6.309', 'Caça a defeitos (0.9.05)', NUMS(4) + COMUM + TESTES,
       [
           ('V309-01', 'Gráfico que não acompanhava as células', D, AR + '<p>Era o gráfico ligado a um nome (também com DESLOC) ou a várias áreas. Ao salvar como Excel, a ligação se perdia. No exemplo, digitei Mai na linha 6 e o gráfico Dinamico ganhou a coluna.</p>', 'De acordo?', AD('grafico')),
           ('V309-02', 'Forma escondida e SmartArt sumiam ao salvar', D, AR + '<p>Agora voltam no arquivo. O SmartArt continua sem aparecer na tela, e o sistema avisa.</p>', 'De acordo?', []),
           ('V309-03', 'O nome do gráfico era trocado ao salvar', D, AR + '<p>E o texto alternativo também. Agora os dois ficam como vieram.</p>', 'De acordo?', []),
           ('V309-04', 'Como procurei', D, '<p>' + N['robos'] + '</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.309.html')

pagina('v0.6.310', 'Letra diferente dentro da célula (0.9.06)', NUMS(2) + COMUM + TESTES,
       [
           ('V310-01', 'O negrito no meio da frase aparece e volta no arquivo', D, AR + '<p><b>É o mais importante:</b> planilha do Excel com uma palavra em negrito ou vermelho dentro da célula abria toda igual. Ao salvar, a formatação se perdia, sem aviso. Vale também para m² e H₂O.</p><p>Agora aparece na tela, na impressão, na cópia e no Comparar.</p>', 'De acordo?', AD('rico')),
           ('V310-02', 'Mudar o texto não apaga a letra do resto', C, '<p>O que você não mexeu continua como estava.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.310.html')

pagina('v0.6.311', 'Formatar só uma parte do texto da célula (0.9.07)', NUMS(2) + COMUM + TESTES,
       [
           ('V311-01', 'Escolher a palavra e tocar no Negrito', C, '<p>Dois cliques na célula (ou F2), escolha a palavra e use Negrito, Itálico, cor, tamanho ou fonte. Funciona no celular. Antes o botão mudava a célula inteira.</p><p>Número e data continuam com uma letra só, como no Excel.</p>', 'Está bom?', [('Agora', 'd-trecho')]),
           ('V311-02', 'Sobrescrito e Subscrito na planilha', C, '<p>Para m³ ou CO₂: escolha o número dentro da célula e procure por Sobrescrito em "O que você quer fazer?".</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.311.html')

pagina('v0.6.312', 'Colar do Excel com a formatação (0.9.08)', NUMS(3) + COMUM + TESTES,
       [
           ('V312-01', 'Cor, borda, negrito e célula mesclada vêm junto', C, '<p>Vale para Excel, Google Planilhas, LibreOffice e tabela de página. Antes vinha só o texto. O aviso tem o botão "Só os valores" para quem não quiser o formato.</p><p class="alerta"><b>Não testei com o Excel instalado.</b> Usei uma cópia do que o Excel põe na área de transferência, e 45 planilhas convertidas pelo LibreOffice.</p>', 'Está bom?', AD('colar')),
           ('V312-02', 'Valor caía na coluna errada', D, AR + '<p>Com uma célula mesclada para baixo, o que vinha ao lado dela entrava uma coluna antes. Está na foto de antes: "Use cloro" ficou na coluna A.</p>', 'De acordo?', []),
           ('V312-03', 'Copiar daqui para fora leva mais', C, '<p>Bordas, alinhamento, tamanho, fonte, formato do número e mescladas vão junto para o Excel, o Word ou o e-mail.</p>', 'Está bom?', []),
       ], 'aprovacao-vertice-v0.6.312.html')

pagina('v0.6.313', 'Texto de Arquivo com as seções (0.9.09)', NUMS(2) + COMUM + TESTES,
       [
           ('V313-01', 'O outro Word entra com as páginas dele', C, '<p>Inserir > Texto de Arquivo trazia tudo numa folha só. Agora a parte deitada entra deitada, com o cabeçalho e o rodapé dela.</p>', 'Está bom?', AD('arquivo')),
           ('V313-02', 'Os 7 dias para a v1.0.0', C, '<p>Recomeçam nesta versão, com você usando no trabalho de verdade.</p>', 'Começamos a contar?', []),
       ], 'aprovacao-vertice-v0.6.313.html')
