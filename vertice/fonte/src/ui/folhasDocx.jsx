/* Vértice Docs v0.6.290: as folhas de um documento do Word só para ler, com o parágrafo tocado e as mudanças marcadas. Usada pelo modo
   documento (docxLido.jsx), por quem propõe e por quem decide (telaRevisao.jsx). */
import { useEffect, useRef, useState } from 'react';
import { Icone, Janela } from './comum.jsx';
import { modoRev, definirModoRev } from '../documento/revisaoModo.js';
import { ehNovo, podeTirar } from '../documento/propostaDoc.js';
import '../documento/documento.css'; import './revisao.css';

const PT = 4 / 3;
export async function folhasDe(conteudo, marcadas) {
  const { folhasDoOutro } = await import('../documento/janelaDoc.jsx'), antes = modoRev();
  try { if (marcadas) definirModoRev('todas'); return await folhasDoOutro(conteudo); } finally { definirModoRev(antes); }
}
/** Imprimir (ou salvar em PDF) um documento sem abrir o editor. */
export async function imprimirDocx(conteudo, nome) {
  const [fs, { imprimirFolhas }] = await Promise.all([folhasDe(conteudo), import('../documento/imprimirDoc.js')]), raiz = document.createElement('div');
  raiz.className = 'dc-imprimir'; const papeis = new Map(); for (const f of fs) { raiz.appendChild(f.el); papeis.set(f.el.getAttribute('data-papel') || '', { largura: f.w, altura: f.h }); }
  await imprimirFolhas({ raiz, largura: fs[0].w, altura: fs[0].h, papeis: papeis.size > 1 ? [...papeis] : null }, nome);
}

/** o parágrafo desenhado: em qual bloco está e a ordem dele lá dentro */
const paragrafosDoPedaco = (ped) => [...ped.firstElementChild.querySelectorAll('.dc-p')].filter((e) => !e.parentElement.closest('.dc-forma, .dc-ancora, .dc-p'));
function chaveDo(el) {
  const ped = el.closest('[data-bloco]'); if (!ped) return '';
  const l = ped.firstElementChild.matches('.dc-p') ? [ped.firstElementChild] : paragrafosDoPedaco(ped), p = el.closest('.dc-p'), k = l.indexOf(p) >= 0 ? l.indexOf(p) : l.findIndex((x) => x.contains(el));
  return k < 0 ? (l.length === 1 ? ped.dataset.bloco + '.0' : '') : ped.dataset.bloco + '.' + k;
}

/** chaves: Map 'bloco.ordem' → a entrada (n ou 'NA3'); mudados: Set das entradas; aoTocar(entrada) */
export function FolhasDocx({ conteudo, marcadas = false, chaves = null, mudados = null, aoTocar = null, foco = null }) {
  const raiz = useRef(null), [fs, setFs] = useState(null), [erro, setErro] = useState(''), [larg, setLarg] = useState(0), [refaz, setRefaz] = useState(false);
  useEffect(() => { let vivo = true; setRefaz(true); folhasDe(conteudo, marcadas).then((f) => { if (vivo) { setFs({ f, chaves }); setErro(''); setRefaz(false); } }).catch((e) => { if (vivo) { setErro(String((e && e.message) || e)); setRefaz(false); } }); return () => { vivo = false; }; }, [conteudo, marcadas]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { const el = raiz.current; if (!el) return undefined; const medir = () => setLarg(el.clientWidth); medir(); const ro = new ResizeObserver(medir); ro.observe(el); return () => ro.disconnect(); }, []);
  useEffect(() => {
    const el = raiz.current && raiz.current.querySelector('[data-folhas]'); if (!el || !fs || !larg) return;
    const rolo = raiz.current, y = rolo.scrollTop; el.textContent = '';
    for (const [k, f] of fs.f.entries()) {
      const esc = Math.min(1, ((aoTocar && larg < 620 ? 660 : larg) - 24) / (f.w * PT)) /* no telefone, quem escreve vê a folha maior e anda para os lados (como na planilha) */, c = document.createElement('div'); c.className = 'md-folha rvd-folha'; c.dataset.rvFolha = String(k);
      c.style.cssText = `width:${f.w * PT * esc}px;height:${f.h * PT * esc}px`; f.el.style.transform = `scale(${esc})`; f.el.style.transformOrigin = '0 0'; c.appendChild(f.el); el.appendChild(c);
    }
    rolo.scrollTop = y;
  }, [fs, larg]); // eslint-disable-line react-hooks/exhaustive-deps
  /* pinta os parágrafos mudados */
  useEffect(() => {
    if (!raiz.current || !fs || !fs.chaves || !larg) return;
    for (const ped of raiz.current.querySelectorAll('[data-bloco]')) { const l = ped.firstElementChild.matches('.dc-p') ? [ped.firstElementChild] : paragrafosDoPedaco(ped); l.forEach((p, k) => { const e = fs.chaves.get(ped.dataset.bloco + '.' + k), m = e !== undefined && mudados && mudados.has(e); p.classList.toggle('rvd-mudou', !!m); p.classList.toggle('rvd-foco', !!m && !!foco && foco.e === e); if (m) p.dataset.rvMudou = String(e); else delete p.dataset.rvMudou; }); }
  }, [fs, larg, mudados, foco]);
  useEffect(() => { if (!foco || !raiz.current) return; const p = raiz.current.querySelector(`[data-rv-mudou="${foco.e}"]`); if (p) p.scrollIntoView({ block: 'center' }); }, [foco, fs]);
  const toca = (ev) => { if (!aoTocar || !fs || !fs.chaves || String(getSelection())) return; const k = chaveDo(ev.target), e = k ? fs.chaves.get(k) : undefined; aoTocar(e === undefined ? null : e); };
  return (
    <main className={'md-folhas rvd' + (aoTocar ? ' escreve' + (larg < 620 ? ' larga' : '') : '')} id="conteudo" ref={raiz} data-docx-folhas={fs ? fs.f.length : 'lendo'} aria-busy={refaz}>
      {erro && <p className="md-vazio">Não deu para mostrar o documento: {erro}</p>}
      {!fs && !erro && <p className="md-vazio" role="status">Abrindo o documento…</p>}
      <div data-folhas className="rvd-lista" onClick={toca} />
    </main>
  );
}

