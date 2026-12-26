/* EFCdocs — páginas: Início, lista por tipo, Lixeira, Pastas e Documentos externos (prévia da v0.8.0). */
import { TIPOS, ativos, naLixeira, maisRecentes } from '../nucleo/modelo.js';
import { LIMITE_DEMO } from '../nucleo/banco.js';
import { deEdicao } from '../nucleo/separar.js'; /* v0.6.86: o que está na rede não aparece nas abas de edição */
import { useCallback, useEffect, useState } from 'react';
import { BarraVarios } from '../varios/BarraVarios.jsx'; import '../varios/varios.css'; /* v0.6.284 */
import { Icone, dataHora, usarEsc } from './comum.jsx';
import { CabPagina, SeloTotal, TabelaArquivos, Tr } from './listas.jsx';
import { dadosDoArquivo } from './gaveta.jsx';
import { AbrirWord } from './abrirWord.jsx'; /* v0.6.224 */
import { AvisoValidade } from '../pastas/AvisoValidade.jsx';
import { LembreteCopia } from '../copia/LembreteCopia.jsx';
import { usarTabela } from './colunas.jsx';
import { filtrarPorColunas, temFiltroDeColuna, temAlgoParaLimpar, mudarTabela, limparColunasSoltas } from './tabelaColunas.js';

const CMD_NOVO = { planilha: 'arquivo.novaPlanilha', docx: 'arquivo.novoDocumento', postits: 'arquivo.novoQuadro' };
/* o que cada botão "Novo" faz: vai na dica (parar o mouse em cima), não na tela */
const DESCRICAO = {
  planilha: 'Fórmulas em português. Abre e salva arquivos do Excel (.xlsx).',
  docx: 'POP, formulários e documentos internos.',
  postits: 'Quadro, Kanban e fluxograma com setas.',
};
const NOME_CURTO = { planilha: 'Planilha', docx: 'Documento', postits: 'Quadro' };

/** Botões de "Novo": compactos, ícone e nome; a descrição fica na dica. */
function BotoesNovo({ tipos, cx }) {
  return (
    <>
      {tipos.map((t) => {
        const bloq = cx.bloqueado(CMD_NOVO[t]);
        const dica = `${TIPOS[t].novo}|${bloq || DESCRICAO[t] + (TIPOS[t].chega ? ` Editor na ${TIPOS[t].chega}.` : '')}`;
        return (
          <button key={t} type="button" className="btn pg-novo" disabled={!!bloq} data-dica={dica} aria-label={TIPOS[t].novo} data-novo={t} onClick={() => cx.executar(CMD_NOVO[t])}>
            <Icone n="plus" />{tipos.length === 1 ? TIPOS[t].novo : NOME_CURTO[t]}
          </button>
        );
      })}
    </>
  );
}

/* ---------- filtro único, recolhível: um botão com o resumo que abre um painel ---------- */
const ORDENS = { recentes: 'Mais recentes', antigos: 'Mais antigos', nome: 'Nome (A a Z)' };
export const FILTRO_PADRAO = { q: '', tipo: 'todos', ordem: 'recentes' };
const filtrosGuardados = {}; // o filtro de cada página continua igual ao voltar para ela
const semAcento = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export function aplicarFiltro(lista, f) {
  const q = semAcento(f.q).trim();
  let out = lista.filter((x) => (f.tipo === 'todos' || x.tipo === f.tipo) && (!q || semAcento(x.nome).includes(q)));
  if (f.ordem === 'nome') out = [...out].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' }));
  else if (f.ordem === 'antigos') out = [...out].reverse();
  return out;
}

export function useFiltro(chave) {
  const [f, setF] = useState(() => filtrosGuardados[chave] || FILTRO_PADRAO);
  const mudar = (novo) => { filtrosGuardados[chave] = novo; setF(novo); };
  return [f, mudar];
}

