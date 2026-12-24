/* Vértice Docs v0.6.248 — arquivo do Office com senha para abrir (Word, Excel e PowerPoint 2007 em diante): abrir e fechar o cofre.
   Fechar: do jeito do Office de hoje (Agile: AES-256, SHA-512, 100 mil voltas, com a conferência de que ninguém mexeu).
   Abrir: esse e o do Office 2007 (Standard: AES, SHA-1, 50 mil voltas). A senha nunca é guardada. Sem tela.
   Formato: [MS-OFFCRYPTO]. */
import { gravarOle } from './ole.js';
import { sha512, voltas512 } from './sha512.js';
import { ehOle, lerOle } from '../planilha/xlsx/xls.js';

export class SenhaErrada extends Error {}
const sub = () => { const s = globalThis.crypto && globalThis.crypto.subtle; if (!s) throw new Error('Este navegador não tem o cofre de senhas (só em endereço seguro, https).'); return s; };
const junta = (...l) => { const o = new Uint8Array(l.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; };
const le32 = (n) => new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]), hexB = (t) => Uint8Array.from(t.split(' ').map((x) => parseInt(x, 16)));
const u16 = (t) => { const b = new Uint8Array(t.length * 2); for (let i = 0; i < t.length; i++) { b[i * 2] = t.charCodeAt(i) & 255; b[i * 2 + 1] = t.charCodeAt(i) >> 8; } return b; };
const b64 = (b) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s); }, deB64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
const igual = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const sorte = (n) => globalThis.crypto.getRandomValues(new Uint8Array(n));
const tamanhoDe = (b, n, enche = 0x36) => { if (b.length >= n) return b.slice(0, n); const o = new Uint8Array(n).fill(enche); o.set(b); return o; };
const NOME_H = { SHA1: 'SHA-1', 'SHA-1': 'SHA-1', SHA256: 'SHA-256', SHA384: 'SHA-384', SHA512: 'SHA-512' };
const resumo = async (alg, b) => (alg === 'SHA-512' ? sha512(b) : new Uint8Array(await sub().digest(alg, b)));
/* o AES do navegador sempre quer o enchimento no fim; aqui os blocos vêm sem ele: fecha e corta o último, ou abre com um bloco a mais */
const chaveAes = (k) => sub().importKey('raw', k, 'AES-CBC', false, ['encrypt', 'decrypt']);
const fecha = async (k, iv, b) => { const n = Math.ceil(b.length / 16) * 16, c = n === b.length ? b : tamanhoDe(b, n, 0); return new Uint8Array(await sub().encrypt({ name: 'AES-CBC', iv }, k, c)).slice(0, n); };
const abre = async (k, iv, b) => { const ult = b.length ? b.slice(-16) : iv, fim = new Uint8Array(await sub().encrypt({ name: 'AES-CBC', iv: ult }, k, new Uint8Array(0))).slice(0, 16); return new Uint8Array(await sub().decrypt({ name: 'AES-CBC', iv }, k, junta(b, fim))); };
const VER_IN = hexB('fe a7 d2 76 3b 4b 9e 79'), VER_VAL = hexB('d7 aa 0f 6d 30 61 34 4e'), CHAVE = hexB('14 6e 0b e7 ab ac d0 d6'), HM_K = hexB('5f b2 ad 01 0c b9 e1 f6'), HM_V = hexB('a0 67 7f 02 b2 2c 84 33');
async function base(alg, sal, senha, voltas) { let h = await resumo(alg, junta(sal, u16(senha))); if (alg === 'SHA-512') return voltas512(h, voltas); for (let i = 0; i < voltas; i++) h = await resumo(alg, junta(le32(i), h)); return h; }
const P = 4096;

/** O arquivo está num cofre do Office? (pasta OLE com o EncryptedPackage) */
export function temCofre(b) { if (!ehOle(b)) return false; try { return lerOle(b).nomes.some((n) => /^EncryptedPackage$/i.test(n)); } catch { return false; } }

