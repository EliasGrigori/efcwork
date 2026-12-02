/* Vértice Docs — Ponte 1 (v0.6.16): Documentos internos com sub-abas, a janela de escolher sub-aba e código,
   e o painel "Resumo do envio" que vem do EFCwork junto com a ficha para preencher. */
import { useMemo, useState } from 'react';
import { TIPOS, ativos } from '../nucleo/modelo.js';
import { Janela, Icone, dataHora, usarEsc } from './comum.jsx';
import { CabPagina, SeloTotal, TabelaArquivos, Tr } from './listas.jsx';
import { useFiltro, LimparFiltros, aplicarFiltro, FILTRO_PADRAO, BotaoDetalhes, COL_NOME, COL_TIPO, COL_QUANDO, COL_ACOES } from './paginas.jsx';
import { usarTabela } from './colunas.jsx';
import { filtrarPorColunas, temFiltroDeColuna, temAlgoParaLimpar } from './tabelaColunas.js';
import { Situacao, dadosDoArquivo } from './gaveta.jsx';
import './internos.css';
import { SUBABAS, PODE_COMPARTILHAR, estadoDoc, linhasDoResumo, textoDoResumo, noDocumento } from '../ponte/ponte.js';
import { camposDoLivro, divergencias } from '../ponte/campos.js';
import { SUBABA_RECEBIDOS, podeSalvarNoCwork } from '../ponte/usarPonte.js';
import { comoTirar } from '../nucleo/separar.js';
import { ponteDoCwork, pastaVisivel, podeSalvarNaPasta } from '../nucleo/loginCwork.js'; import { loginDoCwork } from '../nucleo/quem.js'; /* v0.6.99: pastas() */

const copiar = async (texto, avisar, oQue) => {
  try { await navigator.clipboard.writeText(texto); avisar(`${oQue} copiado.`, { ic: 'check' }); } catch { avisar('Não deu para copiar aqui. Selecione o texto e use Ctrl+C.', { ic: 'aviso' }); }
};

/** R6 · a situação de um documento interno: ponto e texto (verde = recebido; amarelo = na caixa; cinza = não foi). */
function situacaoInterno(estado, x) {
  if (!PODE_COMPARTILHAR[x.tipo]) return { tom: '', texto: `Compartilhar chega na ${TIPOS[x.tipo].chega || 'v0.7.0'}` };
  return estadoDoc(estado, x.id);
}

/** Página "Documentos internos": uma aba por tipo de papel; cada linha diz se já foi para o Cwork. */
/* v0.6.75 (P4): onde o documento está. nuvem = { ligada, pode } (ligada: dentro do Cwork, com a porta da nuvem; pode: salva) */
export function situacaoNuvem(nuvem, x) {
  const e = nuvem && nuvem.erro ? nuvem.erro(x.id) : null; /* v0.6.77: o que não subiu diz por quê */
  if (e) return (x.nuvem && x.nuvem.versao ? `Versão ${x.nuvem.versao} na nuvem; a nova não subiu: ` : 'Não subiu: ') + e.texto;
  if (x.nuvem && x.nuvem.versao) return 'Na nuvem · versão ' + x.nuvem.versao;
  if (x.pastaNome && !SUBABAS.includes(x.pastaNome)) return 'Só neste aparelho'; /* v0.6.81: fora das 5 pastas não sobe (Recebidos do Cwork) */
  if (nuvem && nuvem.ligada && nuvem.pode) return 'Subindo para a nuvem';
  return 'Só neste aparelho';
}
/* v0.6.77: a célula da coluna Nuvem; com erro, o motivo e "Tentar de novo" */
function CelNuvem({ nuvem, x }) {
  const e = nuvem && nuvem.erro ? nuvem.erro(x.id) : null, t = situacaoNuvem(nuvem, x);
  return (
    <span className="int-nuvem">
      <Situacao tom={e ? 'warn' : x.nuvem && x.nuvem.versao ? 'ok' : ''} data-int-nuvem={x.id} title={e ? t + ' (' + new Date(e.em).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + ')' : undefined}>{t}</Situacao>
      {e && nuvem.pode && <button type="button" className="int-tentar" data-int-tentar={x.id} onClick={() => nuvem.tentar(x.id)}>Tentar de novo</button>}
    </span>
  );
}
const colunasInternos = (estado, nuvem) => [
  { id: 'codigo', rot: 'Código', cls: 'c-codigo', v: (x) => x.codigo || '' }, COL_NOME, COL_TIPO, COL_QUANDO,
  { id: 'situacao', rot: 'Situação', cls: 'c-situacao', v: (x) => situacaoInterno(estado, x).texto || '' },
  { id: 'nuvem', rot: 'Nuvem', cls: 'c-nuvem', v: (x) => situacaoNuvem(nuvem, x) }, COL_ACOES,
];

