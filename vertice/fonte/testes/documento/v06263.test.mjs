/* Testes da v0.6.263: abrir e salvar o Word sem perder nada. Conferido também com 4 mil .docx públicos (fora do repositório).
   Falha na v0.6.262: Word da internet não abria, a tabela com controle ficava invisível, o VML não aparecia. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { conteudoDoDocx, docxDoConteudo } from '../../src/documento/conteudo.js';
import { paraPm, dePm, esquema } from '../../src/documento/esquema.js';
import { lerEstilos } from '../../src/documento/estilos.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';
import { arrumarPacote, arrumarXml } from '../../src/documento/docx/arrumarPacote.js';
import { lerTabela, tabelaXml } from '../../src/documento/tabelaPm.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { desenhosDoVml } from '../../src/documento/vmlDesenho.js';
import { semTextoDasCaixas, textoDaCaixaXml, elementoXml, lerFigura } from '../../src/documento/figura.js';
import { comParagrafos } from '../../src/documento/formasEditar.js';
import { paragrafosDoBloco } from '../../src/documento/controlesBase.js';
import { svgParaUrl } from '../../src/nucleo/metafigura.js';
import { caminhosLivres } from '../../src/documento/formaLivre.js';

const amostra = (n) => new Uint8Array(readFileSync(new URL('../amostras/' + n, import.meta.url)));
const enc = new TextEncoder(), dec = new TextDecoder();
const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const par = (x) => lerCorpo(`<w:document ${W}><w:body>${x}</w:body></w:document>`).blocos[0];

test('v0.6.263: o Word da internet (texto em word/document22.xml) abre e sai como um .docx comum, com as ligações certas', async () => {
  const c = await conteudoDoDocx(amostra('outros/amostra-word-internet.docx')), nomes = c.partes.map((p) => p.nome);
  assert.ok(nomes.includes('word/_rels/document.xml.rels')); assert.ok(!nomes.some((n) => /document22/.test(n)));
  assert.ok(c.partes.every((p) => !/document22/.test(p.texto || '')), 'nenhuma ligação aponta para o nome antigo');
  assert.match(JSON.stringify(c.corpo), /Formulário de conferência/);
  const z = lerZip(await docxDoConteudo(c)); assert.ok(z.tem('word/document.xml')); assert.match(await z.texto('_rels/.rels'), /Target="word\/document\.xml"/); assert.match(await z.texto('[Content_Types].xml'), /PartName="\/word\/document\.xml"/);
});

test('v0.6.263: XML de outros programas (strict, ns0, aspas simples, espaço antes da barra, CDATA, UTF-16) vira o do Word; o do Word não muda um byte', () => {
  assert.equal(arrumarXml('<w:p><w:r><w:t xml:space="preserve"> a = b </w:t></w:r></w:p>'), '<w:p><w:r><w:t xml:space="preserve"> a = b </w:t></w:r></w:p>');
  assert.equal(arrumarXml("<w:p ><w:r><w:tab /><w:t\n xml:space='preserve'>x \"y\"</w:t></w:r></w:p >"), '<w:p><w:r><w:tab/><w:t xml:space="preserve">x "y"</w:t></w:r></w:p>');
  assert.equal(arrumarXml('<ns0:document xmlns:ns0="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><ns0:p ns0:x="1"/></ns0:document>'), '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p w:x="1"/></w:document>');
  assert.equal(arrumarXml('<document xmlns="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><body/></document>'), '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body/></w:document>');
  assert.match(arrumarXml('<w:document xmlns:w="http://purl.oclc.org/ooxml/wordprocessingml/main" w:conformance="strict"/>'), /^<w:document xmlns:w="http:\/\/schemas\.openxmlformats\.org\/wordprocessingml\/2006\/main"\/>$/);
  assert.equal(arrumarXml('<w:t><![CDATA[a < b & c]]></w:t>'), '<w:t>a &lt; b &amp; c</w:t>');
  const xml = '<?xml version="1.0" encoding="UTF-16"?><w:p/>', b = new Uint8Array(2 + xml.length * 2); b[0] = 0xff; b[1] = 0xfe; [...xml].forEach((ch, i) => { b[2 + i * 2] = ch.charCodeAt(0); });
  const [p] = arrumarPacote([{ nome: 'word/document.xml', dados: b }]); assert.equal(dec.decode(p.dados), '<?xml version="1.0" encoding="UTF-8"?><w:p/>');
  const igual = { nome: 'word/x.xml', dados: enc.encode('<w:p/>') }; assert.equal(arrumarPacote([igual])[0], igual, 'a mesma peça, sem cópia');
});

test('v0.6.263: tabela com linha e célula dentro de controle se edita e volta igual; apagar a linha não quebra o XML', async () => {
  const c = await conteudoDoDocx(amostra('outros/amostra-word-internet.docx')), t0 = c.corpo.blocos.find((b) => b.nome === 'w:tbl').bruto, t = lerTabela(t0);
  assert.deepEqual(t.linhas.map((l) => l.celulas.length), [3, 3, 3]); assert.equal(tabelaXml(t), t0);
  assert.match(t.linhas[1].celulas[0].antes, /^<w:sdt>.*<w:sdtContent>$/); assert.equal(t.linhas[1].celulas[0].fim, '</w:sdtContent></w:sdt>');
  const sem = tabelaXml({ ...t, linhas: t.linhas.slice(0, 2) }); assert.equal((sem.match(/<w:sdt>/g) || []).length, 3); assert.equal((sem.match(/<w:sdt>/g) || []).length, (sem.match(/<\/w:sdt>/g) || []).length);
  /* um controle em volta de DUAS linhas: apagar uma leva metade da caixa; o texto da outra fica */
  const linha = (x) => `<w:tr><w:tc><w:p><w:r><w:t>${x}</w:t></w:r></w:p></w:tc></w:tr>`, d = lerTabela(`<w:tbl><w:tblPr/><w:tblGrid/><w:sdt><w:sdtPr/><w:sdtContent>${linha('um')}${linha('dois')}</w:sdtContent></w:sdt></w:tbl>`);
  assert.equal(tabelaXml({ ...d, linhas: d.linhas.slice(1) }), `<w:tbl><w:tblPr/><w:tblGrid/>${linha('dois')}</w:tbl>`);
  const pm = paraPm(c.corpo, esquema); assert.equal(pm.textBetween(0, pm.content.size, '|').includes('Mamão formosa'), true);
  assert.equal(dePm(pm, c.corpo).blocos.find((b) => b.nome === 'w:tbl').bruto, t0);
});

