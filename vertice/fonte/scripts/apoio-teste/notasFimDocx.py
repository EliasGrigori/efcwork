# faz um .docx com 40 notas de fim (dados inventados), com ou sem seções (a 2ª deitada): uso notasFimDocx.py saida.docx uma|sec
import sys,zipfile
W='xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
CAB='<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
def p(t,ref=None,sect=''): return '<w:p>'+(('<w:pPr>'+sect+'</w:pPr>') if sect else '')+'<w:r><w:t xml:space="preserve">'+t+'</w:t></w:r>'+('<w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:endnoteReference w:id="%d"/></w:r>'%ref if ref else '')+'</w:p>'
def sp(w,h,o=''): return '<w:sectPr><w:pgSz w:w="%d" w:h="%d"%s/><w:pgMar w:top="1417" w:right="1701" w:bottom="1417" w:left="1701" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr>'%(w,h,o)
sec=sys.argv[2]=='sec'
c=''.join(p('Linha inventada %d'%i, i) for i in range(1,21))
if sec: c+=p('fim da primeira',None,sp(11906,16838))+''.join(p('Linha deitada %d'%i,i) for i in range(21,41))+sp(16838,11906,' w:orient="landscape"')
else: c+=''.join(p('Linha inventada %d'%i,i) for i in range(21,41))+sp(11906,16838)
n='<w:endnote w:type="separator" w:id="-1"><w:p><w:r><w:separator/></w:r></w:p></w:endnote><w:endnote w:type="continuationSeparator" w:id="0"><w:p><w:r><w:continuationSeparator/></w:r></w:p></w:endnote>'
R='<w:r><w:rPr><w:vertAlign w:val="superscript"/></w:rPr><w:endnoteRef/></w:r>'
n+=''.join('<w:endnote w:id="%d"><w:p>%s<w:r><w:t xml:space="preserve"> Nota de fim inventada numero %d: a equipe confere a temperatura da camara, anota a hora e o nome de quem mediu, e guarda a ficha na pasta do mes.</w:t></w:r></w:p></w:endnote>'%(i,R,i) for i in range(1,41))
M='application/vnd.openxmlformats-officedocument.wordprocessingml.'
with zipfile.ZipFile(sys.argv[1],'w') as z:
    z.writestr('[Content_Types].xml',CAB+'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="'+M+'document.main+xml"/><Override PartName="/word/endnotes.xml" ContentType="'+M+'endnotes+xml"/></Types>')
    z.writestr('_rels/.rels',CAB+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>')
    z.writestr('word/_rels/document.xml.rels',CAB+'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/endnotes" Target="endnotes.xml"/></Relationships>')
    z.writestr('word/document.xml',CAB+'<w:document '+W+'><w:body>'+c+'</w:body></w:document>')
    z.writestr('word/endnotes.xml',CAB+'<w:endnotes '+W+'>'+n+'</w:endnotes>')
