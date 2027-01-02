/* Vértice Docs v0.6.335 — Planilha: a janela do Solver (carregada só quando abre). O pedido e as contas estão em solver.js e solverContas.js. */
import { useEffect, useRef, useState } from 'react'; import { CampoCel } from './CampoCel.jsx';
import { Icone, Janela } from '../ui/comum.jsx';
import * as S from './solver.js';
import { chave } from './ref.js';
import { rotuloDaCel } from './hipoteses.js';
import { formatar } from './formato.js';
import { estiloDe } from './modelo.js';
import './excel3.css'; import './hipoteses.css'; import './excel4.css';

const VAZIO = { obj: '', t: 'max', v: '', vars: '', rest: [], neg: 1, met: 'grg' };
const SINAL = { '<=': '≤', '=': '=', '>=': '≥', int: 'inteiro', bin: '0 ou 1', dif: 'diferentes' };
export function JanelaSolver({ x, m0, obj, aoFechar }) {
  const { c, abaId, aba, motor, mudar, cx, trocarAba } = x, [m, setM] = useState(() => ({ ...VAZIO, ...(m0 || { obj: aba.cel[obj] && aba.cel[obj].f != null ? obj : '' }) })), [erro, setErro] = useState(null), [anda, setAnda] = useState(null), [r, setR] = useState(null), [rel, setRel] = useState({ resp: false, sens: false }), para = useRef(false), vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; para.current = true; }; }, []);
  const por = (q) => { setErro(null); setM((a) => ({ ...a, ...q })); }, porR = (i, q) => por({ rest: m.rest.map((y, j) => (j === i ? { ...y, ...q } : y)) });
  const pedido = () => ({ ...m, obj: m.obj.trim().toUpperCase(), vars: m.vars.trim().toUpperCase(), rest: m.rest.map((q) => ({ e: q.e.trim().toUpperCase(), op: q.op, ...(['int', 'bin', 'dif'].includes(q.op) ? {} : { d: String(q.d || '').trim().toUpperCase() }) })), neg: m.neg ? 1 : 0, ...(m.t === 'val' ? {} : { v: undefined }) });
  const resolver = () => {
    const p = pedido(), q = S.lerModelo(c, abaId, p); if (q.erro) { setErro(q); return; } setErro(null); para.current = false; setAnda({ t: 0 }); const g = S.resolver(c, abaId, p, { parar: () => para.current }), t0 = Date.now();
    const passo = () => { if (!vivo.current) { para.current = true; try { g.return(); } catch { /* já tinha acabado */ } return; } const ate = Date.now() + 40; let k; try { do k = g.next(); while (!k.done && Date.now() < ate); } catch (e) { setAnda(null); setErro({ erro: 'Não deu para calcular: ' + (e.message || e) }); return; } if (k.done) { setAnda(null); if (k.value.erro) setErro(k.value); else setR({ ...k.value, p }); return; } setAnda({ t: Math.round((Date.now() - t0) / 1000), z: k.value && k.value.z }); setTimeout(passo, 0); }; setTimeout(passo, 30);
  };
  const guardar = () => { const p = pedido(); if (!S.lerModelo(c, abaId, p).erro && JSON.stringify(p) !== JSON.stringify(aba.solver)) mudar({ [`conteudo.abas.${abaId}.solver`]: p }, 'Guardar o Solver'); };
  const fim = (manter) => {
    const mud = { [`conteudo.abas.${abaId}.solver`]: r.p, ...(manter ? S.gravarSolucao(c, abaId, r) : {}) }; let ultima = null, c2 = c; aoFechar();
    for (const [k, t] of [['resp', 'resp'], ['sens', 'sens']]) if (rel[k] && r.x && (t !== 'sens' || r.sombra)) { const n = S.relatorio({ c: c2, abaId, aba, motor }, r.p, r, t, ultima ? ultima.id : abaId); Object.assign(mud, n.mud); if (!ultima) ultima = n; c2 = { ...c2, estilos: n.mud['conteudo.estilos'] || c2.estilos, ordem: n.mud['conteudo.ordem'] || c2.ordem, seq: n.mud['conteudo.seq'] || c2.seq, abas: { ...c2.abas, [n.id]: n.mud[`conteudo.abas.${n.id}`] } }; }
    if (mudar(mud, manter ? 'Solver' : 'Guardar o Solver')) { if (ultima) setTimeout(() => trocarAba(ultima.id), 0); cx.avisar(manter ? 'Solução na planilha. Ctrl+Z volta aos valores de antes.' : 'Os valores ficaram como estavam.', { ic: 'n:solver' }); }
  };
  const mostra = (q, v) => { const f = estiloDe(c, aba.cel[chave(q.l, q.c)] || {}).nf; return typeof v === 'number' ? formatar(v, f || 'General').t : String(v ?? ''); }, nome = (q) => { const k = chave(q.l, q.c), t = rotuloDaCel(c, motor, abaId, k); return t === k ? k : `${t} (${k})`; };
  if (r) return (
    <Janela titulo="Resultados do Solver" icone="n:solver" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><button type="button" className="btn sm" data-sv-voltar onClick={() => setR(null)}>Voltar ao pedido</button><span className="sp" /><button type="button" className="btn sm" data-sv-restaurar onClick={() => fim(false)}>Valores originais</button>{r.x && <button type="button" className={'btn sm' + (r.ok ? ' primary' : '')} data-sv-manter onClick={() => fim(true)}>Manter a solução</button>}</>}>
      <div className="janela-c rg-corpo">
        <p className={'sv-fala' + (r.ok ? ' ok' : '')} role="status" data-sv-fala><Icone n={r.ok ? 'check' : 'aviso'} />{r.texto}</p>
        {r.x && r.depois && <div className="sv-tab"><table><thead><tr><th scope="col">Célula</th><th scope="col">Antes</th><th scope="col">{r.ok ? 'Solução' : 'Tentativa'}</th></tr></thead><tbody>
          <tr className="alvo"><th scope="row">{nome(r.obj)}</th><td>{mostra(r.obj, r.antes.obj)}</td><td data-sv-obj>{mostra(r.obj, r.depois.obj)}</td></tr>
          {r.vars.slice(0, 60).map((v, i) => <tr key={i}><th scope="row">{nome(v)}</th><td>{mostra(v, r.antes.x[i])}</td><td data-sv-var={i}>{mostra(v, r.x[i])}</td></tr>)}
        </tbody></table>{r.vars.length > 60 && <p className="rg-dica">E mais {r.vars.length - 60} células.</p>}</div>}
        {r.x && r.ok && <section className="rg-cartao"><h4 className="rg-sub">Relatórios, cada um numa aba nova</h4><label className="dd-cab"><input type="checkbox" data-sv-resp checked={rel.resp} onChange={(e) => setRel({ ...rel, resp: e.target.checked })} /><span>Resposta: antes e depois, e quais restrições ficaram no limite</span></label>{r.sombra && <label className="dd-cab"><input type="checkbox" data-sv-sens checked={rel.sens} onChange={(e) => setRel({ ...rel, sens: e.target.checked })} /><span>Sensibilidade: quanto vale aumentar cada limite</span></label>}</section>}
      </div>
    </Janela>
  );
  const met = S.METODOS.find((q) => q[0] === m.met) || S.METODOS[0], errado = (k) => (erro && erro.campo === k ? true : undefined);
  return (
    <Janela titulo="Solver" icone="n:solver" subtitulo="Acha o melhor resultado dentro dos limites que você puser" aoFechar={() => { para.current = true; if (!anda) guardar(); aoFechar(); }} classe="rg-jan hp-jan sv-jan" rodape={<><button type="button" className="btn sm" data-sv-limpar disabled={!!anda} onClick={() => { setErro(null); setM(VAZIO); }}>Redefinir tudo</button><span className="sp" />{anda ? <button type="button" className="btn sm" data-sv-parar onClick={() => { para.current = true; }}>Parar</button> : <button type="button" className="btn sm" onClick={() => { guardar(); aoFechar(); }}>Fechar</button>}<button type="button" className="btn sm primary" data-sv-ok disabled={!!anda} onClick={resolver}>{anda ? 'Procurando…' : 'Resolver'}</button></>}>
      <div className="janela-c rg-corpo" aria-busy={!!anda}>
        <div className="mn-dois sv-dois">
          <label className="campo-t">Célula de objetivo<CampoCel op={{ uma: 1 }} nomeDoCampo="Célula de objetivo" value={m.obj} data-sv-objetivo data-foco="" autoFocus spellCheck={false} autoComplete="off" aria-invalid={errado('obj')} placeholder="E8" onChange={(e) => por({ obj: e.target.value })} /></label>
          <div className="campo-t">Para<span className="sv-para"><span className="rg-seg x4-seg" role="group" aria-label="O que fazer com o objetivo">{[['max', 'Máx.'], ['min', 'Mín.'], ['val', 'Valor de']].map(([k, t]) => <button key={k} type="button" aria-pressed={m.t === k} data-sv-tipo={k} onClick={() => por({ t: k })}>{t}</button>)}</span>{m.t === 'val' && <input value={m.v || ''} data-sv-valor inputMode="decimal" aria-label="Valor que o objetivo deve ter" aria-invalid={errado('v')} placeholder="100" onChange={(e) => por({ v: e.target.value })} />}</span></div>
        </div>
        <label className="campo-t">Células variáveis (as que o Solver muda)<CampoCel op={{ varias: 1 }} nomeDoCampo="Células variáveis" value={m.vars} data-sv-vars spellCheck={false} autoComplete="off" aria-invalid={errado('vars')} placeholder="B2:B4;D1" onChange={(e) => por({ vars: e.target.value })} /></label>
        <section className="rg-cartao sv-rest"><h4 className="rg-sub">Restrições</h4>
          {!m.rest.length && <p className="rg-dica">Nenhuma ainda. Exemplo: horas usadas menor ou igual às horas que a equipe tem.</p>}
          {m.rest.map((q, i) => { const so = ['int', 'bin', 'dif'].includes(q.op); return <div key={i} className={'sv-lin' + (erro && erro.rest === i ? ' ruim' : '')}><CampoCel op={{}} value={q.e} data-sv-e={i} aria-label={`Restrição ${i + 1}, célula`} spellCheck={false} placeholder="D2:D4" onChange={(e) => porR(i, { e: e.target.value })} /><select value={q.op} data-sv-op={i} aria-label={`Restrição ${i + 1}, comparação`} onChange={(e) => porR(i, { op: e.target.value })}>{S.OPERADORES.map(([k, t]) => <option key={k} value={k}>{['<=', '=', '>='].includes(k) ? SINAL[k] + ' ' + t : t}</option>)}</select>{so ? <span className="sv-nada" /> : <CampoCel op={{  }} value={q.d || ''} data-sv-d={i} aria-label={`Restrição ${i + 1}, limite`} spellCheck={false} placeholder="F2:F4 ou 40" onChange={(e) => porR(i, { d: e.target.value })} />}<button type="button" className="iconbtn" data-sv-tirar={i} aria-label={`Excluir a restrição ${i + 1}`} title="Excluir" onClick={() => por({ rest: m.rest.filter((_, j) => j !== i) })}><Icone n="lixeira" /></button></div>; })}
          <button type="button" className="btn sm" data-sv-mais onClick={() => por({ rest: [...m.rest, { e: '', op: '<=', d: '' }] })}><Icone n="inserir" />Adicionar restrição</button>
        </section>
        <label className="dd-cab"><input type="checkbox" data-sv-neg checked={!!m.neg} onChange={(e) => por({ neg: e.target.checked ? 1 : 0 })} /><span>Variáveis sem limite de baixo não podem ser negativas</span></label>
        <label className="campo-t">Método de solução<select value={m.met} data-sv-metodo onChange={(e) => por({ met: e.target.value })}>{S.METODOS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <p className="rg-dica">{met[2]}</p>
        {m.met === 'grg' && <label className="dd-cab"><input type="checkbox" data-sv-varios checked={!!m.varios} onChange={(e) => por({ varios: e.target.checked ? 1 : undefined })} /><span>Começar de vários pontos (demora mais e pode achar uma resposta melhor)</span></label>}
        {erro && <p className="rg-erro" role="alert">{erro.erro}</p>}
        {anda && <p className="sv-fala" role="status"><span className="sv-gira" aria-hidden="true" />Procurando há {anda.t} s. A planilha só muda quando você aceitar a solução.</p>}
      </div>
    </Janela>
  );
}
