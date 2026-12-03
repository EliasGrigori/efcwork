/* Vértice Docs · Documento (v0.6.120, 5ª parte da v0.7.1): as janelas do grupo Dados do Layout da Tabela, como no Word:
   Classificar (até 3 colunas), Converter Tabela em Texto e Converter Texto em Tabela (esta pelo menu Inserir › Tabela). */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { colunasSugeridas, cortar } from './separarTexto.js';

const TIPOS = [['texto', 'Texto'], ['numero', 'Número'], ['data', 'Data']];
const rodape = (aoFechar, ok) => <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>;
const seg = (rotulo, opcoes, v, set, dado, apagado = false) => (
  <div className="dc-seg" role="radiogroup" aria-label={rotulo}>
    {opcoes.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={v === k} disabled={apagado} className={'btn sm' + (v === k ? ' on' : '')} data-campo={dado + '-' + k} onClick={() => set(k)}>{n}</button>)}
  </div>
);

/** Classificar: "Classificar por", "Depois por" e "Depois por", cada um com coluna, tipo e ordem; e se a lista tem cabeçalho */
export function JanelaClassificar({ dados, aoOk, aoFechar }) {
  const { nomes, tipos, varias } = dados;
  const [cab, setCab] = useState(!varias && !!dados.cab);
  const [ch, setCh] = useState([{ col: '0', tipo: tipos[0] || 'texto', ordem: 'c' }, { col: '', tipo: 'texto', ordem: 'c' }, { col: '', tipo: 'texto', ordem: 'c' }]);
  const nomeCol = (c) => (cab && nomes[c] ? nomes[c] : `Coluna ${c + 1}`);
  const mudar = (k, o) => setCh(ch.map((x, j) => (j === k ? { ...x, ...o, ...(o.col != null && o.col !== '' ? { tipo: tipos[Number(o.col)] || 'texto' } : {}) } : x)));
  const ok = () => aoOk([cab ? 1 : 0, ...ch.filter((x) => x.col !== '').map((x) => `${x.col},${x.tipo},${x.ordem}`)].join('|'));
  const chave = (k, rot) => (
    <section className="rg-cartao dc-chave" key={k}>
      <h3>{rot}</h3>
      <div className="dc-chave-l">
        <label className="campo"><span>Coluna</span>
          <select value={ch[k].col} data-campo={'col' + (k + 1)} onChange={(e) => mudar(k, { col: e.target.value })}>
            {k > 0 && <option value="">(nenhuma)</option>}
            {nomes.map((_, c) => <option key={c} value={String(c)}>{nomeCol(c)}</option>)}
          </select>
        </label>
        <label className="campo"><span>Tipo</span>
          <select value={ch[k].tipo} data-campo={'tipo' + (k + 1)} disabled={ch[k].col === ''} onChange={(e) => mudar(k, { tipo: e.target.value })}>
            {TIPOS.map(([v, n]) => <option key={v} value={v}>{n}</option>)}
          </select>
        </label>
      </div>
      {seg('Ordem', [['c', 'Crescente'], ['d', 'Decrescente']], ch[k].ordem, (o) => mudar(k, { ordem: o }), 'ordem' + (k + 1), ch[k].col === '')}
    </section>
  );
  return (
    <Janela titulo="Classificar" icone="n:classificar" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-classificar" rodape={rodape(aoFechar, ok)}>
      <div className="janela-c" data-janela-tabela data-janela-classificar>
        {chave(0, 'Classificar por')}{chave(1, 'Depois por')}{chave(2, 'Depois por')}
        <section className="rg-cartao dc-chave">
          {varias ? <p className="dc-nota">Só as linhas escolhidas mudam de lugar.</p> : <>
            <h3>Minha lista tem</h3>
            {seg('Minha lista tem', [['1', 'Linha de cabeçalho'], ['0', 'Sem linha de cabeçalho']], cab ? '1' : '0', (x) => setCab(x === '1'), 'cab')}
          </>}
        </section>
      </div>
    </Janela>
  );
}

