/* Vértice Docs v0.6.331 — Planilha: as janelas da "Excel, parte 4": Filtro Avançado e Análise de Dados (carregadas só quando abrem). */
import { useMemo, useState } from 'react'; import { CampoCel } from './CampoCel.jsx';
import { Icone, Janela } from '../ui/comum.jsx';
import * as FA from './filtroAvancado.js';
import * as AD from './analiseDados.js';
import * as T from './temaPlanilha.js';
import * as OG from './organizar.js';
import { lerCelula } from './hipoteses.js';
import { letraCol, textoFaixa } from './ref.js';
import { lerNumeroPt } from './valores.js';
import './excel3.css'; import './hipoteses.css'; import './excel4.css';

const Rod = ({ aoFechar, ok, rotulo, pode = true, dado, esq }) => <>{esq}<span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" {...{ [dado]: true }} disabled={!pode} onClick={ok}>{rotulo}</button></>;
const plural = (n, um, varios) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;
const Campo = ({ nome, v, por, dado, ...r }) => <label className="campo-t">{nome}<CampoCel nomeDoCampo={nome} op={{ outra: 1, ...(/-dest$/.test(dado) ? { uma: 1 } : {}) }} value={v} spellCheck={false} autoComplete="off" {...{ [dado]: true }} onChange={(e) => por(e.target.value)} {...r} /></label>;
const Seg = ({ nome, v, por, ops, dado }) => <span className="rg-seg x4-seg" role="group" aria-label={nome}>{ops.map(([k, t]) => <button key={k} type="button" aria-pressed={v === k} {...{ [dado]: k }} onClick={() => por(k)}>{t}</button>)}</span>;

/* ---------- Filtro Avançado ---------- */
export function JanelaFiltroAvancado({ x, lista: l0, crit: c0, aoFechar }) {
  const { c, abaId, mudar, cx, trocarAba } = x, [modo, setModo] = useState('aqui'), [lista, setLista] = useState(l0), [crit, setCrit] = useState(c0), [dest, setDest] = useState(''), [unicos, setUnicos] = useState(false);
  const r = useMemo(() => { const a = FA.lerArea(c, abaId, lista); if (a.erro) return a; let b = null; if (crit.trim()) { b = FA.lerArea(c, abaId, crit); if (b.erro) return b; } const q = FA.filtrarAvancado(x, { lista: a, crit: b, unicos }); return q.erro ? q : { a, ...q }; }, [c, abaId, lista, crit, unicos]); // eslint-disable-line react-hooks/exhaustive-deps
  const [erro, setErro] = useState(''), limpa = (f) => (v) => { setErro(''); f(v); };
  const aplicar = () => {
    if (r.erro) return;
    if (modo === 'aqui') { if (mudar(FA.mudancasNoLugar(c, r.a, r.linhas), 'Filtro Avançado')) cx.avisar(`${r.linhas.length.toLocaleString('pt-BR')} de ${plural(r.total, 'linha', 'linhas')}. Dados, Limpar mostra tudo de novo.`, { ic: 'n:filtroAvancado' }); aoFechar(); return; }
    const d = FA.lerArea(c, abaId, dest); if (!dest.trim() || d.erro) { setErro(dest.trim() ? d.erro : 'Diga a célula onde o resultado começa, por exemplo H1.'); return; }
    const q = FA.copiarAvancado(x, r.a, r.linhas, d); if (q.erro) { setErro(q.erro); return; }
    const ir = () => { if (mudar(q.lote.mudancas(), 'Filtro Avançado')) { if (q.abaId !== abaId) setTimeout(() => trocarAba(q.abaId), 0); cx.avisar(`${plural(r.linhas.length, 'linha copiada', 'linhas copiadas')} para ${textoFaixa(q.area)}.`, { ic: 'n:filtroAvancado' }); } };
    aoFechar(); if (q.cheias) setTimeout(() => cx.perguntar({ titulo: 'Substituir o que está ali?', texto: `O resultado vai para ${textoFaixa(q.area)}, onde já há ${plural(q.cheias, 'célula preenchida', 'células preenchidas')}.`, confirmar: 'Substituir', aoConfirmar: ir }), 0); else ir();
  };
  return (
    <Janela titulo="Filtro Avançado" icone="n:filtroAvancado" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<Rod aoFechar={aoFechar} ok={aplicar} pode={!r.erro} dado="data-fa-ok" rotulo={modo === 'aqui' ? 'Filtrar' : 'Copiar'} />}>
      <div className="janela-c rg-corpo">
        <Seg nome="O que fazer" v={modo} por={limpa(setModo)} dado="data-fa-modo" ops={[['aqui', 'Filtrar no local'], ['copia', 'Copiar para outro local']]} />
        <Campo nome="Intervalo da lista (com os títulos)" v={lista} por={limpa(setLista)} dado="data-fa-lista" placeholder="A6:F40" />
        <Campo nome="Intervalo de critérios (com os títulos)" v={crit} por={limpa(setCrit)} dado="data-fa-crit" data-foco="" autoFocus placeholder="A1:F3" />
        {modo === 'copia' && <Campo nome="Copiar para" v={dest} por={limpa(setDest)} dado="data-fa-dest" placeholder="H1 ou Resultado!A1" />}
        <label className="dd-cab"><input type="checkbox" data-fa-unicos checked={unicos} onChange={(e) => setUnicos(e.target.checked)} /><span>Somente registros exclusivos (sem repetir)</span></label>
        {!r.erro && <p className="dd-previa" role="status" data-fa-previa>{r.linhas.length === r.total && !crit.trim() && !unicos ? 'Diga os critérios, ou marque os registros exclusivos.' : `${r.linhas.length.toLocaleString('pt-BR')} de ${plural(r.total, 'linha atende', 'linhas atendem')}.`}</p>}
        {(r.erro || erro) && <p className="rg-erro" role="alert">{r.erro || erro}</p>}
        <details className="hp-mais"><summary>Como escrever os critérios</summary><ul className="x4-lis"><li>Copie os títulos da lista e, embaixo, escreva o que procurar: <b>{'>=10'}</b>, <b>Mamão</b>, <b>*doce*</b>.</li><li>Na mesma linha, as condições valem juntas. Em linhas diferentes, basta uma delas.</li><li>Texto vale como "começa com". Para o texto exato, escreva <b>{'="=Mamão"'}</b>.</li></ul></details>
      </div>
    </Janela>
  );
}

