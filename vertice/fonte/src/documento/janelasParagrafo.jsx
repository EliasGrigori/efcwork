/* Vértice Docs · Documento (v0.6.155, 0.7.7b): as janelas Tabulações, Bordas e Sombreamento, Classificar Texto e Letra Capitular,
   com os campos do Word em português (cm para posição e distância, pt para a largura da linha). Carregam só quando abrem. */
import { useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';

const CM = 72 / 2.54;
const fmt = (n, casas = 2) => (Math.round(n * 10 ** casas) / 10 ** casas).toString().replace('.', ',');
const num = (t) => { const n = Number(String(t ?? '').replace(',', '.').replace(/[^\d.-]/g, '')); return String(t ?? '').trim() !== '' && Number.isFinite(n) ? n : null; };
const parar = { onKeyDown: (e) => { if (e.key !== 'Escape' && e.key !== 'Enter') e.stopPropagation(); }, onKeyUp: (e) => e.stopPropagation() };
const okCancela = (ok, rotulo, aoFechar, off, extra = null) => <>{extra}<span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!!off} onClick={ok}>{rotulo || 'OK'}</button></>;
const Seg = ({ valor, setValor, opcoes, dado, rotulo }) => (
  <div className="rg-seg" role="radiogroup" aria-label={rotulo}>{opcoes.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={valor === k} className={'btn sm' + (valor === k ? ' on' : '')} data-campo={dado} data-valor={k} onClick={() => setValor(k)}>{n}</button>)}</div>
);

export const ALINH_TAB = [['left', 'Esquerdo'], ['center', 'Centralizado'], ['right', 'Direito'], ['decimal', 'Decimal'], ['bar', 'Barra']];
export const LIDER_TAB = [['none', '1 Nenhum'], ['dot', '2 .......'], ['hyphen', '3 -------'], ['underscore', '4 ______']];

export function JanelaTabulacoes({ dados, aoOk, aoFechar }) {
  const [lista, setLista] = useState(() => (dados.tabs || []).map((t) => ({ ...t, lider: t.lider || 'none' })));
  const [pos, setPos] = useState(lista[0] ? fmt(lista[0].pos / CM) : ''), [tipo, setTipo] = useState(lista[0] ? lista[0].tipo : 'left'), [lider, setLider] = useState(lista[0] ? lista[0].lider : 'none');
  const [padrao, setPadrao] = useState(fmt(dados.padrao / CM));
  const escolher = (t) => { setPos(fmt(t.pos / CM)); setTipo(t.tipo); setLider(t.lider || 'none'); };
  const definir = () => { const p = num(pos); if (p == null || p < 0 || p > 55) return; const pt = p * CM; setLista((l) => [...l.filter((t) => Math.abs(t.pos - pt) > 0.5), { pos: pt, tipo, lider }].sort((a, b) => a.pos - b.pos)); };
  const limpar = () => { const p = num(pos); if (p == null) return; setLista((l) => l.filter((t) => Math.abs(t.pos - p * CM) > 0.5)); };
  const ok = () => { const p = num(pos), l = p != null && p >= 0 && !lista.some((t) => Math.abs(t.pos - p * CM) < 0.5) ? [...lista, { pos: p * CM, tipo, lider }] : lista; aoOk({ tabs: l, padrao: (num(padrao) || 1.25) * CM }); };
  return (
    <Janela titulo="Tabulação" icone="n:tabulacoes" subtitulo="Paradas do parágrafo escolhido (contadas da margem)" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(ok, 'OK', aoFechar)}>
      <div className="janela-c" data-janela-tabs>
        <section className="rg-cartao"><h3>Paradas</h3>
          <div className="dc-grade">
            <label className="campo rg-campo"><span>Posição da parada (cm)</span><input inputMode="decimal" value={pos} data-campo="pos" autoFocus onChange={(e) => setPos(e.target.value)} {...parar} /></label>
            <label className="campo rg-campo"><span>Paradas padrão (cm)</span><input inputMode="decimal" value={padrao} data-campo="padrao" onChange={(e) => setPadrao(e.target.value)} {...parar} /></label>
          </div>
          <select size={Math.max(3, Math.min(6, lista.length))} className="dc-idioma-lista" data-campo="lista" aria-label="Paradas definidas" value={String(lista.findIndex((t) => Math.abs(t.pos - (num(pos) ?? -9) * CM) < 0.5))} onChange={(e) => { const t = lista[Number(e.target.value)]; if (t) escolher(t); }}>
            {lista.map((t, i) => <option key={i} value={String(i)}>{fmt(t.pos / CM)} cm · {(ALINH_TAB.find((a) => a[0] === t.tipo) || [0, t.tipo])[1]}{t.lider && t.lider !== 'none' ? ' · ' + (LIDER_TAB.find((a) => a[0] === t.lider) || [0, ''])[1].slice(2) : ''}</option>)}
          </select>
          <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><button type="button" className="btn sm" data-tab="definir" onClick={definir}>Definir</button><button type="button" className="btn sm" data-tab="limpar" onClick={limpar}>Limpar</button><button type="button" className="btn sm" data-tab="todas" onClick={() => setLista([])}>Limpar Todas</button></span>
        </section>
        <section className="rg-cartao"><h3>Alinhamento</h3><Seg valor={tipo} setValor={setTipo} opcoes={ALINH_TAB} dado="tipo" rotulo="Alinhamento da parada" /></section>
        <section className="rg-cartao"><h3>Preenchimento</h3><Seg valor={lider} setValor={setLider} opcoes={LIDER_TAB} dado="lider" rotulo="Preenchimento até a parada" /></section>
      </div>
    </Janela>
  );
}

