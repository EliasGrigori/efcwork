/* EFCdocs — peças comuns da tela: ícone, janelas, avisos, rotas e datas. */
import { contarJanela } from '../nucleo/emCwork.js'; import { abrirCamada } from '../nucleo/voltar.js'; /* v0.6.229 */
import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ICONES } from './icones.js';
import { NOVOS } from './iconesFaixa.js';

/* n = nome do ícone; "n:nome" usa os ícones novos da faixa. v0.6.31 (estilo E, escolhido em 19/11): traço de 1,3 nos novos e 1,5 nos outros. */
/* v0.6.12 (D-16): o desenho de cada ícone é guardado (o mesmo objeto sempre) e o ícone só é refeito quando muda de nome.
   Antes, cada tecla refazia o desenho de todos os ícones da tela (mais de 60 na faixa da planilha). */
const DESENHOS = new Map();
const desenhoDe = (n, novo) => { let d = DESENHOS.get(n); if (!d) DESENHOS.set(n, (d = { __html: (novo ? NOVOS[n.slice(2)] : ICONES[n]) || '' })); return d; };
export const Icone = memo(function Icone({ n, className, titulo }) {
  const novo = typeof n === 'string' && n.startsWith('n:');
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={novo ? 1.3 : 1.5} strokeLinecap="round" strokeLinejoin="round"
      aria-hidden={titulo ? undefined : true} role={titulo ? 'img' : undefined} aria-label={titulo} className={(novo ? 'ic-novo ' : '') + (className || '') || undefined}
      dangerouslySetInnerHTML={desenhoDe(n, novo)} />
  );
});

export function useMedia(consulta) {
  const ler = () => (typeof matchMedia !== 'undefined' ? matchMedia(consulta).matches : false);
  const [v, setV] = useState(ler);
  useEffect(() => {
    const m = matchMedia(consulta);
    const f = () => setV(m.matches);
    m.addEventListener('change', f);
    return () => m.removeEventListener('change', f);
  }, [consulta]);
  return v;
}

export function useRota() {
  const ler = () => { const r = location.hash.replace(/^#\/?/, '').replace(/\/c\/[^/?#]*$/, '') || ''; return r === 'pdf' ? 'externos' : r; }; /* v0.6.265: #/pdf derrubava o app (o PDF mora em Documentos externos) */ /* v0.6.85: o cartão (#/arq/<id>/c/<cartão>) não muda a rota; quem abre é o Quadro (ponte/conversa.js) */
  const [rota, setRota] = useState(ler);
  useEffect(() => {
    const f = () => setRota(ler());
    addEventListener('hashchange', f);
    return () => removeEventListener('hashchange', f);
  }, []);
  return rota;
}

export const irPara = (rota) => {
  location.hash = '#/' + rota;
};

const dois = (n) => String(n).padStart(2, '0');
export function dataHora(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return `${dois(d.getDate())}/${dois(d.getMonth() + 1)}/${d.getFullYear()} ${dois(d.getHours())}:${dois(d.getMinutes())}`;
}
export function hora(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  return dois(d.getHours()) + ':' + dois(d.getMinutes());
}

export function Marca({ className }) {
  return <img className={className} src="icon-192.png" alt="" width="34" height="34" />;
}

/* ---------- v0.6.0: pilha do Esc ----------
   Janela sobre janela (ou menu sobre janela): o Esc fecha só a de cima e devolve o teclado para a de baixo.
   Um único ouvinte, registrado antes de todos (captura na window), decide quem fecha. */
const pilhaEsc = [];
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Escape' || !pilhaEsc.length || ev.defaultPrevented) return;
    const topo = pilhaEsc[pilhaEsc.length - 1];
    if (topo.deixar && topo.deixar(ev)) return;
    if (ev.target && ev.target.closest && ev.target.closest('[data-esc-local]')) return; // a peça de dentro trata o próprio Esc (ex.: lista suspensa)
    ev.preventDefault(); ev.stopPropagation(); ev.stopImmediatePropagation();
    const anterior = topo.foco;
    topo.fechar.current();
    setTimeout(() => {
      const a = document.activeElement;
      if ((!a || a === document.body || !a.isConnected) && anterior && anterior.isConnected) anterior.focus({ preventScroll: true });
    }, 0);
  }, true);
}
/* v0.6.281: o Tab fica dentro da janela aberta (dá a volta no fim). Vale só quando a camada de cima é uma janela; menu e lista por
   cima dela cuidam do próprio teclado. Fica no fim da fila (bolha): quem trata o Tab dentro da janela (grade, lista) vem antes. */
