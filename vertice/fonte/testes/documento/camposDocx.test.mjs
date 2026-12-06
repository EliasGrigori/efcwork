import test from 'node:test';
import assert from 'node:assert/strict';
import { camposDoDocx, campoXml, preencherXml, preencherDocx, juntarFolhas, conferirPedidoDocx, documentoDoPedido, chaveDoControle, textoDoValor } from '../../src/documento/camposDocx.js';
import { lerCorpo } from '../../src/documento/docx/lerDocx.js';
import { corpoXml } from '../../src/documento/docx/gravarDocx.js';

const p = (dentro) => `<w:p><w:r><w:t xml:space="preserve">Rótulo: </w:t></w:r>${dentro}</w:p>`;
const tabela = (linha) => `<w:tbl><w:tblPr/><w:tblGrid><w:gridCol/><w:gridCol/></w:tblGrid><w:tr><w:tc><w:p><w:r><w:t>Nº</w:t></w:r></w:p></w:tc><w:tc><w:p><w:r><w:t>Data</w:t></w:r></w:p></w:tc></w:tr>${linha}</w:tbl>`;
const linhaLista = `<w:tr><w:tc><w:p>${campoXml('amostras[].n')}</w:p></w:tc><w:tc><w:p>${campoXml('amostras[].data')}</w:p></w:tc></w:tr>`;
const sect = '<w:sectPr><w:pgSz w:w="11906" w:h="16838"/></w:sectPr>';
const docXml = (corpo) => `<w:document xmlns:w="w"><w:body>${corpo}${sect}</w:body></w:document>`;
const conteudo = (corpo, partes = []) => ({ v: 1, partes, corpo: lerCorpo(docXml(corpo)) });
const C = () => conteudo(p(campoXml('coleta.os', '<w:rPr><w:b/></w:rPr>')) + p(campoXml('coleta.data')) + tabela(linhaLista), [{ nome: 'word/header1.xml', texto: `<w:hdr xmlns:w="w">${p(campoXml('lab.nome'))}</w:hdr>` }]);

