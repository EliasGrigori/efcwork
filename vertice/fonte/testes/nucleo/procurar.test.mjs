import { test } from 'node:test'; import assert from 'node:assert/strict';
import { acharNoArquivo, paragrafosDoXml, termosDe, textosDoArquivo, trecho } from '../../src/procurar/textos.js';
const plan = { ordem: ['a1', 'a2'], estilos: [{}, { nf: 'dd/mm/yyyy' }, { nf: '0.00' }], abas: { a1: { nome: 'Coletas', cel: { A1: { v: 'Água do Poço' }, B1: { v: 46315, s: 1 }, C1: { v: 1.5, s: 2 }, D1: { f: 'IF(C1>1,"Reprovado","ok")' } }, com: { A1: { t: 'conferir bomba' } } }, a2: { nome: 'Resumo ', cel: { A1: { v: true } } } } };
test('v0.6.282: da planilha saem células, datas como se veem, contas, comentários e nomes das abas', () => {
  const { l } = textosDoArquivo({ ficha: { tipo: 'planilha' }, conteudo: plan }), t = (o) => (l.find((p) => p.onde === o) || {}).t;
  assert.equal(t('Coletas!B1'), '20/10/2026'); assert.equal(t('Coletas!C1'), '1,50 (1,5)'); assert.equal(t('Coletas!D1'), 'Reprovado'); assert.equal(t('Comentário em Coletas!A1'), 'conferir bomba'); assert.ok(l.some((p) => p.t === 'Resumo ' && p.onde === 'Nome da aba')); assert.deepEqual(l.find((p) => p.onde === 'Coletas!D1').ir, { aba: 'a1', cel: 'D1' });
});
test('v0.6.282: sem acento, sem maiúscula, todas as palavras, frase entre aspas', () => {
  const { l } = textosDoArquivo({ ficha: { tipo: 'planilha' }, conteudo: plan }); assert.deepEqual(termosDe('AGUA "do poço" agua'), ['agua', 'do poco']);
  assert.equal(acharNoArquivo(l, termosDe('agua poco')).total, 1); assert.equal(acharNoArquivo(l, termosDe('agua bomba')).total, 2); assert.equal(acharNoArquivo(l, termosDe('agua xyz')), null); assert.equal(acharNoArquivo(l, termosDe('"agua poco"')), null); assert.equal(acharNoArquivo(l, termosDe('ficha bomba'), 'Ficha 12').total, 1); assert.equal(acharNoArquivo(l, []), null);
});
test('v0.6.282: do Word, sem o texto apagado nem código de campo, com célula, cabeçalho e comentário', () => {
  assert.deepEqual(paragrafosDoXml('<w:p><w:r><w:t>A &amp; B</w:t><w:tab/><w:t xml:space="preserve"> c</w:t></w:r><w:del><w:r><w:delText>sumiu</w:delText></w:r></w:del><w:r><w:instrText>PAGE</w:instrText></w:r></w:p><w:p><w:r><w:t>dois</w:t></w:r></w:p>'), ['A & B  c', 'dois']);
  const c = { corpo: { blocos: [{ tipo: 'p', itens: [{ tipo: 'texto', texto: 'Trocar o ' }, { tipo: 'texto', texto: 'filtro' }] }, { tipo: 'ilha', nome: 'w:tbl', bruto: '<w:tbl><w:tc><w:p><w:r><w:t>Célula</w:t></w:r></w:p></w:tc></w:tbl>' }] }, partes: [{ nome: 'word/header1.xml', texto: '<w:p><w:r><w:t>POP 12</w:t></w:r></w:p>' }, { nome: 'word/comments.xml', texto: '<w:p><w:r><w:t>rever</w:t></w:r></w:p>' }] };
  assert.deepEqual(textosDoArquivo({ ficha: { tipo: 'docx' }, conteudo: c }).l.map((p) => p.onde + ':' + p.t), [':Trocar o filtro', 'Tabela:Célula', 'Cabeçalho:POP 12', 'Comentário:rever']);
});
test('v0.6.282: do quadro, o texto, a coluna e o comentário; o trecho pinta a palavra com acento', () => {
  const c = { colunas: [{ id: 'k', nome: 'A fazer' }], itens: { i: { id: 'i', tipo: 'postit', cod: 'Q-001', texto: 'Medir cloro', col: 'k', nota: 'urgente', notaR: [{ t: 'feito' }] } } };
  assert.deepEqual(textosDoArquivo({ ficha: { tipo: 'postits' }, conteudo: c }).l.map((p) => p.onde + ':' + p.t), ['Q-001 · A fazer:Medir cloro', 'Comentário em Q-001:urgente feito']);
  assert.deepEqual(trecho('Limpar a caixa d’ÁGUA hoje', ['agua']), [{ t: 'Limpar a caixa d’', on: false }, { t: 'ÁGUA', on: true }, { t: ' hoje', on: false }]); assert.equal(trecho('x '.repeat(300) + 'agua', ['agua']).at(-1).on, true);
});
