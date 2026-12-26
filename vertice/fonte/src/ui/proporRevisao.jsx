/* Vértice Docs · v0.6.270: "Propor mudança" no modo documento, para quem só lê. A pessoa escreve numa cópia (o rascunho fica guardado no
   aparelho), diz o motivo e envia; o documento de verdade não muda até o superior ou o Administrador aprovar (Cwork, vtrev.js). */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icone, dataHora } from './comum.jsx';
import { FolhaRevisao, AbasRevisao, AntesDepois } from './folhaRevisao.jsx';
import { proporNaCelula, mudancas, avaliar, aplicarItens, lerRascunho, guardarRascunho, MAX_ITENS } from '../planilha/revisao.js';
import { Motor } from '../planilha/motor.js'; import { chave } from '../planilha/ref.js';
import { portaRevisoes, respostasVistas, marcarVista } from '../ponte/revisoes.js';

const guarda = () => { try { return window.localStorage; } catch { return null; } };
export const temRascunho = (uid, arq) => { const g = guarda(); return g ? lerRascunho(g, uid, arq) : null; };

/** A faixa em cima da folha: a proposta que espera, a resposta que chegou ou o rascunho parado. */
export function SituacaoRevisao({ revisoes, rascunho, aoContinuar }) {
  const [, redesenha] = useState(0), minhas = revisoes.filter((r) => r.minha), vistas = respostasVistas();
  const espera = minhas.filter((r) => r.status === 'pendente'), resp = minhas.find((r) => r.status !== 'pendente' && r.decisao && !vistas.has(r.id));
  if (!espera.length && !resp && !rascunho) return null;
  return (
    <div className="rv-sit" role="status">
      {resp && <p className={'rv-resp ' + (resp.status === 'aprovado' ? 'ok' : 'nao')} data-rv-resposta={resp.status}><span><b>{resp.status === 'aprovado' ? 'Sua proposta foi aprovada' : 'Sua proposta foi recusada'}</b> por {resp.decisao.por} em {dataHora(resp.decisao.em)}.{resp.decisao.motivo && ' ' + resp.decisao.motivo}</span><button type="button" className="btn sm" data-rv-visto onClick={() => { marcarVista(resp.id); redesenha((n) => n + 1); }}>Entendi</button></p>}
      {espera.length > 0 && <p data-rv-espera><span>{espera.length === 1 ? `Sua proposta de ${dataHora(espera[0].em)} espera a decisão de ${espera[0].para || 'quem aprova'}.` : `${espera.length} propostas suas esperam a decisão.`}</span></p>}
      {rascunho && <p data-rv-rascunho><span>Você tem um rascunho que ainda não foi enviado ({rascunho.itens.length === 1 ? '1 mudança' : rascunho.itens.length + ' mudanças'}).</span><button type="button" className="btn sm" data-rv-continuar onClick={aoContinuar}>Continuar</button></p>}
    </div>
  );
}

