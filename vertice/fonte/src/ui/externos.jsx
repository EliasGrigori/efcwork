/* Vértice Docs v0.6.82 · Documentos externos: PDFs guardados no Vértice (decisão do Elias de 27/11 06:59:
   todo documento mora só no Vértice; o Cwork guarda só a ligação). O PDF importado aqui ou pelo Cwork
   (Documentos › Impressos) entra numa das 5 pastas e sobe para a nuvem como os outros arquivos.
   Ver, imprimir, baixar e trocar pela versão nova; quem não salva só vê, imprime e baixa. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ativos, criarArquivo, carimbar } from '../nucleo/modelo.js';
import { conteudoDoArquivo, blobDoPdf, nomeSemExtensao, tipoDoArquivo } from '../nucleo/pdf.js';
import { Janela, Icone, dataHora } from './comum.jsx';
import { CabPagina, SeloTotal, TabelaArquivos, Tr } from './listas.jsx';
import { useFiltro, LimparFiltros, aplicarFiltro, FILTRO_PADRAO, BotaoDetalhes, COL_NOME, COL_QUANDO, COL_ACOES } from './paginas.jsx';
import { usarTabela } from './colunas.jsx';
import { filtrarPorColunas, temAlgoParaLimpar } from './tabelaColunas.js';
import { Situacao, dadosDoArquivo } from './gaveta.jsx';
import { situacaoNuvem } from './internos.jsx';
import { SUBABAS } from '../ponte/ponte.js';
import { pastaVisivel, podeSalvarNaPasta } from '../nucleo/loginCwork.js'; import { loginDoCwork } from '../nucleo/quem.js'; /* v0.6.99: pastas() */
import { situacaoValidade, conferirValidade, validadeDaFicha, mudancasSubstituido, anteriores, dataBr } from '../pastas/validade.js'; /* v0.6.184 (0.8.5c) */
import './externos.css';

/* "Abrir" um PDF (de qualquer lista do Vértice) vem para cá: App manda para #/externos e pede para ver */
const PEDIDO = { id: null, pagina: 0 };
export function verPdfDepois(id, pagina = 0) { PEDIDO.id = id; PEDIDO.pagina = pagina; /* v0.6.285: aberto na página do achado */ try { dispatchEvent(new CustomEvent('vt-ver-pdf', { detail: id })); } catch { /* sem janela (node) */ } }

/* v0.6.225: o tamanho do arquivo escolhido (e que a foto vira PDF) */
const tamanhoTx = (f) => (f.size >= 1048576 ? (f.size / 1048576).toFixed(1).replace('.', ',') + ' MB' : Math.max(1, Math.round(f.size / 1024)) + ' KB') + (tipoDoArquivo(f) === 'foto' ? ' · a foto vira um PDF' : '');
const paginasTx = (n) => (n ? n + (n === 1 ? ' página' : ' páginas') : '');
/* v0.6.184: a coluna Validade (selo 60/30/7 dias; vencido em vermelho), ordenada pelos dias que faltam */
const COL_VALIDADE = { id: 'validade', rot: 'Validade', cls: 'c-validade', tipo: 'num', v: (x) => { const s = situacaoValidade(x); return s.dias === null ? 1e6 : s.dias; }, txt: (x) => situacaoValidade(x).texto };
const colunasExternos = (nuvem) => [
  { id: 'codigo', rot: 'Código', cls: 'c-codigo', v: (x) => x.codigo || '' }, COL_NOME, COL_VALIDADE, COL_QUANDO,
  { id: 'nuvem', rot: 'Nuvem', cls: 'c-nuvem', v: (x) => situacaoNuvem(nuvem, x) }, COL_ACOES,
];

