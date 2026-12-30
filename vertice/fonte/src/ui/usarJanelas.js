/* Vértice Docs v0.6.288: Nova Janela nos três editores, com duas janelas de verdade no mesmo arquivo (como no Word e no Excel).
   A janela em que a pessoa mexe é a que edita: o primeiro clique ou a primeira tecla passa a edição para ela (a outra grava, solta e
   manda o desfazer junto). O que for digitado enquanto a edição troca de janela fica guardado e entra em seguida, na ordem: nenhuma letra se perde.
   A outra janela acompanha a Planilha e o Quadro mudança por mudança (App.jsx, mensagem 'mudou'); o Documento, a cada gravação. */
import { useCallback, useEffect, useRef } from 'react';
import { novaJanela, organizarTudo, focarJanela, definirDocJanela, ouvirJanelas, tituloJanela, listaJanelas, emJanelasDoMesmo, tomada } from '../nucleo/janelas.js';

const quadroAnim = () => new Promise((ok) => { const t = setTimeout(ok, 60); requestAnimationFrame(() => { clearTimeout(t); ok(); }); });
const ONDE = '.dc-texto, .pl-grade, .pl-cv, .pl-cap, .qd-area, .kb';
const EDITA = /^(Backspace|Delete|Enter|F2)$/, COM_CTRL = /^[xzy]$/i; /* o Ctrl+V chega pelo evento de colar */

/** A tecla mudaria o arquivo? (setas, atalhos de ver e de copiar não passam a edição) */
export function teclaQueEdita(ev) {
  if (ev.isComposing || ev.altKey) return false;
  if (ev.ctrlKey || ev.metaKey) return COM_CTRL.test(ev.key);
  return ev.key.length === 1 || EDITA.test(ev.key);
}

/** Os comandos do grupo Janela, iguais nos três editores. */
export function comandoDeJanela(id, avisar) {
  if (id === 'exibir.novaJanela') { if (!novaJanela()) avisar('O navegador não deixou abrir a janela nova. Libere as janelas do Vértice (pop-ups) e tente de novo.', { ic: 'aviso' }); return true; }
  if (id === 'exibir.organizarTudo') { organizarTudo().then(({ total, organizadas }) => avisar(total < 2 ? 'Só esta janela do Vértice está aberta. Use Nova Janela para abrir outra.' : organizadas >= total ? `As ${total} janelas ficaram uma embaixo da outra.` : `Organizei ${organizadas} de ${total} janelas. O navegador só deixa mudar o tamanho das janelas abertas pelo Nova Janela.`, { ic: 'info' })); return true; }
  if (id.startsWith('exibir.alternarJanelas')) { const l = listaJanelas(), alvo = id.split('|')[1] || (l[(l.findIndex((j) => j.aqui) + 1) % l.length] || {}).id; if (alvo) focarJanela(alvo); return true; }
  return false;
}

/* no texto, a tecla repetida não leva o cursor (só a do teclado leva): o navegador anda pelo pedido */
const ANDA = { ArrowLeft: ['left', 'character'], ArrowRight: ['right', 'character'], ArrowUp: ['backward', 'line'], ArrowDown: ['forward', 'line'], Home: ['backward', 'lineboundary'], End: ['forward', 'lineboundary'] };

