/* Vértice Docs · Planilha (v0.6.239): as janelas de Dados › Teste de Hipóteses e da Planilha de Previsão. As contas estão em hipoteses.js e simular.js. */
import { useMemo, useState } from 'react'; import { CampoCel } from './CampoCel.jsx';
import { Icone, Janela } from '../ui/comum.jsx';
import * as H from './hipoteses.js';
import { atingirMeta } from './simular.js';
import { ajustarEts, prepararSerie, proximas } from './previsaoEts.js';
import { chave, lerChave, lerEndereco, textoFaixa } from './ref.js';
import { estiloDe } from './modelo.js';
import { formatar } from './formato.js';
import { ehErro, lerDataTexto, lerNumeroPt, numeroCheio } from './valores.js';
import { lerEntrada } from './entrada.js';
import './excel3.css'; import './hipoteses.css';

const Rod = ({ aoFechar, ok, rotulo, pode, dado, esq }) => <>{esq}<span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" {...{ [dado]: true }} disabled={!pode} onClick={ok}>{rotulo}</button></>;
const mostrar = (c, x, k, v) => { if (v == null) return '(vazia)'; if (ehErro(v)) return v.toString(); return typeof v === 'number' ? formatar(v, estiloDe(c, x.cel[k] || {}).nf || 'General').t : String(v); };
const lerNum = (t) => { const s = String(t).trim(); if (/%$/.test(s)) { const n = lerNumeroPt(s.slice(0, -1)); return n == null ? null : n / 100; } const n = lerNumeroPt(s.replace(/^R\$\s*/, '')); return n != null ? n : lerDataTexto(s); };

/* ---------- Atingir Meta ---------- */
export function JanelaMeta({ x, celula, aoFechar }) {
  const { c, abaId, aba, motor, mudar, cx } = x, [alvo, setAlvo] = useState(celula), [meta, setMeta] = useState(''), [muda, setMuda] = useState('');
  const r = useMemo(() => {
    if (!alvo.trim()) return {}; const a = H.lerCelula(c, abaId, alvo); if (a.erro) return { erro: a.erro }; if (!H.temFormula(c, a)) return { erro: `${alvo.toUpperCase()} precisa ter uma fórmula: é o resultado que você quer mudar.` };
    if (!meta.trim() || !muda.trim()) return { a }; const m = lerNum(meta); if (m == null) return { erro: 'A meta precisa ser um número.' }; const e = H.lerCelula(c, abaId, muda); if (e.erro) return { erro: e.erro }; if (H.temFormula(c, e)) return { erro: `${muda.toUpperCase()} tem fórmula. Escolha uma célula com um número digitado.` };
    const v0 = motor.valor(e.abaId, e.l, e.c); if (v0 != null && typeof v0 !== 'number') return { erro: `${muda.toUpperCase()} não é um número.` }; if (!motor.dependentes(e.abaId, e.l, e.c, true).some((d) => d.abaId === a.abaId && d.l === a.l && d.c === a.c)) return { erro: `${alvo.toUpperCase()} não depende de ${muda.toUpperCase()}: mudar uma não mexe na outra.` };
    return { a, e, v0: v0 || 0, ...atingirMeta(motor, a, m, e, v0 || 0) };
  }, [c, abaId, motor, alvo, meta, muda]);
  const fmt = (q, v) => mostrar(c, c.abas[q.abaId], chave(q.l, q.c), v), pode = r.x != null;
  const ok = () => { const k = chave(r.e.l, r.e.c), y = c.abas[r.e.abaId].cel[k]; if (mudar({ [`conteudo.abas.${r.e.abaId}.cel.${k}`]: { ...(y && y.s ? { s: y.s } : {}), v: r.x } }, 'Atingir Meta')) cx.avisar(`${k} passou a valer ${numeroCheio(r.x)}. Ctrl+Z volta.`, { ic: 'n:atingirMeta' }); aoFechar(); }; void aba;
  return (
    <Janela titulo="Atingir Meta" icone="n:atingirMeta" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<Rod aoFechar={aoFechar} ok={ok} pode={pode} dado="data-meta-ok" rotulo={r.x != null && !r.achou ? 'Usar o mais perto' : 'Usar este valor'} />}>
      <div className="janela-c rg-corpo">
        <div className="hp-tres">
          <label className="campo-t">Resultado<CampoCel op={{ uma: 1 }} nomeDoCampo="Resultado" value={alvo} data-meta-alvo spellCheck={false} onChange={(e) => setAlvo(e.target.value)} /></label>
          <label className="campo-t">Precisa dar<input value={meta} data-meta-valor autoFocus inputMode="decimal" placeholder="10.000" onChange={(e) => setMeta(e.target.value)} /></label>
          <label className="campo-t">Mudando<CampoCel op={{ uma: 1 }} nomeDoCampo="Mudando" value={muda} data-meta-muda spellCheck={false} placeholder="B3" onChange={(e) => setMuda(e.target.value)} /></label>
        </div>
        {r.a && !pode && !r.erro && <p className="rg-sub">Hoje {alvo.toUpperCase()} dá {fmt(r.a, motor.valor(r.a.abaId, r.a.l, r.a.c))}.</p>}
        {pode && <div className="hp-res" data-meta-res data-achou={r.achou ? 1 : 0}><Icone n={r.achou ? 'check' : 'aviso'} /><div><b>{muda.toUpperCase()} = {numeroCheio(Number(r.x.toPrecision(12)))}</b><span>{r.achou ? `${alvo.toUpperCase()} dá ${fmt(r.a, r.y)}. Hoje ${muda.toUpperCase()} vale ${fmt(r.e, r.v0)}.` : `Não achei um valor exato. O mais perto: ${alvo.toUpperCase()} dá ${ehErro(r.y) ? r.y.toString() : numeroCheio(r.y)}.`}</span></div></div>}
        {r.erro && <p className="rg-erro" role="alert">{r.erro}</p>}
      </div>
    </Janela>
  );
}

