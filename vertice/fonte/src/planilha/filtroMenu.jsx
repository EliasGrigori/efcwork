/* Vértice Docs v0.6.24 parte 2 · menu do filtro da coluna da planilha no padrão do EFCwork (o mesmo visual do menu das listas),
   com os filtros do Excel: ordem, lista de valores com contagem, filtros de texto, número ou data, 10 primeiros, média e cor.
   O botão fica na faixa das letras das colunas (A, B, C), não em cima do título: o título continua legível. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icone, usarEsc } from '../ui/comum.jsx';
import { OPS, PERIODOS, NO_ANO, MESES, serial, isoDoSerial, gruposDe, textoDoCriterio } from './filtroCriterios.js';
import '../ui/tabelaColunas.css';
import './filtroMenu.css';

const NOMES = { txt: ['De A a Z', 'De Z a A', 'Filtros de texto'], num: ['Menor para o maior', 'Maior para o menor', 'Filtros de número'], data: ['Mais antiga primeiro', 'Mais recente primeiro', 'Filtros de data'] };
const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const paraSerial = (iso) => { if (!iso) return ''; const [a, m, d] = iso.split('-').map(Number); return serial(new Date(a, m - 1, d)); };

/* v0.6.24.4 (comentário do Elias no item 5): 10 maiores, 10 menores e média entram na lista de Filtros de número, sem botões à parte */
const RAPIDOS = [['top10', '10 maiores', { k: 'top', n: 10, pct: false, baixo: false }], ['baixo10', '10 menores', { k: 'top', n: 10, pct: false, baixo: true }],
  ['acima', 'Acima da média', { k: 'media', acima: true }], ['abaixo', 'Abaixo da média', { k: 'media', acima: false }]];
const rapidoDe = (cr) => (!cr ? null : cr.k === 'top' ? (cr.baixo ? 'baixo10' : 'top10') : cr.k === 'media' ? (cr.acima ? 'acima' : 'abaixo') : null);

/** Uma condição: a escolha, o valor e, no "entre", o segundo valor. aoMudar(critério pronto ou null). */
function UmaCondicao({ tipo, atual, aoMudar, sufixo = '', opcional }) {
  const lista = OPS[tipo];
  const ini = atual && atual.k === tipo ? atual : null;
  const [op, setOp] = useState(ini ? ini.op : opcional ? '' : (tipo === 'num' && rapidoDe(atual)) || (tipo === 'num' ? '>' : tipo === 'data' ? 'hoje' : 'contem'));
  const rapido = tipo === 'num' && !opcional ? RAPIDOS.find((r) => r[0] === op) : null;
  const deIni = (x) => (x == null ? '' : tipo === 'data' && Number.isFinite(+x) ? isoDoSerial(+x).slice(0, 10) : String(x));
  const [a, setA] = useState(ini ? deIni(ini.a) : '');
  const [b, setB] = useState(ini ? deIni(ini.b) : '');
  const periodo = (tipo === 'data' && [...PERIODOS, ...NO_ANO].some((p) => p[0] === op)) || !!rapido;
  const dois = op === 'entre' || op === 'fora';
  const campo = (v, set, rot, dado) => (tipo === 'data'
    ? <input type="date" aria-label={rot} data-filtro-cond={dado + sufixo} value={v} onChange={(ev) => set(ev.target.value)} />
    : <input type="text" inputMode={tipo === 'num' ? 'decimal' : 'text'} aria-label={rot} data-filtro-cond={dado + sufixo} value={v} placeholder={tipo === 'num' ? 'número' : 'texto'} onChange={(ev) => set(ev.target.value)} />);
  useEffect(() => {
    const conv = (x) => (tipo === 'data' ? paraSerial(x) : x), pronto = op !== '' && (periodo || (a !== '' && (!dois || b !== '')));
    aoMudar(!pronto ? null : rapido ? rapido[2] : periodo ? { k: 'data', op } : { k: tipo, op, a: conv(a), ...(dois ? { b: conv(b) } : {}) });
  }, [op, a, b]); // eslint-disable-line react-hooks/exhaustive-deps
  /* a segunda condição não aceita o que o Excel não deixa juntar (período, entre, maiores e média) */
  const ops = opcional ? lista.filter(([k]) => k !== 'entre' && k !== 'fora') : lista;
  return (
    <>
      <select aria-label={opcional ? 'Segunda condição' : 'Condição'} data-filtro-op={sufixo || ''} value={op} onChange={(ev) => setOp(ev.target.value)}>
        {opcional && <option value="">Escolha…</option>}
        {tipo === 'data' && !opcional && <optgroup label="Período">{PERIODOS.map(([k, r]) => <option key={k} value={k}>{r}</option>)}</optgroup>}
        <optgroup label={tipo === 'data' ? 'Data' : 'Condição'}>{ops.map(([k, r]) => <option key={k} value={k}>{r}</option>)}</optgroup>
        {tipo === 'data' && !opcional && <optgroup label="De qualquer ano">{NO_ANO.map(([k, r]) => <option key={k} value={k}>{r}</option>)}</optgroup>}
        {tipo === 'num' && !opcional && <optgroup label="Maiores, menores e média">{RAPIDOS.map(([k, r]) => <option key={k} value={k}>{r}</option>)}</optgroup>}
      </select>
      {!periodo && op !== '' && <div className={'pl-fcond-v' + (dois ? ' dois' : '')}>{campo(a, setA, 'Valor', 'a')}{dois && <><span>e</span>{campo(b, setB, 'Segundo valor', 'b')}</>}</div>}
    </>
  );
}
const SO_UMA = (cr) => cr && (cr.k === 'txt' || cr.k === 'num' || cr.k === 'data') && cr.op !== 'entre' && cr.op !== 'fora' && ![...PERIODOS, ...NO_ANO].some((p) => p[0] === cr.op);

