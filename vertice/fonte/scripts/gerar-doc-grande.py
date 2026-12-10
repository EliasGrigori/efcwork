"""Vértice Docs v0.6.172 (0.8.2a): gera um Word grande de teste, com dados inventados, para medir a rapidez do Documento.
Tem títulos, listas, tabelas, figuras, comentários, equações, campos (número de página no rodapé e Sumário).
Uso: python3 scripts/gerar-doc-grande.py <saída.docx> [páginas, padrão 100]"""
import io, random, sys, copy
from docx import Document
from docx.shared import Pt, Cm, RGBColor
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
from PIL import Image, ImageDraw

saida = sys.argv[1]
paginas = int(sys.argv[2]) if len(sys.argv) > 2 else 100
random.seed(7)
d = Document()
st = d.styles['Normal']; st.font.name = 'Calibri'; st.font.size = Pt(11)

SETORES = ['packing house', 'câmara fria', 'laboratório', 'campo 3', 'campo 7', 'expedição', 'almoxarifado', 'oficina']
ACOES = ['conferiu a calibração da balança', 'anotou a temperatura da câmara', 'trocou o lacre da porta', 'separou as amostras do lote',
         'limpou a bancada com álcool 70%', 'registrou o pH da água de lavagem', 'verificou o estoque de caixas', 'treinou dois colaboradores novos']
NOMES = ['Ana Teste', 'Bruno Exemplo', 'Carla Modelo', 'Davi Fictício', 'Eva Inventada']


def frase():
    return f'A equipe do {random.choice(SETORES)} {random.choice(ACOES)} e {random.choice(ACOES)}, conforme o procedimento POP-{random.randint(1, 40):02d}.'


def paragrafo():
    return ' '.join(frase() for _ in range(random.randint(2, 4)))


def figura(i):
    im = Image.new('RGB', (480, 300), (236 - i * 3 % 40, 240, 230 + i % 20)); g = ImageDraw.Draw(im)
    g.ellipse((60 + i * 7 % 80, 50, 260 + i * 7 % 80, 250), fill=(40 + i * 11 % 120, 120, 60)); g.rectangle((300, 80, 440, 220), outline=(30, 30, 30), width=4)
    g.text((310, 90), f'Figura {i + 1}', fill=(20, 20, 20))
    b = io.BytesIO(); im.save(b, 'PNG'); b.seek(0); return b


def equacao(par):
    par._p.append(parse_xml(
        f'<m:oMath {nsdecls("m", "w")}><m:r><m:t>CV</m:t></m:r><m:r><m:t>=</m:t></m:r><m:f><m:num><m:r><m:t>s</m:t></m:r></m:num>'
        f'<m:den><m:acc><m:accPr><m:chr m:val="̅"/></m:accPr><m:e><m:r><m:t>x</m:t></m:r></m:e></m:acc></m:den></m:f><m:r><m:t>×100</m:t></m:r></m:oMath>'))


def campo(par, instr, texto):
    for x in [f'<w:r {nsdecls("w")}><w:fldChar w:fldCharType="begin"/></w:r>', f'<w:r {nsdecls("w")}><w:instrText xml:space="preserve"> {instr} </w:instrText></w:r>',
              f'<w:r {nsdecls("w")}><w:fldChar w:fldCharType="separate"/></w:r>', f'<w:r {nsdecls("w")}><w:t>{texto}</w:t></w:r>', f'<w:r {nsdecls("w")}><w:fldChar w:fldCharType="end"/></w:r>']:
        par._p.append(parse_xml(x))


# rodapé com número de página e cabeçalho
sec = d.sections[0]
sec.header.paragraphs[0].text = 'RELATÓRIO DE TESTE · DADOS INVENTADOS · MODELO NÃO OFICIAL'
pr = sec.footer.paragraphs[0]; pr.add_run('Página '); campo(pr, 'PAGE', '1'); pr.add_run(' de '); campo(pr, 'NUMPAGES', '1')

d.add_heading('Relatório anual de inspeções (teste)', 0)
p = d.add_paragraph(); campo(p, 'TOC \\o "1-2" \\h \\z \\u', 'Atualize o sumário.')
d.add_page_break()

n_cap = max(1, round(paginas * 0.57))  # cerca de 1,75 página por capítulo
fig = tab = com = eq = 0
for c in range(n_cap):
    d.add_heading(f'{c + 1}. Inspeções do mês {c % 12 + 1} ({random.choice(SETORES)})', 1)
    for s in range(2):
        d.add_heading(f'{c + 1}.{s + 1} Registro da semana {s + 1}', 2)
        for _ in range(4):
            par = d.add_paragraph(paragrafo())
            if random.random() < 0.15:
                r = par.add_run(' Atenção: refazer a leitura.'); r.bold = True; r.font.color.rgb = RGBColor(0xC0, 0x30, 0x30)
            if com < paginas // 2 and random.random() < 0.25:
                d.add_comment(par.runs[0], text=f'Conferir com o {random.choice(SETORES)} (comentário de teste).', author=random.choice(NOMES)); com += 1
        for _ in range(3):
            d.add_paragraph(frase(), style='List Bullet')
    if c % 2 == 0:
        t = d.add_table(rows=8, cols=5); t.style = 'Table Grid'
        for j, h in enumerate(['Data', 'Setor', 'Item', 'Leitura', 'Situação']): t.cell(0, j).text = h
        for i in range(1, 8):
            for j, v in enumerate([f'{i:02d}/{c % 12 + 1:02d}', random.choice(SETORES), f'Item {i}', f'{random.uniform(1, 9):.2f}', random.choice(['OK', 'Refazer', 'OK'])]): t.cell(i, j).text = v
        tab += 1
    if c % 3 == 0:
        d.add_picture(figura(fig), width=Cm(9)); d.add_paragraph(f'Figura {fig + 1}: croqui de teste do {random.choice(SETORES)}.'); fig += 1
    if c % 4 == 0:
        par = d.add_paragraph('Coeficiente de variação das leituras: '); equacao(par); eq += 1

d.save(saida)
print(f'{saida}: {n_cap} capítulos, {tab} tabelas, {fig} figuras, {com} comentários, {eq} equações')
