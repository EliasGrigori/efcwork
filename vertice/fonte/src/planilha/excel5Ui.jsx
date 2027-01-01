/* Vértice Docs v0.6.338 — Planilha: Obter Dados, Ícones, Sinônimos, Navegação e Verificar Acessibilidade (carregadas só quando abrem). */
import { useEffect, useMemo, useState } from 'react';
import { Icone, Janela, dataHora } from '../ui/comum.jsx';
import { ativos } from '../nucleo/modelo.js';
import { pastaVisivel } from '../nucleo/loginCwork.js';
import { loginDoCwork } from '../nucleo/quem.js';
import * as OD from './obterDados.js';
import * as AC from './acessibilidade.js';
import { normalizarPlanilha } from './modelo.js';
import './excel3.css'; import './hipoteses.css'; import './excel4.css';

const ACEITA = '.xlsx,.xlsm,.xltx,.xltm,.xls,.ods,.csv,.tsv', plural = (n, a, b) => `${n.toLocaleString('pt-BR')} ${n === 1 ? a : b}`;
const fichasDe = async (cx, menos) => { const lg = loginDoCwork(); return ativos(await cx.banco.fichas()).filter((f) => f.tipo === 'planilha' && f.id !== menos && (!f.pastaNome || pastaVisivel(lg, f.pastaNome))).sort((a, b) => (b.alteradoEm || '').localeCompare(a.alteradoEm || '')); };
async function lerArquivo(arq, cx) { const S = await import('../ui/senhaArquivo.jsx'), f = await S.destravar(arq, cx); if (!f) return null; if (/\.(csv|tsv)$/i.test(f.name)) { const C = await import('./csv.js'), t = C.textoDoCsv(new Uint8Array(await f.arrayBuffer())), sep = C.acharSeparador(t); return normalizarPlanilha(C.planilhaDoCsv(t, { sep, decimal: C.acharDecimal(C.lerLinhasCsv(t, sep, 200), sep), nome: C.nomeSemCsv(f.name) }).conteudo); } return normalizarPlanilha((await (await import('./xlsx/abrir.js')).lerArquivoExcel(f)).conteudo); }
async function lerDoVertice(id, cx, menos) { const f = (await fichasDe(cx, menos)).find((q) => q.id === id); if (!f) throw new Error('a planilha de origem não está mais neste aparelho.'); const r = await cx.banco.abrir(id); if (!r) throw new Error('a planilha de origem não abriu.'); return normalizarPlanilha(r.conteudo); }

