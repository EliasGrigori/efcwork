/* v0.6.279 · do resumo do envio ao pedido local (tirado do pedido.js, sem mudar). */
import { EFD } from './ponte.js';
import { camposDoLivro } from './campos.js';

/** "Preencher e imprimir" a partir do resumo do envio: vale só o que o documento tem marcado (o resto fica no painel). */
export function pedidoDoResumo(resumo, conteudo) {
  const marcados = new Set(camposDoLivro(conteudo).campos.map((x) => x.lista || x.chave)), dados = {};
  for (const [k, v] of Object.entries(resumo.dados || {})) if (marcados.has(k) && k in EFD.CAMPOS) dados[k] = v;
  return { local: true, pid: 'plocal00', docId: resumo.docId, de: 'efcwork', copias: 1, criadoEm: new Date().toISOString(), dados, titulo: resumo.titulo || '' };
}
