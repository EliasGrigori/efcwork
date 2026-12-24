/* ajuda dos testes: grava e abre um .xlsx na memória */
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { lerZip } from '../../src/planilha/xlsx/zip.js';
import { Motor } from '../../src/planilha/motor.js';
export async function escreverXlsx(c) { const r = await gravarXlsx(c, new Motor(c)), z = lerZip(r.bytes), t = {}; for (let i = 1; i <= c.ordem.length; i++) t[i] = await z.texto(`xl/worksheets/sheet${i}.xml`); return { bytes: r.bytes, avisos: r.avisos, folha: (i) => t[i], ler: (n) => z.texto(n) }; }
export const abrirXlsx = async (b) => (await lerXlsx(b)).conteudo;
