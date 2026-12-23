# faz um .docx com notas de rodapé (dados inventados): uso notasDocx.py saida.docx uma|sec
import sys,zipfile
W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
CAB='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
def p(t,ref=None,sect=''): return '<w:p>'+(('<w:pPr>'+sect+'</w:pPr>') if sect else '')+'<w:r><w:t xml:space="preserve">'+t+'</w:t></w:r>'+('<w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteReference w:id="%d"/></w:r>'%ref if ref else '')+'</w:p>'
def sp(w,h,o=''): return '<w:sectPr><w:pgSz w:w="%d" w:h="%d"%s/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>'%(w,h,o)
sec=sys.argv[2]=='sec'
c=''.join(p('Linha inventada %d'%i, {3:1}.get(i)) for i in range(1,8))
if sec: c+=p('fim da primeira',None,sp(11906,16838))+''.join(p('Linha deitada %d'%i,{2:2}.get(i)) for i in range(1,60))+sp(16838,11906,' w:orient="landscape"')
else: c+=sp(11906,16838)
n='<w:footnote w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:footnote><w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>'
R='<w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:footnoteRef/></w:r>'
n+='<w:footnote w:id="1"><w:p>'+R+'<w:r><w:t xml:space="preserve"> Nota com </w:t></w:r><w:r><w:rPr><w:b/></w:rPr><w:t>em negrito</w:t></w:r><w:r><w:t xml:space="preserve"> e o fim</w:t></w:r></w:p></w:footnote>'
n+='<w:footnote w:id="2"><w:p>'+R+'<w:r><w:t xml:space="preserve"> Nota da folha deitada</w:t></w:r></w:p></w:footnote>'
M='application/vnd.openxmlformats-officedocument.wordprocessingml.'
with zipfile.ZipFile(sys.argv[1],'w') as z:
    z.writestr('[Content_Types].xml',CAB+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="'+M+'document.main+xml"/><Override PartName="/word/footnotes.xml" ContentType="'+M+'footnotes+xml"/></Types>')
    z.writestr('_rels/.rels',CAB+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
    z.writestr('word/_rels/document.xml.rels',CAB+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footnotes" Target="footnotes.xml"/></Relationships>')
    z.writestr('word/document.xml',CAB+'<w:document '+W+'><w:body>'+c+'</w:body></w:document>')
    z.writestr('word/footnotes.xml',CAB+'<w:footnotes '+W+'>'+n+'</w:footnotes>')
