/* Vértice Docs v0.6.183 (etapa 0.8.5b) · a parte de tela do lançamento: janelas Lançar na pasta e Cancelar com motivo,
   Nova revisão, arquivar registro e a faixa do topo do registro aberto. Regras em lancamento.js; pastas em pastas.js. */
import { useState, useCallback, useEffect } from 'react';
import { Janela, Icone, dataHora, irPara } from '../ui/comum.jsx';
import { usarRegistro } from './usarPastas.js';
import { pastasEmVigor } from './pastas.js'; import { numeroProvisorio, comNumeroNovo, correnteDoRegistro, partesDoNumero } from './numerar.js'; /* v0.6.267 */
import { planoDoLancamento, dadosDoLancamento, fichaDoRegistro, mudancasObsoleto, cancelamento, mudancasArquivar, fichaDaRevisao, bloqueioRevisao,
  situacaoLanc, numeroComRev, revTexto, textoDoSelo, MOTIVO_MINIMO } from './lancamento.js';

/**
 * q = { banco, fichas, recarregar, avisar, abertoRef, salvar, setTravado, eu, login, pode }
 * Devolve { janela (o elemento), lancar(), cancelar(f?), novaRevisao(f?), arquivar(f, sim) }.
 */
export function usarLancamentos(q) {
  const [janela, setJanela] = useState(null); /* { qual: 'lancar' | 'cancelar', f } */
  useEffect(() => { if (!janela) return undefined; const f = () => setJanela(null); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, [janela]); /* v0.6.277: sair da tela fecha a janela */
  const reg = usarRegistro();
  const { banco, recarregar, avisar, abertoRef, salvar, setTravado, eu } = q;
  const fichaAberta = () => (abertoRef.current ? abertoRef.current.arquivo.ficha : null);

  const lancar = useCallback(() => {
    const f = fichaAberta();
    if (!f) { avisar('Abra a planilha, o documento ou o quadro que vai ser lançado.', { ic: 'aviso' }); return; }
    const pl = planoDoLancamento(q.fichas, f, { id: '-', sigla: 'X' });
    if (pl.erro && pl.erro !== 'Escolha a pasta.') { avisar(pl.erro, { ic: 'aviso' }); return; }
    setJanela({ qual: 'lancar', f });
  }, [q.fichas, avisar]); // eslint-disable-line react-hooks/exhaustive-deps

  /* v0.6.266: dentro do Cwork o número sai da nuvem. Devolve { numero } | { numero, aguarda } (sem internet) | { erro } */
  const nv = q.nuvem && q.nuvem.ligada && q.nuvem.pode && q.nuvem.reservar ? q.nuvem : null;
  const pedirNumero = async (sigla, ano) => { const r = await nv.reservar(sigla, ano); return r.rede ? { numero: numeroProvisorio(sigla, ano), aguarda: { sigla, ano } } : r; };

  const confirmarLancar = useCallback(async (pasta, plano0) => {
    if (!abertoRef.current) return 'O arquivo foi fechado.';
    let plano = plano0; const idAntes = abertoRef.current.arquivo.ficha.id;
    if (nv && !plano.substitui) { const r = await pedirNumero(pasta.sigla, new Date().getFullYear()); if (r.erro) return r.erro; plano = { ...plano, ...r }; }
    const atual = abertoRef.current;
    if (!atual || atual.arquivo.ficha.id !== idAntes) return 'O arquivo foi fechado.';
    const quem = eu(), agora = new Date().toISOString(), f = atual.arquivo.ficha;
    const lanc = dadosDoLancamento({ pasta, plano, quem, agora, modelo: plano.copia ? { id: f.id, codigo: f.codigo || '', nome: f.nome } : null });
    let novo;
    try {
      if (plano.copia) { /* documento interno: o registro é uma cópia; o modelo fica onde está */
        novo = fichaDoRegistro(f, lanc, { copia: true });
        await banco.criar({ ficha: novo, conteudo: structuredClone(atual.arquivo.conteudo) });
      } else {
        novo = fichaDoRegistro(f, lanc);
        salvar({ ...atual, arquivo: { ...atual.arquivo, ficha: novo } }, 'lançou', true); /* grava já, com o que está na tela */
        setTravado({ motivo: 'lancado' });
      }
      if (plano.substitui) { const ant = q.fichas.find((x) => x.id === plano.substitui); if (ant) await banco.mudarFicha(ant.id, mudancasObsoleto(ant, novo, quem, agora), 'ficou obsoleto'); }
    } catch (e) { return e && e.message ? e.message : 'Não deu para lançar neste aparelho.'; }
    setJanela(null);
    await recarregar();
    avisar(`${plano.aguarda ? `Lançado em ${pasta.nome}. Sem internet: o número chega quando ela voltar.` : `Lançado em ${pasta.nome} com o número ${numeroComRev(lanc)}.`}${plano.copia ? ' O modelo continua em Documentos internos.' : ''}${plano.substitui ? ' A revisão anterior ficou Obsoleta.' : ''}`,
      { ic: 'check', longo: true, acao: { rotulo: 'Ver na pasta', fazer: () => irPara('pastas/' + encodeURIComponent(pasta.id)) } });
    return '';
  }, [banco, salvar, setTravado, recarregar, avisar, q.fichas, nv]); // eslint-disable-line react-hooks/exhaustive-deps

  const cancelar = useCallback((f0) => {
    const f = f0 || fichaAberta();
    if (!f || situacaoLanc(f) !== 'lancado') { avisar(f && f.lanc ? (f.lanc.cancelado ? 'Este registro já está cancelado.' : 'Este registro já foi substituído (Obsoleto).') : 'Só um registro lançado se cancela. Rascunho vai para a lixeira.', { ic: 'aviso' }); return; }
    setJanela({ qual: 'cancelar', f });
  }, [avisar]); // eslint-disable-line react-hooks/exhaustive-deps

  const confirmarCancelar = useCallback(async (f, motivo) => {
    const c = cancelamento(f, motivo, eu());
    if (c.erro) return c.erro;
    await banco.mudarFicha(f.id, c.mudancas, 'cancelou', { motivo: c.mudancas.motivo });
    const atual = abertoRef.current;
    if (atual && atual.arquivo.ficha.id === f.id) await q.recarregarAberto();
    setJanela(null);
    await recarregar();
    avisar(`Registro ${numeroComRev(f.lanc)} cancelado. Ele continua guardado, com o motivo, nos Arquivados da pasta.`, { ic: 'check', longo: true });
    return '';
  }, [banco, recarregar, avisar]); // eslint-disable-line react-hooks/exhaustive-deps

  const novaRevisao = useCallback(async (f0) => {
    const f = f0 || fichaAberta();
    const bl = f ? bloqueioRevisao(q.fichas, f) : 'Abra o registro.';
    if (bl) { avisar(bl, { ic: 'aviso' }); return; }
    const r = await banco.abrir(f.id);
    if (!r) { avisar('Esse registro não está mais neste aparelho.', { ic: 'aviso' }); return; }
    const ficha = fichaDaRevisao(r.ficha, eu());
    try { await banco.criar({ ficha, conteudo: r.conteudo }); } catch (e) { avisar(e.message, { ic: 'aviso' }); return; }
    await recarregar();
    irPara('arq/' + ficha.id);
    avisar(`Revisão ${revTexto(ficha.rev)} criada para editar. O registro ${f.lanc.numero} continua igual até você lançar esta revisão.`, { ic: 'check', longo: true });
  }, [banco, recarregar, avisar, q.fichas]); // eslint-disable-line react-hooks/exhaustive-deps

  const arquivar = useCallback(async (f, sim) => {
    await banco.mudarFicha(f.id, mudancasArquivar(f, sim, eu()), sim ? 'arquivou' : 'desarquivou');
    await recarregar();
    avisar(sim ? `${numeroComRev(f.lanc)} foi para os Arquivados da pasta.` : `${numeroComRev(f.lanc)} voltou para os Lançamentos.`, { ic: 'check' });
  }, [banco, recarregar, avisar]); // eslint-disable-line react-hooks/exhaustive-deps

  /* v0.6.267: número repetido (de quando cada aparelho contava sozinho): dá um número novo a este e às revisões anteriores dele */
  const numeroNovo = useCallback(async (f) => {
    const p = partesDoNumero(f.lanc.numero); if (!nv || !p) return;
    const r = await pedirNumero(p.sigla, p.ano); if (r.erro) { avisar(r.erro, { ic: 'aviso' }); return; }
    const agora = new Date().toISOString();
    for (const x of correnteDoRegistro(q.fichas, f)) await banco.mudarFicha(x.id, comNumeroNovo(x, r.numero, eu(), agora, x.id === f.id ? r.aguarda : null), 'trocou o número', { de: f.lanc.numero });
    await recarregar(); const a = abertoRef.current; if (a && a.arquivo.ficha.id === f.id) await q.recarregarAberto();
    avisar(r.aguarda ? 'Sem internet: o número novo chega quando ela voltar.' : `${f.nome} agora é ${r.numero}. O número antigo (${f.lanc.numero}) ficou no histórico.`, { ic: 'check', longo: true });
  }, [banco, recarregar, avisar, q.fichas, nv]); // eslint-disable-line react-hooks/exhaustive-deps

  const vigor = pastasEmVigor(reg, q.login);
  const el = !janela ? null : janela.qual === 'lancar'
    ? <JanelaLancar f={janela.f} fichas={q.fichas} pastas={vigor.lista} nuvem={nv} aoFechar={() => setJanela(null)} aoLancar={confirmarLancar} />
    : <JanelaCancelar f={janela.f} aoFechar={() => setJanela(null)} aoCancelar={(m) => confirmarCancelar(janela.f, m)} />;
  return { janela: el, lancar, cancelar, novaRevisao, arquivar, numeroNovo: nv ? numeroNovo : null };
}

function JanelaLancar({ f, fichas, pastas, nuvem, aoFechar, aoLancar }) {
  const daRevisao = f.revisaoDe ? pastas.find((p) => p.id === f.revisaoDe.pasta) : null;
  const opcoes = pastas.filter((p) => !p.doCwork || p.salvar);
  const [id, setId] = useState((daRevisao && opcoes.includes(daRevisao) ? daRevisao : opcoes[0] || {}).id || '');
  const [erro, setErro] = useState('');
  const [indo, setIndo] = useState(false);
  const pasta = opcoes.find((p) => p.id === id);
  const plano = planoDoLancamento(fichas, f, pasta);
  /* v0.6.266: com a nuvem, o número mostrado é o próximo da nuvem (previsto); o de verdade é reservado ao tocar em Lançar */
  const daNuvem = !!(nuvem && pasta && !plano.erro && !plano.substitui), sg = daNuvem ? pasta.sigla : '', [prev, setPrev] = useState(undefined); /* undefined: perguntando; null: sem internet */
  useEffect(() => { if (!sg) return undefined; let vivo = true; setPrev(undefined); nuvem.prever(sg, new Date().getFullYear()).then((n) => { if (vivo) setPrev(n); }); return () => { vivo = false; }; }, [sg]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Janela titulo="Lançar na pasta" icone="pasta" subtitulo={f.nome} aoFechar={aoFechar} classe="pst-janela lc-janela"
      rodape={<><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-lc-confirmar disabled={!!plano.erro || indo} onClick={async () => { setIndo(true); const e = await aoLancar(pasta, plano); if (e) { setErro(e); setIndo(false); } }}>{indo ? 'Lançando' : 'Lançar'}</button></>}>
      <div className="janela-c pst-campos">
        {!opcoes.length ? <p className="rg-alerta nivel-stop" data-lc-sem-pasta>Não há pasta onde você possa lançar.</p> : <>
          <section className="rg-cartao"><span className="rg-cab">Onde fica</span>
            <label className="campo"><span>Pasta</span>
              <select data-foco data-lc-pasta value={id} onChange={(ev) => { setId(ev.target.value); setErro(''); }}>
                {opcoes.map((p) => <option key={p.id} value={p.id}>{p.nome} ({p.sigla})</option>)}
              </select>
            </label>
            {!plano.erro && <div className="lc-numero" data-lc-numero><span>Número</span><b>{!daNuvem ? plano.numero : prev || (prev === null ? 'Aguardando' : 'Buscando na nuvem')}</b>{plano.rev ? <em>{revTexto(plano.rev)}</em> : null}</div>}
          </section>
          {daNuvem && prev === null && <p className="rg-alerta nivel-information" data-lc-sem-internet>Sem internet. Dá para lançar assim mesmo: o registro fica travado e recebe o número quando a internet voltar.</p>}
          {plano.substitui && <p className="rg-alerta nivel-information" data-lc-substitui>Esta é a {revTexto(plano.rev)} do registro {plano.numero}. Ao lançar, a revisão anterior vira Obsoleta (fica guardada, só para ler).</p>}
          {plano.revisaoPerdida && <p className="rg-alerta nivel-warning">A revisão anterior não está mais vigente nesta pasta: este lançamento ganha um número novo.</p>}
          <p className="rg-alerta nivel-warning" data-lc-regra>Depois de lançado, o {plano.copia ? 'registro (uma cópia deste modelo)' : 'arquivo'} fica só para ler e não vai para a lixeira. Para tirar, só Cancelar com motivo; para mudar, Nova revisão.</p>
        </>}
        {(erro || (plano.erro && pasta)) && <p className="rg-alerta nivel-stop" data-lc-erro>{erro || plano.erro}</p>}
      </div>
    </Janela>
  );
}

function JanelaCancelar({ f, aoFechar, aoCancelar }) {
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState('');
  const curto = motivo.trim().length < MOTIVO_MINIMO;
  return (
    <Janela titulo="Cancelar com motivo" icone="arquivar" subtitulo={numeroComRev(f.lanc) + ' · ' + f.nome} aoFechar={aoFechar} classe="pst-janela lc-janela"
      rodape={<><button type="button" className="btn sm" onClick={aoFechar}>Voltar</button><button type="button" className="btn sm perigo" data-lc-confirmar-cancelar disabled={curto} onClick={async () => { const e = await aoCancelar(motivo); if (e) setErro(e); }}>Cancelar registro</button></>}>
      <div className="janela-c pst-campos">
        <p className="rg-alerta nivel-warning">O registro não é apagado: ele fica guardado nos Arquivados da pasta, marcado como Cancelado, com o motivo, quem cancelou e quando.</p>
        <label className="campo"><span>Motivo (obrigatório)</span><textarea data-foco data-lc-motivo rows={3} maxLength={300} value={motivo} placeholder="Ex.: lançado na pasta errada" onChange={(ev) => { setMotivo(ev.target.value); setErro(''); }} /></label>
        {erro && <p className="rg-alerta nivel-stop" data-lc-erro>{erro}</p>}
      </div>
    </Janela>
  );
}

/** A faixa do topo do registro aberto: o selo e o que dá para fazer. */
export function FaixaRegistro({ f, cx }) {
  const s = situacaoLanc(f);
  return (
    <div className={'faixa-aviso lc-faixa lc-' + s} role="status" data-lc-faixa={s}>
      <Icone n={s === 'lancado' ? 'cadeado' : 'arquivar'} /><span>{textoDoSelo(f, dataHora)}. Só para ler.{f.lanc.aguarda ? ' O número chega quando a internet voltar.' : ''}</span>
      {s === 'lancado' && <>
        <button type="button" className="btn sm" data-lc-revisao disabled={!!cx.bloqueado('arquivo.novaRevisao')} onClick={() => cx.executar('arquivo.novaRevisao')}><Icone n="revisao" />Nova revisão</button>
        {!cx.bloqueado('arquivo.cancelar') && <button type="button" className="btn sm" data-lc-cancelar onClick={() => cx.executar('arquivo.cancelar')}>Cancelar com motivo</button>}
      </>}
      <button type="button" className="btn sm" data-lc-pasta onClick={() => irPara('pastas/' + encodeURIComponent(f.lanc.pasta))}><Icone n="pasta" />Ver na pasta</button>
    </div>
  );
}