export function DocsInternos({ fichas, estado, cx, acrescentar, editar, lendo, nuvem }) {
  const todos = useMemo(() => ativos(fichas).filter((f) => f.pastaNome && f.tipo !== 'pdf'), [fichas]); /* v0.6.82: o PDF fica em Documentos externos */
  const [f, mudar] = useFiltro('internos');
  /* o filtro (nome e ordem) vale para todas as sub-abas; os contadores das abas seguem o filtro */
  const colunas = colunasInternos(estado, nuvem);
  const st = usarTabela('internos');
  /* v0.6.24 · os filtros das colunas valem como o da tela: para todas as sub-abas e nos contadores delas */
  const lg = loginDoCwork(), vistos = todos.filter((x) => !x.pastaNome || pastaVisivel(lg, x.pastaNome)); /* v0.6.99: só as pastas que a pessoa lê */
  const base = aplicarFiltro([...vistos].sort((a, b) => (b.alteradoEm || '').localeCompare(a.alteradoEm || '')), FILTRO_PADRAO);
  const internos = filtrarPorColunas(base, colunas, st);
  const comColunas = temFiltroDeColuna(st);
  const [escolhida, setSub] = useState(null);
  const abas = [...SUBABAS.filter((n) => pastaVisivel(lg, n)), ...new Set(vistos.map((x) => x.pastaNome).filter((n) => !SUBABAS.includes(n)))];
  const qt = (n) => internos.filter((x) => x.pastaNome === n).length;
  /* sem a aba "Todas" (pedido do Elias em 13/11): abre na primeira sub-aba que tem documento */
  const sub = escolhida && abas.includes(escolhida) ? escolhida : abas.find(qt) || abas[0];
  const lista = internos.filter((x) => x.pastaNome === sub);
  /* v0.6.81 (decisão do Elias, 27/11): o que chegou do Cwork fica fora das 5 pastas e não sobe para a nuvem; aviso e "Mover" (quem salva) */
  const recebidos = sub === SUBABA_RECEBIDOS, move = recebidos && (!nuvem || nuvem.pode);
  return (
    <div className={'pagina pg-lista internos' + (move ? ' int-rec' : '')}>
      <CabPagina titulo="Documentos internos" meta={<SeloTotal n={internos.length} total={vistos.length} unidade={['documento', 'documentos']} lendo={lendo} />}>
        <button type="button" className="btn pg-novo" data-int-acrescentar onClick={acrescentar}><Icone n="plus" />Pôr um arquivo aqui</button>
      </CabPagina>
      <div className="efl-abas-linha">
        <div className="int-abas" role="tablist" aria-label="Sub-abas dos documentos internos">
          {abas.map((n) => (
            <button key={n} type="button" role="tab" aria-selected={sub === n} className={'int-aba' + (sub === n ? ' on' : '')} data-int-sub={n} onClick={() => setSub(n)}>
              {n}{qt(n) ? <span className="qt">{qt(n)}</span> : null}
            </button>
          ))}
        </div>
        <div className="efl-ferramentas">
          {temAlgoParaLimpar(st) && <LimparFiltros tabela="internos" />}
        </div>
      </div>
      {recebidos && lista.length > 0 && <p className="int-receb" data-int-receb>Estes modelos chegaram do Cwork e ficam só neste aparelho. Mova cada um para uma das 5 pastas para ele subir à nuvem e aparecer nos outros aparelhos.</p>}
      <TabelaArquivos nome="internos" rotulo={'Documentos internos: ' + sub} colunas={colunas} itens={lista} base={base.filter((x) => x.pastaNome === sub)} unidade={['documento', 'documentos']} lendo={lendo} reinicia={sub + '|' + f.q + '|' + f.ordem + '|' + f.tipo}
        vazio={vistos.length ? (internos.length ? `Nada em ${sub}.` : 'Nenhum documento com esse filtro.') : 'Ponha aqui as etiquetas, fichas, formulários, fluxogramas e POPs que vão para o Cwork: "Pôr um arquivo aqui" ou, com o arquivo aberto, Arquivo › Documento interno.'}
        detalhe={(x) => {
          const e = situacaoInterno(estado, x);
          const erroN = nuvem && nuvem.erro ? nuvem.erro(x.id) : null;
          return dadosDoArquivo(x, cx, { situacoes: [e, { tom: erroN ? 'warn' : x.nuvem && x.nuvem.versao ? 'ok' : '', texto: situacaoNuvem(nuvem, x) }], acoes: [
            ...(erroN && nuvem.pode ? [{ id: 'tentar', rotulo: 'Tentar subir de novo', ic: 'refazer', fazer: () => nuvem.tentar(x.id) }] : []),
            { id: 'abrir', rotulo: 'Abrir', ic: x.tipo, tipo: 'ouro', fazer: () => cx.abrir(x.id) },
            move ? { id: 'mover', rotulo: 'Mover para uma pasta', ic: 'pasta', tipo: 'ouro', fazer: () => editar(x) } : { id: 'subaba', rotulo: 'Sub-aba e código', ic: 'renomear', fazer: () => editar(x) },
          ] });
        }}
        linha={(x, extra) => {
          const e = situacaoInterno(estado, x);
          return (
            <Tr className={'arq' + (extra.naGaveta ? ' na-gaveta' : '')} key={x.id} data-id={x.id}>
              <td className="c-codigo">{x.codigo || ''}</td>
              <td className="c-nome">
                <button type="button" className="abre" title={x.nome} onClick={() => cx.abrir(x.id)}>
                  <span className="ri"><Icone n={x.tipo} /></span>
                  <span className="txt"><b>{x.nome}</b><span className="so-cel">{x.codigo || ''}<Situacao tom={e.tom}>{e.texto}</Situacao></span></span>
                </button>
              </td>
              <td className="c-tipo">{TIPOS[x.tipo].nome}</td>
              <td className="c-quando">{dataHora(x.alteradoEm)}</td>
              <td className="c-situacao"><Situacao tom={e.tom} data-int-estado={x.id}>{e.texto}</Situacao></td>
              <td className="c-nuvem"><CelNuvem nuvem={nuvem} x={x} /></td>
              <td className="c-acoes"><span className="acoes">
                <BotaoDetalhes nome={x.nome} extra={extra} />
                {move ? <button type="button" className="btn sm int-mover" data-int-mover={x.id} title="Mover para uma das 5 pastas" onClick={() => editar(x)}>Mover</button>
                  : <button type="button" className="iconbtn" aria-label={'Sub-aba e código: ' + x.nome} title="Sub-aba e código" onClick={() => editar(x)}><Icone n="renomear" /></button>}
              </span></td>
            </Tr>
          );
        }} />
    </div>
  );
}