function Condicao({ tipo, atual, aoAplicar }) {
  const par = atual && atual.k === 'duas' ? atual : null;
  const [p, setP] = useState(null), [q, setQ] = useState(null);
  const [duas, setDuas] = useState(!!par), [e, setE] = useState(par ? !!par.e : true);
  const podeDuas = SO_UMA(p), usa = duas && podeDuas;
  const pronto = !!p && (!usa || !!q);
  const aplicar = () => { if (pronto) aoAplicar(usa ? { k: 'duas', e, p, q } : p); };
  return (
    <div className="pl-fcond" onKeyDown={(ev) => { if (ev.key === 'Enter' && ev.target.tagName !== 'BUTTON') { ev.preventDefault(); ev.stopPropagation(); aplicar(); } }}>
      <UmaCondicao tipo={tipo} atual={par ? par.p : atual} aoMudar={setP} />
      {usa && (
        <>
          <div className="pl-fcond-eou" role="radiogroup" aria-label="Como juntar as duas condições">
            {[[true, 'E'], [false, 'Ou']].map(([v, r]) => <button key={r} type="button" role="radio" aria-checked={e === v} className={e === v ? 'on' : ''} data-filtro-eou={r} onClick={() => setE(v)}>{r}</button>)}
            <button type="button" className="tira" data-filtro-uma aria-label="Tirar a segunda condição" title="Tirar a segunda condição" onClick={() => setDuas(false)}><Icone n="x" /></button>
          </div>
          <UmaCondicao tipo={tipo} atual={par ? par.q : null} aoMudar={setQ} sufixo="2" opcional />
        </>
      )}
      {!usa && podeDuas && <button type="button" className="lnk pl-fcond-mais" data-filtro-duas onClick={() => setDuas(true)}>Mais uma condição</button>}
      <button type="button" className="btn sm" data-filtro-cond-ok disabled={!pronto} onClick={aplicar}>Aplicar</button>
    </div>
  );
}

/** v0.6.292: coluna de datas: a lista por ano e mês, como no Excel. linha = a linha de um valor; aoMarcar(textos, ligar). */
function ListaDatas({ vistos, marc, aoMarcar, linha, abertoDeInicio }) {
  const [abre, setAbre] = useState({});
  const { anos, resto } = useMemo(() => {
    const m = new Map(), r = [];
    for (const v of vistos) { if (typeof v.v !== 'number' || v.v < 0 || v.v > 2958466) { r.push(v); continue; } const iso = isoDoSerial(v.v), a = iso.slice(0, 4), k = iso.slice(0, 7); if (!m.has(a)) m.set(a, new Map()); const y = m.get(a); if (!y.has(k)) y.set(k, []); y.get(k).push(v); }
    return { anos: [...m].sort((x, y) => (x[0] < y[0] ? 1 : -1)), resto: r };
  }, [vistos]);
  const ramo = (id, rot, itens, nivel, filhos) => {
    const n = itens.filter((v) => marc.has(v.t)).length, aberto = abre[id] ?? abertoDeInicio;
    return (
      <div key={id} className="pl-fdata" data-filtro-data={id}>
        <div className="pl-fdata-l" style={{ paddingLeft: nivel * 16 }}>
          <button type="button" className="pl-fdata-b" aria-expanded={aberto} aria-label={(aberto ? 'Recolher ' : 'Abrir ') + rot} onClick={() => setAbre((o) => ({ ...o, [id]: !aberto }))}><Icone n={aberto ? 'chevronBaixo' : 'chevron'} /></button>
          <label className="col-li pl-fmenu-i"><input type="checkbox" checked={n === itens.length} ref={(el) => { if (el) el.indeterminate = n > 0 && n < itens.length; }} onChange={() => aoMarcar(itens.map((v) => v.t), n < itens.length)} />
            <span>{rot}</span><em>{itens.reduce((s, v) => s + v.n, 0)}</em></label>
        </div>
        {aberto && filhos()}
      </div>
    );
  };
  return (
    <>
      {anos.map(([a, ms]) => ramo(a, a, [...ms.values()].flat(), 0, () => [...ms].map(([k, ds]) => ramo(k, MESES[+k.slice(5) - 1].toLowerCase(), ds, 1, () => <div className="pl-fdata-d">{ds.map(linha)}</div>))))}
      {resto.map(linha)}
    </>
  );
}

