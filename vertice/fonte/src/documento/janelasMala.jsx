/* Vértice Docs · Documento (v0.6.162 e v0.6.163, 0.7.9): as janelas da Mala Direta, como no Word: Nova Lista de Endereços,
   Selecionar Fonte de Dados (Planilha do Vértice, .xlsx ou .csv) e Selecionar Tabela, Destinatários da Mala Direta (marcar,
   classificar, filtrar, duplicatas), Inserir Campo de Mesclagem, Bloco de Endereço, Linha de Saudação, Coincidir Campos, as Regras,
   Localizar Destinatário, Verificar Erros e Concluir e Mesclar. Carrega só quando abre. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import * as M from './malaDireta.js';
import { porCampo, aplicarPrevia, conteudoMesclado, imprimirConteudo, blocosDoCorpo } from './malaDoc.js';
import { JANELAS_ETIQUETAS } from './janelasEtiquetas.jsx';

const Rodape = ({ ok, okNome = 'OK', aoFechar, desligado, extra }) => (<>{extra}<span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok disabled={desligado} onClick={ok}>{okNome}</button></>);
const Sel = ({ v, set, opcoes, rotulo, dado }) => (<label className="campo rg-campo"><span>{rotulo}</span><select value={v} data-campo={dado} onChange={(e) => set(e.target.value)}>{opcoes.map((o) => (Array.isArray(o) ? <option key={o[0]} value={o[0]}>{o[1]}</option> : <option key={o} value={o}>{o}</option>))}</select></label>);
/** uma prévia de um campo para o registro n (com setinhas, como no Word) */
function Previa({ mala, codigo, titulo = 'Visualização' }) {
  const regs = useMemo(() => M.registrosAtivos(mala), [mala]);
  const [n, setN] = useState(0);
  const txt = regs.length ? M.resultado(codigo, M.contexto(mala, regs, Math.min(n, regs.length - 1))) : '';
  return (
    <section className="rg-cartao dc-mm-previa" data-mm-previa>
      <span className="rg-cab">{titulo}</span>
      <div className="dc-mm-nav"><button type="button" className="btn sm ic" aria-label="Anterior" onClick={() => setN((x) => Math.max(0, x - 1))}><Icone n="setaEsq" /></button><span>{regs.length ? `${Math.min(n, regs.length - 1) + 1} de ${regs.length}` : 'Sem destinatários'}</span><button type="button" className="btn sm ic" aria-label="Próximo" onClick={() => setN((x) => Math.min(regs.length - 1, x + 1))}><Icone n="setaDir" /></button></div>
      <pre className="dc-mm-texto" data-mm-texto>{txt || ' '}</pre>
    </section>
  );
}

