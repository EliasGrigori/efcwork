/* v0.6.265: reescreve um .xlsx nosso como outros programas gravam, para os testes. modo: 'x' (<x:c>, o Open XML SDK e o ClosedXML), 'aspas',
   'utf16', 'barra' (nomes com barra invertida e minúsculos, .NET antigo), 'strict'. */
import { lerZip, criarZip } from '../../src/planilha/xlsx/zip.js';
const MAIN = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
export async function deOutroJeito(bytes, modo) {
  const z = lerZip(bytes), saida = []; const enc = new TextEncoder();
  for (const nome of z.nomes) {
    if (!/\.(xml|rels)$/i.test(nome)) { saida.push({ nome, dados: await z.bytes(nome) }); continue; }
    let t = await z.texto(nome), n = nome, dados = null;
    if (modo === 'x' && t.includes(`xmlns="${MAIN}"`)) t = t.replace(`xmlns="${MAIN}"`, `xmlns:x="${MAIN}"`).replace(/<(\/?)([A-Za-z_][\w.-]*)(?=[\s/>])/g, '<$1x:$2');
    if (modo === 'aspas') t = t.replace(/<[A-Za-z][^<>]*>/g, (m) => m.replace(/="([^"']*)"/g, "='$1'").replace(/\/>$/, ' />'));
    if (modo === 'strict') t = t.replaceAll('http://schemas.openxmlformats.org/spreadsheetml/2006/main', 'http://purl.oclc.org/ooxml/spreadsheetml/main').replaceAll('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'http://purl.oclc.org/ooxml/officeDocument/relationships');
    if (modo === 'barra') n = nome.replace(/\//g, '\\').toLowerCase();
    if (modo === 'utf16') { const s = '\uFEFF' + t.replace(/encoding="UTF-8"/i, 'encoding="UTF-16"'); dados = new Uint8Array(s.length * 2); for (let i = 0; i < s.length; i++) { dados[i * 2] = s.charCodeAt(i) & 255; dados[i * 2 + 1] = s.charCodeAt(i) >> 8; } }
    saida.push({ nome: n, dados: dados || enc.encode(t) });
  }
  return criarZip(saida);
}