/* ---------- Análise de Dados ---------- */
const lerN = (t) => { const s = String(t).trim(); return s === '' ? null : lerNumeroPt(s.replace(/%$/, '')); };
export function JanelaAnalise({ x, area, f, aoFechar }) {
  const { c, abaId, motor, mudar, cx, trocarAba, trata } = x, [id, setId] = useState('anova1'), F = AD.ferramenta(id), [val, setVal] = useState({}), [onde, setOnde] = useState('nova'), [dest, setDest] = useState(''), [erro, setErro] = useState('');
  const col = (k) => textoFaixa({ ...f, c1: k, c2: k }), sug = (k) => { if (!area) return ''; if (['ent'].includes(k)) return ['suave', 'movel', 'fourier'].includes(id) ? col(x.ativa.c >= f.c1 && x.ativa.c <= f.c2 ? x.ativa.c : f.c2) : area; if (k === 'v1' || k === 'y') return col(k === 'y' ? f.c2 : Math.max(f.c1, f.c2 - 1)); if (k === 'v2') return col(f.c2); if (k === 'x' && f.c2 > f.c1) return textoFaixa({ ...f, c2: f.c2 - 1 }); return ''; };
  const v = (q) => (val[id + q[0]] !== undefined ? val[id + q[0]] : q[1] === 'a' ? sug(q[0]) : (q[0] === 'p1' || q[0] === 'p2') ? ((AD.PARAMETROS[dist] || [])[q[0] === 'p1' ? 0 : 1] || [])[1] || '' : q[3] ?? ''), por = (q) => (n) => { setErro(''); setVal((a) => ({ ...a, [id + q[0]]: n, ...(q[0] === 'dist' ? { [id + 'p1']: undefined, [id + 'p2']: undefined } : {}) })); };
  const dist = val.aleatoriodist || 'normal', visto = (q) => (q[0] !== 'p1' && q[0] !== 'p2') || !!(AD.PARAMETROS[dist] || [])[q[0] === 'p1' ? 0 : 1], rot = (q) => ((q[0] === 'p1' || q[0] === 'p2') ? AD.PARAMETROS[dist][q[0] === 'p1' ? 0 : 1][0] : q[2]);
  const criar = () => {
    if (F.cmd) { aoFechar(); setTimeout(() => trata(F.cmd), 0); return; } const q = {};
    for (const k of F.campos) { if (!visto(k)) continue; const t = v(k); if (k[1] === 'a') { if (!String(t).trim() && k[0] === 'bloco') continue; const a = FA.lerArea(c, abaId, t); if (a.erro) { setErro(`${k[2]}: ${a.erro}`); return; } q[k[0]] = a; } else if (k[1] === 'n') { const n = lerN(t); if (n == null && k[0] !== 'semente') { setErro(`${rot(k)}: escreva um número.`); return; } q[k[0]] = n; } else q[k[0]] = t; }
    let d = null; if (onde === 'aqui') { d = lerCelula(c, abaId, dest); if (d.erro) { setErro('Diga a célula onde o resultado começa, por exemplo H1.'); return; } }
    const r = AD.analisar({ c, motor }, id, q); if (r.erro) { setErro(r.erro); return; } const g = AD.gravarAnalise(c, abaId, r, d); if (g.erro) { setErro(g.erro); return; }
    const ir = () => { if (mudar(g.mud, F.nome)) { if (g.id !== abaId) setTimeout(() => trocarAba(g.id), 0); cx.avisar(d ? `Resultado em ${textoFaixa(g.area)}.` : `Resultado na aba "${g.nome}".`, { ic: 'n:analiseDados' }); } }; aoFechar();
    if (g.cheias) setTimeout(() => cx.perguntar({ titulo: 'Substituir o que está ali?', texto: `O resultado vai para ${textoFaixa(g.area)}, onde já há ${plural(g.cheias, 'célula preenchida', 'células preenchidas')}.`, confirmar: 'Substituir', aoConfirmar: ir }), 0); else ir();
  };
  const ligado = F.campos && !['fourier', 'ordem', 'aleatorio'].includes(id);
  return (
    <Janela titulo="Análise de Dados" icone="n:analiseDados" aoFechar={aoFechar} classe="rg-jan x4-analise" rodape={<Rod aoFechar={aoFechar} ok={criar} dado="data-an-ok" rotulo={F.cmd ? 'Abrir' : 'Calcular'} />}>
      <div className="janela-c x4-duas">
        <div className="x4-lista" role="listbox" aria-label="Ferramentas de análise" tabIndex={0} data-foco onKeyDown={(e) => { const i = AD.FERRAMENTAS.findIndex((t) => t.id === id), n = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? AD.FERRAMENTAS.length - 1 : -9; if (n === -9) return; e.preventDefault(); const t = AD.FERRAMENTAS[Math.max(0, Math.min(AD.FERRAMENTAS.length - 1, n))]; setErro(''); setId(t.id); const b = e.currentTarget.querySelector(`[data-an-tipo="${t.id}"]`); if (b) b.scrollIntoView({ block: 'nearest' }); }}>
          {AD.FERRAMENTAS.map((t) => <div key={t.id} role="option" aria-selected={t.id === id} className={'x4-op' + (t.id === id ? ' on' : '')} data-an-tipo={t.id} onClick={() => { setErro(''); setId(t.id); }}>{t.nome}</div>)}
        </div>
        <label className="campo-t x4-so-cel">Ferramenta<select value={id} onChange={(e) => { setErro(''); setId(e.target.value); }} data-an-escolha>{AD.FERRAMENTAS.map((t) => <option key={t.id} value={t.id}>{t.nome}</option>)}</select></label>
        <div className="x4-form">
          <p className="x4-oque">{F.oque}</p>
          {F.campos && <div className="x4-campos">{F.campos.filter(visto).map((q) => (q[1] === 's' ? <label key={q[0]} className="dd-cab x4-larga"><input type="checkbox" data-an-campo={q[0]} checked={!!v(q)} onChange={(e) => por(q)(e.target.checked)} /><span>{q[2]}</span></label> : q[1] === 'e' ? <label key={q[0]} className="campo-t">{q[2]}<select value={v(q)} data-an-campo={q[0]} onChange={(e) => por(q)(e.target.value)}>{q[4].map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label> : <label key={q[0]} className={'campo-t' + (q[1] === 'a' ? ' x4-larga' : '')}>{rot(q)}{q[1] === 'a' ? <CampoCel nomeDoCampo={q[2]} op={{ outra: 1 }} value={v(q)} data-an-campo={q[0]} spellCheck={false} autoComplete="off" inputMode={q[1] === 'n' ? 'decimal' : undefined} placeholder={q[1] === 'a' ? 'A1:B20' : ''} onChange={(e) => por(q)(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); criar(); } }} /> : <input value={v(q)} data-an-campo={q[0]} spellCheck={false} autoComplete="off" inputMode={q[1] === 'n' ? 'decimal' : undefined} placeholder={q[1] === 'a' ? 'A1:B20' : ''} onChange={(e) => por(q)(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); criar(); } }} />}</label>))}</div>}
          {F.campos && <div className="x4-saida"><Seg nome="Onde pôr o resultado" v={onde} por={(k) => { setErro(''); setOnde(k); }} dado="data-an-onde" ops={[['nova', 'Numa aba nova'], ['aqui', 'Nesta aba']]} />{onde === 'aqui' && <Campo nome="A partir de" v={dest} por={(t) => { setErro(''); setDest(t); }} dado="data-an-dest" placeholder={letraCol((f ? f.c2 : 5) + 2) + '1'} />}</div>}
          {ligado && <p className="dd-dica">As contas ficam ligadas aos dados: mudou um número, o resultado acompanha.</p>}
          {erro && <p className="rg-erro" role="alert">{erro}</p>}
        </div>
      </div>
    </Janela>
  );
}
void Icone;

