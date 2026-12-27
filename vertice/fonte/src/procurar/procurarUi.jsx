/* Vértice Docs · janela Procurar nos arquivos (v0.6.282) */
import { useEffect, useRef, useState } from 'react';
import { Icone, Janela, dataHora } from '../ui/comum.jsx';
import { vizinho } from '../ui/acessivel.js';
import { procurar } from './procurar.js';
import { termosDe, trecho } from './textos.js';
import './procurar.css';

let ultima = ''; /* a última procura fica até fechar o app */
const Trecho = ({ t, termos }) => trecho(t, termos).map((x, i) => (x.on ? <mark key={i}>{x.t}</mark> : <span key={i}>{x.t}</span>));

export function JanelaProcurar({ banco, texto = '', aoAbrir, aoFechar }) {
  const [q, setQ] = useState(texto || ultima), [tipo, setTipo] = useState(''), [l, setL] = useState([]), [fim, setFim] = useState(null), [anda, setAnda] = useState(null), [abertos, setAbertos] = useState({});
  const vez = useRef(0), campo = useRef(null);
  useEffect(() => { if (campo.current) campo.current.select(); }, []);
  useEffect(() => {
    const n = ++vez.current; ultima = q; setAbertos({});
    if (!termosDe(q).some((t) => t.length > 1 || /\d/.test(t))) { setL([]); setFim(null); setAnda(null); return undefined; }
    const t = setTimeout(async () => { setFim(null); setAnda([0, 0]); let veio = false; const r = await procurar({ banco, q, tipo, parou: () => vez.current !== n, aoAchar: (x) => { veio = true; if (vez.current === n) setL(x); }, aoAndar: (a, b) => { if (vez.current === n) setAnda([a, b]); } }); if (vez.current !== n || !r) return; if (!veio) setL([]); setAnda(null); setFim(r); }, 220);
    return () => { clearTimeout(t); };
  }, [q, tipo, banco]);
  useEffect(() => () => { vez.current = -1; }, []);
  const termos = termosDe(q), total = l.reduce((a, x) => a + x.total, 0);
  const setas = (ev) => { if (!/^Arrow(Up|Down)$/.test(ev.key) || ev.target.tagName === 'SELECT') return; const bs = [...ev.currentTarget.querySelectorAll('.pq-it, .pq-mais')]; if (!bs.length) return; ev.preventDefault(); if (ev.target === campo.current) { if (ev.key === 'ArrowDown') bs[0].focus(); return; } if (ev.key === 'ArrowUp' && ev.target === bs[0]) { campo.current.focus(); return; } const v = vizinho(bs, ev.target, ev.key); if (v) v.focus(); };
  const ir = (f, p) => { aoFechar(); aoAbrir(f.id, p ? p.ir : null, termos.length > 1 && !(p && p.o && p.o.includes(termos.join(' '))) ? (termos.find((t) => p && p.o && p.o.includes(t)) || termos[0]) : termos.join(' ')); };
  return (
    <Janela titulo="Procurar nos arquivos" icone="busca" classe="pq-jan" aoFechar={aoFechar}>
      <div className="janela-c pq-c" data-procurar onKeyDown={setas}>
        <div className="pq-topo">
          <input type="search" ref={campo} value={q} data-foco data-pq-q placeholder="Palavra, número ou &quot;frase exata&quot;" aria-label="O que procurar dentro dos arquivos" onChange={(ev) => setQ(ev.target.value)} />
          <select value={tipo} data-pq-tipo aria-label="Em que arquivos" onChange={(ev) => setTipo(ev.target.value)}><option value="">Todos</option><option value="planilha">Planilhas</option><option value="docx">Documentos</option><option value="postits">Quadros</option><option value="pdf">PDFs</option></select>
        </div>
        <p className="pq-conta" role="status" data-pq-conta>{!termos.length ? 'Procura no texto das células, dos documentos, dos post-its, dos PDFs e dos comentários.' : anda ? `Procurando…${anda[1] ? ` ${anda[0]} de ${anda[1]}` : ''}` : fim ? (l.length ? `${total} ${total === 1 ? 'lugar' : 'lugares'} em ${l.length} ${l.length === 1 ? 'arquivo' : 'arquivos'}` : `Nada com “${q.trim()}” nos ${fim.arquivos} arquivos deste aparelho.`) : ''}</p>
        <div className="pq-lista">
          {l.slice(0, 200).map(({ f, l: achados, total: n }) => { const quantos = abertos[f.id] ? achados.length : 3; return (
            <section key={f.id} className="pq-arq" data-pq-arq={f.nome}>
              <button type="button" className="pq-it pq-nome" onClick={() => ir(f, achados[0])}><Icone n={f.tipo} /><b><Trecho t={[f.codigo, f.nome].filter(Boolean).join(' · ')} termos={termos} /></b><span className="pq-quando">{f.pastaNome || dataHora(f.alteradoEm).slice(0, 10)}</span></button>
              {achados.slice(0, quantos).map((p, i) => <button key={i} type="button" className="pq-it pq-achado" onClick={() => ir(f, p)}>{p.onde && <span className="pq-onde">{p.onde}</span>}<span className="pq-tr"><Trecho t={p.t} termos={termos} /></span></button>)}
              {n > quantos && <button type="button" className="pq-mais" disabled={!!abertos[f.id]} onClick={() => setAbertos((a) => ({ ...a, [f.id]: true }))}>{abertos[f.id] ? `e mais ${n - quantos}: abra o arquivo e use Localizar` : `Ver mais ${n - quantos}`}</button>}
            </section>); })}
        </div>
        {fim && fim.semContas > 0 && <p className="pq-nota">{fim.semContas === 1 ? 'Uma planilha muito grande entrou' : `${fim.semContas} planilhas muito grandes entraram`} sem o resultado das fórmulas.</p>}
        {fim && fim.fotos > 0 && <p className="pq-nota" data-pq-fotos>{fim.fotos === 1 ? 'Um PDF é só foto' : `${fim.fotos} PDFs são só foto`} (ou tem senha): ali só o nome é procurado.</p>}
      </div>
    </Janela>
  );
}