/* ---------- Tabela de Dados ---------- */
export function JanelaTabelaDados({ x, area, aoFechar }) {
  const { c, abaId, aba, cx } = x, [fx, setFx] = useState(area), [lin, setLin] = useState(''), [col, setCol] = useState('');
  const r = useMemo(() => { const f = lerEndereco(fx.trim()); if (!f || f.aba) return { erro: 'Diga a área da tabela, por exemplo A5:D12.' }; if (!lin.trim() && !col.trim()) return { f }; const L = lin.trim() ? H.lerCelula(c, abaId, lin) : null, C = col.trim() ? H.lerCelula(c, abaId, col) : null; if ((L && L.erro) || (C && C.erro)) return { erro: (L && L.erro) || C.erro }; return { f, ...H.montarTabela(c, abaId, f, L, C) }; }, [c, abaId, fx, lin, col]);
  const ok = () => { const cheias = Object.keys(r.cels).filter((k) => { const y = aba.cel[k]; return y && ((y.f != null && !/^TABLE\(/.test(y.f)) || (y.f == null && y.v != null && y.v !== '')); }).length; const ir = () => { if (H.gravarTabela(x, r.cels)) cx.avisar(`${Object.keys(r.cels).length} resultados calculados. Eles mudam junto com a conta.`, { ic: 'n:tabelaDados' }); }; aoFechar(); if (cheias) setTimeout(() => cx.perguntar({ titulo: 'Substituir o que está ali?', texto: `O espaço dos resultados tem ${cheias} célula${cheias > 1 ? 's preenchidas' : ' preenchida'}. Dá para desfazer com Ctrl+Z.`, confirmar: 'Substituir', aoConfirmar: ir }), 0); else ir(); };
  return (
    <Janela titulo="Tabela de Dados" icone="n:tabelaDados" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<Rod aoFechar={aoFechar} ok={ok} pode={!!r.cels} dado="data-td-ok" rotulo="Calcular" />}>
      <div className="janela-c rg-corpo">
        <label className="campo-t">Área da tabela<CampoCel op={{}} nomeDoCampo="Área da tabela" value={fx} data-td-area spellCheck={false} onChange={(e) => setFx(e.target.value)} /></label>
        <div className="mn-dois">
          <label className="campo-t">Valores da linha de cima entram em<CampoCel op={{ uma: 1 }} nomeDoCampo="Linha de cima" value={lin} data-td-lin spellCheck={false} placeholder="B1" onChange={(e) => setLin(e.target.value)} /></label>
          <label className="campo-t">Valores da coluna da esquerda entram em<CampoCel op={{ uma: 1 }} nomeDoCampo="Coluna da esquerda" value={col} data-td-col autoFocus spellCheck={false} placeholder="B2" onChange={(e) => setCol(e.target.value)} /></label>
        </div>
        <Esquema modo={lin.trim() && col.trim() ? 'dois' : lin.trim() ? 'linha' : 'coluna'} />
        {r.erro && <p className="rg-erro" role="alert">{r.erro}</p>}
      </div>
    </Janela>
  );
}
/** desenho de onde vai a conta, os valores de teste e os resultados */
function Esquema({ modo }) {
  const conta = (i, j) => (modo === 'dois' ? i === 0 && j === 0 : modo === 'coluna' ? i === 0 && j > 0 : j === 0 && i > 0), teste = (i, j) => (modo === 'dois' ? (i === 0) !== (j === 0) : modo === 'coluna' ? j === 0 && i > 0 : i === 0 && j > 0);
  return <div className="hp-esq" aria-hidden="true"><div className="hp-grade">{[0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => <i key={i + '-' + j} className={conta(i, j) ? 'conta' : teste(i, j) ? 'teste' : i && j ? 'res' : ''} />))}</div><ul><li><i className="conta" />A conta</li><li><i className="teste" />Valores de teste</li><li><i className="res" />Resultados</li></ul></div>;
}

