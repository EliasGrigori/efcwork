/* v0.6.259: formas do .xls e do .ods, desenho EMF na planilha, filtro do .xls e moldura de texto no documento.
   Dados inventados. CEL=1: 390 × 844 com toque. Uso: node scripts/_rodar.mjs testar-formas-antigas */
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { comecar } from './ferramentas/base.mjs';
const { CEL, BASE, p, diz, passo, foto, abrir, fim } = await comecar({ h: 720 }), D = mkdtempSync(join(tmpdir(), 'fa-')), docx = join(D, 'Comunicado com moldura.docx'), emfx = join(D, 'Etiqueta com desenho.xlsx');
execFileSync('python3', ['-c', `import sys,struct,zipfile,docx,openpyxl,io
from docx.oxml import parse_xml
from docx.oxml.ns import nsdecls
from docx.shared import Pt
from PIL import Image
from openpyxl.drawing.image import Image as I
d=docx.Document(); d.styles['Normal'].font.size=Pt(11); d.add_heading('Comunicado da colheita',1)
q=d.add_paragraph('Lembrete: anotar o talhão, a hora e o nome de quem colheu.'); q._p.get_or_add_pPr().insert(0,parse_xml('<w:framePr %s w:w="2800" w:hSpace="180" w:wrap="around" w:vAnchor="text" w:hAnchor="margin" w:xAlign="right" w:y="60"/>'%nsdecls('w')))
q._p.pPr.append(parse_xml('<w:pBdr %s><w:top w:val="single" w:sz="8" w:space="4" w:color="2F6F4F"/><w:left w:val="single" w:sz="8" w:space="4" w:color="2F6F4F"/><w:bottom w:val="single" w:sz="8" w:space="4" w:color="2F6F4F"/><w:right w:val="single" w:sz="8" w:space="4" w:color="2F6F4F"/></w:pBdr>'%nsdecls('w')))
for i in range(4): d.add_paragraph('A equipe do campo começa às seis da manhã no talhão 12. Cada caixa recebe a etiqueta com o número do lote, e a planilha é conferida no fim do turno pela pessoa responsável pelo setor. '*2)
d.save(sys.argv[1])
def r(t,*n): return struct.pack('<II',t,8+4*len(n))+struct.pack('<%di'%len(n),*n)
c=r(39,1,0,0x4f6f2f,0)+r(37,1)+r(42,0,0,200,120)+r(39,2,0,0x47c5e8,0)+r(37,2)+r(43,60,30,140,90)+r(14,0,0,20)
h=r(1,0,0,200,120,0,0,5292,3175,0x464d4520,0x10000,108+len(c),8,3,0,0,0,1000,1000,264,264); h=h[:4]+struct.pack('<I',len(h))+h[8:]
c=h[:48]+struct.pack('<I',len(h)+len(c))+h[52:]+c
w=openpyxl.Workbook(); s=w.active; s.title='Etiqueta'; s['A1']='Desenho da etiqueta'; s.column_dimensions['A'].width=24; b=io.BytesIO(); Image.new('RGB',(200,120),'#fff').save(b,'PNG'); b.seek(0); s.add_image(I(b),'A3'); o=io.BytesIO(); w.save(o)
z=zipfile.ZipFile(o); n=zipfile.ZipFile(sys.argv[2],'w',zipfile.ZIP_DEFLATED)
for k in z.namelist():
    x=z.read(k)
    if k.endswith('image1.png'): n.writestr(k.replace('.png','.emf'),c); continue
    if k.endswith('.rels'): x=x.replace(b'image1.png',b'image1.emf')
    if k=='[Content_Types].xml': x=x.replace(b'<Default Extension="png" ContentType="image/png"',b'<Default Extension="emf" ContentType="image/x-emf"').replace(b'<Default ContentType="image/png" Extension="png"',b'<Default ContentType="image/x-emf" Extension="emf"')
    n.writestr(k,x)
n.close()`, docx, emfx]);
const casa = async () => { await p.goto(BASE); await p.waitForTimeout(600); };
await passo('.xls', async () => { await abrir(new URL('../testes/amostras/amostra-formas-antigas.xls', import.meta.url).pathname, '.pl-cv', 1200); const n = await p.locator('.pl-obj').count(); diz('as formas do .xls aparecem na planilha', n >= 5, `${n} objetos`); const t = await p.locator('body').innerText(); diz('o texto das formas veio', /Colher/.test(t) && /Descartar/.test(t)); await foto('xls'); });
await casa();
await passo('EMF', async () => { await abrir(emfx, '.pl-cv', 1200); const im = p.locator('.pl-obj img').first(); diz('o desenho EMF aparece', await im.evaluate((e) => e.naturalWidth > 0 && /svg|blob/.test(e.src)).catch(() => false)); await foto('emf'); });
await casa();
await passo('moldura', async () => {
  await abrir(docx, '.ProseMirror', 1500); const r = await p.evaluate(() => { const e = [...document.querySelectorAll('.ProseMirror p')].find((x) => /^Lembrete/.test(x.textContent)), pg = document.querySelector('.ProseMirror').getBoundingClientRect(), b = e.getBoundingClientRect(); return { f: getComputedStyle(e).float, w: b.width / pg.width, dir: (b.right - pg.left) / pg.width }; });
  diz('a moldura fica à direita com o texto em volta', r.f === 'right' && r.w < 0.4 && r.dir > 0.75, JSON.stringify(r)); await foto('moldura');
});
await fim();
