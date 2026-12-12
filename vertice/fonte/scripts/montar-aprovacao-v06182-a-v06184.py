"""Vértice Docs — páginas de aprovação das v0.6.182 a v0.6.184 (etapa 0.8.5 "Pastas e lançamentos"), uma por versão.
Uso: python3 scripts/montar-aprovacao-v06182-a-v06184.py <pasta com fotos/> <pasta de saída>"""
import base64, html, io, os, sys
from PIL import Image

raiz, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
MODELO = open(os.path.join(os.path.dirname(__file__), 'aprovacao.modelo.html'), encoding='utf-8').read()
EXTRA = ('<style>.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}'
         '.pergunta{background:#e8f0fc;border-left:4px solid #2f6fd1;padding:8px 10px}.sug{background:#eef7ea;border-left:4px solid #3c8a3a;padding:8px 10px}'
         'table.med{border-collapse:collapse;margin:6px 0}table.med td,table.med th{border:1px solid #d5dbe3;padding:4px 8px;text-align:right}table.med td:first-child,table.med th:first-child{text-align:left}</style>')


def foto(nome):
    im = Image.open(os.path.join(raiz, 'fotos', nome + '.png')).convert('RGB')
    if im.width > 1400: im = im.resize((1400, im.height * 1400 // im.width))
    b = io.BytesIO(); im.save(b, 'JPEG', quality=80, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


def pagina(versao, subtitulo, resumo, itens, arquivo):
    partes, grupo = [], None
    for cod, titulo, g, texto, pergunta, fotos in itens:
        if g != grupo:
            partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
        figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(k)}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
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
           .replace('{{SUBTITULO}}', subtitulo).replace('{{N}}', str(n)).replace('<p>04/11/2026 · ', '<p>11/12/2026 · '))
    assert out.count('class="item"') == n and '{{' not in out
    open(os.path.join(saida, arquivo), 'w', encoding='utf-8').write(out)
    print(arquivo, round(len(out) / 1024), 'KB')


A, B, C = 'A. O que mudou', 'B. Números e limites', 'C. Sugestão (só com o seu aprovado)'
COMUM = ('<p><b>Regressão (no estado final, v0.6.184):</b> 1.154 regras; navegador 138 + 138 (2 pulados, como sempre); layout 27/27; Arquivo do Documento 16/16; '
         'Documento 10/10 (era 9/10 na v0.6.181, ver V184-06); toque, colunas, rolar lista, escuro e lixeira, pastas do Cwork, quadro, quadro no celular, CSP, abertura, alça, janelas de leitura e correções do Grok v0.6.178, todos verdes; '
         'faixa 61 de 62 e fluidez 21 de 22, os mesmos de antes. Suítes novas: Pastas 12/12, Lançamentos 12/12, Pastas dentro do Cwork 3/3, Validade 8/8 e 28 regras; cada uma falha na versão anterior.</p>')
nada = '<li>Não publicada: só com o seu "pode publicar". Nada a configurar no Firebase. Nada do Cwork mudou.</li>'

pagina('v0.6.182', 'Pastas (0.8.5a)', '<div class="nums"><span>5 pastas iniciais</span><span>criar, renomear, arquivar, excluir</span><span>teste novo: 12 casos</span></div>'
       '<ul><li>Ramo <code>lote0850</code>. Regras da sua decisão de 25/10 e das respostas de 11/12.</li>' + nada + '</ul>' + COMUM,
       [
           ('V182-01', 'A tela Pastas de verdade', A,
            '<p>Saiu o "em breve". A tela mostra as 5 pastas iniciais com a sigla que vai no número dos lançamentos: Treinamentos (TRE), Avaliação de Eficácia (AVE), Documentos Internos (DOC), Formulários (FOR) e Fluxogramas (FLU). Abas Em uso, Arquivadas e Excluídas (esta só aparece quando há alguma).</p>',
            'Está bom?', [('Antes (v0.6.181)', 'pastas-antes'), ('Depois', 'pastas-depois')]),
           ('V182-02', 'Nova pasta e Renomear (Principal e Estrela)', A,
            '<p>Nome e sigla; a sigla é sugerida pelo nome (Calibração vira CAL) e a janela mostra como fica o número (CAL-2026-0001). Nome repetido (mesmo sem acento) ou sigla de outra pasta não passam, com o motivo. Ao renomear, os números já dados não mudam. A gaveta (Detalhes) mostra o histórico.</p>',
            'Está bom?', [('Nova pasta', 'pastas-nova'), ('Gaveta com o histórico', 'pastas-gaveta')]),
           ('V182-03', 'Dentro da pasta; Arquivar; Excluir só vazia, com motivo', A,
            '<p>A pasta abre com as abas Lançamentos e Arquivados. Em cima, à direita: Renomear, Arquivar e a lixeira (sua regra: lixeira no canto de cima). Arquivada, a pasta fica só para ler, não recebe lançamento e pode ser reaberta. Excluir só com a pasta vazia e com motivo; ela vai para a aba Excluídas com quem, quando e o motivo. Com lançamentos a lixeira fica apagada e explica: só arquivar.</p>',
            'Está bom?', [('Pasta vazia', 'pastas-vazia'), ('Excluir com motivo', 'pastas-excluir'), ('Aba Excluídas', 'pastas-excluidas')]),
           ('V182-04', 'Dentro do Cwork, as pastas do Cwork', A,
            '<p>Sua resposta: dentro do Cwork valem as pastas e as permissões dele. A tela mostra só as pastas que a pessoa lê (na foto, a moldura de teste esconde Fichas e custódias) e avisa que criar e mudar pasta é no Cwork (Administração › Pastas do Vértice). Nada do Cwork foi mexido.</p>',
            'Está bom?', [('Dentro do Cwork (moldura de teste)', 'pastas-cwork')]),
           ('V182-05', 'Larguras e tema escuro', A,
            '<p>Conferido em 1366, 1920 e 390 px, claro e escuro, sem rolar para o lado. Secundário e Visitante veem, mas não criam, renomeiam, arquivam nem excluem.</p>',
            'Está bom?', [('1920', 'pastas-1920'), ('Celular', 'pastas-cel'), ('Escuro', 'pastas-escuro')]),
           ('V182-06', 'Troca dos 2 testes antigos (você aprovou durante o lote)', B,
            '<p>Com o seu "Pode trocar" (11/12): o caso do menu do <code>testar-navegador</code> e o de Pastas do <code>testar-layout</code> deixaram de conferir o "em breve" e passaram a conferir a tela pronta (5 pastas, sem selo). Os dois passam. Limite: a lista de pastas fica neste aparelho até a nuvem (v0.9.0).</p>',
            'Está de acordo?', []),
       ], 'APROVACAO-Vertice-v0.6.182-pastas.html')

pagina('v0.6.183', 'Lançar na pasta, Cancelar com motivo e Nova revisão (0.8.5b)', '<div class="nums"><span>F044 a F049</span><span>número SIGLA-ANO-NNNN</span><span>teste novo: 12 casos</span></div>'
       '<ul><li>Ramo <code>lote0850</code>. Planilha, Documento e Quadro.</li>' + nada + '</ul>' + COMUM,
       [
           ('V183-01', 'Arquivo › Lançar na pasta', A,
            '<p>O botão deixou de ser "em breve" (Planilha, Documento e Quadro). A janela mostra a pasta e o número que o lançamento vai ganhar (TRE-2026-0001: sigla, ano e sequência da pasta) e a regra: depois de lançado, só para ler, não vai para a lixeira. Ao lado do botão ficam Nova revisão e Cancelar.</p>',
            'Está bom?', [('Antes (v0.6.181)', 'lancar-antes'), ('Depois: grupo Registro', 'lancar-faixa-depois'), ('Janela Lançar', 'lancar-janela')]),
           ('V183-02', 'O registro: só para ler, com selo', A,
            '<p>Lançado, o arquivo mostra no topo o número, a pasta, quem lançou e quando, com Nova revisão, Cancelar com motivo e Ver na pasta. Digitar avisa "Registro lançado: só para ler". Ele sai das abas Planilhas, Documentos e Quadros e mora na pasta. A lixeira fica apagada: registro nunca vai para a lixeira (sua regra R08).</p>',
            'Está bom?', [('Planilha lançada', 'registro-planilha'), ('Documento lançado', 'registro-documento'), ('Quadro lançado', 'registro-quadro')]),
           ('V183-03', 'Nova revisão (sua resposta de 11/12)', A,
            '<p>"Nova revisão" cria uma cópia para editar. O registro continua igual. Ao lançar a cópia, ela fica com o mesmo número e "Rev. 01", e o registro anterior vira Obsoleto (guardado nos Arquivados, só para ler).</p>',
            'Está bom?', [('Lançar a revisão', 'revisao-janela'), ('Gaveta do obsoleto', 'registro-gaveta')]),
           ('V183-04', 'Cancelar com motivo', A,
            '<p>Motivo obrigatório. O registro não é apagado: vai para os Arquivados da pasta como Cancelado, com o motivo, quem e quando. O número dele não é usado de novo. Cancela o Principal (e a Estrela no que ela mesma lançou), como já estava na tabela de perfis.</p>',
            'Está bom?', [('Cancelar', 'cancelar-janela'), ('Arquivados da pasta', 'pasta-arquivados')]),
           ('V183-05', 'Documento interno lança uma cópia', A,
            '<p>O modelo que vai para o Cwork (Documentos internos) não vira registro: lançar faz uma cópia com o número, e o modelo continua igual onde está. A gaveta do registro mostra de qual modelo ele veio.</p>',
            'Está bom?', [('Lançar um modelo', 'lancar-modelo')]),
           ('V183-06', 'Lista da pasta e "subpastas por ano e mês"', A,
            '<p>Lançamentos e Arquivados com Número, Nome, Tipo, Ano e mês, Situação e Lançado em. As subpastas por ano e mês do plano viraram a coluna "Ano e mês", com o filtro do cabeçalho como as outras colunas (sem cartões nem chips, sua regra dos filtros).</p>',
            'Está bom?', [('Lançamentos', 'pasta-lancamentos'), ('Pastas com as contagens', 'pastas-com-lancamentos'), ('Celular', 'pasta-cel'), ('Escuro', 'pasta-escuro'), ('Documento lançado no escuro', 'registro-escuro')]),
           ('V183-07', 'Números e limites', B,
            '<p>Suíte nova testar-lancamentos 12/12 e testar-pastas-dentro-cwork 3/3; 8 regras novas. Limites: a sequência do número é deste aparelho e os registros ainda não sobem para a nuvem (v0.9.0). Dentro do Cwork, só lança quem salva naquela pasta.</p>',
            'Está de acordo?', []),
       ], 'APROVACAO-Vertice-v0.6.183-lancamentos.html')

pagina('v0.6.184', 'Documentos externos com validade (0.8.5c)', '<div class="nums"><span>avisos 60, 30 e 7 dias</span><span>Renovar</span><span>1 defeito corrigido</span><span>teste novo: 8 casos</span></div>'
       '<ul><li>Ramo <code>lote0850</code>.</li>' + nada + '</ul>' + COMUM,
       [
           ('V184-01', 'Validade ao importar', A,
            '<p>Importar PDF pede "Vale até" ou "Não vence"; emissor e número são opcionais. Sem a validade o botão fica apagado.</p>',
            'Está bom?', [('Janela Importar', 'externos-importar')]),
           ('V184-02', 'Coluna Validade com o selo', A,
            '<p>Mais de 60 dias: verde, "Válido até". Até 60, 30 e 7 dias: amarelo, "Vence em N dias". Vencido: vermelho, "Vencido há N dias" (o único com caixa, regra R6). PDF que já estava aqui: "Validade não informada", até alguém preencher em "Validade e dados".</p>',
            'Está bom?', [('Antes (v0.6.181)', 'externos-antes'), ('Depois', 'externos-depois'), ('Escuro', 'externos-escuro'), ('Celular', 'externos-cel')]),
           ('V184-03', 'Aviso no Início (sua resposta: no app)', A,
            '<p>Vencidos aparecem sempre; os que vão vencer aparecem ao entrar nos 60, 30 e 7 dias. "Entendi" esconde até o próximo estágio; vencido só sai renovando. "Ver" abre o PDF. E-mail de aviso só com a nuvem (v0.9.0).</p>',
            'Está bom?', [('Antes (v0.6.181)', 'inicio-antes'), ('Depois', 'inicio-aviso'), ('Celular', 'inicio-cel'), ('Escuro', 'inicio-escuro')]),
           ('V184-04', 'Renovar: o anterior vira Substituído e fica guardado', A,
            '<p>Na gaveta ou na janela do PDF: arquivo novo e validade nova. O anterior não é apagado: sai da lista, fica marcado como Substituído e aparece na gaveta do novo ("Substituído em..." e "Ver a versão anterior"). "Trocar pela versão nova" continua para corrigir um arquivo errado.</p>',
            'Está bom?', [('Renovar', 'renovar-janela'), ('Gaveta do renovado', 'externos-gaveta')]),
           ('V184-05', 'Gaveta com muitas ações em duas colunas', A,
            '<p>Defeito achado nas fotos e corrigido: com 5 ações, os botões do pé da gaveta saíam cortados. Agora, com mais de 3, ficam em duas colunas (vale para os registros e os documentos externos).</p>',
            'Está bom?', [('Gaveta', 'externos-gaveta')]),
           ('V184-06', 'Defeito corrigido: o editor do Documento baixava na abertura do app', B,
            '<p>Achado na regressão (você liberou consertar defeito): desde a v0.6.170 o editor do Documento (ProseMirror) era baixado logo ao abrir o app, mesmo sem abrir Documento; o teste testar-documento estava 9 de 10 na v0.6.181 publicada. A causa: a faixa e o Documento liam as listas da Leitura Avançada de um arquivo que traz o editor junto. As listas foram para um arquivo só delas. Agora 10 de 10.</p>',
            'Está de acordo?', []),
           ('V184-07', 'Números e limites', B,
            '<p>Suíte nova testar-validade 8/8; 5 regras novas. Os avisos vistos ficam neste aparelho. Anotado, não mexido: testar-faixa 61/62 (nome do grupo "Versões e revisões" na Planilha) e testar-fluidez 21/22 (balões de comentário do Documento animam a posição), os mesmos de antes.</p>',
            'Está de acordo?', []),
           ('V184-SUG', 'Sugestão para o Cwork: esconder o PDF substituído em Impressos', C,
            '<p class="sug">O Vértice marca o PDF renovado com <code>substituido</code>, mas os dois continuam na nuvem e o Cwork, em Documentos › Impressos, vai mostrar os dois. Sugestão: pedir à conversa do Cwork para esconder (ou marcar "Substituído") o que tem esse campo. Está no aviso ao Cwork. Nada foi feito no Cwork.</p>',
            'Aprova levar a sugestão à conversa do Cwork?', []),
       ], 'APROVACAO-Vertice-v0.6.184-validade.html')
