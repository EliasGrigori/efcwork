/* Vértice Docs · Documento (v0.6.170, 0.8.1b): a tela da Leitura Avançada (o que não é tela fica em leituraAvancada.js).
   Liga as marcas na área (largura da coluna, cor da página, espaçamento), os pontinhos das sílabas e a faixa do Foco de Linha,
   que deixa 1, 3 ou 5 linhas claras e escurece o resto; as setas para cima e para baixo (ou um clique) mudam a linha. */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { LARGURAS, ligarSilabas } from './leituraAvancada.js';

export function CamadaLeitura({ ed, area, ia }) {
  const [faixa, setFaixa] = useState(null); /* { top, h } em pontos da área (rola junto com o texto) */
  const faixaRef = useRef(null); faixaRef.current = faixa;
  /* as marcas na área (atributos: o React não mexe neles) */
  useEffect(() => {
    if (!area) return undefined;
    area.dataset.ia = '1';
    area.dataset.iaCor = ia.cor || '';
    if (ia.espaco) area.dataset.iaEspaco = '1'; else delete area.dataset.iaEspaco;
    /* v0.6.178 (Grok 170.9 e 170.12): a coluna cabe na tela em qualquer zoom (com 200% a letra cresce e a coluna fica na
       largura da tela, sem rolar para o lado); no celular a letra fica do tamanho de verdade e a coluna é a largura da tela */
    const medir = () => {
      const papel = area.querySelector('.dc-papel'); if (!papel || !papel.offsetWidth) return;
      const k = papel.getBoundingClientRect().width / papel.offsetWidth || 1, livre = Math.max(200, area.clientWidth - 24);
      area.style.setProperty('--ia-papel', livre / k + 'px'); area.style.setProperty('--ia-moldura', livre + 'px');
      area.style.setProperty('--ia-larg', Math.min((LARGURAS[ia.largura] || LARGURAS.moderada)[1], livre / k - 32) + 'px');
    };
    medir();
    const ro = new ResizeObserver(medir); ro.observe(area);
    const papel = area.querySelector('.dc-papel'), mo = new MutationObserver(medir); if (papel) mo.observe(papel, { attributes: true, attributeFilter: ['style'] });
    return () => { ro.disconnect(); mo.disconnect(); };
  }, [area, ia.cor, ia.espaco, ia.largura]);
  useEffect(() => () => { if (area) { delete area.dataset.ia; delete area.dataset.iaCor; delete area.dataset.iaEspaco; area.style.removeProperty('--ia-larg'); area.style.removeProperty('--ia-papel'); area.style.removeProperty('--ia-moldura'); } }, [area]);
  useEffect(() => { ligarSilabas(ed.view, ia.silabas); }, [ed, ia.silabas]);
  useEffect(() => () => ligarSilabas(ed.view, false), [ed]);

  /* Foco de Linha: acha a linha num ponto da tela */
  const linhaEm = (yTela) => {
    const v = ed.view, r = v.dom.getBoundingClientRect(), a = area.getBoundingClientRect();
    const achar = (y) => { const p = v.posAtCoords({ left: r.left + 6, top: Math.max(r.top + 1, Math.min(r.bottom - 1, y)) }); if (!p) return null; try { return v.coordsAtPos(p.pos); } catch { return null; } };
    const c = achar(yTela); if (!c) return null;
    const alto = Math.max(8, c.bottom - c.top), prox = achar(c.bottom + 3), ant = achar(c.top - 3);
    /* v0.6.178 (Grok 170.10): na última linha não há a de baixo: o passo vem da linha de cima (antes a faixa saía da linha) */
    const passo = prox && prox.top > c.top + 2 && prox.top - c.top < alto * 3 ? prox.top - c.top : ant && ant.top < c.top - 2 && c.top - ant.top < alto * 3 ? c.top - ant.top : alto * 1.2;
    const fim = r.bottom - a.top + area.scrollTop, ini = r.top - a.top + area.scrollTop;
    return { top: c.top - (passo - alto) / 2 - a.top + area.scrollTop, h: passo, ini, fim };
  };
  /* v0.6.285 (Grok 170.10): as linhas de verdade em volta da escolhida: título, letra maior e espaço entre parágrafos têm altura própria,
     e a faixa de altura fixa cortava linhas ao meio. As bordas ficam no meio do vão entre uma linha e a outra. */
  const linhasEmVolta = (f, n) => {
    const v = ed.view, r = v.dom.getBoundingClientRect(), a = area.getBoundingClientRect(), dy = area.scrollTop - a.top;
    const em = (y) => { if (y < r.top || y > r.bottom) return null; const p = v.posAtCoords({ left: r.left + 6, top: y }); if (!p) return null; try { const c = v.coordsAtPos(p.pos); return c.bottom > c.top ? { t: c.top, b: c.bottom } : null; } catch { return null; } };
    const passo = (l, d) => { for (let k = 3; k < 160; k += 4) { const q = em(d > 0 ? l.b + k : l.t - k); if (q && (d > 0 ? q.t > l.t + 2 : q.t < l.t - 2)) return q; } return null; };
    const meio = em(f.top + f.h / 2 - dy); if (!meio) return null;
    const ls = [meio]; let cima = Math.floor(n / 2), baixo = n - 1 - cima;
    while (cima > 0) { const q = passo(ls[0], -1); if (!q) break; ls.unshift(q); cima--; } baixo += cima;
    while (baixo > 0) { const q = passo(ls[ls.length - 1], 1); if (!q) break; ls.push(q); baixo--; }
    while (baixo > 0) { const q = passo(ls[0], -1); if (!q) break; ls.unshift(q); baixo--; }
    const p = ls[0], u = ls[ls.length - 1], ant = passo(p, -1), prox = passo(u, 1);
    const t = ant ? Math.max(p.t - 8, Math.min(p.t, (ant.b + p.t) / 2)) : p.t - 2, b = prox ? Math.min(u.b + 8, Math.max(u.b, (u.b + prox.t) / 2)) : u.b + 2;
    return { top: t + dy, h: b - t };
  };
  useEffect(() => {
    if (!ia.foco || !area) { setFaixa(null); return undefined; }
    if (!faixaRef.current) { const r = ed.view.dom.getBoundingClientRect(), a = area.getBoundingClientRect(); setFaixa(linhaEm(Math.max(r.top, a.top) + 30)); }
    const clique = (ev) => { if (ev.button === 0 && ed.view.dom.contains(ev.target)) { const l = linhaEm(ev.clientY); if (l) setFaixa(l); } };
    const tecla = (ev) => {
      if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
      const alvo = ev.target; if (alvo && alvo.closest && alvo.closest('input, textarea, select, .rb-lista, [role=dialog]')) return;
      const f = faixaRef.current; if (!f) return;
      ev.preventDefault();
      const a = area.getBoundingClientRect(), meio = f.top + f.h / 2 - area.scrollTop + a.top;
      const l = linhaEm(meio + (ev.key === 'ArrowDown' ? f.h : -f.h));
      if (!l || Math.abs(l.top - f.top) < 2) return;
      setFaixa(l);
      const topoTela = l.top - area.scrollTop;
      if (topoTela < 40 || topoTela > area.clientHeight - 80) area.scrollTop = l.top - area.clientHeight / 3;
    };
    area.addEventListener('mousedown', clique);
    window.addEventListener('keydown', tecla, true);
    return () => { area.removeEventListener('mousedown', clique); window.removeEventListener('keydown', tecla, true); };
  }, [ia.foco, area, ed]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!ia.foco || !faixa || !area) return null;
  const n = ia.foco;
  /* v0.6.178 (Grok 170.10): perto do começo e do fim do texto a faixa fica inteira dentro dele (as 5 linhas aparecem, sem cortar) */
  let top = faixa.top - Math.floor(n / 2) * faixa.h;
  if (faixa.fim != null) { while (top + n * faixa.h > faixa.fim + 2 && top - faixa.h >= faixa.ini - 2) top -= faixa.h; while (top < faixa.ini - 2 && top + n * faixa.h + faixa.h <= faixa.fim + 2) top += faixa.h; }
  const real = linhasEmVolta(faixa, n); if (real) return createPortal(<div className="dc-ia-foco" data-ia-foco={n} aria-hidden="true" style={{ top: real.top, height: real.h }} />, area);
  return createPortal(<div className="dc-ia-foco" data-ia-foco={n} aria-hidden="true" style={{ top, height: n * faixa.h }} />, area);
}