const SEPARADORES = { par: 'Marcas de parágrafo', tab: 'Tabulações', pv: 'Ponto e vírgula', outro: 'Outro' };
/* o separador: os mesmos botões de escolher do Classificar; "Outro" abre o campo do sinal ao lado */
function Separador({ v, set, outro, setOutro, nomes, rotulo, nota }) {
  return (
    <section className="rg-cartao">
      <h3>{rotulo}</h3>
      <div className="dc-seg dc-seps" role="radiogroup" aria-label={rotulo}>
        {Object.keys(SEPARADORES).map((k) => <button key={k} type="button" role="radio" aria-checked={v === k} className={'btn sm' + (v === k ? ' on' : '')} data-sep={k} onClick={() => set(k)}>{(nomes && nomes[k]) || SEPARADORES[k]}</button>)}
        {v === 'outro' && <input type="text" className="dc-sep-outro" maxLength={1} value={outro} data-campo="outro" aria-label="O sinal que separa" onChange={(e) => setOutro(e.target.value.slice(-1))} />}
      </div>
      {nota && <p className="dc-nota">{nota}</p>}
    </section>
  );
}
const valorSep = (v, outro) => (v === 'outro' ? (outro ? 'outro:' + outro : '') : v);

/** Converter Tabela em Texto: com que separar as células */
export function JanelaConverterTexto({ aoOk, aoFechar }) {
  const [v, setV] = useState('tab');
  const [outro, setOutro] = useState('-');
  const ok = () => { const s = valorSep(v, outro); if (s) aoOk(s); };
  return (
    <Janela titulo="Converter Tabela em Texto" icone="n:converterTexto" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape(aoFechar, ok)}>
      <div className="janela-c" data-janela-tabela data-janela-converter>
        <Separador v={v} set={setV} outro={outro} setOutro={setOutro} rotulo="Separar texto com" nota="Cada linha da tabela vira um parágrafo." />
      </div>
    </Janela>
  );
}

/** Converter Texto em Tabela: o separador e o número de colunas (o Word sugere pelo texto escolhido) */
export function JanelaTextoEmTabela({ dados, aoOk, aoFechar }) {
  const pars = dados.pars;
  const ini = pars.some((p) => p.textContent.includes('\t')) ? 'tab' : pars.some((p) => p.textContent.includes(';')) ? 'pv' : 'par';
  const [v, setV0] = useState(ini);
  const [outro, setOutro0] = useState('-');
  const [n, setN] = useState(String(colunasSugeridas(pars, ini)));
  const sep = valorSep(v, outro);
  const setV = (k) => { setV0(k); const s = valorSep(k, outro); if (s) setN(String(colunasSugeridas(pars, s))); };
  const setOutro = (x) => { setOutro0(x); if (x) setN(String(colunasSugeridas(pars, 'outro:' + x))); };
  const nc = Math.max(1, Math.min(63, Number(n) || 1));
  const SEP = { tab: '\t', pv: ';' };
  const linhas = !sep ? 0 : v === 'par' ? Math.ceil(pars.length / nc) : pars.reduce((a, p) => a + Math.ceil(cortar(p, SEP[v] || outro).length / nc), 0);
  const ok = () => { if (sep) aoOk(`${sep}|${nc}`); };
  return (
    <Janela titulo="Converter Texto em Tabela" icone="tabela" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape(aoFechar, ok)}>
      <div className="janela-c" data-janela-tabela data-janela-texto-tabela>
        <section className="rg-cartao">
          <h3>Tamanho da tabela</h3>
          <label className="campo rg-campo dc-num"><span>Número de colunas</span>
            <span className="dc-num-c"><input type="text" inputMode="numeric" value={n} data-campo="colunas" onChange={(e) => setN(e.target.value.replace(/[^\d]/g, ''))}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} /></span>
          </label>
          <div className="campo rg-campo dc-num"><span>Número de linhas</span><span className="dc-num-v" data-linhas>{linhas}</span></div>
        </section>
        <Separador v={v} set={setV} outro={outro} setOutro={setOutro} rotulo="Separar texto em" nomes={{ par: 'Parágrafos' }} />
      </div>
    </Janela>
  );
}
