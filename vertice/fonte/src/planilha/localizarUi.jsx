/* Vértice Docs · Planilha (v0.6.315): a janela Localizar e Substituir. As contas estão em localizar.js; aqui só o que aparece. Estilo Camadas. */
import { useState } from 'react';
import { Janela, Icone } from '../ui/comum.jsx';
import { EM, ONDE, OPCOES_LOC, ORDEM, resumoLoc } from './localizar.js';
import { chave } from './ref.js';

/* como no Excel, a janela abre com o que foi procurado por último */
let ultimo = { q: '', novo: '', op: OPCOES_LOC, mais: false };
const MAX = 500;
export function JanelaLocalizar({ aoAchar, aoTodos, aoSubstituir, aoSubstituirTudo, aoIr, aoFechar, somenteLeitura, temSelecao }) {
  const [q, setQ] = useState(ultimo.q), [novo, setNovo] = useState(ultimo.novo), [op, setOp] = useState({ ...ultimo.op, onde: temSelecao ? 'selecao' : ultimo.op.onde === 'selecao' ? 'aba' : ultimo.op.onde }), [mais, setMais] = useState(ultimo.mais), [msg, setMsg] = useState(''), [lista, setLista] = useState(null), [marcada, setMarcada] = useState(-1);
  ultimo = { q, novo, op, mais }; const muda = (k, v) => { setOp({ ...op, [k]: v }); setLista(null); setMsg(''); }, fala = (m) => setMsg(m || '');
  const sel = (k, rot, l) => <label className="campo rg-campo"><span>{rot}</span><select value={op[k]} data-loc-op={k} onChange={(ev) => muda(k, ev.target.value)}>{l.filter(([v]) => v !== 'selecao' || temSelecao || op.onde === 'selecao').map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>;
  const todos = () => aoTodos(q, op, (l, m) => { setLista(l); if (l.length) setMais(false); setMarcada(-1); fala(m); }), semTroca = !q || op.em === 'comentarios' || op.em === 'valores';
  return (
    <Janela titulo="Localizar e substituir" icone="busca" subtitulo={somenteLeitura ? 'Só procurar (arquivo somente leitura)' : resumoLoc(op)} aoFechar={aoFechar} classe="rg-jan loc-jan"
      rodape={<>
        <button type="button" className="btn sm" onClick={aoFechar}>Fechar</button><span style={{ flex: 1 }} />
        <button type="button" className="btn sm" data-loc-todos disabled={!q} onClick={todos}>Localizar tudo</button>
        <button type="button" className="btn sm primary" data-loc-achar disabled={!q} onClick={() => aoAchar(q, op, false, fala)}>Achar o próximo</button>
      </>}>
      <div className="janela-c">
        <section className="rg-cartao">
          <label className="campo rg-campo"><span>Procurar</span><input value={q} data-foco data-loc-q onFocus={(ev) => ev.target.select()} onChange={(ev) => { setQ(ev.target.value); setLista(null); }} onKeyDown={(ev) => { if (ev.key === 'Enter' && q) { ev.preventDefault(); aoAchar(q, op, ev.shiftKey, fala); } }} /></label>
          {!somenteLeitura && <><label className="campo rg-campo"><span>Trocar por</span><input value={novo} data-loc-novo onChange={(ev) => setNovo(ev.target.value)} onKeyDown={(ev) => { if (ev.key === 'Enter' && !semTroca) { ev.preventDefault(); aoSubstituir(q, novo, op, fala); } }} /></label>
            <div className="loc-troca"><button type="button" className="btn sm" data-loc-uma disabled={semTroca} onClick={() => aoSubstituir(q, novo, op, fala)}>Substituir</button><button type="button" className="btn sm" data-loc-trocar disabled={semTroca} onClick={() => { setLista(null); aoSubstituirTudo(q, novo, op, fala); }}>Substituir tudo</button></div></>}
          <button type="button" className="btn sm loc-mais" data-loc-mais aria-expanded={mais} onClick={() => setMais(!mais)}><Icone n="filtro" />Opções: {resumoLoc(op)}</button>
          {mais && <div className="loc-ops">
            {sel('onde', 'Onde', ONDE)}{sel('em', 'Examinar', EM)}{sel('ordem', 'Ordem', ORDEM)}
            {[['caso', 'Diferenciar maiúsculas de minúsculas'], ['inteira', 'Só se for o conteúdo inteiro da célula']].map(([k, n]) => <label key={k} className="dd-col"><input type="checkbox" checked={op[k]} data-loc-op={k} onChange={(ev) => muda(k, ev.target.checked)} /><span>{n}</span></label>)}
            <p className="nota">* vale por qualquer texto e ? por um caractere. Para procurar o próprio sinal, escreva ~* ou ~?</p>
          </div>}
        </section>
        {msg && <p role="status" className="loc-msg" data-loc-msg>{msg}</p>}
        {lista && lista.length > 0 && <div className="loc-lista" role="listbox" aria-label="O que foi achado" data-loc-lista>
          {lista.slice(0, MAX).map((x, i) => <button key={x.id + x.l + ':' + x.c} type="button" role="option" aria-selected={i === marcada} className={i === marcada ? 'on' : ''} onClick={() => { setMarcada(i); aoIr(x); }}><b>{op.onde === 'pasta' ? x.aba + '!' : ''}{chave(x.l, x.c)}</b><span>{x.t}</span></button>)}
          {lista.length > MAX && <p className="nota">Mostrando as primeiras {MAX}. Para ver as outras, procure por algo mais certo.</p>}
        </div>}
      </div>
    </Janela>
  );
}
