/* Vértice Docs v0.6.182 (etapa 0.8.5a) · tela Pastas (#/pastas) e uma pasta aberta (#/pastas/<id>).
   Regras em pastas.js. Visual: família (cabeçalho, sub-abas, tabela, gaveta) e estilo Camadas nas janelas. */
import { useState, useEffect } from 'react';
import { TIPOS } from '../nucleo/modelo.js';
import { Janela, Icone, dataHora, irPara } from '../ui/comum.jsx';
import { CabPagina, SeloTotal, TabelaArquivos, Tr } from '../ui/listas.jsx';
import { BotaoDetalhes, LimparFiltros } from '../ui/paginas.jsx';
import { usarTabela } from '../ui/colunas.jsx';
import { filtrarPorColunas, temAlgoParaLimpar } from '../ui/tabelaColunas.js';
import { situacaoLanc, numeroComRev, etapasDoRegistro } from './lancamento.js';
import { Situacao } from '../ui/gaveta.jsx'; import { situacaoNuvem } from '../ui/internos.jsx'; import { numerosRepetidos, aguardando } from './numerar.js'; /* v0.6.266 e v0.6.267 */
import { usarRegistro, registroAtual, mudarRegistro } from './usarPastas.js';
import { pastasEmVigor, lancamentosDa, siglaSugerida, vivas, criarPasta, renomearPasta, arquivarPasta, reabrirPasta, excluirPasta, conferirPasta, etapasDaPasta, MOTIVO_MINIMO } from './pastas.js';
import './pastas.css';

const AVISO_CWORK = 'Estas pastas vêm do Cwork, com as permissões dele. Criar, renomear ou tirar pasta é no Cwork (Administração › Pastas do Vértice).';
const AVISO_JUNTAS = 'As pastas marcadas Cwork vêm de lá e se mudam lá (Administração › Pastas do Vértice). As outras são do Vértice: só Administrador e Líder veem, iguais em todos os aparelhos.';
const contar = (n, um, varios) => n + ' ' + (n === 1 ? um : varios);

/* v0.6.223: um endereço quebrado (#/pastas/%) cai em "essa pasta não existe", sem erro */
const idDaRota = (rota) => { try { return decodeURIComponent(rota.slice(7)); } catch { return rota.slice(7); } };

function usarAcoes(cx, outras) {
  const [janela, setJanela] = useState(null); /* { qual: 'nova'|'renomear'|'arquivar'|'excluir', p } */
  const quem = cx.eu ? cx.eu() : null;
  const fazer = (res, ok) => {
    if (res.erro) return res.erro;
    if (!mudarRegistro(res.r)) { cx.avisar('Este aparelho não deixou guardar a mudança da pasta.', { ic: 'aviso' }); return ''; }
    setJanela(null); if (ok) cx.avisar(ok, { ic: 'check' }); return '';
  };
  return {
    janela, setJanela, quem, outras,
    criar: (d) => { const res = criarPasta(registroAtual(), d, quem, undefined, outras); return fazer(res, `Pasta "${String(d.nome).trim()}" criada.`); },
    renomear: (p, d) => fazer(renomearPasta(registroAtual(), p.id, d, quem, undefined, outras), 'Pasta renomeada.'),
    arquivar: (p) => fazer(arquivarPasta(registroAtual(), p.id, quem), `Pasta "${p.nome}" arquivada.`),
    reabrir: (p) => fazer(reabrirPasta(registroAtual(), p.id, quem), `Pasta "${p.nome}" reaberta.`),
    excluir: (p, motivo, n) => fazer(excluirPasta(registroAtual(), p.id, motivo, quem, n), `Pasta "${p.nome}" excluída. O motivo ficou guardado.`),
  };
}

const SO_LER = { criar: false, renomear: false, arquivar: false, excluir: false }; /* a pasta que vem do Cwork se muda no Cwork */
/** As permissões desta tela (perfil do Vértice; dentro do Cwork, a gestão é no Cwork). */
function permissoes(cx, doCwork, demo) {
  const pode = (a) => !demo && !doCwork && cx.pode(a);
  return { criar: pode('pasta.criar'), renomear: pode('pasta.renomear'), arquivar: pode('pasta.arquivar'), excluir: pode('pasta.excluir') };
}

