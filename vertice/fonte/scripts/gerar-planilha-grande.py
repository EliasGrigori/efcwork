"""Vértice Docs v0.6.175 (0.8.3a): gera uma planilha grande do Excel com dados INVENTADOS, para medir a rapidez da Planilha.
Aba Leituras: N linhas x 12 colunas (texto, datas, números e 3 colunas de fórmula por linha), cabeçalho com estilo, painel congelado,
filtro, formatação condicional e totais em cima; aba Produtos (tabela de procura) e aba Resumo (SOMASE por setor).
Uso: python3 scripts/gerar-planilha-grande.py <saída.xlsx> [linhas=30000]"""
import random, sys, datetime
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.formatting.rule import CellIsRule
from openpyxl.utils import get_column_letter

saida = sys.argv[1]
N = int(sys.argv[2]) if len(sys.argv) > 2 else 30000
random.seed(7)
SETORES = ['Packing', 'Câmara fria', 'Laboratório', 'Campo 1', 'Campo 2', 'Campo 3', 'Expedição', 'Almoxarifado']
EQUIPES = ['Equipe A', 'Equipe B', 'Equipe C', 'Equipe D']
SITUACAO = ['Conferido', 'Refazer', 'Pendente']

wb = Workbook()
pr = wb.active; pr.title = 'Produtos'
pr.append(['Código', 'Produto', 'Peso padrão (kg)'])
for i in range(1, 201):
    pr.append([f'P{i:03d}', f'Produto de teste {i}', round(random.uniform(5, 25), 1)])
for c in pr[1]: c.font = Font(bold=True)

ws = wb.create_sheet('Leituras', 0)
cab = ['Data', 'Setor', 'Equipe', 'Código', 'Lote', 'Caixas', 'Peso (kg)', 'Temperatura (°C)', 'Situação', 'Peso total', 'Média por caixa', 'Produto']
ws.append(['Totais', None, None, None, None, '=SUM(F3:F%d)' % (N + 2), '=SUM(G3:G%d)' % (N + 2), '=AVERAGE(H3:H%d)' % (N + 2), None, '=SUM(J3:J%d)' % (N + 2), None, None])
ws.append(cab)
inicio = datetime.date(2026, 1, 1)
for r in range(3, N + 3):
    caixas = random.randint(1, 80); peso = round(random.uniform(4, 30), 2)
    ws.append([inicio + datetime.timedelta(days=(r % 330)), random.choice(SETORES), random.choice(EQUIPES), f'P{random.randint(1, 200):03d}', f'L-{r:06d}',
               caixas, peso, round(random.uniform(-1, 32), 1), random.choice(SITUACAO),
               f'=F{r}*G{r}', f'=IF(F{r}>0,J{r}/F{r},0)', f'=VLOOKUP(D{r},Produtos!$A$2:$C$201,2,FALSE)'])
negrito, fundo = Font(bold=True, color='FFFFFF'), PatternFill('solid', fgColor='2F5D7C')
fino = Side(style='thin', color='9AA7B4')
for c in ws[2]:
    c.font, c.fill, c.alignment, c.border = negrito, fundo, Alignment(horizontal='center', wrap_text=True), Border(bottom=fino)
for c in ws[1]: c.font = Font(bold=True)
for col, larg in zip('ABCDEFGHIJKL', [12, 14, 11, 9, 11, 8, 10, 12, 11, 11, 12, 20]):
    ws.column_dimensions[col].width = larg
for r in range(3, N + 3):
    ws.cell(r, 1).number_format = 'dd/mm/yyyy'
    ws.cell(r, 7).number_format = '0.00'; ws.cell(r, 10).number_format = '#,##0.00'; ws.cell(r, 11).number_format = '0.00'
ws.freeze_panes = 'B3'
ws.auto_filter.ref = f'A2:L{N + 2}'
ws.conditional_formatting.add(f'H3:H{N + 2}', CellIsRule(operator='greaterThan', formula=['25'], fill=PatternFill('solid', fgColor='F8CBAD')))
ws.conditional_formatting.add(f'I3:I{N + 2}', CellIsRule(operator='equal', formula=['"Refazer"'], font=Font(color='C00000', bold=True)))

rs = wb.create_sheet('Resumo')
rs.append(['Setor', 'Caixas', 'Peso total', 'Leituras'])
for i, s in enumerate(SETORES, start=2):
    rs.append([s, f'=SUMIF(Leituras!B:B,A{i},Leituras!F:F)', f'=SUMIF(Leituras!B:B,A{i},Leituras!J:J)', f'=COUNTIF(Leituras!B:B,A{i})'])
for c in rs[1]: c.font = Font(bold=True)
wb.save(saida)
print(saida, N, 'linhas')
