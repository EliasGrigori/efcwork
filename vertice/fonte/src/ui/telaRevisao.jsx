/* Vértice Docs · v0.6.270: quem salva (Administrador ou o Líder ★ indicado) vê a proposta de revisão e decide: antes e depois de cada
   célula, a folha como vai ficar, e Aprovar ou Recusar. Aberta pelo sino do Cwork em #/revisao/<id>. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Icone, dataHora, irPara } from './comum.jsx';
import { CabPagina } from './listas.jsx';
import { FolhaRevisao, AbasRevisao, AntesDepois } from './folhaRevisao.jsx';
import { avaliar, aplicarItens } from '../planilha/revisao.js';
import { normalizarPlanilha } from '../planilha/modelo.js';
import { senhaDaAba, conferirSenha } from '../planilha/dados.js';
import { portaRevisoes } from '../ponte/revisoes.js'; import { nomeGravado } from '../nucleo/quem.js';

const SIT = { ja: 'O documento já está assim.', mudou: 'Alguém mudou esta célula depois da proposta.', conta: 'Esta célula virou uma conta: não dá para aplicar.', sem: 'Esta aba não existe mais no documento.' };
const podeMarcar = (x) => x.sit === 'ok' || x.sit === 'mudou';

export function TelaRevisao({ id, banco, fichas, lendo, cx, nuvem }) {
  const [ped, setPed] = useState(undefined), [arq, setArq] = useState(null), [marcados, setMarcados] = useState(null), [abaId, setAbaId] = useState(''), [foco, setFoco] = useState(null), [ocupado, setOcupado] = useState(false);
  const vivo = useRef(true); useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);
  const lerPedido = useCallback(() => { try { const p = portaRevisoes(); return p ? p.ler(id) || null : null; } catch { return null; } }, [id]);
  /* o pedido pode chegar um instante depois de o Cwork abrir */
  useEffect(() => {
    let n = 0, r = null; const ler = () => { const x = lerPedido(); if (x || n > 12) { setPed(x); return; } n += 1; r = setTimeout(ler, 500); }; ler();
    const mudou = () => { const x = lerPedido(); if (x) setPed(x); }; let alvo = null; try { alvo = window.parent !== window ? window.parent : null; if (alvo) alvo.addEventListener('cwork:revisoes', mudou); } catch { alvo = null; }
    return () => { clearTimeout(r); try { if (alvo) alvo.removeEventListener('cwork:revisoes', mudou); } catch { /* o Cwork foi embora */ } };
  }, [lerPedido]);
  const f = ped ? fichas.find((x) => x.id === ped.arq) : null, versao = f ? `${f.gravacao || ''}|${f.alteradoEm || ''}|${(f.nuvem && f.nuvem.versao) || ''}` : '';
  useEffect(() => { if (nuvem && nuvem.atualizar) nuvem.atualizar(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const abrirArq = useCallback(async () => { const r = ped ? await banco.abrir(ped.arq) : null; return r && r.ficha.tipo === 'planilha' && r.ficha.status !== 'lixeira' ? { ...r, conteudo: normalizarPlanilha(r.conteudo) } : null; }, [banco, ped]);
  useEffect(() => { if (!ped) return undefined; let v = true; abrirArq().then((r) => { if (v) setArq(r || false); }).catch(() => { if (v) setArq(false); }); return () => { v = false; }; }, [ped, versao, abrirArq]);

  const itens = useMemo(() => (ped && arq ? avaliar(arq.conteudo, ped.itens) : []), [ped, arq]);
  const marcado = (x) => podeMarcar(x) && (marcados ? marcados.has(x.aba + '|' + x.cel) : x.sit === 'ok');
  const vao = itens.filter(marcado), pendente = !!ped && ped.status === 'pendente';
  const previa = useMemo(() => (arq ? aplicarItens(arq.conteudo, pendente ? vao : []) : null), [arq, pendente, vao.map((x) => x.aba + x.cel).join()]); // eslint-disable-line react-hooks/exhaustive-deps
  const aba = previa && (previa.abas[abaId] ? abaId : (itens.find((x) => x.sit !== 'sem') || {}).abaId || previa.ordem.find((i) => !previa.abas[i].oculta));
  const troca = (x) => setMarcados(() => { const s = new Set(vao.map((y) => y.aba + '|' + y.cel)), k = x.aba + '|' + x.cel; if (s.has(k)) s.delete(k); else s.add(k); return s; });

  const aplicarEDecidir = async () => {
    if (ocupado) return; setOcupado(true);
    try {
      const chaves = new Set(vao.map((x) => x.aba + '|' + x.cel)), monta = async () => { const r = await abrirArq(); if (!r) throw new Error('o documento não está mais neste aparelho.'); const l = avaliar(r.conteudo, ped.itens).filter((x) => chaves.has(x.aba + '|' + x.cel)); return { r, l }; };
      const { r, l } = await monta(); /* sempre em cima do documento de agora */
      const novas = l.filter((x) => x.sit === 'mudou' && (itens.find((y) => y.aba === x.aba && y.cel === x.cel) || {}).agora !== x.agora);
      if (novas.length) { setArq(r); cx.avisar('O documento mudou enquanto você olhava. Confira de novo antes de aprovar.', { ic: 'aviso', longo: true }); return; }
      const resto = ped.itens.length - vao.length, d = await portaRevisoes().decidir(id, true, resto ? `Aplicadas ${vao.length} de ${ped.itens.length} mudanças.` : '');
      if (!d || !d.ok) { cx.avisar((d && d.motivo) || 'Não deu para gravar a decisão.', { ic: 'aviso', longo: true }); setPed(lerPedido()); return; }
      const grava = async (x) => { const agora = new Date().toISOString(); return banco.salvar({ ficha: { ...x.r.ficha, alteradoEm: agora, alteradoPor: nomeGravado(cx.eu()) }, conteudo: aplicarItens(x.r.conteudo, x.l) }, 'aprovou a revisão', x.r.marca || undefined); };
      let g = await grava({ r, l }); for (let i = 0; g.conflito && !g.lixeira && i < 3; i++) g = await grava(await monta()); /* outra janela gravou no meio: refaz em cima do novo */
      if (g.conflito) throw new Error('outra janela está gravando este documento. A proposta ficou aprovada: faça a mudança à mão.');
      cx.salvouFora(ped.arq); setPed(lerPedido()); await cx.recarregar();
      cx.avisar(`Revisão aprovada: ${vao.length === 1 ? '1 célula mudou' : vao.length + ' células mudaram'} em "${ped.nome}".`, { ic: 'check', longo: true, acao: { rotulo: 'Abrir o documento', fazer: () => irPara('arq/' + ped.arq) } });
    } catch (e) { cx.avisar('Não deu para aplicar: ' + ((e && e.message) || e), { ic: 'aviso', longo: true }); } finally { if (vivo.current) setOcupado(false); }
  };
  /* célula travada numa aba com senha: quem aprova precisa saber a senha, como na Planilha */
  const aprovar = () => {
    const x = vao.find((y) => y.trava); if (!x) { aplicarEDecidir(); return; }
    cx.perguntar({ titulo: 'Esta aba tem senha', texto: `A aba "${x.aba}" está protegida. Para mudar uma célula travada, digite a senha dela.`, campo: 'Senha', confirmar: 'Aprovar', aoConfirmar: async (s) => {
      const ok = await conferirSenha(senhaDaAba(arq.conteudo.abas[x.abaId]), s); if (ok) aplicarEDecidir(); else cx.avisar(ok === null ? 'Não reconheço o jeito de guardar esta senha: desproteja a aba na Planilha e aprove de novo.' : 'Senha errada. Nada mudou.', { ic: 'aviso', longo: true });
    } });
  };
  const recusar = () => cx.perguntar({ titulo: 'Recusar a proposta?', texto: 'O documento continua como está. Quem pediu recebe o motivo.', campo: 'Motivo', varias: true, max: 500, confirmar: 'Recusar', validar: (v) => (v.trim().length < 3 ? 'Escreva o motivo.' : ''), aoConfirmar: async (m) => {
    setOcupado(true); let d = null; try { d = await portaRevisoes().decidir(id, false, m.trim()); } catch (e) { d = { ok: false, motivo: String((e && e.message) || e) }; }
    if (vivo.current) { setOcupado(false); setPed(lerPedido()); } cx.avisar(d && d.ok ? 'Proposta recusada. O documento não mudou.' : (d && d.motivo) || 'Não deu para gravar a decisão.', { ic: d && d.ok ? 'check' : 'aviso', longo: true });
  } });

  if (ped === undefined) return <div className="pagina" aria-busy="true"><p className="abrindo-arq" role="status">Abrindo a proposta…</p></div>;
  if (!ped) return <div className="pagina"><p className="md-vazio" data-rv-erro>Esta proposta não está mais aqui, ou não é para você decidir.</p></div>;
  const pode = pendente && ped.posso;
  return (
    <div className="pagina rv-pg" data-revisao={ped.status}>
      <CabPagina titulo={'Revisão de ' + ped.nome} meta={<span className="rv-meta"><b className="rv-so-cel">Revisão de {ped.nome}</b>Pedida por {ped.por} em {dataHora(ped.em)}</span>}>
        <button type="button" className="btn sm" data-rv-abrir onClick={() => irPara('arq/' + ped.arq)}><Icone n="abrir" /><span>Abrir o documento</span></button>
        {pode && <button type="button" className="btn sm" data-rv-recusar disabled={ocupado} onClick={recusar}>Recusar</button>}
        {pode && <button type="button" className="btn sm primary" data-rv-aprovar disabled={ocupado || !vao.length} onClick={aprovar}><Icone n="check" /><span>{ocupado ? 'Aprovando…' : vao.length === ped.itens.length ? 'Aprovar' : `Aprovar ${vao.length} de ${ped.itens.length}`}</span></button>}
      </CabPagina>
      {!pendente && ped.decisao && <p className="rv-fim" data-rv-fim>{ped.status === 'aprovado' ? 'Aprovada' : 'Recusada'} por {ped.decisao.por} em {dataHora(ped.decisao.em)}.{ped.decisao.motivo && ' ' + ped.decisao.motivo}</p>}
      <p className="rv-motivo"><b>Motivo:</b> {ped.motivo}</p>
      {arq === false && <p className="md-vazio" data-rv-sem>{lendo ? 'Procurando o documento…' : 'O documento ainda não está neste aparelho. Se ele está na nuvem, chega em instantes.'}</p>}
      {arq && previa && (
        <div className="rv-corpo">
          <aside className="rv-lado" aria-label="Mudanças propostas">
            <h2>{ped.itens.length === 1 ? '1 mudança' : ped.itens.length + ' mudanças'}</h2>
            <ul className="rv-lista">{itens.map((x) => (
              <li key={x.aba + x.cel} data-rv-item={x.cel} data-rv-sit={x.sit} className={pendente && !marcado(x) ? 'fora' : ''}>
                {pode && podeMarcar(x) && <input type="checkbox" checked={marcado(x)} data-rv-marca={x.cel} aria-label={`Aplicar a mudança da célula ${x.cel}`} onChange={() => troca(x)} />}
                <button type="button" className="rv-ir" disabled={x.sit === 'sem'} onClick={() => { setAbaId(x.abaId); setFoco({ cel: x.cel }); }}>{x.aba} · {x.cel}</button>
                <AntesDepois x={x} />
                {pendente && x.sit !== 'ok' && <p className="rv-alerta">{SIT[x.sit]}{x.sit === 'mudou' && <> Agora está: <b>{x.agora === '' ? 'vazia' : x.agora}</b>.</>}</p>}
              </li>))}</ul>
          </aside>
          <div className="rv-meio">
            <AbasRevisao conteudo={previa} abaId={aba} aoMudar={setAbaId} conta={(i) => itens.filter((x) => x.abaId === i).length} />
            <FolhaRevisao conteudo={previa} abaId={aba} nome={ped.nome} mudadas={new Set((pendente ? vao : itens).filter((x) => x.abaId === aba).map((x) => x.cel))} foco={foco} />
          </div>
        </div>)}
    </div>
  );
}
