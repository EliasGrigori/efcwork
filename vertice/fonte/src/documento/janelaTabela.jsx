/* Vértice Docs · Documento (v0.6.113, 1ª parte da v0.7.1): Inserir › Tabela, como no Word.
   A grade de quadradinhos no alto do menu (passar o dedo ou o mouse mostra "3x2 Tabela"; clicar insere) e a janela
   Inserir Tabela (número de colunas e de linhas). No toque, quadradinhos de 44 px e uma grade menor, para caber no celular. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';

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
