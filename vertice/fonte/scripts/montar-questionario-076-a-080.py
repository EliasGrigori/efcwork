"""Vértice Docs — questionário rápido (cada pergunta em uns 5 segundos) das atualizações do Word que faltam depois da aba Revisão:
0.7.6 Referências, 0.7.7 Fonte, Parágrafo e Estilos, 0.7.8 Exibir, 0.7.9 Mala Direta, 0.8.0 Equação, SmartArt, WordArt e Desenhar.
Uso: python3 scripts/montar-questionario-076-a-080.py <pasta de saída>"""
import html, os, sys

saida = sys.argv[1]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.resp .op{display:inline-flex;gap:6px;align-items:center;margin:3px 10px 3px 0;padding:6px 10px;border:1px solid #d8cfbd;border-radius:8px;cursor:pointer}'
         '.resp .op:has(input:checked){background:#f3ecdc;border-color:#b8892e;font-weight:600}.resp{display:flex;flex-wrap:wrap;align-items:center}'
         '.resp textarea{flex-basis:100%;margin-top:6px}.rec{color:#3c8a3a;font-size:12px;font-weight:700}</style>')

G = 'Geral'
R, F, E, M, Q = ('0.7.6 Referências (40 funções)', '0.7.7 Fonte, Parágrafo e Estilos (79)', '0.7.8 Exibir e ferramentas (53)',
                 '0.7.9 Mala Direta (23)', '0.8.0 Equação, SmartArt, WordArt e Desenhar (47)')
