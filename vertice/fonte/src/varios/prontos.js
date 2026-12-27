/* Vértice Docs · Vários arquivos de uma vez (v0.6.284): cada arquivo pronto para sair (Excel, Word, quadro) e o .zip com todos. */
import { descompactar } from '../nucleo/compacta.js';
import { lerOriginal } from '../nucleo/originais.js';
import { VERSAO } from '../nucleo/modelo.js';
import { criarEscritor } from '../copia/formatoCopia.js';

const limpo = (n) => String(n || 'arquivo').replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_').replace(/[. ]+$/, '').slice(0, 150) || 'arquivo';
export function nomeLivre(nome, ext, usados) { let n = nome + ext, i = 2; while (usados.has(n.toLowerCase())) n = `${nome} (${i++})${ext}`; usados.add(n.toLowerCase()); return n; }

/** { ext, bytes } do arquivo f, no formato do programa dele */
export async function arquivoPronto(banco, f) {
  if (f.tipo === 'pdf') { const r = await banco.backend.um(f.id), c = r && r.pacote ? await descompactar(r.pacote) : null; if (!c || !c.pdf) throw new Error('o PDF não está neste aparelho.'); return { ext: '.pdf', bytes: new Uint8Array(await (await import('../nucleo/pdf.js')).blobDoPdf(c).arrayBuffer()) }; }
  const r = await banco.backend.um(f.id); if (!r || !r.pacote) throw new Error('não está mais neste aparelho.');
  const c = await descompactar(r.pacote);
  if (f.tipo === 'planilha') {
    const [{ normalizarPlanilha }, { Motor }, { gravarXlsx }] = await Promise.all([import('../planilha/modelo.js'), import('../planilha/motor.js'), import('../planilha/xlsx/gravar.js')]);
    const p = normalizarPlanilha(c), o = p.importado ? await lerOriginal(f.id) : null, x = await gravarXlsx(p, new Motor(p), { titulo: f.nome, original: o && o.blob ? new Uint8Array(await o.blob.arrayBuffer()) : null });
    return { ext: x.macros ? '.xlsm' : '.xlsx', bytes: x.bytes };
  }
  if (f.tipo === 'docx') { const D = await import('../documento/conteudo.js'), d = D.ehDocumentoNovo(c) ? c : D.documentoDeAntigo(c); return { ext: '.docx', bytes: new Uint8Array(await new Blob([await D.docxDoConteudo(d)]).arrayBuffer()) }; }
  if (f.tipo === 'postits') { const Q = await import('../quadro/arquivoQuadro.js'); return { ext: Q.EXT_QUADRO, bytes: new TextEncoder().encode(Q.paraArquivoQuadro(c, { nome: f.nome, versao: VERSAO })) }; }
  throw new Error('este tipo não sai como arquivo.');
}
/** { blob, nome, feitos, falhas: [{ nome, motivo }] } ou null se parou() */
export async function baixarVarios(banco, fichas, { aoAndar = () => {}, parou = () => false } = {}) {
  const usados = new Set(), falhas = [], prontos = []; const z = fichas.length > 1 ? criarEscritor() : null;
  for (const [i, f] of fichas.entries()) {
    if (parou()) return null; aoAndar(i + 1, fichas.length); await new Promise((r) => setTimeout(r, 0));
    try { const a = await arquivoPronto(banco, f), nome = nomeLivre(limpo([f.codigo, f.nome].filter(Boolean).join(' ')), a.ext, usados); if (z) z.por(nome, a.bytes); prontos.push({ nome, bytes: z ? null : a.bytes }); } catch (e) { falhas.push({ nome: f.nome, motivo: (e && e.message) || String(e) }); }
  }
  if (!prontos.length) return { blob: null, feitos: 0, falhas };
  const d = new Date(), q = (n) => String(n).padStart(2, '0');
  return { blob: z ? new Blob([z.fechar()], { type: 'application/zip' }) : new Blob([prontos[0].bytes]), nome: z ? `Vertice ${prontos.length} arquivos ${d.getFullYear()}-${q(d.getMonth() + 1)}-${q(d.getDate())}.zip` : prontos[0].nome, feitos: prontos.length, falhas };
}
