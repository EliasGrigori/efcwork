# v0.6.309: graficos ligados a nome definido, DESLOC e varias areas (dados inventados). Uso: python3 gerar-amostra-grafico-nome.py
import xlsxwriter, os, zipfile, warnings
warnings.simplefilter('ignore')
alvo = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'amostra-grafico-nome.xlsx'); wb = xlsxwriter.Workbook(alvo + '.tmp'); w = wb.add_worksheet('Coletas')
for i, r in enumerate([['Mês', 'Cloro', 'pH'], ['Jan', 1.2, 7.0], ['Fev', 0.9, 7.1], ['Mar', 1.4, 6.9], ['Abr', 1.1, 7.2]]): w.write_row(i, 0, r)
wb.define_name('meses', '=OFFSET(Coletas!$A$2,0,0,COUNTA(Coletas!$A$2:$A$50),1)'); wb.define_name('cloro', '=OFFSET(Coletas!$B$2,0,0,COUNTA(Coletas!$A$2:$A$50),1)'); wb.define_name('fixo', '=Coletas!$C$2:$C$5'); wb.define_name('titulo', '=Coletas!$B$1')
def g(tipo, tit, onde, **s):
    c = wb.add_chart({'type': tipo}); c.add_series(s); c.set_title({'name': tit}); w.insert_chart(onde, c)
g('column', 'Dinamico', 'E2', name='Cloro', categories='=amostra!meses', values='=amostra!cloro')
g('line', 'Nome fixo', 'E18', name='pH', categories='=Coletas!$A$2:$A$5', values='=amostra!fixo')
g('column', 'Duas areas', 'M2', name='Cloro', categories='=(Coletas!$A$2:$A$3,Coletas!$A$5)', values='=(Coletas!$B$2:$B$3,Coletas!$B$5)')
wb.close()
# o Excel escreve [0]! no lugar do nome do proprio arquivo
z = zipfile.ZipFile(alvo + '.tmp'); o = zipfile.ZipFile(alvo, 'w', zipfile.ZIP_DEFLATED)
for n in z.namelist():
    t = z.read(n)
    if n.startswith('xl/charts/'): t = t.replace(b'amostra!', b'[0]!').replace(b'[0]!meses', b'Coletas!meses', 1) if b'cloro' not in t else t.replace(b'amostra!', b'[0]!')
    o.writestr(n, t)
o.close(); os.remove(alvo + '.tmp')