/* ---------- Nova Lista de Endereços ---------- */
function NovaLista({ dados, api, aoFechar }) {
  const [campos, setCampos] = useState(() => [...dados.campos]);
  const [linhas, setLinhas] = useState(() => (dados.linhas.length ? dados.linhas.map((l) => [...l]) : [campos.map(() => '')]));
  const [colunas, setColunas] = useState(false);
  const [novaCol, setNovaCol] = useState('');
  const mudar = (i, k, t) => setLinhas((ls) => ls.map((l, j) => (j === i ? l.map((x, q) => (q === k ? t : x)) : l)));
  const ok = () => {
    const ls = linhas.filter((l) => l.some((x) => String(x).trim()));
    if (!ls.length) { api.avisar('A lista está vazia: escreva pelo menos uma entrada.'); return; }
    const m = api.mala() || M.malaVazia();
    api.gravarMala({ ...m, fonte: { de: 'nova', nome: 'Lista deste documento' }, campos, linhas: ls.map((l) => campos.map((_, k) => l[k] || '')), fora: [], registro: 1 }, 'Nova Lista de Endereços');
    aoFechar();
  };
  return (
    <Janela titulo="Nova Lista de Endereços" icone="n:novaListaMala" subtitulo={`${linhas.length} entrada(s) · ${campos.length} colunas`} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm-larga"
      rodape={<Rodape ok={ok} aoFechar={aoFechar} extra={<><button type="button" className="btn sm" data-mm-nova-entrada onClick={() => setLinhas((l) => [...l, campos.map(() => '')])}>Nova Entrada</button><button type="button" className="btn sm" disabled={linhas.length < 2} onClick={() => setLinhas((l) => l.slice(0, -1))}>Excluir Entrada</button><button type="button" className="btn sm" aria-pressed={colunas} onClick={() => setColunas((x) => !x)}>Personalizar Colunas…</button></>} />}>
      <div className="janela-c" data-janela-nova-lista>
        {colunas && <section className="rg-cartao"><span className="rg-cab">Colunas</span>
          <div className="dc-mm-cols">{campos.map((c, k) => <span key={k} className="dc-mm-col"><input value={c} aria-label={'Coluna ' + (k + 1)} onChange={(e) => setCampos((cs) => cs.map((x, q) => (q === k ? e.target.value : x)))} /><button type="button" className="btn sm ic" aria-label={'Excluir a coluna ' + c} disabled={campos.length < 2} onClick={() => { setCampos((cs) => cs.filter((_, q) => q !== k)); setLinhas((ls) => ls.map((l) => l.filter((_, q) => q !== k))); }}><Icone n="lixeira" /></button></span>)}</div>
          <div className="dc-mm-addcol"><input value={novaCol} placeholder="Nome da coluna nova" data-mm-nova-col onChange={(e) => setNovaCol(e.target.value)} /><button type="button" className="btn sm" disabled={!novaCol.trim()} onClick={() => { setCampos((cs) => [...cs, novaCol.trim()]); setLinhas((ls) => ls.map((l) => [...l, ''])); setNovaCol(''); }}>Adicionar</button></div>
        </section>}
        <div className="dc-mm-grade"><table><thead><tr>{campos.map((c, k) => <th key={k}>{c}</th>)}</tr></thead>
          <tbody>{linhas.map((l, i) => <tr key={i}>{campos.map((_, k) => <td key={k}><input value={l[k] || ''} data-mm-cel={`${i}-${k}`} aria-label={`${campos[k]}, entrada ${i + 1}`} onChange={(e) => mudar(i, k, e.target.value)} /></td>)}</tr>)}</tbody></table></div>
        <p className="dc-pr-resumo">A lista fica guardada dentro deste documento.</p>
      </div>
    </Janela>
  );
}

