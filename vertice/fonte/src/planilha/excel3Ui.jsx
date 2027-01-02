/* Vértice Docs v0.6.231 — Planilha: as janelas da "Excel, parte 3": Minigráficos, Consolidar e o painel da Janela de Inspeção. */
import { useMemo, useState } from 'react'; import { CampoCel } from './CampoCel.jsx';
import { Icone, Janela } from '../ui/comum.jsx';
import * as M from './minigraficos.js';
import { FUNCOES_CONS, consolidar, cobertas } from './consolidar.js';
import { gravarGrupo, inspecoes, comInspecao, semInspecao } from './excel3.js';
import { Lote } from './operacoes.js';
import { textoCelula } from './grade.js';
import { chave, lerChave, lerEndereco, normalFaixa, nomeAbaNaFormula, textoFaixa } from './ref.js';
import { paraMostrar } from './formula.js';
import './excel3.css';

const IC_MINI = { linha: 'n:miniLinha', coluna: 'n:miniColuna', ganho: 'n:miniGanho' };
const EXEMPLO = [4, 7, 5, 9, -3, 2, 8, 6];

/** Criar ou mudar: grupo = os minigráficos que já existem (feitos juntos). */
export function JanelaMini({ x, grupo, op: op0, lugares, dados: d0, onde: o0, aoFechar }) {
  const { c, abaId, aba, motor, mudar } = x;
  const [op, setOp] = useState(() => ({ ...M.MINI_NOVO, ...M.soOpcoes(op0) }));
  const [dados, setDados] = useState(d0), [onde, setOnde] = useState(o0), [erro, setErro] = useState('');
  const varios = grupo && lugares.length > 1, por = (m) => { setOp((v) => ({ ...v, ...m })); setErro(''); };
  const par = useMemo(() => (varios ? null : M.parear(c, abaId, dados, onde)), [c, abaId, dados, onde, varios]);
  const previa = useMemo(() => {
    if (varios) return M.valoresDoMini(motor, c, abaId, aba.mini[lugares[0]]);
    if (par && par.pares) { const v = M.valoresDoMini(motor, c, abaId, { r: par.pares[0][1], a: par.a }); if (v.some((n) => n != null)) return v; }
    return EXEMPLO;
  }, [par, varios]); // eslint-disable-line react-hooks/exhaustive-deps
  const aplicar = () => {
    if (varios) { gravarGrupo(x, grupo, semVazio(op), 'Mudar os minigráficos'); aoFechar(); return; }
    if (par.erro) { setErro(par.erro); return; }
    mudar({ [`conteudo.abas.${abaId}.mini`]: M.comMinis(aba, par.pares, par.a, op, grupo) }, grupo ? 'Mudar o minigráfico' : par.pares.length > 1 ? `Inserir ${par.pares.length} minigráficos` : 'Inserir minigráfico');
    aoFechar();
  };
  const semVazio = (o) => ({ ...Object.fromEntries(['eixo', 'mesma', ...M.PONTOS_MINI.map((p) => p[0])].map((k) => [k, undefined])), ...o });
  const excluir = () => { mudar({ [`conteudo.abas.${abaId}.mini`]: M.semMinis(aba, (_, m) => m.g === grupo).mapa }, lugares.length > 1 ? 'Excluir os minigráficos' : 'Excluir o minigráfico'); aoFechar(); };
  const cor = (k, nome) => <label key={k} className="mn-cor"><input type="color" value={op[k]} data-mini-cor={k} aria-label={'Cor: ' + nome} onChange={(e) => por({ [k]: e.target.value })} /><span>{nome}</span></label>;
  return (
    <Janela titulo={grupo ? (varios ? 'Minigráficos' : 'Minigráfico') : 'Criar Minigráficos'} icone={IC_MINI[op.t]} subtitulo={varios ? `${lugares.length} juntos: ${lugares[0]} a ${lugares[lugares.length - 1]}` : ''} aoFechar={aoFechar} classe="rg-jan pl-jmini"
      acoes={grupo ? <button type="button" className="iconbtn rg-lixeira" data-mini-excluir aria-label={varios ? 'Excluir estes minigráficos' : 'Excluir este minigráfico'} title="Excluir" onClick={excluir}><Icone n="lixeira" /></button> : null}
      rodape={<><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-mini-ok onClick={aplicar}>OK</button></>}>
      <div className="janela-c rg-corpo">
        <div className="mn-topo">
          <div className="mn-tipos" role="radiogroup" aria-label="Tipo">
            {M.TIPOS_MINI.map(([t, nome]) => <button key={t} type="button" role="radio" aria-checked={op.t === t} className={'mn-tipo' + (op.t === t ? ' on' : '')} data-mini-tipo={t} onClick={() => por({ t })}><Icone n={IC_MINI[t]} /><span>{nome}</span></button>)}
          </div>
          <div className="mn-previa" aria-label="Como vai ficar" data-mini-previa dangerouslySetInnerHTML={{ __html: M.svgDoMini({ m: op, v: previa }, 150, 44) }} />
        </div>
        {!varios && <div className="mn-dois">
          <label className="campo-t">Células dos dados<CampoCel op={{ outra: 1 }} nomeDoCampo="Células dos dados" value={dados} data-mini-dados data-foco={d0 ? undefined : ''} placeholder="B2:F6" spellCheck={false} onChange={(e) => { setDados(e.target.value); setErro(''); }} /></label>
          <label className="campo-t">Onde colocar<CampoCel op={{}} nomeDoCampo="Onde colocar" value={onde} data-mini-onde placeholder="G2:G6" spellCheck={false} onChange={(e) => { setOnde(e.target.value); setErro(''); }} /></label>
        </div>}
        <section className="rg-cartao"><span className="rg-cab">Mostrar</span>
          <div className="mn-ops">
            {M.PONTOS_MINI.filter(([k]) => k !== 'marca' || op.t === 'linha').map(([k, nome]) => <label key={k} className="dd-col"><input type="checkbox" data-mini-op={k} checked={!!op[k]} onChange={(e) => por({ [k]: e.target.checked ? 1 : undefined })} /><span>{nome}</span></label>)}
            <label className="dd-col"><input type="checkbox" data-mini-op="eixo" checked={!!op.eixo} onChange={(e) => por({ eixo: e.target.checked ? 1 : undefined })} /><span>Eixo no zero</span></label>
            <label className="dd-col"><input type="checkbox" data-mini-op="mesma" checked={!!op.mesma} onChange={(e) => por({ mesma: e.target.checked ? 1 : undefined })} /><span>Mesma escala para todos</span></label>
          </div>
        </section>
        <div className="mn-cores">{cor('cor', op.t === 'linha' ? 'Linha' : 'Colunas')}{cor('dest', 'Pontos marcados')}{cor('neg', 'Negativos')}</div>
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}

/** Dados › Consolidar. As áreas sugeridas: a lista de cada aba que tem os mesmos títulos. */
export function JanelaConsolidar({ x, destino, aoFechar }) {
  const { c, abaId, aba, motor, mudar, cx } = x;
  const [fn, setFn] = useState('soma'), [areas, setAreas] = useState([]), [nova, setNova] = useState('');
  const [cima, setCima] = useState(true), [esq, setEsq] = useState(true), [vinculo, setVinculo] = useState(false), [erro, setErro] = useState('');
  const [onde, setOnde] = useState(chave(destino.l, destino.c));
  const nomeDe = (a) => (a.aba === abaId ? '' : nomeAbaNaFormula(c.abas[a.aba].nome) + '!') + textoFaixa(a.f);
  const sugestoes = useMemo(() => c.ordem.filter((id) => !c.abas[id].oculta && !c.abas[id].painel && !c.abas[id].din).map((id) => { const u = usadaDe(c.abas[id]); return u && (u.l2 > u.l1 || u.c2 > u.c1) ? { aba: id, f: u } : null; }).filter((a) => a && !(a.aba === abaId && destino.l <= a.f.l2 && destino.c <= a.f.c2 && c.ordem.length > 1)), [c, abaId]); // eslint-disable-line react-hooks/exhaustive-deps
  const tem = (a) => areas.some((b) => nomeDe(b) === nomeDe(a));
  const por = (a) => { setErro(''); if (!tem(a)) setAreas((l) => [...l, a]); };
  const adicionar = () => { if (!nova.trim()) return; const r = M.lerDados(c, abaId, nova); if (r.erro) { setErro(r.erro); return; } por({ aba: r.a || abaId, f: r.f }); setNova(''); };
  const aplicar = () => {
    let lista = areas;
    if (nova.trim()) { const r = M.lerDados(c, abaId, nova); if (r.erro) { setErro(r.erro); return; } lista = [...areas, { aba: r.a || abaId, f: r.f }]; }
    const o = lerEndereco(onde.trim().toUpperCase()); if (!o || o.aba) { setErro('Diga a célula onde o resultado começa, por exemplo H1.'); return; }
    const r = consolidar(c, abaId, lista, { fn, cima, esq, vinculo }, (a, l, k) => { const v = motor.valor(a, l, k); return v && typeof v === 'object' ? null : v; }, (a, l, k) => textoCelula(motor, c, a, l, k).t);
    if (r.erro) { setErro(r.erro); return; }
    if (lista.some((a) => a.aba === abaId && !(o.l1 > a.f.l2 || o.l1 + r.nl - 1 < a.f.l1 || o.c1 > a.f.c2 || o.c1 + r.nc - 1 < a.f.c1))) { setErro('O resultado cobriria uma das áreas. Escolha outra célula para começar.'); return; }
    const gravar = () => {
      const lote = new Lote(c), bloco = lista[0], s = (l, k) => { const y = c.abas[bloco.aba].cel[chave(l, k)]; return y && y.s ? { s: y.s } : {}; };
      r.linhas.forEach((ln, i) => ln.forEach((q, j) => {
        const est = s(Math.min(bloco.f.l2, bloco.f.l1 + i), Math.min(bloco.f.c2, bloco.f.c1 + j));
        lote.por(abaId, chave(o.l1 + i, o.c1 + j), !q ? undefined : q.f != null ? { f: q.f, ...est } : { v: q.t != null ? q.t : q.v, ...est });
      }));
      if (!mudar(lote.mudancas(), 'Consolidar')) return;
      cx.avisar(`${lista.length} área${lista.length > 1 ? 's consolidadas' : ' consolidada'} em ${textoFaixa({ l1: o.l1, l2: o.l1 + r.nl - 1, c1: o.c1, c2: o.c1 + r.nc - 1 })}. Ctrl+Z desfaz.`, { ic: 'n:consolidar' });
    };
    const n = cobertas(aba, o.l1, o.c1, r.nl, r.nc); aoFechar();
    if (n) setTimeout(() => cx.perguntar({ titulo: 'Substituir o que está ali?', texto: `O resultado cobre ${n} célula${n > 1 ? 's preenchidas' : ' preenchida'}. Dá para desfazer com Ctrl+Z.`, confirmar: 'Substituir', aoConfirmar: gravar }), 0); else gravar();
  };
  return (
    <Janela titulo="Consolidar" icone="n:consolidar" aoFechar={aoFechar} classe="rg-jan pl-jcons" rodape={<><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-cons-ok disabled={!areas.length && !nova.trim()} onClick={aplicar}>OK</button></>}>
      <div className="janela-c rg-corpo">
        <div className="mn-dois">
          <label className="campo-t">Função<select value={fn} data-cons-fn onChange={(e) => setFn(e.target.value)}>{FUNCOES_CONS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          <label className="campo-t">Começar em<CampoCel op={{ uma: 1 }} nomeDoCampo="Começar em" value={onde} data-cons-onde spellCheck={false} onChange={(e) => { setOnde(e.target.value); setErro(''); }} /></label>
        </div>
        <section className="rg-cartao"><span className="rg-cab">Áreas</span>
          <div className="cs-nova"><CampoCel op={{ outra: 1 }} nomeDoCampo="Área" value={nova} data-cons-nova aria-label="Área para adicionar" placeholder="Plan2!A1:D20" spellCheck={false} onChange={(e) => { setNova(e.target.value); setErro(''); }} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); adicionar(); } }} /><button type="button" className="btn sm" data-cons-add disabled={!nova.trim()} onClick={adicionar}>Adicionar</button></div>
          {areas.length > 0 && <ul className="cs-lista" data-cons-lista>{areas.map((a, i) => <li key={nomeDe(a)}><span>{nomeDe(a)}</span><button type="button" className="iconbtn" aria-label={'Tirar ' + nomeDe(a)} title="Tirar" onClick={() => setAreas((l) => l.filter((_, k) => k !== i))}><Icone n="x" /></button></li>)}</ul>}
          {sugestoes.some((a) => !tem(a)) && <div className="cs-sug"><span className="rg-cab">Achadas nas abas</span><div className="chips">{sugestoes.filter((a) => !tem(a)).slice(0, 12).map((a) => <button key={nomeDe(a)} type="button" className="btn sm" data-cons-sug={a.aba} onClick={() => por(a)}><Icone n="inserir" />{nomeDe(a)}</button>)}</div></div>}
        </section>
        <section className="rg-cartao"><span className="rg-cab">Usar os rótulos</span>
          <div className="mn-ops"><label className="dd-col"><input type="checkbox" data-cons-cima checked={cima} onChange={(e) => setCima(e.target.checked)} /><span>Da linha de cima</span></label>
            <label className="dd-col"><input type="checkbox" data-cons-esq checked={esq} onChange={(e) => setEsq(e.target.checked)} /><span>Da coluna da esquerda</span></label></div>
          <label className="dd-col"><input type="checkbox" data-cons-vinculo checked={vinculo} onChange={(e) => setVinculo(e.target.checked)} /><span>Criar vínculos (fórmulas que acompanham os dados)</span></label>
        </section>
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}
/** O retângulo com dados da aba (o primeiro bloco, a partir da primeira célula preenchida). */
function usadaDe(aba) {
  let f = null;
  for (const k of Object.keys(aba.cel)) { const x = aba.cel[k]; if (!x || (x.f == null && (x.v == null || x.v === ''))) continue; const p = lerChave(k); if (!p) continue; f = f ? { l1: Math.min(f.l1, p.l), l2: Math.max(f.l2, p.l), c1: Math.min(f.c1, p.c), c2: Math.max(f.c2, p.c) } : { l1: p.l, l2: p.l, c1: p.c, c2: p.c }; }
  return f;
}

