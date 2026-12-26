/* Vértice Docs v0.6.233 — Tabela dinâmica: o menu de três pontos do painel (campo calculado, linha do tempo, mais uma na mesma aba e
   mudar de lugar) e as janelas dele. As contas estão em campoCalculado.js, dinamicasVarias.js e dinamica.js. */
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import * as T from './dinamica.js';
import { chaveCalc } from './itemCalculado.js';
import { erroDoNome, prepararContas, trocarNome } from './campoCalculado.js';
import { abaDaRef, cobreOutra, lugarParaMaisUma, refDaCelula, usarRef } from './dinamicasVarias.js';
import { abrirInserirTempo } from './linhaTempoUi.jsx';
import { chave, lerEndereco } from './ref.js';
import { formatar } from './formato.js';

const endereco = (p) => chave(p.l, p.c);
/** O menu de três pontos. x = { c, abaId (a ref), din, r, motor, mudar, cx, aplicar, fecharPainel }. */
export function itensDoMais(x) {
  return [
    { nome: 'Campo calculado', ic: 'n:funcao', fazer: () => editarConta(x, null) },
    { nome: 'Linha do tempo', ic: 'data', fazer: () => abrirInserirTempo({ c: x.c, abaId: abaDaRef(x.abaId), ref: x.abaId, motor: x.motor, mudar: x.mudar, cx: x.cx, depois: x.fecharPainel }) },
    '-',
    { nome: 'Mais uma nesta aba', ic: 'tabela', fazer: () => maisUma(x) },
    { nome: 'Mudar de lugar', desligado: x.din.area ? '' : 'Escolha os campos antes', fazer: () => mudarDeLugar(x) },
  ];
}

