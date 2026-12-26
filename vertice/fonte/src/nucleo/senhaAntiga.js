/* Vértice Docs v0.6.252 — abrir com a senha os outros formatos: Excel 97 a 2003 (.xls), Word 97 a 2003 (.doc) e LibreOffice/OpenOffice
   (.ods). O resultado é o mesmo arquivo, sem a senha, para o leitor de sempre. A senha nunca é guardada. Sem tela.
   .xls e .doc: RC4 de 40 bits (97), RC4 CryptoAPI (2002 em diante) e, no .xls, a troca de letras do Excel 95 ([MS-OFFCRYPTO], [MS-XLS], [MS-DOC]).
   .ods: AES-256 (LibreOffice 3.5 em diante), Blowfish (OpenOffice e LibreOffice antigos) e AES-GCM com Argon2id (LibreOffice novo) ([ODF 1.3], parte 2). */
import { gravarOle } from './ole.js';
import { md5, sha1, rc4, abrirBlowfish, argon2id } from './cifrasAntigas.js';
import { SenhaErrada, temCofre, abrirCofre } from './cofre.js';
import { ehOle, lerOle } from '../planilha/xlsx/xls.js';
import { lerZip, criarZip } from '../planilha/xlsx/zip.js';
import { tarefa } from './tarefa.js';

const NAO = (de) => new Error(`Este arquivo usa um tipo de senha que o Vértice não abre. Tire a senha no ${de} e abra de novo.`);
const junta = (...l) => { const o = new Uint8Array(l.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of l) { o.set(x, i); i += x.length; } return o; };
const le32 = (n) => new Uint8Array([n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255]), igual = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const u16 = (t) => { const b = new Uint8Array(t.length * 2); for (let i = 0; i < t.length; i++) { b[i * 2] = t.charCodeAt(i) & 255; b[i * 2 + 1] = t.charCodeAt(i) >> 8; } return b; };
const dv = (b) => new DataView(b.buffer, b.byteOffset, b.byteLength);

/** Cabeçalho de senha do Office 97 a 2003 (a partir da versão) → chave(bloco), já conferida. Senha errada: SenhaErrada. */
function chaveOffice(b, senha, de) {
  const v = dv(b), maior = v.getUint16(0, true), menor = v.getUint16(2, true), pw = u16(senha.slice(0, 255)); let chave, ver, hash, conta;
  if (maior === 1 && menor === 1) {
    const sal = b.slice(4, 20), h = md5(pw).slice(0, 5), um = junta(h, sal), h1 = md5(junta(...Array(16).fill(um))).slice(0, 5); chave = (k) => md5(junta(h1, le32(k))); ver = b.slice(20, 36); hash = b.slice(36, 52); conta = md5;
  } else if (maior >= 2 && maior <= 4 && menor === 2) {
    const nH = v.getUint32(8, true), alg = v.getUint32(20, true), bits = v.getUint32(28, true) || 40; if (alg !== 0x6801 && alg !== 0) throw NAO(de); /* só RC4: o AES não existe nestes formatos */
    let p = 12 + nH; const nS = v.getUint32(p, true), sal = b.slice(p + 4, p + 4 + nS); p += 4 + nS; const h0 = sha1(junta(sal, pw)); chave = (k) => { const h = sha1(junta(h0, le32(k))); if (bits !== 40) return h.slice(0, bits / 8); const c = new Uint8Array(16); c.set(h.subarray(0, 5)); return c; };
    ver = b.slice(p, p + 16); hash = b.slice(p + 20, p + 40); conta = sha1;
  } else throw NAO(de);
  const r = rc4(chave(0)), x = r(ver); if (!igual(conta(x), r(hash))) throw new SenhaErrada('Senha errada.');
  return chave;
}
/** tudo aberto, com a chave trocada a cada bloco */
const abrirBlocos = (b, chave, bloco) => { const o = new Uint8Array(b.length); for (let i = 0, k = 0; i < b.length; i += bloco, k++) o.set(rc4(chave(k))(b.subarray(i, i + bloco)), i); return o; };
/** a mesma pasta OLE com algumas partes trocadas (as subpastas, como macros, não vão: já não eram lidas) */
const outraPasta = (ole, novas) => { const o = {}; for (const n of ['Workbook', 'Book', 'WordDocument', '0Table', '1Table', 'Data', '\u0005SummaryInformation']) { const p = novas[n] || ole.parte(n); if (p) o[n] = p; } return gravarOle(o); };