/* ---------- Obter Dados ---------- */
export function JanelaObter({ x, aoFechar }) {
  const { c, abaId, cx, mudar, trocarAba, ficha } = x, [lista, setLista] = useState(null), [tipo, setTipo] = useState('vertice'), [id, setId] = useState(''), [o, setO] = useState(null), [sel, setSel] = useState([]), [ocup, setOcup] = useState(''), [erro, setErro] = useState(''), antigas = OD.comFonte(c);
  useEffect(() => { let v = true; fichasDe(cx, ficha.id).then((l) => { if (v) { setLista(l); if (!l.length) setTipo('arquivo'); } }).catch(() => v && setLista([])); return () => { v = false; }; }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const abrir = async (faz, nome) => { setErro(''); setO(null); setOcup('Lendo…'); try { const r = await faz(); if (!r) return; const abas = OD.abasDaFonte(r); if (!abas.length) throw new Error('não há dados nessa planilha.'); setO({ c: r, nome, abas }); setSel([(abas.find((a) => !a.oculta) || abas[0]).id]); } catch (e) { setErro('Não deu para ler: ' + ((e && e.message) || e)); } finally { setOcup(''); } };
  const trazer = () => { const r = OD.trazerAbas(c, abaId, o.c, o.abas.filter((a) => sel.includes(a.id)).map((a) => a.id), tipo === 'vertice' ? { tipo, id, arq: o.nome } : { tipo, arq: o.nome }); aoFechar(); if (mudar(r.mud, 'Obter dados')) { setTimeout(() => trocarAba(r.abas[0].id), 0); cx.avisar(`${plural(r.abas.length, 'aba trazida', 'abas trazidas')} de "${o.nome}".${r.contas ? ' As contas vieram como valores.' : ''} Para atualizar, abra Obter Dados de novo.`, { ic: 'n:obterDados' }); } };
  const atualizar = async (ids, arq = null) => {
    setErro(''); setOcup('Atualizando…'); try { let c2 = c, n = 0; const mud = {}, lidas = new Map(); for (const q of ids) { const f = c.abas[q].fonteDados; let src; if (arq) src = lidas.get('arq') || await lerArquivo(arq, cx); else src = lidas.get(f.id) || await lerDoVertice(f.id, cx, ficha.id); if (!src) return; lidas.set(arq ? 'arq' : f.id, src); const r = OD.atualizarAba(c2, q, src); if (r.erro) throw new Error(r.erro); n += r.mudou; Object.assign(mud, r.mud); if (r.mud['conteudo.estilos']) c2 = { ...c2, estilos: r.mud['conteudo.estilos'] }; } aoFechar(); if (mudar(mud, 'Atualizar os dados')) cx.avisar(n ? `${plural(n, 'célula mudou', 'células mudaram')}.` : 'Os dados já estavam iguais aos da origem.', { ic: 'n:obterDados' }); } catch (e) { setErro('Não deu para atualizar: ' + ((e && e.message) || e)); } finally { setOcup(''); }
  };
  const doV = antigas.filter((q) => c.abas[q].fonteDados.tipo === 'vertice');
  return (
    <Janela titulo="Obter Dados" icone="n:obterDados" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><span className="cmp-ocup" role="status">{ocup}</span><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-od-ok disabled={!o || !sel.length || !!ocup} onClick={trazer}>{sel.length > 1 ? `Trazer ${sel.length} abas` : 'Trazer a aba'}</button></>}>
      <div className="janela-c rg-corpo">
        <section className="rg-cartao"><h4 className="rg-sub">De onde vêm os dados</h4>
          <span className="rg-seg x4-seg" role="group" aria-label="De onde vêm os dados">{[['vertice', 'Outra planilha daqui'], ['arquivo', 'Arquivo do Excel ou CSV']].map(([k, t]) => <button key={k} type="button" aria-pressed={tipo === k} data-od-tipo={k} disabled={k === 'vertice' && !!lista && !lista.length} onClick={() => { setTipo(k); setO(null); setErro(''); setId(''); }}>{t}</button>)}</span>
          {tipo === 'vertice' ? <label className="campo-t">Planilha<select value={id} data-foco data-od-id aria-label="Planilha de origem" onChange={(e) => { const q = e.target.value; setId(q); if (q) abrir(() => lerDoVertice(q, cx, ficha.id), (lista.find((f) => f.id === q) || {}).nome); }}><option value="">{lista ? 'Escolha a planilha' : 'Lendo…'}</option>{(lista || []).map((f) => <option key={f.id} value={f.id}>{f.nome}</option>)}</select></label>
            : <input type="file" accept={ACEITA} data-od-arq aria-label="Arquivo de origem" onChange={(e) => { const f = e.target.files[0]; if (f) abrir(() => lerArquivo(f, cx), f.name); }} />}
        </section>
        {o && <section className="rg-cartao"><h4 className="rg-sub">Abas para trazer</h4>{o.abas.map((a) => <label key={a.id} className="dd-cab x4-parte"><input type="checkbox" data-od-aba={a.nome} checked={sel.includes(a.id)} onChange={(e) => setSel(e.target.checked ? [...sel, a.id] : sel.filter((q) => q !== a.id))} /><span>{a.nome}</span><small>{plural(a.linhas, 'linha', 'linhas')}, {plural(a.colunas, 'coluna', 'colunas')}</small></label>)}</section>}
        {antigas.length > 0 && !o && <section className="rg-cartao"><h4 className="rg-sub">Já trazidas para esta planilha</h4>{antigas.map((q) => { const f = c.abas[q].fonteDados; return <div key={q} className="x4-est"><b>{c.abas[q].nome}<small className="od-de">de {f.arq}, {dataHora(f.em)}</small></b>{f.tipo === 'vertice' ? <button type="button" className="btn sm" data-od-atualizar={c.abas[q].nome} disabled={!!ocup} onClick={() => atualizar([q])}>Atualizar</button> : <label className="btn sm od-arq">Atualizar…<input type="file" accept={ACEITA} data-od-atualizar-arq={c.abas[q].nome} aria-label={`Arquivo novo para atualizar ${c.abas[q].nome}`} onChange={(e) => { const a = e.target.files[0]; if (a) atualizar([q], a); }} /></label>}</div>; })}{doV.length > 1 && <button type="button" className="btn sm" data-od-todas disabled={!!ocup} onClick={() => atualizar(doV)}>Atualizar todas</button>}<p className="rg-dica">Atualizar troca o que está na aba pelos dados de agora da origem. O que foi escrito à mão nela sai.</p></section>}
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}

/* ---------- Ícones (os mesmos do Documento) ---------- */
export function JanelaIcones({ aoInserir, aoFechar }) {
  const [m, setM] = useState(null), [grupo, setGrupo] = useState(0), [busca, setBusca] = useState(''), [sel, setSel] = useState(''), [cor, setCor] = useState('#1f2d36'), limpo = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  useEffect(() => { let v = true; import('../documento/iconesInserir.js').then((q) => v && setM(q)); return () => { v = false; }; }, []);
  const lista = useMemo(() => { if (!m) return []; const b = limpo(busca.trim()); return b ? m.ICONES.flatMap((g) => g[1]).filter((i) => limpo(i[1]).includes(b) || i[0].includes(b)).slice(0, 120) : m.ICONES[grupo][1]; }, [m, grupo, busca]);
  return (
    <Janela titulo="Ícones" icone="n:iconesDoc" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><label className="ic-cor">Cor<input type="color" value={cor} data-ic-cor onChange={(e) => setCor(e.target.value)} /></label><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-ic-ok disabled={!sel} onClick={() => { const i = m.ICONES.flatMap((g) => g[1]).find((q) => q[0] === sel); aoFechar(); aoInserir(m.svgDoIcone(sel, cor, 256), i ? i[1] : 'Ícone'); }}>Inserir</button></>}>
      <div className="janela-c rg-corpo"><div className="mn-dois"><label className="campo-t">Procurar<input value={busca} data-foco="" autoFocus data-ic-busca placeholder="capacete, folha, seta…" onChange={(e) => setBusca(e.target.value)} /></label><label className="campo-t">Assunto<select value={grupo} disabled={!!busca.trim()} onChange={(e) => setGrupo(+e.target.value)}>{m && m.ICONES.map((g, i) => <option key={g[0]} value={i}>{g[0]}</option>)}</select></label></div>
        <div className="ic-grade" role="listbox" aria-label="Ícones">{lista.map(([k, n, corpo]) => <button key={k} type="button" role="option" aria-selected={sel === k} className={sel === k ? 'on' : ''} title={n} aria-label={n} data-ic={k} onClick={() => setSel(k)}><svg viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: corpo }} /></button>)}</div>{m && !lista.length && <p className="rg-dica">Nenhum ícone com essa palavra.</p>}</div>
    </Janela>
  );
}

