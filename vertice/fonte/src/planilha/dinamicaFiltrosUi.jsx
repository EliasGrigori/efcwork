/* Vértice Docs v0.6.234 — Tabela dinâmica, parte 3: as janelas de filtro por nome e por valor, das faixas de números e dos itens agrupados.
   As contas estão em dinamicaFiltros.js e dinamica.js. */
import { useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import * as T from './dinamica.js';
import { editarItem } from './dinamicaExtrasUi.jsx'; import { itensCalcDe } from './itemCalculado.js'; /* v0.6.260 */
import { comDataDigitada, MODOS_TOP, OPS_DATA, OPS_ROTULO, OPS_VALOR, comDois, faixaInicial, faixaServe, filtroServe, gruposServem, numeroBr, quantasFaixas, textoDaFaixa } from './dinamicaFiltros.js';

const br = (n) => (typeof n === 'number' ? String(n).replace('.', ',') : n == null ? '' : String(n));
const valores = (din) => { const ns = T.nomesDosValores(din.val), u = new Set(); return din.val.map((v, i) => [`${v.n}|${v.fn || 'soma'}`, ns[i]]).filter(([k]) => !u.has(k) && u.add(k)); };
export const nomeDoValorNoFiltro = (din, f) => { const l = valores(din), x = l.find((y) => y[0] === f.v) || l[0]; return x ? x[1] : ''; };

/** As opções a mais do menu de um campo de Linhas ou Colunas. x = { din, z, i, f, campo, r, motor, c, cx, aplicar, abrirMenu, el }. */
export function itensDeFiltroEGrupo(x) {
  const { din, z, i, f, campo, cx, aplicar } = x, out = []; if (!campo) return out;
  const nome = T.rotuloCampo(f), filt = filtroServe(f.filt) ? f.filt : null, por = (novo, rot) => aplicar(T.mudarItem(din, z, i, { filt: novo || undefined }), rot);
  const abrir = (t) => cx.perguntar({ Componente: JanelaFiltro, props: { t, nome, atual: filt && filt.t === t ? filt : null, vals: valores(din), aoAplicar: (n) => por(n, `Filtrar ${nome}`), aoLimpar: filt ? () => por(null, `Limpar o filtro de ${nome}`) : null } });
  const semNome = campo.data ? 'Use o filtro de data' : f.g === 'fx' ? 'Mude as faixas ou filtre os itens' : '', semVal = din.val.length ? '' : 'Ponha um campo em Valores antes';
  if (z !== 'fil') out.push({ nome: campo.data ? 'Filtrar por data ou valor' : 'Filtrar por nome ou valor', ic: filt ? 'check' : 'chevron', fazer: () => x.abrirMenu(x.el, [
    campo.data ? { nome: 'Filtro de data', ic: filt && filt.t === 'dat' ? 'check' : undefined, fazer: () => cx.perguntar({ Componente: JanelaFiltroData, props: { nome: campo.n, atual: filt && filt.t === 'dat' ? filt : null, aoAplicar: (n) => por(n, `Filtrar ${nome}`), aoLimpar: filt && filt.t === 'dat' ? () => por(null, `Limpar o filtro de ${nome}`) : null } }) }
      : { nome: 'Filtro de rótulo', ic: filt && filt.t === 'rot' ? 'check' : undefined, desligado: semNome, fazer: () => abrir('rot') },
    { nome: 'Filtro de valor', ic: filt && filt.t === 'val' ? 'check' : undefined, desligado: semVal, fazer: () => abrir('val') },
    { nome: '10 maiores', ic: filt && filt.t === 'top' ? 'check' : undefined, desligado: semVal, fazer: () => abrir('top') },
    ...(filt ? ['-', { nome: 'Limpar o filtro', ic: 'n:limparFiltro', fazer: () => por(null, `Limpar o filtro de ${nome}`) }] : []),
  ]) });
  if (campo.num && f.g !== 'gi') out.push({ nome: f.g === 'fx' ? 'Mudar as faixas' : 'Agrupar em faixas', ic: 'chevron', fazer: () => faixas(x) });
  if (!campo.data && f.g !== 'fx') out.push({ nome: f.g === 'gi' ? 'Mudar os grupos' : 'Agrupar os itens', ic: 'chevron', fazer: () => grupos(x) });
  if (z !== 'fil' && !campo.data && !campo.num) {
    const tem = itensCalcDe(din, f) || [], sem = f.g ? 'Desfaça antes os grupos deste campo' : din.ag && din.ag[f.n] ? 'Desfaça antes os grupos deste campo' : din.val.some((v) => v.fn === 'media') ? 'Não vale junto com Média (regra do Excel)' : '', novo = () => editarItem(x, f.n, null);
    out.push({ nome: 'Item calculado', ic: tem.length ? 'check' : 'n:funcao', desligado: sem, fazer: () => (tem.length ? x.abrirMenu(x.el, [...tem.map((q) => ({ nome: q.t, ic: 'n:funcao', fazer: () => editarItem(x, f.n, q.t) })), '-', { nome: 'Novo item calculado', ic: 'mais', fazer: novo }]) : novo()) });
  }
  return out;
}
function faixas({ din, f, campo, r, motor, cx, aplicar }) {
  let mn = Infinity, mx = -Infinity; for (let l = r.fonte.d0; l <= r.fonte.dN; l++) { const v = motor.valor(r.fonte.id, l, campo.col); if (typeof v === 'number') { if (v < mn) mn = v; if (v > mx) mx = v; } }
  const d = f.g === 'fx' && din.fx && din.fx[f.n]; if (din.ag && din.ag[f.n]) { cx.avisar('Desfaça antes os grupos deste campo.', { ic: 'info' }); return; }
  cx.perguntar({ Componente: JanelaFaixas, props: { nome: f.n, atual: d || faixaInicial(mn, mx), inteiro: !campo.quebrado, mn, mx, aoAplicar: (n) => aplicar(T.agruparFaixas(din, f.n, n), `Agrupar ${f.n} em faixas`), aoDesfazer: d ? () => aplicar(T.agruparFaixas(din, f.n, null), `Desagrupar ${f.n}`) : null } });
}
function grupos({ c, din, z, i, f, r, motor, cx, aplicar }) {
  const itens = T.itensDoCampo(c, motor, r.fonte, { n: f.n }).filter((x) => x.k !== 'v'), tem = gruposServem((din.ag || {})[f.n]);
  cx.perguntar({ Componente: JanelaAgrupar, props: { nome: f.n, itens, atuais: tem, aoAplicar: (gs) => aplicar(T.agruparItens(din, z, i, f.n, gs), gs.length ? `Agrupar itens de ${f.n}` : `Desagrupar ${f.n}`) } });
}

const Rodape = ({ aoFechar, ok, id, aplicar }) => <><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" {...{ [id]: '' }} disabled={!ok} onClick={aplicar}>OK</button></>;
const Lixeira = ({ id, nome, fazer }) => <button type="button" className="iconbtn" {...{ [id]: '' }} aria-label={nome} title={nome} onClick={fazer}><Icone n="lixeira" /></button>;

/** Filtro de rótulo ('rot'), de valor ('val') ou os 10 maiores ('top'). */
export function JanelaFiltro({ t, nome, atual, vals, aoAplicar, aoLimpar, aoFechar }) {
  const at = atual || {}, [op, setOp] = useState(at.op || (t === 'rot' ? 'contem' : 'maior')), [a, setA] = useState(br(t === 'top' ? at.n ?? 10 : at.a)), [b, setB] = useState(br(at.b)), [m, setM] = useState(at.m || 'itens'), [men, setMen] = useState(at.b === 1 && t === 'top'), [v, setV] = useState(vals.some((x) => x[0] === at.v) ? at.v : vals.length ? vals[0][0] : '');
  const dois = t !== 'top' && comDois(op), na = numeroBr(a), nb = numeroBr(b);
  const novo = t === 'rot' ? { t, op, a: a.trim(), ...(dois ? { b: b.trim() } : {}) } : t === 'val' ? { t, op, a: na, ...(dois ? { b: nb } : {}), v } : { t, n: na, m, ...(men ? { b: 1 } : {}), v };
  const erro = t === 'rot' ? '' : (a.trim() && na == null) || (dois && b.trim() && nb == null) ? 'Digite um número, como 1.500 ou 2,5.' : t === 'top' && na != null && (na <= 0 || (m === 'itens' && !Number.isInteger(na))) ? 'Use um número inteiro a partir de 1.' : t === 'top' && m === 'pct' && na > 100 ? 'Use até 100%.' : dois && na != null && nb != null && nb < na ? 'O segundo número precisa ser maior que o primeiro.' : '';
  const ok = !erro && filtroServe(novo), aplicar = () => { if (!ok) return; aoFechar(); aoAplicar(novo); }, tecla = (ev) => { if (ev.key === 'Enter') { ev.preventDefault(); aplicar(); } };
  const campo = (val, set, id, foco) => <input data-din-f={id} {...(foco ? { 'data-foco': '' } : {})} aria-label={id === 'a' ? 'Primeiro valor' : 'Segundo valor'} value={val} inputMode={t === 'rot' ? undefined : 'decimal'} maxLength={120} onChange={(ev) => set(ev.target.value)} onKeyDown={tecla} />;
  return (
    <Janela titulo={{ rot: 'Filtro de rótulo', val: 'Filtro de valor', top: '10 maiores' }[t]} icone="filtro" subtitulo={nome} aoFechar={aoFechar} classe="pl-jdados din-jfiltro" acoes={aoLimpar && <Lixeira id="data-din-f-limpar" nome="Limpar o filtro" fazer={() => { aoFechar(); aoLimpar(); }} />} rodape={<Rodape {...{ aoFechar, ok, aplicar }} id="data-din-f-ok" />}>
      <section className="rg-cartao">
        {t !== 'rot' && <label className="campo-t">Pelo valor<select data-din-f="v" value={v} onChange={(ev) => setV(ev.target.value)}>{vals.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>}
        {t === 'top'
          ? <div className="campo-t din-f-linha tres"><select aria-label="Maiores ou menores" data-din-f="men" value={men ? '1' : ''} onChange={(ev) => setMen(!!ev.target.value)}><option value="">Maiores</option><option value="1">Menores</option></select>{campo(a, setA, 'a', true)}<select aria-label="Contar por" data-din-f="m" value={m} onChange={(ev) => setM(ev.target.value)}>{MODOS_TOP.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></div>
          : <><label className="campo-t">{t === 'rot' ? 'Mostrar os itens cujo nome' : 'Mostrar os itens em que ele'}<select data-din-f="op" value={op} onChange={(ev) => setOp(ev.target.value)}>{(t === 'rot' ? OPS_ROTULO : OPS_VALOR).map(([k, n]) => <option key={k} value={k}>{n.toLowerCase()}</option>)}</select></label>
            <div className={'campo-t din-f-linha' + (dois ? ' dois' : '')}>{campo(a, setA, 'a', true)}{dois && <><span>e</span>{campo(b, setB, 'b')}</>}</div></>}
        <p className={'dd-dica' + (erro ? ' din-erro' : '')} role={erro ? 'alert' : undefined} data-din-f-aviso>{erro || (t === 'rot' ? 'Vale * para qualquer texto e ? para uma letra.' : 'Os totais contam só o que aparece.')}</p>
      </section>
    </Janela>
  );
}

const isoDe = (n) => (Number.isInteger(n) ? new Date(Date.UTC(1899, 11, 30) + n * 86400000).toISOString().slice(0, 10) : ''), diaDe = (t) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(t || ''); return m ? Math.round((Date.UTC(+m[1], +m[2] - 1, +m[3]) - Date.UTC(1899, 11, 30)) / 86400000) : null; };
/** v0.6.260: filtro de data: um dia, antes, depois, entre, ou um período contado a partir de hoje. */
export function JanelaFiltroData({ nome, atual, aoAplicar, aoLimpar, aoFechar }) {
  const at = atual || {}, [op, setOp] = useState(at.op || 'entre'), [a, setA] = useState(isoDe(at.a)), [b, setB] = useState(isoDe(at.b)), dig = comDataDigitada(op), dois = op === 'entre', na = diaDe(a), nb = diaDe(b);
  const novo = { t: 'dat', op, ...(dig ? { a: na } : {}), ...(dois ? { b: nb } : {}) }, erro = dois && na != null && nb != null && nb < na ? 'A segunda data precisa ser depois da primeira.' : '', ok = !erro && filtroServe(novo), aplicar = () => { if (!ok) return; aoFechar(); aoAplicar(novo); };
  const campo = (v, set, id) => <input type="date" data-din-fd={id} aria-label={id === 'a' ? (dois ? 'Primeira data' : 'Data') : 'Segunda data'} value={v} onChange={(ev) => set(ev.target.value)} onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); aplicar(); } }} />;
  return (
    <Janela titulo="Filtro de data" icone="data" subtitulo={nome} aoFechar={aoFechar} classe="pl-jdados din-jfiltro" acoes={aoLimpar && <Lixeira id="data-din-fd-limpar" nome="Limpar o filtro" fazer={() => { aoFechar(); aoLimpar(); }} />} rodape={<Rodape {...{ aoFechar, ok, aplicar }} id="data-din-fd-ok" />}>
      <section className="rg-cartao">
        <label className="campo-t">Mostrar as linhas em que a data<select data-foco data-din-fd="op" value={op} onChange={(ev) => setOp(ev.target.value)}><optgroup label="Data escolhida">{OPS_DATA.slice(0, 5).map(([k, n]) => <option key={k} value={k}>{n.toLowerCase()}</option>)}</optgroup><optgroup label="Contando de hoje">{OPS_DATA.slice(5, 21).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</optgroup><optgroup label="Em qualquer ano">{OPS_DATA.slice(21).map(([k, n]) => <option key={k} value={k}>{n.replace(' de qualquer ano', '')}</option>)}</optgroup></select></label>
        {dig && <div className={'campo-t din-f-linha' + (dois ? ' dois' : '')}>{campo(a, setA, 'a')}{dois && <><span>e</span>{campo(b, setB, 'b')}</>}</div>}
        <p className={'dd-dica' + (erro ? ' din-erro' : '')} role={erro ? 'alert' : undefined} data-din-fd-aviso>{erro || (dig ? 'Vale para o dia, mesmo com o campo por mês ou por ano.' : op.length < 4 ? 'Junta o mesmo período de todos os anos.' : 'Muda sozinho com o passar dos dias, ao abrir a planilha.')}</p>
      </section>
    </Janela>
  );
}
export function JanelaFaixas({ nome, atual, inteiro, mn, mx, aoAplicar, aoDesfazer, aoFechar }) {
  const [de, setDe] = useState(br(atual.de)), [ate, setAte] = useState(br(atual.ate)), [por, setPor] = useState(br(atual.por));
  const d = { de: numeroBr(de), ate: numeroBr(ate), por: numeroBr(por) }, ok = faixaServe(d), n = ok ? quantasFaixas(d) : 0, ap = () => { if (!ok) return; aoFechar(); aoAplicar(d); };
  const vaz = [de, ate, por].some((x) => !x.trim()), erro = ok || vaz ? '' : [d.de, d.ate, d.por].includes(null) ? 'Digite só números.' : d.por <= 0 ? 'O tamanho da faixa precisa ser maior que zero.' : d.ate <= d.de ? 'O fim precisa ser maior que o começo.' : 'São faixas demais. Aumente o tamanho.';
  const mostra = ok ? [...new Set([0, 1, n - 1])].filter((i) => i < n && i >= 0).map((i) => textoDaFaixa(i, d, inteiro)) : [];
  const campo = (r, v, set, id) => <label className="campo-t">{r}<input inputMode="decimal" data-din-fx={id} {...(id === 'por' ? { 'data-foco': '' } : {})} value={v} onChange={(ev) => set(ev.target.value)} onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); ap(); } }} /></label>;
  return (
    <Janela titulo="Agrupar em faixas" icone="tabela" subtitulo={nome} aoFechar={aoFechar} classe="pl-jdados din-jfiltro" acoes={aoDesfazer && <Lixeira id="data-din-fx-sem" nome="Desagrupar" fazer={() => { aoFechar(); aoDesfazer(); }} />} rodape={<Rodape {...{ aoFechar, ok }} aplicar={ap} id="data-din-fx-ok" />}>
      <section className="rg-cartao">
        <div className="din-f-tres">{campo('Começa em', de, setDe, 'de')}{campo('Termina em', ate, setAte, 'ate')}{campo('De quanto em quanto', por, setPor, 'por')}</div>
        <p className={'dd-dica' + (erro ? ' din-erro' : '')} role={erro ? 'alert' : undefined} data-din-fx-aviso>{erro || (ok ? `${n} faixa${n === 1 ? '' : 's'}: ${mostra.length > 2 && n > 3 ? `${mostra[0]}, ${mostra[1]} ... ${mostra[2]}` : mostra.join(', ')}. Na lista vai de ${br(mn)} a ${br(mx)}.` : 'Preencha os três números.')}</p>
      </section>
    </Janela>
  );
}

