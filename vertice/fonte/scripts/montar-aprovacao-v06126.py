"""Vértice Docs — página de aprovação da v0.6.126 (Cabeçalho, Rodapé e Número de Página).
Uso: python3 scripts/montar-aprovacao-v06122.py <pasta-dos-prints> <saida.html> <testes> <auditoria> <regras> <nav> <tempos>
Lê os PNG da pasta (os mesmos que o crítico visual viu) e põe dentro da página em JPEG."""
import base64, html, io, os, sys
from PIL import Image

pasta, saida = sys.argv[1], sys.argv[2]
TESTES, AUDITORIA, REGRAS, NAV, TEMPOS = sys.argv[3:8]
VERSAO = 'v0.6.126'


def foto(nome):
    im = Image.open(os.path.join(pasta, nome + '.png')).convert('RGB')
    b = io.BytesIO(); im.save(b, 'JPEG', quality=84, optimize=True)
    return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()


GA, GC, GD = 'A. v0.6.126 (0.7.2a): Cabeçalho, Rodapé e Número de Página', 'B. Decisões, sugestão e o que o crítico deixou', 'C. Números, auditorias e o que não deu para provar'
ITENS = [
    ('V126-01', 'Inserir › Cabeçalho e Rodapé', GA,
     '<p>Na aba <b>Inserir</b> entra o grupo <b>Cabeçalho e Rodapé</b>, como no Word, com três menus:</p><ul>'
     '<li><b>Cabeçalho</b> e <b>Rodapé</b>: Em branco, Em branco (três partes), Editar e Remover.</li>'
     '<li><b>Número de Página</b>: Início da Página e Fim da Página (à esquerda, no centro, à direita), Página X de Y e Remover Números de Página.</li></ul>'
     '<p>Escolher um modelo troca o que havia ali (como no Word) e abre a edição.</p>',
     'O grupo e os menus estão bons?',
     [('Antes (v0.6.125 no ar): aba Inserir', 'antes-pc-claro-inserir'), ('Depois: o grupo Cabeçalho e Rodapé', 'depois-pc-claro-inserir'), ('Menu Cabeçalho', 'depois-pc-claro-menu-cabecalho'), ('Menu Número de Página, escuro', 'depois-pc-escuro-menu-numero'), ('Antes, 1366 px', 'antes-pc1366-claro-inserir'), ('Depois, 1366 px', 'depois-pc1366-claro-inserir'), ('Antes, celular', 'antes-celular-claro-inserir'), ('Depois, celular: menu Número de Página', 'depois-celular-claro-menu-numero')], 'par'),
    ('V126-02', 'Editar o cabeçalho e o rodapé na própria folha', GA,
     '<p>O cabeçalho (ou o rodapé) abre na folha onde está o cursor. Também abre com <b>duplo clique no alto (ou no pé)</b> de qualquer folha. Durante a edição:</p><ul>'
     '<li>o texto do corpo fica apagado, e o cabeçalho ganha uma linha tracejada azul e a etiqueta <b>"Cabeçalho"</b> com o botão <b>Fechar</b>;</li>'
     '<li>a <b>Página Inicial</b> (letra, negrito, alinhamento, cor) vale no cabeçalho;</li>'
     '<li>aparece a aba <b>Cabeçalho e Rodapé</b>, com os três menus, Ir para Cabeçalho, Ir para Rodapé, a <b>distância da borda em cm</b> e <b>Fechar Cabeçalho e Rodapé</b>.</li></ul>'
     '<p>Para sair: o Fechar, o Esc ou um duplo clique no texto. Fechar grava num passo só, e o corpo se ajusta à altura nova do cabeçalho. Um .docx do Word com cabeçalho em tabela e logotipo (a Cadeia) abre para editar como está; abrir e fechar sem escrever não muda nada no arquivo.</p>',
     'A edição está boa?',
     [('PC: editando o cabeçalho', 'depois-pc-claro-editando-cabecalho'), ('PC escuro: editando o rodapé (Página X de Y)', 'depois-pc-escuro-editando-rodape'), ('Depois de fechar: o pé da folha 1 e o alto da folha 2', 'depois-pc-claro-folhas'), ('Cabeçalho da Cadeia (tabela e logotipo) em edição', 'depois-pc-claro-cadeia-cabecalho'), ('Em branco (três partes), 1366 px', 'depois-pc1366-claro-tres-partes'), ('Celular: editando o cabeçalho', 'depois-celular-claro-editando-cabecalho'), ('Celular escuro: editando o rodapé', 'depois-celular-escuro-editando-rodape'), ('Celular: depois de fechar', 'depois-celular-claro-folhas')], 'par'),
    ('V126-03', 'Número certo na tela, no Imprimir e no Word', GA,
     '<p>Cada folha mostra o seu número, na tela e no Imprimir; "Página X de Y" usa o total de folhas. O Word salvo leva o cabeçalho e o rodapé como partes do Word, ligados à seção, com os campos de página. O LibreOffice abre e numera igual: foi conferido "Página 1 de 2" e "Página 2 de 2", com o cabeçalho nas duas folhas.</p>',
     'Está bom?', [], ''),
    ('V126-04', 'Decisões', GC,
     '<ul><li><b>Em branco (três partes)</b>: o Word usa tabulação no centro e à direita. O Vértice ainda não desenha esse tipo de tabulação, então aqui vira uma tabela de uma linha e três células, sem bordas. No Word fica igual.</li>'
     '<li><b>Desfazer</b>: enquanto o cabeçalho está aberto, o Ctrl+Z desfaz o que foi escrito nele. Depois de fechar, quem volta o cabeçalho é o Desfazer do app (a seta do alto, passo "Cabeçalho"). Remover (e Inserir num documento que ainda não tinha cabeçalho) também volta com o Ctrl+Z do corpo.</li>'
     '<li><b>Etiqueta dentro da folha</b>, do outro lado da linha, como no Word. Ela cobre a primeira linha do corpo apagado enquanto edita.</li>'
     '<li><b>A edição abre na folha do cursor</b> (as outras folhas mostram o cabeçalho de antes até fechar).</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V126-05', 'Sugestão S1 (só com o seu aprovado)', GC,
     '<p><b>S1:</b> carregar o código do cabeçalho só na hora de abrir a edição. Isso tira cerca de 2,5 KB da parte do Documento e deixa o crescimento em torno de 1%. Não fiz porque muda o caminho de abrir a edição (passa a esperar o código chegar).</p>',
     'Aprova a S1?', [], ''),
    ('V126-06', 'Crítico visual: o que sobrou', GC,
     '<p>O crítico (agente novo, só com os prints) fez 3 rodadas.</p>'
     '<p>Na 1ª, 4 Importantes:</p><ul>'
     '<li>no celular com as abas recolhidas, não havia como sair da edição: agora o Fechar fica na etiqueta;</li>'
     '<li>a etiqueta saía da folha;</li>'
     '<li>a linha passava por cima do corpo na Cadeia;</li>'
     '<li>um print vinha da folha errada (era o roteiro dos prints).</li></ul>'
     '<p>Na 2ª, 1 Importante: a etiqueta com o Fechar não cabia na margem. Agora ela fica sempre dentro da folha. Na 3ª, <b>nada acima de Detalhe</b>; consertei o único (um pedacinho de letra entre a etiqueta e o Fechar).</p>'
     '<p>Ficaram, já como eram antes ou iguais ao Word:</p><ul>'
     '<li>o texto do rodapé da Cadeia por cima da tabela do pé (igual no LibreOffice);</li>'
     '<li>no celular, a faixa alta da Página Inicial e a marca de toque numa aba;</li>'
     '<li>o menu aberto cobre o rótulo do botão vizinho;</li>'
     '<li>"Fechar Cabeçalho e Rodapé" em três linhas (o nome do Word).</li></ul>',
     'Pode ficar assim?', [], ''),
    ('V126-07', 'Números: meta, base e medido', GD,
     '<table class="tab"><tr><th>O que</th><th>Meta</th><th>Base (v0.6.125)</th><th>Medido</th></tr>'
     '<tr><td>Abrir e fechar o cabeçalho</td><td>&lt; 100 ms</td><td>não existia</td><td>__TEMPOS__</td></tr>'
     '<tr><td>Salto de tela (CLS)</td><td>até 0,1</td><td>—</td><td>0 a 0,001</td></tr>'
     '<tr><td>Tarefa longa no roteiro</td><td>nenhuma &gt; 200 ms</td><td>—</td><td>a maior de 77 ms</td></tr>'
     '<tr><td>App principal (compactado)</td><td>+2%</td><td>460,4 KB</td><td>462,1 KB (+0,4%)</td></tr>'
     '<tr><td>Estilos CSS (compactado)</td><td>+2%</td><td>53,8 KB</td><td>54,2 KB (+0,7%)</td></tr>'
     '<tr><td><b>Parte do Documento (compactado)</b></td><td>+2%</td><td>113,4 KB</td><td><b>117,3 KB (+3,4%)</b></td></tr>'
     '<tr><td>Testes</td><td>todos passam</td><td>870 regras · 276 navegador</td><td>__TESTES__</td></tr></table>'
     '<p class="alerta"><b>ACIMA DA META (decisão sua):</b> a parte do Documento cresceu <b>3,4%</b> (meta: 2%). O motivo é a edição do cabeçalho: um segundo editor na folha, com o desenho e as partes do Word. A sugestão S1 (V126-05) traz para perto de 1%.</p>'
     '<p><b>Auditorias (5 lentes): nenhuma piorou.</b> __AUDITORIA__</p>'
     '<p class="alerta"><b>Aviso de auditoria (não barra, R42):</b> o app continua mais de 2% maior que a base antiga (v0.6.37). A Segurança rodou sem a sua lista de palavras (EFC_PALAVRAS).</p>'
     '<p class="obs">MEDIDO: tempos no Chrome; Word salvo (python-docx: partes, [Content_Types], seção e distância); PDF do LibreOffice e do Imprimir com o cabeçalho e os números. SIMULADO: o celular (Chrome em 390 px com toque).</p>',
     'Aceita os números (e a parte do Documento acima da meta)?', [], ''),
    ('V126-08', 'O que não deu para provar e o que ainda não faz', GD,
     '<ul><li><b>Microsoft Word de verdade:</b> não roda aqui. Peço que abra no Word um documento com cabeçalho, rodapé e "Página X de Y" feitos no Vértice.</li>'
     '<li><b>Dentro do Cwork (aba)</b> e <b>Android de verdade</b> (o toque duplo no alto da folha) não testados.</li>'
     '<li><b>Ainda não (0.7.2b):</b> Primeira Página Diferente, Páginas Pares e Ímpares Diferentes, Vincular ao Anterior e seções, Formatar Números de Página (romano, começar em). Depois: Marca d\'água, Colunas e Quebras.</li>'
     '<li><b>Limites:</b> só o cabeçalho padrão da seção; desenho flutuante dentro do cabeçalho fica como veio, sem mexer.</li></ul>'
     '<p><b>Próximo</b>, com o seu "pode iniciar": a 0.7.2b.</p>',
     'De acordo?', [], ''),
]
n = len(ITENS)
resumo = (
    '<div class="nums"><span>__REGRAS__ testes de regras</span><span>Cabeçalho e Rodapé 13/13 (antes 3/13)</span><span>__NAV__ no navegador</span><span>auditorias: nenhuma piorou</span><span>parte do Documento +3,4% (acima da meta)</span><span>' + str(n) + ' itens</span></div>'
    '<ul><li>v0.6.126 (0.7.2a): Cabeçalho, Rodapé e Número de Página, editados na própria folha, com a aba Cabeçalho e Rodapé.</li>'
    '<li>Para decidir: V126-04 (decisões), V126-05 (sugestão S1) e V126-07 (parte do Documento +3,4%).</li>'
    '<li>Nada a configurar no Firebase. Não publicada: só com o seu "pode publicar".</li></ul>'
)
partes, grupo = [], None
for cod, titulo, g, texto, pergunta, fotos, estilo in ITENS:
    if g != grupo:
        partes.append(f'<h2 class="grupo">{html.escape(g)}</h2>'); grupo = g
    figs = ''.join(f'<figure><figcaption>{html.escape(leg)}</figcaption><img src="{foto(k)}" alt="{html.escape(leg)}"></figure>' for leg, k in fotos)
    fotos_html = f'<div class="fotos {estilo}">{figs}</div>' if fotos else ''
    q = f'<p class="q">{html.escape(pergunta)}</p>' if pergunta else ''
    partes.append(f'''<article class="item" data-cod="{cod}" data-titulo="{html.escape(titulo)}">
  <div class="cab"><b class="cod">{cod}</b><h3>{html.escape(titulo)}</h3></div>
  <div class="txt">{texto}{q}</div>
  {fotos_html}
  <div class="resp">
    <label class="op sim"><input type="radio" name="{cod}" value="APROVADO">Aprovado</label>
    <label class="op nao"><input type="radio" name="{cod}" value="REPROVADO">Reprovado</label>
    <textarea placeholder="Comentário (opcional)" aria-label="Comentário {cod}"></textarea>
  </div>
</article>''')
extra = ('<style>.tab{border-collapse:collapse;width:100%;font-size:14px;margin:8px 0}.tab th,.tab td{border:1px solid #d8cfbd;padding:5px 8px;text-align:left;vertical-align:top}'
         '.tab th{background:#f3ecdc}.alerta{background:#fff4dc;border-left:4px solid #b8892e;padding:8px 10px}</style>')
modelo = open('scripts/aprovacao.modelo.html', encoding='utf-8').read()
out = (modelo.replace('{{ITENS}}', (extra + '\n'.join(partes)).replace('__TESTES__', TESTES).replace('__AUDITORIA__', AUDITORIA).replace('__TEMPOS__', TEMPOS)).replace('{{RESUMO}}', resumo.replace('__REGRAS__', REGRAS).replace('__NAV__', NAV)).replace('{{VERSAO}}', VERSAO)
       .replace('{{SUBTITULO}}', '0.7.2a: Cabeçalho, Rodapé e Número de Página').replace('{{N}}', str(n)))
out = out.replace('<p>04/11/2026 · ', '<p>04/12/2026 · ')  # o modelo traz uma data fixa antiga
assert out.count('class="item"') == n and '{{' not in out
open(saida, 'w', encoding='utf-8').write(out)
print('página de aprovação:', saida, round(len(out) / 1024), 'KB')
