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
    area.style.setProperty('--ia-larg', (LARGURAS[ia.largura] || LARGURAS.moderada)[1] + 'px');
    return undefined;
  }, [area, ia.cor, ia.espaco, ia.largura]);
  useEffect(() => () => { if (area) { delete area.dataset.ia; delete area.dataset.iaCor; delete area.dataset.iaEspaco; area.style.removeProperty('--ia-larg'); } }, [area]);
  useEffect(() => { ligarSilabas(ed.view, ia.silabas); }, [ed, ia.silabas]);
  useEffect(() => () => ligarSilabas(ed.view, false), [ed]);

  /* Foco de Linha: acha a linha num ponto da tela */
  const linhaEm = (yTela) => {
    const v = ed.view, r = v.dom.getBoundingClientRect(), a = area.getBoundingClientRect();
    const achar = (y) => { const p = v.posAtCoords({ left: r.left + 6, top: Math.max(r.top + 1, Math.min(r.bottom - 1, y)) }); if (!p) return null; try { return v.coordsAtPos(p.pos); } catch { return null; } };
    const c = achar(yTela); if (!c) return null;
    const alto = Math.max(8, c.bottom - c.top), prox = achar(c.bottom + 3);
    const passo = prox && prox.top > c.top + 2 && prox.top - c.top < alto * 3 ? prox.top - c.top : alto * 1.2;
    return { top: c.top - (passo - alto) / 2 - a.top + area.scrollTop, h: passo };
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
  const n = ia.foco, top = faixa.top - Math.floor(n / 2) * faixa.h;
  return createPortal(<div className="dc-ia-foco" data-ia-foco={n} aria-hidden="true" style={{ top, height: n * faixa.h }} />, area);
}