/* ---------- Sinônimos ---------- */
export function JanelaSinonimos({ palavras, aoTrocar, aoFechar }) {
  const [p, setP] = useState(palavras[0] || ''), [d, setD] = useState(null), [f, setF] = useState(null), [erro, setErro] = useState('');
  useEffect(() => { let v = true; Promise.all([import('../documento/painelOrtografia.jsx'), import('../documento/revisaoTexto.js')]).then(async ([q, t]) => { const s = await q.carregarSinonimos(); if (v) { setF(() => t); setD(s); } }).catch(() => v && setErro('O dicionário ainda não está neste aparelho. Abra uma vez com internet.')); return () => { v = false; }; }, []);
  const r = useMemo(() => (d && f && p.trim() ? f.sinonimosDe(d, p) : null), [d, f, p]), pode = palavras.some((q) => q.toLowerCase() === p.trim().toLowerCase());
  return (
    <Janela titulo="Dicionário de Sinônimos" icone="n:sinonimos" aoFechar={aoFechar} classe="rg-jan hp-jan" rodape={<><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Fechar</button></>}>
      <div className="janela-c rg-corpo"><label className="campo-t">Palavra<input value={p} data-foco="" autoFocus data-sn-palavra onChange={(e) => setP(e.target.value)} /></label>{palavras.length > 1 && <div className="sn-pals">{palavras.slice(0, 12).map((q) => <button key={q} type="button" className="btn sm" aria-pressed={q === p} onClick={() => setP(q)}>{q}</button>)}</div>}
        {erro ? <p className="rg-erro" role="alert">{erro}</p> : !d ? <p className="rg-dica">Abrindo o dicionário…</p> : !p.trim() ? null : !r ? <p className="rg-dica">Não achei sinônimos para "{p.trim()}".</p> : r.sentidos.map((s, i) => <section key={i} className="rg-cartao"><h4 className="rg-sub">{s.nome}</h4><div className="sn-pals">{s.lista.map((q) => <button key={q} type="button" className="btn sm" data-sn={q} disabled={!pode} title={pode ? 'Trocar na célula' : 'A palavra não está na célula'} onClick={() => { aoFechar(); aoTrocar(p.trim(), f.naCaixaDe(p.trim(), q)); }}>{q}</button>)}</div></section>)}
        {pode && r && <p className="rg-dica">Clique numa palavra para trocar na célula.</p>}</div>
    </Janela>
  );
}

