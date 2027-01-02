/* EFCdocs — abrir e salvar Excel a partir da tela.
   Abrir: o arquivo é lido num trabalhador (código montado junto com o app, sem baixar nada); sem trabalhador, lê aqui mesmo.
   Salvar: monta o .xlsx e baixa. */
import { gravarXlsx } from './gravar.js'; import { medirSemAltura } from '../alturaTexto.js'; /* v0.6.302 */ import { juntarPedaco, porPedacos } from '../../nucleo/compacta.js'; /* v0.6.261 */ import { aosPoucos } from '../../nucleo/aosPoucos.js'; import { vigiar } from '../../nucleo/diario.js'; /* v0.6.241 */

/* o build põe aqui o código do trabalhador (scripts/build.mjs); nos testes ele não existe */
const CODIGO = typeof __EFC_TRABALHADOR_XLSX__ === 'string' ? __EFC_TRABALHADOR_XLSX__ : null; // eslint-disable-line no-undef

export const MAX_BYTES = 80 * 1024 * 1024;
export const ehExcel = (nome) => /\.(xlsx|xlsm|xltx|xltm)$/i.test(String(nome || ''));
/** v0.6.232: também o Excel antigo (.xls) e a planilha do LibreOffice (.ods) */
export const abreAqui = (nome) => ehExcel(nome) || /\.(xls|xlt|ods|ots)$/i.test(String(nome || ''));

/** Lê o arquivo escolhido. aoProgresso({ fase, aba, i, n, linha }). Devolve { conteudo, relatorio }. */
export async function lerArquivoExcel(arquivo, aoProgresso = () => {}) {
  const r = await lerBytes(arquivo, aoProgresso), s = r.relatorio && r.relatorio.semAlt; if (s) { medirSemAltura(r.conteudo, s); delete r.relatorio.semAlt; if (r.conteudo.importado) delete r.conteudo.importado.semAlt; } /* v0.6.302: precisa da letra da tela, que o trabalhador não tem */
  if (r.conteudo.ordem.some((id) => (r.conteudo.abas[id].objs || []).some((o) => o.eq && o.tipo === 'forma'))) await (await import('../equacaoPl.js')).pintarEquacoes(r.conteudo); /* v0.6.339 */
  return r;
}
async function lerBytes(arquivo, aoProgresso) {
  if (!abreAqui(arquivo.name)) {
    throw new Error('Escolha uma planilha: Excel (.xlsx, .xlsm ou .xls), LibreOffice (.ods) ou .csv.');
  }
  if (arquivo.size > MAX_BYTES) throw new Error(`O arquivo tem ${(arquivo.size / 1048576).toFixed(0)} MB; o limite aqui é ${MAX_BYTES / 1048576} MB.`);
  const bytes = await arquivo.arrayBuffer();
  if (CODIGO && typeof Worker === 'function' && typeof Blob === 'function') {
    try {
      return await new Promise((ok, falha) => {
        const url = URL.createObjectURL(new Blob([CODIGO], { type: 'text/javascript' }));
        const w = new Worker(url);
        const fim = () => { w.terminate(); URL.revokeObjectURL(url); };
        const partes = {}; /* v0.6.241: células que chegaram em pedaços, por aba */
        w.onmessage = (ev) => {
          const d = ev.data || {};
          if (d.tipo === 'progresso') aoProgresso(d.p);
          else if (d.tipo === 'celulas') juntarPedaco(partes, d); else if (d.tipo === 'pronto') { fim(); porPedacos(d.conteudo, partes); ok({ conteudo: d.conteudo, relatorio: d.relatorio }); } else if (d.tipo === 'erro') { fim(); falha(new Error(d.msg)); }
        };
        w.onerror = (ev) => { fim(); falha(new Error((ev && ev.message) || 'O leitor de Excel parou.')); };
        w.postMessage({ bytes, nome: arquivo.name }, [bytes]);
      });
    } catch (e) {
      if (!/parou|Worker/i.test(e.message)) throw e;
    }
  }
  const { lerQualquer } = await import('./lerQualquer.js');
  return lerQualquer(new Uint8Array(bytes.byteLength ? bytes : await arquivo.arrayBuffer()), { nomeArquivo: arquivo.name, aoProgresso });
}

/** Monta o .xlsx e baixa com o nome do arquivo. Devolve os avisos. */
/** v0.6.243: baixa como .ods; a planilha grande é montada aos poucos e, se alguém mudou algo no meio, monta de novo com o que está agora */
export async function baixarOds(conteudo, motor, nome, vista = null) {
  const estado = () => motor.c.ordem.map((id) => { const x = motor.c.abas[id].cel; return [x, vigiar(x).rev]; }), antes = motor.c === conteudo ? estado() : null, { gravarOds, MIME_ODS } = await import('./odsSaida.js');
  let r = await gravarOds(conteudo, motor, { titulo: nome, vista, ceder: antes && aosPoucos() }); if (antes) { const agora = estado(); if (agora.length !== antes.length || agora.some(([x, n], i) => x !== antes[i][0] || n !== antes[i][1])) r = await gravarOds(motor.c, motor, { titulo: nome, vista }); }
  const url = URL.createObjectURL(new Blob([r.bytes], { type: MIME_ODS })), a = document.createElement('a'), arq = String(nome || 'planilha').replace(/[\\/:*?"<>|]/g, '_') + '.ods'; a.href = url; a.download = arq; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 2000);
  return { avisos: r.avisos, arq };
}
export async function baixarXlsx(conteudo, motor, nome, original = null, senha = null, vista = null) {
  /* v0.6.13 (D-29): com o arquivo original guardado, as partes que o app não edita voltam; com macros, sai .xlsm */
  /* v0.6.241: planilha gigante é montada aos poucos, com a tela livre; se alguém mudou algo no meio, monta de novo, de uma vez, com o que está agora */
  const estado = () => motor.c.ordem.map((id) => { const x = motor.c.abas[id].cel; return [x, vigiar(x).rev]; }), antes = motor.c === conteudo ? estado() : null;
  let r = await gravarXlsx(conteudo, motor, { titulo: nome, original, vista, ceder: antes && aosPoucos() });
  if (antes) { const agora = estado(); if (agora.length !== antes.length || agora.some(([x, n], i) => x !== antes[i][0] || n !== antes[i][1])) r = await gravarXlsx(motor.c, motor, { titulo: nome, original, vista }); }
  const { avisos, macros } = r, bytes = senha ? await (await import('../../nucleo/cofre.js')).fecharCofre(r.bytes, senha) : r.bytes;
  const blob = new Blob([bytes], { type: macros ? 'application/vnd.ms-excel.sheet.macroEnabled.12' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = String(nome || 'planilha').replace(/[\\/:*?"<>|]/g, '_') + (macros ? '.xlsm' : '.xlsx');
  document.body.appendChild(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 2000);
  return { avisos, bytes: bytes.length, macros };
}