export function DocsExternos({ fichas, lendo, nuvem, cx, editar }) {
  const todos = useMemo(() => ativos(fichas).filter((f) => f.tipo === 'pdf' && !f.substituido), [fichas]); /* v0.6.184: o substituído fica guardado, fora da lista (ver na gaveta do vigente) */
  const [f] = useFiltro('externos');
  const colunas = colunasExternos(nuvem);
  const st = usarTabela('externos');
  const lg = loginDoCwork(), destinos = SUBABAS.filter((n) => podeSalvarNaPasta(lg, n)), vistos = todos.filter((x) => !x.pastaNome || pastaVisivel(lg, x.pastaNome)); /* v0.6.99: só as pastas que a pessoa lê */
  const base = aplicarFiltro([...vistos].sort((a, b) => (b.alteradoEm || '').localeCompare(a.alteradoEm || '')), FILTRO_PADRAO);
  const lista0 = filtrarPorColunas(base, colunas, st);
  const [escolhida, setSub] = useState(null);
  const abas = [...SUBABAS.filter((n) => pastaVisivel(lg, n)), ...new Set(vistos.map((x) => x.pastaNome || 'Sem pasta').filter((n) => !SUBABAS.includes(n)))];
  const pastaDe = (x) => x.pastaNome || 'Sem pasta';
  const qt = (n) => lista0.filter((x) => pastaDe(x) === n).length;
  const sub = escolhida && abas.includes(escolhida) ? escolhida : abas.find(qt) || abas[0];
  const lista = lista0.filter((x) => pastaDe(x) === sub);
  const pode = cx.pode('arquivo.criar') && (!nuvem || !nuvem.ligada || nuvem.pode);
  const [importar, setImportar] = useState(null); /* { pasta } ou v0.6.184: { renovar: ficha } | { dados: ficha } */
  const [ver, setVer] = useState(null); /* id */
  useEffect(() => {
    if (PEDIDO.id) { setVer(PEDIDO.id); PEDIDO.id = null; }
    const ouvir = (ev) => { setVer(ev.detail); PEDIDO.id = null; };
    addEventListener('vt-ver-pdf', ouvir);
    return () => removeEventListener('vt-ver-pdf', ouvir);
  }, []);
  return (
    <div className="pagina pg-lista internos externos">
      <CabPagina titulo="Documentos externos" meta={<SeloTotal n={lista0.length} total={vistos.length} unidade={['PDF', 'PDFs']} lendo={lendo} />}>
        {pode && destinos.length > 0 && <button type="button" className="btn pg-novo" data-ext-importar onClick={() => setImportar({ pasta: destinos.includes(sub) ? sub : destinos[Math.min(1, destinos.length - 1)] })}><Icone n="importar" />Importar PDF</button>}
      </CabPagina>
      <div className="efl-abas-linha">
        <div className="int-abas" role="tablist" aria-label="Pastas dos documentos externos">
          {abas.map((n) => (
            <button key={n} type="button" role="tab" aria-selected={sub === n} className={'int-aba' + (sub === n ? ' on' : '')} data-ext-sub={n} onClick={() => setSub(n)}>
              {n}{qt(n) ? <span className="qt">{qt(n)}</span> : null}
            </button>
          ))}
        </div>
        <div className="efl-ferramentas">{temAlgoParaLimpar(st) && <LimparFiltros tabela="externos" />}</div>
      </div>
      <TabelaArquivos nome="externos" rotulo={'Documentos externos: ' + sub} colunas={colunas} itens={lista} base={base.filter((x) => pastaDe(x) === sub)} unidade={['PDF', 'PDFs']} lendo={lendo} reinicia={sub + '|' + f.q + '|' + f.ordem}
        vazio={vistos.length ? `Nenhum PDF em ${sub}.` : 'Os PDFs que vêm de fora (certificados, laudos, normas, POPs em PDF) ficam aqui, separados pelas 5 pastas. Use "Importar PDF" (ou a foto de um papel).'}
        detalhe={(x) => { const d = dadosDoArquivo(x, cx, { situacoes: [situacaoValidade(x), { tom: x.nuvem && x.nuvem.versao ? 'ok' : '', texto: situacaoNuvem(nuvem, x) }], acoes: [
          { id: 'ver', rotulo: 'Ver o PDF', ic: 'pdf', tipo: 'ouro', fazer: () => setVer(x.id) },
          ...(pode ? [{ id: 'renovar', rotulo: 'Renovar', ic: 'atualizar', fazer: () => setImportar({ renovar: x }) }, { id: 'validade', rotulo: 'Validade e dados', ic: 'data', fazer: () => setImportar({ dados: x }) }] : []),
          { id: 'subaba', rotulo: 'Pasta e código', ic: 'renomear', fazer: () => editar(x) },
        ] });
          const v = x.validade || {}, ant = anteriores(fichas, x);
          if (ant.length) d.acoes = [...d.acoes, { id: 'anterior', rotulo: 'Ver a versão anterior', ic: 'historico', fazer: () => setVer(ant[0].id) }];
          return { ...d, linhas: [...d.linhas, ['Validade', v.naoVence ? 'Não vence' : v.ate ? dataBr(v.ate) : 'Não informada'], ...(v.emissor ? [['Emissor', v.emissor]] : []), ...(v.numero ? [['Número', v.numero]] : []),
            ...ant.map((a) => ['Substituído em ' + dataHora(a.substituido.em), a.nome + (a.validade && a.validade.ate ? ' (valia até ' + dataBr(a.validade.ate) + ')' : '')])] }; }}
        linha={(x, extra) => (
          <Tr className={'arq' + (extra.naGaveta ? ' na-gaveta' : '')} key={x.id} data-id={x.id}>
            <td className="c-codigo">{x.codigo || ''}</td>
            <td className="c-nome">
              <button type="button" className="abre" title={x.nome} data-ext-ver={x.id} onClick={() => setVer(x.id)}>
                <span className="ri"><Icone n="pdf" /></span>
                <span className="txt"><b>{x.nome}</b><span className="so-cel">{x.codigo ? x.codigo + ' ' : ''}<Situacao tom={situacaoValidade(x).tom}>{situacaoValidade(x).texto}</Situacao></span></span>
              </button>
            </td>
            <td className="c-validade">{(() => { const sv = situacaoValidade(x); return <Situacao tom={sv.tom} data-ext-validade={x.id} data-estado={sv.estado}>{sv.texto}</Situacao>; })()}</td>
            <td className="c-quando">{dataHora(x.alteradoEm)}</td>
            <td className="c-nuvem"><Situacao tom={x.nuvem && x.nuvem.versao ? 'ok' : ''} data-int-nuvem={x.id}>{situacaoNuvem(nuvem, x)}</Situacao></td>
            <td className="c-acoes"><span className="acoes">
              <BotaoDetalhes nome={x.nome} extra={extra} />
              <button type="button" className="iconbtn" aria-label={'Pasta e código: ' + x.nome} title="Pasta e código" onClick={() => editar(x)}><Icone n="renomear" /></button>
            </span></td>
          </Tr>
        )} />
      {importar && <JanelaImportarPdf pasta={importar.pasta} renovar={importar.renovar} dados={importar.dados} cx={cx} aoFechar={() => setImportar(null)} />}
      {ver && <VerPdf id={ver} cx={cx} pode={pode} aoFechar={() => setVer(null)} renovar={(f) => { setVer(null); setImportar({ renovar: f }); }} />}
    </div>
  );
}

