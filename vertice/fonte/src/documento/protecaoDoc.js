/* Vértice Docs · Documento (v0.6.141, 0.7.4b): Restringir Edição e Proteger Documento, como no Word.
   A proteção mora em word/settings.xml: <w:documentProtection w:edit="readOnly | comments | forms" w:enforcement="1" .../>.
   A senha é opcional e vai embaralhada como o Word 2010 em diante faz: o "hash antigo" do Word (16 + 16 bits, ECMA-376 parte 4),
   com os bytes invertidos e escrito em hexadecimal, passa 100.000 vezes pelo SHA-512 com um sal aleatório; ficam no arquivo só o
   sal e o resultado (w:salt, w:hash), nunca a senha. A senha não é guardada no app nem no projeto. */

export const EDICOES = { readOnly: 'Sem alterações (Somente leitura)', comments: 'Comentários', forms: 'Preenchendo formulários' };
const INICIAL = [0xE1F0, 0x1D0F, 0xCC9C, 0x84C0, 0x110C, 0x0E10, 0xF1CE, 0x313E, 0x1872, 0xE139, 0xD40F, 0x84F9, 0x280C, 0xA96A, 0x4EC3];
const MATRIZ = [
  [0xAEFC, 0x4DD9, 0x9BB2, 0x2745, 0x4E8A, 0x9D14, 0x2A09], [0x7B61, 0xF6C2, 0xFDA5, 0xEB6B, 0xC6F7, 0x9DCF, 0x2BBF], [0x4563, 0x8AC6, 0x05AD, 0x0B5A, 0x16B4, 0x2D68, 0x5AD0],
  [0x0375, 0x06EA, 0x0DD4, 0x1BA8, 0x3750, 0x6EA0, 0xDD40], [0xD849, 0xA0B3, 0x5147, 0xA28E, 0x553D, 0xAA7A, 0x44D5], [0x6F45, 0xDE8A, 0xAD35, 0x4A4B, 0x9496, 0x390D, 0x721A],
  [0xEB23, 0xC667, 0x9CEF, 0x29FF, 0x53FE, 0xA7FC, 0x5FD9], [0x47D3, 0x8FA6, 0x0F6D, 0x1EDA, 0x3DB4, 0x7B68, 0xF6D0], [0xB861, 0x60E3, 0xC1C6, 0x93AD, 0x377B, 0x6EF6, 0xDDEC],
  [0x45A0, 0x8B40, 0x06A1, 0x0D42, 0x1A84, 0x3508, 0x6A10], [0xAA51, 0x4483, 0x8906, 0x022D, 0x045A, 0x08B4, 0x1168], [0x76B4, 0xED68, 0xCAF1, 0x85C3, 0x1BA7, 0x374E, 0x6E9C],
  [0x3730, 0x6E60, 0xDCC0, 0xA9A1, 0x4363, 0x86C6, 0x1DAD], [0x3331, 0x6662, 0xCCC4, 0x89A9, 0x0373, 0x06E6, 0x0DCC], [0x1021, 0x2042, 0x4084, 0x8108, 0x1231, 0x2462, 0x48C4],
];
/** os bytes da senha como o Word usa (até 15 letras; de cada letra, o byte baixo, ou o alto se o baixo for zero) */
const bytesAnsi = (s) => [...String(s).slice(0, 15)].map((c) => { const n = c.charCodeAt(0); return (n & 0xff) || ((n >>> 8) & 0xff); });
/** o hash antigo do Word (32 bits): palavra alta pela matriz, palavra baixa pelo "verificador" */
export function hashAntigo(senha) {
  const b = bytesAnsi(senha);
  if (!b.length) return 0;
  let alta = INICIAL[b.length - 1];
  b.forEach((ch, i) => { const linha = 15 - b.length + i; for (let bit = 0; bit < 7; bit++) if (ch & (1 << bit)) alta ^= MATRIZ[linha][bit]; });
  let v = 0;
  const gira = (x) => (((x & 0x4000) ? 1 : 0) | ((x << 1) & 0x7fff));
  for (let i = b.length - 1; i >= 0; i--) { v = gira(v); v ^= b[i]; }
  v = gira(v); v ^= b.length; v ^= 0xCE4B;
  return ((alta << 16) | (v & 0xffff)) >>> 0;
}
/** o hash antigo com os bytes invertidos, em hexadecimal maiúsculo (Word: "Example" = 64CEED7E vira "7EEDCE64") */
export const hexInvertido = (h) => [0, 8, 16, 24].map((s) => ((h >>> s) & 0xff).toString(16).toUpperCase().padStart(2, '0')).join('');

