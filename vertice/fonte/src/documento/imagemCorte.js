/* Vértice Docs · Documento (v0.6.133, 0.7.3c; v0.6.137, S1: carregado no primeiro clique em Cortar): o modo Cortar na própria folha,
   como no Word: a figura inteira clarinha atrás, a parte que fica por cima e as 8 alças pretas; Enter, Esc ou Cortar de novo termina.
   Sem ProseMirror aqui: quem grava é a vista da imagem (k.gravar). */
import { comCorte, comTamanhoPt, comPosicaoXY, cssDaFigura } from './figura.js';

/** k: { doc, caixa, img, fig(), escala(), gravar(bruto), bruto(), CANTOS, LADOS, aoFechar() }. Devolve { lado, iniciar, mover, fechar } */
export function abrirCorte(k) {
  const { doc, caixa, img } = k;
  const f = k.fig(), c = f.corte, FW = f.w / Math.max(0.01, 1 - c.l - c.r), FH = f.h / Math.max(0.01, 1 - c.t - c.b);
  const e = { f, l: c.l, t: c.t, r: c.r, b: c.b, FW, FH, cssImg: img.style.cssText, cssCaixa: caixa.style.cssText };
  /* v0.6.143 (Grok 11): com a imagem girada ou espelhada, as alças seguem a imagem como ela aparece (antes, a 180° puxar para dentro
     não fazia nada). Na flutuante a caixa (com as alças) gira junto; na alinhada com o texto, só a figura gira dentro da caixa. */
  const fH = !!f.flipH, fV = !!f.flipV, giraCaixa = caixa.classList.contains('dc-flutuante');
  const th = giraCaixa ? ((f.rot || 0) * Math.PI) / 180 : 0, rc = giraCaixa ? 0 : f.rot || 0;
  const vis = () => ({ l: fH ? e.r : e.l, r: fH ? e.l : e.r, t: fV ? e.b : e.t, b: fV ? e.t : e.b });
  /** o lado da figura (l, r, t, b) que está no lado da alça (vetor para fora, na caixa) */
  const ladoDaFigura = (nx, ny) => {
    const a = (-rc * Math.PI) / 180;
    let vx = nx * Math.cos(a) - ny * Math.sin(a), vy = nx * Math.sin(a) + ny * Math.cos(a);
    if (fH) vx = -vx;
    if (fV) vy = -vy;
    return Math.abs(vx) >= Math.abs(vy) ? (vx > 0 ? 'r' : 'l') : (vy > 0 ? 'b' : 't');
  };
  const OPOSTO = { l: 'r', r: 'l', t: 'b', b: 't' };
  const desenhar = () => {
    const w = e.FW * (1 - e.l - e.r), h = e.FH * (1 - e.t - e.b);
    const fant = caixa.querySelector('.dc-corte-fundo');
    const tr = [rc ? `rotate(${rc}deg)` : '', fH || fV ? `scale(${fH ? -1 : 1},${fV ? -1 : 1})` : ''].filter(Boolean).join(' ');
    /* a figura inteira (clarinha) gira e espelha em volta do centro da parte que fica, igual à parte de cima */
    fant.style.cssText = `position:absolute;left:${-e.l * e.FW}pt;top:${-e.t * e.FH}pt;width:${e.FW}pt;height:${e.FH}pt;opacity:.38;pointer-events:none;max-width:none${tr ? `;transform:${tr};transform-origin:${e.l * e.FW + w / 2}pt ${e.t * e.FH + h / 2}pt` : ''}`;
    img.style.cssText = `display:block;position:relative;${cssDaFigura({ ...e.f, corte: { l: e.l, t: e.t, r: e.r, b: e.b }, rot: rc }, w, h)}`;
    caixa.style.width = w + 'pt'; caixa.style.height = h + 'pt';
  };
  const corte = {
    lado: null,
    iniciar(ev, lado) { ev.preventDefault(); ev.stopPropagation(); corte.lado = lado; e.x = ev.clientX; e.y = ev.clientY; e.ini = { l: e.l, t: e.t, r: e.r, b: e.b }; try { ev.target.setPointerCapture(ev.pointerId); } catch { /* */ } },
    mover(ev) {
      const s = k.escala(), sx = (ev.clientX - e.x) / s, sy = (ev.clientY - e.y) / s;
      const lx = sx * Math.cos(th) + sy * Math.sin(th), ly = -sx * Math.sin(th) + sy * Math.cos(th), i = e.ini, MIN = 0.02, L = corte.lado;
      for (const [letra, nx, ny] of [['e', 1, 0], ['w', -1, 0], ['n', 0, -1], ['s', 0, 1]]) {
        if (!L.includes(letra)) continue;
        const k1 = ladoDaFigura(nx, ny), fora = lx * nx + ly * ny, tam = k1 === 'l' || k1 === 'r' ? e.FW : e.FH;
        e[k1] = Math.min(1 - i[OPOSTO[k1]] - MIN, Math.max(0, i[k1] - fora / tam));
      }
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
      if (e.f.flut) { /* o lado que não foi puxado fica parado na folha, também com a imagem girada */
        const v = vis(), v0 = { l: fH ? c0.r : c0.l, r: fH ? c0.l : c0.r, t: fV ? c0.b : c0.t, b: fV ? c0.t : c0.b };
        const w0 = e.FW * (1 - c0.l - c0.r), h0 = e.FH * (1 - c0.t - c0.b), w1 = e.FW * (1 - e.l - e.r), h1 = e.FH * (1 - e.t - e.b);
        const cx = (((v.l - v0.l) - (v.r - v0.r)) / 2) * e.FW, cy = (((v.t - v0.t) - (v.b - v0.b)) / 2) * e.FH;
        const px = cx * Math.cos(th) - cy * Math.sin(th), py = cx * Math.sin(th) + cy * Math.cos(th);
        b = comPosicaoXY(b, Number(caixa.dataset.x) + w0 / 2 + px - w1 / 2, Number(caixa.dataset.yf) + h0 / 2 + py - h1 / 2, caixa.dataset.vf === 'folha');
      }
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
