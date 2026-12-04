/* Vértice Docs · Documento (v0.6.128, 0.7.2b): a janela Formatar Números de Página, como no Word (o formato e em qual número começar). */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';

const FORMATOS = [['decimal', '1, 2, 3'], ['lowerLetter', 'a, b, c'], ['upperLetter', 'A, B, C'], ['lowerRoman', 'i, ii, iii'], ['upperRoman', 'I, II, III']];
const seg = (rotulo, opcoes, v, set, dado) => (
  <div className="dc-seg" role="radiogroup" aria-label={rotulo}>
    {opcoes.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={v === k} className={'btn sm' + (v === k ? ' on' : '')} data-campo={dado + '-' + k} onClick={() => set(k)}>{n}</button>)}
  </div>
);

/** dados: { fmt, inicio } (inicio null: continuar) */
export function JanelaNumeroPagina({ dados, aoOk, aoFechar }) {
  const [fmt, setFmt] = useState(dados.fmt || 'decimal');
  const [modo, setModo] = useState(dados.inicio != null ? 'comecar' : 'continuar');
  const [ini, setIni] = useState(String(dados.inicio != null ? dados.inicio : 1));
  const ok = () => {
    const n = Number(ini);
    if (modo === 'comecar' && !(Number.isInteger(n) && n >= 0 && n <= 9999)) return;
    aoOk(JSON.stringify({ fmt, inicio: modo === 'comecar' ? n : null }));
  };
  return (
    <Janela titulo="Formatar Números de Página" icone="n:numeroPagina" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-numeros>
        <section className="rg-cartao">
          <h3>Formato do número</h3>
          {seg('Formato do número', FORMATOS, fmt, setFmt, 'fmt')}
          <h3>Numeração</h3>
          {seg('Numeração das páginas', [['continuar', 'Continuar'], ['comecar', 'Começar em']], modo, setModo, 'modo')}
          {modo === 'comecar' && (
            <label className="campo rg-campo dc-num"><span>Número da primeira página</span>
              <span className="dc-num-c"><input type="text" inputMode="numeric" value={ini} data-campo="inicio" autoFocus onChange={(e) => { if (/^\d{0,4}$/.test(e.target.value)) setIni(e.target.value); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} /></span>
            </label>
          )}
          <p className="dc-nota">Vale para os números de página do cabeçalho e do rodapé; "de Y" continua contando as folhas.</p>
        </section>
      </div>
    </Janela>
  );
}
