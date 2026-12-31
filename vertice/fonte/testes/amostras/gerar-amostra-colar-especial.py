# v0.6.317: para copiar no Excel e colar no Vertice com o Colar Especial, e testar o Pincel e as mescladas (dados inventados). Uso: python3 gerar-amostra-colar-especial.py
import xlsxwriter, os
wb = xlsxwriter.Workbook(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'amostra-colar-especial.xlsx')); w = wb.add_worksheet('Caixas'); n = wb.add_format({'bold': True, 'bg_color': '#DCE6F1', 'align': 'center', 'border': 1}); m = wb.add_format({'num_format': '"R$ "#,##0.00', 'border': 1}); r = wb.add_format({'bold': True, 'font_color': '#C00000'}); b = wb.add_format({'border': 1})
w.merge_range('A1:C1', 'Caixas por turno', n)
for i, l in enumerate([('Turno', 'Caixas', 'Valor'), ('Manhã', 120, 1234.5), ('Tarde', 80, 890), ('Noite', None, 0)]):
    for j, v in enumerate(l): w.write(i + 1, j, v, n if i == 0 else m if j == 2 else b)
w.write_rich_string(5, 0, 'Obs.: ', r, 'conferir', ' na balança'); w.write_formula(5, 1, '=SUM(B3:B5)', None, 200); w.set_column(0, 0, 20); w.set_column(4, 6, 14)
for i in range(3): w.write(i + 1, 5, (i + 1) * 10)
wb.close()