/* ---------- Novo Estilo de Célula (v0.6.333) ---------- */
const PARTES = [['num', 'Número', ['nf']], ['ali', 'Alinhamento', ['al', 'av', 'alx', 'avx', 'ind', 'rot', 'qb', 'enc']], ['fon', 'Fonte', ['fonte', 'tam', 'b', 'i', 'u', 'st', 'cor']], ['bor', 'Borda', ['bd', 'bdc', 'bdcs', 'bdt']], ['pre', 'Preenchimento', ['fundo', 'fx']], ['pro', 'Proteção', ['lib']]];
const resumo = (k, e) => (k === 'num' ? e.nf || 'Geral' : k === 'ali' ? [{ e: 'à esquerda', c: 'centralizado', d: 'à direita' }[e.al] || 'padrão', e.qb ? 'com quebra' : ''].filter(Boolean).join(', ') : k === 'fon' ? [e.fonte || 'Padrão', (e.tam || 11) + ' pt', e.b ? 'negrito' : '', e.i ? 'itálico' : ''].filter(Boolean).join(', ') : k === 'bor' ? (e.bd && Object.values(e.bd).some(Boolean) ? 'com borda' : 'sem borda') : k === 'pre' ? (e.fundo ? 'com cor' : 'sem cor') : e.lib ? 'liberada' : 'bloqueada');
export function JanelaNovoEstilo({ x, e, aoFechar }) {
  const feitos = x.c.estCel || [], [lista, setLista] = useState(feitos), [nome, setNome] = useState(() => { let n = 1; while (feitos.some((q) => q.nome === 'Estilo ' + n)) n++; return 'Estilo ' + n; }), [com, setCom] = useState(() => Object.fromEntries(PARTES.map(([k]) => [k, true])));
  const t = nome.trim(), igual = lista.some((q) => q.nome.toLowerCase() === t.toLowerCase()), novo = useMemo(() => { const o = {}; for (const [k, , cs] of PARTES) if (com[k]) for (const q of cs) if (e[q] !== undefined) o[q] = e[q]; return o; }, [com, e]);
  const erro = !t ? 'Dê um nome para o estilo.' : t.length > 60 ? 'Use até 60 letras no nome.' : igual ? 'Já existe um estilo com este nome.' : lista.length >= 60 ? 'Cabem até 60 estilos.' : '';
  const gravar = (l, rot, aviso) => { if (x.mudar({ 'conteudo.estCel': l.length ? l : undefined }, rot)) x.cx.avisar(aviso, { ic: 'n:novoEstiloCel' }); aoFechar(); };
  return (
    <Janela titulo="Novo Estilo de Célula" icone="n:novoEstiloCel" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<Rod aoFechar={aoFechar} ok={() => gravar([...lista, { nome: t, e: novo }], 'Novo estilo de célula', `Estilo "${t}" guardado. Ele fica em Página Inicial, Estilos de Célula.`)} pode={!erro} dado="data-ne-ok" rotulo="Criar" />}>
      <div className="janela-c rg-corpo">
        <Campo nome="Nome do estilo" v={nome} por={setNome} dado="data-ne-nome" data-foco="" autoFocus maxLength={60} />
        <div className="x4-amostra" style={{ background: novo.fundo || '#ffffff', color: novo.cor || '#1f1f1f', fontWeight: novo.b ? 700 : 400, fontStyle: novo.i ? 'italic' : 'normal', textDecoration: novo.u ? 'underline' : 'none', fontSize: Math.min(28, novo.tam || 11) + 'pt', textAlign: { c: 'center', d: 'right' }[novo.al] || 'left', border: novo.bd && Object.values(novo.bd).some(Boolean) ? `1px solid ${novo.bdc || '#000000'}` : undefined }} aria-hidden="true">Exemplo 123</div>
        <section className="rg-cartao"><h4 className="rg-sub">O que o estilo leva da célula escolhida</h4>{PARTES.map(([k, n]) => <label key={k} className="dd-cab x4-parte"><input type="checkbox" data-ne-parte={k} checked={com[k]} onChange={(ev) => setCom((a) => ({ ...a, [k]: ev.target.checked }))} /><span>{n}</span><small>{resumo(k, e)}</small></label>)}</section>
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
        {lista.length > 0 && <details className="hp-mais"><summary>{plural(lista.length, 'estilo feito', 'estilos feitos')} nesta planilha</summary>{lista.map((q, i) => <div key={q.nome} className="x4-est"><i style={{ background: q.e.fundo || '#ffffff', color: q.e.cor || '#1f1f1f', fontWeight: q.e.b ? 700 : 400 }}>Aa</i><b>{q.nome}</b><button type="button" className="iconbtn" data-ne-tirar={i} aria-label={`Apagar o estilo ${q.nome}`} title="Apagar" onClick={() => setLista(lista.filter((_, j) => j !== i))}><Icone n="lixeira" /></button></div>)}</details>}
        {lista.length !== feitos.length && <button type="button" className="btn sm" data-ne-so-apagar onClick={() => gravar(lista, 'Apagar estilos de célula', 'Estilos apagados. As células que já usavam ficam como estão.')}>Só apagar os que tirei da lista</button>}
      </div>
    </Janela>
  );
}