/* ---------- Cenários ---------- */
export function JanelaCenarios({ x, vars, aoFechar }) {
  const { c, abaId, aba, motor, mudar, cx, somenteLeitura } = x, [lista, setLista] = useState(() => H.cenariosDe(aba)), [ed, setEd] = useState(null), [resumo, setResumo] = useState(null), [sel, setSel] = useState(lista.length ? 0 : -1);
  const gravar = (l, rot) => { if (!mudar({ [`conteudo.abas.${abaId}.cen`]: l.length ? l : undefined }, rot)) return false; setLista(l); return true; }, atual = (k) => { const p = lerChave(k), v = motor.valor(abaId, p.l, p.c); return v == null ? '' : typeof v === 'number' ? numeroCheio(v) : String(ehErro(v) ? '' : v); };
  const novo = () => { const v = H.lerVariaveis(vars); setEd({ i: -1, n: '', t: '', vars: v.erro ? '' : vars.replace(/\s/g, ''), vals: {} }); };
  if (ed) return <EditarCenario {...{ ed, lista, atual, c, motor, abaId, H }} aoVoltar={() => setEd(null)} aoGravar={(s) => { const l = ed.i < 0 ? [...lista, s] : lista.map((y, i) => (i === ed.i ? s : y)); if (gravar(l, ed.i < 0 ? 'Adicionar cenário' : 'Editar cenário')) { setSel(ed.i < 0 ? l.length - 1 : ed.i); setEd(null); } }} aoFechar={aoFechar} />;
  if (resumo) return <ResumoCenarios {...{ x, lista, resumo }} aoVoltar={() => setResumo(null)} aoFechar={aoFechar} />;
  const mostrarCen = (s) => { const f = H.comFormula(aba, Object.keys(s.cel)), ir = () => { if (mudar(H.mudancasDoCenario(x, s), `Mostrar o cenário ${s.n}`)) cx.avisar(`Cenário "${s.n}" na planilha. Ctrl+Z volta aos valores de antes.`, { ic: 'n:cenarios' }); }; aoFechar(); if (f.length) setTimeout(() => cx.perguntar({ titulo: 'Trocar a fórmula pelo número?', texto: `${f.join(', ')} tem fórmula. Mostrar o cenário põe um número no lugar. Ctrl+Z volta.`, confirmar: 'Mostrar', aoConfirmar: ir }), 0); else ir(); };
  return (
    <Janela titulo="Gerenciador de Cenários" icone="n:cenarios" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><button type="button" className="btn sm" data-cen-resumo disabled={!lista.length} onClick={() => setResumo(H.resultadosSugeridos(motor, abaId, [...new Set(lista.flatMap((s) => Object.keys(s.cel)))]))}>Resumo</button><span className="sp" />{!somenteLeitura && <button type="button" className="btn sm" data-cen-novo onClick={novo}><Icone n="inserir" />Adicionar</button>}<button type="button" className="btn sm primary" data-cen-mostrar disabled={sel < 0 || !lista[sel]} onClick={() => mostrarCen(lista[sel])}>Mostrar</button></>}>
      <div className="janela-c rg-corpo">
        {!lista.length ? <p className="rg-sub">Um cenário guarda valores para algumas células: por exemplo, "Safra boa" e "Safra ruim". Depois você troca de um para o outro com um clique, ou compara todos num resumo.</p> : (
          <ul className="hp-lista" role="listbox" aria-label="Cenários" data-cen-lista>
            {lista.map((s, i) => <li key={s.n} className={i === sel ? 'on' : ''}><button type="button" role="option" aria-selected={i === sel} className="hp-it" onClick={() => setSel(i)} onDoubleClick={() => mostrarCen(s)}><b>{s.n}</b><span>{Object.entries(s.cel).slice(0, 4).map(([k, v]) => `${k} = ${mostrar(c, aba, k, v)}`).join(' · ')}{Object.keys(s.cel).length > 4 ? ' …' : ''}</span>{s.t && <em>{s.t}</em>}</button>
              <button type="button" className="iconbtn" title="Editar" aria-label={'Editar ' + s.n} onClick={() => setEd({ i, n: s.n, t: s.t || '', vars: Object.keys(s.cel).join(';'), vals: Object.fromEntries(Object.entries(s.cel).map(([k, v]) => [k, typeof v === 'number' ? numeroCheio(v) : String(v)])) })}><Icone n="renomear" /></button>
              <button type="button" className="iconbtn" title="Excluir" aria-label={'Excluir ' + s.n} onClick={() => { const l = lista.filter((_, j) => j !== i); if (gravar(l, 'Excluir cenário')) setSel(Math.min(sel, l.length - 1)); }}><Icone n="lixeira" /></button></li>)}
          </ul>)}
      </div>
    </Janela>
  );
}
function EditarCenario({ ed, lista, atual, c, motor, abaId, aoVoltar, aoGravar, aoFechar }) {
  const [n, setN] = useState(ed.n), [t, setT] = useState(ed.t), [vars, setVars] = useState(ed.vars), [vals, setVals] = useState(ed.vals), v = useMemo(() => H.lerVariaveis(vars), [vars]);
  const repetido = lista.some((s, i) => i !== ed.i && s.n.toLowerCase() === n.trim().toLowerCase()), erro = vars.trim() && v.erro ? v.erro : repetido ? 'Já existe um cenário com esse nome.' : '', de = (k) => (k in vals ? vals[k] : atual(k));
  const ok = () => { const cel = {}; for (const k of v.cels) { const s = de(k), e = lerEntrada(s); cel[k] = s.trim() === '' ? '' : e && e.v !== undefined && typeof e.v !== 'object' ? e.v : s; } aoGravar({ n: n.trim(), cel, ...(t.trim() ? { t: t.trim() } : {}) }); };
  return (
    <Janela titulo={ed.i < 0 ? 'Adicionar cenário' : 'Editar cenário'} icone="n:cenarios" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><button type="button" className="btn sm" onClick={aoVoltar}>Voltar</button><span className="sp" /><button type="button" className="btn sm primary" data-cen-ok disabled={!n.trim() || !v.cels || repetido} onClick={ok}>Guardar</button></>}>
      <div className="janela-c rg-corpo">
        <div className="mn-dois"><label className="campo-t">Nome<input value={n} data-cen-nome autoFocus maxLength={255} placeholder="Safra boa" onChange={(e) => setN(e.target.value)} /></label>
          <label className="campo-t">Células que mudam<CampoCel op={{ varias: 1 }} nomeDoCampo="Células que mudam" value={vars} data-cen-vars spellCheck={false} placeholder="B2;B4" onChange={(e) => setVars(e.target.value)} /></label></div>
        {v.cels && <div className="hp-vals">{v.cels.map((k) => { const r = H.rotuloDaCel(c, motor, abaId, k); return <label key={k}><span><b>{k}</b>{r !== k ? ' ' + r : ''}</span><input value={de(k)} data-cen-val={k} onChange={(e) => setVals({ ...vals, [k]: e.target.value })} /></label>; })}</div>}
        <label className="campo-t">Comentário (opcional)<input value={t} data-cen-com maxLength={255} onChange={(e) => setT(e.target.value)} /></label>
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}
function ResumoCenarios({ x, lista, resumo, aoVoltar, aoFechar }) {
  const [res, setRes] = useState(resumo.join(';')), v = useMemo(() => H.lerVariaveis(res), [res]);
  const ok = () => { const r = H.resumoDosCenarios(x, lista, v.cels); if (!x.mudar(r.mud, 'Resumo do cenário')) return; aoFechar(); setTimeout(() => x.trocarAba(r.id), 0); };
  return (
    <Janela titulo="Resumo do cenário" icone="n:cenarios" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><button type="button" className="btn sm" onClick={aoVoltar}>Voltar</button><span className="sp" /><button type="button" className="btn sm primary" data-cen-resumo-ok disabled={!v.cels} onClick={ok}>Criar a aba</button></>}>
      <div className="janela-c rg-corpo"><label className="campo-t">Células de resultado<CampoCel op={{ varias: 1 }} nomeDoCampo="Células de resultado" value={res} data-cen-res autoFocus spellCheck={false} placeholder="B8;B9" onChange={(e) => setRes(e.target.value)} /></label><p className="rg-sub">Uma aba nova mostra lado a lado o que cada cenário daria nessas células.</p>{res.trim() && v.erro && <p className="rg-erro" role="alert">{v.erro}</p>}</div>
    </Janela>
  );
}

