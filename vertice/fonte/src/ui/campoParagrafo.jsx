/* Vértice Docs v0.6.307: o campo que muda um parágrafo na proposta do Documento: texto e formatação (propostaFormato.js), com desfazer próprio.
   No campo, a letra normal do parágrafo é texto solto; o que tem outra letra fica em <span data-f>. */
import { useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Icone } from './comum.jsx';
import { ALINHAR, NOMES_RE, igualF } from '../documento/propostaFormato.js';
import { CORES_DOC, REALCES } from '../documento/listasDoc.js';

const RE = /[\ue000-\uf8ff]/, TAMS = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28, 36];
const css = (q, base) => (q.b ? 'font-weight:700;' : base.b ? 'font-weight:400;' : '') + (q.i ? 'font-style:italic;' : base.i ? 'font-style:normal;' : '') + (q.u || q.s ? `text-decoration:${q.u ? 'underline ' : ''}${q.s ? 'line-through' : ''};` : '') + (q.cor ? `color:#${q.cor};` : '') + (q.re ? `background:${REALCES[q.re]};${q.cor ? '' : 'color:#000;'}` : '') + (q.tam !== base.tam ? `font-size:${Math.min(40, Math.max(10, (16 * q.tam) / base.tam))}px;` : '');
function montar(el, t, L, base, partes) {
  el.textContent = ''; let i = 0;
  while (i < t.length) {
    if (RE.test(t[i])) { const c = t[i], s = document.createElement('span'), n = partes[c.charCodeAt(0) - 0xe000] || ''; s.className = 'rvd-peca'; s.contentEditable = 'false'; s.dataset.peca = c; s.textContent = n === '\n' ? '↵' : n === '\t' ? '⇥' : n; el.appendChild(s); if (n === '\n') el.appendChild(document.createElement('br')); i += 1; continue; }
    let j = i + 1; const q = L[i] || base; while (j < t.length && !RE.test(t[j]) && igualF(L[j] || base, q)) j += 1;
    const txt = document.createTextNode(t.slice(i, j)); if (igualF(q, base)) el.appendChild(txt); else { const s = document.createElement('span'); s.dataset.f = JSON.stringify(q); s.style.cssText = css(q, base); s.appendChild(txt); el.appendChild(s); } i = j;
  }
}
/** o texto e a letra de cada posição, lidos do campo (ou de um pedaço dele) */
function ler(el, base) {
  let t = ''; const L = [], poe = (s, q) => { t += s; for (let k = 0; k < s.length; k++) L.push(q); };
  const anda = (n, q) => { for (const x of n.childNodes) { if (x.nodeType === 3) poe(x.data.replace(/[\n\u00a0]/g, ' ').replace(/[\ue000-\uf8ff]/g, ''), q); else if (x.dataset && x.dataset.peca) poe(x.dataset.peca, null); else if (x.nodeName !== 'BR') { if (t && x.nodeName === 'DIV') poe(' ', q); let p = q; if (x.dataset && x.dataset.f) try { p = JSON.parse(x.dataset.f); } catch { /* fica a de fora */ } anda(x, p); } } }; anda(el, base); return { t, L };
}
function selecao(el, base) {
  const s = getSelection(); if (!s.rangeCount || !el.contains(s.anchorNode) || !el.contains(s.focusNode)) return null; const r = s.getRangeAt(0), ate = (n, o) => { const q = document.createRange(); q.selectNodeContents(el); q.setEnd(n, o); return ler(q.cloneContents(), base).t.length; };
  return [ate(r.startContainer, r.startOffset), ate(r.endContainer, r.endOffset)];
}
function escolher(el, a, z) {
  const acha = (k) => { let n = 0, u = [el, el.childNodes.length]; const anda = (p) => { for (const x of p.childNodes) { if (x.nodeType === 3) { if (k <= n + x.data.length) { u = [x, k - n]; return true; } n += x.data.length; } else if (x.dataset && x.dataset.peca) { if (k <= n) { u = [p, [...p.childNodes].indexOf(x)]; return true; } n += 1; } else if (anda(x)) return true; } return false; }; anda(el); return u; };
  const s = getSelection(), p = acha(a), q = acha(z); s.setBaseAndExtent(p[0], p[1], q[0], q[1]);
}

