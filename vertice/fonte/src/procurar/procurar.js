/* Vértice Docs · Procurar dentro dos arquivos (v0.6.282): lê um arquivo por vez, sem parar a tela; o que já leu fica na memória até o
   arquivo mudar. Só entram os arquivos deste aparelho que a pessoa pode ver. */
import { ativos } from '../nucleo/modelo.js';
import { descompactar } from '../nucleo/compacta.js';
import { pastaVisivel } from '../nucleo/loginCwork.js';
import { loginDoCwork } from '../nucleo/quem.js';
import { acharNoArquivo, termosDe, textosDoArquivo } from './textos.js';

const lidos = new Map(); let peso = 0; const PESO_MAX = 24e6; /* letras guardadas */
const respira = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => { c.port1.close(); r(); }; c.port2.postMessage(0); });
/* v0.6.285: o texto de dentro do PDF importado */
async function doPdf(c) { if (!c || !c.pdf) return { l: [] }; const [{ blobDoPdf }, { textosDoPdf }] = await Promise.all([import('../nucleo/pdf.js'), import('./textoPdf.js')]); return textosDoPdf(new Uint8Array(await blobDoPdf(c).arrayBuffer()), { respira }); }
async function pedacos(banco, f) {
  const marca = `${f.gravacao || 0}|${f.alteradoEm || ''}`, g = lidos.get(f.id); if (g && g.marca === marca) return g;
  let r = { l: [] }; try { const a = await banco.backend.um(f.id); if (a && a.pacote) { const conteudo = await descompactar(a.pacote); r = f.tipo === 'pdf' ? await doPdf(conteudo) : textosDoArquivo({ ficha: f, conteudo }); } } catch { r = { l: [], ruim: true }; }
  const n = r.l.reduce((s, p) => s + p.t.length * 2 + 60, 0); if (g) peso -= g.n;
  const novo = { marca, n, ...r }; lidos.delete(f.id);
  if (n < PESO_MAX / 3) { lidos.set(f.id, novo); peso += n; while (peso > PESO_MAX) { const [k, v] = lidos.entries().next().value; lidos.delete(k); peso -= v.n; } }
  return novo;
}
/** aoAchar(lista) a cada leva; devolve { arquivos, semContas } ou null se parou() */
export async function procurar({ banco, q, tipo = '', aoAchar, aoAndar = () => {}, parou = () => false }) {
  const termos = termosDe(q); if (!termos.length) return { arquivos: 0, semContas: 0, fotos: 0 };
  const lg = loginDoCwork(), l = ativos(await banco.fichas()).filter((f) => (!f.pastaNome || pastaVisivel(lg, f.pastaNome)) && (!tipo || f.tipo === tipo)).sort((a, b) => (b.alteradoEm || '').localeCompare(a.alteradoEm || ''));
  const out = []; let semContas = 0, fotos = 0, t0 = performance.now();
  for (let i = 0; i < l.length; i++) {
    if (parou()) return null;
    const f = l[i], p = await pedacos(banco, f); if (p.semContas) semContas++; if (p.semTexto) fotos++;
    const nome = [f.codigo, f.nome].filter(Boolean).join(' '), r = acharNoArquivo(p.l, termos, nome);
    if (r) { out.push({ f, ...r }); if (out.length <= 200) aoAchar([...out]); }
    if (performance.now() - t0 > 14) { aoAndar(i + 1, l.length); await respira(); t0 = performance.now(); }
  }
  return parou() ? null : { arquivos: l.length, semContas, fotos };
}
