"""Vértice Docs v0.6.173 (0.8.2b): gera um Word "com tudo junto" (dados inventados) para a ida e volta.
Títulos, listas numeradas em níveis e com marcadores, formatação de letra, tabela com células juntas e sombreamento, figura na linha e
flutuante, caixa de texto, forma, equação, comentário, alterações controladas, link, indicador, campo de data, sumário, controle de
conteúdo, seção em paisagem, seção em duas colunas, cabeçalho diferente na 1.ª página, "Página X de Y" no rodapé e bordas da página.
Uso: python3 scripts/gerar-doc-tudo.py <saída.docx>"""
import io, sys
from docx import Document
from docx.enum.section import WD_ORIENT, WD_SECTION
from docx.enum.text import WD_COLOR_INDEX
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Cm, Pt, RGBColor
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from PIL import Image, ImageDraw

saida = sys.argv[1]
d = Document()
W = nsdecls('w')
NS_FORMA = nsdecls('w', 'wp', 'a') + ' xmlns:wps="http://schemas.microsoft.com/office/word/2010/wordprocessingShape" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"'


def png(cor, txt):
    im = Image.new('RGB', (360, 220), cor); g = ImageDraw.Draw(im); g.rectangle((20, 20, 340, 200), outline=(20, 20, 20), width=4); g.text((40, 40), txt, fill=(10, 10, 10))
    b = io.BytesIO(); im.save(b, 'PNG'); b.seek(0); return b


def campo(par, instr, texto):
    for x in [f'<w:r {W}><w:fldChar w:fldCharType="begin"/></w:r>', f'<w:r {W}><w:instrText xml:space="preserve"> {instr} </w:instrText></w:r>',
              f'<w:r {W}><w:fldChar w:fldCharType="separate"/></w:r>', f'<w:r {W}><w:t>{texto}</w:t></w:r>', f'<w:r {W}><w:fldChar w:fldCharType="end"/></w:r>']:
        par._p.append(parse_xml(x))


sec = d.sections[0]
sec.different_first_page_header_footer = True
sec.first_page_header.paragraphs[0].text = 'CAPA · MODELO DE TESTE (dados inventados)'
sec.header.paragraphs[0].text = 'Relatório de teste · cabeçalho das outras páginas'
pr = sec.footer.paragraphs[0]; pr.add_run('Página '); campo(pr, 'PAGE', '1'); pr.add_run(' de '); campo(pr, 'NUMPAGES', '1')
sec._sectPr.append(parse_xml(f'<w:pgBorders {W} w:offsetFrom="page"><w:top w:val="single" w:sz="8" w:space="24" w:color="2F5496"/><w:left w:val="single" w:sz="8" w:space="24" w:color="2F5496"/><w:bottom w:val="single" w:sz="8" w:space="24" w:color="2F5496"/><w:right w:val="single" w:sz="8" w:space="24" w:color="2F5496"/></w:pgBorders>'))

d.add_heading('Relatório com tudo junto (teste)', 0)
p = d.add_paragraph(); campo(p, 'TOC \\o "1-3" \\h \\z \\u', 'Atualize o sumário.')
p = d.add_paragraph('Data do relatório: '); p._p.append(parse_xml(f'<w:fldSimple {W} w:instr=" DATE \\@ &quot;dd/MM/yyyy&quot; "><w:r><w:t>10/12/2026</w:t></w:r></w:fldSimple>'))

d.add_heading('1. Letras e parágrafos', 1)
p = d.add_paragraph('Texto com ')
for t, f in [('negrito', lambda r: setattr(r, 'bold', True)), (' itálico', lambda r: setattr(r, 'italic', True)), (' sublinhado', lambda r: setattr(r, 'underline', True)),
             (' tachado', lambda r: setattr(r.font, 'strike', True)), (' versalete', lambda r: setattr(r.font, 'small_caps', True)), (' cor', lambda r: setattr(r.font.color, 'rgb', RGBColor(0xC0, 0x30, 0x30))),
             (' realce', lambda r: setattr(r.font, 'highlight_color', WD_COLOR_INDEX.YELLOW)), (' Courier 14', lambda r: (setattr(r.font, 'name', 'Courier New'), setattr(r.font, 'size', Pt(14))))]:
    f(p.add_run(t))