/** Põe uma tecla guardada onde está o teclado agora, como se ela tivesse sido apertada neste momento. */
function repor(k, texto) {
  const el = document.activeElement || document.body;
  if (k.dedo) { /* v0.6.291: o gesto do mouse que começou antes de a edição chegar */
    const e = k.dedo; (document.elementFromPoint(e.clientX, e.clientY) || k.alvo).dispatchEvent(new e.constructor(e.type, e)); return;
  }
  if (k.cola) { el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: k.cola, bubbles: true, cancelable: true })); return; }
  const ev = new KeyboardEvent('keydown', { key: texto ? k.key[0] : k.key, code: k.code, ctrlKey: k.ctrlKey, metaKey: k.metaKey, shiftKey: k.shiftKey, bubbles: true, cancelable: true });
  if (!el.dispatchEvent(ev)) return;
  if (k.ctrlKey || k.metaKey) { if (/^x$/i.test(k.key)) document.execCommand('cut'); return; }
  const anda = ANDA[k.key], sel = anda && getSelection(); if (sel && sel.modify && el.closest('.dc-texto')) { sel.modify(k.shiftKey ? 'extend' : 'move', ...anda); return; }
  if (texto) document.execCommand('insertText', false, k.key);
  else if (k.key === 'Backspace') document.execCommand('delete');
  else if (k.key === 'Delete') document.execCommand('forwardDelete');
  else if (k.key === 'Enter') document.execCommand('insertParagraph');
}

/** Quem editava saiu. Com três janelas no mesmo arquivo só uma fica com a edição (antes as duas que sobravam editavam juntas): todas se
    apresentam, e em 0,2 s fica a que está na frente (no empate, a de código menor); as outras continuam acompanhando. */
const rivais = new Map(); /* janela -> { p, em } */
export const anotarRival = (m) => rivais.set(m.de, { p: m.p, em: Date.now() });
export function herdarEdicao({ texto, abaApp, postar, abertoRef, travadoRef, vivoEm, recarregarAberto, setTravado, avisarRef }) {
  const saiu = Date.now(), id = abertoRef.current && abertoRef.current.arquivo.ficha.id, p = document.hasFocus() && document.visibilityState === 'visible' ? 0 : 1;
  const minha = () => abertoRef.current && abertoRef.current.arquivo.ficha.id === id && travadoRef.current && travadoRef.current.motivo === 'outraAba' && vivoEm.current < saiu;
  postar({ t: 'quero', arq: id, p });
  setTimeout(async () => {
    for (const [de, r] of rivais) { if (Date.now() - r.em > 2000) rivais.delete(de); else if (r.p < p || (r.p === p && de < abaApp)) return; }
    if (!minha()) return;
    postar({ t: 'vivo', arq: id }); await recarregarAberto();
    if (minha()) { setTravado(null); avisarRef.current(texto, { ic: 'check' }); }
  }, 200);
}

