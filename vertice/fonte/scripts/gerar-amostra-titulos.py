"""v0.6.236: amostra com Títulos (um "Recolhido por padrão", w15:collapsed), tabela e quebra de página. Dados inventados.
Uso: python3 scripts/gerar-amostra-titulos.py testes/amostras/amostra-titulos.docx"""
import sys
from docx import Document
from docx.shared import Pt
from docx.oxml import parse_xml
d = Document(); FR = 'Texto inventado para o teste: a equipe confere a temperatura, anota a hora e avisa quem cuida do ponto de coleta. '
def ps(n, t): [d.add_paragraph(f'{t} {i + 1}. ' + FR * 3) for i in range(n)]
d.add_heading('Objetivo', 1); ps(4, 'Objetivo')
d.add_heading('Procedimento', 1); ps(3, 'Procedimento')
d.add_heading('Coleta', 2); ps(5, 'Coleta')
t = d.add_table(rows=4, cols=3); t.style = 'Table Grid'
for i in range(4):
    for j in range(3): t.cell(i, j).text = f'{["Ponto", "Hora", "Temperatura"][j]} {i}' if i else ['Ponto', 'Hora', 'Temperatura'][j]
d.add_heading('Entrega', 2); ps(6, 'Entrega')
h = d.add_heading('Anexos', 1); h._p.get_or_add_pPr().append(parse_xml('<w15:collapsed xmlns:w15="http://schemas.microsoft.com/office/word/2012/wordml"/>')); ps(5, 'Anexo')
d.add_heading('Aprovação', 1); ps(1, 'Aprovação')
d.save(sys.argv[1])
