/* Vértice Docs · Documento (v0.6.250): a barra "A planilha mudou" e a janela Ligações com Planilhas. Carregam só no documento com ligação.
   Confere ao abrir o documento, ao voltar para a janela e quando outra aba do navegador grava a planilha. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { ligacoesDoDoc, conferir, atualizar, mudarMarca, MODOS } from './ligacoesPlanilha.js';
import './ligacoes.css';
const podeMudar = (ed, cx) => ed && !ed.view.isDestroyed && ed.view.editable && !cx.travado && cx.pode('planilha.editar'), larguraDe = (ed) => ed.folhaInfo(0).g.largura;
const contar = (l) => { const t = l.filter((x) => x.m.tipo === 't').length, g = l.length - t, p = []; if (t) p.push(t === 1 ? '1 tabela' : t + ' tabelas'); if (g) p.push(g === 1 ? '1 gráfico' : g + ' gráficos'); return p.join(' e '); };
const nomesDe = (l) => { const n = [...new Set(l.map((x) => x.nome || x.m.nome))]; return n.length === 1 ? `A planilha "${n[0]}" mudou` : n.length === 2 ? `As planilhas "${n[0]}" e "${n[1]}" mudaram` : `${n.length} planilhas mudaram`; };
async function atualizarE(ed, cx, itens, sozinha) {
  const n = await atualizar(ed, itens, larguraDe(ed)); if (n) cx.avisar(`${sozinha ? 'Atualizado pela planilha' : 'Atualizado'}: ${contar(itens.filter((x) => x.novo))}.${cx.cel ? '' : ' Ctrl+Z desfaz.'}`, { ic: 'check' }); return n;
}

export function BarraLigacoes({ ed, cx, id }) {
  const [mudou, setMudou] = useState([]), [indo, setIndo] = useState(false), cxR = useRef(cx), ocupado = useRef(false), calado = useRef(new Set()), ultima = useRef(0); cxR.current = cx;
  const ver = useCallback(async () => {
    const x = cxR.current; if (ocupado.current || !podeMudar(ed, x)) return; const ls = ligacoesDoDoc(ed.view.state.doc).filter((l) => l.m.modo !== 'n'); if (!ls.length) { setMudou([]); return; }
    ocupado.current = true; ultima.current = Date.now();
    try { const r = (await conferir(ls, x.banco)).filter((l) => l.estado === 'mudou'); if (!podeMudar(ed, cxR.current)) return; const so = r.filter((l) => l.m.modo === 's'); if (so.length) await atualizarE(ed, cxR.current, so, true); setMudou(r.filter((l) => l.m.modo === 'p' && !calado.current.has(l.m.id + l.novo.dig))); } catch { /* sem a planilha agora: confere na próxima */ } finally { ocupado.current = false; }
  }, [ed]);
  useEffect(() => {
    const t = setTimeout(ver, 900), foco = () => { if (Date.now() - ultima.current > 1500) ver(); }; let canal = null, t2 = 0;
    addEventListener('focus', foco); addEventListener('vertice-ligacoes', ver); if (typeof BroadcastChannel !== 'undefined') { canal = new BroadcastChannel('efcdocs-abas' + (cxR.current.demo ? '-demo' : '')); canal.onmessage = (ev) => { const m = ev.data || {}; if (m.t === 'salvou' && m.arq !== id && !ed.view.isDestroyed && ligacoesDoDoc(ed.view.state.doc).some((l) => l.m.id === m.arq)) { clearTimeout(t2); t2 = setTimeout(ver, 600); } }; }
    return () => { clearTimeout(t); clearTimeout(t2); removeEventListener('focus', foco); removeEventListener('vertice-ligacoes', ver); if (canal) canal.close(); };
  }, [ed, id, ver]);
  if (!mudou.length) return null;
  const fazer = async () => { setIndo(true); try { const ls = ligacoesDoDoc(ed.view.state.doc), ids = new Set(mudou.map((l) => l.m.id)), r = (await conferir(ls.filter((l) => ids.has(l.m.id) && l.m.modo !== 'n'), cx.banco)).filter((l) => l.estado === 'mudou'); await atualizarE(ed, cx, r, false); setMudou([]); } catch (e) { cx.avisar('Não deu para atualizar: ' + ((e && e.message) || e), { ic: 'aviso' }); } setIndo(false); };
  return (
    <div className="dc-lig-barra" role="status" data-barra-ligacoes>
      <Icone n="n:ligacoes" /><span><b>{nomesDe(mudou)}.</b> {contar(mudou)} deste documento {mudou.length === 1 ? 'está com o valor antigo' : 'estão com os valores antigos'}.</span>
      <button type="button" className="btn sm primary" data-lig-atualizar disabled={indo} onClick={fazer}>{indo ? 'Atualizando…' : 'Atualizar'}</button>
      <button type="button" className="btn sm" data-lig-abrir onClick={() => ed.comando('arquivo.ligacoes')}>Ligações…</button>
      <button type="button" className="rbi" aria-label="Agora não" title="Agora não" data-lig-calar onClick={() => { for (const l of mudou) calado.current.add(l.m.id + l.novo.dig); setMudou([]); }}><Icone n="x" /></button>
    </div>
  );
}

