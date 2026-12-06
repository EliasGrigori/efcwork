/* v0.6.157 (0.7.7d): Folha de Rosto, Modelos pessoais e Hifenização no CSS */
import test from 'node:test';
import assert from 'node:assert/strict';
import { CAPAS, capaXml, ehMarcaCapa, MODELOS_PRONTOS, guardarModelo, modelosPessoais, tirarModelo, CHAVE_MODELOS } from '../../src/documento/modelosDoc.js';

test('Folha de Rosto: as 4 do Word e as 3 de qualidade', () => {
  assert.deepEqual(CAPAS.map((c) => c.k), ['simples', 'faixa', 'linhas', 'moldura', 'pop', 'relatorio', 'laudo']);
  assert.deepEqual([...new Set(CAPAS.map((c) => c.grupo))], ['Word', 'Qualidade']);
});

test('a capa fica entre o indicador _FolhaDeRosto e termina numa quebra de página', () => {
  for (const c of CAPAS) {
    const x = capaXml(c.k, 7);
    assert.match(x, /^<w:p>(<w:pPr>[\s\S]*?<\/w:pPr>)?<w:bookmarkStart w:id="7" w:name="_FolhaDeRosto"\/>/, c.k);
    assert.match(x, /<w:bookmarkEnd w:id="7"\/><w:r><w:br w:type="page"\/><\/w:r><\/w:p>$/, c.k);
    assert.equal((x.match(/<w:p>/g) || []).length, (x.match(/<\/w:p>/g) || []).length, c.k);
  }
  assert.ok(ehMarcaCapa('<w:bookmarkStart w:id="1" w:name="_FolhaDeRosto"/>'));
  assert.ok(!ehMarcaCapa('<w:bookmarkStart w:id="1" w:name="_Toc1"/>'));
});

test('a capa de POP tem os campos do controle de documentos', () => {
  const x = capaXml('pop', 1);
  for (const s of ['PROCEDIMENTO OPERACIONAL PADRÃO', 'Elaborado', 'Revisado', 'Aprovado']) assert.ok(x.includes(s), s);
});

test('os modelos prontos usam os Títulos do documento em branco', () => {
  assert.deepEqual(MODELOS_PRONTOS.map((m) => m.k), ['pop', 'relatorio', 'ata']);
  for (const m of MODELOS_PRONTOS) assert.ok(m.corpo().some((p) => p.includes('<w:pStyle w:val="Ttulo1"/>')), m.k);
});

test('Modelos pessoais: guardar, trocar pelo nome, limite de 30 e excluir', () => {
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  assert.equal(guardarModelo('', { partes: [], corpo: {} }), 'Dê um nome ao modelo.');
  assert.equal(guardarModelo('Ata', { partes: [], corpo: { blocos: [1] } }), '');
  assert.equal(guardarModelo('ata', { partes: [], corpo: { blocos: [2] } }), '');
  assert.equal(modelosPessoais().length, 1);
  assert.deepEqual(modelosPessoais()[0].conteudo.corpo.blocos, [2]);
  for (let i = 0; i < 40; i++) guardarModelo('M' + i, { partes: [], corpo: {} });
  assert.equal(modelosPessoais().length, 30);
  tirarModelo(modelosPessoais()[0].id);
  assert.equal(modelosPessoais().length, 29);
  mem.set(CHAVE_MODELOS, 'quebrado');
  assert.deepEqual(modelosPessoais(), []);
  delete globalThis.localStorage;
});
