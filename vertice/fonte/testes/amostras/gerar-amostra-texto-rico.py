# v0.6.310: celulas com parte do texto em outra letra (dados inventados). Uso: python3 gerar-amostra-texto-rico.py
import xlsxwriter, os
wb = xlsxwriter.Workbook(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'amostra-texto-rico.xlsx')); w = wb.add_worksheet('Avisos'); w.set_column(0, 0, 44); w.set_column(1, 1, 24)
f = lambda **k: wb.add_format(k); n = f(bold=True); v = f(bold=True, font_color='#C00000'); s = f(font_script=1); b = f(font_script=2); g = f(font_size=18, italic=True); u = f(underline=1, font_color='#0070C0'); r = f(font_strikeout=True)
w.write(0, 0, 'Aviso'); w.write(0, 1, 'Medida')
w.write_rich_string(1, 0, n, 'Atenção: ', 'não misture ', v, 'cloro', ' com ácido')
w.write_rich_string(1, 1, 'Área: 12 m', s, '2')
w.write_rich_string(2, 0, 'Texto comprido que quebra a linha, com ', v, 'uma parte vermelha no meio da frase', ' e o fim comum da explicação.', f(text_wrap=True, valign='top'))
w.write_rich_string(2, 1, 'H', b, '2', 'O e ', g, 'grande')
w.write_rich_string(3, 0, u, 'sublinhado azul', ' e ', r, 'riscado', f(align='center', bg_color='#FFF2CC'))
w.write_rich_string(3, 1, 'fim ', n, 'negrito', f(align='right'))
w.write(4, 0, 'Texto comum', n); w.write(5, 0, 'Atenção: não misture cloro com ácido')
wb.close()