const TABS = 'button,input,select,textarea,a[href],[tabindex],[contenteditable="true"]';
export const alcancaveis = (raiz) => [...raiz.querySelectorAll(TABS)].filter((e) => !e.disabled && e.tabIndex >= 0 && e.type !== 'hidden' && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (ev) => {
    if (ev.key !== 'Tab' || ev.defaultPrevented || ev.ctrlKey || ev.altKey || ev.metaKey || !pilhaEsc.length) return;
    const topo = pilhaEsc[pilhaEsc.length - 1], j = topo.el && topo.el.current;
    if (!j || !j.matches || !j.matches('.janela, [data-prende-tab]')) return;
    const l = alcancaveis(j); if (!l.length) { ev.preventDefault(); j.focus(); return; }
    const a = document.activeElement, mesmo = (x) => x === a || (a && a.type === 'radio' && x.type === 'radio' && a.name && x.name === a.name), dentro = j.contains(a) && a !== j;
    const vai = !dentro ? (ev.shiftKey ? l[l.length - 1] : l[0]) : ev.shiftKey ? (mesmo(l[0]) ? l[l.length - 1] : null) : mesmo(l[l.length - 1]) ? l[0] : null;
    if (vai) { ev.preventDefault(); vai.focus(); if (vai.select && /^(text|search|number|)$/.test(vai.type || 'x')) vai.select(); }
  });
}
/** Liga o Esc de uma camada (janela, menu, painel). `el` (opcional) é o elemento da camada. */
export function usarEsc(fechar, ativo = true, el = null, deixar = null) {
  const ref = useRef(fechar);
  ref.current = fechar;
  useEffect(() => {
    if (!ativo) return undefined;
    const item = { fechar: ref, el, deixar, foco: document.activeElement };
    pilhaEsc.push(item);
    return () => { const i = pilhaEsc.indexOf(item); if (i >= 0) pilhaEsc.splice(i, 1); };
  }, [ativo]); // eslint-disable-line react-hooks/exhaustive-deps
}
/** Quantas camadas abertas respondem ao Esc (para testes e para quem precisa saber se há janela por cima). */
export const camadasAbertas = () => pilhaEsc.length;

/** v0.6.229: o Voltar do celular fecha esta camada antes de sair do arquivo. */
export function usarVoltar(fechar, ativo = true) {
  const ref = useRef(fechar); ref.current = fechar;
  useEffect(() => (ativo ? abrirCamada(() => ref.current()) : undefined), [ativo]);
}

/** Janela (diálogo). Esc fecha só a de cima; toque fora fecha.
    v0.6.0 (estilo Camadas): cabeçalho com ícone opcional e subtítulo. */
/** v0.6.343: a janela anda pelo título, como no Excel e no Word (só com mouse ou caneta, e sem sair da tela). */
function arrastarPeloTitulo(ev) {
  const j = ev.currentTarget.parentElement; if (ev.button || ev.pointerType === 'touch' || ev.target.closest('button, input, select, a') || innerWidth <= 700) return; const r = j.getBoundingClientRect(), [x0, y0] = (j._pos || [0, 0]), px = ev.clientX, py = ev.clientY, h = ev.currentTarget; ev.preventDefault(); h.setPointerCapture(ev.pointerId);
  const mover = (e) => { const dx = Math.max(60 - r.right, Math.min(innerWidth - 60 - r.left, e.clientX - px)), dy = Math.max(-r.top, Math.min(innerHeight - 48 - r.top, e.clientY - py)); j._pos = [x0 + dx, y0 + dy]; j.style.translate = `${j._pos[0]}px ${j._pos[1]}px`; }, solta = () => { h.removeEventListener('pointermove', mover); h.removeEventListener('pointerup', solta); h.removeEventListener('pointercancel', solta); };
  h.addEventListener('pointermove', mover); h.addEventListener('pointerup', solta); h.addEventListener('pointercancel', solta);
}
export function Janela({ titulo, children, aoFechar, classe = '', rodape, rotulo, icone, subtitulo, acoes }) {
  const ref = useRef(null);
  usarEsc(aoFechar, true, ref); usarVoltar(aoFechar);
  useEffect(() => { contarJanela(true); return () => contarJanela(false); }, []); /* v0.6.150: o Cwork escurece a faixa das abas junto */
  useEffect(() => {
    const foco = ref.current && (ref.current.querySelector('[data-foco]') || ref.current.querySelector('input,textarea,button.primary,button.perigo,select'));
    const antes = document.activeElement, eu = ref.current;
    if (foco) foco.focus();
    if (eu && !eu.contains(document.activeElement)) eu.focus({ preventScroll: true }); /* v0.6.281: janela sem campo nenhum também recebe o teclado */
    /* v0.6.281: fechada pelo botão ou pelo clique fora, o teclado volta para onde estava (antes ficava solto na página) */
    return () => { setTimeout(() => { const a = document.activeElement; if ((!a || a === document.body) && antes && antes !== document.body && antes.isConnected && !(antes.matches('input,textarea,[contenteditable="true"]') && matchMedia('(pointer: coarse)').matches)) antes.focus({ preventScroll: true }); }, 0); };
  }, []);
  return (
    <div className="fundo" onMouseDown={(ev) => { if (ev.target === ev.currentTarget) aoFechar(); }}>
      <div className={'janela ' + classe} role="dialog" aria-modal="true" aria-label={rotulo || titulo} ref={ref} tabIndex={-1}>
        {titulo && (
          <div className="janela-h" onPointerDown={arrastarPeloTitulo}>
            {icone && <span className="janela-ic" aria-hidden="true"><Icone n={icone} /></span>}
            <h2>{titulo}{subtitulo && <span className="janela-sub">{subtitulo}</span>}</h2>
            {acoes /* v0.6.190: ícones no canto de cima (a lixeira, pela regra do Elias) */}
            <button type="button" className="iconbtn" aria-label="Fechar" onClick={aoFechar}><Icone n="x" /></button>
          </div>
        )}
        {children}
        {rodape && <div className="janela-r">{rodape}</div>}
      </div>
    </div>
  );
}