const sub = () => globalThis.crypto && globalThis.crypto.subtle;
const utf16le = (s) => { const u = new Uint8Array(s.length * 2); for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); u[2 * i] = c & 0xff; u[2 * i + 1] = c >>> 8; } return u; };
const b64 = (u) => { let s = ''; for (const x of u) s += String.fromCharCode(x); return btoa(s); };
const deB64 = (t) => Uint8Array.from(atob(t), (c) => c.charCodeAt(0));
/** o resultado do Word: SHA-512(sal + senha em UTF-16), depois spin vezes SHA-512(resultado + número da volta em 4 bytes) */
export async function embaralhar(senha, sal, spin = 100000) {
  const S = sub();
  if (!S) throw new Error('Este navegador não tem como embaralhar a senha.');
  const hex = utf16le(hexInvertido(hashAntigo(senha))); /* o hash antigo, invertido, em hexadecimal: 8 letras = 16 bytes em UTF-16 */
  const ini = new Uint8Array(sal.length + hex.length); ini.set(sal); ini.set(hex, sal.length);
  let h = new Uint8Array(await S.digest('SHA-512', ini));
  const buf = new Uint8Array(h.length + 4);
  for (let i = 0; i < spin; i++) {
    buf.set(h); buf[64] = i & 0xff; buf[65] = (i >>> 8) & 0xff; buf[66] = (i >>> 16) & 0xff; buf[67] = (i >>> 24) & 0xff;
    h = new Uint8Array(await S.digest('SHA-512', buf));
  }
  return h;
}

