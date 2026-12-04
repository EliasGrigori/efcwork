/* Vértice Docs · Documento (v0.6.113, 1ª parte da v0.7.1): Inserir › Tabela, como no Word.
   A grade de quadradinhos no alto do menu (passar o dedo ou o mouse mostra "3x2 Tabela"; clicar insere) e a janela
   Inserir Tabela (número de colunas e de linhas). No toque, quadradinhos de 44 px e uma grade menor, para caber no celular. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { AMOSTRAS_TABELA } from './amostrasTabela.js';

const toque = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;

/** a grade do menu Tabela; executar('inserir.tabela|CxL') insere e fecha o menu */
export function GradeTabela({ executar, fechar, bloq }) {
  const [cols, lins] = toque() ? [6, 6] : [10, 8];
  const [sob, setSob] = useState([0, 0]); /* colunas e linhas acesas */
  const inserir = (c, l) => { fechar(); executar(`inserir.tabela|${c}x${l}`); };
  const tecla = (ev) => {
    const [c, l] = sob;
    const mover = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[ev.key];
    if (mover) { ev.preventDefault(); ev.stopPropagation(); setSob([Math.min(cols, Math.max(1, (c || 1) + (c ? mover[0] : 0))), Math.min(lins, Math.max(1, (l || 1) + (l ? mover[1] : 0)))]); }
    else if ((ev.key === 'Enter' || ev.key === ' ') && c && l) { ev.preventDefault(); inserir(c, l); }
  };
  return (
    <div className="dc-grade-tab" data-grade-tabela>
      <span className="dc-grade-rot" aria-live="polite">{sob[0] && sob[1] ? `${sob[0]}x${sob[1]} Tabela` : 'Inserir Tabela'}</span>
      <div className="dc-grade-q" role="grid" aria-label="Escolha colunas e linhas da tabela" tabIndex={bloq ? -1 : 0} style={{ gridTemplateColumns: `repeat(${cols}, auto)` }}
        onKeyDown={tecla} onFocus={() => { if (!sob[0]) setSob([1, 1]); }} onMouseLeave={() => setSob([0, 0])}>
        {Array.from({ length: lins }, (_, l) => Array.from({ length: cols }, (_, c) => (
          <button key={l + ':' + c} type="button" tabIndex={-1} disabled={!!bloq} data-q={`${c + 1}x${l + 1}`} aria-label={`${c + 1} colunas e ${l + 1} linhas`}
            className={c < sob[0] && l < sob[1] ? 'on' : ''} onMouseEnter={() => setSob([c + 1, l + 1])} onFocus={() => setSob([c + 1, l + 1])}
            onClick={() => inserir(c + 1, l + 1)} />
        )))}
      </div>
    </div>
  );
}

const inteiro = (t, min, max) => { const n = Math.round(Number(String(t).trim())); return Number.isFinite(n) && String(t).trim() !== '' ? Math.min(max, Math.max(min, n)) : null; };

/** Inserir › Tabela › Inserir Tabela… : colunas (1 a 63, o limite do Word) e linhas */
export function JanelaInserirTabela({ aoOk, aoFechar }) {
  const [c, setC] = useState('2');
  const [l, setL] = useState('2');
  const ok = () => aoOk(inteiro(c, 1, 63) || 2, inteiro(l, 1, 500) || 2);
  const campo = (rot, v, set, dado) => (
    <label className="campo rg-campo dc-num"><span>{rot}</span>
      <span className="dc-num-c"><input type="text" inputMode="numeric" value={v} data-campo={dado} onChange={(e) => set(e.target.value.replace(/[^\d]/g, ''))}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} /></span>
    </label>
  );
  return (
    <Janela titulo="Inserir Tabela" icone="tabela" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-tabela>
        <section className="rg-cartao">
          <h3>Tamanho da tabela</h3>
          {campo('Número de colunas', c, setC, 'colunas')}
          {campo('Número de linhas', l, setL, 'linhas')}
          <p className="dc-nota">As colunas dividem a largura do texto em partes iguais, com bordas em grade (Tabela com Grade, como no Word).</p>
        </section>
      </div>
    </Janela>
  );
}

/** v0.6.115: Layout da Tabela › Dividir Células (número de colunas e de linhas, como no Word) */
export function JanelaDividirCelulas({ aoOk, aoFechar }) {
  const [c, setC] = useState('2');
  const [l, setL] = useState('1');
  const ok = () => aoOk(inteiro(c, 1, 63) || 2, inteiro(l, 1, 100) || 1);
  const campo = (rot, v, set, dado) => (
    <label className="campo rg-campo dc-num"><span>{rot}</span>
      <span className="dc-num-c"><input type="text" inputMode="numeric" value={v} data-campo={dado} onChange={(e) => set(e.target.value.replace(/[^\d]/g, ''))}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} /></span>
    </label>
  );
  return (
    <Janela titulo="Dividir Células" icone="tabela" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-tabela data-janela-dividir>
        <section className="rg-cartao">
          {campo('Número de colunas', c, setC, 'colunas')}
          {campo('Número de linhas', l, setL, 'linhas')}
          <p className="dc-nota">A célula do cursor vira várias. Numa célula mesclada, ela volta às partes de antes.</p>
        </section>
      </div>
    </Janela>
  );
}