/* ---------- a janela que muda um parágrafo ---------- */
const RE = /[\ue000-\uf8ff]/;
function montarCampo(el, t, partes) {
  el.textContent = '';
  for (const c of String(t).split(/([\ue000-\uf8ff])/)) {
    if (!c) continue; if (!RE.test(c)) { el.appendChild(document.createTextNode(c)); continue; }
    const s = document.createElement('span'), n = partes[c.charCodeAt(0) - 0xe000] || ''; s.className = 'rvd-peca'; s.contentEditable = 'false'; s.dataset.peca = c; s.textContent = n === '\n' ? '↵' : n === '\t' ? '⇥' : n; el.appendChild(s);
    if (n === '\n') el.appendChild(document.createElement('br'));
  }
}
const lerCampo = (el) => { let t = ''; const anda = (n) => { for (const x of n.childNodes) { if (x.nodeType === 3) t += x.data.replace(/[\n\u00a0]/g, ' ').replace(/[\ue000-\uf8ff]/g, ''); else if (x.dataset && x.dataset.peca) t += x.dataset.peca; else if (x.nodeName !== 'BR') { if (t && x.nodeName === 'DIV') t += ' '; anda(x); } } }; anda(el); return t; };

/** x = o parágrafo (propostaDoc.paragrafosDe); texto = o de agora no rascunho; novo = escreve um parágrafo depois dele */
export function JanelaParagrafo({ x, texto, novo, aoGuardar, aoNovo, aoFechar }) {
  const campo = useRef(null), [erro, setErro] = useState('');
  useEffect(() => { montarCampo(campo.current, novo ? texto || '' : texto === null ? x.t : texto, novo ? [] : x.partes); campo.current.focus(); const s = getSelection(); s.selectAllChildren(campo.current); s.collapseToEnd(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const guardar = () => {
    const t = lerCampo(campo.current), falta = novo ? [] : x.partes.filter((_, i) => !t.includes(String.fromCharCode(0xe000 + i)));
    if (novo ? !t.trim() : !t.trim() && podeTirar(x)) { if (novo) setErro('Escreva o texto do parágrafo.'); else aoGuardar(null); return; }
    if (falta.length) { setErro('Não dá para tirar daqui ' + falta.map((p) => (p === '\n' ? 'a quebra de linha' : p === '\t' ? 'a tabulação' : p)).join(', ') + '. Se isso deve sair, escreva no motivo.'); montarCampo(campo.current, x.t, x.partes); return; }
    if (t.length > 5000) { setErro('O texto passou de 5.000 letras.'); return; }
    aoGuardar(t);
  };
  return (
    <Janela titulo={novo ? 'Parágrafo novo' : 'Mudar o parágrafo'} aoFechar={aoFechar} classe="rvd-janela" rodape={<>
      {!novo && podeTirar(x) && <button type="button" className="btn sm" data-rvd-tirar onClick={() => aoGuardar(null)}>Tirar este parágrafo</button>}
      {!novo && !x.tabela && <button type="button" className="btn sm" data-rvd-novo onClick={aoNovo}>Parágrafo novo abaixo</button>}
      <span className="rvd-vao" />
      <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
      <button type="button" className="btn sm primary" data-rvd-ok onClick={guardar}>Guardar no rascunho</button></>}>
      <div ref={campo} className="rvd-campo" contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={novo ? 'Texto do parágrafo novo' : 'Texto do parágrafo'} data-foco data-rvd-campo
        onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); if (ev.ctrlKey || ev.metaKey) guardar(); } }}
        onPaste={(ev) => { ev.preventDefault(); document.execCommand('insertText', false, ev.clipboardData.getData('text/plain').replace(/\s*\n\s*/g, ' ')); }} />
      <p className="erro-t" role="alert">{erro}</p>
    </Janela>
  );
}

/** Antes e depois de um parágrafo */
export const AntesDepoisTexto = ({ x }) => (ehNovo(x) ? <dl className="rv-ad"><div><dt>Entra</dt><dd className="rv-novo">{x.dt}</dd></div></dl>
  : <dl className="rv-ad"><div><dt>Antes</dt><dd>{x.at === '' ? <em>vazio</em> : x.at}</dd></div><div><dt>Depois</dt><dd className="rv-novo">{x.dv === null ? <em>o parágrafo sai</em> : x.dt === '' ? <em>vazio</em> : x.dt}</dd></div></dl>);
export { Icone };