/** v0.6.24 · no lugar do botão Filtro: aparece só quando alguma coluna está filtrada ou ordenada (as travadas ficam). */
export function LimparFiltros({ tabela }) {
  return <button type="button" className="pg-limpar" data-limpar-filtros onClick={() => mudarTabela(tabela, limparColunasSoltas)}><Icone n="x" />Limpar filtros</button>;
}
export function Filtro({ f, mudar, tipos, aberto, setAberto, colunas }) {
  const ativo = f.q || f.tipo !== 'todos' || f.ordem !== 'recentes' || colunas;
  const resumo = [f.q ? `"${f.q}"` : null, tipos && f.tipo !== 'todos' ? TIPOS[f.tipo].nome : null, ORDENS[f.ordem], colunas ? 'filtro nas colunas' : null].filter(Boolean).join(' · ');
  return (
    <button type="button" className={'filtro-b' + (ativo ? ' on' : '') + (aberto ? ' aberto' : '')} aria-expanded={aberto} aria-controls="filtro-painel" onClick={() => setAberto(!aberto)}>
      <Icone n="filtro" /><span className="res">{resumo}</span><Icone n="chevronBaixo" />
    </button>
  );
}

export function PainelFiltro({ f, mudar, tipos, fechar, tabela, colunas }) {
  const ativo = f.q || f.tipo !== 'todos' || f.ordem !== 'recentes' || colunas;
  return (
    <div className="filtro-p" id="filtro-painel" onKeyDown={(ev) => { if (ev.key === 'Escape') { ev.stopPropagation(); fechar(); } }}>
      <label className="campo"><span>Nome</span>
        <input value={f.q} placeholder="Procurar pelo nome" autoFocus onChange={(ev) => mudar({ ...f, q: ev.target.value })} />
      </label>
      {tipos && (
        <label className="campo"><span>Tipo</span>
          <select value={f.tipo} onChange={(ev) => mudar({ ...f, tipo: ev.target.value })}>
            <option value="todos">Todos</option>
            {tipos.map((t) => <option key={t} value={t}>{TIPOS[t].nome}</option>)}
          </select>
        </label>
      )}
      <label className="campo"><span>Ordem</span>
        <select value={f.ordem} onChange={(ev) => mudar({ ...f, ordem: ev.target.value })}>
          {Object.entries(ORDENS).map(([k, n]) => <option key={k} value={k}>{n}</option>)}
        </select>
      </label>
      <button type="button" className="btn sm" data-filtro-limpar disabled={!ativo} onClick={() => { mudar(FILTRO_PADRAO); if (tabela) mudarTabela(tabela, limparColunasSoltas); }}>Limpar</button>
    </div>
  );
}

/* v0.6.24 · cada coluna diz o valor dela (v) e o texto da lista de valores (txt) para o menu da coluna */
const dia = (iso) => { const t = Date.parse(iso); return Number.isFinite(t) ? new Date(t).toLocaleDateString('pt-BR') : ''; };
const hora = (iso) => { const t = Date.parse(iso); return Number.isFinite(t) ? t : ''; };
export const COL_NOME = { id: 'nome', rot: 'Nome', cls: 'c-nome', v: (x) => x.nome || '' };
export const COL_TIPO = { id: 'tipo', rot: 'Tipo', cls: 'c-tipo', v: (x) => (TIPOS[x.tipo] ? TIPOS[x.tipo].nome : '') };
export const COL_QUANDO = { id: 'quando', rot: 'Alterado em', cls: 'c-quando', tipo: 'data', v: (x) => hora(x.alteradoEm), txt: (x) => dia(x.alteradoEm) };
export const COL_ACOES = { id: 'acoes', rot: <span className="so-leitor">Ações</span>, cls: 'c-acoes', fixa: true };

/**
 * Uma tela de lista no layout da família: cabeçalho (título, selo do total, ações), filtro único e a tabela.
 * sub = a lista é uma parte da tela (Recentes, no Início): o cabeçalho dela é menor e não repete o título da página.
 */
