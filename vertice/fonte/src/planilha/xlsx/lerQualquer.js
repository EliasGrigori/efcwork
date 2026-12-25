/* Vértice Docs v0.6.232 — escolhe o leitor pelo que está dentro do arquivo (e não pelo nome): .xlsx, .xls (OLE) ou .ods. */
import { lerXlsx } from './ler.js';
import { lerXls, ehOle } from './xls.js';
import { lerOds } from './ods.js';
import { lerZip } from './zip.js';
import { senhaDe, abrirXlsSemPerguntar } from '../../nucleo/senhaAntiga.js'; /* v0.6.252 */

export async function lerQualquer(b, op = {}) {
  if (ehOle(b)) return lerXls((await senhaDe(b)) === 'xls' ? abrirXlsSemPerguntar(b) || b : b, op); /* a pasta só protegida abre sozinha */
  if (b[0] === 0x50 && b[1] === 0x4b) { let z = null; try { z = lerZip(b); } catch { z = null; } if (z && !z.tem('xl/workbook.xml') && (z.tem('content.xml') || z.tem('encrypted-package'))) return lerOds(b, op); return lerXlsx(b, op); }
  if (/\.xlt?s?$/i.test(op.nomeArquivo || '') && !/\.xl[st][xm]$/i.test(op.nomeArquivo || '')) {
    const t = new TextDecoder('windows-1252').decode(b.subarray(0, 2000));
    if (/<(html|table|!doctype|\?xml|meta)\b/i.test(t)) throw new Error('Este .xls é, por dentro, uma página da web (alguns sistemas exportam assim). Abra no Excel, use Salvar como › Pasta de Trabalho do Excel (.xlsx) e abra o arquivo novo.');
    throw new Error('Este arquivo não é uma planilha do Excel antigo (.xls). Se ele abre no Excel, use Salvar como › Pasta de Trabalho do Excel (.xlsx) e abra o arquivo novo.');
  }
  return lerXlsx(b, op);
}