/** Pergunta simples: texto, campo opcional (linha ou várias linhas) e confirmar. */
export function Pergunta({ p, aoFechar }) {
  const [valor, setValor] = useState(p.valor || '');
  const [erro, setErro] = useState('');
  const confirmar = () => {
    if (p.campo) {
      const e = p.validar ? p.validar(valor) : '';
      if (e) { setErro(e); return; }
    }
    p.aoConfirmar(p.varias ? valor : valor.trim());
    aoFechar();
  };
  /* v0.6.36: janela própria de um editor (ex.: Texto para colunas), aberta pelo mesmo caminho da pergunta */
  if (p.Componente) return <p.Componente {...p.props} aoFechar={aoFechar} />;
  return (
    <Janela titulo={p.titulo} classe="pergunta" icone={p.icone || (p.perigo ? 'lixeira' : 'pergunta')} aoFechar={aoFechar} rodape={(
      <>
        <button type="button" className="btn sm" onClick={aoFechar}>Voltar</button>
        <button type="button" className={'btn sm ' + (p.perigo ? 'perigo' : 'primary')} onClick={confirmar}>{p.confirmar || 'Confirmar'}</button>
      </>
    )}>
      <div className="janela-c">
        {p.texto && <p>{p.texto}</p>}
        {p.campo && (
          <label className="campo-t">
            {p.campo}
            {p.varias
              ? <textarea value={valor} maxLength={p.max || 2000} rows={4} onChange={(ev) => { setValor(ev.target.value); setErro(''); }}
                  onKeyDown={(ev) => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) confirmar(); }} />
              : <input value={valor} maxLength={p.max || 120} inputMode={p.modo} placeholder={p.dica} onChange={(ev) => { setValor(ev.target.value); setErro(''); }}
                  onKeyDown={(ev) => { if (ev.key === 'Enter') confirmar(); }} />}
            <span className="erro-t" role="alert">{erro}</span>
          </label>
        )}
      </div>
    </Janela>
  );
}

/* v0.6.262: o que está aberto na tela muda o lugar do aviso. Antes era uma regra "body:has(...)" no CSS, que obrigava o navegador a
   refazer o estilo do documento inteiro a cada pedaço posto na tela (num Word de 200 páginas, 14 ms por parágrafo colado) */
const PERTO = [['assist', '.qd-assist'], ['planilha', '.pl-cv'], ['painel', '.dc-coms-cel, .dc-painel-rev, .dc-painel-sel']];
const oQueTemPerto = () => PERTO.filter(([, s]) => document.querySelector(s)).map(([n]) => n).join(' ');

export function Avisos({ lista, tirar, menu }) {
  const [com, setCom] = useState(''), tem = lista.length > 0;
  useLayoutEffect(() => {
    if (!tem) return undefined;
    const ver = () => setCom(oQueTemPerto());
    ver();
    const ob = new MutationObserver(ver); ob.observe(document.body, { childList: true, subtree: true });
    return () => ob.disconnect();
  }, [tem]);
  return (
    <div className="toasts" aria-live="polite" data-menu={menu} data-com={com || undefined}>
      {lista.map((a) => (
        <div className="toast" role="status" key={a.id}>
          {a.ic === 'check'
            ? <span className="t-success-check" data-state="out" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg></span>
            : <Icone n={a.ic || 'info'} />}
          <span>{a.texto}</span>
          {a.acao && <button type="button" onClick={() => { a.acao.fazer(); tirar(a.id); }}>{a.acao.rotulo}</button>}
          {a.longo && <button type="button" className="toast-x" data-aviso-fechar aria-label="Fechar o aviso" title="Fechar" onClick={() => tirar(a.id)}><Icone n="x" /></button>} {/* v0.6.149: fechar o aviso na hora */}
        </div>
      ))}
    </div>
  );
}
/* v0.6.27: rolagem suave da roda do mouse (planilha e quadro) */
export { rolarSuave, andarSuave, pararSuave, rodaDeMouse, deltaEmPx, faltaAndar } from './rodaSuave.js';
/* v0.6.28: rolar com o dedo a partir de imagens e gráficos da planilha */
export { panComEmbalo, pararEmbalo } from './panToque.js';