export function PaginaPastas({ rota, fichas, lendo, cx, demo, nuvem }) {
  useEffect(() => { if (nuvem && nuvem.atualizar) nuvem.atualizar(); }, [rota, nuvem]); /* v0.6.266: quem abre Pastas vê o que os outros lançaram */
  const reg = usarRegistro();
  const vigor = pastasEmVigor(reg, cx.login);
  const acoes = usarAcoes(cx, vigor.proprias ? vigor.lista.filter((p) => p.doCwork) : []);
  const pd = permissoes(cx, vigor.doCwork && !vigor.proprias, demo);
  const id = rota.startsWith('pastas/') ? idDaRota(rota) : null;
  if (demo) {
    return (
      <div className="pagina pg-lista pastas">
        <CabPagina titulo="Pastas" meta={null} />
        <p className="pst-nota" data-pst-demo>A demonstração não tem pastas: ela fica só com os 3 arquivos deste aparelho.</p>
      </div>
    );
  }
  const todas = [...vigor.lista, ...vigor.arquivadas];
  const aberta = id ? todas.find((p) => p.id === id) : null;
  const janelas = <JanelasPasta acoes={acoes} fichas={fichas} />;
  if (id) {
    return <>{aberta ? <PastaAberta p={aberta} fichas={fichas} lendo={lendo} cx={cx} pd={aberta.doCwork ? SO_LER : pd} acoes={acoes} nuvem={nuvem} />
      : <div className="pagina pg-lista pastas"><CabPagina titulo="Pastas" meta={null} /><p className="pst-nota" data-pst-sumiu>Essa pasta não existe mais ou você não tem acesso a ela. <button type="button" className="pst-link" onClick={() => irPara('pastas')}>Ver as pastas</button></p></div>}{janelas}</>;
  }
  return <><ListaDePastas vigor={vigor} fichas={fichas} lendo={lendo} cx={cx} pd={pd} acoes={acoes} />{janelas}</>;
}