# (código, título, grupo, explicação curta, [opções; a primeira é a recomendada])
P = [
    ('G1', 'Ordem depois da aba Revisão', G, 'Os cinco blocos do Word que faltam.',
     ['Como no plano: Referências, Fonte/Parágrafo/Estilos, Exibir, Mala Direta, Equação', 'Fonte/Parágrafo/Estilos primeiro (mais usado no dia a dia)', 'Pastas e lançamentos (v0.8.0 do app) antes do resto do Word']),
    ('G2', 'Tamanho de cada lote', G, 'Quantas versões eu faço antes de você aprovar.',
     ['Até 4 versões juntas, sem publicar (como agora)', '2 por vez', '1 por vez']),
    ('G3', 'O que ficou fora do Word', G, 'Macros, Excel embutido, Imagens online, Ditar, Traduzir, Modelos 3D, Suplementos, Criptografar.',
     ['Continua fora', 'Rever depois da v1.0']),

    ('R1', 'Notas de rodapé e de fim', R, 'W237 a W241.', ['Como no Word: número sozinho, nota no pé da mesma folha; nota de fim no fim', 'Só nota de fim']),
    ('R2', 'Sumário', R, 'W233 a W236.', ['Automático pelos Títulos, modelos do Word e Atualizar', 'Só um modelo, com Atualizar']),
    ('R3', 'Clicar no Sumário', R, 'Leva ao título.', ['Sim (Ctrl+clique no PC, toque no celular), como no Word', 'Não, só o número da página']),
    ('R4', 'Legendas e Índice de Ilustrações', R, 'W247 a W249: "Figura 1", "Tabela 2".', ['Sim: Figura, Tabela e Equação com número sozinho e o índice', 'Só as legendas, sem índice', 'Deixar para depois']),
    ('R5', 'Indicador e Referência Cruzada', R, 'W157, W158, W250: "ver Figura 3, página 5".', ['Sim, junto com as legendas', 'Deixar para depois']),
    ('R6', 'Citações e Bibliografia', R, 'W243 a W246.', ['ABNT, APA e Vancouver', 'Só ABNT', 'Deixar para depois']),
    ('R7', 'Índices remissivo e de autoridades', R, 'W251 a W256 (o de autoridades é do direito americano).', ['Só o remissivo', 'Os dois', 'Nenhum']),
    ('R8', 'Campos', R, 'Data, página, autor, Atualizar Campos, Alt+F9 (W176, W257, W510 a W517).', ['Como no Word, com os códigos', 'Só os comuns, sem mostrar códigos']),
    ('R9', 'Fórmula na tabela', R, 'W397: =SUM(ABOVE).', ['Sim, as do Word', 'Não']),
    ('R10', 'Partes Rápidas, AutoTexto e Texto de Arquivo', R, 'W173, W174, W182.', ['Sim, guardadas no aparelho (nuvem depois)', 'Deixar para depois da nuvem']),

    ('F1', 'Janela Fonte', F, 'W060, W068 a W070: espaçamento, escala e posição dos caracteres.', ['Completa, como no Word', 'Só o que a faixa tem e o espaçamento']),
    ('F2', 'Efeitos raros da Fonte', F, 'Relevo, Baixo-relevo, Contorno, Guia fonético, Circundar, Tipografia asiática.', ['Abrir e guardar do Word sem perder; botão só na janela Fonte', 'Botão na faixa também', 'Ignorar']),
    ('F3', 'Janela Parágrafo: quebras', F, 'W101 a W104: manter com o próximo, linhas juntas, órfãs e viúvas.', ['Como no Word', 'Só o controle de órfãs e viúvas']),
    ('F4', 'Bordas, sombreamento e linha horizontal do parágrafo', F, 'W096 a W098.', ['Como no Word', 'Só a linha horizontal']),
    ('F5', 'Tabulações', F, 'W100.', ['Janela e clicar na régua', 'Só a janela']),
    ('F6', 'Estilos', F, 'W115 a W123: criar, modificar, painel, inspetor, gerenciar.', ['Tudo como no Word', 'Só criar e modificar']),
    ('F7', 'Temas da aba Design', F, 'W200 a W206: cores, fontes, conjuntos de estilos.', ['Os temas do Word e os do Vértice', 'Só Cores e Fontes']),
    ('F8', 'Cor e Bordas da página', F, 'W208, W209.', ['Como no Word', 'Só cor da página']),
    ('F9', 'Modelos', F, 'W021 a W023: Novo a partir de modelo, Salvar como modelo.', ['Agora, guardados no aparelho (nuvem depois)', 'Esperar as Pastas']),
    ('F10', 'Hifenização, números de linha, alinhamento vertical', F, 'W215, W216, W219, W220, W222.', ['Como no Word', 'Deixar para depois']),
    ('F11', 'Remover plano de fundo e Efeitos artísticos da imagem', F, 'W433, W436.', ['Remover fundo simples e uns 6 efeitos', 'Fora']),
    ('F12', 'Gradiente e efeitos nas formas', F, 'W461, W464: sombra, brilho, reflexo.', ['Sim', 'Só gradiente', 'Fora']),
    ('F13', 'Letra capitular e Folha de rosto', F, 'W178, W136.', ['As duas, como no Word', 'Só a capitular']),

    ('E1', 'Modos de exibição', E, 'W314 a W318.', ['Leitura, Estrutura de Tópicos e Rascunho (Web fica fora)', 'Só Leitura e Estrutura de Tópicos', 'Os quatro']),
    ('E2', 'Painel de Navegação', E, 'W325: títulos, páginas e busca.', ['Como no Word', 'Só a lista de títulos']),
    ('E3', 'Régua', E, 'W323.', ['Com recuos e tabulações de arrastar', 'Só mostrar']),
    ('E4', 'Janelas', E, 'W334 a W339: Nova janela, Dividir, Lado a lado (o navegador já tem abas).', ['Só Dividir e Lado a lado', 'Todos', 'Nenhum']),
    ('E5', 'Ler em voz alta e Foco', E, 'W284, W319, W320.', ['Sim, com a voz do navegador', 'Fora']),
    ('E6', 'Verificar acessibilidade, Inspecionar, Compatibilidade, Texto alternativo', E, 'W016 a W018, W285, W286.', ['Os quatro', 'Só acessibilidade e texto alternativo']),
    ('E7', 'Teclado avançado', E, 'W491 a W493, W508, W509: Alt+X, F8, Alt+arrastar, acumulador.', ['Alt+X, F8 e Alt+arrastar', 'Todos', 'Nenhum']),

    ('M1', 'De onde vêm os destinatários', M, 'W261 a W264.', ['Uma Planilha do Vértice, ou .xlsx e .csv', 'Só .csv']),
    ('M2', 'Resultado da mesclagem', M, 'W279, W280.', ['Um documento com todas as cartas (e PDF)', 'Um arquivo por pessoa, num ZIP', 'Os dois']),
    ('M3', 'Envelopes e Etiquetas', M, 'W258, W259.', ['Tamanhos comuns no Brasil (Pimaco, envelopes) e personalizado', 'Só personalizado']),
    ('M4', 'Regras da mala direta', M, 'W269: Se... Então, Pular registro.', ['As do Word', 'Só Se... Então']),

    ('Q1', 'Equação', Q, 'W183, W398 a W419.', ['Editor com botões e LaTeX simples, gravando no formato do Word', 'Só LaTeX', 'Fora']),
    ('Q2', 'SmartArt', Q, 'W149, W448 a W454.', ['Uns 20 layouts mais usados (lista, processo, ciclo, hierarquia)', 'Todos os do Word', 'Fora']),
    ('Q3', 'WordArt', Q, 'W177, W465 a W468.', ['Estilos e Transformar', 'Só estilos', 'Fora']),
    ('Q4', 'Aba Desenhar', Q, 'W189 a W199: caneta, lápis, marca-texto, borracha (bom no toque).', ['Sim', 'Só marca-texto e caneta', 'Fora']),
]