p.add_run(' e H'); r = p.add_run('2'); r.font.subscript = True; p.add_run('O.')
p = d.add_paragraph('Parágrafo centralizado com recuo e espaço antes de 12 pt.'); p.alignment = 1; p.paragraph_format.left_indent = Cm(2); p.paragraph_format.space_before = Pt(12)
p = d.add_paragraph('Parágrafo com borda e sombreamento, como uma caixa de aviso.')
p._p.get_or_add_pPr().append(parse_xml(f'<w:pBdr {W}><w:top w:val="single" w:sz="6" w:space="4" w:color="C00000"/><w:bottom w:val="single" w:sz="6" w:space="4" w:color="C00000"/></w:pBdr>'))
p._p.get_or_add_pPr().append(parse_xml(f'<w:shd {W} w:val="clear" w:color="auto" w:fill="FFF2CC"/>'))

d.add_heading('2. Listas', 1)
for i, t in enumerate(['Conferir a balança', 'Anotar a leitura', 'Assinar a ficha']):
    d.add_paragraph(t, style='List Number')
    if i == 1:
        d.add_paragraph('Subitem: repetir se passar de 2%', style='List Number 2')
for t in ['Luvas', 'Avental', 'Touca']:
    d.add_paragraph(t, style='List Bullet')

d.add_heading('3. Tabela', 1)
t = d.add_table(rows=4, cols=4); t.style = 'Table Grid'
for j, h in enumerate(['Setor', 'Item', 'Leitura', 'Situação']): t.cell(0, j).text = h
for i in range(1, 4):
    for j, v in enumerate(['Packing', f'Item {i}', f'{i * 1.5:.1f}', 'OK' if i != 2 else 'Refazer']): t.cell(i, j).text = v
t.cell(1, 0).merge(t.cell(3, 0)); t.cell(1, 0).text = 'Packing (3 itens)'
for j in range(4):
    t.cell(0, j)._tc.get_or_add_tcPr().append(parse_xml(f'<w:shd {W} w:val="clear" w:color="auto" w:fill="D9E2F3"/>'))
t.cell(2, 3)._tc.get_or_add_tcPr().append(parse_xml(f'<w:shd {W} w:val="clear" w:color="auto" w:fill="F8CBAD"/>'))

d.add_heading('4. Figuras, caixa de texto e forma', 1)
d.add_picture(png((220, 235, 245), 'Figura na linha'), width=Cm(6))
d.add_paragraph('Legenda: figura na linha do texto.')
p = d.add_paragraph(); r = p.add_run(); r.add_picture(png((245, 230, 210), 'Figura flutuante'), width=Cm(4))
inl = r._r.find('.//' + qn('wp:inline'))
from lxml import etree
s = etree.tostring(inl).decode()
s = s.replace('<wp:inline', '<wp:anchor behindDoc="0" distT="0" distB="0" distL="114300" distR="114300" simplePos="0" locked="0" layoutInCell="1" allowOverlap="1" relativeHeight="2"', 1).replace('</wp:inline>', '</wp:anchor>')
s = s.replace('<wp:extent', '<wp:simplePos x="0" y="0"/><wp:positionH relativeFrom="column"><wp:align>right</wp:align></wp:positionH><wp:positionV relativeFrom="paragraph"><wp:posOffset>0</wp:posOffset></wp:positionV><wp:extent', 1)
s = s.replace('<wp:docPr', '<wp:wrapSquare wrapText="bothSides"/><wp:docPr', 1)
inl.getparent().replace(inl, etree.fromstring(s))
p.add_run('Texto ao lado da figura flutuante, que fica à direita com o texto em volta. ' * 4)
caixa = (f'<w:r {NS_FORMA}><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="2286000" cy="685800"/><wp:docPr id="90" name="Caixa de Texto 1"/>'
         '<a:graphic><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp><wps:cNvSpPr txBox="1"/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="2286000" cy="685800"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom>'
         '<a:solidFill><a:srgbClr val="E2EFD9"/></a:solidFill><a:ln w="12700"><a:solidFill><a:srgbClr val="548235"/></a:solidFill></a:ln></wps:spPr><wps:txbx><w:txbxContent><w:p><w:r><w:t>Caixa de texto: lembrar da calibração.</w:t></w:r></w:p></w:txbxContent></wps:txbx>'
         '<wps:bodyPr rot="0" vert="horz" wrap="square" lIns="91440" tIns="45720" rIns="91440" bIns="45720" anchor="t"/></wps:wsp></a:graphicData></a:graphic></wp:inline></w:drawing></mc:Choice></mc:AlternateContent></w:r>')
