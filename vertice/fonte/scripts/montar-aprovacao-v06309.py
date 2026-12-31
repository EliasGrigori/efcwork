"""Vértice Docs — páginas da v0.6.306 a v0.6.309 (quatro juntas, com o Cwork v0.6.105, publicadas direto por ordem do Elias).
Uso: python3 scripts/montar-aprovacao-v06309.py <pasta com fotos/ e numeros.json> <pasta de saída>"""
import os
base = open(os.path.join(os.path.dirname(__file__), 'montar-aprovacao-v06289.py'), encoding='utf-8').read().split("pagina('v0.6.287'")[0]
HOJE = os.environ.get('HOJE', '31/12/2026')
base = (base.replace('27/12/2026 · ', HOJE + ' · ').replace('como você pediu em 27/12', 'como você pediu em 31/12').replace('As três versões (v0.6.287 a v0.6.289)', 'As quatro versões (v0.6.306 a v0.6.309)')
        .replace('Testes das três juntas', 'Testes das quatro juntas').replace('O Cwork não mudou.', 'O Cwork foi junto, na v0.6.105 (página da v0.6.307).'))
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
           ('V308-01', 'A página deitada chega deitada', C, '<p>Copiar um trecho com quebra de seção leva junto o papel, as margens, o cabeçalho e o rodapé. Antes a tabela larga saía da folha.</p><p class="alerta"><b>Limites que ficam:</b> Ctrl+A não leva a página da última seção (o Word também não). Inserir Texto de Arquivo ainda não leva seções.</p>', 'Está bom?', AD('secoes')),
       ], 'aprovacao-vertice-v0.6.308.html')

pagina('v0.6.309', 'Caça a defeitos (0.9.05)', NUMS(4) + COMUM + TESTES,
       [
           ('V309-01', 'Gráfico que não acompanhava as células', D, AR + '<p>Era o gráfico ligado a um nome (também com DESLOC) ou a várias áreas. Ao salvar como Excel, a ligação se perdia. No exemplo, digitei Mai na linha 6 e o gráfico Dinamico ganhou a coluna.</p>', 'De acordo?', AD('grafico')),
           ('V309-02', 'Forma escondida e SmartArt sumiam ao salvar', D, AR + '<p>Agora voltam no arquivo. O SmartArt continua sem aparecer na tela, e o sistema avisa.</p>', 'De acordo?', []),
           ('V309-03', 'O nome do gráfico era trocado ao salvar', D, AR + '<p>E o texto alternativo também. Agora os dois ficam como vieram.</p>', 'De acordo?', []),
           ('V309-04', 'Como procurei', D, '<p>' + N['robos'] + '</p>', 'De acordo?', []),
       ], 'aprovacao-vertice-v0.6.309.html')
