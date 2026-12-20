/* Vértice Docs · Documento (v0.6.209, etapa 0.8.13c): Arquivo › Exportar como Imagem, a página do cursor ou todas, em PNG.
   Usa as mesmas folhas da impressão (folhasParaImprimir): sem cursor, sem balões e sem a régua. Fica com 150 pontos por polegada.
   Todas as páginas saem num .zip com um PNG por página. */
import { baixar } from '../quadro/exportar.js';

const PPP = 150; /* pontos por polegada da imagem */

/** as letras usadas nas folhas, embutidas (a política de segurança do app não deixa a biblioteca achar os arquivos sozinha) */
async function fontesEmbutidas(raiz) {
  const usadas = new Set();
  for (const el of [raiz, ...raiz.querySelectorAll('*')]) for (const f of getComputedStyle(el).fontFamily.split(',')) usadas.add(f.trim().replace(/^["']|["']$/g, '').toLowerCase());
  const regras = [];
  for (const folha of document.styleSheets) {
    let lista; try { lista = folha.cssRules; } catch { continue; }
    for (const r of lista) {
      if (r.type !== CSSRule.FONT_FACE_RULE) continue;
      const fam = r.style.getPropertyValue('font-family').trim().replace(/^["']|["']$/g, '').toLowerCase();
      if (usadas.has(fam)) regras.push({ texto: r.cssText, base: folha.href || location.href });
    }
  }
  const dataUrl = async (u) => { const b = await (await fetch(u)).blob(); return new Promise((ok) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.readAsDataURL(b); }); };
  const partes = await Promise.all(regras.map(async ({ texto, base }) => {
    let t = texto;
    for (const m of [...texto.matchAll(/url\((["']?)([^"')]+)\1\)/g)]) {
      if (m[2].startsWith('data:')) continue;
      try { t = t.replace(m[0], `url(${await dataUrl(new URL(m[2], base).href)})`); } catch { /* a letra que não veio fica de fora */ }
    }
    return t;
  }));
  return partes.join('\n');
}

/** e: o editor; pagina: a do cursor (1 = primeira); devolve quantas imagens saíram */
export async function exportarImagens(e, { todas = false, pagina = 1, nome = 'Documento' } = {}) {
  const f = e.folhasParaImprimir(), raiz = f.raiz;
  raiz.className = 'dc-exportar-img';
  const caixa = document.createElement('div');
  caixa.style.cssText = 'position:fixed;left:-30000px;top:0;pointer-events:none;';
  caixa.appendChild(raiz); document.body.appendChild(caixa);
  try {
    await Promise.all([...raiz.querySelectorAll('img')].map((im) => (im.decode ? im.decode().catch(() => {}) : null)));
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    if (raiz.querySelector('[data-cadeia]')) (await import('./formasDoc.js')).ajustarCadeias(document);
    (await import('./numeraisDoc.js')).numeraisNaFolha(raiz);
    const { toCanvas } = await import('html-to-image');
    const fontEmbedCSS = await fontesEmbutidas(raiz);
    const pgs = [...raiz.querySelectorAll('.dc-pg')], k = Math.min(Math.max(1, pagina), pgs.length);
    const escolhidas = todas ? pgs.map((pg, i) => [pg, i + 1]) : [[pgs[k - 1], k]];
    const base = String(nome || 'Documento').replace(/[\\/:*?"<>|&#']/g, '_').trim() || 'Documento';
    const saidas = [];
    for (const [pg, n] of escolhidas) {
      const cv = await toCanvas(pg, { pixelRatio: PPP / 96, backgroundColor: '#ffffff', cacheBust: false, fontEmbedCSS });
      const blob = await new Promise((r) => cv.toBlob(r, 'image/png'));
      saidas.push({ nome: `${base} - página ${n}.png`, blob });
    }
    if (saidas.length === 1) { baixar(saidas[0].blob, saidas[0].nome); return 1; }
    const { criarZip } = await import('../planilha/xlsx/zip.js');
    const arqs = await Promise.all(saidas.map(async (s) => ({ nome: s.nome, dados: new Uint8Array(await s.blob.arrayBuffer()) })));
    const zip = await criarZip(arqs);
    baixar(zip instanceof Blob ? zip : new Blob([zip], { type: 'application/zip' }), `${base} - páginas.zip`);
    return saidas.length;
  } finally { caixa.remove(); }
}
