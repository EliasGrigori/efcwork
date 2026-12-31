/* Vértice Docs · Planilha (v0.6.316): as janelas Ir Para Especial, Preencher Série, Criar Nomes da Seleção e Usar Nome. As regras estão em irEspecial.js. Estilo Camadas. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { TIPOS_IR, TIPOS_SERIE, UNIDADES, VALORES_IR } from './irEspecial.js';

const Rodape = ({ aoFechar, ok, rot = 'OK', trava }) => <><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-ir-ok disabled={trava} onClick={ok}>{rot}</button></>;
export function JanelaIrEspecial({ inicial = 'branco', subtitulo, aoIr, aoFechar }) {
  const [tipo, setTipo] = useState(inicial), [de, setDe] = useState(VALORES_IR.map(([k]) => k)), [mesma, setMesma] = useState(false), [msg, setMsg] = useState(''), comValor = tipo === 'constantes' || tipo === 'formulas', comRegra = tipo === 'condicional' || tipo === 'validacao';
  const ok = (t = tipo) => { const e = aoIr({ tipo: t, de, mesma: comRegra && mesma }); if (e) setMsg(e); else aoFechar(); };
  return (
    <Janela titulo="Ir Para Especial" icone="busca" subtitulo={subtitulo} aoFechar={aoFechar} classe="rg-jan pl-ir" rodape={<Rodape aoFechar={aoFechar} ok={() => ok()} rot="Selecionar" trava={comValor && !de.length} />}>
      <div className="janela-c rg-corpo">
        <section className="rg-cartao" role="radiogroup" aria-label="Selecionar"><span className="rg-cab">Selecionar</span>
          <div className="pl-ce-grade">{TIPOS_IR.map(([k, n], i) => <label key={k} className="dd-col"><input type="radio" name="pl-ir" data-ir={k} data-foco={i === 0 ? '' : undefined} checked={tipo === k} onChange={() => { setTipo(k); setMsg(''); }} onDoubleClick={() => ok(k)} /><span>{n}</span></label>)}</div>
        </section>
        {comValor && <section className="rg-cartao"><span className="rg-cab">Com que valor</span><div className="pl-ce-grade">{VALORES_IR.map(([k, n]) => <label key={k} className="dd-col"><input type="checkbox" data-ir-valor={k} checked={de.includes(k)} onChange={() => setDe(de.includes(k) ? de.filter((x) => x !== k) : [...de, k])} /><span>{n}</span></label>)}</div></section>}
        {comRegra && <section className="rg-cartao"><label className="dd-col"><input type="checkbox" data-ir-mesma checked={mesma} onChange={() => setMesma(!mesma)} /><span>Só a mesma regra da célula ativa</span></label></section>}
        {msg && <p className="rg-erro" role="alert" data-ir-msg>{msg}</p>}
      </div>
    </Janela>
  );
}
const num = (t) => { const s = String(t).trim().replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'); return s === '' ? null : Number(s); };
export function JanelaSerie({ inicial, lerLimite, aoAplicar, aoFechar }) {
  const [op, setOp] = useState({ ...inicial, passo: String(inicial.passo).replace('.', ','), limite: '' }), [msg, setMsg] = useState(''), muda = (k, v) => { setOp({ ...op, [k]: v }); setMsg(''); };
  const ok = () => { const passo = num(op.passo), lim = op.limite.trim() ? (op.tipo === 'data' ? lerLimite(op.limite) : num(op.limite)) : null; if (passo == null || !Number.isFinite(passo)) { setMsg('Escreva o incremento em número.'); return; } if (op.limite.trim() && !Number.isFinite(lim)) { setMsg(op.tipo === 'data' ? 'Escreva o limite como data (31/12/2026).' : 'Escreva o limite em número.'); return; } const e = aoAplicar({ em: op.em, tipo: op.tipo, un: op.un, passo, limite: lim }); if (e) setMsg(e); else aoFechar(); };
  const enter = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); ok(); } }, sel = (k, rot, l) => <label className="campo rg-campo"><span>{rot}</span><select value={op[k]} data-serie={k} onChange={(ev) => muda(k, ev.target.value)}>{l.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select></label>;
  return (
    <Janela titulo="Preencher Série" icone="setaBaixo" subtitulo="Continua a partir da primeira célula escolhida" aoFechar={aoFechar} classe="rg-jan pl-ir" rodape={<Rodape aoFechar={aoFechar} ok={ok} rot="Preencher" />}>
      <div className="janela-c rg-corpo"><section className="rg-cartao">
        {sel('em', 'Direção', [['colunas', 'Para baixo'], ['linhas', 'Para o lado']])}{sel('tipo', 'Tipo', TIPOS_SERIE)}{op.tipo === 'data' && sel('un', 'Unidade', UNIDADES)}
        <label className="campo rg-campo"><span>{op.tipo === 'cresce' ? 'Multiplicar por' : 'Incremento'}</span><input value={op.passo} data-foco data-serie="passo" inputMode="decimal" onChange={(ev) => muda('passo', ev.target.value)} onKeyDown={enter} /></label>
        <label className="campo rg-campo"><span>Parar em</span><input value={op.limite} data-serie="limite" placeholder="Opcional" onChange={(ev) => muda('limite', ev.target.value)} onKeyDown={enter} /></label>
      </section>{msg && <p className="rg-erro" role="alert" data-ir-msg>{msg}</p>}</div>
    </Janela>
  );
}
export function JanelaNomesSelecao({ faixa, inicial, contar, aoCriar, aoFechar }) {
  const [onde, setOnde] = useState(inicial), r = contar(onde), algum = Object.values(onde).some(Boolean);
  return (
    <Janela titulo="Criar Nomes a partir da Seleção" icone="renomear" subtitulo={faixa} aoFechar={aoFechar} classe="rg-jan pl-ir" rodape={<Rodape aoFechar={aoFechar} ok={() => { aoCriar(onde); aoFechar(); }} rot="Criar nomes" trava={!r.itens.length} />}>
      <div className="janela-c rg-corpo"><section className="rg-cartao"><span className="rg-cab">Os títulos estão em</span><div className="pl-ce-grade">{[['cima', 'Linha de cima'], ['esquerda', 'Coluna da esquerda'], ['baixo', 'Linha de baixo'], ['direita', 'Coluna da direita']].map(([k, n]) => <label key={k} className="dd-col"><input type="checkbox" data-nomes={k} checked={!!onde[k]} onChange={() => setOnde({ ...onde, [k]: !onde[k] })} /><span>{n}</span></label>)}</div></section>
        <p className="loc-msg" role="status" data-nomes-msg>{r.erro && algum ? r.erro : r.itens.length ? `${r.itens.length === 1 ? 'Vai criar' : `Vão ser criados ${r.itens.length} nomes`}: ${r.itens.slice(0, 6).map((x) => x.nome).join(', ')}${r.itens.length > 6 ? '…' : ''}.${r.itens.some((x) => x.ja) ? ' Os que já existem passam a valer aqui.' : ''}` : algum ? 'Não há títulos nesse lugar.' : 'Marque onde estão os títulos.'}{r.ruins.length ? ` Ficam de fora: ${r.ruins.slice(0, 4).join(', ')}.` : ''}</p></div>
    </Janela>
  );
}
export function JanelaUsarNome({ nomes, aoUsar, aoFechar }) {
  const [q, setQ] = useState(''), l = nomes.filter((n) => n.n.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <Janela titulo="Usar em Fórmula" icone="renomear" subtitulo="Toque no nome para pôr na fórmula" aoFechar={aoFechar} classe="rg-jan pl-ir" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Fechar</button></>}>
      <div className="janela-c rg-corpo"><label className="campo rg-campo"><span>Procurar</span><input value={q} data-foco onChange={(ev) => setQ(ev.target.value)} onKeyDown={(ev) => { if (ev.key === 'Enter' && l[0]) { ev.preventDefault(); aoFechar(); aoUsar(l[0].n); } }} /></label>
        <div className="loc-lista" role="listbox" aria-label="Nomes" data-usar-nomes>{l.map((n) => <button key={n.k} type="button" role="option" aria-selected="false" onClick={() => { aoFechar(); aoUsar(n.n); }}><b>{n.n}</b><span>{n.vale}</span></button>)}{!l.length && <p className="nota">Nenhum nome com esse texto.</p>}</div></div>
    </Janela>
  );
}
