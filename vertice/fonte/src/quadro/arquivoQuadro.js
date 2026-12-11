/* Vértice Docs · Quadro (v0.6.180, 0.8.4b): o quadro editável num arquivo próprio do Vértice (.vquadro).
   Um arquivo só, em texto (JSON), com tudo do quadro: post-its, formas, setas, imagens (já guardadas dentro do quadro),
   comentários, etiquetas, Kanban, fundo, páginas e a configuração de impressão. Importar volta igual e vira um quadro novo.
   Na volta o arquivo não é confiável: passa pela mesma limpeza dos quadros guardados (normalizarQuadro) e as imagens só ficam
   se forem imagens em texto (data:image/...), nunca um endereço de fora. */
import { normalizarQuadro } from './modelo.js';

export const FORMATO_QUADRO = 'vertice-quadro', EXT_QUADRO = '.vquadro', LIMITE_QUADRO = 60 * 1024 * 1024;
const IMAGEM_OK = /^data:image\/(png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=\s]+$/;

/** O texto do arquivo .vquadro. */
export function paraArquivoQuadro(c, { nome = 'Quadro', versao = '', agora = new Date() } = {}) {
  return JSON.stringify({ formato: FORMATO_QUADRO, v: 1, app: versao, nome: String(nome || 'Quadro'), exportadoEm: agora.toISOString(), conteudo: c });
}

/** Lê o texto de um .vquadro: { nome, conteudo, imagensFora }. Erro com a explicação em português quando não dá. */
export function lerArquivoQuadro(texto) {
  if (typeof texto !== 'string' || !texto.trim()) throw new Error('O arquivo está vazio.');
  if (texto.length > LIMITE_QUADRO) throw new Error('O arquivo é grande demais para um quadro (mais de 60 MB).');
  let o;
  try { o = JSON.parse(texto); } catch { throw new Error('Este arquivo não é um quadro do Vértice (.vquadro).'); }
  if (!o || o.formato !== FORMATO_QUADRO || !o.conteudo || typeof o.conteudo !== 'object') throw new Error('Este arquivo não é um quadro do Vértice (.vquadro).');
  if (Number(o.v) > 1) throw new Error('Este quadro foi feito numa versão mais nova do Vértice. Atualize o app e tente de novo.');
  const conteudo = normalizarQuadro(o.conteudo);
  let imagensFora = 0;
  for (const it of Object.values(conteudo.itens)) {
    if (it.tipo === 'imagem' && it.src != null && !IMAGEM_OK.test(String(it.src))) { delete it.src; imagensFora++; }
  }
  const nome = String(o.nome || 'Quadro importado').replace(/[\\/:*?"<>|]/g, '-').trim().slice(0, 120) || 'Quadro importado';
  return { nome, conteudo, imagensFora };
}
