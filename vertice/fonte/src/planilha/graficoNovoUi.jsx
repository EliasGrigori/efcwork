/* Vértice Docs v0.6.247 — inserir e formatar os gráficos novos do Excel: Cascata, Funil, Mapa de Árvore, Explosão Solar, Caixa Estreita,
   Histograma e Pareto. O que é de cada tipo aparece só no tipo. Quem escreve o gráfico é o xlsx/cxFeito.js.
   inicial: g (formatar) ou null (inserir) · lerMatriz(texto) → { aba, f, m } ou { erro } · lerFaixa: a do livro · nomeDe(idAba). */
import { useMemo, useRef, useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { Campo, Cor, FIG_NOVO, Seg } from './graficosUi.jsx';
import { svgDoCx } from './desenhoCx.js';
import { separarColunas } from './cxDados.js';
import { TIPOS_CX, COM_HIERARQUIA, novoCx, mudarCx, refsDoCx } from './xlsx/cxFeito.js';
import { textoFaixa, chave } from './ref.js';
import { faixasDe } from './regras.js';
import { usarRecolher } from './painelLado.js';

const NOME = Object.fromEntries(TIPOS_CX), txt = (v) => (typeof v === 'number' ? String(v).replace('.', ',') : ''), lerN = (t) => { const s = String(t).trim().replace(/\./g, (x, i, q) => (q.includes(',') ? '' : x)).replace(',', '.'); if (!s) return undefined; const n = Number(s); return Number.isFinite(n) ? n : NaN; };
const PARA = { waterfall: 'Como um total sobe e desce, passo a passo', funnel: 'Quanto sobra em cada etapa', treemap: 'O tamanho de cada parte, em grupos', sunburst: 'Partes dentro de partes, em anéis', boxWhisker: 'Como os números se espalham, com média e extremos', clusteredColumn: 'Quantos números caem em cada faixa', pareto: 'Do maior para o menor, com a soma acumulada' };
/** Número com vírgula; vazio = automático. */
function Numero({ valor, aoMudar, dado, dica = 'automático', rotulo }) {
  const [t, setT] = useState(txt(valor)), [u, setU] = useState(valor); if (u !== valor) { setU(valor); if (lerN(t) !== valor) setT(txt(valor)); }
  return <input value={t} inputMode="decimal" placeholder={dica} aria-label={rotulo} data-cx-num={dado} onChange={(ev) => { setT(ev.target.value); const n = lerN(ev.target.value); if (!Number.isNaN(n)) aoMudar(n); }} />;
}

/** A área dos dados em texto, se as partes do gráfico formarem um retângulo só. */
export function areaDoCx(g, nomeDe, abaId) {
  const rs = [...refsDoCx(g), g.cx.rs, ...(g.cx.mais || []).map((m) => m.rs)].filter(Boolean); if (!rs.length || rs.some((r) => (r.aba || '') !== (rs[0].aba || ''))) return '';
  const fs = rs.map((r) => faixasDe(r.fx)[0]).filter(Boolean); if (fs.length !== rs.length) return ''; const a = { l1: Math.min(...fs.map((f) => f.l1)), c1: Math.min(...fs.map((f) => f.c1)), l2: Math.max(...fs.map((f) => f.l2)), c2: Math.max(...fs.map((f) => f.c2)) };
  for (let c = a.c1; c <= a.c2; c++) if (!fs.some((f) => f.c1 <= c && f.c2 >= c && f.l2 === a.l2)) return '';
  const ab = rs[0].aba && rs[0].aba !== abaId ? nomeDe(rs[0].aba) : ''; return (ab ? (/^[A-Za-z_][\w.]*$/.test(ab) ? ab : `'${ab.replace(/'/g, "''")}'`) + '!' : '') + textoFaixa(a);
}
/** Dados lidos + tipo → o gráfico (ou o erro). q = { titulo, cor, rotulos, op, subtotais } */
export function montarNovo(lido, tipo, q, abaId, nomeDe) {
  if (lido.erro) return { erro: lido.erro }; const s = separarColunas(lido.m, tipo); if (s.erro) return { erro: s.erro };
  const aba = lido.aba === abaId ? '' : lido.aba, { f } = lido, l0 = f.l1 + (s.cab ? 1 : 0), col = (c, l1 = l0, l2 = f.l2, c2 = c) => ({ aba, fx: textoFaixa({ l1, c1: f.c1 + c, l2, c2: f.c1 + c2 }) });
  if (l0 > f.l2) return { erro: 'Faltam as linhas com os números.' };
  const cats = s.cats.length && !(tipo === 'clusteredColumn' && !(q.op && q.op.porCat)) ? { ...col(s.cats[0], l0, f.l2, s.cats[s.cats.length - 1]), niveis: s.cats.length } : null;
  const series = s.nums.map((c) => ({ ...col(c), rs: s.cab ? { aba, fx: chave(f.l1, f.c1 + c) } : null, nome: s.cab ? String((lido.m[0][c] || {}).t || '') : '' }));
  const op = { ...(q.op || {}) }; if (tipo === 'pareto' && !cats) delete op.porCat; else if (tipo === 'pareto' && op.porCat === undefined && !op.tam && !op.n) op.porCat = true;
  return { g: novoCx({ tipo, titulo: q.titulo, cor: q.cor, rotulos: q.rotulos, op, subtotais: q.subtotais || [], cats, series }, (a) => nomeDe(a || abaId)) };
}

export default function JanelaGraficoNovo({ inicial, tipoInicial = 'treemap', faixaPadrao = '', lerMatriz, lerFaixa, nomeDe, abaId, tema, tamanho, cel, aoAplicar, aoFechar }) {
  const lado = !!inicial && !cel, insercao = !inicial && !cel, corpo = useRef(null); usarRecolher(corpo, lado);
  const area0 = useMemo(() => (inicial ? areaDoCx(inicial, nomeDe, abaId) : faixaPadrao), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [tipo, setTipo] = useState(inicial ? inicial.cx.tipo : tipoInicial), [fx, setFx] = useState(area0), [erroG, setErroG] = useState('');
  const comRot = (t) => t === 'treemap' || t === 'sunburst' || t === 'waterfall' || t === 'funnel';
  const [q, setQ] = useState(() => (inicial ? { titulo: inicial.titulo || '', cor: inicial.cx.cor, rotulos: !!inicial.cx.rotulos, op: { ...(inicial.cx.op || {}) }, subtotais: inicial.cx.subtotais || [] } : { titulo: '', rotulos: comRot(tipoInicial), op: {}, subtotais: [] }));
  const muda = (p) => setQ((a) => ({ ...a, ...p })), mudaOp = (p) => setQ((a) => ({ ...a, op: { ...a.op, ...p } }));
  const mesmos = !!inicial && tipo === inicial.cx.tipo && fx.trim().toUpperCase() === area0.toUpperCase() && !(q.op.porCat && !(inicial.cx.op && inicial.cx.op.porCat));
  const lido = useMemo(() => (mesmos ? null : lerMatriz(fx)), [fx, mesmos]); // eslint-disable-line react-hooks/exhaustive-deps
  /* sem trocar os dados nem o tipo, mexe só no que mudou (o resto do gráfico do Excel fica como veio) */
  const feito = useMemo(() => (mesmos ? { g: mudarCx(inicial, { titulo: q.titulo, rotulos: q.rotulos, cor: q.cor, op: q.op, subtotais: q.subtotais }) } : montarNovo(lido, tipo, q, abaId, nomeDe)), [mesmos, lido, tipo, q]); // eslint-disable-line react-hooks/exhaustive-deps
  const g = feito.g, W = insercao ? 440 : 400, H = Math.round(W * (tamanho ? Math.min(0.9, Math.max(0.4, tamanho.h / tamanho.w)) : 0.62)), k = tamanho ? tamanho.w / W : 1.2;
  const svg = useMemo(() => (g ? svgDoCx(g, { w: Math.round(W * k), h: Math.round(H * k), tema, lerFaixa }).replace(/ width="\d+" height="\d+"/, ` width="${W}" height="${H}"`) : ''), [g, tema]); // eslint-disable-line react-hooks/exhaustive-deps
  const minis = useMemo(() => { const l = lerMatriz(fx); return Object.fromEntries(TIPOS_CX.map(([t]) => { const r = montarNovo(l, t, { op: {}, rotulos: false }, abaId, nomeDe); return [t, r.g ? svgDoCx(r.g, { w: 88, h: 54, tema, mini: true, lerFaixa }) : '']; })); }, [fx, tema]); // eslint-disable-line react-hooks/exhaustive-deps
  const nomes = useMemo(() => { const r = g && refsDoCx(g)[0], v = r && lerFaixa(r); return v ? v.txt.slice(0, 60) : []; }, [g]); // eslint-disable-line react-hooks/exhaustive-deps
  const op = q.op, hist = tipo === 'clusteredColumn' || tipo === 'pareto', modo = op.porCat || (tipo === 'pareto' && !op.tam && !op.n && op.porCat === undefined) ? 'cat' : op.tam ? 'tam' : op.n ? 'n' : 'auto';
  const mudaModo = (m) => mudaOp({ porCat: m === 'cat' ? true : tipo === 'pareto' ? false : undefined, tam: m === 'tam' ? op.tam || 5 : undefined, n: m === 'n' ? op.n || 6 : undefined });
  const troca = (t) => { setTipo(t); setErroG(''); setQ((a) => ({ ...a, op: {}, subtotais: [], rotulos: comRot(t) })); };
  const aplicar = () => { if (!g) { setErroG(feito.erro || 'Confira as células dos dados.'); return; } aoAplicar(g); aoFechar(); };
  const marca = (r, valor, aoMudar, dado) => <label className="rg-chk"><input type="checkbox" checked={!!valor} data-cx-op={dado} onChange={(ev) => aoMudar(ev.target.checked)} /> {r}</label>;

  const previa = (
    <section className="rg-cartao ge-previa-c"><span className="rg-cab">Prévia</span>
      <div className="gr-previa" data-cx-previa dangerouslySetInnerHTML={{ __html: svg || '<p class="rg-dica">O gráfico aparece aqui.</p>' }} />
      {(feito.erro || erroG) && <p className="rg-erro" role="alert">{feito.erro || erroG}</p>}
    </section>);
  const dados = (
    <section className="rg-cartao"><span className="rg-cab">Dados</span>
      <Campo rotulo="Células"><input value={fx} data-cx-fx spellCheck={false} placeholder={inicial && !area0 ? 'As do arquivo; escreva para trocar' : 'A1:C20'} onChange={(ev) => { setFx(ev.target.value); setErroG(''); }} /></Campo>
      <Campo rotulo="Título"><input value={q.titulo} data-cx-titulo maxLength={120} placeholder="Sem título" onChange={(ev) => muda({ titulo: ev.target.value })} /></Campo>
      {COM_HIERARQUIA.has(tipo) && <p className="rg-dica">As colunas de nomes vão do grupo maior para o menor, e os números ficam na última. Nome vazio repete o de cima.</p>}
    </section>);
  const tipos = (
    <section className="rg-cartao"><span className="rg-cab">Tipo</span>
      <div className="gr-tipos" role="group" aria-label="Tipo de gráfico">
        {TIPOS_CX.map(([t, n]) => <button key={t} type="button" className={'gr-tipo' + (tipo === t ? ' on' : '')} data-cx-tipo={t} aria-pressed={tipo === t} title={`${n}: ${PARA[t]}`} onClick={() => troca(t)}><span className="gr-tipo-svg" dangerouslySetInnerHTML={{ __html: minis[t] || FIG_NOVO[t] || '<svg viewBox="0 0 88 54"></svg>' }} /><span>{n}</span></button>)}
      </div>
      <p className="rg-dica">{PARA[tipo]}.</p>
    </section>);
  const opcoes = (
    <section className="rg-cartao" data-cx-opcoes><span className="rg-cab">Opções</span>
      {marca(COM_HIERARQUIA.has(tipo) ? 'Mostrar os nomes' : 'Mostrar os valores', q.rotulos, (v) => muda({ rotulos: v }), 'rotulos')}
      {!COM_HIERARQUIA.has(tipo) && <Campo rotulo="Cor"><Cor valor={q.cor} rotulo="Cor do gráfico" semCor="Automática" dado="cx" aoMudar={(h) => muda({ cor: h || undefined })} /></Campo>}
      {tipo === 'treemap' && <Campo rotulo="Nome do grupo"><Seg rotulo="Nome do grupo" dado="cx-pai" valor={op.pai || 'overlapping'} opcoes={[['overlapping', 'Por cima'], ['banner', 'Faixa'], ['none', 'Nenhum']]} aoMudar={(v) => mudaOp({ pai: v === 'overlapping' ? undefined : v })} /></Campo>}
      {tipo === 'waterfall' && nomes.length > 0 && <><span className="rg-cab">Quais são totais</span><div className="cx-totais">{nomes.map((n, i) => <label key={i} className="rg-chk"><input type="checkbox" checked={q.subtotais.includes(i)} data-cx-total={i} onChange={(ev) => muda({ subtotais: ev.target.checked ? [...q.subtotais, i] : q.subtotais.filter((z) => z !== i) })} /> {n || `Linha ${i + 1}`}</label>)}</div></>}
      {hist && <>
        <Campo rotulo="Agrupar"><select value={modo} data-cx-modo onChange={(ev) => mudaModo(ev.target.value)}><option value="auto">Automático</option><option value="cat">Por categoria</option><option value="tam">Largura do compartimento</option><option value="n">Número de compartimentos</option></select></Campo>
        {modo === 'tam' && <Campo rotulo="Largura"><Numero valor={op.tam} dado="tam" rotulo="Largura do compartimento" aoMudar={(n) => { if (n > 0) mudaOp({ tam: n }); }} /></Campo>}
        {modo === 'n' && <Campo rotulo="Quantos"><Numero valor={op.n} dado="n" rotulo="Número de compartimentos" aoMudar={(n) => { if (n >= 1) mudaOp({ n: Math.min(200, Math.round(n)) }); }} /></Campo>}
        {modo !== 'cat' && <><Campo rotulo="Juntar acima de"><Numero valor={op.alto} dado="alto" dica="não juntar" rotulo="Juntar acima de" aoMudar={(n) => mudaOp({ alto: n })} /></Campo><Campo rotulo="Juntar até"><Numero valor={op.baixo} dado="baixo" dica="não juntar" rotulo="Juntar até" aoMudar={(n) => mudaOp({ baixo: n })} /></Campo></>}
      </>}
      {tipo === 'boxWhisker' && <>
        {marca('Marca da média (X)', op.media !== false, (v) => mudaOp({ media: v ? undefined : false }), 'media')}{marca('Linha ligando as médias', op.linhaMedia, (v) => mudaOp({ linhaMedia: v || undefined }), 'linhaMedia')}
        {marca('Pontos fora da curva', op.fora !== false, (v) => mudaOp({ fora: v ? undefined : false }), 'fora')}{marca('Todos os outros pontos', op.pontos, (v) => mudaOp({ pontos: v || undefined }), 'pontos')}
        <Campo rotulo="Quartil"><Seg rotulo="Cálculo do quartil" dado="cx-quartil" valor={op.quartil || 'exclusive'} opcoes={[['exclusive', 'Mediana exclusiva'], ['inclusive', 'Mediana inclusiva']]} aoMudar={(v) => mudaOp({ quartil: v === 'inclusive' ? v : undefined })} /></Campo>
      </>}
    </section>);
  return (
    <Janela titulo={inicial ? 'Formatar gráfico' : 'Inserir gráfico'} icone="grafico" subtitulo={NOME[tipo] + (inicial && !inicial.cx.feito ? ' · veio do Excel: o que você não mexer continua igual' : '')} aoFechar={aoFechar} classe={'gr-jan ge-jan cx-jan' + (insercao ? ' ge-ins' : lado ? ' ge-lado' : '')} rodape={(
      <><span style={{ flex: 1 }} /><button type="button" className="btn sm" data-cx-cancelar onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-cx-aplicar data-foco onClick={aplicar}>{inicial ? 'Salvar' : 'Inserir'}</button></>
    )}>
      {insercao ? <div className="janela-c ge-corpo ge-corpo-ins" ref={corpo}><div className="ge-col">{previa}</div><div className="ge-col">{tipos}{dados}</div><div className="ge-col">{opcoes}</div></div>
        : <div className="janela-c ge-corpo cx-corpo" ref={corpo}>{previa}{dados}{opcoes}{tipos}</div>}
    </Janela>
  );
}
