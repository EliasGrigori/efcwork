/* Vértice Docs · Documento (v0.6.107, 4ª parte da v0.7.0): o painel Localizar e Substituir e a janela do Link.
   O painel fica em cima da folha (como o do Word, sem travar o texto): os achados aparecem pintados enquanto se digita. */
import { useEffect, useRef, useState } from 'react';
import { Icone, Janela, usarEsc } from '../ui/comum.jsx';

export function PainelBusca({ busca, substituir: comSubstituir, podeEditar, aoFechar, n, inicial = '' }) {
  const [q, setQ] = useState(inicial);
  useEffect(() => { if (inicial) setQ(inicial); }, [inicial]); /* v0.6.282 */
  const [novo, setNovo] = useState('');
  const [caso, setCaso] = useState(false);
  const [palavra, setPalavra] = useState(false);
  const [troca, setTroca] = useState(comSubstituir && podeEditar);
  const [msg, setMsg] = useState('');
  const ref = useRef(null);
  useEffect(() => { setTroca(comSubstituir && podeEditar); }, [comSubstituir, podeEditar]);
  useEffect(() => { const i = ref.current && ref.current.querySelector('[data-busca-q]'); if (i) { i.focus(); i.select(); } }, [comSubstituir]);
  useEffect(() => { busca.procurar(q, { caso, palavra }); setMsg(''); }, [q, caso, palavra]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => busca.fechar(), []); // eslint-disable-line react-hooks/exhaustive-deps
  usarEsc(aoFechar, true, ref);
  const e = busca.estado();
  const conta = !q ? '' : e.total ? `${e.atual + 1} de ${e.total}` : 'Nada achado';
  return (
    <div className="dc-busca" ref={ref} role="search" aria-label="Localizar no documento" data-busca data-n={n}>
      <div className="linha">
        <input type="text" value={q} placeholder="Localizar no documento" data-busca-q aria-label="Localizar"
          onChange={(ev) => setQ(ev.target.value)} onKeyDown={(ev) => { if (ev.key === 'Enter') { ev.preventDefault(); if (ev.shiftKey) busca.anterior(); else busca.proxima(); } }} />
        <span className="conta" data-busca-conta aria-live="polite">{conta}</span>
        <button type="button" className="btn sm ic" title="Anterior (Shift+Enter)" aria-label="Anterior" data-busca-ant disabled={!e.total} onClick={() => busca.anterior()}><span className="dc-vira"><Icone n="chevron" /></span></button>
        <button type="button" className="btn sm ic" title="Próxima (Enter)" aria-label="Próxima" data-busca-prox disabled={!e.total} onClick={() => busca.proxima()}><span className="dc-baixo"><Icone n="chevron" /></span></button>
        <button type="button" className="btn sm ic" title="Fechar (Esc)" aria-label="Fechar" data-busca-fechar onClick={aoFechar}><Icone n="x" /></button>
      </div>
      <div className="linha op">
        <label><input type="checkbox" checked={caso} data-busca-caso onChange={(ev) => setCaso(ev.target.checked)} /> Diferenciar maiúsculas</label>
        <label><input type="checkbox" checked={palavra} onChange={(ev) => setPalavra(ev.target.checked)} /> Palavra inteira</label>
        <span style={{ flex: 1 }} />
        {podeEditar && !troca && <button type="button" className="btn sm" data-busca-abrir-troca onClick={() => setTroca(true)}>Substituir</button>}
      </div>
      {troca && (
        <>
          <div className="linha"><input type="text" value={novo} placeholder="Substituir por" data-busca-novo aria-label="Substituir por" onChange={(ev) => setNovo(ev.target.value)} /></div>
          <div className="linha">
            <span style={{ flex: 1 }} />
            <button type="button" className="btn sm" data-busca-trocar disabled={!e.total} onClick={() => busca.substituir(novo)}>Substituir</button>
            <button type="button" className="btn sm primary" data-busca-trocar-tudo disabled={!e.total} onClick={() => { const k = busca.substituirTudo(novo); setMsg(`${k} ${k === 1 ? 'troca feita' : 'trocas feitas'}. Ctrl+Z desfaz.`); }}>Substituir tudo</button>
          </div>
        </>
      )}
      {msg && <p role="status" className="loc-msg" data-busca-msg>{msg}</p>}
    </div>
  );
}

export function JanelaLink({ dados, aoOk, aoRemover, aoFechar }) {
  const [texto, setTexto] = useState(dados.texto || '');
  const [endereco, setEndereco] = useState(dados.endereco || '');
  const ok = () => { if (endereco.trim()) aoOk(texto, endereco); };
  return (
    <Janela titulo={dados.editando ? 'Editar link' : 'Inserir link'} icone="link" aoFechar={aoFechar} classe="rg-jan"
      rodape={(
        <>
          {dados.editando && <button type="button" className="btn sm" data-link-remover onClick={aoRemover}>Remover link</button>}
          <span style={{ flex: 1 }} />
          <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
          <button type="button" className="btn sm primary" data-link-ok disabled={!endereco.trim()} onClick={ok}>OK</button>
        </>
      )}>
      <div className="janela-c">
        <section className="rg-cartao">
          <label className="campo rg-campo"><span>Texto para exibir</span><input value={texto} data-link-texto onChange={(ev) => setTexto(ev.target.value)} onKeyDown={(ev) => { if (ev.key === 'Enter') ok(); }} /></label>
          <label className="campo rg-campo"><span>Endereço</span><input value={endereco} data-foco data-link-endereco placeholder="exemplo.com.br ou nome@exemplo.com" onChange={(ev) => setEndereco(ev.target.value)} onKeyDown={(ev) => { if (ev.key === 'Enter') ok(); }} /></label>
        </section>
      </div>
    </Janela>
  );
}
