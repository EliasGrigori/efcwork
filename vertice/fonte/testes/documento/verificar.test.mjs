/* v0.6.161 (0.7.8c): Verificar Acessibilidade, Inspecionar Documento, Verificar Compatibilidade, Ler em Voz Alta e o Enter no fim do Título (sem tela) */
import test from 'node:test';
import assert from 'node:assert/strict';
import { EditorState } from 'prosemirror-state';
import { esquema } from '../../src/documento/esquema.js';
import { verificarAcessibilidade, contraste, inspecionar, trSemOcultos, semInfoPessoal, semXmlPersonalizado, semPartesCabRod, verificarCompatibilidade, modoCompatibilidade } from '../../src/documento/verificarDoc.js';
import { paragrafosParaLer, palavraEm } from '../../src/documento/vozDoc.js';
import { pPrDoProximo } from '../../src/documento/estilos.js';

const S = esquema;
const par = (txt, pPr = '', rPr = '') => S.node('paragrafo', { pPr }, txt ? [rPr ? S.text(txt, [S.mark('formato', { rPr })]) : S.text(txt)] : []);
const img = (extra = '', ancora = false) => S.node('ilhaInline', { nome: 'w:r', bruto: `<w:r><w:drawing><wp:${ancora ? 'anchor' : 'inline'}><wp:docPr id="1" name="Foto 1"${extra}/><a:graphic><pic:pic/></a:graphic></wp:${ancora ? 'anchor' : 'inline'}></w:drawing></w:r>` });
const cel = (t) => S.node('celula', {}, [par(t)]);
const tabela = (cab) => S.node('tabela', {}, [S.node('linha', { cabeca: cab }, [cel('A'), cel('B')]), S.node('linha', {}, [cel('1'), cel('2')])]);
const doc = (...b) => S.node('doc', null, b);
const cats = (l) => l.map((a) => a.tipo + ':' + a.cat);

test('acessibilidade: imagem sem descrição é erro; com descrição ou decorativa, não', () => {
  assert.deepEqual(cats(verificarAcessibilidade(doc(S.node('paragrafo', {}, [img()])))), ['erro:alt']);
  assert.deepEqual(cats(verificarAcessibilidade(doc(S.node('paragrafo', {}, [img(' descr="Gráfico de pH"')])))), []);
  const dec = S.node('ilhaInline', { nome: 'w:r', bruto: '<w:r><w:drawing><wp:inline><wp:docPr id="1" name="x"><a:extLst><a:ext><adec:decorative val="1"/></a:ext></a:extLst></wp:docPr><pic:pic/></wp:inline></w:drawing></w:r>' });
  assert.deepEqual(cats(verificarAcessibilidade(doc(S.node('paragrafo', {}, [dec])))), []);
  const l = verificarAcessibilidade(doc(S.node('paragrafo', {}, [img(' descr="ok"', true)])));
  assert.deepEqual(cats(l), ['aviso:embutido']); assert.deepEqual(l[0].acoes, ['embutir']);
});

test('acessibilidade: tabela sem cabeçalho é erro; célula mesclada é aviso', () => {
  assert.deepEqual(cats(verificarAcessibilidade(doc(tabela('')))), ['erro:cabecalho']);
  assert.deepEqual(cats(verificarAcessibilidade(doc(tabela('<w:trPr><w:tblHeader/></w:trPr>')))), []);
  const m = S.node('tabela', {}, [S.node('linha', { cabeca: '<w:trPr><w:tblHeader/></w:trPr>' }, [S.node('celula', { cabeca: '<w:tcPr><w:gridSpan w:val="2"/></w:tcPr>' }, [par('A')])])]);
  assert.deepEqual(cats(verificarAcessibilidade(doc(m))), ['aviso:mescladas']);
});

test('acessibilidade: contraste, link vago, vazios repetidos e nível de título pulado', () => {
  assert.ok(contraste('FFFFFF', '000000') > 20 && contraste('FFFF00', 'FFFFFF') < 1.2);
  assert.deepEqual(cats(verificarAcessibilidade(doc(par('Texto claro', '', '<w:rPr><w:color w:val="DDDDDD"/></w:rPr>')))), ['aviso:contraste']);
  assert.deepEqual(cats(verificarAcessibilidade(doc(par('Texto escuro', '', '<w:rPr><w:color w:val="333333"/></w:rPr>')))), []);
  assert.deepEqual(cats(verificarAcessibilidade(doc(par('Branco no preto', '<w:pPr><w:shd w:fill="000000"/></w:pPr>', '<w:rPr><w:color w:val="FFFFFF"/></w:rPr>')))), []);
  const link = S.node('paragrafo', {}, [S.node('ilhaInline', { nome: 'w:hyperlink', bruto: '<w:hyperlink/>', texto: 'clique aqui' })]);
  assert.deepEqual(cats(verificarAcessibilidade(doc(link))), ['aviso:link']);
  assert.deepEqual(cats(verificarAcessibilidade(doc(par('a'), par(''), par(''), par(''), par('b')))), ['aviso:branco']);
  const nomes = new Map([['Ttulo1', 'heading 1'], ['Ttulo3', 'heading 3']]);
  const l = verificarAcessibilidade(doc(par('Um', '<w:pPr><w:pStyle w:val="Ttulo1"/></w:pPr>'), par('Três', '<w:pPr><w:pStyle w:val="Ttulo3"/></w:pPr>')), { nomes });
  assert.deepEqual(cats(l), ['dica:nivel']);
});

