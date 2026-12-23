# faz testes/amostras/amostra-antigos.xlsx e, pelo LibreOffice, .xls e .ods iguais (dados inventados), mais um .xls do xlwt
# uso: amostraAntigos.py pasta
import sys, os, subprocess, datetime as D, openpyxl
from openpyxl.styles import Font, PatternFill, Border, Side, Alignment
from openpyxl.comments import Comment
from openpyxl.workbook.defined_name import DefinedName
p = sys.argv[1]; wb = openpyxl.Workbook(); s = wb.active; s.title = 'Pesagem 1'
s.append(['Data', 'Produto', 'Peso (kg)', 'Preço', 'Total', 'Pago?', 'Hora'])
L = [('Mamão', 120.5, 2.35), ('Acerola', 40, 4.1), ('Melão', 88, 1.9), ('Açaí', 12.25, 9.99)]
for i, (n, q, v) in enumerate(L): s.append([D.date(2026, 3, 1 + i * 9), n, q, v, f'=C{i+2}*D{i+2}', i % 2 == 0, D.time(7 + i, 30)])
s['B6'] = 'Total'; s['C6'] = '=SUM(C2:C5)'; s['E6'] = '=SUM(E2:E5)'; s['C7'] = '=AVERAGE(C$2:C$5)'; s['D7'] = '=IF(C6>200,"Alta; ""boa""","Baixa")'
s['E7'] = "=VLOOKUP(\"Melão\",B2:D5,3,FALSE)+'Aba dois'!B2"; s['F7'] = '=1/0'; s['G7'] = '=COUNTIF(B2:B5,"A*")&" itens"'; s['A8'] = '=TODAY()-TODAY()+Taxa'; s['B8'] = '=IFERROR(C9/0,"erro")'; s['C8'] = '=-C2^2+50%'; s['D8'] = '=SUMPRODUCT((C2:C5>30)*(D2:D5))'
for c in s[1]: c.font = Font(bold=True, color='FFFFFF', name='Arial', size=12); c.fill = PatternFill('solid', fgColor='1F6E43'); c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True); c.border = Border(bottom=Side('medium', color='FF0000'), left=Side('thin'), right=Side('thin'), top=Side('thin'))
for r in range(2, 6):
    s.cell(r, 1).number_format = 'dd/mm/yyyy'; s.cell(r, 4).number_format = '"R$" #,##0.00'; s.cell(r, 5).number_format = '#,##0.00'; s.cell(r, 7).number_format = 'hh:mm'
s['C7'].number_format = '0.0%'; s['B3'].font = Font(italic=True, underline='single', strike=True); s['B2'].comment = Comment('Conferir a balança', 'Teste')
s.merge_cells('B10:D11'); s['B10'] = 'Mesclada com\nquebra'; s['B10'].alignment = Alignment(wrap_text=True); s.column_dimensions['B'].width = 24; s.row_dimensions[1].height = 30; s.row_dimensions[4].hidden = True; s.column_dimensions['H'].hidden = True; s.freeze_panes = 'B2'
t = wb.create_sheet('Aba dois'); t['A1'] = 'Taxa'; t['B1'] = 0.15; t['B2'] = 7; t['A3'] = "='Pesagem 1'!E6"; t['A4'] = '=SUM(\'Pesagem 1\'!C2:C5)'; t['A5'] = 'x' * 9000
for i in range(1, 700): t.cell(i, 5, f'texto comprido de teste número {i} com acentuação')
for i in range(1, 60): t.cell(i, 6, f'=B$2*{i}+ROW()')
o = wb.create_sheet('Escondida'); o['A1'] = 1; o.sheet_state = 'hidden'
wb.defined_names['Taxa'] = DefinedName('Taxa', attr_text="'Aba dois'!$B$1")
f = os.path.join(p, 'amostra-antigos.xlsx'); wb.save(f)
for e in ('xls:MS Excel 97', 'ods'): subprocess.run(['soffice', '--headless', '--convert-to', e, '--outdir', p, f], check=True, stdout=subprocess.DEVNULL)
import xlwt
w = xlwt.Workbook(); a = w.add_sheet('Lista'); st = xlwt.easyxf('font: bold on, color red; pattern: pattern solid, fore_colour yellow; borders: left thin, bottom double', num_format_str='#,##0.00')
for i in range(5): a.write(i, 0, i * 1.5, st); a.write(i, 1, xlwt.Formula(f'A{i+1}*2+MAX($A$1:A{i+1})')); a.write(i, 2, 'çã €' + str(i))
a.write(6, 0, xlwt.Formula('IF(A1>1;"sim";"não")')); a.panes_frozen = True; a.horz_split_pos = 1; w.save(os.path.join(p, 'amostra-xlwt.xls'))