/** Fórmulas › Janela de Inspeção: fica por cima da planilha e segue aberta ao trocar de aba. */
export function PainelInspecao({ c, abaId, motor, faixas, mudar, somenteLeitura, irPara, aoFechar }) {
  const lista = inspecoes(c), sel = faixas.map(normalFaixa), n = sel.reduce((s, f) => s + (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1), 0);
  const nomes = Object.values(c.nomes || {}).filter((q) => q && q.n && q.ref), nomeDe = (id, k) => { const q = nomes.find((y) => { const e = lerEndereco(String(y.ref).replace(/\$/g, '')); return e && e.aba && e.aba.toLowerCase() === c.abas[id].nome.toLowerCase() && chave(e.l1, e.c1) === k && e.l1 === e.l2 && e.c1 === e.c2; }); return q ? q.n : ''; };
  const adicionar = () => mudar({ [`conteudo.abas.${abaId}.insp`]: comInspecao(c, abaId, sel) }, 'Adicionar Inspeção');
  return (
    <div className="qd-assist card pl-problemas pl-insp" role="dialog" aria-label="Janela de Inspeção" data-insp onPointerDown={(ev) => ev.stopPropagation()} onKeyDown={(ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); aoFechar(); } }}>
      <header><b>Janela de Inspeção</b><span className="pl-insp-b">{!somenteLeitura && <button type="button" className="btn sm" data-insp-add disabled={n > 100} title={n > 100 ? 'Escolha até 100 células' : 'Adiciona as células escolhidas'} onClick={adicionar}><Icone n="inserir" />Adicionar</button>}<button type="button" className="rbi" title="Fechar" aria-label="Fechar a Janela de Inspeção" onClick={aoFechar}><Icone n="x" /></button></span></header>
      {!lista.length ? <p className="pl-insp-v">Escolha uma célula e clique em Adicionar: o valor dela fica à vista aqui, mesmo em outra aba.</p> : (
        <ul data-insp-lista>
          {lista.map(({ id, k }) => { const p = lerChave(k), f = motor.formula(id, p.l, p.c), t = textoCelula(motor, c, id, p.l, p.c).t, nome = nomeDe(id, k); return (
            <li key={id + k} data-insp-it={k}>
              <button type="button" className="pl-insp-ir" title="Ir para a célula" onClick={() => irPara({ abaId: id, l: p.l, c: p.c })}>
                <span className="pl-insp-o"><b>{k}</b><span>{c.abas[id].nome}{nome ? ' · ' + nome : ''}</span></span>
                <span className="pl-insp-t" data-insp-valor>{t === '' ? '(vazia)' : t}</span>
                {f && <code>={mostra(f.f)}</code>}
              </button>
              {!somenteLeitura && <button type="button" className="iconbtn" aria-label={'Tirar ' + k} title="Tirar" data-insp-tirar={k} onClick={() => mudar({ [`conteudo.abas.${id}.insp`]: semInspecao(c, id, k) }, 'Excluir Inspeção')}><Icone n="x" /></button>}
            </li>); })}
        </ul>
      )}
    </div>
  );
}
const mostra = (f) => { try { return paraMostrar(f); } catch { return f; } };

