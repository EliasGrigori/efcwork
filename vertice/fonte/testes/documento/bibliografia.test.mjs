import test from 'node:test';
import assert from 'node:assert/strict';
import { lerFontes, comFontes, textoDaCitacao, textoDaEntrada, ordem, citacaoXml, lerCitacao, ehCitacao, bibliografiaXml, ehBibliografia, marcaNova, autoresDoTexto, numeros } from '../../src/documento/bibliografiaXml.js';

const livro = { tag: 'Sil20', tipo: 'livro', autores: [{ sobrenome: 'Silva', nome: 'João Pedro' }], titulo: 'Manejo do solo', ano: '2020', local: 'Fortaleza', editora: 'Editora Teste', edicao: '2' };
const artigo = { tag: 'Ara19', tipo: 'artigo', autores: [{ sobrenome: 'Araújo', nome: 'Ana' }, { sobrenome: 'Lima', nome: 'Bruno' }], titulo: 'Cálcio na acerola', ano: '2019', revista: 'Revista Teste', volume: '12', numero: '3', paginas: '10-20' };
const site = { tag: 'Emb24', tipo: 'site', autores: [{ sobrenome: 'Embrapa', nome: '', entidade: true }], titulo: 'Análise de solo', ano: '2024', url: 'https://exemplo.org/solo', acesso: '2026-12-05' };
const partes = [{ nome: 'word/_rels/document.xml.rels', texto: '<Relationships xmlns="r"></Relationships>' }, { nome: '[Content_Types].xml', texto: '<Types xmlns="t"></Types>' }];

test('fontes: gravar no customXml do Word (ligações e tipo) e ler de volta igual', () => {
  const p = comFontes(partes, [livro, artigo, site], 'APA');
  assert.ok(p.some((x) => x.nome === 'customXml/item1.xml') && p.some((x) => x.nome === 'customXml/itemProps1.xml') && p.some((x) => x.nome === 'customXml/_rels/item1.xml.rels'));
  assert.match(p.find((x) => x.nome === 'word/_rels/document.xml.rels').texto, /Target="..\/customXml\/item1.xml"/);
  assert.match(p.find((x) => x.nome === '[Content_Types].xml').texto, /\/customXml\/itemProps1.xml/);
  const r = lerFontes(p);
  const limpa = (f) => Object.fromEntries(Object.entries(f).filter(([, v]) => v !== ''));
  assert.equal(r.estilo, 'APA'); assert.deepEqual(limpa(r.fontes[0]), livro); assert.deepEqual(limpa(r.fontes[1]), artigo); assert.deepEqual(limpa(r.fontes[2]), site);
  assert.equal(comFontes(p, [livro], 'ABNT').filter((x) => /^customXml\/item\d/.test(x.nome)).length, 1);
});
test('citação nos três estilos (com página e com 3 ou mais autores)', () => {
  assert.equal(textoDaCitacao(livro, 'ABNT'), '(SILVA, 2020)'); assert.equal(textoDaCitacao(artigo, 'ABNT', { pagina: '15' }), '(ARAÚJO; LIMA, 2019, p. 15)');
  assert.equal(textoDaCitacao(artigo, 'APA'), '(Araújo & Lima, 2019)'); assert.equal(textoDaCitacao({ ...artigo, autores: [...artigo.autores, { sobrenome: 'Melo', nome: 'C' }] }, 'APA'), '(Araújo et al., 2019)');
  assert.equal(textoDaCitacao(livro, 'Vancouver', { numero: 2 }), '(2)');
});
test('entradas da bibliografia nos três estilos', () => {
  assert.equal(textoDaEntrada(livro, 'ABNT'), 'SILVA, João Pedro. Manejo do solo. 2. ed. Fortaleza: Editora Teste, 2020.');
  assert.equal(textoDaEntrada(artigo, 'ABNT'), 'ARAÚJO, Ana; LIMA, Bruno. Cálcio na acerola. Revista Teste, v. 12, n. 3, p. 10-20, 2019.');
  assert.equal(textoDaEntrada(site, 'ABNT'), 'EMBRAPA. Análise de solo. 2024. Disponível em: https://exemplo.org/solo. Acesso em: 5 dez. 2026');
  assert.equal(textoDaEntrada(livro, 'APA'), 'Silva, J. P. (2020). Manejo do solo. (2ª ed.). Editora Teste.');
  assert.equal(textoDaEntrada(artigo, 'APA'), 'Araújo, A., & Lima, B. (2019). Cálcio na acerola. Revista Teste, 12(3), 10-20.');
  assert.equal(textoDaEntrada(artigo, 'Vancouver', 1), '1. Araújo A, Lima B. Cálcio na acerola. Revista Teste. 2019;12(3):10-20.');
  assert.equal(textoDaEntrada(site, 'Vancouver', 3), '3. Embrapa. Análise de solo [Internet]. 2024 [citado 2026 dez 5]. Disponível em: https://exemplo.org/solo');
});
test('ordem: ABNT/APA pelo sobrenome; Vancouver pela 1ª citação', () => {
  assert.deepEqual(ordem([livro, artigo, site], 'ABNT').map((f) => f.tag), ['Ara19', 'Emb24', 'Sil20']);
  assert.deepEqual(ordem([livro, artigo, site], 'Vancouver', ['Emb24', 'Sil20']).map((f) => f.tag), ['Emb24', 'Sil20', 'Ara19']);
  assert.equal(numeros([livro, artigo, site], ['Emb24']).get('Emb24'), 1);
});
test('citação e bibliografia no XML do Word', () => {
  const c = citacaoXml('Sil20', '(SILVA, 2020, p. 7)', '7');
  assert.ok(ehCitacao(c)); assert.deepEqual(lerCitacao(c), { tag: 'Sil20', pagina: '7' });
  const b = bibliografiaXml([livro, artigo], 'ABNT', { titulo: 'Referências', estiloTitulo: 'Ttulo1' });
  assert.ok(ehBibliografia(b)); assert.match(b, /BIBLIOGRAPHY/); assert.match(b, /<w:b\/><w:bCs\/><\/w:rPr><w:t xml:space="preserve">Manejo do solo/);
});
test('marca nova sem repetir e autores do texto', () => {
  const u = new Set(['Sil20']); assert.equal(marcaNova(livro, u), 'Sil202');
  assert.deepEqual(autoresDoTexto('Silva, João\nMaria Souza'), [{ sobrenome: 'Silva', nome: 'João' }, { sobrenome: 'Souza', nome: 'Maria' }]);
});
