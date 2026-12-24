/* v0.6.248: arquivo com senha (o cofre do Office), Planilha no Documento e Brilho e Reflexo. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { temCofre, abrirCofre, fecharCofre } from '../../src/nucleo/cofre.js';
import { sha512 } from '../../src/nucleo/sha512.js';
import { gravarOle } from '../../src/nucleo/ole.js';
import { lerArea, tabelaDaPlanilha, areaComDados, textoDaArea } from '../../src/documento/planilhaTabela.js';
import { comBrilho, comReflexo, chaveDoReflexo, REFLEXOS, EFEITO_BR } from '../../src/documento/brilhoReflexo.js';
import { lerEstilos, cssEfeitos } from '../../src/documento/estilos.js';
import { Motor } from '../../src/planilha/motor.js';

test('v0.6.248: SHA-512 igual ao do Node em todos os tamanhos de bloco', () => {
  for (const n of [0, 1, 111, 112, 127, 128, 129, 255, 1000]) { const b = randomBytes(n); assert.equal(Buffer.from(sha512(new Uint8Array(b))).toString('hex'), createHash('sha512').update(b).digest('hex'), 'tamanho ' + n); }
});
test('v0.6.248: fecha e abre com senha (letras com acento, arquivo pequeno e grande); senha errada não abre', async () => {
  for (const n of [5, 4096, 4097, 300000]) { const b = new Uint8Array(randomBytes(n)), f = await fecharCofre(b, 'Mamão 100% ç'); assert.ok(temCofre(f) && !temCofre(b)); assert.deepEqual(Buffer.from(await abrirCofre(f, 'Mamão 100% ç')), Buffer.from(b)); await assert.rejects(abrirCofre(f, 'mamão 100% ç'), /Senha errada/); }
});
test('v0.6.248: o arquivo fechado não guarda a senha nem o conteúdo à vista', async () => {
  const t = new TextEncoder().encode('SEGREDO DA COLHEITA '.repeat(400)), f = Buffer.from(await fecharCofre(t, 'Abacaxi#9')); assert.ok(!f.includes('SEGREDO') && !f.includes('Abacaxi') && !f.includes(Buffer.from('Abacaxi', 'utf16le')));
});
test('v0.6.248: a pasta do Office aguenta arquivo grande (com a tabela extra do DIFAT)', async () => { const b = new Uint8Array(8_000_000); b[7_999_999] = 7; const f = await fecharCofre(b, 'x'); const v = await abrirCofre(f, 'x'); assert.equal(v.length, b.length); assert.equal(v[7_999_999], 7); assert.equal(typeof gravarOle, 'function'); });

const livro = () => ({ v: 1, ordem: ['a'], nomes: {}, seq: 2, estilos: [{}, { b: 1, fundo: '#2E6E3C', cor: '#FFFFFF' }, { nf: '"R$" #,##0.00', bd: { t: 1, b: 2 }, bdc: '#7F7F7F' }],
  abas: { a: { id: 'a', nome: 'Colheita', mesc: ['B2:C2'], ocL: { 3: 1 }, larg: { 1: 160, 2: 40 }, cel: { B2: { v: 'Título <1>', s: 1 }, B3: { v: 'Caixas' }, C3: { v: 1234.5, s: 2 }, B4: { v: 'escondida' }, B5: { v: 'Soma' }, C5: { f: 'C3*2', s: 2 }, H9: { f: 'IF(1=1,"","x")' } } } } });
test('v0.6.248: Planilha no Documento: a área com dados, a mescla, a linha escondida e os números como aparecem', () => {
  const c = livro(), m = new Motor(c), f = areaComDados(c, 'a', m); assert.equal(textoDaArea(f), 'B2:C5');
  const g = lerArea(c, 'a', m, 'B2:C5'); assert.equal(g.linhas.length, 3); assert.equal(g.escondidas, 1); assert.equal(g.linhas[0][0].cs, 2); assert.equal(g.linhas[2][1].t.replace(/\s/g, ' '), 'R$ 2.469,00'); assert.ok(g.larg[1] > 60, 'a coluna do número abre'); assert.ok(g.temBorda);
  const x = tabelaDaPlanilha(g, 450, 'Grade', { repetir: true }); assert.match(x, /Título &lt;1&gt;/); assert.match(x, /<w:gridSpan w:val="2"\/>/); assert.match(x, /<w:tblHeader\/>/); assert.match(x, /w:fill="2E6E3C"/); assert.match(x, /<w:bottom w:val="single" w:sz="12" w:space="0" w:color="7F7F7F"\/>/); assert.equal((x.match(/<w:tr>/g) || []).length, 3); assert.doesNotMatch(x, /tblStyle/);
  assert.match(tabelaDaPlanilha(g, 450, 'Grade', { cores: false }), /<w:tblStyle w:val="Grade"\/>/);
  const w = [...tabelaDaPlanilha(g, 60, '', {}).matchAll(/<w:gridCol w:w="(\d+)"/g)].reduce((s, q) => s + Number(q[1]), 0); assert.ok(w <= 1201, 'cabe na largura da folha: ' + w);
});
test('v0.6.248: Planilha no Documento: área errada, vazia ou grande demais avisa', () => {
  const c = livro(), m = new Motor(c); assert.match(lerArea(c, 'a', m, 'xx').erro, /não é uma área/); assert.match(lerArea(c, 'a', m, 'A1:B900').erro, /linhas/); assert.match(lerArea(c, 'a', m, 'A1:CC2').erro, /colunas/); c.abas.a.cel = {}; assert.match(lerArea(c, 'a', new Motor(c), '').erro, /vazia/);
});
test('v0.6.248: Brilho e Reflexo no lugar certo do trecho, lidos de volta e tirados sem deixar resto', () => {
  const base = '<w:rPr><w:b/><w14:ligatures xmlns:w14="u" w14:val="standard"/></w:rPr>', r = EFEITO_BR({ reflexo: 'cheio4', brilho: { cor: 'accent6', rad: 18 } })(base), o = ['w14:glow', 'w14:reflection', 'w14:ligatures'].map((k) => r.indexOf('<' + k)); assert.ok(o[0] > 0 && o[0] < o[1] && o[1] < o[2], r);
  const E = lerEstilos({}), t = E.trecho({}, r); assert.equal(Math.round(t.w14Brilho.rad), 18); assert.equal(t.w14Brilho.cor.toUpperCase(), '#70AD47'); assert.equal(chaveDoReflexo(t.w14Reflexo), 'cheio4'); assert.match(cssEfeitos(t), /box-reflect/); assert.match(cssEfeitos(t), /text-shadow/);
  for (const [k] of REFLEXOS) assert.equal(chaveDoReflexo(E.trecho({}, comReflexo('', k)).w14Reflexo), k); assert.equal(EFEITO_BR({ brilho: null, reflexo: null })(r), base); assert.equal(comBrilho(comBrilho('', { cor: 'C00000', rad: 5 }), null), ''); assert.match(comBrilho('', { cor: '#c00000', rad: 5 }), /srgbClr w14:val="C00000"/);
});