/* ---------- Temas (v0.6.336): a mesma escolha da faixa, com as cores à mostra (celular e busca de comandos) ---------- */
export function JanelaTema({ x, qual, aoFechar }) {
  const [op, setOp] = useState(() => T.nomesAtuais(x.c)[qual]), lista = qual === 'efeitos' ? T.NOMES_EFEITOS : qual === 'fontes' ? T.NOMES_FONTES : qual === 'cores' ? T.NOMES_CORES : T.NOMES_TEMAS, tit = { tema: 'Temas', cores: 'Cores do Tema', fontes: 'Fontes do Tema', efeitos: 'Efeitos do Tema' }[qual];
  const ok = () => { const r = T.mudarTema(x.c, { [qual]: op }); aoFechar(); if (Object.keys(r.mud).length) x.mudar(r.mud, `${tit}: ${op}`); };
  return (
    <Janela titulo={tit} icone={{ tema: 'n:temasDoc', cores: 'n:coresTema', fontes: 'n:fontesTema', efeitos: 'n:efeitosTema' }[qual]} aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<Rod aoFechar={aoFechar} ok={ok} pode={lista.includes(op)} dado="data-tm-ok" rotulo="Aplicar" />}>
      <div className="janela-c rg-corpo"><div className="tm-lista" role="radiogroup" aria-label={tit}>{lista.map((n) => { const cs = qual !== 'efeitos' && T.coresDe(qual, n), f = qual !== 'efeitos' && T.fontesDe(qual, n); return <button key={n} type="button" role="radio" aria-checked={op === n} className={'tm-it' + (op === n ? ' on' : '')} data-tm={n} onClick={() => setOp(n)} onDoubleClick={ok}><b>{n}</b>{cs && <span className="tm-cores" aria-hidden="true">{cs.map((h, i) => <i key={i} style={{ background: '#' + h }} />)}</span>}{f && <small style={{ fontFamily: `'${f[1]}'` }}>{f[1]}</small>}</button>; })}</div></div>
    </Janela>
  );
}