test('v0.6.263: desenho e texto no mesmo trecho: os dois ficam; etiqueta dentro do texto e alteração vazia ficam guardadas', () => {
  const a = par('<w:p><w:r><w:rPr><w:b/></w:rPr><w:t>Foto </w:t><w:drawing><x/></w:drawing></w:r></w:p>'); assert.deepEqual(a.itens.map((i) => [i.tipo, i.texto || '']), [['texto', 'Foto '], ['ilha', '']]); assert.match(a.itens[1].bruto, /^<w:r><w:rPr><w:b\/><\/w:rPr><w:drawing>/);
  const b = par('<w:p><w:r><w:drawing><x/></w:drawing></w:r></w:p>'); assert.equal(b.itens.length, 1); assert.equal(b.itens[0].bruto, '<w:r><w:drawing><x/></w:drawing></w:r>');
  assert.equal(par('<w:p><w:r><w:t>A<w:br/>B</w:t></w:r></w:p>').itens[0].tipo, 'ilha');
  const d = par('<w:p><w:del w:id="1" w:author="A"/><w:r><w:t>x</w:t></w:r></w:p>'); assert.equal(d.itens[0].bruto, '<w:del w:id="1" w:author="A"/>');
});

test('v0.6.263: o VML vira desenho: caixa de texto, foto, grupo, WordArt, linha e a Linha Horizontal', async () => {
  const c = await conteudoDoDocx(amostra('amostra-word-vml.docx')), ps = c.corpo.blocos.filter((b) => b.tipo === 'p'), vml = ps.flatMap((p) => p.itens).filter((i) => i.tipo === 'ilha' && /<w:pict\b/.test(i.bruto)).map((i) => desenhosDoVml(i.bruto));
  assert.deepEqual(vml.map((v) => v.length), [1, 1, 1]);
  const [cx] = vml[0]; assert.match(cx, /<wp:anchor\b/); assert.match(cx, /<wp:wrapSquare\b/); assert.match(cx, /<wp:posOffset>3048000<\/wp:posOffset>/); assert.match(cx, /srgbClr val="FFF4D6"/); assert.match(cx, /<a:ln w="19050">/); assert.match(textoDaCaixaXml(cx), /Conferir as caixas/);
  assert.match(vml[1][0], /<wp:inline\b.*r:embed="rId2"/s); assert.match(vml[1][0], /<wp:extent cx="1524000" cy="952500"\/>/);
  assert.match(vml[2][0], /<wpg:wgp>/); assert.equal((vml[2][0].match(/<wps:wsp>/g) || []).length, 3); assert.match(vml[2][0], /prst="roundRect"/); assert.match(vml[2][0], /<a:tailEnd type="triangle"\/>/);
  const um = (x) => desenhosDoVml(`<w:r><w:pict>${x}</w:pict></w:r>`)[0];
  assert.match(um('<v:shape type="#_x0000_t136" style="width:200pt;height:50pt" fillcolor="red"><v:textpath string="Safra &amp;amp; cia" style="font-family:&quot;Arial Black&quot;"/></v:shape>'), /<w:color w:val="FF0000"\/>.*Safra &amp;/s);
  assert.match(um('<v:line style="position:absolute" from="10pt,20pt" to="110pt,20pt" strokecolor="#123"/>'), /<wp:extent cx="1270000" cy="0"\/>.*val="112233"/s);
  assert.match(um('<v:rect style="width:0;height:1.5pt" o:hr="t" o:hrpct="500" fillcolor="#a0a0a0" stroked="f"/>'), /<wp:inline/);
  assert.match(um('<v:shape style="width:10pt;height:10pt" coordsize="100,100" path="m0,0l100,50,0,100xe"/>'), /<a:custGeom>/);
  assert.deepEqual(desenhosDoVml('<w:r><w:pict><v:shape style="visibility:'), [], 'XML quebrado não derruba o documento');
});

