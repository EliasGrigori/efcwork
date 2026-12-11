"""Vértice Docs v0.6.176 (0.8.3b): gera uma planilha do Excel com TUDO junto, com dados INVENTADOS, para a ida e volta.
Abas: Dados (fórmulas, estilos, bordas, formatos de número, mescladas com borda, formatação condicional de 4 tipos, validação em
lista, comentário, link, linhas e colunas agrupadas, oculta, painel congelado, filtro, nome definido), Tabela (tabela do Excel
com estilo, totais e coluna calculada), Gráficos (barras, linhas e pizza), Imagem (figura) e Formas (retângulo com texto
vermelho, elipse com texto azul, seta e caixa de texto). Uso: python3 testes/amostras/gerar-amostra-v06176.py testes/amostras/amostra-v06176.xlsx"""
import io, sys, struct, zipfile, zlib, datetime
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import CellIsRule, ColorScaleRule, DataBarRule, IconSetRule
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.comments import Comment
from openpyxl.chart import BarChart, LineChart, PieChart, Reference
from openpyxl.drawing.image import Image as XlImage
from openpyxl.workbook.defined_name import DefinedName

saida = sys.argv[1]
wb = Workbook()
ws = wb.active; ws.title = 'Dados'
fino, grosso = Side(style='thin', color='5B6B7A'), Side(style='medium', color='1F3A4D')
ws.merge_cells('A1:F1'); ws['A1'] = 'Relatório de leituras (teste, dados inventados)'
ws['A1'].font = Font(bold=True, size=14, color='1F3A4D'); ws['A1'].alignment = Alignment(horizontal='center', vertical='center')
for c in ws['A1:F1'][0]: c.border = Border(top=grosso, bottom=grosso, left=grosso if c.column == 1 else None, right=grosso if c.column == 6 else None)
ws.row_dimensions[1].height = 28
cab = ['Data', 'Setor', 'Caixas', 'Peso (kg)', 'Temperatura', 'Situação']
for j, t in enumerate(cab, start=1):
    c = ws.cell(2, j, t); c.font = Font(bold=True, color='FFFFFF'); c.fill = PatternFill('solid', fgColor='2F5D7C'); c.border = Border(bottom=fino); c.alignment = Alignment(horizontal='center', wrap_text=True)
setores = ['Packing', 'Câmara fria', 'Laboratório', 'Campo 1']
for i in range(20):
    r = 3 + i
    ws.cell(r, 1, datetime.date(2026, 11, 1) + datetime.timedelta(days=i)).number_format = 'dd/mm/yyyy'
    ws.cell(r, 2, setores[i % 4]); ws.cell(r, 3, 10 + (i * 7) % 30)
    ws.cell(r, 4, round(5 + (i * 3.7) % 20, 2)).number_format = '0.00'
    ws.cell(r, 5, round(2 + (i * 1.9) % 12, 1)).number_format = '0.0" °C"'
    ws.cell(r, 6, 'Conferido' if i % 3 else 'Refazer')
    for j in range(1, 7): ws.cell(r, j).border = Border(left=fino, right=fino, top=fino, bottom=fino)
ws['H2'] = 'Total de caixas'; ws['I2'] = '=SUM(C3:C22)'
ws['H3'] = 'Média do peso'; ws['I3'] = '=ROUND(AVERAGE(D3:D22),2)'; ws['I3'].number_format = '0.00'
ws['H4'] = 'Refazer'; ws['I4'] = '=COUNTIF(F3:F22,"Refazer")'
ws['H5'] = 'Peso do Packing'; ws['I5'] = '=SUMIF(B3:B22,"Packing",D3:D22)'
ws['H6'] = 'Maior temperatura'; ws['I6'] = '=MAX(E3:E22)'
ws['H7'] = 'Taxa (nome)'; ws['I7'] = '=I2*Taxa'
ws['H8'] = 'Percentual'; ws['I8'] = '=I4/COUNTA(F3:F22)'; ws['I8'].number_format = '0.0%'
ws['H9'] = 'Moeda'; ws['I9'] = 1234.5; ws['I9'].number_format = '"R$" #,##0.00'
ws['K2'] = 'Taxa'; ws['L2'] = 1.15
wb.defined_names['Taxa'] = DefinedName('Taxa', attr_text='Dados!$L$2')
ws.merge_cells('H11:I12'); ws['H11'] = 'Bloco mesclado com borda'
for row in ws['H11:I12']:
    for c in row: c.border = Border(left=grosso, right=grosso, top=grosso, bottom=grosso)