function ListaDePastas({ vigor, fichas, lendo, cx, pd, acoes }) {
  const [aba, setAba] = useState('uso');
  const abas = [['uso', 'Em uso', vigor.lista.length], ...(vigor.doCwork && !vigor.proprias ? [] : [['arq', 'Arquivadas', vigor.arquivadas.length]]), ...(vigor.excluidas.length ? [['exc', 'Excluídas', vigor.excluidas.length]] : [])];
  const sub = abas.some((a) => a[0] === aba) ? aba : 'uso';
  const lista = sub === 'uso' ? vigor.lista : sub === 'arq' ? vigor.arquivadas : vigor.excluidas;
  const nL = (p) => lancamentosDa(fichas, p).length;
  /* v0.6.224 (V223-S1): o menu da coluna (ordenar, filtrar, mover, travar) como nas outras listas; cada aba guarda o seu */
  const tabela = 'pastas-' + sub, st = usarTabela(tabela);
  const data = (em, sem) => ({ tipo: 'data', v: (p) => Date.parse(em(p)) || (sem ? 0 : ''), txt: (p) => (em(p) ? dataHora(em(p)) : sem) });
  const SIGLA = { id: 'codigo', rot: 'Sigla', cls: 'c-codigo', v: (p) => p.sigla || '' }, NOME = { id: 'nome', rot: 'Nome', cls: 'c-nome', v: (p) => p.nome || '' };
  const colunas = sub === 'exc'
    ? [SIGLA, NOME, { id: 'quando', rot: 'Excluída em', cls: 'c-quando', ...data((p) => p.excluida.em) }, { id: 'motivo', rot: 'Motivo', cls: 'c-motivo', v: (p) => p.excluida.motivo || '' }]
    : [SIGLA, NOME, { id: 'qt', rot: 'Lançamentos', cls: 'c-qt', tipo: 'num', v: nL }, { id: 'quando', rot: sub === 'arq' ? 'Arquivada em' : 'Criada em', cls: 'c-quando', ...data((p) => (p.arquivada ? p.arquivada.em : p.criadaEm), 'Cwork') }, { id: 'acoes', rot: <span className="so-leitor">Ações</span>, cls: 'c-acoes', fixa: true }];
  const itens = filtrarPorColunas(lista, colunas, st), filtrando = itens.length !== lista.length;
  return (
    <div className="pagina pg-lista internos pastas">
      <CabPagina titulo="Pastas" meta={filtrando ? <SeloTotal n={itens.length} total={lista.length} unidade={['pasta', 'pastas']} lendo={false} /> : <SeloTotal n={vigor.lista.length} total={vigor.lista.length} unidade={['pasta em uso', 'pastas em uso']} lendo={false} />}>
        {pd.criar && <button type="button" className="btn pg-novo" data-pst-nova onClick={() => acoes.setJanela({ qual: 'nova' })}><Icone n="plus" />Nova pasta</button>}
      </CabPagina>
      <div className="efl-abas-linha">
        <div className="int-abas" role="tablist" aria-label="Pastas">
          {abas.map(([k, nome, n]) => <button key={k} type="button" role="tab" aria-selected={sub === k} className={'int-aba' + (sub === k ? ' on' : '')} data-pst-aba={k} onClick={() => setAba(k)}>{nome}<span className="qt">{n}</span></button>)}
        </div>
        <div className="efl-ferramentas">{temAlgoParaLimpar(st) && <LimparFiltros tabela={tabela} />}</div>
      </div>
      {vigor.doCwork && <p className="pst-nota" data-pst-cwork><Icone n="info" />{vigor.proprias ? AVISO_JUNTAS : AVISO_CWORK}</p>}
      <TabelaArquivos nome={tabela} rotulo={'Pastas: ' + abas.find((a) => a[0] === sub)[1]} colunas={colunas} itens={itens} base={lista} unidade={['pasta', 'pastas']} lendo={lendo} reinicia={sub}
        vazio={lista.length ? 'Nenhuma pasta com esse filtro.' : sub === 'uso' ? (vigor.doCwork ? 'O Cwork não liberou nenhuma pasta para você.' : 'Nenhuma pasta em uso.') : sub === 'arq' ? 'Nenhuma pasta arquivada.' : 'Nenhuma pasta excluída.'}
        detalhe={sub === 'exc' ? null : (p) => dadosDaPasta(p, nL(p), p.doCwork ? SO_LER : pd, acoes)}
        linha={(p, extra) => sub === 'exc' ? (
          <Tr className="arq pst-linha excluida" key={p.id} data-id={p.id} data-pst-excluida={p.id}>
            <td className="c-codigo">{p.sigla}</td>
            <td className="c-nome"><span className="pst-nome"><span className="ri"><Icone n="pasta" /></span><span className="txt"><b title={p.nome}>{p.nome}</b><span className="so-cel">{p.sigla} · {dataHora(p.excluida.em)}</span></span></span></td>
            <td className="c-quando">{dataHora(p.excluida.em)}<small className="pst-por">{p.excluida.por}</small></td>
            <td className="c-motivo">{p.excluida.motivo}</td>
          </Tr>
        ) : (
          <Tr className={'arq pst-linha' + (extra.naGaveta ? ' na-gaveta' : '')} key={p.id} data-id={p.id} data-pst={p.id}>
            <td className="c-codigo">{p.sigla}</td>
            <td className="c-nome">
              <button type="button" className="abre" title={'Abrir a pasta ' + p.nome} data-pst-abrir={p.id} onClick={() => irPara('pastas/' + encodeURIComponent(p.id))}>
                <span className="ri"><Icone n="pasta" /></span>
                <span className="txt"><b>{p.nome}</b><span className="so-cel">{p.sigla} · {contar(nL(p), 'lançamento', 'lançamentos')}</span></span>
              </button>
            </td>
            <td className="c-qt" data-pst-qt={p.id}>{nL(p)}</td>
            <td className="c-quando">{p.arquivada ? dataHora(p.arquivada.em) : p.criadaEm ? dataHora(p.criadaEm) : <em className="pst-marca">Cwork</em>}</td>
            <td className="c-acoes"><span className="acoes">
              <BotaoDetalhes nome={p.nome} extra={extra} />
              {pd.renomear && !p.doCwork && !p.arquivada && <button type="button" className="iconbtn" data-pst-renomear={p.id} aria-label={'Renomear a pasta ' + p.nome} title="Renomear" onClick={() => acoes.setJanela({ qual: 'renomear', p })}><Icone n="renomear" /></button>}
            </span></td>
          </Tr>
        )} />
    </div>
  );
}