/* ---------- Painel de Seleção (v0.6.337) ---------- */
const IC_OBJ = { grafico: 'grafico', imagem: 'imagem', botao: 'botao', forma: 'forma', assinatura: 'assinatura' };
export function PainelSelecao({ objs, escolhidos, somenteLeitura, aoEscolher, aoMudar, trata, aoFechar }) {
  const [nome, setNome] = useState(null), lista = objs.slice().reverse(), tem = (id) => escolhidos.includes(id), todosOc = objs.length > 0 && objs.every((o) => o.oc), b = (cmd, ic, t) => <button type="button" className="iconbtn" data-ps-cmd={cmd} title={t} aria-label={t} disabled={!escolhidos.length || somenteLeitura} onClick={() => trata('planilha.' + cmd)}><Icone n={ic} /></button>;
  const confirma = () => { if (!nome) return; const o = objs.find((q) => q.id === nome.id), t = nome.t.trim(); setNome(null); if (o && t && t !== OG.nomeDoObjeto(o, objs)) aoMudar(objs.map((q) => (q.id === o.id ? { ...q, nm: t.slice(0, 120) } : q)), 'Dar nome ao objeto'); };
  return (
    <div className="qd-assist card pl-problemas pl-insp pl-psel" role="dialog" aria-label="Painel de Seleção" data-psel onPointerDown={(ev) => ev.stopPropagation()} onKeyDown={(ev) => { if (ev.key === 'Escape' && !nome) { ev.stopPropagation(); aoFechar(); } }}>
      <header><b>Painel de Seleção</b><span className="pl-insp-b">{objs.length > 0 && !somenteLeitura && <button type="button" className="btn sm" data-ps-todos onClick={() => aoMudar(OG.esconder(objs, objs.map((o) => o.id), !todosOc), todosOc ? 'Mostrar todos os objetos' : 'Esconder todos os objetos')}>{todosOc ? 'Mostrar todos' : 'Esconder todos'}</button>}<button type="button" className="rbi" title="Fechar" aria-label="Fechar o Painel de Seleção" onClick={aoFechar}><Icone n="x" /></button></span></header>
      {!objs.length ? <p className="pl-insp-v">Esta aba não tem gráficos, imagens nem formas.</p> : <>
        <div className="ps-barra" role="toolbar" aria-label="Organizar">{b('objFrente', 'n:frente', 'Trazer para a Frente')}{b('objTras', 'n:tras', 'Enviar para Trás')}{b('objAvancar', 'setaCima', 'Avançar')}{b('objRecuar', 'setaBaixo', 'Recuar')}<select aria-label="Alinhar" data-ps-alinhar disabled={escolhidos.length < 2 || somenteLeitura} value="" onChange={(e) => trata('planilha.objAlinhar|' + e.target.value)}><option value="" disabled>Alinhar…</option>{OG.ALINHAMENTOS.map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select>{b('objAgrupar', 'n:agruparQ', 'Agrupar')}{b('objDesagrupar', 'n:desagruparQ', 'Desagrupar')}</div>
        <ul data-ps-lista>{lista.map((o) => { const n = OG.nomeDoObjeto(o, objs), on = tem(o.id); return (
          <li key={o.id} className={(on ? 'on' : '') + (o.oc ? ' oc' : '') + (o.grp ? ' grp' : '')} data-ps-it={o.id}>
            <input type="checkbox" aria-label={'Escolher ' + n} checked={on} onChange={() => aoEscolher(on ? escolhidos.filter((q) => q !== o.id && (!o.grp || (objs.find((y) => y.id === q) || {}).grp !== o.grp)) : [...escolhidos, o.id])} />
            {nome && nome.id === o.id ? <input className="ps-nome" autoFocus value={nome.t} maxLength={120} aria-label="Nome do objeto" data-ps-nome onChange={(e) => setNome({ ...nome, t: e.target.value })} onBlur={confirma} onKeyDown={(e) => { if (e.key === 'Enter') confirma(); else if (e.key === 'Escape') { e.stopPropagation(); setNome(null); } }} />
              : <button type="button" className="ps-it" title={somenteLeitura ? n : n + ' (dois cliques mudam o nome)'} onClick={(e) => aoEscolher(e.ctrlKey || e.metaKey ? [...escolhidos, o.id] : [o.id])} onDoubleClick={() => { if (!somenteLeitura) setNome({ id: o.id, t: n }); }}><Icone n={IC_OBJ[o.tipo] || 'forma'} /><span>{n}</span>{o.grp && <small>em grupo</small>}</button>}
            {!somenteLeitura && <button type="button" className="iconbtn" data-ps-olho aria-pressed={!o.oc} aria-label={(o.oc ? 'Mostrar ' : 'Esconder ') + n} title={o.oc ? 'Mostrar' : 'Esconder'} onClick={() => aoMudar(OG.esconder(objs, [o.id], !o.oc), o.oc ? 'Mostrar objeto' : 'Esconder objeto')}><Icone n={o.oc ? 'n:olhoFechado' : 'ver'} /></button>}
          </li>); })}</ul></>}
    </div>
  );
}