/** As pastas em que a pessoa pode guardar PDF (as mesmas do botão Importar PDF). */
export const destinosDoPdf = () => SUBABAS.filter((n) => podeSalvarNaPasta(loginDoCwork(), n));

/** Importar um PDF (ou a foto de um papel, que vira PDF) para uma das 5 pastas.
    v0.6.184: com validade (ou "Não vence"), emissor e número; renovar = arquivo novo e validade nova (o anterior vira Substituído);
    dados = só mudar a validade, o emissor e o número de um PDF que já está aqui. */
export function JanelaImportarPdf({ pasta, cx, aoFechar, trocar, renovar, dados, arquivoInicial }) { /* v0.6.225: arquivoInicial = solto em cima do app */
  const base = renovar || dados || trocar || null, vb = (base && base.validade) || {};
  const [arq, setArq] = useState(null), [nome, setNome] = useState(base ? base.nome : ''), [onde, setOnde] = useState(() => { const d = destinosDoPdf(); return pasta || d[Math.min(1, d.length - 1)] || SUBABAS[1]; });
  const [ate, setAte] = useState(dados ? vb.ate || '' : ''), [naoVence, setNaoVence] = useState(dados ? !!vb.naoVence : !!(renovar && vb.naoVence));
  const [emissor, setEmissor] = useState(vb.emissor || ''), [numero, setNumero] = useState(dados ? vb.numero || '' : '');
  const [erro, setErro] = useState(''), [indo, setIndo] = useState(false);
  const escolher = (fl) => { setErro(''); if (!fl) return; if (!tipoDoArquivo(fl)) { setErro('Escolha um PDF ou a foto de um papel (JPG ou PNG).'); return; } setArq(fl); if (!base && !nome) setNome(nomeSemExtensao(fl.name)); };
  useEffect(() => { if (arquivoInicial) escolher(arquivoInicial); }, [arquivoInicial]); // eslint-disable-line react-hooks/exhaustive-deps
  const campoArq = useRef(null), [sobre, setSobre] = useState(false);
  const comValidade = !trocar;
  const erroV = comValidade ? conferirValidade({ ate, naoVence }) : '';
  const ok = (dados || arq) && (trocar || dados || renovar || (nome.trim() && onde)) && !erroV && !indo;
  const fazer = async () => {
    setIndo(true); setErro('');
    try {
      const validade = validadeDaFicha({ ate, naoVence, emissor, numero });
      if (dados) {
        await cx.banco.mudarFicha(dados.id, { validade, alteradoEm: new Date().toISOString(), alteradoPor: (cx.eu() || {}).nome || 'neste aparelho' }, 'mudou a validade');
        cx.avisar(`Validade de "${dados.nome}" guardada.`, { ic: 'check' });
      } else {
        const conteudo = await conteudoDoArquivo(arq);
        if (trocar) {
          const r = await cx.banco.abrir(trocar.id);
          if (!r) throw new Error('Esse PDF não está mais neste aparelho.');
          const a = carimbar({ ficha: { ...r.ficha, rev: (r.ficha.rev || 0) + 1 }, conteudo }, cx.eu());
          await cx.banco.salvar(a, 'trocou o PDF');
          cx.avisar(`"${a.ficha.nome}" agora está na versão nova.`, { ic: 'check' });
        } else if (renovar) {
          const a = criarArquivo({ tipo: 'pdf', nome: renovar.nome, autor: cx.eu() });
          Object.assign(a.ficha, { pastaNome: renovar.pastaNome, ...(renovar.codigo ? { codigo: renovar.codigo } : {}), validade, renovaDe: renovar.id }); a.conteudo = conteudo;
          await cx.banco.criar(a); /* o novo antes: se der erro, nada muda no anterior */
          await cx.banco.mudarFicha(renovar.id, mudancasSubstituido(a.ficha.id, cx.eu()), 'substituído');
          cx.avisar(`"${a.ficha.nome}" renovado. A versão anterior ficou guardada como Substituída.`, { ic: 'check', longo: true });
        } else {
          const a = criarArquivo({ tipo: 'pdf', nome: nome.trim(), autor: cx.eu() });
          a.ficha.pastaNome = onde; a.ficha.validade = validade; a.conteudo = conteudo;
          await cx.banco.criar(a);
          cx.avisar(`"${a.ficha.nome}" entrou em ${onde}.`, { ic: 'check' });
        }
      }
      await cx.recarregar();
      aoFechar(true);
    } catch (e) { setErro(String((e && e.message) || e)); setIndo(false); }
  };
  const titulo = dados ? 'Validade e dados' : renovar ? 'Renovar documento' : trocar ? 'Trocar pela versão nova' : 'Importar PDF';
  return (
    <Janela titulo={titulo} icone={dados ? 'data' : renovar ? 'atualizar' : 'importar'} subtitulo={base ? base.nome : 'PDF ou a foto de um papel'} aoFechar={aoFechar} classe="ext-janela"
      rodape={<>
        <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-ext-ok disabled={!ok} onClick={fazer}>{indo ? 'Guardando…' : dados ? 'Salvar' : renovar ? 'Renovar' : trocar ? 'Trocar' : 'Importar'}</button>
      </>}>
      <div className="janela-c int-campos">
        {!dados && (
          <div className={'solta-aqui' + (sobre ? ' sobre' : '')} data-ext-solta
            onDragOver={(ev) => { ev.preventDefault(); setSobre(true); }} onDragLeave={(ev) => { if (!ev.currentTarget.contains(ev.relatedTarget)) setSobre(false); }}
            onDrop={(ev) => { ev.preventDefault(); setSobre(false); escolher(ev.dataTransfer.files && ev.dataTransfer.files[0]); }}>
            <input ref={campoArq} type="file" className="solta-campo" tabIndex={-1} aria-label="Arquivo" accept="application/pdf,.pdf,image/jpeg,image/png,image/webp" data-ext-arq onChange={(ev) => { const f = ev.target.files && ev.target.files[0]; escolher(f); ev.target.value = ''; }} />
            <Icone n={arq ? 'check' : 'importar'} />
            <span aria-live="polite"><b data-ext-arq-nome title={arq ? arq.name : undefined}>{arq ? arq.name : renovar ? 'Arquivo novo' : 'PDF ou foto de um papel'}</b><small>{arq ? tamanhoTx(arq) : 'Arraste para cá ou escolha no aparelho'}</small></span>
            <button type="button" className="btn sm" data-ext-escolher data-foco={arq ? undefined : ''} onClick={() => campoArq.current && campoArq.current.click()}>{arq ? 'Trocar' : 'Escolher arquivo'}</button>
          </div>
        )}
        {!base && (
          <div className="ext-par">
            <label className="campo"><span>Nome</span><input value={nome} maxLength={120} data-ext-nome onChange={(ev) => setNome(ev.target.value)} /></label>
            <label className="campo"><span>Pasta</span>
              <select value={onde} data-ext-pasta onChange={(ev) => setOnde(ev.target.value)}>{SUBABAS.filter((n) => podeSalvarNaPasta(loginDoCwork(), n)).map((n) => <option key={n} value={n}>{n}</option>)}</select>
            </label>
          </div>
        )}
        {comValidade && (
          <section className="rg-cartao ext-validade" data-ext-cartao-validade><span className="rg-cab">{renovar ? 'Validade nova' : 'Validade'}</span>
            <div className="ext-par">
              <label className="campo"><span>Vale até</span><input type="date" min="2000-01-01" max="2100-12-31" value={naoVence ? '' : ate} disabled={naoVence} data-ext-ate onChange={(ev) => setAte(ev.target.value)} /></label>
              <label className="ext-nao-vence"><input type="checkbox" checked={naoVence} data-ext-nao-vence onChange={(ev) => setNaoVence(ev.target.checked)} />Não vence</label>
            </div>
            <div className="ext-par">
              <label className="campo"><span>Emissor (opcional)</span><input value={emissor} maxLength={80} placeholder="Ex.: laboratório de calibração" data-ext-emissor onChange={(ev) => setEmissor(ev.target.value)} /></label>
              <label className="campo"><span>Número (opcional)</span><input value={numero} maxLength={40} placeholder="Ex.: CERT-0457" data-ext-numero onChange={(ev) => setNumero(ev.target.value)} /></label>
            </div>
            <small className="op-dica">Avisos aos 60, 30 e 7 dias antes de vencer, na lista e no Início.</small>
          </section>
        )}
        {erro ? <small className="ext-erro" role="alert">{erro}</small>
          : erroV && (ate || dados) ? <small className="ext-erro" data-ext-erro-validade>{erroV}</small>
          : renovar ? <small className="op-dica">O documento de agora não é apagado: fica guardado como Substituído, na gaveta do novo.</small>
          : !dados && <small className="op-dica">A foto de um papel vira um PDF de uma página. O PDF sobe para a nuvem e o Cwork mostra em Documentos › Impressos.</small>}
      </div>
    </Janela>
  );
}