ws['H11'].alignment = Alignment(horizontal='center', vertical='center', wrap_text=True); ws['H11'].fill = PatternFill('solid', fgColor='FFF2CC')
ws.conditional_formatting.add('E3:E22', CellIsRule(operator='greaterThan', formula=['10'], fill=PatternFill('solid', fgColor='F8CBAD')))
ws.conditional_formatting.add('C3:C22', ColorScaleRule(start_type='min', start_color='F8696B', end_type='max', end_color='63BE7B'))
ws.conditional_formatting.add('D3:D22', DataBarRule(start_type='min', end_type='max', color='5B9BD5'))
ws.conditional_formatting.add('I2:I6', IconSetRule('3Arrows', 'percent', [0, 33, 67]))
dv = DataValidation(type='list', formula1='"Conferido,Refazer,Pendente"', allow_blank=True); ws.add_data_validation(dv); dv.add('F3:F22')
ws['B3'].comment = Comment('Conferir o setor (comentário de teste).', 'Pessoa A')
ws['K5'] = 'Procedimento de exemplo'; ws['K5'].hyperlink = 'https://example.com/procedimento'; ws['K5'].font = Font(color='0563C1', underline='single')
for r in range(15, 19): ws.row_dimensions[r].outlineLevel = 1
ws.column_dimensions['K'].outlineLevel = 1
ws.row_dimensions[20].hidden = True
ws.column_dimensions['G'].hidden = True
for col, w in zip('ABCDEFHIKL', [12, 14, 9, 10, 12, 12, 18, 12, 24, 8]): ws.column_dimensions[col].width = w
ws.freeze_panes = 'A3'
ws.auto_filter.ref = 'A2:F22'
ws.sheet_properties.tabColor = '2F5D7C'
ws.page_setup.orientation = 'landscape'; ws.print_title_rows = '2:2'

tb = wb.create_sheet('Tabela')
tb.append(['Produto', 'Caixas', 'Peso', 'Peso total'])
for i in range(1, 9): tb.append([f'Produto {i}', 3 * i, 1.5 + i, f'=B{i + 1}*C{i + 1}'])
tb.append(['Total', '=SUBTOTAL(109,B2:B9)', None, '=SUBTOTAL(109,D2:D9)'])
t = Table(displayName='Colheita', ref='A1:D10', totalsRowCount=1)
t.tableStyleInfo = TableStyleInfo(name='TableStyleMedium2', showRowStripes=True)
tb.add_table(t)
from openpyxl.worksheet.table import TableColumn, TableFormula
t.tableColumns = [TableColumn(id=1, name='Produto', totalsRowLabel='Total'), TableColumn(id=2, name='Caixas', totalsRowFunction='sum'), TableColumn(id=3, name='Peso'), TableColumn(id=4, name='Peso total', totalsRowFunction='sum', calculatedColumnFormula=TableFormula(attr_text='Colheita[[#This Row],[Caixas]]*Colheita[[#This Row],[Peso]]'))]

gr = wb.create_sheet('Gráficos')
gr.append(['Mês', 'Leituras', 'Meta'])
for m, v in zip(['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'], [7, 5, 9, 4, 3, 6]): gr.append([m, v, 5])
b = BarChart(); b.title = 'Leituras por mês'; b.add_data(Reference(gr, min_col=2, min_row=1, max_row=7), titles_from_data=True); b.set_categories(Reference(gr, min_col=1, min_row=2, max_row=7)); gr.add_chart(b, 'E2')
l = LineChart(); l.title = 'Meta'; l.add_data(Reference(gr, min_col=3, min_row=1, max_row=7), titles_from_data=True); l.set_categories(Reference(gr, min_col=1, min_row=2, max_row=7)); gr.add_chart(l, 'E18')
p = PieChart(); p.title = 'Parte de cada mês'; p.add_data(Reference(gr, min_col=2, min_row=1, max_row=7), titles_from_data=True); p.set_categories(Reference(gr, min_col=1, min_row=2, max_row=7)); gr.add_chart(p, 'N2')


