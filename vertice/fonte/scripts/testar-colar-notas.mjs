/* Vértice Docs v0.6.301: copiar e colar com nota de rodapé e comentário (no mesmo documento, em outro, recortando, arrastando com Ctrl, do Word e
   pelo Texto de Arquivo) e a cópia grande para outra aba. Dados inventados. CEL=1: celular. */
import { execFileSync } from 'node:child_process';
import { comecar } from './ferramentas/base.mjs';
const { CEL, BASE, ctx, p, diz, passo, foto, abrir, comando, fim } = await comecar(), w = (n) => p.waitForTimeout(n), ARQ = 'testes/amostras/notas-e-comentario-teste.docx', GRANDE = `/tmp/copia-grande${CEL ? 'c' : ''}.docx`;
await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
execFileSync('python3', ['-I', '-c', `
import zipfile,zlib,struct,os
def ch(t,d): return struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
n=900; png=b'\\x89PNG\\r\\n\\x1a\\n'+ch(b'IHDR',struct.pack('>IIBBBBB',n,n,8,2,0,0,0))+ch(b'IDAT',zlib.compress(b''.join(b'\\0'+os.urandom(n*3) for _ in range(n)),1))+ch(b'IEND',b'')
a=zipfile.ZipFile('${ARQ}'); z=zipfile.ZipFile('${GRANDE}','w')
for i in a.namelist():
    t=a.read(i)
    if i=='[Content_Types].xml': t=t.replace(b'<Default ',b'<Default Extension="png" ContentType="image/png"/><Default ',1)
    if i=='word/_rels/document.xml.rels': t=t.replace(b'</Relationships>',b'<Relationship Id="rId90" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/image1.png"/></Relationships>')
    if i=='word/document.xml': t=t.replace(b'<w:sectPr',b'<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="2540000" cy="2540000"/><wp:docPr id="7" name="Foto"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="7" name="Foto"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId90"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="2540000" cy="2540000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p><w:sectPr',1)
    z.writestr(i,t)
z.writestr('word/media/image1.png',png); z.close()`]);
const novo = async () => { await p.goto(BASE + '#/docx'); await w(400); await p.locator('[data-novo=docx]').first().click(); await p.waitForSelector('.dc-texto .dc-p'); await w(2200); await p.locator('.dc-texto').first().click(); };
let n = 0; const salvar = async () => { const d = p.waitForEvent('download', { timeout: 20000 }); await comando('Salvar como Word'); const a = `/tmp/colnota-${CEL ? 'c' : 'p'}${++n}.docx`; await (await d).saveAs(a); await w(300); const le = (x) => { try { return execFileSync('unzip', ['-p', a, x], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 1e8 }); } catch { return ''; } }, q = (x, r) => (x.match(r) || []).length, d1 = le('word/document.xml'), f = le('word/footnotes.xml'), c = le('word/comments.xml');
  return { le, refs: [...d1.matchAll(/footnoteReference\b[^>]*w:id="(\d+)"/g)].map((m) => m[1]), notas: [...f.matchAll(/<w:footnote\b(?![^>]*w:type)[^>]*w:id="(\d+)"/g)].map((m) => m[1]), coms: [...d1.matchAll(/commentReference\b[^>]*w:id="(\d+)"/g)].map((m) => m[1]), comentarios: q(c, /<w:comment\b/g), f, c, d1 }; };
