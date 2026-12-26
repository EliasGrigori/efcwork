/* Vértice Docs (v0.6.265): o XML dos arquivos do Office escrito por outros programas, posto no jeito do Word e do Excel. Saiu do
   documento/docx/arrumarPacote.js (v0.6.263) para servir também à Planilha. Sem tela. */
const S = 'http://schemas.openxmlformats.org/';

/** o formato "strict" (ISO) com os endereços do Word de sempre */
const HIFEN = { extendedProperties: 'extended-properties', customProperties: 'custom-properties' };
export const semStrict = (t) => t.replace(/http:\/\/purl\.oclc\.org\/ooxml\/(\w+)\/(\w+)(\/\w+)?/g, (m, a, b, c) => S + a + '/2006/' + (HIFEN[b] || b) + (c ? '/' + (HIFEN[c.slice(1)] || c.slice(1)) : '')).replace(/(<w:document\b[^>]*?)\s+w:conformance="strict"/, '$1');

/** as etiquetas escritas como o Word escreve */
const RE_ATR = /\s+([\w:.-]+)\s*=\s*("[^"]*"|'[^']*')/g;
const etiqueta = (t) => t.replace(RE_ATR, (m, n, v) => ' ' + n + '=' + (v[0] === "'" ? '"' + v.slice(1, -1).replace(/"/g, '&quot;') + '"' : v)).replace(/\s+(\/?>)$/, '$1');
export const RE_ESTRANHA = /<\/?[A-Za-z_][^<>]*?(?:\s\/?>|\s=|=\s|='|\s\s|[\n\r\t])/;
export const semEstranha = (t) => (RE_ESTRANHA.test(t) ? t.replace(/<\/?[A-Za-z_][^<>]*>/g, etiqueta) : t);

/** <ns0:p> vira <w:p> (e a etiqueta sem prefixo, quando o namespace é o padrão da peça) */
export function comPrefixos(t, COSTUME) {
  const troca = new Map(), usa = new Map(); let padrao = null, dois = false;
  for (const m of t.matchAll(/\sxmlns(?::([\w.-]+))?="([^"]+)"/g)) { const c = COSTUME.get(m[2]), p = m[1] || ''; if (usa.has(p) && usa.get(p) !== m[2]) dois = true; usa.set(p, m[2]); if (c !== undefined && c !== p) { if (p) troca.set(p, c); else padrao = c; } }
  if (!troca.size && !padrao) return t;
  if (dois) return t; /* o mesmo prefixo com dois sentidos: não dá para trocar por nome */
  for (const [p, c] of [...troca]) if (usa.has(c) && usa.get(c) !== usa.get(p)) troca.delete(p); /* o prefixo de costume já é de outra coisa */
  const nome = (n, el) => { const i = n.indexOf(':'); if (i < 0) return el && padrao ? padrao + ':' + n : n; const c = troca.get(n.slice(0, i)); return c === undefined ? n : c ? c + n.slice(i) : n.slice(i + 1); }; /* c vazio: no Excel a etiqueta de costume não tem prefixo */
  const declarados = new Set();
  return t.replace(/<(\/?)([A-Za-z_][\w:.-]*)([^<>]*)>/g, (m, f, n, r) => {
    const el = '<' + f + nome(n, true); if (f) return el + r + '>';
    declarados.clear();
    return el + r.replace(/\s([\w:.-]+)="([^"]*)"/g, (a, k, v) => {
      if (k === 'xmlns' || k.startsWith('xmlns:')) { const p = k.slice(6), c = p ? troca.get(p) ?? p : padrao || ''; if (declarados.has(c)) return ''; declarados.add(c); return ' xmlns' + (c ? ':' + c : '') + '="' + v + '"'; }
      return ' ' + nome(k, false) + '="' + (/(?:^|:)(?:Ignorable|Requires|MustUnderstand)$/.test(k) ? v.split(/\s+/).map((x) => troca.get(x) || x).join(' ') : v) + '"';
    }) + '>';
  });
}

export const semCdata = (t) => (t.includes('<![CDATA[') ? t.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, (m, x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')) : t);
export function textoDe(u8) { /* UTF-16 também é XML válido */
  const le = u8[0] === 0xff && u8[1] === 0xfe, be = u8[0] === 0xfe && u8[1] === 0xff;
  return le || be ? new TextDecoder(le ? 'utf-16le' : 'utf-16be').decode(u8).replace(/^(<\?xml[^>]*?encoding=)["'][^"']*["']/, '$1"UTF-8"') : new TextDecoder().decode(u8);
}