/** v0.6.117: Design da Tabela › Estilos de Tabela: a galeria de miniaturas (4 linhas × 5 colunas, como as do Word) */
export function GaleriaEstilosTab({ executar, fechar, bloq, valor }) {
  const mini = (a) => {
    const L = 4, C = 5, cel = [];
    for (let i = 0; i < L; i++) for (let j = 0; j < C; j++) {
      const cab = i === 0, col1 = j === 0 && !cab && a.col1, tira = !cab && (i % 2 === 1);
      const fundo = cab && a.cab ? a.cab : col1 ? a.col1 : tira && a.tira ? a.tira : a.fundo || '';
      const bd = a.borda && !a.so ? `1px solid #${a.borda}` : 'none';
      const s = { background: fundo ? '#' + fundo : 'transparent', borderRight: j < C - 1 ? bd : 'none', borderBottom: i < L - 1 ? (cab && a.cabBaixo ? `1.5px solid #${a.cabBaixo}` : !cab && a.linhaTira ? `1px solid #${a.linhaTira}` : bd) : 'none' };
      const traco = cab ? (a.cabTexto ? '#' + a.cabTexto : a.cabNeg ? '#3a3a3a' : '#8a8a8a') : col1 ? '#ffffff' : '#a8a8a8';
      cel.push(<span key={i + ':' + j} style={s}><i style={{ background: traco, height: cab || a.cabNeg && j === 0 ? 2 : 1 }} /></span>);
    }
    return <span className="dc-est-mini" style={{ border: a.borda ? `1px solid #${a.borda === 'FFFFFF' ? 'D9E2F3' : a.borda}` : '1px solid transparent' }}>{cel}</span>;
  };
  return (
    <div className="dc-est-galeria" data-galeria-estilos role="group" aria-label="Estilos de tabela">
      {AMOSTRAS_TABELA.map((e) => (
        <button key={e.k} type="button" disabled={!!bloq} className={valor === e.k ? 'on' : ''} data-estilo-tab={e.k} title={e.pt} aria-label={e.pt} aria-pressed={valor === e.k}
          onClick={() => { fechar(); executar('tabelaDoc.estilo|' + e.k); }}>{mini(e.a)}</button>
      ))}
    </div>
  );
}

/** v0.6.118: Design da Tabela › Sombreamento: as cores em quadradinhos com contorno (claras e padrão), como a paleta do Word */
export function PaletaSombreamento({ executar, fechar, bloq, cores, cmd = 'tabelaDoc.sombrear', rotulo = 'Cores de sombreamento' }) { /* v0.6.123: também a Cor da Caneta */
  return (
    <div className="dc-paleta" data-paleta-sombra role="group" aria-label={rotulo}>
      {cores.map(([cab, lista]) => [<span key={cab} className="dc-paleta-cab">{cab}</span>, ...lista.map(([h, nome]) => (
        <button key={h} type="button" disabled={!!bloq} data-cor-sombra={h} title={nome} aria-label={nome} style={{ background: '#' + h }}
          onClick={() => { fechar(); executar(cmd + '|' + h); }} />
      ))])}
    </div>
  );
}

/** v0.6.119: Layout da Tabela › Alinhamento: as 9 posições do Word (em cima, no meio, embaixo × esquerda, centro, direita) */
const POSICOES = [['tl', 'Em cima, à esquerda'], ['tc', 'Em cima, no centro'], ['tr', 'Em cima, à direita'], ['cl', 'No meio, à esquerda'], ['cc', 'No meio, no centro'], ['cr', 'No meio, à direita'], ['bl', 'Embaixo, à esquerda'], ['bc', 'Embaixo, no centro'], ['br', 'Embaixo, à direita']];
export function GradeAlinhar({ executar, fechar, bloq, valor }) {
  return (
    <div className="dc-alinhar" data-grade-alinhar role="group" aria-label="Alinhamento na célula">
      {POSICOES.map(([k, nome]) => (
        <button key={k} type="button" disabled={!!bloq} data-alinhar={k} title={nome} aria-label={nome} aria-pressed={valor === k} className={valor === k ? 'on' : undefined}
          onClick={() => { fechar(); executar('tabelaDoc.alinhar|' + k); }}>
          <span className={`dc-al dc-av-${k[0]} dc-ah-${k[1]}`}><i /><i /><i /></span>
        </button>
      ))}
    </div>
  );
}

/** v0.6.119: Layout da Tabela › Margens da Célula (as margens padrão das células da tabela, em cm; no Word fica em Opções de Tabela) */
export function JanelaMargensCelula({ margens, aoOk, aoFechar }) {
  const cm = (tw) => String(Math.round((tw / 567) * 100) / 100).replace('.', ',');
  const [v, setV] = useState({ top: cm(margens.top), bottom: cm(margens.bottom), left: cm(margens.left), right: cm(margens.right) });
  const num = (t) => { const n = Number(String(t).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? Math.min(n, 5) : null; };
  const ok = () => { const o = {}; for (const k of Object.keys(v)) { const n = num(v[k]); if (n == null) return; o[k] = n; } aoOk(o); };
  const campo = (rot, k) => (
    <label className="campo rg-campo dc-num"><span>{rot}</span>
      <span className="dc-num-c"><input type="text" inputMode="decimal" value={v[k]} data-campo={'margem-' + k} onChange={(e) => { const t = e.target.value; if (/^[\d,.]*$/.test(t)) setV({ ...v, [k]: t }); }}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} /><span className="dc-num-u">cm</span></span>
    </label>
  );
  return (
    <Janela titulo="Margens da Célula" icone="n:margensCel" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-margens"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-tabela data-janela-margens>
        <section className="rg-cartao">
          <h3>Margens padrão das células</h3>
          <div className="dc-grade">{campo('Superior', 'top')}{campo('Inferior', 'bottom')}{campo('Esquerda', 'left')}{campo('Direita', 'right')}</div>
          <p className="dc-nota">Valem para todas as células da tabela.</p>
        </section>
      </div>
    </Janela>
  );
}