/* ---------- Navegação ---------- */
const IC_NAV = { tabela: 'tabela', dinamica: 'n:dinamica', nome: 'n:nomes', grafico: 'grafico', imagem: 'imagem', forma: 'forma', botao: 'botao', assinatura: 'assinatura' }, ROT = { tabela: 'Tabela', dinamica: 'Tabela dinâmica', nome: 'Nome', grafico: 'Gráfico', imagem: 'Imagem', forma: 'Forma', botao: 'Botão', assinatura: 'Assinatura' };
export function PainelNavegacao({ c, abaId, aoAba, aoIr, aoFechar }) {
  const [q, setQ] = useState(''), [fech, setFech] = useState({}), mapa = useMemo(() => AC.mapaDaPasta(c), [c]), b = q.trim().toLowerCase(), vis = mapa.map((a) => ({ ...a, itens: b && !a.nome.toLowerCase().includes(b) ? a.itens.filter((i) => i.t.toLowerCase().includes(b)) : a.itens })).filter((a) => !b || a.nome.toLowerCase().includes(b) || a.itens.length);
  return (
    <div className="qd-assist card pl-problemas pl-insp pl-psel pl-nav" role="dialog" aria-label="Navegação" data-nav onPointerDown={(ev) => ev.stopPropagation()} onKeyDown={(ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); aoFechar(); } }}>
      <header><b>Navegação</b><span className="pl-insp-b"><button type="button" className="rbi" title="Fechar" aria-label="Fechar a Navegação" onClick={aoFechar}><Icone n="x" /></button></span></header>
      <input className="ps-nome nav-busca" value={q} data-nav-busca placeholder="Procurar aba, tabela, gráfico…" aria-label="Procurar na planilha" onChange={(e) => setQ(e.target.value)} />
      <ul data-nav-lista>{vis.map((a) => <li key={a.id} className={'nav-aba' + (a.id === abaId ? ' on' : '')}><div className="nav-l">{a.itens.length > 0 ? <button type="button" className="iconbtn" aria-expanded={!fech[a.id]} aria-label={(fech[a.id] ? 'Abrir ' : 'Recolher ') + a.nome} onClick={() => setFech({ ...fech, [a.id]: !fech[a.id] })}><Icone n={fech[a.id] ? 'chevronDir' : 'chevronBaixo'} /></button> : <span className="nav-v" />}<button type="button" className="ps-it" data-nav-aba={a.nome} onClick={() => aoAba(a)}><Icone n="planilha" /><span>{a.nome}</span>{a.oculta && <small>oculta</small>}</button></div>
        {!fech[a.id] && a.itens.length > 0 && <div className="nav-sub">{a.itens.map((i, k) => <button key={k} type="button" className="ps-it" data-nav-it={i.t} title={`${ROT[i.tipo]}: ${i.t}`} onClick={() => aoIr(a, i)}><Icone n={IC_NAV[i.tipo] || 'forma'} /><span>{i.t}</span>{i.oc && <small>escondido</small>}</button>)}</div>}</li>)}</ul>{!vis.length && <p className="pl-insp-v">Nada com esse nome.</p>}
    </div>
  );
}

