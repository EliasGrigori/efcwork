# v0.6.330: a pasta inventada com configuração de página. python3 gerar-pagina-antigos.py p.xlsx; depois soffice --convert-to 'xls:MS Excel 97' e ods
from openpyxl import Workbook
from openpyxl.worksheet.pagebreak import Break, ColBreak
wb=Workbook(); ws=wb.active; ws.title='Ficha um'
for r in range(1,60):
  for c in range(1,8): ws.cell(r,c,f'Talhão {c} dia {r}')
ws.page_setup.orientation='landscape'; ws.page_setup.paperSize=9; ws.page_margins.left=0.4; ws.page_margins.right=0.5; ws.page_margins.top=1.2; ws.page_margins.bottom=0.9; ws.page_margins.header=0.35; ws.page_margins.footer=0.45
ws.oddHeader.left.text='Ficha de campo'; ws.oddHeader.right.text='&D'; ws.oddFooter.center.text='Folha &P de &N'
ws.print_title_rows='1:2'; ws.print_area='A1:E40'; ws.print_options.horizontalCentered=True; ws.print_options.gridLines=True; ws.row_breaks.append(Break(id=20))
w2=wb.create_sheet('Escala'); w2['A1']='x'; w2.page_setup.scale=70; w2.page_setup.paperSize=1
w3=wb.create_sheet('Ajuste'); w3['A1']='y'; w3.sheet_properties.pageSetUpPr.fitToPage=True; w3.page_setup.fitToWidth=1; w3.page_setup.fitToHeight=0
w4=wb.create_sheet('Simples'); w4['A1']='z'
import sys; wb.save(sys.argv[1])