/** A gaveta da pasta: situação, números, histórico e as ações que a pessoa pode fazer. */
function dadosDaPasta(p, n, pd, acoes) {
  const acs = [{ id: 'abrir', rotulo: 'Abrir a pasta', ic: 'pasta', tipo: 'ouro', fazer: () => irPara('pastas/' + encodeURIComponent(p.id)) }];
  if (p.arquivada) { if (pd.arquivar) acs.push({ id: 'reabrir', rotulo: 'Reabrir', ic: 'restaurar', fazer: () => acoes.reabrir(p) }); }
  else {
    if (pd.renomear) acs.push({ id: 'renomear', rotulo: 'Renomear', ic: 'renomear', fazer: () => acoes.setJanela({ qual: 'renomear', p }) });
    if (pd.arquivar) acs.push({ id: 'arquivar', rotulo: 'Arquivar', ic: 'arquivar', fazer: () => acoes.setJanela({ qual: 'arquivar', p }) });
  }
  if (pd.excluir) acs.push({ id: 'excluir', rotulo: 'Excluir', ic: 'lixeira', tipo: 'apagar', fazer: () => acoes.setJanela({ qual: 'excluir', p }), bloq: n ? 'Com lançamentos, a pasta não pode ser excluída: só arquivada.' : '' });
  return {
    sub: 'Pasta · ' + p.sigla, titulo: p.nome,
    situacoes: [p.arquivada ? { tom: '', texto: 'Arquivada' } : { tom: 'ok', texto: 'Em uso' }, ...(p.doCwork ? [{ tom: '', texto: p.salvar ? 'Do Cwork · você lança' : 'Do Cwork · você só lê' }] : [])],
    linhas: [['Lançamentos', String(n)], ['Número do próximo', p.sigla + '-' + new Date().getFullYear() + '-…'], ...(p.criadaPor ? [['Criada por', p.criadaPor]] : [])],
    etapas: etapasDaPasta(p, dataHora),
    acoes: acs,
  };
}