/* ---------------- campo calculado ---------------- */
export function editarConta({ c, din, r, motor, cx, aplicar }, n) {
  const daLista = r.fonte ? r.fonte.campos.map((x) => x.n) : [], atual = din.calc.find((x) => x.n === n), outras = din.calc.filter((x) => x.n !== n);
  const previa = (nome, f) => { const q = T.calcularDinamica(c, motor, { src: din.src, calc: [...outras, { n: nome, f }], val: [{ n: nome, fn: 'soma' }], per: din.per }); if (q.erro) return null; const x = [...q.cels.values()].find((y) => y.tipo === 'total' && y.v !== undefined && y.v !== 'Total geral'); return x ? (typeof x.v === 'object' ? x.v.e : formatar(x.v, x.nf || '#,##0.00').t) : null; };
  const aoAplicar = (nome, f) => {
    if (!atual) { aplicar({ ...din, calc: [...din.calc, { n: nome, f }], val: [...din.val, { n: nome, fn: 'soma' }] }, `Campo calculado ${nome}`); return; }
    const todos = [...daLista, ...din.calc.map((x) => x.n)], calc = din.calc.map((x) => (x.n === n ? { n: nome, f } : nome === n ? x : { ...x, f: trocarNome(x.f, todos, n, nome) }));
    aplicar({ ...din, calc, val: din.val.map((x) => (x.n === n ? { ...x, n: nome } : x)) }, `Campo calculado ${nome}`);
  };
  const aoExcluir = atual ? () => {
    const usa = [...prepararContas(outras, [...daLista, n]).values()].find((x) => x.usa.includes(n)); if (usa) { cx.avisar(`O campo ${usa.n} usa esta conta. Mude ele antes de excluir.`, { ic: 'aviso' }); return false; }
    aplicar({ ...din, calc: outras, val: din.val.filter((x) => x.n !== n) }, `Excluir o campo ${n}`); return true;
  } : null;
  cx.perguntar({ Componente: JanelaConta, props: { nome: n || '', conta: atual ? atual.f : '', campos: [...daLista, ...outras.map((x) => x.n)], botoes: [...r.fonte.campos.filter((x) => x.num).map((x) => x.n), ...outras.map((x) => x.n)], daLista, outras, previa, aoAplicar, aoExcluir } });
}
/* ---------------- item calculado (v0.6.260) ---------------- */
const TX_CAMPO = { ja: 'Campo calculado', novo: 'Novo campo calculado', nome: 'Margem', conta: '= Receita - Custo', lista: 'Campos', dica: 'A conta usa a soma de cada campo, em cada linha do resumo.', total: 'No total da lista', excluir: 'Excluir o campo calculado' };
const TX_ITEM = { ja: 'Item calculado', novo: 'Novo item calculado', nome: 'Norte e Sul', conta: '= Norte + Sul', lista: 'Itens', dica: 'O item vira mais uma linha do campo e também entra no total geral, como no Excel.', total: 'Dá', excluir: 'Excluir o item calculado' };
export function editarItem({ c, din, r, motor, cx, aplicar }, campo, t0) {
  const itens = T.itensDoCampo(c, motor, r.fonte, { n: campo }).filter((x) => x.k !== 'v'), daLista = itens.map((x) => x.t), lista = (din.ic || {})[campo] || [], outros = lista.filter((x) => x.t !== t0), atual = lista.find((x) => x.t === t0);
  const previa = (t, f) => { if (!din.val.length) return null; const q = T.calcularDinamica(c, motor, { src: din.src, lin: [{ n: campo }], calc: din.calc, val: [{ ...din.val[0], p: undefined }], ic: { [campo]: [...outros, { t, f }] } }); if (q.erro) return null; const o = q.est.ordemL.find((x) => !x.total && x.p === T.SEP + chaveCalc(t)), x = o && q.cels.get(chave(o.l, 1)); return x && x.v !== undefined ? (typeof x.v === 'object' ? x.v.e : formatar(x.v, x.nf || 'General').t) : null; };
  const aoAplicar = (t, f) => {
    const todos = [...daLista, ...lista.map((x) => x.t)], l = atual ? lista.map((x) => (x.t === t0 ? { t, f } : t === t0 ? x : { ...x, f: trocarNome(x.f, todos, t0, t) })) : [...lista, { t, f }], k0 = chaveCalc(t0 || ''), troca = (fs) => fs.map((x) => (atual && x.n === campo && x.fora ? { ...x, fora: x.fora.map((k) => (k === k0 ? chaveCalc(t) : k)) } : x));
    aplicar({ ...T.comItensCalc(din, campo, l), lin: troca(din.lin), col: troca(din.col) }, `Item calculado ${t}`);
  };
  const aoExcluir = atual ? () => { const usa = [...prepararContas(outros.map((x) => ({ n: x.t, f: x.f })), [...daLista, t0]).values()].find((x) => x.usa.includes(t0)); if (usa) { cx.avisar(`O item ${usa.n} usa esta conta. Mude ele antes de excluir.`, { ic: 'aviso' }); return false; } aplicar(T.comItensCalc(din, campo, outros), `Excluir o item ${t0}`); return true; } : null;
  cx.perguntar({ Componente: JanelaConta, props: { tx: TX_ITEM, sub: campo, nome: t0 || '', conta: atual ? atual.f : '', campos: [...daLista, ...outros.map((x) => x.t)], botoes: [...daLista.slice(0, 200), ...outros.map((x) => x.t)], daLista, outras: outros.map((x) => ({ n: x.t, f: x.f })), previa, aoAplicar, aoExcluir } });
}
export function JanelaConta({ tx = TX_CAMPO, sub, nome: n0, conta, campos, botoes, daLista, outras, previa, aoAplicar, aoExcluir, aoFechar }) {
  const [nome, setNome] = useState(n0), [f, setF] = useState(conta || ''), [tocou, setTocou] = useState(!!n0), caixa = useRef(null);
  const limpa = f.trim().replace(/^=\s*/, ''), nm = nome.trim();
  const dizer = (t) => (tx === TX_ITEM ? t.replace(/campo calculado/g, 'item calculado').replace(/\b(o|um) campo\b/g, '$1 item').replace('Receita - Custo', 'Norte + Sul') : t), erroF = useMemo(() => (limpa ? prepararContas([...outras, { n: nm || '\u0002', f: limpa }], daLista).get(nm || '\u0002').erro || '' : ''), [limpa, nm]); // eslint-disable-line react-hooks/exhaustive-deps
  const erroN = nm ? dizer(erroDoNome(nm, campos)).replace('ao campo', tx === TX_ITEM ? 'ao item' : 'ao campo') : '', ok = nm && limpa && !erroF && !erroN;
  const total = useMemo(() => { if (!limpa || erroF) return ''; try { return previa(nm || 'Conta', limpa) || ''; } catch { return ''; } }, [limpa, erroF]); // eslint-disable-line react-hooks/exhaustive-deps
  const por = (t) => { const el = caixa.current, a = el ? el.selectionStart : f.length, b = el ? el.selectionEnd : f.length, antes = f.slice(0, a), s = (antes && !/[\s(;=]$/.test(antes) ? ' ' : '') + t; setF(antes + s + f.slice(b)); setTocou(true); cursor.current = a + s.length; if (el) el.focus(); };
  const cursor = useRef(null); useLayoutEffect(() => { if (cursor.current == null || !caixa.current) return; const q = cursor.current; cursor.current = null; caixa.current.setSelectionRange(q, q); });
  const nomeNaConta = (x) => (/^[\p{L}_][\p{L}\p{N}_]*$/u.test(x) ? x : `'${x.replace(/'/g, "''")}'`);
  const aplicar = () => { if (!ok) return; aoAplicar(nm, limpa); aoFechar(); };
  return (
    <Janela titulo={n0 ? tx.ja : tx.novo} subtitulo={sub} icone="n:funcao" aoFechar={aoFechar} classe="pl-jdados din-jconta"
      acoes={aoExcluir && <button type="button" className="iconbtn" data-din-conta-excluir aria-label={tx.excluir} title={tx.excluir} onClick={() => { if (aoExcluir()) aoFechar(); }}><Icone n="lixeira" /></button>} rodape={(
        <><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-din-conta-ok disabled={!ok} onClick={aplicar}>OK</button></>
      )}>
      <div className="janela-c rg-corpo">
        <section className="rg-cartao">
          <label className="campo-t">Nome<input data-foco data-din-conta-nome value={nome} maxLength={60} placeholder={tx.nome} onChange={(ev) => setNome(ev.target.value)} /></label>
          <label className="campo-t">Conta<textarea ref={caixa} rows={2} spellCheck={false} data-din-conta-f value={f} placeholder={tx.conta} onChange={(ev) => { setF(ev.target.value); setTocou(true); }} onKeyDown={(ev) => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); aplicar(); } }} /></label>
          <p className={'dd-dica' + ((tocou && erroF) || erroN ? ' din-erro' : '')} data-din-conta-aviso role={(tocou && erroF) || erroN ? 'alert' : undefined}>{erroN || (tocou && dizer(erroF)) || (total ? `${tx.total}: ${total}${tx === TX_ITEM ? '. ' + tx.dica : ''}` : tx.dica)}</p>
        </section>
        <section className="rg-cartao"><span className="rg-cab">{tx.lista}</span>
          <div className="din-conta-campos">{(botoes.length ? botoes : campos).map((x) => <button key={x} type="button" className="btn sm" data-din-conta-campo={x} onClick={() => por(nomeNaConta(x))}>{x}</button>)}</div>
          <div className="din-conta-sinais">{['+', '-', '*', '/', '(', ')'].map((x) => <button key={x} type="button" className="btn sm" aria-label={{ '+': 'Mais', '-': 'Menos', '*': 'Vezes', '/': 'Dividido por', '(': 'Abre parêntese', ')': 'Fecha parêntese' }[x]} onClick={() => por(x)}>{x}</button>)}</div>
        </section>
      </div>
    </Janela>
  );
}

