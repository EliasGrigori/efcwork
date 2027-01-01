/* Vértice Docs · Planilha (v0.6.333): Copiar como Imagem, como no Excel: as células escolhidas, com os gráficos e as figuras que estão por cima,
   viram uma imagem PNG na área de transferência (ou um arquivo, quando o navegador não deixa pôr imagem lá). */
import { desenhar, geometria } from './grade.js';
import { fonteImpressao } from './imprimirLivro.js';

const MAIOR = 12000000; /* pontos da imagem: acima disto o celular fica sem memória */
export async function imagemDaFaixa({ c, abaId, motor, f, linhas, colunas, cores, familia, mesclas }) {
  const aba = c.abas[abaId], W = Math.ceil(colunas.pos(f.c2 + 1) - colunas.pos(f.c1)) + 1, H = Math.ceil(linhas.pos(f.l2 + 1) - linhas.pos(f.l1)) + 1;
  if (W < 2 || H < 2) return { erro: 'As células escolhidas estão escondidas.' }; if (W * H > MAIOR || W > 16000 || H > 16000) return { erro: 'É muita coisa para uma imagem só. Escolha menos células.' };
  const k = Math.min(2, Math.sqrt(MAIOR / (W * H))), cv = document.createElement('canvas'); cv.width = Math.round(W * k); cv.height = Math.round(H * k); const ctx = cv.getContext('2d'); if (!ctx) return { erro: 'Este navegador não deixou fazer a imagem.' };
  const G = geometria({ linhas, colunas, z: 1, sx: colunas.pos(f.c1), sy: linhas.pos(f.l1), cong: null, W, H, semCab: true });
  const pinta = () => { ctx.setTransform(k, 0, 0, k, 0, 0); desenhar({ ctx, dpr: k, c, motor, abaId, G, cores, familia, grade: !aba.semGrade, mesclas, sel: null, escondeSel: true }); };
  pinta(); if (motor.comFoto || (c.abas[abaId].fig) || Object.values(aba.cel).some((x) => x && x.im)) { await new Promise((ok) => setTimeout(ok, 400)); pinta(); } /* a figura que ainda não tinha aberto */
  const x0 = colunas.pos(f.c1), y0 = linhas.pos(f.l1);
  for (const o of fonteImpressao(c, motor, abaId, '').objetos) {
    const [ge, gt, gd, gb] = o.folga || [0, 0, 0, 0], x = colunas.pos(o.c) + (o.dx || 0) - x0 - ge, y = linhas.pos(o.l) + (o.dy || 0) - y0 - gt, w = o.w + ge + gd, h = o.h + gt + gb; if (!o.svg || x > W || y > H || x + w < 0 || y + h < 0) continue;
    const url = URL.createObjectURL(new Blob([o.svg], { type: 'image/svg+xml' })); try { const img = new Image(); await new Promise((ok, no) => { img.onload = ok; img.onerror = no; img.src = url; }); ctx.drawImage(img, x, y, w, h); } catch { /* a figura que não abre fica de fora */ } finally { URL.revokeObjectURL(url); }
  }
  return { blob: await new Promise((ok) => cv.toBlob(ok, 'image/png')), w: W, h: H };
}
export async function copiarComoImagem(p, cx, nome) {
  let feito = null; const faz = imagemDaFaixa(p).then((r) => { feito = r; if (r.erro || !r.blob) throw new Error(r.erro || 'Não deu para fazer a imagem.'); return r.blob; });
  try { if (!navigator.clipboard || !window.ClipboardItem) throw new Error('sem'); await navigator.clipboard.write([new ClipboardItem({ 'image/png': faz })]); cx.avisar(`Imagem copiada (${feito.w} × ${feito.h}). Cole no WhatsApp, no Word ou onde quiser.`, { ic: 'imagem' }); return true; } catch { /* abaixo: vira arquivo */ }
  try { const b = await faz, u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = nome + '.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 30000); cx.avisar('O navegador não deixou copiar a imagem: ela foi salva como arquivo.', { ic: 'imagem' }); return true; } catch (e) { cx.avisar(e.message || 'Não deu para fazer a imagem.', { ic: 'aviso' }); return false; }
}