partes, grupo = [], None
for cod, titulo, g, texto, ops in P:
    if g != grupo:
        partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
    rad = ''.join(f'<label class="op"><input type="radio" name="{cod}" value="{html.escape(chr(65 + i) + ": " + o)}">'
                  f'<b>{chr(65 + i)}</b> {html.escape(o)}{" <span class=rec>recomendada</span>" if i == 0 else ""}</label>' for i, o in enumerate(ops))
    partes.append(f'''<article class="item" data-cod="{cod}" data-titulo="{html.escape(titulo)}">
  <div class="cab"><b class="cod">{cod}</b><h3>{html.escape(titulo)}</h3></div>
  <div class="txt"><p>{html.escape(texto)}</p></div>
  <div class="resp">{rad}<textarea placeholder="Comentário (opcional)" aria-label="Comentário {cod}"></textarea></div>
</article>''')
n = len(P)
resumo = (f'<div class="nums"><span>{n} perguntas</span><span>uns 5 segundos cada</span><span>a primeira opção é a recomendada</span></div>'
          '<ul><li>A aba Revisão (v0.6.144 a v0.6.147) já foi decidida em 05/12 e não entra aqui.</li>'
          '<li>Depois que você responder, faço os blocos um atrás do outro, no tamanho de lote que escolher no G2, e mando página de aprovação a cada lote.</li>'
          '<li>Pergunta sem resposta = vale a recomendada.</li></ul>')
out = (MODELO.replace('{{ITENS}}', EXTRA + '\n'.join(partes)).replace('{{RESUMO}}', resumo).replace('{{VERSAO}}', 'questionário 0.7.6 a 0.8.0')
       .replace('{{SUBTITULO}}', 'O que falta do Word depois da aba Revisão').replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>05/12/2026 · ')
       .replace('respostas da aprovação', 'respostas'))
assert out.count('class="item"') == n and '{{' not in out
open(os.path.join(saida, 'questionario-vertice-076-a-080.html'), 'w', encoding='utf-8').write(out)
print(n, 'perguntas', round(len(out) / 1024), 'KB')