/* ---------- Planilha de Previsão ---------- */
const JUNTAR = [[1, 'Média'], [7, 'Soma'], [2, 'Contagem'], [4, 'Maior'], [6, 'Menor'], [5, 'Mediana']];
export function JanelaPrevisao({ x, serie, aoFechar }) {
  const { c, abaId, aba, motor, mudar, cx } = x, [tx, setTx] = useState({ t: textoFaixa(serie.tempo), v: textoFaixa(serie.valores) });
  const S = useMemo(() => { const t = lerEndereco(tx.t.trim()), v = lerEndereco(tx.v.trim()); return t && v && !t.aba && !v.aba ? { ...serie, tempo: t, valores: v } : null; }, [tx, serie]);
  const [op, setOp] = useState({ conf: '95', saz: 'auto', ciclo: '12', comp: 1, agr: 1, graf: 'linha' }), por = (m) => setOp((o) => ({ ...o, ...m }));
  const base = useMemo(() => { if (!S) return { erro: 'Diga as duas faixas, por exemplo A2:A13 e B2:B13.' }; const r = H.lerSerie(motor, abaId, S.tempo, S.valores); if (r.erro) return r; const p = prepararSerie(r.ps.map((q) => q[0]), r.ps.map((q) => q[1]), op.comp, op.agr); if (typeof p === 'string') return { erro: p === 'num' ? 'As datas precisam andar sempre no mesmo passo (todo dia, toda semana, todo mês...).' : 'Faltam pontos demais na linha do tempo (mais de 30%).' }; return { p }; }, [S, motor, abaId, op.comp, op.agr]);
  const nfT = (S && estiloDe(c, aba.cel[chave(S.tempo.l1, S.tempo.c1)] || {}).nf) || 'General', txT = (v) => formatar(v, nfT).t, padrao = useMemo(() => (base.p ? proximas(base.p.ts, Math.max(1, Math.round(base.p.ts.length / 4))).pop() : null), [base]);
  const [fim, setFim] = useState(null), fimN = fim == null ? padrao : lerNum(fim), conf = lerNum(op.conf), saz = op.saz === 'auto' ? 1 : op.saz === 'sem' ? 0 : Math.round(lerNum(op.ciclo) || 0);
  const erro = base.erro || (fimN == null ? 'O fim da previsão não é uma data nem um número.' : base.p && fimN <= base.p.ultimo ? `O fim precisa ser depois de ${txT(base.p.ultimo)}.` : conf == null || conf <= 0 || conf >= 100 ? 'A confiança vai de 1 a 99.' : op.saz === 'manual' && (saz < 2 || (base.p && base.p.y.length < 2 * saz)) ? 'O ciclo precisa ser 2 ou mais e caber duas vezes nos dados.' : '');
  const m = useMemo(() => (base.p && !erro ? ajustarEts(base.p.y, saz) : null), [base, saz, erro]), fut = useMemo(() => (base.p && !erro ? proximas(base.p.ts, 1000).filter((d) => d <= fimN + 1e-9) : []), [base, fimN, erro]);
  const ok = () => { const r = H.planilhaDePrevisao(x, S, { fim: fimN, conf: conf / 100, saz, comp: op.comp, agr: op.agr, graf: op.graf }); if (r.erro) { cx.avisar(r.erro, { ic: 'aviso' }); return; } if (!mudar(r.mud, 'Planilha de Previsão')) return; aoFechar(); cx.avisar(`Aba "${r.nome}" pronta, com ${r.futuros} ${r.futuros > 1 ? 'datas previstas' : 'data prevista'}.`, { ic: 'n:previsao' }); setTimeout(() => x.trocarAba(r.id), 0); };
  return (
    <Janela titulo="Planilha de Previsão" icone="n:previsao" aoFechar={aoFechar} classe="rg-jan hp-jan hp-prev" rodape={<Rod aoFechar={aoFechar} ok={ok} pode={!erro && fut.length > 0} dado="data-prev-ok" rotulo="Criar a aba" />}>
      <div className="janela-c rg-corpo">
        <Previa {...{ y: base.p ? base.p.y : [], m, n: fut.length, conf: conf / 100, colunas: op.graf === 'colunas' }} />
        <div className="hp-tres">
          <label className="campo-t">Fim da previsão<input value={fim == null ? (padrao == null ? '' : txT(padrao)) : fim} data-prev-fim onChange={(e) => setFim(e.target.value)} /></label>
          <label className="campo-t">Confiança (%)<input value={op.conf} data-prev-conf inputMode="numeric" onChange={(e) => por({ conf: e.target.value })} /></label>
          <label className="campo-t">Gráfico<select value={op.graf} data-prev-graf onChange={(e) => por({ graf: e.target.value })}><option value="linha">Linha</option><option value="colunas">Colunas</option></select></label>
          <label className="campo-t">Repetição (safra, mês...)<select value={op.saz} data-prev-saz onChange={(e) => por({ saz: e.target.value })}><option value="auto">Descobrir sozinho{op.saz === 'auto' && m ? (m.m > 1 ? ` (${m.m})` : ' (nenhuma)') : ''}</option><option value="manual">Dizer o ciclo</option><option value="sem">Sem repetição</option></select></label>
          {op.saz === 'manual' && <label className="campo-t">Ciclo<input value={op.ciclo} data-prev-ciclo inputMode="numeric" onChange={(e) => por({ ciclo: e.target.value })} /></label>}
        </div>
        <details className="hp-mais"><summary>Mais opções</summary><div className="mn-dois">
          <label className="campo-t">Linha do tempo<input value={tx.t} data-prev-tempo spellCheck={false} onChange={(e) => setTx({ ...tx, t: e.target.value })} /></label>
          <label className="campo-t">Valores<input value={tx.v} data-prev-valores spellCheck={false} onChange={(e) => setTx({ ...tx, v: e.target.value })} /></label>
          <label className="campo-t">Pontos que faltam<select value={op.comp} data-prev-comp onChange={(e) => por({ comp: Number(e.target.value) })}><option value={1}>Completar pela média dos vizinhos</option><option value={0}>Contar como zero</option></select></label>
          <label className="campo-t">Datas repetidas<select value={op.agr} data-prev-agr onChange={(e) => por({ agr: Number(e.target.value) })}>{JUNTAR.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        </div></details>
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}
function Previa({ y, m, n, conf, colunas }) {
  if (!m) return <div className="hp-graf" />; const W = 560, A = 170, P = 8, f = [], lo = [], hi = []; for (let h = 1; h <= n; h++) { const v = m.prever(h), g = m.margem(h, conf); f.push(v); lo.push(v - g); hi.push(v + g); }
  const N = y.length + n, todos = [...y, ...f, ...lo, ...hi], mn = Math.min(...todos, colunas ? 0 : Infinity), mx = Math.max(...todos), X = (i) => P + (W - 2 * P) * (N > 1 ? i / (N - 1) : 0), Y = (v) => A - P - (A - 2 * P) * ((v - mn) / (mx - mn || 1)), u = y.length - 1, L = (vs, de) => vs.map((v, i) => `${i ? 'L' : 'M'}${X(de + i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  const faixa = `${L([y[u], ...hi], u)}${[...lo].reverse().map((v, i) => `L${X(u + n - i).toFixed(1)} ${Y(v).toFixed(1)}`).join('')}Z`, b = Math.max(1, (W - 2 * P) / N * 0.7);
  return <div className="hp-graf" data-prev-graf-vista={n}><svg viewBox={`0 0 ${W} ${A}`} role="img" aria-label="Prévia da previsão"><path d={faixa} className="margem" />{colunas ? [...y, ...f].map((v, i) => <rect key={i} x={X(i) - b / 2} width={b} y={Math.min(Y(v), Y(0))} height={Math.max(0.5, Math.abs(Y(v) - Y(0)))} className={i > u ? 'futuro-c' : 'real-c'} />) : <><path d={L(y, 0)} className="real" /><path d={L([y[u], ...f], u)} className="futuro" /></>}</svg><ul><li><i className="real" />O que já foi</li><li><i className="futuro" />Previsão</li><li><i className="margem" />Margem</li></ul></div>;
}