test('campos do Word: acha os campos do corpo e do cabeçalho, na ordem do dicionário', () => {
  const { campos, fora } = camposDoDocx(C());
  assert.deepEqual(campos.map((x) => x.chave), ['lab.nome', 'coleta.data', 'coleta.os', 'amostras[].n', 'amostras[].data']);
  assert.equal(campos.find((x) => x.chave === 'amostras[].data').lista, 'amostras[]');
  assert.deepEqual(fora, []);
});
test('campos do Word: marca efc_ que não é do dicionário fica de fora e a da etiqueta não conta', () => {
  const x = campoXml('coleta.os').replace('efc_coleta_os', 'efc_cliente_cpf') + campoXml('coleta.os').replace('efc_coleta_os', 'efc_et_talhao');
  const { campos, fora } = camposDoDocx(conteudo(p(x)));
  assert.equal(campos.length, 0); assert.deepEqual(fora, ['efc_cliente_cpf']);
});
test('campo novo: Controle de Conteúdo de texto com título, marca, espaço reservado e a letra do texto em volta', () => {
  const x = campoXml('coleta.os', '<w:rPr><w:b/></w:rPr>');
  assert.match(x, /<w:alias w:val="OS"\/><w:tag w:val="efc_coleta_os"\/>/);
  assert.match(x, /<w:showingPlcHdr\/><w:text\/>/);
  assert.match(x, /<w:rPr><w:b\/><w:color w:val="808080"\/><\/w:rPr><w:t xml:space="preserve">\[OS\]<\/w:t>/);
  assert.equal(chaveDoControle(x), 'coleta.os');
});
test('preencher: o valor entra no campo com a letra dele, sem o cinza e sem o espaço reservado; data no jeito do Brasil', () => {
  const x = preencherXml(p(campoXml('coleta.os', '<w:rPr><w:b/></w:rPr>')) + p(campoXml('coleta.data')), { 'coleta.os': 'OS-12 & B', 'coleta.data': '2026-12-05' });
  assert.match(x, /<w:r><w:rPr><w:b\/><\/w:rPr><w:t xml:space="preserve">OS-12 &amp; B<\/w:t><\/w:r>/);
  assert.match(x, /05\/12\/2026/);
  assert.ok(!/showingPlcHdr|808080|\[OS\]/.test(x));
  assert.match(x, /<w:tag w:val="efc_coleta_os"\/>/); /* o campo continua campo */
});
test('preencher: a linha da lista se repete, uma por amostra, com as colunas certas', () => {
  const x = preencherXml(tabela(linhaLista), { 'amostras[]': [{ n: 1, data: '2026-12-01' }, { n: 2, data: '2026-12-02' }, { n: 3, data: '2026-12-03' }] });
  assert.equal((x.match(/<w:tr>/g) || []).length, 4);
  assert.match(x, /01\/12\/2026[\s\S]*02\/12\/2026[\s\S]*03\/12\/2026/);
});
test('preencher: lista vazia deixa uma linha em branco (sem o [Nº] de exemplo)', () => {
  const x = preencherXml(tabela(linhaLista), { 'amostras[]': [] });
  assert.equal((x.match(/<w:tr>/g) || []).length, 2);
  assert.ok(!/\[/.test(x.replace(/<w:tblGrid>[\s\S]*?<\/w:tblGrid>/, '')));
});
test('preencher: campo sem dado no pedido continua com o espaço reservado', () => {
  const x = preencherXml(p(campoXml('coleta.os')), { 'coleta.data': '2026-12-05' });
  assert.match(x, /\[OS\]/);
});
test('preencherDocx: o modelo não muda; o cabeçalho também é preenchido', () => {
  const c = C(), antes = JSON.stringify(c);
  const d = preencherDocx(c, { 'coleta.os': '77', 'lab.nome': 'Laboratório Teste' });
  assert.equal(JSON.stringify(c), antes);
  assert.match(corpoXml(d.corpo), />77</);
  assert.match(d.partes[0].texto, /Laboratório Teste/);
});
test('juntar as folhas: uma depois da outra com quebra de página e um só sectPr no fim', () => {
  const c = C(), a = preencherDocx(c, { 'coleta.os': 'A1' }), b = preencherDocx(c, { 'coleta.os': 'B2' });
  const x = corpoXml(juntarFolhas([a, b]).corpo);
  assert.match(x, /A1[\s\S]*<w:br w:type="page"\/>[\s\S]*B2/);
  assert.equal((x.match(/<w:sectPr>/g) || []).length, 1);
  const ids = [...x.matchAll(/<w:sdtPr>(?:(?!<\/w:sdtPr>)[\s\S])*?<w:id w:val="(\d+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length);
});
test('pedido do Cwork: campo não marcado dá campo-desconhecido; soMarcados usa só os marcados; folhas e cópias', () => {
  const c = C(), base = { v: 1, pid: 'p00000001', docId: 'dabc1234', de: 'efcwork', copias: 1, criadoEm: '2026-12-05T10:00:00.000Z' };
  assert.equal(conferirPedidoDocx({ ...base, dados: { 'coleta.talhao': 'T1' } }, { c }).erro, 'campo-desconhecido');
  const r = conferirPedidoDocx({ ...base, soMarcados: true, dados: { 'coleta.talhao': 'T1', 'coleta.os': '9' } }, { c });
  assert.deepEqual(r.folhas, [{ 'coleta.os': '9' }]);
  const d = documentoDoPedido({ ...base, copias: 2, dados: { 'coleta.os': '9' }, folhas: [{ 'grupo.material': 'Solo' }, { 'grupo.material': 'Folha' }], soMarcados: true }, c);
  assert.equal(d.folhas, 4);
  assert.equal((corpoXml(d.conteudo.corpo).match(/w:type="page"/g) || []).length, 3);
});
test('textoDoValor: número com vírgula, data dd/mm/aaaa, vazio', () => {
  assert.equal(textoDoValor('numero', 1.5), '1,5'); assert.equal(textoDoValor('data', '2026-01-02'), '02/01/2026'); assert.equal(textoDoValor('texto', null), '');
});
