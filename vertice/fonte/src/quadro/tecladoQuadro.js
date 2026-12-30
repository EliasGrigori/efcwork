/* Vértice Docs v0.6.102 (item 9 do pacote de 01/12): roda do mouse e teclado do quadro (hook: chamado no mesmo lugar, a ordem dos hooks não muda).
   Tirado do Quadro.jsx sem mudar o código (o Quadro passava do limite de 800 linhas). q: o que o Quadro passa a cada desenho. */
import { lerTSV } from '../planilha/entrada.js';
import * as Q from './modelo.js';
import { andarSuave, deltaEmPx, rodaDeMouse } from '../ui/comum.jsx';
import { fazerIrmao } from './mapaMental.js';
import { limites } from './geometria.js';
import { useEffect } from 'react';
import { LIGAVEL, clipDaVez } from './comumQuadro.js';
import { falaDoItem, itemNaDirecao } from './tecladoItens.js';
import { anunciar } from '../ui/acessivel.js';

export function usarRodaETeclado(q) {
  const { aplicarQ, area, areaRef, c, centroVisivel, colarClip, comecarEdicao, copiar, cx, duplicar, escolherImagem, espaco, excluir, janela, mostrarItem, proximo, selValida, setEditando, setModo, setSel, setView, somenteLeitura, trata, umItem, vista, zoomEm } = q;
  /* roda do mouse: rola o quadro; com Ctrl, zoom no ponto do mouse */
  useEffect(() => {
    const el = areaRef.current;
    if (!el) return undefined;
    const roda = (ev) => {
      if (ev.target.closest('.qd-barra,.qd-timer,.qd-assist,textarea')) return;
      ev.preventDefault();
      const r = el.getBoundingClientRect();
      if (ev.ctrlKey || ev.metaKey) zoomEm(Math.exp(-ev.deltaY * 0.0015), ev.clientX - r.left, ev.clientY - r.top);
      else { const d = deltaEmPx(ev, area.h * 0.85), mover = (px, py) => setView((v) => ({ ...v, x: v.x - px, y: v.y - py })); if (rodaDeMouse(ev)) andarSuave(el, d.dx, d.dy, mover); else mover(d.dx, d.dy); } /* v0.6.27: o clique da roda desliza o quadro (o touchpad segue direto) */
    };
    el.addEventListener('wheel', roda, { passive: false });
    return () => el.removeEventListener('wheel', roda);
  }, [vista, area]); // eslint-disable-line react-hooks/exhaustive-deps

  /* teclado do quadro */
  useEffect(() => {
    const tecla = (ev) => {
      if (cx.temJanela || janela) return;
      if (/^(input|textarea|select)$/i.test(ev.target.tagName) || ev.target.isContentEditable) return;
      if (ev.key === ' ' && vista === 'quadro') { espaco.current = true; return; }
      const ctrl = ev.ctrlKey || ev.metaKey;
      const k = ev.key.toLowerCase();
      if (ev.key === 'Escape') { setModo(null); setSel({ itens: [], seta: null }); return; }
      /* v0.6.281: Alt+seta escolhe o item vizinho; sem nada escolhido, a seta escolhe o primeiro */
      if (/^Arrow/.test(ev.key) && vista === 'quadro' && !ctrl && (ev.altKey || (!selValida.itens.length && !selValida.seta && (ev.target === document.body || (ev.target.closest && ev.target.closest('.qd-area')))))) { const alvo = itemNaDirecao(c, selValida.itens[0], ev.key); ev.preventDefault(); if (alvo) { setSel({ itens: [alvo.id], seta: null }); mostrarItem(alvo); anunciar(falaDoItem(alvo, null)); } return; }
      if (somenteLeitura) return;
      if (ev.key === 'Delete' || ev.key === 'Backspace') { if (selValida.itens.length || selValida.seta) { ev.preventDefault(); excluir(); } return; }
      if (ctrl && k === 'c') { if (selValida.itens.length) { ev.preventDefault(); copiar(false); } return; }
      if (ctrl && k === 'x') { if (selValida.itens.length) { ev.preventDefault(); copiar(true); } return; }
      if (ctrl && k === 'd') { ev.preventDefault(); duplicar(); return; }
      if (ctrl && k === 'g' && vista === 'quadro') { ev.preventDefault(); trata(ev.shiftKey ? 'organizar.desagrupar' : 'organizar.agrupar'); return; } /* v0.6.181: Agrupar e Desagrupar, como no PowerPoint */
      if (ctrl && k === 'a') { ev.preventDefault(); trata('editar.selecionarTudo'); return; }
      /* v0.6.24.1 (V05, decisão do Elias): iguais à planilha (Excel em português): Ctrl+N/Ctrl+2 negrito, Ctrl+I itálico, Ctrl+S sublinhado, Ctrl+B salva */
      if (ctrl && k === 'b') { ev.preventDefault(); cx.executar('arquivo.salvar'); return; } else if (ctrl && (k === 'n' || k === '2' || k === 'i' || k === 's') && selValida.itens.length) { ev.preventDefault(); trata(k === 'n' || k === '2' ? 'formatar.negrito' : k === 'i' ? 'formatar.italico' : 'formatar.sublinhado'); return; }
      if (ev.key === 'Enter' && ev.shiftKey && umItem && vista === 'quadro' && LIGAVEL(umItem)) { ev.preventDefault(); fazerIrmao({ c, id: umItem.id, aplicarQ, setSel, setEditando, mostrarItem, avisar: cx.avisar }); return; } /* v0.6.71 (Q1): Shift+Enter cria o irmão */ if ((ev.key === 'Enter' || ev.key === 'F2') && umItem) { ev.preventDefault(); comecarEdicao(umItem); return; }
      if (ev.key === 'Tab' && umItem && vista === 'quadro') { ev.preventDefault(); proximo(umItem.id, ev.shiftKey ? 'b' : 'r'); return; }
      const setas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
      if (setas[ev.key] && selValida.itens.length && vista === 'quadro') {
        ev.preventDefault();
        const passo = ev.shiftKey ? 10 : 1;
        aplicarQ(Q.mudancasMover(c, selValida.itens, setas[ev.key][0] * passo, setas[ev.key][1] * passo), 'Mover com o teclado', 'moveu');
      }
    };
    const solta = (ev) => { if (ev.key === ' ') espaco.current = false; };
    const aoColar = (ev) => {
      if (cx.temJanela || janela || somenteLeitura) return;
      if (/^(input|textarea)$/i.test(ev.target.tagName) || ev.target.isContentEditable) return;
      const dt = ev.clipboardData;
      if (!dt) return;
      const img = [...dt.files].find((f) => /^image\//.test(f.type));
      if (img) { ev.preventDefault(); escolherImagem(img); return; }
      const texto = dt.getData('text/plain');
      const interno = clipDaVez(), marca = interno && interno.marca, id = (/data-efc-q="([^"]+)"/.exec(dt.getData('text/html') || '') || [])[1];
      if (interno && (id ? id === interno.id : !texto || texto === marca)) { ev.preventDefault(); colarClip(interno); return; }
      if (texto && texto.trim()) {
        ev.preventDefault();
        /* v0.6.293: do Excel ou da Planilha vem em colunas e com aspas na célula de duas linhas: cada linha é um post-it, uma célula por linha dele */
        const linhas = (/\t|^"/m.test(texto) ? lerTSV(texto).map((l) => l.map((t) => t.trim()).filter(Boolean).join('\n')) : texto.split(/\r?\n/)).map((l) => l.trim()).filter(Boolean);
        const MAX_COLAR = 200;
        const sobrou = Math.max(0, linhas.length - MAX_COLAR);
        linhas.length = Math.min(linhas.length, MAX_COLAR);
        /* com itens no quadro, os colados entram abaixo de tudo; sem nada, no meio da tela */
        const miolo = Q.listaItens(c).filter((i) => !Q.ehFundo(i));
        const lim = miolo.length ? limites(miolo) : null;
        let c2 = c;
        const mud = {};
        const ids = [];
        const ctr = centroVisivel();
        linhas.forEach((l, i) => {
          const r = Q.novoItem(c2, 'postit', lim
            ? { x: Math.round(lim.x + (i % 5) * 190), y: Math.round(lim.y + lim.h + 60 + Math.floor(i / 5) * 150), texto: l.slice(0, 500) }
            : { x: Math.round(ctr.x - 85 + (i % 5) * 190), y: Math.round(ctr.y - 65 + Math.floor(i / 5) * 150), texto: l.slice(0, 500) });
          Object.assign(mud, r.mudancas);
          c2 = { ...c2, seq: r.mudancas.seq, itens: { ...c2.itens, [r.item.id]: r.item } };
          ids.push(r.item.id);
        });
        aplicarQ(mud, linhas.length === 1 ? 'Colar texto' : `Colar ${linhas.length} linhas como post-its`, 'colou');
        setSel({ itens: ids, seta: null });
        if (sobrou) cx.avisar(`Colei as primeiras ${MAX_COLAR} linhas. Sobraram ${sobrou}: cole de novo o resto.`, { ic: 'info' });
        else if (lim && ids.length) setTimeout(() => mostrarItem(c2.itens[ids[0]]), 40);
      }
    };
    addEventListener('keydown', tecla);
    addEventListener('keyup', solta);
    addEventListener('paste', aoColar);
    return () => { removeEventListener('keydown', tecla); removeEventListener('keyup', solta); removeEventListener('paste', aoColar); };
  });

}
