/* v0.6.252: abrir com senha .xls, .doc e .ods, e o Word antigo (.doc). As amostras foram gravadas pelo LibreOffice, com dados inventados e a senha "teste".
   O RC4 CryptoAPI (Office 2002 em diante) e a troca de letras (XOR) são fechados aqui mesmo e foram conferidos à parte com o msoffcrypto-tool. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { senhaDe, abrirComSenha, abrirXlsSemPerguntar, abrirXls } from '../../src/nucleo/senhaAntiga.js';
import { md5, sha1, rc4, blake2b, argon2id, abrirBlowfish } from '../../src/nucleo/cifrasAntigas.js';
import { SenhaErrada, fecharCofre } from '../../src/nucleo/cofre.js';
import { gravarOle } from '../../src/nucleo/ole.js';
import { tudo } from '../../src/nucleo/tarefa.js';
import { lerOle } from '../../src/planilha/xlsx/xls.js';
import { lerQualquer } from '../../src/planilha/xlsx/lerQualquer.js';
import { conteudoDoDocx, avisoDoWord } from '../../src/documento/conteudo.js';
import { docParaDocx } from '../../src/documento/docx/docAntigo.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';

const am = (n) => new Uint8Array(readFileSync(new URL('../amostras/senha/' + n, import.meta.url))), hx = (b) => Buffer.from(b).toString('hex'), tx = (s) => new TextEncoder().encode(s), u16 = (t) => Uint8Array.from([...t].flatMap((c) => [c.charCodeAt(0) & 255, c.charCodeAt(0) >> 8])), junta = (...l) => Uint8Array.from(l.flatMap((x) => [...x])), le = (n) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
const confere = async (b, nome) => { const { conteudo: c } = await lerQualquer(b, { nomeArquivo: nome }), a = c.abas[c.ordem[0]]; assert.equal(a.nome, 'Colheita'); assert.equal(a.cel.B5.f, 'SUM(B2:B4)'); assert.equal(a.cel.B5.v, 355); assert.equal(a.cel.D400.v, 'Linha de teste número 399 da colheita'); };

test('v0.6.252: as contas antigas batem com as de referência', () => {
  for (let n = 0; n < 260; n += 13) { const b = Uint8Array.from({ length: n }, (_, i) => (i * 37 + n) & 255); for (const [f, a] of [[md5, 'md5'], [sha1, 'sha1'], [(x) => blake2b(x, 64), 'blake2b512']]) assert.equal(hx(f(b)), createHash(a).update(b).digest('hex'), a + n); }
  assert.equal(hx(rc4(tx('Key'))(tx('Plaintext'))), 'bbf316e8d940af0ad3'); assert.equal(hx(tudo(argon2id(tx('password'), tx('somesalt'), { voltas: 2, memoria: 256, faixas: 1, tam: 32 }))), '9dfeb910e80bad0311fee20f9c0e2b12c17987b4cac90c2ef54d5b3021c68bfe');
  const z = new Uint8Array(8); assert.equal(hx(abrirBlowfish(z, z, z)), '4ef997456198dd78', 'Blowfish: chave zero, bloco zero');
});
test('v0.6.252: .xls e .ods com senha abrem com a senha certa e recusam a errada', async () => {
  for (const [n, t] of [['planilha-rc4.xls', 'xls'], ['planilha-aes.ods', 'ods'], ['planilha-blowfish.ods', 'ods'], ['planilha-argon2.ods', 'ods']]) { const b = am(n); assert.equal(await senhaDe(b), t, n); await assert.rejects(abrirComSenha(b, 'Teste'), SenhaErrada, n); const a = await abrirComSenha(b, 'teste'); assert.equal(await senhaDe(a), null, n); await confere(a, n); await assert.rejects(lerQualquer(b, { nomeArquivo: n }), /senha/); }
  assert.equal(await senhaDe(am('planilha-sem-senha.xls')), null); assert.equal(await senhaDe(tx('texto')), null); assert.equal(await senhaDe(await fecharCofre(tx('PK..'), 'a')), 'cofre');
});
/* fecha um .xls como o Office 2002 em diante (RC4 CryptoAPI) ou como o Excel 95 (XOR) */
function fechar(bytes, senha, { xor, bits = 128 } = {}) {
  const w = lerOle(bytes).parte('Workbook'), v = new DataView(w.buffer), LIVRES = new Set([0x809, 0x2f, 0x194, 0x195, 0xe1, 0x196, 0x138]), bof = 4 + v.getUint16(2, true); let cab, chave, tab;
  if (xor) { tab = xor.tab; cab = [0, 0, ...xor.cab]; } else {
    const sal = Uint8Array.from({ length: 16 }, (_, i) => i * 7 + 3), h0 = sha1(junta(sal, u16(senha))); chave = (k) => { const h = sha1(junta(h0, le(k))); return bits === 40 ? junta(h.slice(0, 5), new Uint8Array(11)) : h.slice(0, bits / 8); };
    const r = rc4(chave(0)), ver = Uint8Array.from({ length: 16 }, (_, i) => 200 - i), nome = u16('Microsoft Enhanced Cryptographic Provider v1.0\0'), H = [...le(4), ...le(0), ...le(0x6801), ...le(0x8004), ...le(bits), ...le(1), ...le(0), ...le(0), ...nome]; cab = [1, 0, 4, 0, 2, 0, ...le(4), ...le(H.length), ...H, ...le(16), ...sal, ...r(ver), ...le(20), ...r(sha1(ver))];
  }
  const n = cab.length + 4, o = junta(w.slice(0, bof), [0x2f, 0, cab.length & 255, cab.length >> 8], cab, w.slice(bof)), d = new DataView(o.buffer), out = o.slice(), fl = xor ? null : new Uint8Array(o.length); if (fl) for (let i = 0, k = 0; i < o.length; i += 1024, k++) fl.set(rc4(chave(k))(new Uint8Array(Math.min(1024, o.length - i))), i);
  for (let p = 0; p + 4 <= o.length;) { const id = d.getUint16(p, true), t = d.getUint16(p + 2, true), i = p + 4; if (id === 0x85) { new DataView(out.buffer).setUint32(i, d.getUint32(i, true) + n, true); } if (!LIVRES.has(id)) for (let q = id === 0x85 ? 4 : 0; q < t; q++) out[i + q] = xor ? (((o[i + q] << 5) | (o[i + q] >> 3)) & 255) ^ tab[(i + q + t) & 15] : o[i + q] ^ fl[i + q]; p = i + t; }
  return gravarOle({ Workbook: out });
}
test('v0.6.252: .xls do Office 2002 em diante (RC4 CryptoAPI, 128 e 40 bits), a troca de letras do Excel 95 e a pasta só protegida', async () => {
  const claro = am('planilha-sem-senha.xls'); for (const bits of [128, 40]) { const f = fechar(claro, 'coração 1', { bits }); if (process.env.GRAVAR) writeFileSync(`${process.env.GRAVAR}/capi${bits}.xls`, f); assert.equal(await senhaDe(f), 'xls'); await assert.rejects(abrirComSenha(f, 'coracao 1'), SenhaErrada); await confere(await abrirComSenha(f, 'coração 1'), 'a.xls'); }
  /* a tabela da senha "teste" foi tirada do msoffcrypto-tool */
  const x = fechar(claro, 'teste', { xor: { tab: [212, 62, 87, 182, 92, 81, 17, 115, 179, 115, 17, 80, 174, 140, 177, 11], cab: [221, 25, 74, 199] } }); if (process.env.GRAVAR) writeFileSync(`${process.env.GRAVAR}/xor.xls`, x); await confere(await abrirComSenha(x, 'teste'), 'a.xls'); await assert.rejects(abrirComSenha(x, 'testa'), SenhaErrada);
  const p = fechar(claro, 'VelvetSweatshop'); assert.ok(abrirXlsSemPerguntar(p)); await confere(p, 'so-protegida.xls'); assert.equal(abrirXlsSemPerguntar(am('planilha-rc4.xls')), null); assert.equal(abrirXls(claro, 'x'), claro);
});
test('v0.6.252 (D-122): o .xls que tem outra planilha dentro abre a dele, e não a de dentro', () => {
  const o = lerOle(gravarOle({ Aa: { Workbook: tx('de dentro') }, Workbook: tx('a certa'), Zz: { Workbook: tx('de dentro'), EncryptedPackage: tx('x') } })); assert.equal(new TextDecoder().decode(o.parte('Workbook')), 'a certa'); assert.equal(o.naRaiz('EncryptedPackage'), false); assert.equal(o.parte('Nada'), null);
});
test('v0.6.252: o Word antigo (.doc) abre, com e sem senha', async () => {
  const f = am('documento-rc4.doc'), c0 = am('documento-antigo.doc'); assert.equal(await senhaDe(f), 'doc'); assert.equal(await senhaDe(c0), null); await assert.rejects(abrirComSenha(f, 'x'), SenhaErrada); await assert.rejects(conteudoDoDocx(f), /tem senha para abrir/); await assert.rejects(conteudoDoDocx(tx('{\\rtf1'), { nome: 'a.doc' }), /Salvar como/);
  for (const b of [c0, await abrirComSenha(f, 'teste')]) {
    const op = {}, c = await conteudoDoDocx(b, op); assert.equal(op.antigo, true); const x = JSON.stringify(c.corpo); for (const t of ['Relatório de inspeção do pomar', 'Texto em negrito', 'Água de irrigação', 'Mesclada']) assert.ok(x.includes(t), t);
    const z = lerZip((await docParaDocx(b)).bytes), le1 = async (n) => new TextDecoder().decode(await z.bytes(n)), d = await le1('word/document.xml'), s = await le1('word/styles.xml');
    assert.match(d, /<w:b\/>[^]*Texto em negrito/); assert.match(d, /<w:i\/><w:color w:val="C00000"\/>|<w:color w:val="[0-9A-F]{6}"\/>/); assert.match(d, /<w:vMerge w:val="restart"\/>/); assert.match(d, /<w:numPr>/); assert.match(d, /<pic:pic>/); assert.match(d, /w:orient="landscape"/); assert.match(d, /<w:headerReference w:type="default"/); assert.match(s, /<w:name w:val="heading 1"\/>/); assert.ok(z.nomes.some((n) => /media\/image1\./.test(n))); assert.match(await le1('word/numbering.xml'), /<w:numFmt w:val="bullet"\/>/);
  }
  assert.match(avisoDoWord({ fora: ['Comentários'] }), /Não veio: comentários/); assert.equal(avisoDoWord({ fora: [] }), '"{nome}" aberto do Word.');
});
