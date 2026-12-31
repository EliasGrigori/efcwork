# v0.6.315: Localizar e Substituir (dados inventados). Uso: python3 gerar-amostra-localizar.py
import xlsxwriter, os
wb = xlsxwriter.Workbook(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'amostra-localizar.xlsx')); w = wb.add_worksheet('Colheita'); z = wb.add_worksheet('Resumo'); w.set_column(0, 1, 22); n = wb.add_format({'bold': True}); d = wb.add_format({'num_format': 'dd/mm/yyyy'})
for i, l in enumerate([['Produto', 'Setor', 'Caixas', 'Data'], ['Mamão', 'Setor 1', 120, 46086], ['Acerola', 'Setor 2', 80, 46087], ['mamão formosa', 'Setor 1', 95, 46088], ['Coco', 'Setor 3', 60, 46089]]):
    for j, v in enumerate(l): w.write(i, j, v, n if i == 0 else d if j == 3 else None)
w.write_rich_string(5, 0, 'Obs.: ', n, 'mamão', ' do Setor 1'); w.write(5, 2, '=SUM(C2:C5)', None, 355); w.write(6, 0, '12.5')
z.write(0, 0, 'Total de mamão'); z.write(0, 1, "=Colheita!C2+Colheita!C4", None, 215); wb.close()
