/* Vértice Docs v0.6.232 — escolhe o leitor pelo que está dentro do arquivo (e não pelo nome): .xlsx, .xls (OLE) ou .ods. */
import { lerXlsx } from './ler.js';
import { lerXls, ehOle } from './xls.js';
import { lerOds } from './ods.js';
import { lerZip } from './zip.js';
import { senhaDe, abrirXlsSemPerguntar } from '../../nucleo/senhaAntiga.js'; /* v0.6.252 */

/** v0.6.274: o ".xls" que por dentro é só texto separado (tabulação, ponto e vírgula...): muito sistema exporta assim. Uma linha só, ou uma coluna só, não é tabela */
async function deTexto(b, { nomeArquivo = 'planilha.xls', aoProgresso, agora } = {}) {
  const C = await import('../csv.js'), t = C.textoDoCsv(b); if (/[\0-\u0008\u000e-\u001a\ufffd]/.test(t.slice(0, 20000))) return null; const sep = C.acharSeparador(t), ls = C.lerLinhasCsv(t, sep); if (ls.length < 2 || Math.max(...ls.slice(0, 200).map((l) => l.length)) < 2) return null;
  const dec = C.acharDecimal(ls, sep), cel = [], larg = {}; ls.forEach((l, i) => l.forEach((x, j) => { const r = C.valorDoCsv(x, dec); if (r.vazio) return; cel.push({ l: i, c: j, v: r.v, ...(r.nf ? { e: { nf: r.nf } } : {}) }); if (i < 500) larg[j] = Math.max(larg[j] || 80, Math.min(320, Math.round(x.trim().length * 7.6 + 18))); }));
  const { montarLivro } = await import('./outrosFormatos.js'), nome = String(nomeArquivo).replace(/\.\w+$/, '');
  return montarLivro({ abas: [{ nome, cel, larg }], nomeArquivo, bytes: b.length, agora, aoProgresso, tipo: 'texto', aviso: 'Este .xls é, por dentro, só texto separado em colunas (alguns sistemas exportam assim). Aqui ele virou uma planilha do Vértice e, ao salvar, sai como .xlsx.' });
}

export async function lerQualquer(b, op = {}) {
  if (ehOle(b)) return lerXls((await senhaDe(b)) === 'xls' ? abrirXlsSemPerguntar(b) || b : b, op); /* a pasta só protegida abre sozinha */
  if (b[0] === 0x50 && b[1] === 0x4b) { let z = null; try { z = lerZip(b); } catch { z = null; } if (z && !z.tem('xl/workbook.xml') && (z.tem('content.xml') || z.tem('encrypted-package'))) return lerOds(b, op); return lerXlsx(b, op); }
  if (/\.xlt?s?$/i.test(op.nomeArquivo || '') && !/\.xl[st][xm]$/i.test(op.nomeArquivo || '')) {
    const { ehBruto, lerXls95 } = await import('./xls95.js'); if (ehBruto(b)) return lerXls95(b, op); /* v0.6.272: Excel 2 a 5 sem a pasta OLE */
    const t = new TextDecoder('windows-1252').decode(b.subarray(0, 4000)).replace(/\0/g, '');
    if (/<(html|table|!doctype|\?xml|meta|body|style|div|tr|(\w+:)?workbook)\b|^\s*mime-version\s*:/im.test(t)) return (await import('./xlsWeb.js')).lerXlsWeb(b, op); /* v0.6.272: a página da web e o XML 2003 com nome .xls */
    const tx = await deTexto(b, op); if (tx) return tx; /* v0.6.274 */
    throw new Error('Este arquivo não é uma planilha do Excel antigo (.xls). Se ele abre no Excel, use Salvar como › Pasta de Trabalho do Excel (.xlsx) e abra o arquivo novo.');
  }
  return lerXlsx(b, op);
}