/** ref: { ler() → { t, L, al }, repor(t) } · vista = { base, letras, al } */
export function CampoParagrafo({ ref, texto, partes, vista, rotulo, semLetra = false, aoConfirmar, aoErro }) {
  const el = useRef(null), base = vista.base, sel = useRef([texto.length, texto.length]), hist = useRef({ v: [], r: [], t: 0 }), [al, setAl] = useState(vista.al), alR = useRef(vista.al), [jeito, setJeito] = useState(base), [paleta, setPaleta] = useState('');
  const foto = () => ({ ...ler(el.current, base), al: alR.current, sel: sel.current }), poeAl = (v) => { alR.current = v; setAl(v); };
  const guarda = (junto) => { const h = hist.current, agora = Date.now(); if (junto && agora - h.t < 700 && h.v.length) { h.t = agora; return; } h.v.push(foto()); if (h.v.length > 200) h.v.shift(); h.r = []; h.t = junto ? agora : 0; };
  const volta = (de, para) => { const h = hist.current; if (!h[de].length) return; h[para].push(foto()); const x = h[de].pop(); h.t = 0; montar(el.current, x.t, x.L, base, partes); poeAl(x.al); el.current.focus(); escolher(el.current, ...x.sel); sel.current = x.sel; ver(); };
  const ver = () => { if (!el.current) return; const s = selecao(el.current, base); if (s) sel.current = s; const [a, z] = sel.current, { L } = ler(el.current, base), l = (a === z ? [L[a - 1] || L[a]] : L.slice(a, z)).filter(Boolean); if (!l.length) { setJeito(base); return; } setJeito(Object.fromEntries(Object.keys(l[0]).map((k) => [k, l.every((q) => q[k] === l[0][k]) ? l[0][k] : null]))); };
  useEffect(() => { montar(el.current, texto, vista.letras, base, partes); el.current.focus(); const s = getSelection(); s.selectAllChildren(el.current); s.collapseToEnd(); ver(); const f = () => { if (el.current && el.current.contains(getSelection().anchorNode)) ver(); }; document.addEventListener('selectionchange', f); return () => document.removeEventListener('selectionchange', f); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useImperativeHandle(ref, () => ({ ler: () => ({ ...ler(el.current, base), al: alR.current }), repor: (t) => { guarda(false); montar(el.current, t, vista.letras, base, partes); } }));
  /* sem trecho escolhido, vale para a palavra do cursor, como no Word */
  const faz = (m) => {
    const { t, L } = ler(el.current, base); let [a, z] = sel.current; if (a === z) { while (a > 0 && /[\p{L}\p{N}]/u.test(t[a - 1])) a -= 1; while (z < t.length && /[\p{L}\p{N}]/u.test(t[z])) z += 1; } if (a === z) { aoErro('Escolha o trecho que deve mudar.'); return; }
    aoErro(''); guarda(false); for (let k = a; k < z; k++) if (L[k]) L[k] = { ...L[k], ...m }; const s = sel.current; montar(el.current, t, L, base, partes); el.current.focus(); escolher(el.current, ...s); sel.current = s; ver();
  };
  const liga = (k) => faz({ [k]: jeito[k] === 1 ? 0 : 1 }), segura = (ev) => ev.preventDefault();
  const bt = (k, nome, ic, atalho) => <button type="button" className="iconbtn" data-rvd-f={k} aria-pressed={jeito[k] === 1} aria-label={nome} title={nome + (atalho ? ` (${atalho})` : '')} onPointerDown={segura} onMouseDown={segura} onClick={() => liga(k)}><Icone n={ic} /></button>;
  const cor = (k, v, nome, fundo) => <button key={v || 'nada'} type="button" className={'rvd-cor' + (v ? '' : ' sem')} data-rvd-cor={v || 'nada'} aria-label={nome} title={nome} aria-pressed={jeito[k] === v} style={v ? { background: fundo } : undefined} onPointerDown={segura} onMouseDown={segura} onClick={() => { faz({ [k]: v }); setPaleta(''); }}>{v ? '' : nome}</button>;
  return (
    <>
      {!semLetra && <div className="rvd-faixa" role="toolbar" aria-label="Formatação do trecho">
        {bt('b', 'Negrito', 'n:negrito', 'Ctrl+N')}{bt('i', 'Itálico', 'n:italico', 'Ctrl+I')}{bt('u', 'Sublinhado', 'n:sublinhado', 'Ctrl+S')}{bt('s', 'Riscado', 'n:tachado')}
        <select value={jeito.tam == null ? '' : jeito.tam} data-rvd-tam aria-label="Tamanho da letra" title="Tamanho da letra" onChange={(ev) => { if (ev.target.value) faz({ tam: Number(ev.target.value) }); }}>{jeito.tam == null && <option value="">·</option>}{[...new Set([...TAMS, ...(jeito.tam ? [jeito.tam] : [])])].sort((a, b) => a - b).map((t) => <option key={t} value={t}>{String(t).replace('.', ',')}</option>)}</select>
        <button type="button" className="iconbtn" data-rvd-pal="cor" aria-expanded={paleta === 'cor'} aria-label="Cor da letra" title="Cor da letra" onPointerDown={segura} onMouseDown={segura} onClick={() => setPaleta(paleta === 'cor' ? '' : 'cor')}><Icone n="n:corfonte" /></button>
        <button type="button" className="iconbtn" data-rvd-pal="re" aria-expanded={paleta === 're'} aria-label="Realce" title="Realce" onPointerDown={segura} onMouseDown={segura} onClick={() => setPaleta(paleta === 're' ? '' : 're')}><Icone n="n:realce" /></button>
        <select value={al} data-rvd-al aria-label="Alinhamento do parágrafo" title="Alinhamento do parágrafo" onChange={(ev) => { guarda(false); poeAl(ev.target.value); }}>{Object.entries({ left: 'À esquerda', center: 'No centro', right: 'À direita', both: 'Justificado' }).filter(([k]) => ALINHAR[k]).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
      </div>}
      {paleta && <div className="rvd-cores" role="group" aria-label={paleta === 'cor' ? 'Cor da letra' : 'Realce'}>{paleta === 'cor' ? <>{cor('cor', '', 'Preta')}{CORES_DOC.filter(([h]) => h !== '000000').map(([h, n]) => cor('cor', h, n, '#' + h))}</> : <>{cor('re', '', 'Sem realce')}{Object.keys(NOMES_RE).map((k) => cor('re', k, NOMES_RE[k][0].toUpperCase() + NOMES_RE[k].slice(1), REALCES[k]))}</>}</div>}
      <div ref={el} className="rvd-campo" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={rotulo} data-foco data-rvd-campo style={{ textAlign: al === 'both' ? 'justify' : al, ...(base.b ? { fontWeight: 700 } : {}), ...(base.i ? { fontStyle: 'italic' } : {}) }}
        onBeforeInput={(ev) => { const q = ev.nativeEvent.inputType || ''; if (q.startsWith('format')) ev.preventDefault(); }}
        onKeyDown={(ev) => {
          const mod = ev.ctrlKey || ev.metaKey, k = ev.key.toLowerCase(); if (ev.key === 'Enter') { ev.preventDefault(); if (mod) aoConfirmar(); return; } if (!mod || ev.altKey) return;
          const f = { n: 'b', b: 'b', i: 'i', s: 'u', u: 'u' }[k]; if (f && !semLetra) { ev.preventDefault(); ev.stopPropagation(); liga(f); } else if (k === 'z' || k === 'y') { ev.preventDefault(); ev.stopPropagation(); if (k === 'z' && !ev.shiftKey) volta('v', 'r'); else volta('r', 'v'); }
        }}
        onPaste={(ev) => { ev.preventDefault(); document.execCommand('insertText', false, ev.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' ')); }} />
      <EscutaCampo el={el} aoMudar={guarda} aoVoltar={volta} />
    </>
  );
}
/* o beforeinput do React não traz o inputType em todos os navegadores: escuta direto */
function EscutaCampo({ el, aoMudar, aoVoltar }) {
  const f = useRef(null); f.current = { aoMudar, aoVoltar };
  useEffect(() => { const e = el.current, h = (ev) => { const q = ev.inputType || ''; if (q === 'historyUndo' || q === 'historyRedo') { ev.preventDefault(); if (q === 'historyUndo') f.current.aoVoltar('v', 'r'); else f.current.aoVoltar('r', 'v'); return; } if (q.startsWith('format') || q === 'insertParagraph' || q === 'insertLineBreak') { ev.preventDefault(); return; } f.current.aoMudar(/^(insertText|insertCompositionText|deleteContentBackward)$/.test(q)); }; e.addEventListener('beforeinput', h); return () => e.removeEventListener('beforeinput', h); }, [el]);
  return null;
}