function ListaFiltrada({ chave, titulo, unidade, todos, tipos, cx, vazio, lendo, meta, acoes, sub, lixeira }) {
  const [f, mudar] = useFiltro(chave);
  const tabela = chave || 'lista';
  const st = usarTabela(tabela);
  const semTipo = unidade[1] !== 'arquivos';
  const colunas = lixeira ? COLUNAS_LIXEIRA : semTipo ? [COL_NOME, COL_QUANDO, COL_ACOES] : [COL_NOME, COL_TIPO, COL_QUANDO, COL_ACOES];
  /* v0.6.24: o botão Filtro da tela saiu (os filtros moram no cabeçalho das colunas); um filtro antigo guardado não vale mais */
  const base = aplicarFiltro(todos, FILTRO_PADRAO);
  const lista = filtrarPorColunas(base, colunas, st);
  const comColunas = temFiltroDeColuna(st);
  /* v0.6.284: escolher vários arquivos (baixar juntos, lixeira). null = desligado */
  const [esc, setEsc] = useState(null), sairEsc = useCallback(() => setEsc(null), []), idsJa = lista.map((x) => x.id).join();
  useEffect(() => { setEsc((e) => { if (!e) return e; const v = new Set(lista.filter((x) => e.has(x.id)).map((x) => x.id)); return v.size === e.size ? e : v; }); }, [idsJa]); // eslint-disable-line react-hooks/exhaustive-deps
  const trocaEsc = (id) => setEsc((e) => { const v = new Set(e); if (v.has(id)) v.delete(id); else v.add(id); return v; });
  return (
    <>
      <CabPagina titulo={titulo} sub={sub} meta={<><SeloTotal n={lista.length} total={todos.length} unidade={unidade} lendo={lendo} />{meta}</>}>
        {temAlgoParaLimpar(st) && <LimparFiltros tabela={tabela} />}
        {todos.length > 1 && <button type="button" className={'iconbtn vr-liga' + (esc ? ' on' : '')} data-varios aria-pressed={!!esc} aria-label="Escolher vários arquivos" title="Escolher vários arquivos" onClick={() => setEsc((e) => (e ? null : new Set()))}><Icone n="varios" /></button>}
        {acoes}
      </CabPagina>
      <TabelaArquivos nome={tabela} rotulo={titulo} colunas={colunas} itens={lista} base={base} unidade={unidade} lendo={lendo} reinicia={f.q + '|' + f.tipo + '|' + f.ordem}
        vazio={todos.length ? 'Nenhum arquivo com esse filtro.' : vazio}
        detalhe={(x) => dadosDoArquivo(x, cx)}
        linha={(x, extra) => <LinhaArquivo key={x.id} f={x} cx={cx} semTipo={semTipo} lixeira={lixeira} extra={esc ? { ...extra, esc: esc.has(x.id), trocaEsc } : extra} />} />
      {esc && <BarraVarios lista={lista} escolhidos={esc} mudar={setEsc} cx={cx} lixeira={lixeira} aoSair={sairEsc} />}
    </>
  );
}

/** O botão que abre a gaveta da linha (R8): o primeiro das ações, em todas as listas. */
export function BotaoDetalhes({ nome, extra }) {
  if (!extra || !extra.detalhar) return null;
  return <button type="button" className="iconbtn" data-detalhes aria-label={'Detalhes: ' + nome} aria-pressed={extra.naGaveta} title="Detalhes (abre ao lado, sem abrir o arquivo)" onClick={extra.detalhar}><Icone n="painel" /></button>;
}

export function LinhaArquivo({ f, cx, lixeira, semTipo, extra }) {
  const bloq = (acao) => cx.bloqueado(acao, f);
  const quando = lixeira ? dataHora(f.lixeiraEm) : dataHora(f.alteradoEm);
  return (
    <Tr className={'arq' + (extra && extra.naGaveta ? ' na-gaveta' : '') + (extra && extra.esc ? ' vr-sim' : '')} data-id={f.id}>
      <td className="c-nome">
        <button type="button" className="abre" {...(extra && extra.trocaEsc ? { role: 'checkbox', 'aria-checked': !!extra.esc, onClick: () => extra.trocaEsc(f.id) } : { onClick: () => (lixeira ? null : cx.abrir(f.id)), disabled: lixeira, style: lixeira ? { cursor: 'default' } : undefined })} title={f.nome}>
          {extra && extra.trocaEsc ? <span className="ri vr-ri"><input type="checkbox" className="vr-caixa" checked={!!extra.esc} readOnly tabIndex={-1} aria-hidden="true" style={{ pointerEvents: 'none' }} /></span> : <span className="ri"><Icone n={f.tipo} /></span>}
          <span className="txt">
            <b>{f.nome}</b>
            <span className="so-cel">{semTipo ? '' : TIPOS[f.tipo].nome + ' · '}{quando}</span>
          </span>
        </button>
      </td>
      {!semTipo && <td className="c-tipo">{TIPOS[f.tipo].nome}</td>}
      <td className="c-quando">{quando}</td>
      <td className="c-acoes">
        {lixeira ? (
          <span className="acoes">
            <BotaoDetalhes nome={f.nome} extra={extra} />
            <button type="button" className="iconbtn" data-restaurar aria-label={'Restaurar: ' + f.nome} title={bloq('arquivo.restaurar') || 'Restaurar'} disabled={!!bloq('arquivo.restaurar')} onClick={() => cx.restaurar(f)}><Icone n="restaurar" /></button>{/* v0.6.92 (comentário do Elias no V89-01): Restaurar também vira ícone; as ações ficam no canto direito */}
            <button type="button" className="iconbtn apagar-ic" data-apagar-sempre aria-label={'Apagar para sempre: ' + f.nome} title={bloq('arquivo.excluirDeVez') || 'Apagar para sempre'} disabled={!!bloq('arquivo.excluirDeVez')} onClick={() => cx.excluirDeVez(f)}><Icone n="lixeira" /></button>{/* v0.6.89 (decisão do Elias, 02/12): só o ícone de lixeira, em vermelho; o aviso que pergunta antes continua */}
          </span>
        ) : (
          <span className="acoes">
            <BotaoDetalhes nome={f.nome} extra={extra} />
            <button type="button" className="iconbtn" aria-label={'Renomear: ' + f.nome} title={bloq('arquivo.renomear') || 'Renomear'} disabled={!!bloq('arquivo.renomear')} onClick={() => cx.perguntarNome(f)}><Icone n="renomear" /></button>
            <button type="button" className="iconbtn" aria-label={'Mandar para a lixeira: ' + f.nome} title={bloq('arquivo.lixeira') || 'Mandar para a lixeira'} disabled={!!bloq('arquivo.lixeira')} onClick={() => cx.lixeira(f)}><Icone n="lixeira" /></button>
          </span>
        )}
      </td>
    </Tr>
  );
}

