/* Vértice Docs · Planilha (v0.6.265): o pacote do Excel com o XML de outros programas arrumado na leitura.
   O leitor procura <c>, <row>, <si>... como o Excel escreve. Programas em .NET (Open XML SDK, ClosedXML) e em Python gravam <x:c> ou
   <ns0:c>, aspas simples, o formato strict ou UTF-16: tudo válido, e a planilha abria sem nenhuma célula. Cada peça é olhada só no
   começo (a pequena, inteira); a que já está no jeito do Excel segue por onde sempre foi. Sem tela. */
import { semMedidas, semStrict, semEstranha, semCdata, textoDe, comPrefixos } from '../../nucleo/xmlArrumado.js';
const S = 'http://schemas.openxmlformats.org/', M = 'http://schemas.microsoft.com/office/';
const COSTUME = new Map([['spreadsheetml/2006/main', ''], ['package/2006/relationships', ''], ['package/2006/content-types', ''], ['officeDocument/2006/relationships', 'r'], ['markup-compatibility/2006', 'mc'], ['drawingml/2006/main', 'a'], ['drawingml/2006/spreadsheetDrawing', 'xdr'], ['drawingml/2006/chart', 'c'], ['drawingml/2006/chartDrawing', 'cdr']].map(([k, v]) => [S + k, v])
  .concat([['spreadsheetml/2009/9/main', 'x14'], ['spreadsheetml/2009/9/ac', 'x14ac'], ['spreadsheetml/2010/11/main', 'x15'], ['excel/2006/main', 'xm'], ['drawing/2014/chartex', 'cx'], ['drawing/2010/main', 'a14'], ['drawing/2010/slicer', 'sle'], ['drawing/2012/timeslicer', 'tsle'], ['drawing/2012/chart', 'c15'], ['spreadsheetml/2017/richdata', ''], ['spreadsheetml/2017/richdata2', ''], ['spreadsheetml/2017/dynamicarray', 'xda'], ['spreadsheetml/2018/threadedcomments', '']].map(([k, v]) => [M + k, v]), [['urn:schemas-microsoft-com:vml', 'v'], ['urn:schemas-microsoft-com:office:office', 'o'], ['urn:schemas-microsoft-com:office:excel', 'x']]));
const CABECA = 8192, INTEIRA = 200000, RE_ESTR = /<\/?[A-Za-z_][^<>]*?(?:\s>|\s=|=\s|='|\s\s|[\n\r\t])/;

export const arrumarXmlExcel = (t) => { const r = comPrefixos(semEstranha(semCdata(t.includes('purl.oclc.org/ooxml') ? semStrict(t) : t)), COSTUME); return t.includes('purl.oclc.org/ooxml') ? semMedidas(r) : r; };
function precisa(t) {
  if (t.includes('purl.oclc.org/ooxml') || t.includes('<![CDATA[') || RE_ESTR.test(t.replace(/^\uFEFF?<\?xml[^>]*>/, ''))) return true;
  const r = /<([\w.-]+):\w+[^<>]*>/.exec(t), primeira = /<[A-Za-z_][^<>]*>/.exec(t); if (!r || !primeira || r.index !== primeira.index) return false; /* a etiqueta de fora sem prefixo: o leitor já entende, e o gráfico do openpyxl volta igual */
  const u = new RegExp(`\\sxmlns:${r[1].replace(/\./g, '\\.')}="([^"]+)"`).exec(r[0]), c = u ? COSTUME.get(u[1]) : undefined; if (c !== undefined && c !== r[1]) return true;
  return false;
}

export function zipDoExcel(zip) {
  const vistas = new Map(); /* nome → Promise(bytes arrumados ou null) */
  const olhar = async (nome) => {
    if (!/\.(xml|rels|vml)$/i.test(nome) || /^\/?(customXml|docProps)\//i.test(nome)) return null;
    const f = zip.fluxo(nome); if (!f) return null; const inteira = zip.tamanho(nome) <= INTEIRA; let cab;
    if (inteira) cab = new Uint8Array(await new Response(f).arrayBuffer());
    else { const l = f.getReader(), ps = []; let q = 0; while (q < CABECA) { const { value, done } = await l.read(); if (done) break; ps.push(value); q += value.length; } l.cancel().catch(() => {}); cab = new Uint8Array(q); let k = 0; for (const x of ps) { cab.set(x, k); k += x.length; } }
    const outro = cab[0] >= 0xfe; if (!outro && !precisa(new TextDecoder().decode(cab))) return null;
    const t = textoDe(inteira ? cab : await zip.bytes(nome)), n = arrumarXmlExcel(t); return n === t && !outro ? null : new TextEncoder().encode(n);
  };
  const ver = (nome) => { const k = nome.replace(/^\//, '').toLowerCase(); if (!vistas.has(k)) vistas.set(k, olhar(nome).catch(() => null)); return vistas.get(k); };
  return {
    ...zip,
    fluxo: (nome) => zip.fluxo(nome),
    async bytes(nome) { return (await ver(nome)) || zip.bytes(nome); },
    async texto(nome) { const b = await ver(nome); return b ? new TextDecoder().decode(b) : zip.texto(nome); },
    async pedacos(nome, cb) { const b = await ver(nome); if (!b) return zip.pedacos(nome, cb); const t = new TextDecoder().decode(b); for (let i = 0; i < t.length; i += 65536) await cb(t.slice(i, i + 65536)); return true; },
  };
}