/* ---------- Verificar Acessibilidade ---------- */
export function PainelAcessibilidade({ c, somenteLeitura, aoIr, mudar, aoFechar }) {
  const lista = useMemo(() => AC.verificar(c), [c]), [alt, setAlt] = useState(null), grupos = useMemo(() => { const m = new Map(); for (const q of lista) { if (!m.has(q.cat)) m.set(q.cat, []); m.get(q.cat).push(q); } return [...m]; }, [lista]);
  const gravarAlt = (q) => { const t = (alt && alt.t || '').trim(); setAlt(null); if (!t) return; const a = c.abas[q.abaId]; mudar({ [`conteudo.abas.${q.abaId}.objs`]: a.objs.map((o) => (o.id === q.obj ? AC.comTextoAlt(o, t.slice(0, 200)) : o)) }, 'Texto alternativo'); };
  const corAuto = (q) => { const e = { ...c.estilos[q.s] }; delete e.cor; const l = c.estilos.slice(); l[q.s] = e; mudar({ 'conteudo.estilos': l }, 'Cor da letra automática'); };
  return (
    <div className="qd-assist card pl-problemas pl-insp pl-psel pl-ac" role="dialog" aria-label="Acessibilidade" data-ac onPointerDown={(ev) => ev.stopPropagation()} onKeyDown={(ev) => { if (ev.key === 'Escape' && !alt) { ev.stopPropagation(); aoFechar(); } }}>
      <header><b>{lista.length ? plural(lista.length, 'ponto de acessibilidade', 'pontos de acessibilidade') : 'Acessibilidade'}</b><span className="pl-insp-b"><button type="button" className="rbi" title="Fechar" aria-label="Fechar a Acessibilidade" onClick={aoFechar}><Icone n="x" /></button></span></header>
      {!lista.length ? <p className="qd-assist-ok"><Icone n="check" />Nenhum problema encontrado. Quem usa leitor de tela consegue ler esta planilha.</p> : <div className="ac-lista">{grupos.map(([k, l]) => <section key={k}><h4 className={'ac-h ' + AC.CATS[k][0]}>{AC.CATS[k][1]}<small>{l.length}</small></h4><p className="rg-dica">{AC.CATS[k][2]}</p><ul>{l.slice(0, 40).map((q, i) => <li key={i}>{alt && alt.q === q ? <form className="ac-alt" onSubmit={(e) => { e.preventDefault(); gravarAlt(q); }}><input className="ps-nome" autoFocus value={alt.t} maxLength={200} placeholder="O que a figura mostra?" aria-label="Texto alternativo" data-ac-alt onChange={(e) => setAlt({ q, t: e.target.value })} /><button type="submit" className="btn sm primary">Gravar</button></form>
        : <><button type="button" className="ps-it" data-ac-it={k} onClick={() => aoIr(q)}>{q.cores && <i className="ac-cor" style={{ background: q.cores[1], color: q.cores[0] }}>Aa</i>}<span>{q.t}</span>{c.ordem.length > 1 && k !== 'nome' && <small>{c.abas[q.abaId].nome}</small>}</button>{!somenteLeitura && k === 'alt' && <button type="button" className="btn sm" data-ac-descrever onClick={() => setAlt({ q, t: '' })}>Descrever</button>}{!somenteLeitura && k === 'contraste' && <button type="button" className="btn sm" data-ac-cor title="Deixa a cor da letra automática em todas as células com esta aparência" onClick={() => corAuto(q)}>Corrigir</button>}</>}</li>)}</ul></section>)}</div>}
    </div>
  );
}