/** Escolher a sub-aba e o código de um documento interno (e, vindo da página, qual arquivo). */
export function JanelaInterno({ ficha, fichas, aoSalvar, aoFechar, depois }) {
  const opcoes = useMemo(() => (ficha ? [ficha] : ativos(fichas || []).filter((f) => !f.pastaNome && f.tipo !== 'pdf')), [ficha, fichas]);
  const [id, setId] = useState(ficha ? ficha.id : (opcoes[0] && opcoes[0].id) || '');
  const atual = opcoes.find((f) => f.id === id);
  const [sub, setSub] = useState((ficha && SUBABAS.includes(ficha.pastaNome) && ficha.pastaNome) || SUBABAS[1]); /* v0.6.81: vindo de Recebidos do Cwork, começa numa das 5 pastas */
  const [codigo, setCodigo] = useState((ficha && ficha.codigo) || '');
  const ok = atual && sub && codigo.length <= 20;
  return (
    <Janela titulo="Documento interno" icone="pasta" subtitulo={depois ? 'Escolha onde ele fica antes de ir para o Cwork' : 'Sub-aba e código'} aoFechar={aoFechar} classe="int-janela"
      rodape={<>
        {ficha && ficha.pastaNome && <button type="button" className="btn sm" data-int-tirar onClick={() => aoSalvar(ficha, { pastaNome: '', codigo: '' })}>{comoTirar(ficha, !!ponteDoCwork(), podeSalvarNoCwork()).como === 'mover' ? 'Tirar desta pasta' : 'Tirar da rede'}</button>}
        <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-int-salvar disabled={!ok} onClick={() => aoSalvar(atual, { pastaNome: sub, codigo: codigo.trim() })}>{depois ? 'Salvar e compartilhar' : 'Salvar'}</button>
      </>}>
      <div className="janela-c int-campos">
        {!ficha && (
          <label className="campo"><span>Arquivo</span>
            {opcoes.length ? (
              <select value={id} data-int-arquivo onChange={(ev) => setId(ev.target.value)}>
                {opcoes.map((f) => <option key={f.id} value={f.id}>{f.nome} ({TIPOS[f.tipo].nome})</option>)}
              </select>
            ) : <small>Todos os arquivos já estão nos documentos internos.</small>}
          </label>
        )}
        <label className="campo"><span>Sub-aba</span>
          <select value={sub} data-int-subaba onChange={(ev) => setSub(ev.target.value)}>
            {SUBABAS.filter((n) => podeSalvarNaPasta(loginDoCwork(), n)).map((n) => <option key={n} value={n}>{n}</option>)}
          </select>
        </label>
        <label className="campo"><span>Código (opcional, até 20 letras)</span>
          <input value={codigo} maxLength={20} placeholder="Ex.: FIC-01" data-int-codigo onChange={(ev) => setCodigo(ev.target.value)} />
        </label>
        <small className="op-dica">{atual && !atual.pastaNome ? 'Ao salvar, o arquivo sai das suas abas de edição e fica só em Documentos internos. ' : ''}O Cwork separa a tabela de impressos por esta sub-aba e mostra o código, quem editou, a data e a versão.</small>
      </div>
    </Janela>
  );
}