function SeloDemo({ fichas, demo, cx }) {
  if (!demo) return null;
  const n = ativos(fichas).length;
  const explicar = () => cx.avisar(`Demonstração: até ${LIMITE_DEMO} arquivos, guardados só neste aparelho. O que você exportar sai com a marca DEMO · EFC.`, { ic: 'info', longo: true });
  return <button type="button" className={'efl-selo demo-selo ' + (n >= LIMITE_DEMO ? 'warn' : '')} onClick={explicar} title="O que é a demonstração?">Demonstração: {n} de {LIMITE_DEMO} arquivos</button>;
}

/* v0.4.9 (L02/L05): cartões grandes de criar; cada um é uma prévia em branco do próprio arquivo (papel claro, em qualquer tema) */
const PREVIA = {
  planilha: <span className="pv pv-pl" aria-hidden="true"><i className="pv-cab" /><i className="pv-col" /></span>,
  docx: <span className="pv pv-dc" aria-hidden="true"><i /><i /><i /><i /><i className="curta" /><i /><i /><i className="curta" /></span>,
  postits: <span className="pv pv-qd" aria-hidden="true"><i className="pv-pit" /><i className="pv-pit b" /><i className="pv-seta" /></span>,
};
const FRASE = { planilha: 'Tabela com contas, em português', docx: 'POP, formulário e documento interno', postits: 'Post-its, setas, Kanban e fluxograma' };
function CartoesInicio({ cx }) {
  return (
    <div className="cartoes-novos">
      {['planilha', 'docx', 'postits'].map((t) => {
        const bloq = cx.bloqueado(CMD_NOVO[t]);
        const dica = `${TIPOS[t].novo}|${bloq || DESCRICAO[t] + (TIPOS[t].chega ? ` Editor na ${TIPOS[t].chega}.` : '')}`;
        return (
          <button key={t} type="button" className="cartao-novo" disabled={!!bloq} data-novo={t} data-dica={dica} onClick={() => cx.executar(CMD_NOVO[t])}>
            {PREVIA[t]}
            <span className="cn-rod">
              <span className="ri"><Icone n={t} /></span>
              <span className="cn-tx"><b>{NOME_CURTO[t]} em branco</b><span>{FRASE[t]}</span></span>
              {TIPOS[t].chega && <span className="em">{TIPOS[t].chega}</span>}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export function Inicio({ fichas, cx, demo, lendo }) {
  const lista = maisRecentes(ativos(fichas).filter(deEdicao));
  return (
    <div className="pagina pg-lista pg-inicio">
      <CabPagina titulo="Início" meta={<SeloDemo fichas={fichas} demo={demo} cx={cx} />}>
        <button type="button" className="btn" data-abrir-excel data-dica="Abrir do Excel|Traz uma cópia de um arquivo .xlsx ou .xlsm como planilha nova. O original não muda." onClick={() => cx.executar('arquivo.abrir')}><Icone n="excel" />Abrir do Excel</button>
        <AbrirWord cx={cx} />{/* v0.6.224 (V223-S2) */}
        {cx.instalar && <button type="button" className="btn instalar" onClick={cx.instalar}><Icone n="instalar" />Instalar</button>}
      </CabPagina>
      <LembreteCopia fichas={fichas} cx={cx} />{/* v0.6.278 */}
      <AvisoValidade fichas={fichas} />{/* v0.6.184: documentos externos a vencer e vencidos */}
      <CartoesInicio cx={cx} />
      <ListaFiltrada chave="inicio" titulo="Recentes" sub unidade={['arquivo', 'arquivos']} todos={lista} tipos={['planilha', 'docx', 'postits']} cx={cx} lendo={lendo}
        vazio="Comece criando uma planilha. Tudo fica salvo neste aparelho." />
    </div>
  );
}

const TITULO_TIPO = { planilha: 'Planilhas', docx: 'Documentos', postits: 'Quadros' };
export function ListaDoTipo({ tipo, fichas, cx, demo, lendo }) {
  const lista = maisRecentes(ativos(fichas).filter((f) => f.tipo === tipo && deEdicao(f)));
  const unidade = { planilha: ['planilha', 'planilhas'], docx: ['documento', 'documentos'], postits: ['quadro', 'quadros'] }[tipo];
  const chega = TIPOS[tipo].chega;
  return (
    <div className="pagina pg-lista">
      <ListaFiltrada chave={tipo} titulo={TITULO_TIPO[tipo]} unidade={unidade} todos={lista} cx={cx} lendo={lendo}
        meta={<>
          {chega && <span className="efl-selo pg-breve" title={`O editor de ${TIPOS[tipo].nome.toLowerCase()} chega na ${chega}. Já dá para criar, renomear e organizar.`}><Icone n="info" />Editor na {chega}</span>}
          <SeloDemo fichas={fichas} demo={demo} cx={cx} />
        </>}
        acoes={<>{tipo === 'docx' && <AbrirWord cx={cx} />}<BotoesNovo tipos={[tipo]} cx={cx} /></>}
        vazio={`Nenhum${tipo === 'postits' ? ' quadro' : tipo === 'docx' ? ' documento' : 'a planilha'} ainda.`} />
    </div>
  );
}

const COLUNAS_LIXEIRA = [COL_NOME, COL_TIPO, { id: 'quando', rot: 'Na lixeira desde', cls: 'c-quando', tipo: 'data', v: (x) => hora(x.lixeiraEm), txt: (x) => dia(x.lixeiraEm) }, COL_ACOES];
export function Lixeira({ fichas, cx, lendo }) {
  const lista = maisRecentes(naLixeira(fichas));
  return (
    <div className="pagina pg-lista pg-lixeira">
      <ListaFiltrada chave="lixeira" titulo="Lixeira" unidade={['arquivo', 'arquivos']} todos={lista} tipos={['planilha', 'docx', 'postits']} cx={cx} lendo={lendo} lixeira
        vazio="A lixeira está vazia." meta={<span className="pg-nota">Restaure ou apague para sempre.</span>} />
    </div>
  );
}

/* v0.6.182: a página "em breve" das Pastas saiu; a tela de verdade está em src/pastas/PaginaPastas.jsx */

const O_QUE_VEM = {
  planilha: ['Grade com fórmulas em português e explicação da conta', 'Barra de status com Soma, Média e Contagem', 'Abrir e salvar Excel (.xlsx e .xlsm) com relatório do que veio e do que ficou de fora'],
  docx: ['POP com cabeçalho travado e campos de formulário', 'Revisões no editor: comparar, linha do tempo, aprovação', 'Abrir e salvar Word, PDF retrato'],
};

/** Área do editor que ainda não chegou (planilha e documento). */
export function EditorEmBreve({ tipo }) {
  return (
    <div className={'sup sup-' + tipo} aria-label={'Área do editor de ' + TIPOS[tipo].nome}>
      {tipo === 'docx' && <div className="folha" />}
      <div className="card aviso-ed">
        <span className="ic"><Icone n={tipo} /></span>
        <h2>Editor de {TIPOS[tipo].nome.toLowerCase()} chega na {TIPOS[tipo].chega}</h2>
        <p>O arquivo já fica guardado no aparelho e dá para renomear.</p>
        <ul>{O_QUE_VEM[tipo].map((t) => <li key={t}><Icone n="check" />{t}</li>)}</ul>
      </div>
    </div>
  );
}