export function usarJanelas({ ficha, travadoRef, editarAqui }) {
  const tipo = ficha ? ficha.tipo : '', id = ficha ? ficha.id : '', nome = ficha ? ficha.nome : '';
  /* o nome desta janela (o Documento cuida do dele) */
  useEffect(() => {
    if (!id || (tipo !== 'planilha' && tipo !== 'postits')) return undefined;
    const antes = document.title, pintar = () => { document.title = tituloJanela(nome, id) + ' · Vértice Docs'; };
    definirDocJanela(id, nome); pintar();
    const parar = ouvirJanelas(pintar);
    return () => { parar(); definirDocJanela('', ''); document.title = antes; };
  }, [id, tipo, nome]);

  const indo = useRef(null), segura = useRef(false), fila = useRef([]), editarRef = useRef(editarAqui); editarRef.current = editarAqui;
  /** Passa a edição para esta janela (uma vez só, mesmo com vários pedidos juntos) e repõe o que foi digitado no caminho. */
  const tomar = useCallback(() => {
    if (indo.current) return indo.current;
    indo.current = (async () => {
      try {
        await editarRef.current(true);
        const ate = Date.now() + 2500;
        await quadroAnim();
        while (Date.now() < ate && (tomada.cursor || document.querySelector('.faixa-aviso.trava') || (document.querySelector('.dc-texto') && !document.querySelector('.dc-texto[contenteditable=true]')))) await quadroAnim();
        if (fila.current.length) { const t = document.querySelector('.dc-texto[contenteditable=true]'); if (t && !t.contains(document.activeElement)) t.focus({ preventScroll: true }); }
        /* letras seguidas entram de uma vez; no Documento, palavra por palavra (a correção automática age no espaço) */
        while (fila.current.length) {
          const k = fila.current.shift(), doc = !!document.querySelector('.dc-texto'), letra = (x) => !!x && !x.cola && x.key.length === 1 && !x.ctrlKey && !x.metaKey && (!doc || x.key !== ' '), texto = k.key.length === 1 && !k.ctrlKey && !k.metaKey;
          if (letra(k)) while (letra(fila.current[0])) k.key += fila.current.shift().key;
          repor(k, texto); if (k.dedo && k.dedo.type !== 'pointerdown') continue; await quadroAnim(); if (!doc) await quadroAnim();
        }
      } finally { indo.current = null; tomada.indo = null; fila.current = []; }
    })(); tomada.indo = indo.current;
    return indo.current;
  }, []);

  /* os ouvintes ficam ligados o tempo todo: trocar os dois no meio da digitação deixava uma letra passar na frente das outras */
  useEffect(() => {
    if (!id) return undefined;
    const presa = () => travadoRef.current && travadoRef.current.motivo === 'outraAba' && emJanelasDoMesmo();
    const dentro = (el) => !(el && el.closest && el.closest('input, select, textarea:not(.pl-cap):not(.ef-campo):not(.qd-edita)')); /* o que se digita na busca ou na Caixa de Nome fica lá */
    const livre = (el) => !document.querySelector('.fundo, .paleta') && dentro(el);
    const tecla = (ev) => {
      if (!ev.isTrusted || !(indo.current || presa()) || !(indo.current ? dentro(ev.target) : livre(ev.target)) || !(indo.current ? ev.key.length === 1 || EDITA.test(ev.key) || /^(Tab|Home|End|Page|Arrow)/.test(ev.key) : teclaQueEdita(ev))) return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      fila.current.push({ key: ev.key, code: ev.code, ctrlKey: ev.ctrlKey, metaKey: ev.metaKey, shiftKey: ev.shiftKey });
      tomar();
    };
    const colar = (ev) => {
      if (!ev.isTrusted || !ev.clipboardData || !(indo.current || presa()) || !(indo.current ? dentro(ev.target) : livre(ev.target))) return;
      ev.preventDefault(); ev.stopImmediatePropagation();
      const cola = new DataTransfer(); for (const t of ev.clipboardData.types) if (t !== 'Files') cola.setData(t, ev.clipboardData.getData(t)); for (const f of ev.clipboardData.files) cola.items.add(f);
      fila.current.push({ key: 'colar', cola }); tomar();
    };
    /* v0.6.291: no Quadro, o primeiro gesto já arrasta: os movimentos ficam guardados e entram quando a edição chega (0,1 s) */
    const gesto = (ev) => {
      if (!ev.isTrusted || tipo !== 'postits' || ev.pointerType === 'touch' || !indo.current || !segura.current) return false;
      ev.preventDefault(); ev.stopImmediatePropagation(); if (/^pointer|^(?:dbl)?click/.test(ev.type)) fila.current.push({ key: 'gesto', dedo: ev, alvo: ev.target }); return true;
    };
    const dedo = (ev) => { if (gesto(ev)) return; if (ev.button === 0 && presa() && tipo !== 'docx' && livre(ev.target) && ev.target.closest && ev.target.closest(ONDE)) { segura.current = true; tomar().finally(() => { segura.current = false; }); gesto(ev); } };
    addEventListener('keydown', tecla, true); addEventListener('pointerdown', dedo, true); addEventListener('paste', colar, true); const G = ['pointermove', 'pointerup', 'mousedown', 'mousemove', 'mouseup', 'click', 'dblclick']; for (const t of G) addEventListener(t, gesto, true);
    return () => { removeEventListener('keydown', tecla, true); removeEventListener('pointerdown', dedo, true); removeEventListener('paste', colar, true); for (const t of G) removeEventListener(t, gesto, true); };
  }, [id, tipo, tomar, travadoRef]);
  return tomar;
}
