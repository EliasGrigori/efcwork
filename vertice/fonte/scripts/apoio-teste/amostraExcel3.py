# faz testes/amostras/amostra-excel3.xlsx (dados inventados) com o XlsxWriter: minigráficos feitos por outro programa, janeiro e fevereiro
# para consolidar e uma lista de nomes para o Preenchimento Relâmpago.  uso: amostraExcel3.py saida.xlsx
import sys, xlsxwriter
wb = xlsxwriter.Workbook(sys.argv[1]); n = wb.add_format({'bold': True})
J = [('Mamão', 120, 135, 90, 160), ('Acerola', 40, 38, 52, 61), ('Melão', -5, 12, -8, 20)]
F = [('Acerola', 45, 47, 50, 58), ('Mamão', 130, 128, 140, 151), ('Banana', 10, 11, 9, 14)]
for nome, L in (('Janeiro', J), ('Fevereiro', F)):
    s = wb.add_worksheet(nome); s.write_row(0, 0, ['Produto', 'S1', 'S2', 'S3', 'S4'], n)
    for i, r in enumerate(L): s.write_row(i + 1, 0, r)
    if nome == 'Janeiro':
        s.add_sparkline('F2', {'location': ['F2', 'F3'], 'range': ['Janeiro!B2:E2', 'Janeiro!B3:E3'], 'type': 'column', 'high_point': True, 'high_color': '#FF0000', 'series_color': '#112233'})
        s.add_sparkline('F4', {'range': 'Fevereiro!B2:E2', 'markers': True})
s = wb.add_worksheet('Nomes'); s.write_row(0, 0, ['Nome completo', 'Código'], n)
for i, r in enumerate([('Ana Souza', 'LT-104/A'), ('Bruno Costa', 'LT-98/B'), ('Carla Dias', 'LT-7/C'), ('Davi Nunes', 'LT-33/A')]): s.write_row(i + 1, 0, r)
wb.add_worksheet('Resumo'); wb.close()
