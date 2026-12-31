# v0.6.308: documentos inventados para copiar secoes de um para outro. Uso: python3 gerar-amostra-secoes-copiar.py
from docx import Document
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.shared import Cm
import os
aqui = os.path.dirname(os.path.abspath(__file__))
def deita(s):
    s.orientation = WD_ORIENT.LANDSCAPE if s.page_width < s.page_height else WD_ORIENT.PORTRAIT; s.page_width, s.page_height = s.page_height, s.page_width
d = Document(); s = d.sections[0]; s.page_width, s.page_height = Cm(21), Cm(29.7); s.header.paragraphs[0].text = 'Cabeçalho do manual'; s.footer.paragraphs[0].text = 'Rodapé do manual'
d.add_heading('Manual de coleta', 1); d.add_paragraph('Primeira parte, folha em pé.')
s = d.add_section(WD_SECTION.NEW_PAGE); deita(s); s.left_margin = s.right_margin = Cm(1.2); s.header.is_linked_to_previous = False; s.header.paragraphs[0].text = 'Cabeçalho da tabela deitada'
d.add_paragraph('Tabela larga dos pontos'); t = d.add_table(3, 6); t.style = 'Table Grid'
for i, r in enumerate(t.rows):
    for j, c in enumerate(r.cells): c.text = f'L{i+1}C{j+1}'
d.add_paragraph('Fim da tabela larga')
s = d.add_section(WD_SECTION.NEW_PAGE); deita(s); s.left_margin = s.right_margin = Cm(3); s.header.is_linked_to_previous = False; s.header.paragraphs[0].text = 'Cabeçalho do fim'
d.add_paragraph('Última parte, em pé de novo.'); d.save(os.path.join(aqui, 'amostra-secoes-origem.docx'))
d = Document(); s = d.sections[0]; s.page_width, s.page_height = Cm(21), Cm(29.7); s.header.paragraphs[0].text = 'Cabeçalho do relatório'
for i in range(1, 5): d.add_paragraph(f'Parágrafo {i} do relatório.')
d.save(os.path.join(aqui, 'amostra-secoes-destino.docx'))
