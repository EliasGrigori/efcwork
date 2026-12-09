/* Vértice Docs · Documento (v0.6.165, 0.8.0a): as listas da aba Equação, como as do Word. Cada modelo aparece desenhado de verdade
   (MathML, com os quadradinhos dos lugares vazios). Os modelos e o desenho só carregam ao abrir a lista. */
import { useEffect, useState } from 'react';

let DADOS = null;
function useDados() {
  const [d, setD] = useState(DADOS);
  useEffect(() => {
    if (!d) Promise.all([import('./equacaoGalerias.js'), import('./equacaoMml.js'), import('./equacaoModelo.js')]).then(([g, m, mo]) => { DADOS = { G: g, mml: m.mmlDaEquacao, M: mo }; setD(DADOS); });
  }, [d]);
  return d;
}
/** o desenho do modelo (itens da árvore) em MathML */
function desenho(D, itens, exib) {
  const eq = { para: false, paraAbre: '', paraPr: '', maths: [{ abre: `<m:oMath xmlns:m="${D.M.NS_M}">`, row: itens }] };
  return D.mml(eq).replace('<math ', exib ? '<math displaystyle="true" ' : '<math ');
}
const Carregando = ({ tipo }) => <div className="dc-geq" data-galeria-eq={tipo} aria-busy="true"><span className="dc-gi-cab">Carregando…</span></div>;

/** Inserir › Equação (a seta): as prontas do Word e as do controle de qualidade */
export function GaleriaEquacoes({ executar, fechar, bloq }) {
  const D = useDados();
  if (!D) return <Carregando tipo="prontas" />;
  const grupos = [...new Set(D.G.PRONTAS.map((p) => p.grupo))];
  return (
    <div className="dc-geq dc-geq-prontas" data-galeria-eq="prontas" role="group" aria-label="Equações prontas">
      {grupos.map((g) => (
        <section key={g}>
          <span className="dc-gi-cab">{g}</span>
          {D.G.PRONTAS.filter((p) => p.grupo === g).map((p) => (
            <button key={p.id} type="button" className="dc-geq-pronta" disabled={!!bloq} data-eq-pronta={p.id} aria-label={p.nome} onClick={() => { fechar(); executar('equacao.pronta|' + p.id); }}>
              <span className="dc-geq-nome">{p.nome}</span>
              <span className="dc-geq-mml" dangerouslySetInnerHTML={{ __html: desenho(D, p.itens(), true) }} />
            </button>
          ))}
        </section>
      ))}
    </div>
  );
}
/** a lista de uma estrutura (fracao, indice, radical...) */
export function GaleriaEstrutura({ executar, fechar, bloq, tipo }) {
  const D = useDados();
  if (!D) return <Carregando tipo={tipo} />;
  const grupos = D.G.ESTRUTURAS_EQ[tipo] || [];
  return (
    <div className="dc-geq" data-galeria-eq={tipo} role="group" aria-label={D.G.NOMES_ESTRUTURAS[tipo]}>
      {grupos.map((g) => (
        <section key={g.nome}>
          <span className="dc-gi-cab">{g.nome}</span>
          <div className="dc-geq-grade">
            {g.itens.map((x) => (
              <button key={x.id} type="button" disabled={!!bloq} title={x.nome} aria-label={x.nome} data-eq-modelo={x.id} onClick={() => { fechar(); executar('equacao.estrutura|' + x.id); }}>
                <span className="dc-geq-mml" dangerouslySetInnerHTML={{ __html: desenho(D, x.itens(), true) }} />
              </button>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
/** Símbolos: os grupos do Word, um de cada vez (escolhe no seletor de cima) */
export function GaleriaSimbolosEq({ executar, fechar, bloq }) {
  const D = useDados();
  const [grupo, setGrupo] = useState('basica');
  if (!D) return <Carregando tipo="simbolos" />;
  const g = D.G.SIMBOLOS_EQ.find((x) => x.id === grupo) || D.G.SIMBOLOS_EQ[0];
  return (
    <div className="dc-geq dc-geq-simb" data-galeria-eq="simbolos" role="group" aria-label="Símbolos da equação">
      <label className="dc-geq-grupo"><span>Grupo</span>
        <select value={g.id} onChange={(e) => setGrupo(e.target.value)} aria-label="Grupo de símbolos" data-foco>
          {D.G.SIMBOLOS_EQ.map((x) => <option key={x.id} value={x.id}>{x.nome}</option>)}
        </select>
      </label>
      <div className="dc-geq-simbolos">
        {g.l.map((c) => <button key={c} type="button" disabled={!!bloq} title={c} aria-label={'Símbolo ' + c} data-eq-simbolo={c} onClick={() => { fechar(); executar('equacao.simbolo|' + c); }}>{c}</button>)}
      </div>
    </div>
  );
}
const FEITAS = {};
/** o componente da lista de uma estrutura (um só para cada tipo, para o React não montar de novo) */
export const galeriaDe = (tipo) => FEITAS[tipo] || (FEITAS[tipo] = (p) => <GaleriaEstrutura {...p} tipo={tipo} />);
