/* Vértice Docs · Documento (v0.6.133, 0.7.3c; v0.6.137, S1: carregado no primeiro clique em Cortar): o modo Cortar na própria folha,
   como no Word: a figura inteira clarinha atrás, a parte que fica por cima e as 8 alças pretas; Enter, Esc ou Cortar de novo termina.
   Sem ProseMirror aqui: quem grava é a vista da imagem (k.gravar). */
import { comCorte, comTamanhoPt, comPosicaoXY, cssDaFigura } from './figura.js';

/** k: { doc, caixa, img, fig(), escala(), gravar(bruto), bruto(), CANTOS, LADOS, aoFechar() }. Devolve { lado, iniciar, mover, fechar } */
export function abrirCorte(k) {
  const { doc, caixa, img } = k;
  const f = k.fig(), c = f.corte, FW = f.w / Math.max(0.01, 1 - c.l - c.r), FH = f.h / Math.max(0.01, 1 - c.t - c.b);
  const e = { f, l: c.l, t: c.t, r: c.r, b: c.b, FW, FH, cssImg: img.style.cssText, cssCaixa: caixa.style.cssText };
  const desenhar = () => {
    const w = e.FW * (1 - e.l - e.r), h = e.FH * (1 - e.t - e.b);
    const fant = caixa.querySelector('.dc-corte-fundo');
    fant.style.cssText = `position:absolute;left:${-e.l * e.FW}pt;top:${-e.t * e.FH}pt;width:${e.FW}pt;height:${e.FH}pt;opacity:.38;pointer-events:none;max-width:none`;
    img.style.cssText = `display:block;position:relative;${cssDaFigura({ ...e.f, corte: { l: e.l, t: e.t, r: e.r, b: e.b }, rot: 0, flipH: false, flipV: false }, w, h)}`;
    caixa.style.width = w + 'pt'; caixa.style.height = h + 'pt';
  };
  const corte = {
    lado: null,
    iniciar(ev, lado) { ev.preventDefault(); ev.stopPropagation(); corte.lado = lado; e.x = ev.clientX; e.y = ev.clientY; e.ini = { l: e.l, t: e.t, r: e.r, b: e.b }; try { ev.target.setPointerCapture(ev.pointerId); } catch { /* */ } },
    mover(ev) {
      const s = k.escala(), dx = (ev.clientX - e.x) / s / e.FW, dy = (ev.clientY - e.y) / s / e.FH, i = e.ini, MIN = 0.02, L = corte.lado;
      if (L.includes('w')) e.l = Math.min(1 - i.r - MIN, Math.max(0, i.l + dx));
      if (L.includes('e')) e.r = Math.min(1 - i.l - MIN, Math.max(0, i.r - dx));
      if (L.includes('n')) e.t = Math.min(1 - i.b - MIN, Math.max(0, i.t + dy));
      if (L.includes('s')) e.b = Math.min(1 - i.t - MIN, Math.max(0, i.b - dy));
      desenhar();
    },
    fechar(salvar = true) {
      doc.removeEventListener('keydown', tecla, true);
      k.aoFechar();
      caixa.classList.remove('cortando');
      caixa.querySelectorAll('.dc-corte-fundo, .dc-corte-alca').forEach((x) => x.remove());
      const c0 = e.f.corte;
      if (!salvar || ['l', 't', 'r', 'b'].every((x) => Math.abs(e[x] - c0[x]) < 1e-4)) { img.style.cssText = e.cssImg; caixa.style.cssText = e.cssCaixa; return; }
      let b = comCorte(k.bruto(), { l: e.l, t: e.t, r: e.r, b: e.b });
      b = comTamanhoPt(b, e.FW * (1 - e.l - e.r), e.FH * (1 - e.t - e.b));
      if (e.f.flut) b = comPosicaoXY(b, Number(caixa.dataset.x) + (e.l - c0.l) * e.FW, Number(caixa.dataset.yf) + (e.t - c0.t) * e.FH, caixa.dataset.vf === 'folha');
      k.gravar(b);
    },
  };
  const tecla = (ev) => { if (ev.key === 'Enter' || ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); corte.fechar(true); } };
  doc.addEventListener('keydown', tecla, true);
  caixa.classList.add('cortando');
  const fant = doc.createElement('img'); fant.className = 'dc-corte-fundo'; fant.src = img.src; fant.alt = ''; fant.draggable = false;
  caixa.insertBefore(fant, img);
  for (const a of [...k.CANTOS, ...k.LADOS]) { const h = doc.createElement('span'); h.className = 'dc-corte-alca ' + (k.LADOS.includes(a) ? 'lado' : 'canto'); h.setAttribute('data-alca', 'corte'); h.setAttribute('data-corte', a); caixa.appendChild(h); }
  desenhar();
  return corte;
}