d.add_paragraph()._p.append(parse_xml(caixa))
forma = (f'<w:r {NS_FORMA}><mc:AlternateContent><mc:Choice Requires="wps"><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="1270000" cy="762000"/><wp:docPr id="91" name="Forma 1"/>'
         '<a:graphic><a:graphicData uri="http://schemas.microsoft.com/office/word/2010/wordprocessingShape"><wps:wsp><wps:cNvSpPr/><wps:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="1270000" cy="762000"/></a:xfrm><a:prstGeom prst="roundRect"><a:avLst/></a:prstGeom>'
         '<a:solidFill><a:srgbClr val="4472C4"/></a:solidFill></wps:spPr><wps:bodyPr/></wps:wsp></a:graphicData></a:graphic></wp:inline></w:drawing></mc:Choice></mc:AlternateContent></w:r>')
d.add_paragraph()._p.append(parse_xml(forma))

d.add_heading('5. Equação, comentário, alterações, link e controle', 1)
p = d.add_paragraph('Coeficiente de variação: ')
p._p.append(parse_xml(f'<m:oMath {nsdecls("m", "w")}><m:r><m:t>CV</m:t></m:r><m:r><m:t>=</m:t></m:r><m:f><m:num><m:r><m:t>s</m:t></m:r></m:num><m:den><m:r><m:t>x</m:t></m:r></m:den></m:f><m:r><m:t>×100</m:t></m:r></m:oMath>'))
p = d.add_paragraph('Trecho com comentário de teste.'); d.add_comment(p.runs[0], text='Conferir a leitura de novo (comentário inventado).', author='Ana Teste')
p = d.add_paragraph('Texto com ')
p._p.append(parse_xml(f'<w:ins {W} w:id="901" w:author="Bruno Exemplo" w:date="2026-12-10T10:00:00Z"><w:r><w:t xml:space="preserve">trecho inserido </w:t></w:r></w:ins>'))
p._p.append(parse_xml(f'<w:del {W} w:id="902" w:author="Bruno Exemplo" w:date="2026-12-10T10:01:00Z"><w:r><w:delText xml:space="preserve">trecho apagado </w:delText></w:r></w:del>'))
p.add_run('e o resto.')
p = d.add_paragraph('Veja o ')
rid = d.part.relate_to('https://example.com/procedimento', RT.HYPERLINK, is_external=True)
p._p.append(parse_xml(f'<w:hyperlink {nsdecls("w", "r")} r:id="{rid}"><w:r><w:rPr><w:rStyle w:val="Hyperlink"/></w:rPr><w:t>procedimento de exemplo</w:t></w:r></w:hyperlink>'))
p.add_run(' e o ')
p._p.append(parse_xml(f'<w:bookmarkStart {W} w:id="5" w:name="marca_teste"/>')); p.add_run('indicador'); p._p.append(parse_xml(f'<w:bookmarkEnd {W} w:id="5"/>'))
p.add_run('.')
d.element.body.append(parse_xml(f'<w:sdt {W}><w:sdtPr><w:alias w:val="Responsável"/><w:tag w:val="efc_responsavel"/><w:text/></w:sdtPr><w:sdtContent><w:p><w:r><w:t>Nome do responsável (controle de conteúdo)</w:t></w:r></w:p></w:sdtContent></w:sdt>'))
# o sectPr do corpo tem de ficar no fim
body = d.element.body; sp = body.find(qn('w:sectPr')); body.remove(sp); body.append(sp)

s2 = d.add_section(WD_SECTION.NEW_PAGE); s2.orientation = WD_ORIENT.LANDSCAPE; s2.page_width, s2.page_height = s2.page_height, s2.page_width
d.add_heading('6. Seção em paisagem', 1)
d.add_paragraph('Esta seção está deitada, para a tabela larga. ' * 6)
s3 = d.add_section(WD_SECTION.NEW_PAGE); s3.orientation = WD_ORIENT.PORTRAIT; s3.page_width, s3.page_height = s3.page_height, s3.page_width
for c in s3._sectPr.findall(qn('w:cols')): s3._sectPr.remove(c)
s3._sectPr.append(parse_xml(f'<w:cols {W} w:num="2" w:space="708"/>'))
d.add_heading('7. Seção em duas colunas', 1)
for i in range(8):
    d.add_paragraph(f'Parágrafo {i + 1} em duas colunas: a equipe conferiu o estoque, anotou as leituras e separou as amostras do lote de teste.')
d.save(saida)
print(saida)