const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const mesDe = (iso) => { const d = new Date(iso); return Number.isFinite(d.getTime()) ? d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') : ''; };
const mesTx = (iso) => { const d = new Date(iso); return Number.isFinite(d.getTime()) ? MESES[d.getMonth()] + ' de ' + d.getFullYear() : ''; };
const SIT = { lancado: ['ok', 'Lançado'], cancelado: ['warn', 'Cancelado'], obsoleto: ['', 'Obsoleto'] };
const sitTx = (f) => { const s = situacaoLanc(f); return s === 'lancado' && f.lanc.arquivado ? 'Arquivado' : SIT[s][1]; };
/* v0.6.183: "subpastas por ano e mês" = a coluna Ano e mês, com o filtro do cabeçalho como as outras colunas */
const COLS_LANC = [
  { id: 'codigo', rot: 'Número', cls: 'c-codigo', v: (f) => numeroComRev(f.lanc) },
  { id: 'nome', rot: 'Nome', cls: 'c-nome', v: (f) => f.nome || '' },
  { id: 'tipo', rot: 'Tipo', cls: 'c-tipo', v: (f) => (TIPOS[f.tipo] ? TIPOS[f.tipo].nome : '') },
  { id: 'mes', rot: 'Ano e mês', cls: 'c-mes', v: (f) => mesDe(f.lanc.em), txt: (f) => mesTx(f.lanc.em) },
  { id: 'situacao', rot: 'Situação', cls: 'c-situacao', v: (f) => sitTx(f) },
  { id: 'quando', rot: 'Lançado em', cls: 'c-quando', tipo: 'data', v: (f) => Date.parse(f.lanc.em) || '', txt: (f) => dataHora(f.lanc.em) },
  { id: 'acoes', rot: <span className="so-leitor">Ações</span>, cls: 'c-acoes', fixa: true },
];

/* v0.6.266: dentro do Cwork, onde o registro está (a coluna só aparece com a nuvem ligada) */
const comNuvem = (nuvem) => (nuvem && nuvem.ligada ? [...COLS_LANC.slice(0, -1), { id: 'nuvem', rot: 'Nuvem', cls: 'c-nuvem', v: (f) => nuvemTx(nuvem, f) }, COLS_LANC[COLS_LANC.length - 1]] : COLS_LANC);
const nuvemTx = (nuvem, f) => { if (aguardando(f)) return 'Aguardando número'; const t = situacaoNuvem(nuvem, f); return t.replace(/ · versão \d+$/, ''); };
const nuvemTom = (nuvem, f) => (aguardando(f) || (nuvem.erro && nuvem.erro(f.id)) ? 'warn' : f.nuvem && f.nuvem.versao ? 'ok' : '');

/** A gaveta do registro: selo, histórico e o que dá para fazer. */
function dadosDoRegistro(f, cx, pd, nuvem, repetido) {
  const s = situacaoLanc(f), l = f.lanc, acs = [{ id: 'abrir', rotulo: 'Abrir (só para ler)', ic: f.tipo, tipo: 'ouro', fazer: () => cx.abrir(f.id) }];
  if (s === 'lancado') {
    acs.push({ id: 'revisao', rotulo: 'Nova revisão', ic: 'revisao', fazer: () => cx.lanc.novaRevisao(f), bloq: cx.bloqueado('arquivo.novaRevisao', f) || '' });
    if (pd.arquivar) acs.push(l.arquivado ? { id: 'desarquivar', rotulo: 'Voltar para Lançamentos', ic: 'restaurar', fazer: () => cx.lanc.arquivar(f, false) } : { id: 'arquivar', rotulo: 'Arquivar', ic: 'arquivar', fazer: () => cx.lanc.arquivar(f, true) });
    const bc = cx.bloqueado('arquivo.cancelar', f);
    if (repetido && cx.lanc.numeroNovo) acs.push({ id: 'numero', rotulo: 'Dar número novo', ic: 'refazer', fazer: () => cx.lanc.numeroNovo(f), bloq: bc || '' });
    if (!bc) acs.push({ id: 'cancelar', rotulo: 'Cancelar com motivo', ic: 'x', tipo: 'apagar', fazer: () => cx.lanc.cancelar(f) });
  }
  const [tom, tx] = SIT[s];
  return {
    sub: 'Registro · ' + numeroComRev(l), titulo: f.nome,
    situacoes: [{ tom, texto: sitTx(f) }, ...(repetido ? [{ tom: 'warn', texto: 'Número repetido' }] : []), ...(nuvem && nuvem.ligada ? [{ tom: nuvemTom(nuvem, f), texto: nuvemTx(nuvem, f) }] : [])],
    linhas: [...(repetido ? [['Mesmo número de', repetido.nome + ', lançado antes por ' + repetido.lanc.por]] : []), ['Pasta', l.pastaNome], ['Número', numeroComRev(l)], ['Lançado por', l.por], ...(l.modelo ? [['Modelo', l.modelo.nome + (l.modelo.codigo ? ' (' + l.modelo.codigo + ')' : '')]] : []), ...(l.cancelado ? [['Motivo do cancelamento', l.cancelado.motivo]] : [])],
    etapas: etapasDoRegistro(f, dataHora), acoes: acs, sit: tx,
  };
}

function PastaAberta({ p, fichas, lendo, cx, pd, acoes, nuvem }) {
  const cols = comNuvem(nuvem), temNuvem = cols !== COLS_LANC, reps = numerosRepetidos(fichas);
  const [aba, setAba] = useState('lanc');
  const todos = lancamentosDa(fichas, p).sort((a, b) => String(b.lanc.em || '').localeCompare(String(a.lanc.em || '')));
  const vigente = (f) => situacaoLanc(f) === 'lancado' && !f.lanc.arquivado;
  const emUso = todos.filter(vigente), arq = todos.filter((f) => !vigente(f));
  const base = aba === 'arq' ? arq : emUso;
  const st = usarTabela('pasta-lanc');
  const lista = filtrarPorColunas(base, cols, st);
  const excluir = pd.excluir && (
    <button type="button" className="iconbtn pst-lixeira" data-pst-excluir={p.id} aria-label={'Excluir a pasta ' + p.nome}
      title={todos.length ? 'Com lançamentos, a pasta não pode ser excluída: só arquivada.' : 'Excluir a pasta (só vazia, com motivo)'} disabled={todos.length > 0}
      onClick={() => acoes.setJanela({ qual: 'excluir', p })}><Icone n="lixeira" /></button>
  );
  return (
    <div className={'pagina pg-lista internos pastas pst-aberta' + (temNuvem ? ' com-nuvem' : '')} data-pst-aberta={p.id}>
      <CabPagina titulo={<span className="pst-tit"><button type="button" className="iconbtn pst-voltar" aria-label="Voltar para Pastas" title="Voltar para Pastas" data-pst-voltar onClick={() => irPara('pastas')}><Icone n="setaEsq" /></button><span>{p.nome}</span></span>}
        meta={<><button type="button" className="iconbtn pst-voltar-cel" aria-label="Voltar para Pastas" title="Voltar para Pastas" data-pst-voltar-cel onClick={() => irPara('pastas')}><Icone n="setaEsq" /></button><span className="efl-selo pst-sigla" data-pst-sigla>{p.sigla}</span><SeloTotal n={lista.length} total={base.length} unidade={['registro', 'registros']} lendo={lendo} />{p.arquivada && <Situacao tom="" data-pst-arquivada>Arquivada em {dataHora(p.arquivada.em)}</Situacao>}{p.doCwork && <Situacao tom="">{p.salvar ? 'Do Cwork · você lança' : 'Do Cwork · você só lê'}</Situacao>}</>}>
        {temAlgoParaLimpar(st) && <LimparFiltros tabela="pasta-lanc" />}
        {pd.renomear && !p.arquivada && <button type="button" className="btn sm" data-pst-renomear={p.id} aria-label={'Renomear a pasta ' + p.nome} title="Renomear" onClick={() => acoes.setJanela({ qual: 'renomear', p })}><Icone n="renomear" /><span className="pst-rot">Renomear</span></button>}
        {pd.arquivar && (p.arquivada
          ? <button type="button" className="btn sm" data-pst-reabrir={p.id} aria-label={'Reabrir a pasta ' + p.nome} title="Reabrir" onClick={() => acoes.reabrir(p)}><Icone n="restaurar" /><span className="pst-rot">Reabrir</span></button>
          : <button type="button" className="btn sm" data-pst-arquivar={p.id} aria-label={'Arquivar a pasta ' + p.nome} title="Arquivar" onClick={() => acoes.setJanela({ qual: 'arquivar', p })}><Icone n="arquivar" /><span className="pst-rot">Arquivar</span></button>)}
        {excluir}
      </CabPagina>
      <div className="efl-abas-linha">
        <div className="int-abas" role="tablist" aria-label={'Pasta ' + p.nome}>
          {[['lanc', 'Lançamentos', emUso.length], ['arq', 'Arquivados', arq.length]].map(([k, nome, n]) => <button key={k} type="button" role="tab" aria-selected={aba === k} className={'int-aba' + (aba === k ? ' on' : '')} data-pst-sub={k} onClick={() => setAba(k)}>{nome}<span className="qt">{n}</span></button>)}
        </div>
      </div>
      {p.arquivada && <p className="pst-nota" data-pst-nota-arq><Icone n="cadeado" />Pasta arquivada: o que está nela fica guardado só para ler e ela não recebe lançamento novo.</p>}
      <TabelaArquivos nome="pasta-lanc" rotulo={p.nome + ': ' + (aba === 'arq' ? 'Arquivados' : 'Lançamentos')} colunas={cols} itens={lista} base={base} unidade={['registro', 'registros']} lendo={lendo} reinicia={p.id + '|' + aba}
        vazio={base.length ? 'Nenhum registro com esse filtro.' : aba === 'arq' ? 'Nada arquivado nesta pasta. Aqui ficam os registros arquivados, cancelados e obsoletos.' : 'Nenhum lançamento nesta pasta ainda. Para lançar, abra uma planilha, um documento ou um quadro e use Arquivo › Lançar na pasta.'}
        detalhe={(f) => dadosDoRegistro(f, cx, pd, nuvem, reps.get(f.id))}
        linha={(f, extra) => {
          const [tom] = SIT[situacaoLanc(f)];
          return (
            <Tr className={'arq lc-linha lc-' + situacaoLanc(f) + (extra.naGaveta ? ' na-gaveta' : '')} key={f.id} data-id={f.id} data-lc={f.lanc.numero}>
              <td className="c-codigo">{f.lanc.aguarda ? <>{f.lanc.aguarda.sigla}-{f.lanc.aguarda.ano}<small className="lc-rep" data-lc-aguarda={f.id}>Aguardando número</small></> : numeroComRev(f.lanc)}{reps.has(f.id) && <small className="lc-rep" data-lc-rep={f.id}>Número repetido</small>}</td>
              <td className="c-nome"><button type="button" className="abre" title={f.nome} onClick={() => cx.abrir(f.id)}><span className="ri"><Icone n={f.tipo} /></span><span className="txt"><b>{f.nome}</b><span className="so-cel">{f.lanc.aguarda ? `${f.lanc.aguarda.sigla}-${f.lanc.aguarda.ano} · Aguardando número` : `${numeroComRev(f.lanc)} · ${sitTx(f)}`}{reps.has(f.id) ? ' · Número repetido' : ''}</span></span></button></td>
              <td className="c-tipo">{TIPOS[f.tipo] ? TIPOS[f.tipo].nome : ''}</td>
              <td className="c-mes">{mesTx(f.lanc.em)}</td>
              <td className="c-situacao"><Situacao tom={tom} data-lc-sit={f.lanc.numero}>{sitTx(f)}</Situacao></td>
              <td className="c-quando">{dataHora(f.lanc.em)}</td>
              {temNuvem && <td className="c-nuvem"><Situacao tom={nuvemTom(nuvem, f)} data-lc-nuvem={f.id} title={situacaoNuvem(nuvem, f)}>{nuvemTx(nuvem, f)}</Situacao>{nuvem.pode && nuvem.erro(f.id) && <button type="button" className="int-tentar" data-int-tentar={f.id} onClick={() => nuvem.tentar(f.id)}>Tentar de novo</button>}</td>}
              <td className="c-acoes"><span className="acoes"><BotaoDetalhes nome={f.nome} extra={extra} /></span></td>
            </Tr>
          );
        }} />
    </div>
  );
}

/* ---------- janelas (estilo Camadas) ---------- */
function JanelasPasta({ acoes, fichas }) {
  const j = acoes.janela;
  if (!j) return null;
  const fechar = () => acoes.setJanela(null);
  if (j.qual === 'nova' || j.qual === 'renomear') return <JanelaNomePasta p={j.p} outras={acoes.outras} aoFechar={fechar} aoSalvar={(d) => (j.p ? acoes.renomear(j.p, d) : acoes.criar(d))} />;
  if (j.qual === 'arquivar') return <JanelaArquivar p={j.p} n={lancamentosDa(fichas, j.p.id).length} aoFechar={fechar} aoArquivar={() => acoes.arquivar(j.p)} />;
  if (j.qual === 'excluir') { const n = lancamentosDa(fichas, j.p.id).length; return <JanelaExcluir p={j.p} n={n} aoFechar={fechar} aoExcluir={(m) => acoes.excluir(j.p, m, n)} />; }
  return null;
}

function JanelaNomePasta({ p, outras = [], aoFechar, aoSalvar }) {
  const usadas = [...outras, ...vivas(registroAtual())].filter((x) => !p || x.id !== p.id).map((x) => x.sigla);
  const [nome, setNome] = useState(p ? p.nome : '');
  const [sigla, setSigla] = useState(p ? p.sigla : '');
  const [mexeuSigla, setMexeu] = useState(!!p);
  const [erro, setErro] = useState('');
  const sg = mexeuSigla ? sigla : (nome.trim() ? siglaSugerida(nome, usadas) : '');
  const previa = conferirPasta(registroAtual(), { nome, sigla: sg }, p ? p.id : null, outras);
  const salvar = () => { const e = aoSalvar({ nome, sigla: sg }); if (e) setErro(e); };
  return (
    <Janela titulo={p ? 'Renomear pasta' : 'Nova pasta'} icone="pasta" subtitulo={p ? p.nome : 'Lugar dos lançamentos (registros)'} aoFechar={aoFechar} classe="pst-janela"
      rodape={<><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-pst-salvar disabled={!!previa} onClick={salvar}>{p ? 'Salvar' : 'Criar pasta'}</button></>}>
      <form className="janela-c pst-campos" onSubmit={(ev) => { ev.preventDefault(); if (!previa) salvar(); }}>
        <section className="rg-cartao"><span className="rg-cab">Pasta</span>
          <label className="campo"><span>Nome</span><input data-foco data-pst-nome value={nome} maxLength={60} placeholder="Ex.: Calibração" onChange={(ev) => { setNome(ev.target.value); setErro(''); }} /></label>
          <label className="campo"><span>Sigla do número</span><input data-pst-sigla-campo value={sg} maxLength={5} placeholder="Ex.: CAL" onChange={(ev) => { setMexeu(true); setSigla(ev.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '')); setErro(''); }} /></label>
          <small className="op-dica" data-pst-exemplo>{sg ? `Os lançamentos desta pasta vão ganhar números como ${sg}-${new Date().getFullYear()}-0001.` : 'A sigla vai no número de cada lançamento.'}{p ? ' Os números já dados não mudam.' : ''}</small>
        </section>
        {(erro || (previa && nome.trim())) && <p className="rg-alerta nivel-warning" data-pst-erro>{erro || previa}</p>}
      </form>
    </Janela>
  );
}

