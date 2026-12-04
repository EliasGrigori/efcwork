/* Vértice Docs · Documento (v0.6.136, 0.7.3f): a janela do Gráfico (o tipo, o título e a mini planilha com os dados, com o
   gráfico ao lado mudando enquanto digita, como o Word abre o Excel) e a janela dos Ícones (busca, categorias, escolher vários).
   Carrega só quando abre. */
import { useEffect, useMemo, useState } from 'react';
import { Janela } from '../ui/comum.jsx';

const MAX_L = 13, MAX_C = 9;
/** dados: { g: { t, titulo, legenda, rotulos }, grade }; G: o módulo graficoDoc.js (para a prévia) */
export function JanelaGrafico({ dados, G, novo, aoOk, aoFechar }) {
  const [g, setG] = useState(dados.g);
  const [grade, setGrade] = useState(dados.grade);
  const previa = useMemo(() => { try { return G.svgDoXml(G.xmlDoGraficoDoc(g, grade), 300, 180); } catch { return ''; } }, [g, grade, G]);
  const mudar = (l, c, v) => setGrade((x) => x.map((r, i) => (i === l ? r.map((y, j) => (j === c ? v : y)) : r)));
  const nC = Math.max(...grade.map((r) => r.length));
  const linha = () => grade.length < MAX_L && setGrade((x) => [...x, [`Categoria ${x.length}`, ...Array(nC - 1).fill('')]]);
  const coluna = () => nC < MAX_C && setGrade((x) => x.map((r, i) => [...r, i === 0 ? `Série ${nC}` : '']));
  const tirarL = () => grade.length > 2 && setGrade((x) => x.slice(0, -1));
  const tirarC = () => nC > 2 && setGrade((x) => x.map((r) => r.slice(0, -1)));
  const ok = () => aoOk(JSON.stringify({ g, grade }));
  return (
    <Janela titulo={novo ? 'Inserir Gráfico' : 'Editar Dados do Gráfico'} icone="n:graficoDoc" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-grafico"
      rodape={<><span className="dc-nota" style={{ flex: 1 }}>Os dados vão junto no arquivo (o Word abre em Editar Dados).</span><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-grafico>
        <div className="dc-graf-tipos" role="radiogroup" aria-label="Tipo de gráfico">
          {G.TIPOS_DOC.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={g.t === k} className={g.t === k ? 'on' : undefined} data-tipo-graf={k} onClick={() => setG({ ...g, t: k })}>{n}</button>)}
        </div>
        <div className="dc-graf-corpo">
          <section className="rg-cartao dc-graf-dados">
            <label className="campo rg-campo"><span>Título</span><input type="text" value={g.titulo} data-campo="titulo" placeholder="Sem título" onChange={(e) => setG({ ...g, titulo: e.target.value })} /></label>
            <div className="dc-graf-grade" role="grid" aria-label="Dados do gráfico">
              {grade.map((r, l) => <div key={l} role="row" className="dc-graf-lin">{Array.from({ length: nC }, (_, c) => <input key={c} role="gridcell" aria-label={`Linha ${l + 1}, coluna ${c + 1}`} className={l === 0 || c === 0 ? 'cab' : undefined} value={r[c] ?? ''} data-cel={`${l}:${c}`} inputMode={l && c ? 'decimal' : 'text'} onChange={(e) => mudar(l, c, e.target.value)} />)}</div>)}
            </div>
            <div className="dc-graf-mais">
              <button type="button" className="btn sm" data-graf="linha" onClick={linha} disabled={grade.length >= MAX_L}>+ Categoria</button>
              <button type="button" className="btn sm" data-graf="coluna" onClick={coluna} disabled={nC >= MAX_C}>+ Série</button>
              <button type="button" className="btn sm" onClick={tirarL} disabled={grade.length <= 2}>− Categoria</button>
              <button type="button" className="btn sm" onClick={tirarC} disabled={nC <= 2}>− Série</button>
            </div>
          </section>
          <section className="rg-cartao dc-graf-previa" aria-label="Prévia do gráfico">
            <div className="dc-graf-svg" dangerouslySetInnerHTML={{ __html: previa }} />
            <label className="campo rg-campo"><span>Legenda</span><select value={g.legenda} data-campo="legenda" onChange={(e) => setG({ ...g, legenda: e.target.value })}>{[['baixo', 'Embaixo'], ['dir', 'À direita'], ['cima', 'Em cima'], ['esq', 'À esquerda'], ['nao', 'Sem legenda']].map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
            <label className="dc-marcar"><input type="checkbox" checked={!!g.rotulos} data-campo="rotulos" onChange={(e) => setG({ ...g, rotulos: e.target.checked })} /><span>Mostrar os valores (rótulos de dados)</span></label>
          </section>
        </div>
      </div>
    </Janela>
  );
}

/** Ícones: I = o módulo iconesInserir.js (a lista e o desenho) */
export function JanelaIcones({ I, aoOk, aoFechar }) {
  const [busca, setBusca] = useState('');
  const [cat, setCat] = useState('');
  const [escolhidos, setEscolhidos] = useState([]);
  useEffect(() => { setEscolhidos((e) => e); }, []);
  const t = busca.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const grupos = I.ICONES.map(([c, l]) => [c, l.filter(([k, pt]) => (!cat || cat === c) && (!t || (k + ' ' + pt).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().includes(t)))]).filter(([, l]) => l.length);
  const alternar = (k) => setEscolhidos((e) => (e.includes(k) ? e.filter((x) => x !== k) : [...e, k]));
  return (
    <Janela titulo="Inserir Ícones" icone="n:iconesDoc" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-icones"
      rodape={<><span className="dc-nota" style={{ flex: 1 }}>Ícones Tabler Icons (licença MIT).</span><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!escolhidos.length} onClick={() => aoOk(JSON.stringify(escolhidos))}>{escolhidos.length > 1 ? `Inserir (${escolhidos.length})` : 'Inserir'}</button></>}>
      <div className="janela-c" data-janela-icones>
        <div className="dc-ic-topo">
          <input type="search" value={busca} placeholder="Procurar ícone (ex.: capacete, caminhão, folha)" aria-label="Procurar ícone" data-campo="busca" onChange={(e) => setBusca(e.target.value)} />
        </div>
        <div className="dc-ic-cats" role="tablist" aria-label="Categorias">
          <button type="button" role="tab" aria-selected={!cat} className={!cat ? 'on' : undefined} onClick={() => setCat('')}>Todos</button>
          {I.ICONES.map(([c]) => <button key={c} type="button" role="tab" aria-selected={cat === c} className={cat === c ? 'on' : undefined} data-cat={c} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <div className="dc-ic-lista">
          {!grupos.length && <p className="dc-nota">Nenhum ícone com esse nome. Tente outra palavra.</p>}
          {grupos.map(([c, l]) => <section key={c}><span className="dc-gi-cab">{c}</span><div className="dc-ic-grade">
            {l.map(([k, pt, corpo]) => <button key={k} type="button" aria-pressed={escolhidos.includes(k)} className={escolhidos.includes(k) ? 'on' : undefined} title={pt} aria-label={pt} data-icone={k} onClick={() => alternar(k)}>
              <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: corpo }} /></button>)}
          </div></section>)}
        </div>
      </div>
    </Janela>
  );
}
