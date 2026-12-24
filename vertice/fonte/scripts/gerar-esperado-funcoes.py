"""Vértice Docs — refaz testes/amostras/funcoes-esperado.json: põe as contas de lá num .xlsx, deixa o LibreOffice calcular e guarda o resultado dele.
Uso: python3 scripts/gerar-esperado-funcoes.py   (precisa do openpyxl e do soffice). Só dados inventados."""
import json, os, re, subprocess, tempfile, datetime
import openpyxl
from openpyxl.worksheet.formula import ArrayFormula
from openpyxl.utils.datetime import to_excel
raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); arq = os.path.join(raiz, 'testes/amostras/funcoes-esperado.json'); J = json.load(open(arq, encoding='utf-8'))
novas = set(re.search(r"const NOVAS = \((.*?)\)\.split", open(os.path.join(raiz, 'src/planilha/xlsx/formulas.js'), encoding='utf-8').read(), re.S)[1].replace("' +", '').replace("'", '').split())
pre = lambda f: re.sub(r'(?<![\w.])([A-Z][A-Z0-9.]*)\(', lambda m: ('_xlfn.' if m[1] in novas else '') + m[1] + '(', f)
wb = openpyxl.Workbook(); w = wb.active; w.title = 'D'
for k, v in J['dados'].items(): w[k] = v
for i, (f, _) in enumerate(J['contas']): w[f'AC{i + 1}'] = ArrayFormula(f'AC{i + 1}', '=' + pre(f))
t = tempfile.mkdtemp(); wb.save(t + '/c.xlsx'); subprocess.run(['soffice', '--headless', '--convert-to', 'xlsx:Calc MS Excel 2007 XML', '--outdir', t + '/lo', t + '/c.xlsx'], check=True, capture_output=True)
b = openpyxl.load_workbook(t + '/lo/c.xlsx', data_only=True)['D']; n = lambda v: to_excel(v) if isinstance(v, (datetime.datetime, datetime.date, datetime.time)) else v
J['contas'] = [[f, n(b[f'AC{i + 1}'].value)] for i, (f, _) in enumerate(J['contas'])]; json.dump(J, open(arq, 'w', encoding='utf-8'), ensure_ascii=False); print(len(J['contas']), 'contas')