const certo = (s, k) => s.refs.length === k && new Set(s.refs).size === k && s.refs.every((x) => s.notas.includes(x)) && s.notas.length === k && s.coms.length === k && new Set(s.coms).size === k && s.comentarios === k, diga = (s) => JSON.stringify([s.refs, s.notas, s.coms, s.comentarios]);
const linha = () => p.locator('.dc-texto > .dc-p', { hasText: 'Ver a norma' }).first(), escolher = async () => { await linha().click(); await p.keyboard.press('Home'); await p.keyboard.press('Shift+End'); await w(200); }, fimDoc = async () => { await p.locator('.dc-texto > .dc-p', { hasText: 'Texto do fim' }).first().click(); await p.keyboard.press('End'); await w(200); };
await passo('no mesmo documento', async () => {
  await abrir(ARQ, '.dc-texto .dc-p', 3000); await escolher(); await p.keyboard.press('Control+c'); await w(300); await fimDoc(); await p.keyboard.press('Control+v'); await w(900); await foto('1-mesmo'); const s = await salvar(); diz('a nota e o comentário colados são outros, com o mesmo texto', certo(s, 2) && s.f.split('norma inventada').length === s.notas.length + 1 | s.c.split('Confira').length === 3, diga(s));
  await p.keyboard.press('Control+z'); await w(400); diz('Desfazer volta', certo(await salvar(), 1));
  await escolher(); await p.keyboard.press('Control+x'); await w(300); await fimDoc(); await p.keyboard.press('Control+v'); await w(900); const r = await salvar(); diz('recortar e colar leva a mesma nota', certo(r, 1) && /Texto do fim[\s\S]*footnoteReference/.test(r.d1), diga(r));
});
await passo('para outro documento', async () => {
  await abrir(ARQ, '.dc-texto .dc-p', 3000); await escolher(); await p.keyboard.press('Control+c'); await w(400); await novo(); await p.keyboard.type('Antes '); await p.keyboard.press('Control+v'); await w(1000); await foto('2-outro'); const s = await salvar(); diz('a nota e o comentário vão junto', certo(s, 1) && /Confira/.test(s.c) && /w:author="Ana"/.test(s.c), diga(s)); diz('a nota aparece no pé da folha', await p.locator('.dc-notas, [class*="nota"]').filter({ hasText: /\w/ }).count() > 0);
});
await passo('Texto de Arquivo', async () => { await novo(); const fc = p.waitForEvent('filechooser', { timeout: 15000 }); await comando('Texto de Arquivo'); await (await fc).setFiles(ARQ); await w(2500); const s = await salvar(); diz('as notas e os comentários do arquivo entram', certo(s, 1), diga(s)); });
await passo('do Word', async () => {
  const R = (k, h) => `<a style='mso-footnote-id:ftn1' href="#_ftn${h}1" name="x" title=""><span class=MsoFootnoteReference>[1]</span></a>`, h = `<html xmlns:o="urn:schemas-microsoft-com:office:office"><body><p class=MsoNormal>Mel puro${R(1, '')} do <a style='mso-comment-reference:AS_1;mso-comment-date:20261230T0915'>lote</a><span class=MsoCommentReference><a class=msocomanchor href="#_msocom_1">[AS1]</a></span>.</p><div style='mso-element:footnote-list'><hr><div style='mso-element:footnote' id=ftn1><p class=MsoFootnoteText>${R(1, 'ref')} Lote inventado 12</p></div></div><div style='mso-element:comment-list'><div style='mso-element:comment'><div id="_com_1" class=msocomtxt><span style='mso-comment-author:"Bia Lima"'><a name="_msocom_1"></a><p class=MsoCommentText><a class=msocomoff href="#_msoanchor_1">[AS1]</a>Qual lote?</p></span></div></div></div></body></html>`;
  await novo(); await p.evaluate((x) => { const d = new DataTransfer(); d.setData('text/html', x); d.setData('text/plain', 'Mel puro[1] do lote[AS1].'); document.querySelector('.dc-texto').dispatchEvent(new ClipboardEvent('paste', { clipboardData: d, bubbles: true, cancelable: true })); }, h); await w(1000); await foto('3-word'); const s = await salvar(); diz('a nota e o comentário do Word viram nota e comentário', certo(s, 1) && /Lote inventado 12/.test(s.f) && /Qual lote\?/.test(s.c) && /Bia Lima/.test(s.c) && !/\[1\]|\[AS1\]/.test(s.d1), diga(s));
});
if (!CEL) await passo('arrastar com Ctrl', async () => {
  await abrir(ARQ, '.dc-texto .dc-p', 3000); await escolher(); const a = await linha().boundingBox(), b = await p.locator('.dc-texto > .dc-p', { hasText: 'Texto do fim' }).first().boundingBox(); await p.mouse.move(a.x + 20, a.y + a.height / 2); await p.mouse.down(); await p.mouse.move(a.x + 40, a.y + 30, { steps: 4 }); await p.keyboard.down('Control'); await p.mouse.move(b.x + 60, b.y + b.height / 2, { steps: 8 }); await p.mouse.up(); await p.keyboard.up('Control'); await w(900);
  const s = await salvar(); diz('a cópia arrastada tem nota e comentário próprios', certo(s, 2), diga(s));
});
await passo('cópia grande para outra aba', async () => {
  await abrir(GRANDE, '.dc-texto .dc-img-sel', 4000); await p.locator('.dc-texto').first().click(); await p.keyboard.press('Control+a'); await p.keyboard.press('Control+c'); await w(1500); await p.reload(); await w(2500); await novo(); await p.keyboard.press('Control+v'); await w(2500); await foto('4-grande'); const s = await salvar(); diz('a foto, a nota e o comentário chegam na outra aba', certo(s, 1) && await p.locator('.dc-texto .dc-img-sel').count() === 1 && /media\//.test(s.le('word/_rels/document.xml.rels')), diga(s));
  await escolher(); await p.keyboard.press('Control+c'); await w(800); diz('uma cópia pequena apaga a grande', await p.evaluate(() => new Promise((ok) => { const r = indexedDB.open('efcdocs-copia'); r.onsuccess = () => { const q = r.result.transaction('copia').objectStore('copia').count(); q.onsuccess = () => { r.result.close(); ok(q.result); }; }; })) === 0);
});
await fim();