export const ESTILOS_BORDA = [['single', 'Simples'], ['dotted', 'Pontilhada'], ['dashed', 'Tracejada'], ['dotDash', 'Traço e ponto'], ['double', 'Dupla'], ['thick', 'Grossa'], ['triple', 'Tripla'], ['threeDEmboss', 'Em relevo'], ['threeDEngrave', 'Entalhada']];
const LARGURAS = ['0.25', '0.5', '0.75', '1', '1.5', '2.25', '3', '4.5', '6'];
const LADOS = [['top', 'Superior'], ['bottom', 'Inferior'], ['left', 'Esquerda'], ['right', 'Direita'], ['between', 'Entre os parágrafos']];
function estadoBordas(l0) {
  const um = Object.values(l0 || {})[0] || {}, todos4 = ['top', 'left', 'bottom', 'right'].every((k) => l0 && l0[k]);
  return { config: !Object.keys(l0 || {}).length ? 'nenhuma' : todos4 ? (um.sombra ? 'sombra' : 'caixa') : 'personalizada', lados: Object.fromEntries(LADOS.map(([k]) => [k, !!(l0 && l0[k])])), val: um.val || 'single', sz: String(um.sz || 0.5), cor: um.cor || '' };
}
const TRACO_CSS = (v) => ({ single: 'solid', double: 'double', dotted: 'dotted', dashed: 'dashed', dotDash: 'dashed', thick: 'solid', triple: 'double', threeDEmboss: 'ridge', threeDEngrave: 'groove' }[v] || 'solid');
function Bordas({ b, set, lados: quais, previaFundo }) {
  const muda = (c) => set((o) => ({ ...o, config: c, lados: c === 'caixa' || c === 'sombra' ? { ...o.lados, top: true, left: true, bottom: true, right: true } : c === 'nenhuma' ? Object.fromEntries(LADOS.map(([k]) => [k, false])) : o.lados }));
  const lado = (k) => set((o) => ({ ...o, lados: { ...o.lados, [k]: !o.lados[k] }, config: 'personalizada' }));
  const linha = `${Math.max(1, Number(b.sz) * 1.33)}px ${TRACO_CSS(b.val)} ${b.cor || '#000'}`, mostra = b.config !== 'nenhuma';
  const previa = { borderTop: mostra && b.lados.top ? linha : 'none', borderBottom: mostra && b.lados.bottom ? linha : 'none', borderLeft: mostra && b.lados.left ? linha : 'none', borderRight: mostra && b.lados.right ? linha : 'none', background: previaFundo || 'transparent', boxShadow: b.config === 'sombra' ? '4px 4px 0 -1px #000' : 'none' };
  return <>
    <section className="rg-cartao"><h3>Configuração</h3><Seg valor={b.config} setValor={muda} dado="config" rotulo="Configuração da borda" opcoes={[['nenhuma', 'Nenhuma'], ['caixa', 'Caixa'], ['sombra', 'Sombra'], ['personalizada', 'Personalizada']]} /></section>
    <section className="rg-cartao"><h3>Linha</h3>
      <div className="dc-grade">
        <label className="campo rg-campo"><span>Estilo</span><select value={b.val} data-campo="val" onChange={(e) => set((o) => ({ ...o, val: e.target.value }))}>{ESTILOS_BORDA.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
        <label className="campo rg-campo"><span>Largura (pt)</span><select value={b.sz} data-campo="sz" onChange={(e) => set((o) => ({ ...o, sz: e.target.value }))}>{LARGURAS.map((w) => <option key={w} value={w}>{w.replace('.', ',')} pt</option>)}</select></label>
        <label className="campo rg-campo"><span>Cor</span><span className="dc-cor-linha"><input type="color" value={b.cor || '#000000'} data-campo="cor" onChange={(e) => set((o) => ({ ...o, cor: e.target.value }))} /><button type="button" className="btn sm" onClick={() => set((o) => ({ ...o, cor: '' }))}>Automática</button></span></label>
      </div>
    </section>
    <section className="rg-cartao"><h3>Lados (clique para pôr ou tirar)</h3>
      <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{LADOS.filter(([k]) => quais.includes(k)).map(([k, n]) => <button key={k} type="button" className={'btn sm' + (b.lados[k] && mostra ? ' on' : '')} aria-pressed={!!(b.lados[k] && mostra)} data-lado={k} onClick={() => lado(k)}>{n}</button>)}</span>
    </section>
    <section className="rg-cartao"><h3>Visualização</h3><div className="dc-bordas-previa" data-bordas-previa style={previa}><span /><span /><span /></div></section>
  </>;
}
export function JanelaBordasSombreamento({ dados, aoOk, aoFechar }) {
  const [aba, setAba] = useState(['sombreamento', 'pagina'].includes(dados.aba) ? dados.aba : 'bordas');
  const [par, setPar0] = useState(() => estadoBordas(dados.lados)), [pag, setPag0] = useState(() => estadoBordas((dados.pagina || {}).lados));
  const [sombreamento, setSomb0] = useState(dados.sombreamento || '');
  const [mexeu, setMexeu] = useState({ par: false, pag: false });
  const setPar = (f) => { setPar0(f); setMexeu((m) => ({ ...m, par: true })); }, setPag = (f) => { setPag0(f); setMexeu((m) => ({ ...m, pag: true })); }, setSomb = (c) => { setSomb0(c); setMexeu((m) => ({ ...m, par: true })); };
  const ok = () => aoOk({ par: mexeu.par ? { ...par, sz: Number(par.sz), sombreamento } : null, pagina: mexeu.pag ? { ...pag, sz: Number(pag.sz) } : null });
  const ABAS = [['bordas', 'Bordas'], ['pagina', 'Borda da Página'], ['sombreamento', 'Sombreamento']];
  return (
    <Janela titulo="Bordas e Sombreamento" icone="n:bordasSombreamento" subtitulo={aba === 'pagina' ? 'Aplicar a: Documento inteiro' : 'Aplicar a: Parágrafo'} aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(ok, 'OK', aoFechar)}>
      <div className="janela-c" data-janela-bordas>
        <div className="rg-seg" role="tablist" aria-label="Abas da janela Bordas e Sombreamento">
          {ABAS.map(([k, n]) => <button key={k} type="button" role="tab" className={'btn sm' + (aba === k ? ' on' : '')} aria-pressed={aba === k} data-aba-bordas={k} onClick={() => setAba(k)}>{n}</button>)}
        </div>
        {aba === 'bordas' && <Bordas b={par} set={setPar} lados={['top', 'bottom', 'left', 'right', 'between']} previaFundo={sombreamento} />}
        {aba === 'pagina' && <Bordas b={pag} set={setPag} lados={['top', 'bottom', 'left', 'right']} />}
        {aba === 'sombreamento' && <section className="rg-cartao"><h3>Preenchimento</h3>
          <span className="dc-cor-linha"><input type="color" value={sombreamento || '#ffffff'} data-campo="sombreamento" onChange={(e) => setSomb(e.target.value)} /><button type="button" className="btn sm" data-campo="semCor" onClick={() => setSomb('')}>Sem Cor</button></span>
        </section>}
      </div>
    </Janela>
  );
}