/* ---------- .xls ---------- */
const LIVRES = new Set([0x809, 0x2f, 0x194, 0x195, 0xe1, 0x196, 0x138]); /* registros que o Excel nunca fecha */
const filePass = (b) => { const v = dv(b); for (let p = 0; p + 4 <= b.length;) { const id = v.getUint16(p, true), n = v.getUint16(p + 2, true); if (id === 0x2f) return { p, n }; if (id === 0x0a) return null; p += 4 + n; } return null; };
/* a troca de letras (XOR) do Excel 95: a tabela e os números iniciais são da especificação */
const CI = [0xe1f0, 0x1d0f, 0xcc9c, 0x84c0, 0x110c, 0x0e10, 0xf1ce, 0x313e, 0x1872, 0xe139, 0xd40f, 0x84f9, 0x280c, 0xa96a, 0x4ec3], PAD = [0xbb, 0xff, 0xff, 0xba, 0xff, 0xff, 0xb9, 0x80, 0x00, 0xbe, 0x0f, 0x00, 0xbf, 0x0f, 0x00];
const MX = 'aefc4dd99bb227454e8a9d142a097b61f6c2fda5eb6bc6f79dcf2bbf45638ac605ad0b5a16b42d685ad0037506ea0dd41ba837506ea0dd40d849a0b35147a28e553daa7a44d56f45de8aad354a4b9496390d721aeb23c6679cef29ff53fea7fc5fd947d38fa60f6d1eda3db47b68f6d0b86160e3c1c693ad377b6ef6ddec45a08b4006a10d421a8435086a10aa5144838906022d045a08b4116876b4ed68caf185c31ba7374e6e9c37306e60dcc0a9a1436386c61dad33316662ccc489a9037306e60dcc10212042408481081231246248c4'.match(/.{4}/g).map((x) => parseInt(x, 16));
function tabelaXor(senha, verif) {
  const s = [...senha.slice(0, 15)].map((c) => c.charCodeAt(0) & 255); let v = 0; for (const c of [s.length, ...s].reverse()) v = (((v >> 14) & 1) | ((v << 1) & 0x7fff)) ^ c; if (!s.length || (v ^ 0xce4b) !== verif) throw new SenhaErrada('Senha errada.');
  let k = CI[s.length - 1], e = 104; for (const c0 of s.slice().reverse()) { let c = c0; for (let i = 0; i < 7; i++) { if (c & 0x40) k ^= MX[e]; c = (c << 1) & 255; e--; } }
  const ror = (x) => ((x >> 1) | (x << 7)) & 255, a = new Uint8Array(16), alto = k >> 8, baixo = k & 255; for (let i = 0; i < 16; i++) a[i] = ror((i < s.length ? s[i] : PAD[i - s.length]) ^ (i & 1 ? alto : baixo)); return a;
}
export function abrirXls(bytes, senha) {
  const ole = lerOle(bytes), nome = ole.parte('Workbook') ? 'Workbook' : 'Book', b = ole.parte(nome), f = b && filePass(b); if (!f) return bytes; const v = dv(b), velho = v.getUint16(4, true) < 0x600 /* v0.6.272: no Excel 95 só existe a troca de letras, sem o campo do tipo */, tipo = velho ? 0 : v.getUint16(f.p + 4, true), cab = b.slice(f.p + (velho ? 4 : 6), f.p + 4 + f.n), out = b.slice();
  const xor = tipo === 0 ? tabelaXor(senha, dv(cab).getUint16(2, true)) : null, chave = xor ? null : chaveOffice(cab, senha, 'Excel'), claro = xor ? null : abrirBlocos(b, chave, 1024);
  for (let p = 0; p + 4 <= b.length;) {
    const id = v.getUint16(p, true), n = Math.min(v.getUint16(p + 2, true), b.length - p - 4), i = p + 4;
    if (id === 0x2f) { out[p] = 0xc1; out[p + 1] = 0; out.fill(0, i, i + n); } /* vira um registro vazio que o leitor pula */
    else if (!LIVRES.has(id)) { const pula = id === 0x85 ? 4 : 0; /* onde a aba começa fica sempre aberto */ if (xor) for (let q = pula; q < n; q++) { const x = b[i + q] ^ xor[(i + q + n) & 15]; out[i + q] = ((x >> 5) | (x << 3)) & 255; } else out.set(claro.subarray(i + pula, i + n), i + pula); }
    p = i + n;
  }
  return outraPasta(ole, { [nome]: out });
}
/** O Excel antigo fecha com esta senha fixa a pasta que só está protegida (sem senha para abrir): abre sozinho. null = tem senha de verdade */
export function abrirXlsSemPerguntar(bytes) { try { return abrirXls(bytes, 'VelvetSweatshop'); } catch { return null; } }

