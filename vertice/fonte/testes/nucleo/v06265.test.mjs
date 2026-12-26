/* Vértice Docs 0.8.61 (v0.6.265): revisão geral, parte 2. Dados inventados. */
import test from 'node:test'; import assert from 'node:assert/strict'; import { readFileSync } from 'node:fs';
import { deOutroJeito } from '../../scripts/ferramentas/excelOutroJeito.mjs';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js'; import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js'; import { Motor } from '../../src/planilha/motor.js';
import { zipDoExcel, arrumarXmlExcel } from '../../src/planilha/xlsx/zipDoExcel.js'; import { lerZip } from '../../src/planilha/xlsx/zip.js';
import { erroClaro } from '../../src/nucleo/erroClaro.js'; import { textoDaTabela } from '../../src/documento/tabelaDoc.js';
const A = (n) => new Uint8Array(readFileSync(new URL('../amostras/' + n, import.meta.url)));
const conta = (c) => c.ordem.map((id) => { const a = c.abas[id]; return [a.nome, Object.values(a.cel || {}).map((x) => JSON.stringify([x.v, x.f ?? null, x.s ?? 0])).join('|'), (a.objs || []).length, (a.cf || []).length, (a.mescl || []).length].join('#'); });

test('v0.6.265: planilha gravada por outros programas (<x:c>, aspas simples, UTF-16, barra invertida, strict) abre com tudo; antes vinha sem nenhuma célula', async () => {
  for (const nome of ['amostra-qualidade.xlsx', 'amostra-formas.xlsx', 'amostra-dinamica-guardada.xlsx']) {
    const b = A(nome), certo = conta((await lerXlsx(b)).conteudo); assert.ok(certo.join('').length > 60);
    for (const modo of ['x', 'aspas', 'utf16', 'barra', 'strict']) assert.deepEqual(conta((await lerXlsx(await deOutroJeito(b, modo))).conteudo), certo, nome + ' ' + modo);
  }
});

test('v0.6.265: a planilha de outro programa salva como Excel e volta igual, com o que o app não mexe', async () => {
  const b = await deOutroJeito(A('amostra-dinamica-guardada.xlsx'), 'x'), c = (await lerXlsx(b)).conteudo, m = new Motor(c), g = await gravarXlsx(c, m, { original: b });
  assert.deepEqual(conta((await lerXlsx(new Uint8Array(g.bytes))).conteudo), conta(c)); assert.ok(lerZip(new Uint8Array(g.bytes)).nomes.some((n) => /pivotTables\//.test(n)));
});

test('v0.6.265: o que já está no jeito do Excel passa sem mudar uma letra', async () => {
  const z = lerZip(A('amostra-qualidade.xlsx')), y = zipDoExcel(z); for (const n of z.nomes.filter((x) => /\.(xml|rels)$/.test(x))) assert.equal(await y.texto(n), await z.texto(n), n);
  assert.equal(arrumarXmlExcel('<x:worksheet xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><x:c r="A1"/></x:worksheet>'), '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><c r="A1"/></worksheet>');
});

test('v0.6.265: mensagem de erro do navegador vira frase em português; a do app fica', () => {
  assert.equal(erroClaro(new RangeError('Offset is outside the bounds of the DataView'), 'quebrado'), 'quebrado'); assert.equal(erroClaro(new Error('Cannot read properties of undefined'), 'quebrado'), 'quebrado'); assert.equal(erroClaro(null, 'quebrado'), 'quebrado');
  assert.equal(erroClaro(new Error('Este arquivo tem senha para abrir.'), 'x'), 'Este arquivo tem senha para abrir.'); assert.equal(erroClaro(new Error('O arquivo tem 90 MB; o limite aqui é 60 MB.'), 'x'), 'O arquivo tem 90 MB; o limite aqui é 60 MB.');
});

test('v0.6.265: a contagem de palavras junta a palavra partida em trechos e não conta duas vezes o texto reserva', () => {
  assert.equal(textoDaTabela('<w:p><w:r><w:t>Respon</w:t></w:r><w:r><w:t>sável</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>12</w:t></w:r></w:p><w:p><w:r><w:t>Fim</w:t></w:r></w:p>'), 'Responsável 12 Fim');
  assert.equal(textoDaTabela('<w:p><w:r><w:t>A</w:t><mc:Fallback><w:t>B</w:t></mc:Fallback></w:r></w:p>'), 'A');
});

test('v0.6.265: letra sobre a cor principal com contraste de 4,5 ou mais nos dois temas', () => {
  const css = readFileSync(new URL('../../src/cwork.css', import.meta.url), 'utf8'), lum = (h) => { const f = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  const ts = [...css.matchAll(/--primary: (#\w{6});[^}]*?--on-primary: (#\w{6});/g)]; assert.equal(ts.length, 2); for (const [, a, b] of ts) { const x = lum(a), y = lum(b); assert.ok((Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) >= 4.5, a + ' ' + b); }
});