/** Abre com a senha → os bytes do .docx, .xlsx... Senha errada: SenhaErrada. */
export async function abrirCofre(bytes, senha) {
  const ole = lerOle(bytes), info = ole.parte('EncryptionInfo'), pac = ole.parte('EncryptedPackage'); if (!info || !pac) throw new Error('O arquivo com senha está incompleto.');
  const v = new DataView(info.buffer, info.byteOffset, info.byteLength), maior = v.getUint16(0, true), menor = v.getUint16(2, true), total = new DataView(pac.buffer, pac.byteOffset, pac.byteLength).getUint32(0, true), corpo = pac.subarray(8);
  if (maior === 4 && menor === 4) {
    const x = new TextDecoder().decode(info.subarray(8)), tag = (n) => (new RegExp(`<(?:\\w+:)?${n}\\b([^>]*)`).exec(x) || [])[1] || '', at = (t, n) => (new RegExp(`\\b${n}="([^"]*)"`).exec(t) || [])[1] || '';
    const kd = tag('keyData'), ek = tag('encryptedKey'); if (!/AES/.test(at(kd, 'cipherAlgorithm')) || !/CBC/.test(at(kd, 'cipherChaining')) || !ek) throw new Error('Este arquivo usa um tipo de senha que o Vértice não abre. Tire a senha no Office e abra de novo.');
    const alg = NOME_H[at(ek, 'hashAlgorithm')], algD = NOME_H[at(kd, 'hashAlgorithm')], bits = +at(ek, 'keyBits') / 8, sal = deB64(at(ek, 'saltValue')), h = await base(alg, sal, senha, +at(ek, 'spinCount')), iv = tamanhoDe(sal, 16), chave = async (bk) => chaveAes(tamanhoDe(await resumo(alg, junta(h, bk)), bits));
    const vi = await abre(await chave(VER_IN), iv, deB64(at(ek, 'encryptedVerifierHashInput'))), vv = await abre(await chave(VER_VAL), iv, deB64(at(ek, 'encryptedVerifierHashValue'))), hv = await resumo(alg, vi.slice(0, +at(ek, 'saltSize') || 16)); if (!igual(hv, vv.slice(0, hv.length))) throw new SenhaErrada('Senha errada.');
    const sec = (await abre(await chave(CHAVE), iv, deB64(at(ek, 'encryptedKeyValue')))).slice(0, +at(kd, 'keyBits') / 8), k = await chaveAes(sec), salD = deB64(at(kd, 'saltValue')), out = new Uint8Array(corpo.length);
    for (let i = 0, s = 0; i < corpo.length; i += P, s++) { const p = corpo.slice(i, Math.min(corpo.length, i + P)), n = p.length - (p.length % 16); if (n) out.set(await abre(k, tamanhoDe(await resumo(algD, junta(salD, le32(s))), 16), n === p.length ? p : p.slice(0, n)), i); }
    return out.slice(0, total);
  }
  if ((maior === 2 || maior === 3 || maior === 4) && menor === 2) {
    /* Office 2007: a chave sai de SHA-1 e cada bloco é fechado sozinho (ECB) */
    const nH = v.getUint32(8, true), alg = v.getUint32(12 + 8, true), bits = v.getUint32(12 + 16, true) / 8 || 16; if (![0x660e, 0x660f, 0x6610, 0].includes(alg)) throw new Error('Este arquivo usa um tipo de senha antigo que o Vértice não abre. Tire a senha no Office e abra de novo.');
    let p = 12 + nH; const nS = v.getUint32(p, true), sal = info.slice(p + 4, p + 4 + nS); p += 4 + nS; const vi = info.slice(p, p + 16), vv = info.slice(p + 20, p + 52), h = await resumo('SHA-1', junta(await base('SHA-1', sal, senha, 50000), le32(0)));
    const x36 = new Uint8Array(64).fill(0x36), x5c = new Uint8Array(64).fill(0x5c); h.forEach((c, i) => { x36[i] ^= c; x5c[i] ^= c; }); const k = await chaveAes(junta(await resumo('SHA-1', x36), await resumo('SHA-1', x5c)).slice(0, bits));
    const ecb = async (b) => { const n = b.length - (b.length % 16), c = b.slice(0, n), o = await abre(k, new Uint8Array(16), c); for (let i = 16; i < n; i++) o[i] ^= c[i - 16]; return o; };
    const a = await resumo('SHA-1', await ecb(vi)); if (!igual(a, (await ecb(vv)).slice(0, 20))) throw new SenhaErrada('Senha errada.'); return (await ecb(corpo)).slice(0, total);
  }
  throw new Error('Este arquivo usa um tipo de senha que o Vértice não abre. Tire a senha no Office e abra de novo.');
}

