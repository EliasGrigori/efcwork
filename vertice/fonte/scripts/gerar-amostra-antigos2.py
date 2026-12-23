"""v0.6.237: amostra com o que faltava vir do Excel antigo e do LibreOffice: gráficos (coluna, barra empilhada, linha, pizza, rosca, área,
dispersão), imagem, formatação condicional e validação. Sai um .xlsx; o LibreOffice converte para .xls e .ods. Dados inventados.
Uso: python3 scripts/gerar-amostra-antigos2.py <pasta>   (precisa de openpyxl, Pillow e soffice)"""
import subprocess, sys, io
from openpyxl import Workbook
from openpyxl.chart import BarChart, LineChart, PieChart, DoughnutChart, AreaChart, ScatterChart, Reference, Series
from openpyxl.drawing.image import Image
from openpyxl.formatting.rule import CellIsRule, FormulaRule, ColorScaleRule, DataBarRule, IconSetRule, Rule
from openpyxl.styles import Font, PatternFill, Border, Side
from openpyxl.styles.differential import DifferentialStyle
from openpyxl.worksheet.datavalidation import DataValidation
from PIL import Image as P, ImageDraw
d = sys.argv[1]; w = Workbook(); s = w.active; s.title = 'Dados'
s.append(['Mês', 'Mamão', 'Acerola', 'Meta', 'Situação', 'Nota'])
for i, (m, a, b) in enumerate([('Jan', 120, 80), ('Fev', 150, 95), ('Mar', 90, 110), ('Abr', 200, 70), ('Mai', 170, 130), ('Jun', 60, 40)]): s.append([m, a, b, 140, 'Aberto' if i % 2 else 'Fechado', i + 5])
v = PatternFill(bgColor='FFC7CE'); f = Font(color='9C0006', bold=True); g = PatternFill(bgColor='C6EFCE')
s.conditional_formatting.add('B2:B7', CellIsRule(operator='greaterThan', formula=['140'], fill=g, font=Font(color='006100')))
s.conditional_formatting.add('B2:B7', CellIsRule(operator='between', formula=['50', '100'], fill=v, font=f))
s.conditional_formatting.add('A2:F7', FormulaRule(formula=['$E2="Fechado"'], font=Font(italic=True, strike=True), border=Border(bottom=Side(style='thin', color='FF0000'))))
l = w.create_sheet('Listas'); [l.cell(i + 1, 1, x) for i, x in enumerate(['Aberto', 'Fechado', 'Em análise'])]
dv = DataValidation(type='list', formula1='Listas!$A$1:$A$3', allow_blank=True, showErrorMessage=True, errorTitle='Situação', error='Escolha da lista.', showInputMessage=True, promptTitle='Situação', prompt='Aberto, Fechado ou Em análise'); dv.add('E2:E7'); s.add_data_validation(dv)
d2 = DataValidation(type='whole', operator='between', formula1='0', formula2='10', errorStyle='warning', showErrorMessage=True, error='De 0 a 10.'); d2.add('F2:F7'); s.add_data_validation(d2)
d3 = DataValidation(type='list', formula1='"Sim,Não,Talvez"', allow_blank=False, showErrorMessage=True); d3.add('H2:H3'); d3.add('J2:J4'); s.add_data_validation(d3)
d4 = DataValidation(type='custom', formula1='B2>C2', showErrorMessage=True); d4.add('G2:G7'); s.add_data_validation(d4)
d5 = DataValidation(type='textLength', operator='lessThanOrEqual', formula1='12', showErrorMessage=True); d5.add('A2:A7'); s.add_data_validation(d5)
r = w.create_sheet('Regras'); [r.cell(i + 1, c + 1, (i * 7 + c * 5) % 23) for i in range(12) for c in range(6)]
r.conditional_formatting.add('A1:A12', ColorScaleRule(start_type='min', start_color='F8696B', mid_type='percentile', mid_value=50, mid_color='FFEB84', end_type='max', end_color='63BE7B'))
r.conditional_formatting.add('B1:B12', DataBarRule(start_type='min', end_type='max', color='638EC6')); r.conditional_formatting.add('C1:C12', IconSetRule('3Arrows', 'percent', [0, 33, 67]))
r.conditional_formatting.add('D1:D12', Rule(type='top10', rank=3, dxf=DifferentialStyle(fill=g))); r.conditional_formatting.add('E1:E12', Rule(type='duplicateValues', dxf=DifferentialStyle(fill=v))); r.conditional_formatting.add('F1:F12', Rule(type='aboveAverage', dxf=DifferentialStyle(font=Font(bold=True, color='0000FF'))))
c = w.create_sheet('Gráficos'); cats = Reference(s, min_col=1, min_row=2, max_row=7)
def por(k, t, onde, **a):
    k.title = t; k.width = 12; k.height = 7
    for x, y in a.items(): setattr(k, x, y)
    c.add_chart(k, onde); return k
b1 = BarChart(); b1.add_data(Reference(s, min_col=2, max_col=3, min_row=1, max_row=7), titles_from_data=True); b1.set_categories(cats); b1.y_axis.title = 'Quilos'; b1.x_axis.title = 'Mês'; b1.x_axis.delete = False; b1.y_axis.delete = False; b1.series[0].graphicalProperties.solidFill = 'E07A1F'; b1.legend.position = 'b'; por(b1, 'Colheita por mês', 'B2')
b2 = BarChart(); b2.type = 'bar'; b2.grouping = 'percentStacked'; b2.overlap = 100; b2.add_data(Reference(s, min_col=2, max_col=3, min_row=1, max_row=7), titles_from_data=True); b2.set_categories(cats); por(b2, 'Parte de cada um', 'J2')
l1 = LineChart(); l1.add_data(Reference(s, min_col=2, max_col=4, min_row=1, max_row=7), titles_from_data=True); l1.set_categories(cats); por(l1, 'Linha', 'B18')
p1 = PieChart(); p1.add_data(Reference(s, min_col=2, min_row=1, max_row=7), titles_from_data=True); p1.set_categories(cats); por(p1, 'Pizza', 'J18')
r1 = DoughnutChart(); r1.add_data(Reference(s, min_col=3, min_row=1, max_row=7), titles_from_data=True); r1.set_categories(cats); por(r1, 'Rosca', 'B34')
a1 = AreaChart(); a1.grouping = 'stacked'; a1.add_data(Reference(s, min_col=2, max_col=3, min_row=1, max_row=7), titles_from_data=True); a1.set_categories(cats); por(a1, 'Área', 'J34')
x1 = ScatterChart(); x1.series.append(Series(Reference(s, min_col=3, min_row=2, max_row=7), Reference(s, min_col=2, min_row=2, max_row=7), title='Pares')); por(x1, 'Dispersão', 'B50')
im = P.new('RGB', (160, 90), '#2e6e3c'); q = ImageDraw.Draw(im); q.ellipse((20, 15, 80, 75), fill='#f0c040'); q.rectangle((95, 25, 145, 65), fill='#ffffff'); bf = io.BytesIO(); im.save(bf, 'PNG'); bf.seek(0); z = Image(bf); s.add_image(z, 'H9')
im2 = P.new('RGB', (120, 120), '#c03020'); b3 = io.BytesIO(); im2.save(b3, 'JPEG', quality=80); b3.seek(0); s.add_image(Image(b3), 'B10')
w.save(d + '/amostra-antigos2.xlsx')
for e in ('xls:MS Excel 97', 'ods'): subprocess.run(['soffice', '--headless', '--convert-to', e, '--outdir', d, d + '/amostra-antigos2.xlsx'], check=True, capture_output=True)
