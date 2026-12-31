/* Vértice Docs · Planilha (v0.6.311): o campo dentro da célula quando parte do texto tem outra letra: mostra cada pedaço como ele é, como no Excel.
   Quem manda é o edit da Planilha (texto + rt); aqui só se desenha, se lê o que foi digitado e se guarda a seleção. A barra de fórmulas continua com texto comum. */
import { forwardRef, useImperativeHandle, useEffect, useLayoutEffect, useRef } from 'react';
import { pedacosRico, tamDoPedaco } from './ricoCelula.js';
import { fonteCanvas } from './grade.js';

const lerTexto = (el) => { let t = ''; const anda = (n) => { for (const x of n.childNodes) { if (x.nodeType === 3) t += x.data; else if (x.nodeName !== 'BR') anda(x); } }; anda(el); return t.replace(/\r/g, '').replace(/\u00a0/g, ' '); };
function selecao(el) {
  const s = getSelection(); if (!s.rangeCount || !el.contains(s.anchorNode) || !el.contains(s.focusNode)) return null; const r = s.getRangeAt(0), ate = (n, o) => { const q = document.createRange(); q.selectNodeContents(el); q.setEnd(n, o); return q.toString().length; };
  return [ate(r.startContainer, r.startOffset), ate(r.endContainer, r.endOffset)];
}
function escolher(el, a, z) {
  const acha = (k) => { const w = document.createTreeWalker(el, 4); let n, u = null; while ((n = w.nextNode())) { if (k <= n.data.length) return [n, k]; k -= n.data.length; u = n; } return u ? [u, u.data.length] : [el, 0]; }, p = acha(a), q = acha(z); getSelection().setBaseAndExtent(p[0], p[1], q[0], q[1]);
}
export const CampoRico = forwardRef(function CampoRico({ valor, rt, est, z = 1, familia, corDe, cursor, selRef, aoMudar, aoTecla, aoFocar, rotulo, focar, corretor, classe = 'celula' }, ref) {
  const el = useRef(null), marca = useRef(''), comp = useRef(false), foco = useRef(false);
  useImperativeHandle(ref, () => ({
    focar: () => { if (!el.current) return; el.current.focus(); const [a, b] = selRef.current; escolher(el.current, a, b); },
    el: () => el.current && { value: lerTexto(el.current), setSelectionRange: (a, b) => { selRef.current = [a, b]; escolher(el.current, a, b); } },
    posicao: () => selRef.current[1],
  }));
  const peds = pedacosRico(rt, est), css = (q) => { const s = { font: fonteCanvas({ ...q.e, tam: tamDoPedaco(q) }, z, familia) }, l = [q.e.u && 'underline', q.e.st && 'line-through'].filter(Boolean); if (q.e.cor) s.color = corDe(q.e.cor); if (l.length) s.textDecoration = l.join(' '); if (q.va) s.verticalAlign = q.va; return s; };
  const quer = JSON.stringify(peds.map((q) => [q.t, css(q)]));
  /* o que o navegador já escreveu no pedaço certo fica como está; se ficou diferente, desenha de novo e devolve o cursor */
  useLayoutEffect(() => {
    const e = el.current; if (!e || comp.current) return; const tem = JSON.stringify([...e.children].filter((x) => x.dataset.p).map((x) => [x.textContent, JSON.parse(x.dataset.p)])), solto = [...e.childNodes].some((x) => x.nodeType === 3), fim = valor.endsWith('\n');
    if (tem === quer && !solto && marca.current === quer.length + (fim ? 'f' : '')) return; marca.current = quer.length + (fim ? 'f' : '');
    if (tem !== quer || solto || fim !== (e.lastChild && e.lastChild.nodeName === 'BR')) { e.textContent = ''; for (const q of peds) { const s = document.createElement('span'), k = css(q); s.dataset.p = JSON.stringify(k); Object.assign(s.style, k); s.textContent = q.t; e.appendChild(s); } if (fim) e.appendChild(document.createElement('br')); }
    if (document.activeElement === e) { const [a, b] = selRef.current; escolher(e, a, b); }
  });
  useEffect(() => { if (focar && document.activeElement !== el.current) { el.current.focus(); const [a, b] = selRef.current; escolher(el.current, a, b); } foco.current = true; }, [focar]); // eslint-disable-line react-hooks/exhaustive-deps
  const mudarRef = useRef(null); mudarRef.current = { aoMudar, valor, cursor };
  useEffect(() => { const f = () => { const e = el.current; if (!e || comp.current || document.activeElement !== e) return; const s = selecao(e); if (!s || lerTexto(e) !== mudarRef.current.valor) return; selRef.current = s; if (s[1] !== mudarRef.current.cursor) mudarRef.current.aoMudar(mudarRef.current.valor, s[1], true); }; document.addEventListener('selectionchange', f); return () => document.removeEventListener('selectionchange', f); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const digitou = () => { if (comp.current) return; const t = lerTexto(el.current), s = selecao(el.current) || [t.length, t.length]; aoMudar(t, s[1]); selRef.current = s; };
  const poe = (t) => { const [a, b] = selRef.current; aoMudar(valor.slice(0, a) + t + valor.slice(b), a + t.length); selRef.current = [a + t.length, a + t.length]; };
  return (
    <div className={`ef ${classe} rico`}>
      <div ref={el} className="ef-campo" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={rotulo} data-campo-rico spellCheck={!!corretor} lang="pt-BR"
        onInput={digitou} onCompositionStart={() => { comp.current = true; }} onCompositionEnd={() => { comp.current = false; digitou(); }} onFocus={aoFocar}
        onPaste={(ev) => { ev.preventDefault(); poe(ev.clipboardData.getData('text/plain').replace(/\r\n?/g, '\n')); }} onDrop={(ev) => ev.preventDefault()}
        onKeyDown={(ev) => { if (!comp.current) aoTecla(ev); }} />
    </div>
  );
});