function JanelaArquivar({ p, n, aoFechar, aoArquivar }) {
  return (
    <Janela titulo="Arquivar pasta" icone="arquivar" subtitulo={p.nome + ' · ' + contar(n, 'lançamento', 'lançamentos')} aoFechar={aoFechar} classe="pst-janela"
      rodape={<><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-pst-confirmar-arquivar onClick={aoArquivar}>Arquivar</button></>}>
      <div className="janela-c pst-campos">
        <p className="rg-alerta nivel-information">A pasta sai da lista "Em uso" e não recebe lançamento novo. Tudo o que está nela continua guardado, só para ler, na aba Arquivadas. Dá para reabrir depois.</p>
      </div>
    </Janela>
  );
}

function JanelaExcluir({ p, n, aoFechar, aoExcluir }) {
  const [motivo, setMotivo] = useState('');
  const [erro, setErro] = useState('');
  const curto = motivo.trim().length < MOTIVO_MINIMO;
  return (
    <Janela titulo="Excluir pasta" icone="lixeira" subtitulo={p.nome} aoFechar={aoFechar} classe="pst-janela"
      rodape={<><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm perigo" data-pst-confirmar-excluir disabled={n > 0 || curto} onClick={() => { const e = aoExcluir(motivo); if (e) setErro(e); }}>Excluir pasta</button></>}>
      <div className="janela-c pst-campos">
        {n > 0
          ? <p className="rg-alerta nivel-stop" data-pst-tem-lanc>Esta pasta tem {contar(n, 'lançamento', 'lançamentos')}: ela não pode ser excluída, só arquivada.</p>
          : <>
            <p className="rg-alerta nivel-warning">A pasta está vazia. Ela sai das listas, mas o nome, quem excluiu, quando e o motivo ficam guardados na aba Excluídas.</p>
            <label className="campo"><span>Motivo (obrigatório)</span><textarea data-foco data-pst-motivo rows={3} maxLength={300} value={motivo} placeholder="Ex.: pasta criada por engano" onChange={(ev) => { setMotivo(ev.target.value); setErro(''); }} /></label>
          </>}
        {erro && <p className="rg-alerta nivel-warning" data-pst-erro>{erro}</p>}
      </div>
    </Janela>
  );
}
