import test from 'node:test';
import assert from 'node:assert/strict';
import { FONTE_JANELA, mudancas, lerFonte, EFEITO } from '../../src/documento/fonteDoc.js';
import { proximaParada, larguraDoTab } from '../../src/documento/tabsDoc.js';
import { listaDeEstilos, garantirRapido, comEstilo, semEstilo, juntar, nomePt, podeExcluir } from '../../src/documento/estilosDoc.js';
import { comTema, comCores, comFontes, temaAtual, comEspacamento, espacamentoAtual, comConjunto } from '../../src/documento/temasDoc.js';
import { pBdrXml } from '../../src/documento/comandosParagrafo.js';

test('fonte (v0.6.154): só o que mudou vai para o rPr, na ordem do Word; o igual ao estilo sai', () => {
  const r = FONTE_JANELA(mudancas(lerFonte({ pt: 11 }), { ...lerFonte({ pt: 11 }), versalete: true, uEstilo: 'double', uCor: '#ff0000', escala: 150, espaco: 1.5, elevar: 3 }))('<w:rPr><w:b/></w:rPr>', { pt: 11 });
  assert.equal(r, '<w:rPr><w:b/><w:smallCaps/><w:spacing w:val="30"/><w:w w:val="150"/><w:position w:val="6"/><w:u w:val="double" w:color="FF0000"/></w:rPr>');
  assert.equal(EFEITO('contorno', false)('<w:rPr><w:outline/></w:rPr>', {}), '');
  assert.match(EFEITO('relevo', true)('<w:rPr><w:outline/></w:rPr>', {}), /<w:emboss\/>/);
  assert.deepEqual(mudancas({ tachado: false, tachadoDuplo: false }, { tachado: false, tachadoDuplo: true }), { tachadoDuplo: true, tachado: false });
});

test('tabulações (v0.6.155): a parada própria, a implícita do recuo e as padrão depois da última', () => {
  const f = { tabs: [{ pos: 100, tipo: 'right', lider: 'dot' }], esq: 0, primeira: 0 };
  assert.deepEqual(proximaParada(20, f), { pos: 100, tipo: 'right', lider: 'dot' });
  assert.equal(proximaParada(120, f, 36).pos, 144);
  assert.equal(larguraDoTab(20, f, 30).w, 50);
  assert.equal(larguraDoTab(20, { tabs: [{ pos: 100, tipo: 'center' }] }, 30).w, 65);
  assert.equal(proximaParada(5, { tabs: [], esq: 36, primeira: -18 }).pos, 36);
  assert.match(pBdrXml({ top: true, between: true }, { val: 'double', sz: 1.5, cor: '#1f4e79' }), /^<w:pBdr><w:top w:val="double" w:sz="12" w:space="1" w:color="1F4E79"\/><w:between w:val="double" w:sz="12" w:space="1" w:color="1F4E79"\/><\/w:pBdr>$/);
});

const ESTILOS = '<w:styles><w:docDefaults><w:pPrDefault><w:pPr><w:spacing w:after="160" w:line="259" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style><w:style w:type="paragraph" w:styleId="Ttulo1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style></w:styles>';
test('estilos (v0.6.156): nomes em português, estilo rápido criado uma vez, criar, juntar e excluir', () => {
  assert.equal(nomePt('heading 2'), 'Título 2'); assert.equal(nomePt('Intense Quote'), 'Citação Intensa'); assert.equal(nomePt('Meu'), 'Meu');
  const a = garantirRapido(ESTILOS, 'Strong'), b = garantirRapido(a.xml, 'Strong');
  assert.equal(a.tipo, 'character'); assert.equal(b.xml, a.xml);
  const x = comEstilo(a.xml, { id: 'Destaque', nome: 'Destaque', tipo: 'paragraph', base: 'Normal', rapido: true, rPr: '<w:rPr><w:sz w:val="28"/></w:rPr>' });
  const l = listaDeEstilos(x).find((s) => s.id === 'Destaque');
  assert.ok(l && l.proprio && l.rapido && podeExcluir(l)); assert.ok(!podeExcluir(listaDeEstilos(x).find((s) => s.id === 'Ttulo1')));
  assert.ok(!semEstilo(x, 'Destaque').includes('Destaque'));
  assert.equal(juntar('<w:pPr><w:jc w:val="left"/></w:pPr>', '<w:pPr><w:jc w:val="center"/><w:keepNext/></w:pPr>', 'w:pPr'), '<w:pPr><w:keepNext/><w:jc w:val="center"/></w:pPr>');
});

const TEMA = '<a:theme xmlns:a="x" name="Office"><a:themeElements><a:clrScheme name="Office"><a:dk1><a:sysClr val="windowText" lastClr="000000"/></a:dk1><a:lt1><a:sysClr val="window" lastClr="FFFFFF"/></a:lt1><a:dk2><a:srgbClr val="44546A"/></a:dk2><a:lt2><a:srgbClr val="E7E6E6"/></a:lt2><a:accent1><a:srgbClr val="4472C4"/></a:accent1><a:accent2><a:srgbClr val="ED7D31"/></a:accent2><a:accent3><a:srgbClr val="A5A5A5"/></a:accent3><a:accent4><a:srgbClr val="FFC000"/></a:accent4><a:accent5><a:srgbClr val="5B9BD5"/></a:accent5><a:accent6><a:srgbClr val="70AD47"/></a:accent6><a:hlink><a:srgbClr val="0563C1"/></a:hlink><a:folHlink><a:srgbClr val="954F72"/></a:folHlink></a:clrScheme><a:fontScheme name="Office"><a:majorFont><a:latin typeface="Calibri Light"/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/></a:minorFont></a:fontScheme></a:themeElements></a:theme>';
test('design (v0.6.156): tema, cores, fontes, espaçamento e conjunto mudam só o que devem', () => {
  const t = temaAtual(comTema(TEMA, 'Faceta'));
  assert.equal(t.nome, 'Faceta'); assert.equal(t.cores.accent1, '90C226'); assert.equal(t.menor, 'Trebuchet MS');
  assert.equal(temaAtual(comCores(TEMA, 'Office 2007 - 2010')).cores.accent1, '4F81BD');
  assert.equal(temaAtual(comFontes(TEMA, 'Georgia')).maior, 'Georgia');
  const e = comEspacamento(ESTILOS, 'duplo');
  assert.equal(espacamentoAtual(e), 'duplo'); assert.equal(espacamentoAtual(ESTILOS), 'padrao');
  assert.match(comConjunto(ESTILOS, 'Linhas (Simples)'), /heading 1"\/><w:basedOn w:val="Normal"\/><w:pPr><w:keepNext\/><w:keepLines\/><w:pBdr><w:bottom/);
});
