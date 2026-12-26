/* Vértice Docs · v0.6.270: as folhas de uma revisão, com as células mudadas pintadas. Usada por quem propõe (toca e escreve) e por quem decide (só vê). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { svgDaPagina } from '../planilha/paginaDesenho.js';
import { paginasDaRevisao } from '../planilha/revisao.js';
import { textoDoCampo, opcoesDoCampo } from '../planilha/modoDocumento.js';
import { chave } from '../planilha/ref.js';
import './revisao.css';

const lugar = (f, pg) => ({ left: (f.x / pg.W) * 100 + '%', top: (f.y / pg.H) * 100 + '%', width: (f.w / pg.W) * 100 + '%', height: (f.h / pg.H) * 100 + '%' });

function CampoAberto({ f, pg, conteudo, motor, abaId, aoGuardar, aoSair }) {
  const inicial = textoDoCampo(conteudo, motor, abaId, f.l, f.c), [t, setT] = useState(inicial), fechou = useRef(false);
  const opcoes = opcoesDoCampo(conteudo, motor, abaId, f.l, f.c);
  const fim = (guarda, passo = 0) => { if (fechou.current) return; fechou.current = true; const ok = !guarda || t === inicial || aoGuardar(f, t) !== false; aoSair(ok ? passo : 0); };
  const comum = {
    className: 'md-campo rv-campo', autoFocus: true, 'data-rv-campo': chave(f.l, f.c), 'aria-label': 'Célula ' + chave(f.l, f.c),
    style: { ...lugar(f, pg), '--tam': (f.tam / pg.W) * 100 + 'cqw', textAlign: f.al === 'c' ? 'center' : f.al === 'd' ? 'right' : 'left', fontWeight: f.b ? 700 : 400 },
    onBlur: () => fim(true),
    onKeyDown: (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); fim(false); return; }
      if (ev.key === 'Tab') { ev.preventDefault(); fim(true, ev.shiftKey ? -1 : 1); return; }
      if (ev.key === 'Enter' && !ev.altKey && !ev.shiftKey) { ev.preventDefault(); fim(true, 1); }
    },
  };
  if (opcoes) return <select {...comum} value={t} onChange={(ev) => setT(ev.target.value)}><option value="">&nbsp;</option>{!opcoes.includes(t) && t !== '' && <option value={t}>{t}</option>}{opcoes.map((o) => <option key={o} value={o}>{o}</option>)}</select>;
  const Caixa = f.qb ? 'textarea' : 'input';
  return <Caixa {...comum} value={t} autoComplete="off" onChange={(ev) => setT(ev.target.value)} />;
}

/** mudadas: Set de 'B5' desta aba; aoGuardar(campo, texto): só para quem propõe; foco: a célula para mostrar (muda de objeto a cada toque na lista) */
export function FolhaRevisao({ conteudo, abaId, nome, mudadas, aoGuardar, foco }) {
  const m = useMemo(() => { try { return paginasDaRevisao(conteudo, abaId, nome); } catch (e) { return { paginas: [], aviso: String((e && e.message) || e), motor: null }; } }, [conteudo, abaId, nome]);
  const [aberto, setAberto] = useState(null), raiz = useRef(null);
  useEffect(() => { setAberto(null); }, [abaId]);
  useEffect(() => { if (foco && raiz.current) { const el = raiz.current.querySelector(`[data-rv-mudou="${foco.cel}"]`); if (el) el.scrollIntoView({ block: 'center', inline: 'center' }); } }, [foco]);
  const acha = (pg, ev) => { const r = ev.currentTarget.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * pg.W, y = ((ev.clientY - r.top) / r.height) * pg.H; return (pg.campos || []).find((f) => x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.h); };
  const anda = (passo) => { if (!passo || !aberto) { setAberto(null); return; } const l = m.paginas.flatMap((pg, i) => (pg.campos || []).map((f) => ({ p: i, k: chave(f.l, f.c) }))), i = l.findIndex((x) => x.k === aberto.k); setAberto(l[i + passo] || null); };
  return (
    <main className={'md-folhas rv-folhas' + (aoGuardar ? ' escreve' : '')} id="conteudo" ref={raiz}>
      {!m.paginas.length && <p className="md-vazio">{m.aviso || 'Não há nada para mostrar.'}</p>}
      {m.paginas.map((pg, i) => (
        <div key={i} className="md-folha" data-rv-folha={i} style={{ width: `min(100%, ${Math.round(pg.W * 4 / 3)}px)`, aspectRatio: `${pg.W} / ${pg.H}` }}
          onClick={aoGuardar ? (ev) => { if (ev.target.closest('.rv-campo')) return; const f = acha(pg, ev); setAberto(f ? { p: i, k: chave(f.l, f.c) } : null); } : undefined}>
          <div className="md-svg" aria-hidden="true" dangerouslySetInnerHTML={{ __html: svgDaPagina(pg, { id: 'rv' + i + '_' }) }} />
          {(pg.campos || []).filter((f) => mudadas.has(chave(f.l, f.c))).map((f) => <span key={chave(f.l, f.c)} className={'rv-mudou' + (foco && foco.cel === chave(f.l, f.c) ? ' foco' : '')} data-rv-mudou={chave(f.l, f.c)} style={lugar(f, pg)} />)}
          {aberto && aberto.p === i && (pg.campos || []).filter((f) => chave(f.l, f.c) === aberto.k).map((f) => <CampoAberto key={aberto.k} f={f} pg={pg} conteudo={conteudo} motor={m.motor} abaId={abaId} aoGuardar={aoGuardar} aoSair={anda} />)}
        </div>
      ))}
    </main>
  );
}

export const AbasRevisao = ({ conteudo, abaId, aoMudar, conta }) => {
  const l = conteudo.ordem.filter((id) => !conteudo.abas[id].oculta); if (l.length < 2) return null;
  return <div className="int-abas rv-abas" role="tablist" aria-label="Abas da planilha">{l.map((id) => <button key={id} type="button" role="tab" aria-selected={id === abaId} className={'int-aba' + (id === abaId ? ' on' : '')} data-rv-aba={conteudo.abas[id].nome} onClick={() => aoMudar(id)}>{conteudo.abas[id].nome}{conta(id) > 0 && <span className="qt">{conta(id)}</span>}</button>)}</div>;
};

/** Antes e depois de uma célula, um embaixo do outro. */
export const AntesDepois = ({ x }) => (
  <dl className="rv-ad"><div><dt>Antes</dt><dd>{x.at === '' ? <em>vazia</em> : x.at}</dd></div><div><dt>Depois</dt><dd className="rv-novo">{x.dt === '' ? <em>vazia</em> : x.dt}</dd></div></dl>
);
