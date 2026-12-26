/* Vértice Docs v0.6.274 (0.8.70) — escolhe o leitor pelo que está dentro do arquivo (e não pelo nome) e devolve um .docx: .rtf, .odt (e .ott, .fodt),
   página da web (.html, .mht e o ".doc" que muitos sistemas exportam), o XML do Word (2003 e o de pacote único) e texto puro. Sem tela. */
import { textoDoArquivo } from '../../planilha/xlsx/xlsWeb.js';
const ORIGEM = { odt: 'um texto do LibreOffice', rtf: 'um arquivo .rtf', html: 'uma página da web', xml: 'um XML do Word', txt: 'um texto puro' };
const comeca = (b, s, i = 0) => { for (let k = 0; k < s.length; k++) if (b[i + k] !== s.charCodeAt(k)) return false; return true; };

/** 'odt', 'rtf', 'html', 'xml', 'pacote', 'txt' ou null (é .docx, .doc de verdade ou não dá para saber) */
export function tipoDoTexto(b, nome = '') {
  if (comeca(b, 'PK')) return /\.(?:odt|ott)$/i.test(nome) || (comeca(b, 'mimetypeapplication/vnd.oasis.opendocument.text', 30)) ? 'odt' : null; if (b[0] === 0xd0 && b[1] === 0xcf) return null;
  let i = comeca(b, '\u00ef\u00bb\u00bf') ? 3 : 0; while (i < 64 && b[i] <= 32 && b[i] > 0) i++; if (comeca(b, '{\\rt', i)) return 'rtf';
  const ini = new TextDecoder(b[0] === 0xff && b[1] === 0xfe ? 'utf-16le' : b[0] === 0xfe && b[1] === 0xff ? 'utf-16be' : 'windows-1252').decode(b.subarray(0, 6000)); if (/\0/.test(ini) || /^(?:%PDF-|\u2030PNG|\u00ff\u00d8\u00ff|GIF8|Rar!|7z\u00bc\u00af|%!PS)/.test(ini) || (/\.docx?$/i.test(nome) && /[\u0001-\u0008\u000e-\u001a]/.test(ini))) return null; /* PDF ou foto com nome de .doc: não é texto */
  if (/<office:document\b/.test(ini)) return 'odt'; if (/<pkg:package\b/.test(ini)) return 'pacote'; if (/<w:wordDocument\b/.test(ini)) return 'xml';
  if (/<(?:html|!doctype\s+html|body|head|meta|table|div|p|style|span|font|center|h[1-6])\b[^>]*>/i.test(ini) && (/\.(?:doc|html?|mht|mhtml)$/i.test(nome) || /^\s*(?:<!--[\s\S]*?-->\s*)*<(?:html|!doctype)/i.test(ini)) || /^\s*(?:mime-version:|from:[^\n]*\r?\n[\s\S]{0,600}mime-version:)/i.test(ini)) return 'html';
  return /\.(?:txt|log|md|doc|rtf)$/i.test(nome) ? 'txt' : null;
}

async function pacoteUnico(b) { /* o "Documento XML do Word" (2007 em diante): as partes do .docx num arquivo só */
  const { criarZip } = await import('../../planilha/xlsx/zip.js'), t = textoDoArquivo(b), l = [], tipos = []; for (const m of t.matchAll(/<pkg:part\b([^>]*)>([\s\S]*?)<\/pkg:part>/g)) { const nome = (/pkg:name="\/?([^"]*)"/.exec(m[1]) || [])[1], ct = (/pkg:contentType="([^"]*)"/.exec(m[1]) || [])[1]; if (!nome) continue; const x = /<pkg:xmlData[^>]*>([\s\S]*)<\/pkg:xmlData>/.exec(m[2]), q = /<pkg:binaryData[^>]*>([\s\S]*)<\/pkg:binaryData>/.exec(m[2]); l.push({ nome, dados: x ? '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + x[1].trim() : q ? Uint8Array.from(atob(q[1].replace(/\s/g, '')), (c) => c.charCodeAt(0)) : '' }); tipos.push(`<Override PartName="/${nome}" ContentType="${ct}"/>`); }
  if (!l.some((p) => p.nome === 'word/document.xml')) throw new Error('Este XML não é um documento do Word.');
  return { bytes: await criarZip([{ nome: '[Content_Types].xml', dados: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>${tipos.join('')}</Types>` }, ...l]), fora: [] };
}
async function textoPuro(b) {
  const { trecho, sectXml, pacote } = await import('./montarDocx.js'), t = textoDoArquivo(b).replace(/^\ufeff/, ''); if (/[\0\u0001-\u0008\u000e-\u001a]/.test(t.slice(0, 20000))) throw new Error('este arquivo não é um documento que o Vértice abre.');
  const corpo = t.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n').map((l) => l.split('\f').map((q, k) => `<w:p>${k ? '<w:pPr><w:pageBreakBefore/></w:pPr>' : ''}${trecho(q)}</w:p>`).join('')).join('');
  return { bytes: await pacote({ corpo: corpo + sectXml({ b: 1417, t: 1417, l: 1701, r: 1701 }), estilos: '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr></w:rPrDefault><w:pPrDefault/></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>' }), fora: [] };
}

/** null quando não é um destes; senão { bytes (.docx), fora: [o que não veio], origem } */
export async function outroParaDocx(b, nome = '') {
  const t = tipoDoTexto(b, nome); if (!t) return null; let r;
  try { r = t === 'odt' ? await (await import('./lerOdt.js')).odtDosBytes(b) : t === 'rtf' ? await (await import('./lerRtf.js')).rtfParaDocx(b) : t === 'html' ? await (await import('./lerHtmlDoc.js')).htmlParaDocx(b) : t === 'xml' ? await (await import('./lerWord2003.js')).word2003ParaDocx(b) : t === 'pacote' ? await pacoteUnico(b) : await textoPuro(b); } catch (e) { throw e instanceof RangeError || e instanceof TypeError ? new Error('o arquivo está quebrado.') : e; }
  return { ...r, origem: ORIGEM[t === 'pacote' ? 'xml' : t] };
}