const ESTADO = { igual: ['Em dia', 'ok'], mudou: ['A planilha mudou', 'mudou'], sumiu: ['Planilha não encontrada', 'erro'], erro: ['Não deu para ler', 'erro'] };
export function JanelaLigacoes({ ed, cx, aoFechar }) {
  const [l, setL] = useState(null), [indo, setIndo] = useState(false), pode = podeMudar(ed, cx);
  const ler = useCallback(async () => { const ls = ligacoesDoDoc(ed.view.state.doc); setL(await conferir(ls, cx.banco, true)); }, [ed, cx.banco]); useEffect(() => { ler(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const avisaBarra = () => dispatchEvent(new Event('vertice-ligacoes')), faz = async (itens) => { setIndo(true); try { await atualizarE(ed, cx, itens, false); await ler(); avisaBarra(); } catch (e) { cx.avisar('Não deu para atualizar: ' + ((e && e.message) || e), { ic: 'aviso' }); } setIndo(false); };
  const marca = async (x, m) => { mudarMarca(ed, x.pos, m); await ler(); avisaBarra(); }, mudaram = (l || []).filter((x) => x.estado === 'mudou');
  const ver = (x) => { const e = ed.view.nodeDOM(x.pos); if (e && e.scrollIntoView) e.scrollIntoView({ block: 'center' }); };
  return (
    <Janela titulo="Ligações com Planilhas" icone="n:ligacoes" subtitulo="As tabelas e os gráficos deste documento que vêm de uma planilha" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-lig"
      rodape={<><span className="sp" /><button type="button" className="btn sm" onClick={aoFechar}>Fechar</button>{mudaram.length > 0 && <button type="button" className="btn sm primary" data-lig-tudo disabled={!pode || indo} onClick={() => faz(mudaram)}>{indo ? 'Atualizando…' : mudaram.length === 1 ? 'Atualizar' : `Atualizar as ${mudaram.length}`}</button>}</>}>
      <div className="janela-c" data-janela-ligacoes>
        {!l ? <p className="dc-pr-resumo" role="status">Conferindo as planilhas…</p> : !l.length ? <p className="dc-pr-resumo" data-lig-vazio>Nenhuma ligação ainda. Use Inserir › Tabela › Planilha e escolha uma planilha do Vértice.</p>
          : <ul className="dc-lig-lista">{l.map((x, i) => { const [n, k] = ESTADO[x.estado]; return (
            <li key={i} data-lig={i} data-lig-estado={x.estado}>
              <button type="button" className="dc-lig-que" title="Mostrar no documento" onClick={() => ver(x)}><Icone n={x.m.tipo === 'g' ? 'n:grafico' : 'n:planilhaNoDoc'} /><span><b>{x.nome || x.m.nome}</b><small>{x.m.tipo === 'g' ? (x.m.op.novas ? 'Gráfico, acompanha as linhas novas' : 'Gráfico') : x.m.alvo === '*' ? 'Tabela, acompanha as linhas novas' : 'Tabela, área ' + x.m.alvo}{x.novo ? ' · ' + x.novo.nomeAba : ''}</small></span></button>
              <span className={'dc-lig-estado ' + k} title={x.erro || undefined}>{n}</span>
              <div className="dc-lig-acoes">
                <select aria-label="Quando a planilha mudar" title="Quando a planilha mudar" value={x.m.modo} disabled={!pode} data-lig-modo onChange={(e) => marca(x, { ...x.m, modo: e.target.value })}>{MODOS.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select>
                {x.m.tipo === 'g' && x.estado !== 'sumiu' && <label className="dc-marca"><input type="checkbox" checked={!!x.m.op.novas} disabled={!pode} data-lig-novas onChange={(e) => marca(x, { ...x.m, op: { ...x.m.op, novas: e.target.checked }, selo: '' })} /> Levar as linhas novas</label>}
                {x.estado !== 'sumiu' && <button type="button" className="btn sm" data-lig-ir onClick={() => { aoFechar(); ed.descarregar(); cx.abrir(x.m.id); }}>Abrir a planilha</button>}
                <button type="button" className="btn sm" data-lig-tirar disabled={!pode} title="A tabela ou o gráfico fica como está; só para de atualizar" onClick={() => marca(x, null)}>Tirar a ligação</button>
              </div>
              {x.erro && <p className="dc-lig-erro">{x.erro}</p>}
            </li>); })}</ul>}
      </div>
    </Janela>
  );
}