const MAX = 400;
export function JanelaAgrupar({ nome, itens, atuais, aoAplicar, aoFechar }) {
  const [gs, setGs] = useState(() => atuais.map((x) => ({ t: x.t, ks: x.ks.filter((k) => itens.some((y) => y.k === k)) })).filter((x) => x.ks.length)), [marc, setMarc] = useState(() => new Set()), [t, setT] = useState(''), [busca, setBusca] = useState('');
  const dono = new Map(gs.flatMap((g) => g.ks.map((k) => [k, g.t]))), livres = itens.filter((x) => !dono.has(x.k)), vistos = livres.filter((x) => x.t.toLowerCase().includes(busca.toLowerCase())), titulo = t.trim(), baixo = titulo.toLowerCase();
  const erro = titulo && marc.size ? (gs.some((g) => g.t.toLowerCase() === baixo) ? '' : itens.some((x) => x.t.toLowerCase() === baixo && !marc.has(x.k)) ? 'Já existe um item com esse nome.' : '') : '', soma = gs.some((g) => g.t.toLowerCase() === baixo);
  const juntar = () => { if (!titulo || !marc.size || erro) return; setGs((l) => (soma ? l.map((g) => (g.t.toLowerCase() === baixo ? { ...g, ks: [...g.ks, ...marc] } : g)) : [...l, { t: titulo, ks: [...marc] }])); setMarc(new Set()); setT(''); };
  const de = (g) => g.ks.map((k) => itens.find((x) => x.k === k).t), igual = JSON.stringify(gs) === JSON.stringify(atuais);
  return (
    <Janela titulo="Agrupar os itens" icone="tabela" subtitulo={nome} aoFechar={aoFechar} classe="pl-jdados din-jagrupar" acoes={atuais.length > 0 && <Lixeira id="data-din-ag-sem" nome="Desfazer todos os grupos" fazer={() => { aoFechar(); aoAplicar([]); }} />} rodape={<Rodape {...{ aoFechar }} ok={!igual} aplicar={() => { aoFechar(); aoAplicar(gs); }} id="data-din-ag-ok" />}>
      <div className="janela-c rg-corpo">
        <section className="rg-cartao"><span className="rg-cab">Marque os itens e dê um nome ao grupo</span>
          {livres.length > 8 && <input type="search" placeholder="Procurar" aria-label="Procurar item" value={busca} onChange={(ev) => setBusca(ev.target.value)} />}
          <div className="din-itens">{vistos.slice(0, MAX).map((x) => <label key={x.k} className="dd-col"><input type="checkbox" data-din-ag-item={x.t} checked={marc.has(x.k)} onChange={() => setMarc((s) => { const n = new Set(s); if (n.has(x.k)) n.delete(x.k); else n.add(x.k); return n; })} /><span>{x.t}</span></label>)}</div>
          {vistos.length > MAX && <p className="dd-dica">Mais {vistos.length - MAX} itens. Use a busca para achar.</p>}
          {!livres.length && <p className="dd-dica">Todos os itens já estão em grupos.</p>}
          <div className="campo-t din-ag-novo"><input data-din-ag-nome aria-label="Nome do grupo" placeholder="Nome do grupo" value={t} maxLength={60} onChange={(ev) => setT(ev.target.value)} onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); juntar(); } }} /><button type="button" className="btn sm" data-din-ag-juntar disabled={!titulo || !marc.size || !!erro} onClick={juntar}>{soma ? 'Pôr no grupo' : 'Agrupar'}</button></div>
          {erro && <p className="dd-dica din-erro" role="alert">{erro}</p>}
        </section>
        {gs.length > 0 && <section className="rg-cartao"><span className="rg-cab">Grupos</span>
          <ul className="din-ag-lista">{gs.map((g) => <li key={g.t} data-din-ag-grupo={g.t}><span><b>{g.t}</b><small title={de(g).join(', ')}>{de(g).join(', ')}</small></span><button type="button" className="iconbtn" aria-label={`Desfazer o grupo ${g.t}`} title="Desfazer o grupo" onClick={() => setGs((l) => l.filter((x) => x !== g))}><Icone n="x" /></button></li>)}</ul>
        </section>}
      </div>
    </Janela>
  );
}