export function ProporRevisao({ ficha, original, abaInicial, login, avisar, perguntar, aoSair }) {
  const g = guarda(), uid = login.uid, arq = ficha.id;
  const inicio = useMemo(() => { /* o rascunho guardado volta; o que já mudou no documento desde então fica de fora */
    const r = g && lerRascunho(g, uid, arq); if (!r) return { conteudo: original, tocadas: [], motivo: '', fora: 0 };
    const l = avaliar(original, r.itens), bons = l.filter((x) => x.sit === 'ok');
    return { conteudo: aplicarItens(original, bons), tocadas: bons.map((x) => ({ abaId: x.abaId, k: x.cel })), motivo: r.motivo || '', fora: l.filter((x) => x.sit !== 'ok' && x.sit !== 'ja').length };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [conteudo, setConteudo] = useState(inicio.conteudo), [tocadas, setTocadas] = useState(inicio.tocadas), [motivo, setMotivo] = useState(inicio.motivo);
  const [abaId, setAbaId] = useState(abaInicial), [foco, setFoco] = useState(null), [enviando, setEnviando] = useState(false), [erro, setErro] = useState('');
  const itens = useMemo(() => mudancas(original, conteudo, tocadas), [original, conteudo, tocadas]);
  const feito = useRef(false), campoMotivo = useRef(null);
  useEffect(() => { if (inicio.fora) avisar(`${inicio.fora === 1 ? 'Uma mudança do rascunho saiu' : inicio.fora + ' mudanças do rascunho saíram'}: o documento mudou nessas células depois.`, { ic: 'aviso', longo: true }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!g || feito.current) return; guardarRascunho(g, uid, arq, { itens, motivo, em: new Date().toISOString() }); }, [itens, motivo, g, uid, arq]);

  const guardar = (f, texto) => {
    const r = proporNaCelula(conteudo, new Motor(conteudo), abaId, f.l, f.c, texto);
    if (r.erro) { avisar(r.erro, { ic: 'aviso', longo: true }); return false; }
    if (r.aviso) avisar(r.aviso, { ic: 'aviso', longo: true });
    setConteudo(r.conteudo); setTocadas((t) => [...t, { abaId, k: chave(f.l, f.c) }]); return true;
  };
  const desfazer = (x) => setConteudo((c) => { const o = original.abas[x.abaId].cel[x.cel], cel = { ...c.abas[x.abaId].cel }; if (o) cel[x.cel] = o; else delete cel[x.cel]; return { ...c, abas: { ...c.abas, [x.abaId]: { ...c.abas[x.abaId], cel } } }; });
  const sair = () => { if (itens.length) avisar('O rascunho ficou guardado neste aparelho.', { ic: 'check' }); aoSair(); };
  const descartar = () => perguntar({ titulo: 'Descartar o rascunho?', texto: 'As mudanças que você escreveu aqui se perdem. O documento continua como está.', confirmar: 'Descartar', perigo: true, aoConfirmar: () => { feito.current = true; if (g) guardarRascunho(g, uid, arq, null); aoSair(); } });
  const enviar = async () => {
    if (enviando) return;
    if (motivo.trim().length < 3) { setErro('Escreva por que o documento deve mudar.'); if (campoMotivo.current) campoMotivo.current.focus(); return; }
    if (itens.length > MAX_ITENS) { setErro(`São ${itens.length} células: mande até ${MAX_ITENS} por vez.`); return; }
    const porta = portaRevisoes(); if (!porta) { setErro('O Cwork não respondeu. O rascunho continua guardado aqui.'); return; }
    setEnviando(true); setErro('');
    let r; try { r = await porta.pedir({ arq, nome: ficha.nome, versao: (ficha.nuvem && ficha.nuvem.versao) || 0, motivo: motivo.trim(), itens }); } catch (e) { r = { ok: false, motivo: String((e && e.message) || e) }; }
    setEnviando(false);
    if (!r || !r.ok) { setErro((r && r.motivo) || 'Não deu para enviar. O rascunho continua guardado aqui.'); return; }
    feito.current = true; if (g) guardarRascunho(g, uid, arq, null);
    avisar('Proposta enviada' + (r.para ? ' para ' + r.para : '') + '. Você recebe a resposta no sino do Cwork.', { ic: 'check', longo: true }); aoSair();
  };

  return (
    <div className="md rv" data-propor={arq}>
      <header className="md-barra">
        <button type="button" className="iconbtn md-bt" data-rv-voltar aria-label="Voltar para o documento" title="Voltar para o documento" onClick={sair}><Icone n="setaEsq" /></button>
        <span className="md-nome" title={ficha.nome}>{ficha.nome}<small>Proposta de mudança</small></span>
      </header>
      <div className="md-corpo">
        <div className="rv-meio">
          <AbasRevisao conteudo={conteudo} abaId={abaId} aoMudar={setAbaId} conta={(id) => itens.filter((x) => x.abaId === id).length} />
          <FolhaRevisao conteudo={conteudo} abaId={abaId} nome={ficha.nome} mudadas={new Set(itens.filter((x) => x.abaId === abaId).map((x) => x.cel))} aoGuardar={guardar} foco={foco} />
        </div>
        <aside className="rv-lado" aria-label="Mudanças propostas">
          <h2>{itens.length === 0 ? 'Nenhuma mudança ainda' : itens.length === 1 ? '1 mudança' : itens.length + ' mudanças'}</h2>
          {itens.length === 0 ? <p className="rv-dica">Toque na célula que deve mudar e escreva. O documento de verdade não muda: quem decide é o seu superior ou o Administrador.</p>
            : <ul className="rv-lista">{itens.map((x) => (
              <li key={x.abaId + x.cel} data-rv-item={x.cel}>
                <button type="button" className="rv-ir" onClick={() => { setAbaId(x.abaId); setFoco({ cel: x.cel }); }}>{x.aba} · {x.cel}</button>
                <button type="button" className="iconbtn" data-rv-tirar={x.cel} aria-label={'Desfazer a mudança da célula ' + x.cel} title="Desfazer esta mudança" onClick={() => desfazer(x)}><Icone n="desfazer" /></button>
                <AntesDepois x={x} />
              </li>))}</ul>}
          {itens.length > 0 && (
            <div className="rv-pe">
              <label className="campo-t">Por que deve mudar?
                <textarea ref={campoMotivo} rows={2} maxLength={500} value={motivo} data-rv-motivo onChange={(ev) => { setMotivo(ev.target.value); setErro(''); }} />
                <span className="erro-t" role="alert">{erro}</span></label>
              <div className="rv-bts"><button type="button" className="btn sm" data-rv-descartar onClick={descartar}>Descartar</button><button type="button" className="btn sm primary" data-rv-enviar disabled={enviando} onClick={enviar}>{enviando ? 'Enviando…' : 'Enviar proposta'}</button></div>
            </div>)}
        </aside>
      </div>
    </div>
  );
}