/* ---------------- mais uma na mesma aba, mudar de lugar ---------------- */
function lerCelula(c, id, t) { const e = lerEndereco(String(t || '').trim().replace(/^=/, '')); return e && e.l1 === e.l2 && e.c1 === e.c2 && (!e.aba || e.aba.toLowerCase() === c.abas[id].nome.toLowerCase()) ? { l: e.l1, c: e.c1 } : null; }
export function maisUma({ c, abaId, din, motor, mudar, cx, ativa, selecionar }) {
  const id = abaDaRef(abaId), aba = c.abas[id], x0 = ativa && aba.cel[chave(ativa.l, ativa.c)], vazia = ativa && !refDaCelula(aba, id, ativa.l, ativa.c) && !(x0 && (x0.f != null || (x0.v !== undefined && x0.v !== ''))), onde = vazia ? ativa : lugarParaMaisUma(aba); /* a célula escolhida, se está vazia e fora dos resumos */
  const conferir = (fonte, cel) => { const o = T.origemDoTexto(c, motor, fonte, din.src.aba || id); if (o.erro) return { erro: o.erro, no: 'origem' }; const p = lerCelula(c, id, cel); if (!p) return { erro: 'Digite uma célula, como H1.', no: 'cel' }; const a = { l1: p.l, c1: p.c, l2: p.l, c2: p.c }; if (cobreOutra(c, id + '~', a)) return { erro: 'Esta célula já é de outra tabela dinâmica.', no: 'cel' }; const x = aba.cel[chave(p.l, p.c)]; if (x && (x.f != null || (x.v !== undefined && x.v !== ''))) return { erro: 'Esta célula tem conteúdo. Escolha uma vazia.', no: 'cel' }; return { o, p }; };
  cx.perguntar({ Componente: JanelaLugar, props: { titulo: 'Mais uma tabela dinâmica', origem: T.textoDaOrigem(c, din.src), celula: endereco(onde), nomeAba: aba.nome, conferir, aoAplicar: ({ o, p }) => { const n = T.criarOutraDinamica(c, id, o.src, o.fonte.campos, p); if (mudar(n.mud, 'Criar tabela dinâmica') === false) return; usarRef(id, n.ref); selecionar(p.l, p.c); } } });
}
export function mudarDeLugar({ c, abaId, din, cx, aplicar, selecionar }) {
  const id = abaDaRef(abaId), larg = din.area.c2 - din.area.c1, alt = din.area.l2 - din.area.l1;
  const conferir = (_f, cel) => { const p = lerCelula(c, id, cel); if (!p) return { erro: 'Digite uma célula, como H1.', no: 'cel' }; if (cobreOutra(c, abaId, { l1: p.l, c1: p.c, l2: p.l + alt, c2: p.c + larg })) return { erro: 'Ali o resumo passaria por cima de outra tabela dinâmica.', no: 'cel' }; return { p }; };
  cx.perguntar({ Componente: JanelaLugar, props: { titulo: 'Mudar de lugar', celula: endereco({ l: din.area.l1, c: din.area.c1 }), nomeAba: c.abas[id].nome, conferir, aoAplicar: ({ p }) => aplicar({ ...din, em: p }, 'Mudar a tabela dinâmica de lugar', null, () => { usarRef(id, abaId); selecionar(p.l, p.c); }) } });
}
export function JanelaLugar({ titulo, origem, celula, nomeAba, conferir, aoAplicar, aoFechar }) {
  const [f, setF] = useState(origem || ''), [cel, setCel] = useState(celula), [erro, setErro] = useState(null), comOrigem = origem !== undefined;
  const aplicar = () => { const x = conferir(f, cel); if (x.erro) { setErro(x); return; } aoFechar(); aoAplicar(x); };
  const tecla = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); aplicar(); } };
  return (
    <Janela titulo={titulo} icone="tabela" subtitulo={`Aba ${nomeAba}`} aoFechar={aoFechar} classe="pl-jdados din-jlugar" rodape={(
      <><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-din-lugar-ok onClick={aplicar}>OK</button></>
    )}>
      <section className="rg-cartao">
        {comOrigem && <label className="campo-t">Lista de origem (tabela ou endereço)<input data-din-lugar-origem value={f} spellCheck={false} aria-invalid={erro && erro.no === 'origem' ? true : undefined} onChange={(ev) => { setF(ev.target.value); setErro(null); }} onKeyDown={tecla} /></label>}
        <label className="campo-t">Começa na célula<input data-foco data-din-lugar-cel value={cel} spellCheck={false} aria-invalid={erro && erro.no === 'cel' ? true : undefined} onChange={(ev) => { setCel(ev.target.value.toUpperCase()); setErro(null); }} onKeyDown={tecla} /></label>
        <p className={'dd-dica' + (erro ? ' din-erro' : '')} role={erro ? 'alert' : undefined} data-din-lugar-aviso>{erro ? erro.erro : comOrigem ? 'Deixe espaço: cada resumo cresce para baixo e para a direita.' : 'O resumo sai do lugar de agora. Botões e gráficos ficam onde estão.'}</p>
      </section>
    </Janela>
  );
}
