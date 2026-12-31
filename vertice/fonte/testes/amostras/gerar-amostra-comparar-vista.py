# v0.6.306: duas planilhas inventadas para o Comparar de formato, comentario, grafico e imagem. Uso: python3 gerar-amostra-comparar-vista.py
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.comments import Comment
from openpyxl.chart import BarChart, LineChart, Reference
from openpyxl.formatting.rule import CellIsRule
from openpyxl.drawing.image import Image
from PIL import Image as P
import io, os
aqui = os.path.dirname(os.path.abspath(__file__))
def fig(cor):
    b = io.BytesIO(); P.new('RGB', (60, 40), cor).save(b, 'PNG'); b.seek(0); return Image(b)
def faz(nova):
    wb = Workbook(); w = wb.active; w.title = 'Coletas'
    L = [['Ponto', 'Cloro', 'pH', 'Turbidez', 'Aprovado'], ['Poço 1', 1.5, 7.0, 0.4, 0.98], ['Poço 2', 0.4, 6.8, 1.2, 0.95], ['Torneira', 0.8, 7.1, 0.9, 0.91], ['Bebedouro', 1.1, 7.2, 0.3, 1]]
    if nova: L.insert(2, ['Reservatório', 0.9, 7.0, 0.7, 0.97])
    for l in L: w.append(l)
    n = len(L); d = 1 if nova else 0
    for c in w[1]:
        c.font = Font(bold=True, color='FFFFFF' if nova else '000000'); c.fill = PatternFill('solid', fgColor='1F6E54' if nova else 'DDEBF7')
    for i in range(2, n + 1):
        w.cell(i, 5).number_format = '0.0%' if nova else '0%'
        for j in range(1, 6): w.cell(i, j).border = Border(*[Side(style='thin')] * 4)
        if nova: w.cell(i, 1).alignment = Alignment(horizontal='center')
    if nova: w.cell(4 + d - 1, 2).font = Font(bold=True, italic=True, color='C00000')
    w['A9'] = 'Observações'; w.merge_cells('A9:C9')
    if nova: w.unmerge_cells('A9:C9'); w.merge_cells('A9:E9')
    w.cell(3 + d, 2).comment = Comment('Conferir o dosador' if not nova else 'Dosador conferido em 10/12', 'Ana')
    if nova: w['C2'].comment = Comment('Eletrodo novo', 'Beto')
    else: w['D5'].comment = Comment('Refazer a leitura', 'Ana')
    if nova: w.column_dimensions['D'].hidden = True
    w.conditional_formatting.add('B2:B%d' % n, CellIsRule(operator='lessThan', formula=['0.5' if not nova else '0.8'], fill=PatternFill('solid', bgColor='FFC7CE')))
    g = BarChart() if not nova else LineChart(); g.title = 'Cloro por ponto' ; g.add_data(Reference(w, min_col=2, min_row=1, max_row=n), titles_from_data=True); g.set_categories(Reference(w, min_col=1, min_row=2, max_row=n)); g.width = 12; g.height = 6; w.add_chart(g, 'G2')
    h = BarChart(); h.title = 'pH' if not nova else 'pH das coletas'; h.add_data(Reference(w, min_col=3, min_row=1, max_row=n), titles_from_data=True); h.width = 12; h.height = 6; w.add_chart(h, 'G16')
    if nova: k = BarChart(); k.title = 'Turbidez'; k.add_data(Reference(w, min_col=4, min_row=1, max_row=n), titles_from_data=True); k.width = 12; k.height = 6; w.add_chart(k, 'G30')
    w.add_image(fig((31, 110, 84) if nova else (200, 120, 40)), 'A12')
    r = wb.create_sheet('Igual'); r.append(['Nada muda aqui', 1]); r['A1'].font = Font(bold=True)
    return wb
faz(False).save(os.path.join(aqui, 'amostra-comparar-vista-antes.xlsx')); faz(True).save(os.path.join(aqui, 'amostra-comparar-vista-depois.xlsx'))
