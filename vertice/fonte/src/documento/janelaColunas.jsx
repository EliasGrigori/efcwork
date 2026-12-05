/* Vértice Docs · Documento (v0.6.138, 0.7.2e): a janela Colunas (Layout › Colunas › Mais Colunas…), com os campos do Word:
   Predefinidas, Número de colunas, Largura e espaçamento de cada coluna, Colunas de mesma largura e Linha entre colunas. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { colunasProntas } from './secoes.js';

const TW_CM = 1440 / 2.54;
const fmt = (tw) => (Math.round((tw / TW_CM) * 100) / 100).toString().replace('.', ',');
const num = (t) => { const n = Number(String(t).replace(',', '.').replace(/[^\d.-]/g, '')); return String(t).trim() !== '' && Number.isFinite(n) ? n : null; };
const PRONTAS = [['uma', 'Uma'], ['duas', 'Duas'], ['tres', 'Três'], ['esquerda', 'Esquerda'], ['direita', 'Direita']];

/** desenho pequeno de cada pronta (e da prévia): colunas de larguras w (proporção), com linha entre */
function Miniatura({ ws, linha }) {
  const soma = ws.reduce((s, v) => s + v, 0) || 1, gap = ws.length > 1 ? 4 : 0, util = 44 - gap * (ws.length - 1);
  let x = 6;
  return (
    <svg viewBox="0 0 56 64" width="44" height="50" aria-hidden="true">
      <rect x="1" y="1" width="54" height="62" rx="3" fill="var(--dc-folha-fundo, #fff)" stroke="currentColor" strokeOpacity=".35" />
      {ws.map((w, i) => { const lw = (w / soma) * util, x0 = x; x += lw + gap; return (
        <g key={i}>{[10, 17, 24, 31, 38, 45, 52].map((y) => <line key={y} x1={x0} x2={x0 + lw} y1={y} y2={y} stroke="currentColor" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round" />)}
          {linha && i > 0 && <line x1={x0 - gap / 2} x2={x0 - gap / 2} y1="8" y2="54" stroke="currentColor" strokeWidth="1" />}</g>); })}
    </svg>
  );
}

export function JanelaColunas({ dados, aoOk, aoFechar }) {
  const L = dados.larguraTw;
  const [v, setV] = useState(() => ({ num: dados.num, iguais: dados.iguais, linha: dados.linha, w: dados.larguras.map(fmt), e: dados.espacos.map(fmt) }));
  /* refaz as larguras quando muda o número ou a "mesma largura" (o Word divide o espaço que sobra) */
  const refazer = (o) => {
    const n = Math.max(1, Math.min(13, o.num)), esp = num(o.e[0]) != null ? num(o.e[0]) * TW_CM : 708;
    if (o.iguais || n === 1) { const cada = (L - esp * (n - 1)) / n; return { ...o, num: n, w: Array(n).fill(fmt(cada)), e: Array(n).fill(fmt(n > 1 ? esp : 0)).map((x, i) => (i === n - 1 ? '0' : x)) }; }
    const w = Array.from({ length: n }, (_, i) => o.w[i] ?? o.w[o.w.length - 1]), e = Array.from({ length: n }, (_, i) => (i === n - 1 ? '0' : o.e[i] ?? fmt(esp)));
    return { ...o, num: n, w, e };
  };
  const pronta = (k) => {
    const p = colunasProntas(k, L);
    setV((o) => (p.iguais === false ? { ...o, num: 2, iguais: false, w: p.larguras.map(fmt), e: [fmt(p.espaco), '0'] } : refazer({ ...o, num: p.num, iguais: true })));
  };
  const qual = v.num === 1 ? 'uma' : v.iguais ? (v.num === 2 ? 'duas' : v.num === 3 ? 'tres' : '') : v.num === 2 ? ((num(v.w[0]) ?? 0) < (num(v.w[1]) ?? 0) ? 'esquerda' : 'direita') : '';
  const ok = () => {
    const tw = (t, orig) => (orig != null && t === fmt(orig) ? orig : Math.round(Math.max(0, num(t) ?? 0) * TW_CM)); /* o que não mudou volta igual (1,25 cm fica 708, como no Word) */
    const larguras = v.w.map((t, i) => tw(t, dados.larguras[i])), espacos = v.e.map((t, i) => tw(t, dados.espacos[i] || (i < v.num - 1 ? dados.espaco : null)));
    if (larguras.some((x) => x < 360)) return; /* coluna de menos de 0,64 cm, como o Word não deixa */
    aoOk({ num: v.num, espaco: espacos[0] || (v.num > 1 ? 708 : 708), linha: v.linha, iguais: v.iguais || v.num === 1, larguras, espacos });
  };
  const larguraCol = (i, t) => setV((o) => {
    if (!o.iguais) return { ...o, w: o.w.map((x, j) => (j === i ? t : x)) };
    return o;
  });
  const espacoCol = (i, t) => setV((o) => (o.iguais ? refazer({ ...o, e: o.e.map(() => t) }) : { ...o, e: o.e.map((x, j) => (j === i ? t : x)) }));
  return (
    <Janela titulo="Colunas" icone="n:colunas" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-colunas>
        <section className="rg-cartao"><h3>Predefinidas</h3>
          <div className="dc-colunas-prontas" role="radiogroup" aria-label="Predefinidas">
            {PRONTAS.map(([k, n]) => (
              <button key={k} type="button" role="radio" aria-checked={qual === k} className={'dc-pronta' + (qual === k ? ' on' : '')} data-pronta={k} onClick={() => pronta(k)}>
                <Miniatura ws={k === 'uma' ? [1] : k === 'duas' ? [1, 1] : k === 'tres' ? [1, 1, 1] : k === 'esquerda' ? [3, 7] : [7, 3]} /><span>{n}</span>
              </button>))}
          </div>
        </section>
        <section className="rg-cartao"><h3>Largura e espaçamento</h3>
          <label className="campo rg-campo dc-num dc-col-num"><span>Número de colunas</span>
            <span className="dc-num-c"><input type="number" min="1" max="13" inputMode="numeric" value={v.num} data-campo="num" onChange={(e) => { const n = Number(e.target.value); if (n >= 1 && n <= 13) setV((o) => refazer({ ...o, num: n })); }} /></span>
          </label>
          <table className="dc-col-tab"><thead><tr><th>Col nº</th><th>Largura (cm)</th><th>Espaçamento (cm)</th></tr></thead>
            <tbody>{v.w.map((w, i) => (
              <tr key={i}><td>{i + 1}:</td>
                <td><input type="text" inputMode="decimal" value={w} disabled={v.iguais && i > 0} readOnly={v.iguais} data-campo={'w' + i} onChange={(e) => larguraCol(i, e.target.value)} /></td>
                <td>{i < v.num - 1 ? <input type="text" inputMode="decimal" value={v.e[i]} disabled={v.iguais && i > 0} data-campo={'e' + i} onChange={(e) => espacoCol(i, e.target.value)} /> : null}</td></tr>))}
            </tbody></table>
          <label className="dc-marca"><input type="checkbox" checked={v.iguais} disabled={v.num === 1} data-campo="iguais" onChange={(e) => setV((o) => refazer({ ...o, iguais: e.target.checked }))} /> Colunas de mesma largura</label>
          <label className="dc-marca"><input type="checkbox" checked={v.linha} disabled={v.num === 1} data-campo="linha" onChange={(e) => setV((o) => ({ ...o, linha: e.target.checked }))} /> Linha entre colunas</label>
        </section>
        <section className="rg-cartao dc-col-previa"><h3>Visualização</h3>
          <Miniatura ws={v.w.map((x) => num(x) || 1)} linha={v.linha && v.num > 1} />
          <p className="dc-dica">Aplicar a: esta seção</p>
        </section>
      </div>
    </Janela>
  );
}