/**
 * x, y: canto de cima do menu (dentro da área da planilha). tipo: 'txt' | 'num' | 'data'. criterio: o da coluna (ou undefined).
 * cores: { fundos: [...], letras: [...] } diferentes na coluna. aoCriterio(cr) aplica um critério do Excel.
 */
export function MenuFiltro({ x, y, titulo, tipo = 'txt', valores, criterio, cores, filtrada, ordem = null, aoCiclo, aoAplicar, aoCriterio, aoLimparColuna, aoFechar }) {
  const ref = useRef(null);
  const [q, setQ] = useState('');
  const [cond, setCond] = useState(!!(criterio && criterio.k && criterio.k !== 'cor'));
  const [marc, setMarc] = useState(() => new Set(valores.filter((v) => v.marcado).map((v) => v.t)));
  usarEsc(aoFechar, true, ref);
  useEffect(() => { const el = ref.current && ref.current.querySelector('input[type=search]'); if (el) el.focus({ preventScroll: true }); }, []);
  useEffect(() => {
    const fora = (ev) => { if (ref.current && !ref.current.contains(ev.target) && !(ev.target.closest && ev.target.closest('[data-seta-filtro]'))) aoFechar(); };
    const t = setTimeout(() => addEventListener('pointerdown', fora), 0);
    return () => { clearTimeout(t); removeEventListener('pointerdown', fora); };
  }, [aoFechar]);
  const vistos = useMemo(() => valores.filter((v) => !q || norm(v.t || '(vazias)').includes(norm(q))), [valores, q]);
  const todosVistos = vistos.length > 0 && vistos.every((v) => marc.has(v.t)), algum = vistos.some((v) => marc.has(v.t));
  const alternar = (t) => setMarc((s) => { const n = new Set(s); if (n.has(t)) n.delete(t); else n.add(t); return n; });
  const alternarTodos = () => setMarc((s) => { const n = new Set(s); if (todosVistos) for (const v of vistos) n.delete(v.t); else for (const v of vistos) n.add(v.t); return n; });
  const comDatas = tipo === 'data' && valores.some((v) => typeof v.v === 'number');
  const marcarVarios = (ts, liga) => setMarc((s) => { const n = new Set(s); for (const t of ts) if (liga) n.add(t); else n.delete(t); return n; });
  const ok = () => {
    if (!comDatas) { aoAplicar([...marc], valores.map((v) => v.t)); return; }
    /* as datas vão também por ano, mês e dia; o dia com só parte das horas marcada vai pela hora certa */
    const ds = valores.filter((v) => typeof v.v === 'number' && v.v >= 0 && v.v <= 2958466).map((v) => ({ t: v.t, i: isoDoSerial(v.v) })), meio = new Set(ds.filter((x) => !marc.has(x.t)).map((x) => x.i.slice(0, 10)));
    const ch = (x) => (meio.has(x.i.slice(0, 10)) ? x.i : x.i.slice(0, 10));
    aoAplicar([...marc], valores.map((v) => v.t), gruposDe(ds.filter((x) => marc.has(x.t)).map(ch), ds.map(ch)));
  };
  const [az, za, nomeCond] = NOMES[tipo] || NOMES.txt;
  const nLinhas = valores.reduce((s, v) => s + v.n, 0);
  const temCor = cores && (cores.fundos.length > 0 || cores.letras.length > 0);
  const amostra = (k, cor) => (
    <button key={k + cor} type="button" className="pl-fcor" data-filtro-cor={k + ':' + cor} title={(k === 'fundo' ? 'Preenchimento ' : 'Letra ') + cor} aria-label={(k === 'fundo' ? 'Só as de preenchimento ' : 'Só as de letra ') + cor}
      onClick={() => aoCriterio(k === 'fundo' ? { k: 'cor', fundo: cor } : { k: 'cor', cor })}>
      {k === 'fundo' ? <i style={{ background: cor || 'transparent' }} className={cor ? '' : 'sem'} /> : <b style={{ color: cor }}>A</b>}
    </button>
  );
  return (
    <div ref={ref} className="col-menu pl-fmenu" role="dialog" aria-label={'Filtro de ' + titulo} data-filtro-menu style={{ position: 'absolute', left: x, top: y }}
      onKeyDown={(ev) => { if (ev.key === 'Enter' && !(ev.target.closest && (ev.target.closest('button') || ev.target.closest('.pl-fcond')))) { ev.preventDefault(); ok(); } }}>
      <div className="col-cab">
        <div className="col-t"><b>{titulo}</b><small>{nLinhas} {nLinhas === 1 ? 'linha' : 'linhas'} · {valores.length} {valores.length === 1 ? 'valor' : 'valores'}</small></div>
        {filtrada && <button type="button" className="col-limpa" data-filtro-limpar onClick={aoLimparColuna}>Limpar esta coluna</button>}
      </div>
      {criterio && !Array.isArray(criterio.v) && <p className="col-av pl-fatual" data-filtro-atual><Icone n="filtro" />{textoDoCriterio(criterio)}</p>}
      <div className="col-corpo">
        <div className="col-g">
          <span className="col-h">Ordenar</span>
          {/* v0.6.24.3 (pedido do Elias): um botão só, em ciclo, igual ao EFCwork: ordem padrão, crescente, decrescente e volta ao padrão */}
          <button type="button" className={'col-op col-ci' + (ordem ? ' on' : '')} data-filtro-ordem={ordem || 'padrao'} title={`Cada toque troca: ordem padrão, ${az.toLowerCase()}, ${za.toLowerCase()}`} onClick={aoCiclo}>
            <Icone n={ordem === 'asc' ? 'ordAsc' : ordem === 'desc' ? 'ordDesc' : 'ordPad'} /><span>{ordem === 'asc' ? az : ordem === 'desc' ? za : 'Ordem padrão'}</span>
            <em>{ordem === 'asc' ? 'toque: inverte' : ordem === 'desc' ? 'toque: volta ao padrão' : 'toque: ordena'}</em>
          </button>
        </div>
        <div className="col-g">
          <button type="button" className={'col-op' + (cond ? ' on' : '')} aria-expanded={cond} data-filtro-condicoes onClick={() => setCond((v) => !v)}><Icone n="filtro" /><span>{nomeCond}</span><Icone n={cond ? 'chevronCima' : 'chevronBaixo'} /></button>
          {cond && <Condicao tipo={tipo} atual={criterio} aoAplicar={aoCriterio} />}
          {temCor && (
            <div className="pl-fcores" role="group" aria-label="Filtrar por cor">
              <span className="col-h">Filtrar por cor</span>
              <div>{cores.fundos.map((c) => amostra('fundo', c))}{cores.letras.map((c) => amostra('cor', c))}</div>
            </div>
          )}
        </div>
        <div className="col-g col-fg">
          <span className="col-h">Filtrar</span>
          <label className="col-bs"><Icone n="busca" />
            <input type="search" className="pl-fmenu-q" placeholder="Procurar" aria-label="Procurar valor" value={q} onChange={(ev) => {
              /* v0.6.4 (Grok B02): ao procurar, só o que foi achado fica marcado; é só dar OK */
              const v = ev.target.value; setQ(v);
              if (v.trim()) setMarc(new Set(valores.filter((t) => norm(t.t || '(vazias)').includes(norm(v))).map((t) => t.t)));
              else setMarc(new Set(valores.filter((t) => t.marcado).map((t) => t.t)));
            }} />
          </label>
          <div className="col-l" role="group" aria-label="Valores">
            {vistos.length > 0 && (
              <label className="col-li col-all pl-fmenu-i"><input type="checkbox" checked={todosVistos} ref={(el) => { if (el) el.indeterminate = !todosVistos && algum; }} onChange={alternarTodos} data-filtro-tudo />
                <span>{q ? 'Marcar os encontrados' : 'Marcar todos'}</span><em>{vistos.reduce((s, v) => s + v.n, 0)}</em></label>
            )}
            {(comDatas ? (f) => <ListaDatas vistos={vistos} marc={marc} aoMarcar={marcarVarios} linha={f} abertoDeInicio={!!q || valores.length <= 31} /> : (f) => vistos.map(f))((v) => (
              <label key={v.t} className={'col-li pl-fmenu-i' + (v.ok ? '' : ' fora')} title={v.ok ? undefined : 'Escondido pelo filtro de outra coluna'}>
                <input type="checkbox" checked={marc.has(v.t)} onChange={() => alternar(v.t)} data-filtro-v={v.t} />
                <span className={v.t === '' ? 'col-vz' : undefined}>{v.t === '' ? '(em branco)' : v.t}</span><em>{v.n}</em>
              </label>
            ))}
            {!vistos.length && <p className="col-nd">Nada com esse texto.</p>}
          </div>
          <div className="pl-fmenu-r">
            <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
            <button type="button" className="btn sm primary" data-filtro-ok disabled={!marc.size} onClick={ok}>OK</button>
          </div>
        </div>
      </div>
    </div>
  );
}