/* v0.6.258: Opções > Fórmulas > Habilitar cálculo iterativo, do Excel */
export function JanelaIterativo({ x, aoFechar }) {
  const it = x.c.iter, [liga, setLiga] = useState(!!it), [n, setN] = useState(String(it ? it.n : 100)), [d, setD] = useState(String(it ? it.d : 0.001).replace('.', ','));
  const nn = Number(n), dn = Number(d.replace(',', '.')), erro = !liga ? '' : !(Number.isInteger(nn) && nn >= 1 && nn <= 32767) ? 'O número de vezes vai de 1 a 32767.' : !(d.trim() !== '' && dn >= 0) ? 'A diferença é um número a partir de 0.' : '';
  const ok = () => { if (erro) return; aoFechar(); const novo = liga ? { n: nn, d: dn } : undefined; if (JSON.stringify(novo) !== JSON.stringify(it)) x.mudar({ 'conteudo.iter': novo }, liga ? 'Ligar o cálculo iterativo' : 'Desligar o cálculo iterativo'); };
  return (
    <Janela titulo="Cálculo Iterativo" icone="n:iterativo" subtitulo="Para contas que dependem delas mesmas" aoFechar={aoFechar} classe="rg-jan" rodape={<><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-foco data-iter-ok disabled={!!erro} onClick={ok}>OK</button></>}>
      <div className="janela-c rg-corpo">
        <section className="rg-cartao">
          <label className="dd-col"><input type="checkbox" data-iter-liga checked={liga} onChange={(e) => setLiga(e.target.checked)} /><span>Habilitar cálculo iterativo</span></label>
          <label className="rg-campo it-campo"><span>Número máximo de vezes</span><input type="text" inputMode="numeric" data-iter-n disabled={!liga} value={n} onChange={(e) => setN(e.target.value)} style={{ width: 90 }} /></label>
          <label className="rg-campo it-campo"><span>Parar quando mudar menos que</span><input type="text" inputMode="decimal" data-iter-d disabled={!liga} value={d} onChange={(e) => setD(e.target.value)} style={{ width: 90 }} /></label>
          {erro && <p className="rg-erro" role="alert">{erro}</p>}
        </section>
        <p className="rg-dica">Desligado, a conta circular fica em 0 e o Vértice avisa. Ligado, ela é refeita até o resultado parar de mudar.</p>
      </div>
    </Janela>
  );
}