test('inspecionar: acha e remove propriedades, XML personalizado, cabeçalhos guardados e texto oculto', () => {
  const partes = [
    { nome: 'docProps/core.xml', texto: '<cp:coreProperties><dc:creator>Maria</dc:creator><cp:lastModifiedBy>João</cp:lastModifiedBy><dcterms:created>2026</dcterms:created></cp:coreProperties>' },
    { nome: 'docProps/app.xml', texto: '<Properties><Company>Fazenda</Company></Properties>' },
    { nome: 'customXml/item1.xml', texto: '<x/>' },
    { nome: 'word/header1.xml', texto: '<w:hdr/>' },
    { nome: 'word/_rels/document.xml.rels', texto: '<Relationships><Relationship Id="r1" Target="../customXml/item1.xml"/><Relationship Id="r2" Target="header1.xml"/><Relationship Id="r3" Target="styles.xml"/></Relationships>' },
    { nome: '[Content_Types].xml', texto: '<Types><Override PartName="/word/header1.xml"/><Override PartName="/word/styles.xml"/></Types>' },
  ];
  const d = doc(par('visível'), par('escondido', '', '<w:rPr><w:vanish/></w:rPr>'));
  const r = inspecionar({ doc: d, partes, comentarios: 2, alteracoes: 0, versoes: 1 });
  const por = Object.fromEntries(r.map((c) => [c.id, c.achados]));
  assert.deepEqual(por.comentarios, ['2 comentários', '1 versão guardada']);
  assert.deepEqual(por.propriedades, ['3 propriedades preenchidas']);
  assert.deepEqual(por.xml, ['1 parte de dados personalizados']);
  assert.deepEqual(por.oculto, ['1 trecho de texto oculto']);
  const sem = semInfoPessoal(partes);
  assert.ok(sem.find((p) => p.nome === 'docProps/core.xml').texto.includes('<dc:creator></dc:creator>') && sem.find((p) => p.nome === 'docProps/core.xml').texto.includes('2026'));
  assert.ok(sem.find((p) => p.nome === 'docProps/app.xml').texto.includes('<Company></Company>'));
  const x = semXmlPersonalizado(partes);
  assert.ok(!x.some((p) => p.nome.startsWith('customXml/')) && !x.find((p) => p.nome.endsWith('.rels')).texto.includes('customXml') && x.find((p) => p.nome.endsWith('.rels')).texto.includes('header1.xml'));
  const c = semPartesCabRod(partes);
  assert.ok(!c.some((p) => p.nome === 'word/header1.xml') && !c.find((p) => p.nome === '[Content_Types].xml').texto.includes('header1') && c.find((p) => p.nome === '[Content_Types].xml').texto.includes('styles'));
  const st = EditorState.create({ doc: d });
  const novo = trSemOcultos(st.tr, 'oculto').doc;
  assert.equal(novo.textContent, 'visível');
});

test('compatibilidade: recursos que as versões antigas perdem e o modo do arquivo', () => {
  const xml = '<w:p><w:r><w:rPr><w14:glow/></w:rPr></w:r></w:p><w:sdt></w:sdt><m:oMath></m:oMath>';
  const l = verificarCompatibilidade(xml, [], ['97', '2007', '2010']);
  assert.deepEqual(l.map((r) => r.id), ['efeitosTexto', 'controles', 'equacoes']);
  assert.deepEqual(verificarCompatibilidade(xml, [], ['2010']), []);
  assert.deepEqual(verificarCompatibilidade(xml, [], ['2007']).map((r) => r.id), ['efeitosTexto']);
  assert.equal(modoCompatibilidade('<w:compat><w:compatSetting w:name="compatibilityMode" w:uri="x" w:val="15"/></w:compat>'), 'Word 2013 ou posterior');
  assert.equal(modoCompatibilidade(''), 'Modo de compatibilidade do Word 2007');
});

test('ler em voz alta: parágrafos com o mapa das letras e a palavra do índice', () => {
  const d = doc(par('Bom dia equipe'), par(''), par('Lote 12'));
  const l = paragrafosParaLer(d);
  assert.equal(l.length, 2);
  assert.equal(l[0].txt, 'Bom dia equipe'); assert.equal(d.textBetween(l[0].mapa[4], l[0].mapa[6] + 1), 'dia');
  assert.deepEqual(palavraEm('Bom dia equipe', 5), [4, 7]);
  assert.deepEqual(palavraEm('Bom dia equipe', 8), [8, 14]);
  const so = paragrafosParaLer(d, l[0].mapa[4], l[0].mapa[6] + 1);
  assert.equal(so[0].txt, 'dia');
});

test('Enter no fim do Título: o parágrafo seguinte vira o estilo do w:next (Normal tira o estilo)', () => {
  const estilos = '<w:styles><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Ttulo1"><w:name w:val="heading 1"/><w:next w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Citacao"><w:name w:val="Quote"/><w:next w:val="Corpo"/></w:style></w:styles>';
  assert.equal(pPrDoProximo('<w:pPr><w:pStyle w:val="Ttulo1"/><w:outlineLvl w:val="0"/><w:jc w:val="center"/></w:pPr>', estilos), '<w:pPr><w:jc w:val="center"/></w:pPr>');
  assert.equal(pPrDoProximo('<w:pPr><w:pStyle w:val="Citacao"/></w:pPr>', estilos), '<w:pPr><w:pStyle w:val="Corpo"/></w:pPr>');
  assert.equal(pPrDoProximo('<w:pPr><w:jc w:val="center"/></w:pPr>', estilos), '<w:pPr><w:jc w:val="center"/></w:pPr>');
});
