/* Vértice Docs · Documento (v0.6.124): a janela Tabelas Rápidas (Inserir › Tabela), com a miniatura de cada modelo. */
import { Janela } from '../ui/comum.jsx';
import { AMOSTRAS_TABELA } from './amostrasTabela.js';
import { modelos } from './tabelasRapidas.js';

function Miniatura({ m }) {
  const a = (AMOSTRAS_TABELA.find((x) => x.k === m.estilo) || AMOSTRAS_TABELA[0]).a, n = m.cols.length, soma = m.cols.reduce((x, y) => x + y, 0);
  const cor = (h) => (h ? '#' + h : undefined);
  return (
    <table className="dc-rapida-mini" aria-hidden="true">
      <colgroup>{m.cols.map((c, k) => <col key={k} style={{ width: (c / soma) * 100 + '%' }} />)}</colgroup>
      <tbody>{m.linhas.slice(0, m.k === 'calendario' ? 7 : 6).map((l, r) => { /* como a tabela que entra: o estilo pinta só a 1ª linha; as tiras contam a partir da 2ª */
        const cab = r === 0, neg = r > 0 && r < (m.cab || 0), tira = !cab && a.tira && (r - 1) % 2 === 0;
        const st = { background: cab ? cor(a.cab) : tira ? cor(a.tira) : cor(a.fundo), color: cab && a.cabTexto ? cor(a.cabTexto) : undefined, fontWeight: (cab && (a.cab || a.cabNeg)) || neg ? 700 : 400, borderColor: cor(a.borda) || 'transparent' };
        const meio = (k) => (m.k === 'calendario' || (m.k === 'checklist' && k > 0) ? 'center' : undefined);
        return <tr key={r}>{l.length === 1 ? <td colSpan={n} style={{ ...st, textAlign: m.titulo ? 'center' : 'left', background: m.secoes && m.secoes.includes(r) ? '#f2f2f2' : st.background }}>{l[0]}</td>
          : l.map((t, k) => <td key={k} style={{ ...st, textAlign: meio(k), background: k === 0 && a.col1 && !cab ? cor(a.col1) : st.background, color: k === 0 && a.col1 && !cab ? '#fff' : st.color }}>{t}</td>)}</tr>;
      })}</tbody>
    </table>
  );
}

/** clicar num modelo insere a tabela no lugar do cursor */
export function JanelaTabelasRapidas({ aoOk, aoFechar }) {
  return (
    <Janela titulo="Tabelas Rápidas" icone="tabela" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-rapidas" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button></>}>
      <div className="janela-c" data-janela-tabela data-janela-rapidas>
        <div className="dc-rapidas">
          {modelos().map((m) => (
            <button key={m.k} type="button" className="dc-rapida" data-rapida={m.k} onClick={() => aoOk(m.k)}>
              <span className="dc-rapida-caixa"><Miniatura m={m} /></span>
              <b>{m.nome}</b><span>{m.desc}</span>
            </button>
          ))}
        </div>
        <p className="dc-nota">Os textos são de exemplo: troque pelos seus.</p>
      </div>
    </Janela>
  );
}