const lp = (t) => { const b = u16(t), n = Math.ceil(b.length / 4) * 4; return junta(le32(b.length), tamanhoDe(b, n, 0)); }, V1 = junta(le32(1), le32(1), le32(1));
/* o endereço que o Office escreve em volta: qual cofre fecha qual parte (sempre igual) */
const ESPACOS = () => { const ref = junta(le32(1), le32(0), lp('EncryptedPackage'), lp('StrongEncryptionDataSpace')); return {
  Version: junta(lp('Microsoft.Container.DataSpaces'), V1), DataSpaceMap: junta(le32(8), le32(1), le32(ref.length + 4), ref), DataSpaceInfo: { StrongEncryptionDataSpace: junta(le32(8), le32(1), lp('StrongEncryptionTransform')) },
  TransformInfo: { StrongEncryptionTransform: { '\u0006Primary': junta(le32(0x58), le32(1), lp('{FF9A3F03-56EF-4613-BDD5-5A41C1D07246}'), lp('Microsoft.Container.EncryptionTransform'), V1, le32(0), le32(0), le32(0), le32(4)) } } }; };

/** Fecha com a senha → os bytes para baixar com o mesmo nome (.docx, .xlsx...). */
export async function fecharCofre(bytes, senha, aoAndar = () => {}) {
  const A = 'SHA-512', salS = sorte(16), salD = sorte(16), sec = sorte(32), h = await base(A, salS, senha, 100000), chave = async (bk) => chaveAes((await resumo(A, junta(h, bk))).slice(0, 32)), vi = sorte(16), k = await chaveAes(sec);
  const cVi = await fecha(await chave(VER_IN), salS, vi), cVv = await fecha(await chave(VER_VAL), salS, sha512(vi)), cK = await fecha(await chave(CHAVE), salS, sec);
  const n = Math.ceil(bytes.length / 16) * 16, pac = new Uint8Array(8 + n); new DataView(pac.buffer).setUint32(0, bytes.length, true);
  for (let i = 0, s = 0; i < bytes.length; i += P, s++) { pac.set(await fecha(k, sha512(junta(salD, le32(s))).slice(0, 16), bytes.slice(i, Math.min(bytes.length, i + P))), 8 + i); if (s % 500 === 499) aoAndar((i + P) / bytes.length); }
  const hk = sorte(64), hm = new Uint8Array(await sub().sign('HMAC', await sub().importKey('raw', hk, { name: 'HMAC', hash: A }, false, ['sign']), pac)), cHk = await fecha(k, sha512(junta(salD, HM_K)).slice(0, 16), hk), cHv = await fecha(k, sha512(junta(salD, HM_V)).slice(0, 16), hm);
  const al = 'saltSize="16" blockSize="16" keyBits="256" hashSize="64" cipherAlgorithm="AES" cipherChaining="ChainingModeCBC" hashAlgorithm="SHA512"';
  const xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\r\n<encryption xmlns="http://schemas.microsoft.com/office/2006/encryption" xmlns:p="http://schemas.microsoft.com/office/2006/keyEncryptor/password" xmlns:c="http://schemas.microsoft.com/office/2006/keyEncryptor/certificate"><keyData ${al} saltValue="${b64(salD)}"/><dataIntegrity encryptedHmacKey="${b64(cHk)}" encryptedHmacValue="${b64(cHv)}"/><keyEncryptors><keyEncryptor uri="http://schemas.microsoft.com/office/2006/keyEncryptor/password"><p:encryptedKey spinCount="100000" ${al} saltValue="${b64(salS)}" encryptedVerifierHashInput="${b64(cVi)}" encryptedVerifierHashValue="${b64(cVv)}" encryptedKeyValue="${b64(cK)}"/></keyEncryptor></keyEncryptors></encryption>`;
  return gravarOle({ '\u0006DataSpaces': ESPACOS(), EncryptionInfo: junta(new Uint8Array([4, 0, 4, 0, 0x40, 0, 0, 0]), new TextEncoder().encode(xml)), EncryptedPackage: pac });
}