/* ---------- Usar uma Lista Existente: Planilha do Vértice, .xlsx ou .csv ---------- */
function UsarLista({ api, aoFechar }) {
  const [planilhas, setPlanilhas] = useState(null), [livro, setLivro] = useState(null), [aba, setAba] = useState(''), [cab, setCab] = useState(true), [erro, setErro] = useState(''), [csv, setCsv] = useState(null);
  const arq = useRef(null);
  useEffect(() => { Promise.resolve(api.banco ? api.banco.fichas() : []).catch(() => []).then((l) => setPlanilhas(l.filter((f) => f.tipo === 'planilha' && f.status !== 'lixeira').sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR')))); }, [api]);
  const abrirLivro = (conteudo, nome, de) => { const abas = (conteudo.ordem || Object.keys(conteudo.abas || {})).map((id) => conteudo.abas[id]).filter((a) => a && !a.oculta); if (!abas.length) { setErro('A planilha não tem abas com dados.'); return; } setLivro({ abas, nome, de }); setAba(abas[0].id); setErro(''); };
  const ficha = async (f) => { try { const r = await api.banco.abrir(f.id); abrirLivro(r.conteudo, f.nome, 'planilha'); } catch (e) { setErro(String(e.message || e)); } };
  const arquivo = async (f) => {
    try {
      if (/\.csv$|\.txt$/i.test(f.name)) { const { textoDoCsv } = await import('../planilha/csv.js'); setCsv({ texto: textoDoCsv(new Uint8Array(await f.arrayBuffer())), /* v0.6.230 (Grok 162.11): ANSI, UTF-8 e UTF-16 */ nome: f.name.replace(/\.(csv|txt)$/i, '') }); setLivro(null); setErro(''); return; }
      const { lerArquivoExcel } = await import('../planilha/xlsx/abrir.js'); const a = api.destravar ? await api.destravar(f) : f; if (!a) return; /* v0.6.252 */ const r = await lerArquivoExcel(a); abrirLivro(r.conteudo, f.name.replace(/\.(xls[xm]?|ods)$/i, ''), 'xlsx');
    } catch (e) { setErro(String(e.message || e)); }
  };
  const tabela = useMemo(() => { if (csv) return M.lerCsv(csv.texto, cab); if (!livro) return null; return M.tabelaDaAba(livro.abas.find((a) => a.id === aba), cab); }, [csv, livro, aba, cab]);
  const ok = () => {
    if (!tabela || !tabela.linhas.length) { setErro('Essa tabela não tem linhas de dados.'); return; }
    const m = api.mala() || M.malaVazia(), nomeAba = livro && (livro.abas.find((a) => a.id === aba) || {}).nome;
    api.gravarMala({ ...m, fonte: csv ? { de: 'csv', nome: csv.nome } : { de: livro.de, nome: livro.nome, aba: nomeAba }, campos: tabela.campos, linhas: tabela.linhas, fora: [], filtro: [], ordem: [], registro: 1, mapa: {} }, 'Destinatários: ' + (csv ? csv.nome : livro.nome));
    aoFechar();
  };
  return (
    <Janela titulo={tabela ? 'Selecionar Tabela' : 'Selecionar Fonte de Dados'} icone="n:usarListaMala" subtitulo="Os destinatários vêm de uma Planilha do Vértice, de um arquivo do Excel ou de um .csv" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm"
      rodape={<Rodape ok={ok} aoFechar={aoFechar} desligado={!tabela} extra={<button type="button" className="btn sm" data-mm-arquivo onClick={() => arq.current && arq.current.click()}>Arquivo do Excel ou .csv…</button>} />}>
      <div className="janela-c" data-janela-usar-lista>
        <input ref={arq} type="file" hidden accept=".xlsx,.xlsm,.xls,.ods,.csv,.txt" data-mm-input onChange={(e) => { const f = e.target.files && e.target.files[0]; if (f) arquivo(f); e.target.value = ''; }} />
        {erro && <p className="rg-alerta nivel-warning">{erro}</p>}
        {!tabela && <section className="rg-cartao"><span className="rg-cab">Planilhas do Vértice</span>
          {planilhas === null ? <p className="dc-pr-resumo">Procurando…</p> : !planilhas.length ? <p className="dc-pr-resumo" data-mm-sem-planilha>Não há planilhas. Use “Arquivo do Excel ou .csv…”.</p>
            : <ul className="dc-lado-lista">{planilhas.map((f) => <li key={f.id}><button type="button" data-mm-planilha={f.id} onClick={() => ficha(f)}><Icone n="planilha" /><span><b>{f.nome}</b><small>Planilha do Vértice</small></span></button></li>)}</ul>}
        </section>}
        {tabela && <>
          {livro && livro.abas.length > 1 && <section className="rg-cartao"><span className="rg-cab">Aba de {livro.nome}</span><div className="rg-seg">{livro.abas.map((a) => <button type="button" key={a.id} aria-pressed={a.id === aba} data-mm-aba={a.nome} onClick={() => setAba(a.id)}>{a.nome}</button>)}</div></section>}
          <label className="dc-marca"><input type="checkbox" checked={cab} data-mm-cabecalho onChange={(e) => setCab(e.target.checked)} /> A primeira linha de dados contém cabeçalhos de coluna</label>
          <div className="dc-mm-grade so-ler"><table><thead><tr>{tabela.campos.map((c, k) => <th key={k}>{c}</th>)}</tr></thead><tbody>{tabela.linhas.slice(0, 6).map((l, i) => <tr key={i}>{l.map((x, k) => <td key={k}>{x}</td>)}</tr>)}</tbody></table></div>
          <p className="dc-pr-resumo" data-mm-resumo>{tabela.linhas.length} registro(s), {tabela.campos.length} campos.</p>
        </>}
      </div>
    </Janela>
  );
}

/* ---------- Destinatários da Mala Direta ---------- */
function EditarLista({ api, aoFechar }) {
  const m0 = api.mala();
  const [fora, setFora] = useState(() => new Set(m0.fora || []));
  const [ordem, setOrdem] = useState(() => (m0.ordem || [])[0] || null);
  const [filtro, setFiltro] = useState(() => (m0.filtro && m0.filtro.length ? m0.filtro : []).map((f) => ({ ...f })));
  const [dups, setDups] = useState(null);
  const vista = useMemo(() => M.registrosAtivos({ ...m0, fora: [], filtro, ordem: ordem ? [ordem] : [] }), [m0, filtro, ordem]);
  const marcar = (i) => setFora((s) => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n; });
  const todos = vista.every((r) => !fora.has(r.i));
  const ok = () => { api.gravarMala({ ...m0, fora: [...fora].sort((a, b) => a - b), filtro: filtro.filter((f) => f.campo), ordem: ordem ? [ordem] : [], registro: 1 }, 'Editar Lista de Destinatários'); aoFechar(); };
  return (
    <Janela titulo="Destinatários da Mala Direta" icone="n:editarListaMala" subtitulo={`${m0.fonte ? m0.fonte.nome + (m0.fonte.aba ? ' › ' + m0.fonte.aba : '') : 'Lista'} · ${vista.filter((r) => !fora.has(r.i)).length} de ${m0.linhas.length} entram`} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm-larga"
      rodape={<Rodape ok={ok} aoFechar={aoFechar} extra={<>{m0.fonte && m0.fonte.de === 'nova' && <button type="button" className="btn sm" onClick={() => api.janela('novaLista', { campos: m0.campos, linhas: m0.linhas })}>Editar…</button>}
        <button type="button" className="btn sm" data-mm-duplicatas onClick={() => setDups(M.duplicatas(m0))}>Localizar Duplicatas</button></>} />}>
      <div className="janela-c" data-janela-editar-lista>
        <div className="dc-mm-grade so-ler"><table><thead><tr><th><input type="checkbox" checked={todos} aria-label="Marcar todos" data-mm-todos onChange={() => setFora((s) => { const n = new Set(s); vista.forEach((r) => (todos ? n.add(r.i) : n.delete(r.i))); return n; })} /></th>
          {m0.campos.map((c) => <th key={c}><button type="button" className="dc-mm-ord" data-mm-ordenar={c} onClick={() => setOrdem((o) => (o && o.campo === c ? (o.desc ? null : { campo: c, desc: true }) : { campo: c, desc: false }))}>{c}{ordem && ordem.campo === c ? (ordem.desc ? ' ▼' : ' ▲') : ''}</button></th>)}</tr></thead>
          <tbody>{vista.map((r) => <tr key={r.i} className={fora.has(r.i) ? 'fora' : ''}><td><input type="checkbox" checked={!fora.has(r.i)} data-mm-marca={r.i} aria-label={'Incluir o registro ' + (r.i + 1)} onChange={() => marcar(r.i)} /></td>{m0.campos.map((c) => <td key={c}>{r.rec[c]}</td>)}</tr>)}</tbody></table></div>
        <section className="rg-cartao"><span className="rg-cab">Filtrar registros</span>
          {filtro.map((f, k) => <div key={k} className="dc-mm-filtro" data-mm-filtro={k}>
            {k > 0 ? <select value={f.liga || 'e'} aria-label="E ou Ou" onChange={(e) => setFiltro((l) => l.map((x, q) => (q === k ? { ...x, liga: e.target.value } : x)))}><option value="e">E</option><option value="ou">Ou</option></select> : <span className="dc-mm-onde">Onde</span>}
            <select value={f.campo} aria-label="Campo" data-mm-filtro-campo onChange={(e) => setFiltro((l) => l.map((x, q) => (q === k ? { ...x, campo: e.target.value } : x)))}>{m0.campos.map((c) => <option key={c} value={c}>{c}</option>)}</select>
            <select value={f.op} aria-label="Comparação" data-mm-filtro-op onChange={(e) => setFiltro((l) => l.map((x, q) => (q === k ? { ...x, op: e.target.value } : x)))}>{M.OPERADORES_FILTRO.map(([o, n]) => <option key={o} value={o}>{n}</option>)}</select>
            {f.op !== 'vazio' && f.op !== 'cheio' && <input value={f.valor || ''} aria-label="Comparar com" data-mm-filtro-valor onChange={(e) => setFiltro((l) => l.map((x, q) => (q === k ? { ...x, valor: e.target.value } : x)))} />}
            <button type="button" className="btn sm ic" aria-label="Tirar esta condição" onClick={() => setFiltro((l) => l.filter((_, q) => q !== k))}><Icone n="lixeira" /></button>
          </div>)}
          <button type="button" className="btn sm" data-mm-mais-filtro disabled={filtro.length >= 6} onClick={() => setFiltro((l) => [...l, { campo: m0.campos[0], op: '=', valor: '', liga: 'e' }])}>+ Condição</button>
        </section>
        {dups && <section className="rg-cartao" data-mm-dups><span className="rg-cab">Duplicatas</span>{!dups.length ? <p className="dc-pr-resumo">Nenhum registro repetido.</p> : <><p className="dc-pr-resumo">{dups.length} grupo(s) de registros iguais. Deixe marcado só um de cada.</p><button type="button" className="btn sm" data-mm-tirar-dups onClick={() => setFora((s) => { const n = new Set(s); dups.forEach((g) => g.slice(1).forEach((i) => n.add(i))); return n; })}>Desmarcar as repetidas</button></>}</section>}
      </div>
    </Janela>
  );
}

/* ---------- Inserir Campo de Mesclagem ---------- */
function InserirCampo({ api, aoFechar }) {
  const m = api.mala(); const [x, setX] = useState(m.campos[0] || '');
  const por = (c) => { porCampo(api.ed, (rPr) => M.campoMalaXml(c, rPr)); if (m.ver) aplicarPrevia(api.ed, m); };
  return (
    <Janela titulo="Inserir Campo de Mesclagem" icone="n:campoMala" subtitulo="Campos do banco de dados" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Fechar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!x} onClick={() => por(x)}>Inserir</button></>}>
      <div className="janela-c"><ul className="dc-lado-lista" role="listbox" aria-label="Campos">{m.campos.map((c) => <li key={c}><button type="button" role="option" aria-selected={x === c} className={x === c ? 'ativo' : ''} data-mm-campo={c} onClick={() => setX(c)} onDoubleClick={() => por(c)}><Icone n="n:campoMala" /><span><b>{c}</b></span></button></li>)}</ul></div>
    </Janela>
  );
}

/* ---------- Bloco de Endereço, Linha de Saudação e Coincidir Campos ---------- */
function BlocoEndereco({ api, aoFechar }) {
  const m = api.mala(); const [empresa, setEmpresa] = useState(true), [pais, setPais] = useState(false);
  const codigo = M.blocoEnderecoCodigo({ nomeEmpresa: empresa, pais });
  const ok = () => { porCampo(api.ed, (rPr) => M.campoCodigoXml(codigo, '«BlocoDeEndereço»', rPr)); if (m.ver) aplicarPrevia(api.ed, m); aoFechar(); };
  return (
    <Janela titulo="Inserir Bloco de Endereço" icone="n:blocoEndereco" subtitulo="Tratamento, nome, empresa, endereço, cidade, estado e CEP" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm"
      rodape={<Rodape ok={ok} aoFechar={aoFechar} extra={<button type="button" className="btn sm" onClick={() => api.janela('coincidir', {})}>Coincidir Campos…</button>} />}>
      <div className="janela-c" data-janela-bloco>
        <section className="rg-cartao"><span className="rg-cab">Incluir</span>
          <label className="dc-marca"><input type="checkbox" checked={empresa} data-mm-empresa onChange={(e) => setEmpresa(e.target.checked)} /> Nome da empresa</label>
          <label className="dc-marca"><input type="checkbox" checked={pais} data-mm-pais onChange={(e) => setPais(e.target.checked)} /> País</label>
        </section>
        <Previa mala={m} codigo={codigo} />
      </div>
    </Janela>
  );
}
function Saudacao({ api, aoFechar }) {
  const m = api.mala();
  const [s, setS] = useState('Prezado(a)'), [nome, setNome] = useState(M.FORMATOS_NOME[1][0]), [pont, setPont] = useState(','), [padrao, setPadrao] = useState('Prezado(a) Senhor(a),');
  const codigo = M.saudacaoCodigo({ saudacao: s, nome, pontuacao: pont, padrao });
  const ok = () => { porCampo(api.ed, (rPr) => M.campoCodigoXml(codigo, '«LinhaDeSaudação»', rPr)); if (m.ver) aplicarPrevia(api.ed, m); aoFechar(); };
  return (
    <Janela titulo="Inserir Linha de Saudação" icone="n:saudacaoMala" subtitulo="O começo da carta com o nome de cada destinatário" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm" rodape={<Rodape ok={ok} aoFechar={aoFechar} />}>
      <div className="janela-c" data-janela-saudacao>
        <section className="rg-cartao rg-duas"><span className="rg-cab">Formato da linha de saudação</span>
          <Sel rotulo="Saudação" v={s} set={setS} opcoes={M.SAUDACOES} dado="saudacao" />
          <Sel rotulo="Nome" v={nome} set={setNome} opcoes={M.FORMATOS_NOME} dado="formatoNome" />
          <Sel rotulo="Pontuação" v={pont} set={setPont} opcoes={[[',', ','], [':', ':'], ['', '(nenhuma)']]} dado="pontuacao" />
          <Sel rotulo="Para nomes inválidos" v={padrao} set={setPadrao} opcoes={['Prezado(a) Senhor(a),', 'Prezados Senhores,', 'Olá,', 'A quem possa interessar,']} dado="padrao" />
        </section>
        <Previa mala={m} codigo={codigo} />
      </div>
    </Janela>
  );
}
function Coincidir({ api, aoFechar }) {
  const m = api.mala(); const [mapa, setMapa] = useState(() => M.mapaDeCampos(m.campos, m.mapa || {}));
  const ok = () => { api.gravarMala({ ...m, mapa }, 'Coincidir Campos'); aoFechar(); };
  return (
    <Janela titulo="Coincidir Campos" icone="n:coincidirMala" subtitulo="Qual coluna da lista corresponde a cada parte do endereço" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm" rodape={<Rodape ok={ok} aoFechar={aoFechar} />}>
      <div className="janela-c" data-janela-coincidir><section className="rg-cartao dc-mm-coinc">{M.CAMPOS_ENDERECO.map(([tok, nome]) => <Sel key={tok} rotulo={nome} v={mapa[tok] || ''} set={(x) => setMapa((p) => ({ ...p, [tok]: x }))} opcoes={[['', '(sem correspondência)'], ...m.campos.map((c) => [c, c])]} dado={'coincidir-' + tok} />)}</section></div>
    </Janela>
  );
}

/* ---------- Regras ---------- */
const NOMES_REGRA = Object.fromEntries(M.REGRAS);
function Regra({ dados, api, aoFechar }) {
  const m = api.mala(), tipo = dados.tipo;
  const [o, setO] = useState({ campo: m.campos[0], op: '=', valor: '', entao: '', senao: '', pergunta: '', padrao: '', indicador: '', umaVez: false });
  const set = (k) => (v) => setO((x) => ({ ...x, [k]: v }));
  const T = (k, r, extra = {}) => <label className="campo rg-campo"><span>{r}</span><input value={o[k]} data-campo={k} onChange={(e) => set(k)(e.target.value)} {...extra} /></label>;
  const cond = <div className="rg-duas"><Sel rotulo="Nome do campo" v={o.campo} set={set('campo')} opcoes={m.campos} dado="campo" /><Sel rotulo="Comparação" v={o.op} set={set('op')} opcoes={M.OPERADORES} dado="op" />{o.op !== 'vazio' && o.op !== 'cheio' && T('valor', 'Comparar com')}</div>;
  const ok = () => {
    const r = M.codigoDaRegra(tipo, o); if (!r) return;
    porCampo(api.ed, (rPr) => (r.codigo ? M.campoCodigoXml(r.codigo, r.mostra, rPr) : M.regraXml(r.antes, r.campo, r.depois, r.mostra, rPr)));
    if (m.ver) aplicarPrevia(api.ed, m); aoFechar();
  };
  const falta = (tipo === 'perguntar' && (!o.indicador.trim() || !o.pergunta.trim())) || (tipo === 'preencher' && !o.pergunta.trim()) || (tipo === 'indicador' && !o.indicador.trim());
  return (
    <Janela titulo={'Inserir Campo do Word: ' + (NOMES_REGRA[tipo] || '').replace(/\.\.\.$/, '')} icone="n:regrasMala" subtitulo={{ se: 'Escreve um texto ou outro, conforme o campo', proximoSe: 'Passa ao próximo registro quando a condição vale', ignorarSe: 'Não faz a carta do registro quando a condição vale', perguntar: 'Pergunta ao mesclar e guarda a resposta num indicador', preencher: 'Pergunta ao mesclar e escreve a resposta', indicador: 'Guarda um texto num indicador para usar no documento' }[tipo]} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm" rodape={<Rodape ok={ok} aoFechar={aoFechar} desligado={falta} />}>
      <div className="janela-c" data-janela-regra={tipo}>
        <section className="rg-cartao">
          {(tipo === 'se' || tipo === 'proximoSe' || tipo === 'ignorarSe') && cond}
          {tipo === 'se' && <>{T('entao', 'Inserir este texto')}{T('senao', 'Caso contrário, inserir este texto')}</>}
          {(tipo === 'perguntar' || tipo === 'indicador') && T('indicador', 'Indicador', { placeholder: 'Ex.: Turno' })}
          {(tipo === 'perguntar' || tipo === 'preencher') && <>{T('pergunta', 'Aviso (a pergunta)')}{T('padrao', tipo === 'perguntar' ? 'Texto padrão do indicador' : 'Texto de preenchimento padrão')}<label className="dc-marca"><input type="checkbox" checked={o.umaVez} onChange={(e) => set('umaVez')(e.target.checked)} /> Perguntar uma vez</label></>}
          {tipo === 'indicador' && T('valor', 'Valor')}
        </section>
        {(tipo === 'perguntar' || tipo === 'preencher') && <p className="dc-pr-resumo">No Vértice a pergunta aparece uma vez, ao Concluir e Mesclar, e a resposta vale para todas as cartas.</p>}
      </div>
    </Janela>
  );
}

/* ---------- Localizar Destinatário e Verificar Erros ---------- */
function Localizar({ api, aoFechar }) {
  const m = api.mala(); const [t, setT] = useState(''), [campo, setCampo] = useState(''), [msg, setMsg] = useState('');
  const achar = () => {
    const regs = M.registrosAtivos(m), N = regs.length, ini = m.ver ? m.registro || 1 : 0, alvo = t.trim().toLowerCase();
    for (let k = 1; k <= N; k++) {
      const pos = ((ini - 1 + k) % N + N) % N, r = regs[pos];
      if ((campo ? [r.rec[campo]] : Object.values(r.rec)).some((v) => String(v).toLowerCase().includes(alvo))) { api.acao('mala.ir', String(pos + 1)); setMsg(`Registro ${pos + 1} de ${N}.`); return; }
    }
    setMsg('Nenhum registro tem esse texto.');
  };
  return (
    <Janela titulo="Localizar Destinatário" icone="n:localizarMala" subtitulo="Mostra o registro na Visualização de Resultados" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Fechar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!t.trim()} onClick={achar}>Localizar Próximo</button></>}>
      <div className="janela-c" data-janela-localizar-mala><section className="rg-cartao">
        <label className="campo rg-campo"><span>Localizar</span><input value={t} data-campo="localizarMala" data-foco onChange={(e) => setT(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && t.trim()) achar(); }} /></label>
        <Sel rotulo="Procurar em" v={campo} set={setCampo} opcoes={[['', 'Todos os campos'], ...m.campos.map((c) => [c, 'Este campo: ' + c])]} dado="procurarEm" />
        {msg && <p className="dc-pr-resumo" data-mm-msg>{msg}</p>}
      </section></div>
    </Janela>
  );
}
function Verificar({ api, aoFechar }) {
  const m = api.mala(), corpo = api.ed.corpo(), xml = blocosDoCorpo(corpo).blocos.join('');
  const sem = M.camposSemColuna(xml, m.campos), regs = M.registrosAtivos(m);
  const { r } = useMemo(() => conteudoMesclado(api.ed, m, { faixa: 'todos', respostas: {} }), []); // eslint-disable-line react-hooks/exhaustive-deps
  const vazios = useMemo(() => { const usados = new Set([...xml.matchAll(/MERGEFIELD\s+(\S+)/g)].map((x) => x[1])); return [...usados].filter((u) => m.campos.some((c) => M.nomeNoCodigo(c) === u)).map((u) => [u, regs.filter((x) => !String(x.rec[m.campos.find((c) => M.nomeNoCodigo(c) === u)] || '').trim()).length]).filter((x) => x[1]); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const ok = !sem.length && !vazios.length;
  return (
    <Janela titulo="Verificar e Relatar Erros" icone="n:verificarMala" subtitulo="Simula a mesclagem e mostra o que pode sair errado" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" data-janela-ok onClick={aoFechar}>OK</button></>}>
      <div className="janela-c" data-janela-verificar-mala>
        <section className="rg-cartao" data-mm-relatorio>
          <p className={'rg-alerta ' + (ok ? 'nivel-information' : 'nivel-warning')} data-mm-ok={ok}>{ok ? 'Nenhum erro encontrado.' : 'Atenção ao que segue antes de mesclar.'}</p>
          <p className="dc-pr-resumo">Sairão {r.n} documento(s){r.puladas ? `; ${r.puladas} registro(s) pulado(s) pela regra Ignorar Registro Se` : ''}.</p>
          {sem.map((c) => <p key={c} className="dc-pr-resumo" data-mm-erro="campo">O campo «{c}» não existe na lista de destinatários.</p>)}
          {vazios.map(([c, n]) => <p key={c} className="dc-pr-resumo" data-mm-erro="vazio">«{c}» está em branco em {n} registro(s).</p>)}
        </section>
      </div>
    </Janela>
  );
}

/* ---------- Concluir e Mesclar ---------- */
function Concluir({ dados, api, aoFechar }) {
  const m = api.mala(), N = M.registrosAtivos(m).length;
  const perguntas = useMemo(() => M.perguntasDo(blocosDoCorpo(api.ed.corpo()).blocos.join('')), [api]);
  const [faixa, setFaixa] = useState('todos'), [de, setDe] = useState(1), [ate, setAte] = useState(N), [destino, setDestino] = useState(dados.destino || 'documento');
  const [resp, setResp] = useState(() => Object.fromEntries(perguntas.map((p) => [p.pergunta, p.padrao])));
  const [ocupado, setOcupado] = useState(false);
  const ok = async () => {
    setOcupado(true);
    try {
      const f = faixa === 'faixa' ? { de: Number(de) || 1, ate: Number(ate) || N } : faixa;
      const { r, conteudo } = conteudoMesclado(api.ed, m, { faixa: f, respostas: resp });
      if (!conteudo) { api.avisar('Nenhum registro para mesclar (veja os marcados e o filtro).'); setOcupado(false); return; }
      const nome = `${api.nome || 'Documento'} - ${m.tipo === 'etiquetas' ? 'Etiquetas' : m.tipo === 'envelopes' ? 'Envelopes' : m.tipo === 'diretorio' ? 'Diretório' : 'Cartas'}`;
      aoFechar();
      if (destino === 'pdf') { await imprimirConteudo(conteudo, nome); api.avisar(`${r.n} documento(s) prontos: escolha "Salvar como PDF" na janela de imprimir.`); }
      else api.criarDoc(nome, conteudo, `"{nome}" criado com ${r.n} documento(s) da Mala Direta.`);
    } catch (e) { api.avisar('Não deu para mesclar: ' + ((e && e.message) || e)); setOcupado(false); }
  };
  return (
    <Janela titulo="Concluir e Mesclar" icone="n:concluirMala" subtitulo={`${N} registro(s) marcados`} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-mm" rodape={<Rodape ok={ok} aoFechar={aoFechar} desligado={ocupado || !N} okNome={destino === 'pdf' ? 'Imprimir ou PDF' : 'Criar Documento'} />}>
      <div className="janela-c" data-janela-concluir>
        <section className="rg-cartao"><span className="rg-cab">Mesclar registros</span>
          <div className="rg-seg">{[['todos', 'Todos'], ['atual', 'Registro atual'], ['faixa', 'De… Até…']].map(([v, n]) => <button type="button" key={v} aria-pressed={faixa === v} data-mm-faixa={v} onClick={() => setFaixa(v)}>{n}</button>)}</div>
          {faixa === 'faixa' && <div className="rg-duas"><label className="campo rg-campo"><span>De</span><input type="number" min="1" max={N} value={de} data-campo="de" onChange={(e) => setDe(e.target.value)} /></label><label className="campo rg-campo"><span>Até</span><input type="number" min="1" max={N} value={ate} data-campo="ate" onChange={(e) => setAte(e.target.value)} /></label></div>}
        </section>
        <section className="rg-cartao"><span className="rg-cab">Resultado</span>
          <div className="rg-seg">{[['documento', 'Um documento com todos'], ['pdf', 'Imprimir ou PDF']].map(([v, n]) => <button type="button" key={v} aria-pressed={destino === v} data-mm-destino={v} onClick={() => setDestino(v)}>{n}</button>)}</div>
          <p className="dc-pr-resumo">{destino === 'pdf' ? 'Abre a janela de imprimir com todas as folhas; nela, “Salvar como PDF” gera o arquivo.' : 'Cria um documento novo; cada carta começa em folha nova (uma seção para cada uma, como no Word).'}</p>
        </section>
        {!!perguntas.length && <section className="rg-cartao" data-mm-perguntas><span className="rg-cab">Perguntas das Regras</span>{perguntas.map((p) => <label key={p.pergunta} className="campo rg-campo"><span>{p.pergunta}</span><input value={resp[p.pergunta] || ''} data-mm-resposta={p.pergunta} onChange={(e) => setResp((x) => ({ ...x, [p.pergunta]: e.target.value }))} /></label>)}</section>}
      </div>
    </Janela>
  );
}

const JANELAS = { novaLista: NovaLista, usarLista: UsarLista, editarLista: EditarLista, inserirCampo: InserirCampo, blocoEndereco: BlocoEndereco, saudacao: Saudacao, coincidir: Coincidir, regra: Regra, localizar: Localizar, verificar: Verificar, concluir: Concluir };
/** a janela pedida (sub) com o api do Documento */
export function JanelaMala({ sub, dados, api, aoFechar }) {
  const J = JANELAS[sub] || JANELAS_ETIQUETAS[sub];
  return J ? <J dados={dados || {}} api={api} aoFechar={aoFechar} /> : null;
}