def png(w, h):
    linhas = b''.join(b'\x00' + b''.join(bytes([40 + (x * 3) % 200, 120, 60 + (y * 5) % 180]) for x in range(w)) for y in range(h))
    def bloco(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
    return b'\x89PNG\r\n\x1a\n' + bloco(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + bloco(b'IDAT', zlib.compress(linhas)) + bloco(b'IEND', b'')


im = wb.create_sheet('Imagem'); im['A1'] = 'Figura de teste'
img = XlImage(io.BytesIO(png(120, 80))); im.add_image(img, 'B3')
fo = wb.create_sheet('Formas'); fo['A1'] = 'Formas de teste'
buf = io.BytesIO(); wb.save(buf)

# as formas: o openpyxl não escreve; entram direto no XML (numa aba sem outros desenhos)
EMU = 9525
def sp(i, nome, prst, c1, r1, c2, r2, cor_texto, texto, preenche):
    return f'''<xdr:twoCellAnchor><xdr:from><xdr:col>{c1}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>{r1}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:from><xdr:to><xdr:col>{c2}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>{r2}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:to><xdr:sp macro="" textlink=""><xdr:nvSpPr><xdr:cNvPr id="{i}" name="{nome}"/><xdr:cNvSpPr/></xdr:nvSpPr><xdr:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="{(c2 - c1) * 64 * EMU}" cy="{(r2 - r1) * 20 * EMU}"/></a:xfrm><a:prstGeom prst="{prst}"><a:avLst/></a:prstGeom><a:solidFill><a:srgbClr val="{preenche}"/></a:solidFill><a:ln w="12700"><a:solidFill><a:srgbClr val="1F3A4D"/></a:solidFill></a:ln></xdr:spPr><xdr:txBody><a:bodyPr vertOverflow="clip" rtlCol="0" anchor="ctr"/><a:lstStyle/><a:p><a:pPr algn="ctr"/><a:r><a:rPr lang="pt-BR" sz="1100" b="1"><a:solidFill><a:srgbClr val="{cor_texto}"/></a:solidFill></a:rPr><a:t>{texto}</a:t></a:r></a:p></xdr:txBody></xdr:sp><xdr:clientData/></xdr:twoCellAnchor>'''
DRAW = ('<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">'
        + sp(2, 'Retângulo 1', 'rect', 1, 2, 4, 6, 'C00000', 'Texto vermelho', 'FFF2CC')
        + sp(3, 'Elipse 2', 'ellipse', 5, 2, 8, 6, '1F4E79', 'Texto azul', 'DDEBF7')
        + sp(4, 'Seta 3', 'rightArrow', 1, 8, 4, 11, '000000', 'Próximo', 'E2EFDA')
        + sp(5, 'Caixa de texto 4', 'rect', 5, 8, 9, 11, '375623', 'Caixa de texto de teste', 'FFFFFF')
        + '</xdr:wsDr>')
zin = zipfile.ZipFile(io.BytesIO(buf.getvalue()))
import re
wbx = zin.read('xl/workbook.xml').decode()
rels = zin.read('xl/_rels/workbook.xml.rels').decode()
rid = re.search(r'<sheet [^>]*name="Formas"[^>]*r:id="(rId\d+)"', wbx).group(1)
alvo = re.search(r'Id="' + rid + r'"[^>]*Target="([^"]+)"', rels) or re.search(r'Target="([^"]+)"[^>]*Id="' + rid + '"', rels)
folha = 'xl/' + alvo.group(1).lstrip('/').replace('xl/', '')
nome_folha = folha.split('/')[-1]
zout_buf = io.BytesIO()
with zipfile.ZipFile(zout_buf, 'w', zipfile.ZIP_DEFLATED) as zout:
    for it in zin.infolist():
        d = zin.read(it.filename)
        if it.filename == folha:
            d = d.decode().replace('</worksheet>', '<drawing r:id="rIdFormas"/></worksheet>')
            if 'xmlns:r=' not in d: d = d.replace('<worksheet ', '<worksheet xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ', 1)
            d = d.encode()
        if it.filename == '[Content_Types].xml':
            d = d.decode().replace('</Types>', '<Override PartName="/xl/drawings/drawingFormas.xml" ContentType="application/vnd.openxmlformats-officedocument.drawing+xml"/></Types>').encode()
        zout.writestr(it, d)
    zout.writestr('xl/drawings/drawingFormas.xml', DRAW)
    zout.writestr(f'xl/worksheets/_rels/{nome_folha}.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rIdFormas" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing" Target="../drawings/drawingFormas.xml"/></Relationships>')
open(saida, 'wb').write(zout_buf.getvalue())
print(saida)