export function JanelaClassificarTexto({ dados, aoOk, aoFechar }) {
  const [tipo, setTipo] = useState('texto'), [ordem, setOrdem] = useState('cres'), [cabecalho, setCabecalho] = useState(false);
  return (
    <Janela titulo="Classificar Texto" icone="n:classificarTexto" subtitulo={`${dados.n} parágrafos escolhidos`} aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk({ tipo, ordem, cabecalho }), 'OK', aoFechar)}>
      <div className="janela-c" data-janela-classificar-texto>
        <section className="rg-cartao"><h3>Classificar por Parágrafos</h3>
          <label className="campo rg-campo"><span>Tipo</span><select value={tipo} data-campo="tipo" onChange={(e) => setTipo(e.target.value)}><option value="texto">Texto</option><option value="numero">Número</option><option value="data">Data</option></select></label>
          <Seg valor={ordem} setValor={setOrdem} dado="ordem" rotulo="Ordem" opcoes={[['cres', 'Crescente'], ['decr', 'Decrescente']]} />
        </section>
        <label className="dc-marca"><input type="checkbox" checked={cabecalho} data-campo="cabecalho" onChange={(e) => setCabecalho(e.target.checked)} /> Minha lista tem linha de cabeçalho ("{dados.primeiro}" fica no lugar)</label>
      </div>
    </Janela>
  );
}

