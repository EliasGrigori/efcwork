# v0.6.316: lista com filtro ligado, celulas em branco, formulas e titulos para nomes (dados inventados). Uso: python3 gerar-amostra-filtrada.py
import xlsxwriter, os
wb = xlsxwriter.Workbook(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'amostra-filtrada.xlsx')); w = wb.add_worksheet('Lotes'); z = wb.add_worksheet('Turnos'); n = wb.add_format({'bold': True}); d = wb.add_format({'num_format': 'dd/mm/yyyy'})
L = [('Lote', 'Fruta', 'Caixas', 'Dobro'), ('L1', 'Mamão', 10, 0), ('L2', 'Acerola', 20, 0), ('L3', 'Mamão', 30, 0), ('L4', 'Acerola', 40, 0), ('L5', 'Mamão', 50, 0), ('L6', 'Coco', 60, 0)]
for i, l in enumerate(L):
    for j, v in enumerate(l):
        if i and j == 3: w.write_formula(i, j, '=C%d*2' % (i + 1), None, l[2] * 2)
        else: w.write(i, j, v, None if i else n)
w.set_column(0, 3, 13); w.autofilter(0, 0, 6, 3); w.filter_column_list('B', ['Mamão'])
for i, l in enumerate(L):
    if i and l[1] != 'Mamão': w.set_row(i, options={'hidden': True})
z.set_column(0, 4, 13)
for i, l in enumerate([('Turno', 'Meta', 'Feito', 'Inicio'), ('Manhã', 100, 90, 46023), ('Tarde', 80, None, None), ('Noite', None, 40, None), ('Extra', 20, None, None)]):
    for j, v in enumerate(l):
        if v is not None: z.write(i, j, v, n if i == 0 else d if j == 3 else None)
z.write(6, 0, 'Total'); z.write_formula(6, 1, '=SUM(B2:B5)', None, 200); z.write_comment('C2', 'Conferido na balança'); wb.close()