/* ---------- settings.xml ---------- */
const DEPOIS = ['w:autoFormatOverride', 'w:styleLockTheme', 'w:styleLockQFSet', 'w:defaultTabStop', 'w:autoHyphenation', 'w:consecutiveHyphenLimit', 'w:hyphenationZone', 'w:doNotHyphenateCaps', 'w:showEnvelope', 'w:summaryLength', 'w:clickAndTypeStyle', 'w:defaultTableStyle', 'w:evenAndOddHeaders', 'w:bookFoldRevPrinting', 'w:bookFoldPrinting', 'w:bookFoldPrintingSheets', 'w:drawingGridHorizontalSpacing', 'w:drawingGridVerticalSpacing', 'w:displayHorizontalDrawingGridEvery', 'w:displayVerticalDrawingGridEvery', 'w:doNotUseMarginsForDrawingGridOrigin', 'w:drawingGridHorizontalOrigin', 'w:drawingGridVerticalOrigin', 'w:doNotShadeFormData', 'w:noPunctuationKerning', 'w:characterSpacingControl', 'w:printTwoOnOne', 'w:strictFirstAndLastChars', 'w:noLineBreaksAfter', 'w:noLineBreaksBefore', 'w:savePreviewPicture', 'w:doNotValidateAgainstSchema', 'w:saveInvalidXml', 'w:ignoreMixedContent', 'w:alwaysShowPlaceholderText', 'w:doNotDemarcateInvalidXml', 'w:saveXmlDataOnly', 'w:useXSLTWhenSaving', 'w:saveThroughXslt', 'w:showXMLTags', 'w:alwaysMergeEmptyNamespace', 'w:updateFields', 'w:hdrShapeDefaults', 'w:footnotePr', 'w:endnotePr', 'w:compat', 'w:docVars', 'w:rsids', 'm:mathPr', 'w:attachedSchema', 'w:themeFontLang', 'w:clrSchemeMapping', 'w:doNotIncludeSubdocsInStats', 'w:doNotAutoCompressPictures', 'w:forceUpgrade', 'w:captions', 'w:readModeInkLockDown', 'w:smartTagType', 'sl:schemaLibrary', 'w:shapeDefaults', 'w:doNotEmbedSmartTags', 'w:decimalSymbol', 'w:listSeparator'];
const RE_PROT = /<w:documentProtection\b[^>]*\/>|<w:documentProtection\b[^>]*>[\s\S]*?<\/w:documentProtection>/;
const at = (t, a) => (new RegExp(`\\b${a}="([^"]*)"`).exec(t) || [])[1] || '';
/** a proteção do documento: { edit, ligada, temSenha, hash, salt, spin, sid } */
export function lerProtecao(settings) {
  const m = RE_PROT.exec(settings || '');
  if (!m) return { edit: 'none', ligada: false, temSenha: false };
  const t = m[0], edit = at(t, 'w:edit') || 'none', ligada = /^(1|true|on)$/.test(at(t, 'w:enforcement'));
  const hash = at(t, 'w:hash') || at(t, 'w:hashValue'), salt = at(t, 'w:salt') || at(t, 'w:saltValue');
  return { edit, ligada: ligada && edit !== 'none', temSenha: !!hash, hash, salt, spin: Number(at(t, 'w:cryptSpinCount') || at(t, 'w:spinCount') || 100000), sid: at(t, 'w:cryptAlgorithmSid') || (/SHA-512/i.test(at(t, 'w:algorithmName')) ? '14' : ''), moderno: !!at(t, 'w:hashValue') };
}
/** põe (ou tira, com edit null) a proteção no settings.xml, no lugar que o Word pede */
export function comProtecao(settings, p) {
  let s = settings || '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"></w:settings>';
  s = s.replace(RE_PROT, '');
  if (!p || !p.edit) return s;
  const senha = p.hash ? ` w:cryptProviderType="rsaAES" w:cryptAlgorithmClass="hash" w:cryptAlgorithmType="typeAny" w:cryptAlgorithmSid="14" w:cryptSpinCount="${p.spin || 100000}" w:hash="${p.hash}" w:salt="${p.salt}"` : '';
  const tag = `<w:documentProtection w:edit="${p.edit}"${p.edit === 'forms' ? ' w:formatting="1"' : ''} w:enforcement="1"${senha}/>`;
  let pos = -1;
  for (const n of DEPOIS) { const k = s.search(new RegExp(`<${n}[\\s/>]`)); if (k >= 0 && (pos < 0 || k < pos)) pos = k; }
  if (pos < 0) pos = s.lastIndexOf('</w:settings>');
  return s.slice(0, pos) + tag + s.slice(pos);
}
/** a proteção nova, com a senha embaralhada (senha vazia: sem senha) */
export async function protecaoNova(edit, senha) {
  if (!EDICOES[edit]) throw new Error('Tipo de edição desconhecido.');
  if (!senha) return { edit };
  const sal = new Uint8Array(16); globalThis.crypto.getRandomValues(sal);
  const h = await embaralhar(senha, sal, 100000);
  return { edit, hash: b64(h), salt: b64(sal), spin: 100000 };
}
/** a senha confere com a do arquivo? (Word 2010 em diante; o arquivo com outro jeito de embaralhar avisa) */
export async function senhaConfere(prot, senha) {
  if (!prot.temSenha) return true;
  if (prot.sid && prot.sid !== '14') throw new Error('Esta proteção usa um embaralhamento antigo do Word que o Vértice não confere. Pare a proteção no Word.');
  const h = await embaralhar(senha, deB64(prot.salt), prot.spin || 100000);
  return b64(h) === prot.hash;
}
/** o que se pode fazer: 'tudo' (sem proteção), 'campos' (só preencher os controles), 'nada' (só leitura e comentários) */
export const modoDe = (prot) => (!prot || !prot.ligada ? 'tudo' : prot.edit === 'forms' ? 'campos' : 'nada');