/** Ver o PDF: folha na tela, imprimir, baixar e (quem salva) trocar pela versão nova. */
export function VerPdf({ id, cx, pode, aoFechar, renovar }) {
  const [pagina] = useState(() => { const n = PEDIDO.pagina; PEDIDO.pagina = 0; return n; });
  const [rec, setRec] = useState(null), [url, setUrl] = useState(''), [erro, setErro] = useState(''), [trocar, setTrocar] = useState(false), [vez, setVez] = useState(0);
  const quadro = useRef(null);
  /* celular e tablet: o navegador não mostra PDF dentro do quadro e imprime em branco (revisor); abre o PDF no visualizador do aparelho */
  const toque = (() => { try { return matchMedia('(pointer: coarse)').matches || navigator.pdfViewerEnabled === false; } catch { return false; } })();
  const abrirFora = () => { const w = window.open(url, '_blank'); if (!w) baixar(); };
  useEffect(() => {
    let vivo = true, u = '';
    cx.banco.abrir(id).then((r) => {
      if (!vivo) return;
      if (!r || r.ficha.tipo !== 'pdf' || !r.conteudo || !r.conteudo.pdf) { setErro('Esse PDF não está neste aparelho.'); return; }
      u = URL.createObjectURL(blobDoPdf(r.conteudo)); setRec(r); setUrl(u);
    }).catch((e) => vivo && setErro(String((e && e.message) || e)));
    return () => { vivo = false; if (u) URL.revokeObjectURL(u); };
  }, [id, vez]);
  const nome = rec ? rec.ficha.nome : 'PDF';
  const imprimir = () => { if (toque || !quadro.current) return abrirFora(); try { quadro.current.contentWindow.focus(); quadro.current.contentWindow.print(); } catch { abrirFora(); } };
  const baixar = () => { const a = document.createElement('a'); a.href = url; a.download = nome.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\x20-\x7e]/g, '').trim() + '.pdf'; /* sem acento: o Chromium troca por "download" */ document.body.appendChild(a); a.click(); a.remove(); };
  const c = rec ? rec.conteudo : null;
  return (
    <>
      <Janela titulo={nome} icone="pdf" subtitulo={c ? [rec.ficha.pastaNome, paginasTx(c.paginas), c.origem === 'foto' ? 'veio de uma foto' : ''].filter(Boolean).join(' · ') : ''} aoFechar={aoFechar} classe={'ext-ver' + (c && c.orient === 'paisagem' ? ' deitado' : '')}
        rodape={<>
          {pode && rec && renovar && !rec.ficha.substituido && <button type="button" className="btn sm" data-ext-renovar onClick={() => renovar(rec.ficha)}><Icone n="atualizar" />Renovar</button>}{/* v0.6.184 */}
          {pode && rec && <button type="button" className="btn sm" data-ext-trocar aria-label="Trocar pela versão nova" onClick={() => setTrocar(true)}><span>Trocar<span className="ext-so-pc"> pela versão nova</span></span></button>}
          <button type="button" className="iconbtn" aria-label="Baixar o PDF" title="Baixar o PDF" data-ext-baixar disabled={!url} onClick={baixar}><Icone n="baixar" /></button>
          <button type="button" className="iconbtn" aria-label="Imprimir" title="Imprimir" data-ext-imprimir disabled={!url} onClick={imprimir}><Icone n="imprimir" /></button>
        </>}>
        <div className="ext-folha">
          {erro ? <p className="ext-erro" role="alert">{erro}</p>
            : url && toque ? <button type="button" className="btn ext-abrir" data-ext-abrir onClick={abrirFora}><Icone n="pdf" />Abrir o PDF</button>
            : url ? <iframe ref={quadro} src={pagina > 1 ? `${url}#page=${pagina}` : url} title={'PDF: ' + nome} data-ext-quadro />
              : <p className="op-dica">Abrindo…</p>}
        </div>
        {rec && <small className="ext-pe">{'Alterado por ' + (rec.ficha.alteradoPor || '—') + ' em ' + dataHora(rec.ficha.alteradoEm)}</small>}
      </Janela>
      {trocar && rec && <JanelaImportarPdf trocar={rec.ficha} cx={cx} aoFechar={(feito) => { setTrocar(false); if (feito) setVez((n) => n + 1); }} />}
    </>
  );
}