/* ---------- .doc ---------- */
const docFechado = (d) => d && d.length > 32 && (d[11] & 1) === 1;
export function abrirDoc(bytes, senha) {
  const ole = lerOle(bytes), d = ole.parte('WordDocument'); if (!docFechado(d)) return bytes; if (d[11] & 0x80) throw NAO('Word'); /* a troca de letras do Word 95 */
  const nT = d[11] & 2 ? '1Table' : '0Table', t = ole.parte(nT); if (!t) throw new Error('O arquivo do Word está incompleto.');
  const chave = chaveOffice(t.slice(0, dv(d).getUint32(14, true) || 512), senha, 'Word'), a = abrirBlocos(d, chave, 512), dados = ole.parte('Data'); a.set(d.subarray(0, 68)); a[11] &= ~0x81; a.fill(0, 14, 18);
  return outraPasta(ole, { WordDocument: a, [nT]: abrirBlocos(t, chave, 512), ...(dados ? { Data: abrirBlocos(dados, chave, 512) } : {}) });
}

/* ---------- .ods ---------- */
const sub = () => { const s = globalThis.crypto && globalThis.crypto.subtle; if (!s) throw new Error('Este navegador não tem o cofre de senhas (só em endereço seguro, https).'); return s; };
const deB64 = (t) => Uint8Array.from(atob(t || ''), (c) => c.charCodeAt(0)), atr = (t, n) => (new RegExp(`\\b[\\w-]+:${n}="([^"]*)"`).exec(t) || [])[1] || '';
const semNo = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const inflar = async (b) => new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
const fechadasDe = (man) => [...man.matchAll(/<manifest:file-entry\b([^>]*[^/])>([\s\S]*?)<\/manifest:file-entry>/g)].filter((x) => /encryption-data/.test(x[2])).map((x) => ({ nome: semNo(atr(x[1], 'full-path')), tam: +atr(x[1], 'size'), x: x[2] }));
async function manifesto(z) { return z.tem('META-INF/manifest.xml') ? new TextDecoder().decode(await z.bytes('META-INF/manifest.xml')) : ''; }
export async function abrirOds(bytes, senha) {
  const z = lerZip(bytes), man = await manifesto(z), lista = fechadasDe(man); if (!lista.length) return bytes;
  const chaves = new Map(), pw = new TextEncoder().encode(senha), abertas = new Map(); let conferido = false;
  const chaveDe = async (x) => {
    const ini = (/<manifest:start-key-generation\b([^>]*)/.exec(x) || [])[1], der = (/<manifest:key-derivation\b([^>]*)/.exec(x) || [])[1] || '', sal = atr(der, 'salt'), n = +atr(der, 'key-size') || 16, nome = atr(der, 'key-derivation-name'), id = [ini, der].join(); if (chaves.has(id)) return chaves.get(id);
    const h = /sha256/i.test(ini || '') ? new Uint8Array(await sub().digest('SHA-256', pw)) : sha1(pw); let k;
    if (/argon2id/i.test(nome)) k = await new Promise((ok, ruim) => { tarefa(argon2id(h, deB64(sal), { voltas: +atr(der, 'argon2-iterations'), memoria: +atr(der, 'argon2-memory'), faixas: +atr(der, 'argon2-lanes'), tam: n }), (r, e) => (e ? ruim(e) : ok(r)), 30); });
    else if (!nome || /pbkdf2/i.test(nome)) k = new Uint8Array(await sub().deriveBits({ name: 'PBKDF2', hash: 'SHA-1', salt: deB64(sal), iterations: +atr(der, 'iteration-count') || 1024 }, await sub().importKey('raw', h, 'PBKDF2', false, ['deriveBits']), n * 8)); else throw NAO('LibreOffice');
    chaves.set(id, k); return k;
  };
  for (const e of lista) {
    if (!z.tem(e.nome)) continue; const b = await z.bytes(e.nome), alg = (/<manifest:algorithm\b([^>]*)/.exec(e.x) || [])[1] || '', nome = atr(alg, 'algorithm-name'), iv = deB64(atr(alg, 'initialisation-vector')), k = await chaveDe(e.x); let c;
    if (/gcm/i.test(nome)) { try { c = new Uint8Array(await sub().decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, await sub().importKey('raw', k, 'AES-GCM', false, ['decrypt']), b.slice(12))); } catch { throw new SenhaErrada('Senha errada.'); } conferido = true; }
    else if (/aes(128|192|256)-cbc/i.test(nome)) { /* o enchimento do LibreOffice não é o do navegador: um bloco a mais no fim resolve, e a última letra diz quanto cortar */
      const ch = await sub().importKey('raw', k, 'AES-CBC', false, ['encrypt', 'decrypt']), fim = new Uint8Array(await sub().encrypt({ name: 'AES-CBC', iv: b.length ? b.slice(-16) : iv }, ch, new Uint8Array(0))).slice(0, 16); c = new Uint8Array(await sub().decrypt({ name: 'AES-CBC', iv }, ch, junta(b, fim))); const p = c[c.length - 1]; if (p >= 1 && p <= 16) c = c.slice(0, c.length - p);
    } else if (/blowfish/i.test(nome)) c = abrirBlowfish(k, iv, b); else throw NAO('LibreOffice');
    const soma = atr(e.x, 'checksum'), tipo = atr(e.x, 'checksum-type'); if (soma && !/gcm/i.test(nome)) { const p = /1k/i.test(tipo) ? c.slice(0, 1024) : c, q = /sha256/i.test(tipo) ? new Uint8Array(await sub().digest('SHA-256', p)) : sha1(p); if (!igual(q, deB64(soma))) { if (!conferido) throw new SenhaErrada('Senha errada.'); } else conferido = true; }
    try { abertas.set(e.nome, await inflar(c)); } catch { if (!conferido) throw new SenhaErrada('Senha errada.'); throw new Error('O arquivo está quebrado.'); }
  }
  if (abertas.has('encrypted-package')) return abertas.get('encrypted-package'); /* o LibreOffice novo fecha o arquivo inteiro numa parte só */
  const partes = []; for (const n of z.nomes) if (!n.endsWith('/')) partes.push({ nome: n, dados: n === 'META-INF/manifest.xml' ? man.replace(/<manifest:encryption-data\b[\s\S]*?<\/manifest:encryption-data>/g, '') : abertas.get(n) || await z.bytes(n) });
  return criarZip(partes);
}

/* ---------- qualquer um ---------- */
/** O arquivo pede senha para abrir? → null | 'cofre' (Office 2007 em diante) | 'xls' | 'doc' | 'ods' */
export async function senhaDe(b) {
  if (ehOle(b)) {
    if (temCofre(b)) return 'cofre'; let ole; try { ole = lerOle(b); } catch { return null; }
    const w = ole.parte('Workbook') || ole.parte('Book'); if (w) return filePass(w) ? 'xls' : null; return docFechado(ole.parte('WordDocument')) ? 'doc' : null;
  }
  if (b[0] === 0x50 && b[1] === 0x4b) { try { const z = lerZip(b); return z.tem('META-INF/manifest.xml') && /encryption-data/.test(await manifesto(z)) ? 'ods' : null; } catch { return null; } }
  return null;
}
/** Abre com a senha → os bytes do arquivo sem ela. */
export async function abrirComSenha(b, senha) { const t = await senhaDe(b); return t === 'cofre' ? abrirCofre(b, senha) : t === 'xls' ? abrirXls(b, senha) : t === 'doc' ? abrirDoc(b, senha) : t === 'ods' ? abrirOds(b, senha) : b; }