test('v0.6.263: figura dentro da caixa de texto: a caixa continua caixa (a legenda sumia), e editar a caixa com outra dentro não estraga nada', async () => {
  const c = await conteudoDoDocx(amostra('amostra-word-vml.docx')), b = c.corpo.blocos.flatMap((x) => x.itens || []).find((i) => i.tipo === 'ilha' && /wps:wsp/.test(i.bruto)).bruto;
  assert.equal(lerFigura(b).tipo, 'forma'); assert.ok(!/pic:pic/.test(semTextoDasCaixas(b))); assert.match(textoDaCaixaXml(b), /Figura 1/);
  const dentro = '<a><w:txbxContent><w:p/><b><w:txbxContent>x</w:txbxContent></b><w:p>y</w:p></w:txbxContent></a>';
  assert.equal(textoDaCaixaXml(dentro), '<w:p/><b><w:txbxContent>x</w:txbxContent></b><w:p>y</w:p>'); assert.equal(comParagrafos(dentro, '<w:p>R$$ 5 $&</w:p>'), '<a><w:txbxContent><w:p>R$$ 5 $&</w:p></w:txbxContent></a>');
  assert.equal(elementoXml('<x/>', 'w:p'), null);
});

test('v0.6.263: estilo baseado nele mesmo, tabela dentro de tabela sem fim, meia letra na figura e linha sem altura não derrubam o documento', () => {
  const E = lerEstilos({ estilos: `<w:styles ${W}><w:style w:type="paragraph" w:styleId="A"><w:basedOn w:val="B"/></w:style><w:style w:type="paragraph" w:styleId="B"><w:basedOn w:val="A"/><w:rPr><w:b/></w:rPr></w:style></w:styles>` });
  assert.equal(E.paragrafo('<w:pPr><w:pStyle w:val="B"/></w:pPr>').r.negrito, true);
  let t = '<w:p/>'; for (let i = 0; i < 300; i++) t = `<w:tbl><w:tblPr/><w:tblGrid/><w:tr><w:tc>${t}<w:p/></w:tc></w:tr></w:tbl>`; const c = lerCorpo(`<w:document ${W}><w:body>${t}</w:body></w:document>`), pm = paraPm(c, esquema); assert.equal(dePm(pm, c).blocos[0].bruto, t);
  assert.ok(svgParaUrl('<svg>a\ud83d</svg>').endsWith(encodeURIComponent('<svg>a</svg>')));
  const [l] = caminhosLivres('<a:custGeom><a:pathLst><a:path w="8504" h="0"><a:moveTo><a:pt x="0" y="0"/></a:moveTo><a:lnTo><a:pt x="8504" y="0"/></a:lnTo></a:path></a:pathLst></a:custGeom>', 300, 0); assert.ok(!/NaN/.test(l.d), l.d);
});

test('v0.6.263: o controle de bloco mostra também o que está dentro de outros controles e as tabelas', () => {
  const x = paragrafosDoBloco('<w:sdt><w:sdtPr/><w:sdtContent><w:p>1</w:p><w:sdt><w:sdtContent><w:p>2</w:p><w:tbl>3</w:tbl></w:sdtContent></w:sdt></w:sdtContent></w:sdt>'); assert.equal(x, '<w:p>1</w:p><w:p>2</w:p><w:tbl>3</w:tbl>');
});