/** Painel "Resumo do envio": os dados que o EFCwork mandou, com copiar, "na ficha" e quantos faltam. */
export function ResumoEnvio({ resumo, conteudo, avisar, aoFechar, aoPreencher }) {
  const linhas = useMemo(() => linhasDoResumo(resumo.dados), [resumo]);
  const achou = useMemo(() => noDocumento(conteudo, linhas), [conteudo, linhas]);
  const simples = linhas.filter((x) => x.tipo !== 'lista');
  const faltam = simples.filter((x) => !achou.has(x.chave)).length;
  /* v0.6.17 (Ponte 2): com campos marcados, dá para preencher e imprimir daqui; e o número da ficha que difere do envio é apontado (D03) */
  const campos = useMemo(() => (conteudo && conteudo.abas ? camposDoLivro(conteudo).campos : []), [conteudo]);
  const difere = useMemo(() => (campos.length ? divergencias(conteudo, campos, resumo.dados || {}) : new Map()), [conteudo, campos, resumo]);
  const preenche = campos.filter((x) => (x.lista || x.chave) in (resumo.dados || {})).length;
  return (
    <aside className="resumo-envio" aria-label="Resumo do envio" data-resumo>
      <div className="re-cab">
        <div><b>Resumo do envio</b><span>{resumo.titulo || 'Dados do EFCwork'}</span></div>
        <button type="button" className="iconbtn" aria-label="Fechar o resumo" title="Fechar (o resumo sai da caixa)" onClick={aoFechar}><Icone n="x" /></button>
      </div>
      <div className="re-conta" data-resumo-faltam>{faltam ? `Faltam ${faltam} de ${simples.length}` : `Todos os ${simples.length} já estão na ficha`}</div>
      {difere.size > 0 && <div className="re-difere" data-resumo-difere>{difere.size === 1 ? 'Um número da ficha está diferente do envio.' : `${difere.size} números da ficha estão diferentes do envio.`}</div>}
      <div className="re-linhas">
        {linhas.map((x) => (
          <div key={x.chave} className={'re-linha' + (achou.has(x.chave) ? ' na-ficha' : '')} data-resumo-chave={x.chave}>
            <span className="re-rot">{x.rotulo}</span>
            {x.tipo === 'lista' ? (
              <ol className="re-lista">{x.linhas.map((t, i) => <li key={i}><span>{t}</span><button type="button" className="iconbtn" aria-label={'Copiar ' + t} onClick={() => copiar(t, avisar, 'Linha')}><Icone n="copiar" /></button></li>)}</ol>
            ) : (
              <span className="re-val"><b>{x.texto}</b>{difere.has(x.chave) ? <em className="dif" data-difere={x.chave}>na ficha está {difere.get(x.chave).toLocaleString('pt-BR')}</em> : achou.has(x.chave) && <em><Icone n="check" />na ficha</em>}
                <button type="button" className="iconbtn" aria-label={'Copiar ' + x.rotulo} title="Copiar" onClick={() => copiar(x.texto, avisar, x.rotulo)}><Icone n="copiar" /></button></span>
            )}
          </div>
        ))}
      </div>
      <div className="re-rod">
        <button type="button" className="btn sm" data-resumo-tudo onClick={() => copiar(textoDoResumo(resumo.titulo, linhas), avisar, 'Resumo')}><Icone n="copiar" />Copiar tudo</button>
        {preenche > 0 && aoPreencher && <button type="button" className="btn sm primary" data-resumo-preencher title={`O documento tem ${preenche} ${preenche === 1 ? 'campo marcado' : 'campos marcados'} para estes dados`} onClick={aoPreencher}><Icone n="imprimir" />Preencher e imprimir</button>}
      </div>
    </aside>
  );
}