export function JanelaCapitular({ dados, aoOk, aoFechar }) {
  const [tipo, setTipo] = useState(dados.tipo || 'drop'), [fonte, setFonte] = useState(dados.fonte || ''), [linhas, setLinhas] = useState(String(dados.linhas || 3)), [dist, setDist] = useState(fmt(dados.distancia || 0));
  return (
    <Janela titulo="Letra Capitular" icone="n:capitular" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={okCancela(() => aoOk({ tipo, fonte, linhas: Number(linhas) || 3, distancia: num(dist) || 0 }), 'OK', aoFechar)}>
      <div className="janela-c" data-janela-capitular>
        <section className="rg-cartao"><h3>Posição</h3><Seg valor={tipo} setValor={setTipo} dado="tipo" rotulo="Posição da letra capitular" opcoes={[['none', 'Nenhuma'], ['drop', 'Capitular'], ['margin', 'Na margem']]} />
          <span className="dc-cap-figs" aria-hidden="true"><Icone n="n:capitular" /><Icone n="n:capitularMargem" /></span></section>
        <section className="rg-cartao"><h3>Opções</h3>
          <div className="dc-grade">
            <label className="campo rg-campo"><span>Fonte</span><input list="dc-fontes-cap" value={fonte} placeholder="A do parágrafo" disabled={tipo === 'none'} data-campo="fonte" onChange={(e) => setFonte(e.target.value)} {...parar} /><datalist id="dc-fontes-cap">{(dados.fontes || []).map((f) => <option key={f} value={f} />)}</datalist></label>
            <label className="campo rg-campo"><span>Linhas a deixar</span><input inputMode="numeric" value={linhas} disabled={tipo === 'none'} data-campo="linhas" onChange={(e) => setLinhas(e.target.value)} {...parar} /></label>
            <label className="campo rg-campo"><span>Distância do texto (cm)</span><input inputMode="decimal" value={dist} disabled={tipo === 'none'} data-campo="distancia" onChange={(e) => setDist(e.target.value)} {...parar} /></label>
          </div>
        </section>
      </div>
    </Janela>
  );
}
