/* Vértice Docs · Documento (v0.6.161, 0.7.8c): Revisão › Verificar Acessibilidade (o painel da direita, com Erros, Avisos e Dicas
   e as ações recomendadas), Arquivo › Informações › Inspecionar Documento e Verificar Compatibilidade, como no Word.
   Carrega só quando abre. */
import { useEffect, useMemo, useState } from 'react';
import { NodeSelection, TextSelection } from 'prosemirror-state';
import { Icone, Janela } from '../ui/comum.jsx';
import { estilosDoArquivo } from './partesDoc.js';
import { corpoXml } from './docx/gravarDocx.js';
import { verificarAcessibilidade, CATEGORIAS, POR_QUE, NOMES_ACAO, inspecionar, trSemOcultos, trSemCabecalhos, semPartesCabRod, semXmlPersonalizado, semInfoPessoal, verificarCompatibilidade, modoCompatibilidade, VERSOES } from './verificarDoc.js';

const TIPOS = [['erro', 'Erros'], ['aviso', 'Avisos'], ['dica', 'Dicas']];
const fundoDaPagina = (ed) => { const m = /<w:background\b[^>]*w:color="([0-9A-Fa-f]{6})"/.exec((ed.antes && ed.antes()) || ''); return m ? m[1].toUpperCase() : 'FFFFFF'; };

/** escolhe o achado na folha (o objeto inteiro ou o trecho) e rola até ele */
function escolher(ed, a) {
  const d = ed.view.state.doc, tr = ed.view.state.tr;
  try {
    if (a.no != null && d.nodeAt(a.no) && d.nodeAt(a.no).isAtom) tr.setSelection(NodeSelection.create(d, a.no));
    else tr.setSelection(a.ate > a.pos ? TextSelection.create(d, a.pos, a.ate) : TextSelection.near(d.resolve(Math.min(a.pos, d.content.size))));
  } catch { return; }
  ed.view.dispatch(tr.scrollIntoView());
}
/** a ação recomendada (as mesmas da faixa, com o objeto já escolhido) */
function agir(ed, a, acao) {
  escolher(ed, a);
  if (acao === 'alt') return ed.comando('imagemDoc.textoAlt');
  if (acao === 'decorativa') return ed.comando('imagemDoc.textoAlt|' + JSON.stringify({ descr: '', decorativa: true }));
  if (acao === 'embutir') return ed.comando('imagemDoc.quebra|inline');
  if (acao === 'cabecalho') return ed.comando('tabelaDoc.repetirCabecalho');
  if (acao === 'corAuto') return ed.comando('formatar.corFonte|auto');
  return false;
}

export function PainelAcessibilidade({ ed, aoFechar }) {
  /* confere de novo quando o texto muda (inclusive pelas ações daqui, que gravam depois) */
  const [doc, setDoc] = useState(() => ed.view.state.doc);
  useEffect(() => { const t = setInterval(() => setDoc((d) => (ed.view.state.doc === d ? d : ed.view.state.doc)), 400); return () => clearInterval(t); }, [ed]);
  const lista = useMemo(() => verificarAcessibilidade(doc, { nomes: new Map(estilosDoArquivo(ed.parte('word/styles.xml') || '').map((s) => [s.id, s.nome])), fundo: fundoDaPagina(ed) }), [ed, doc]);
  const [aberto, setAberto] = useState(() => new Set(Object.keys(CATEGORIAS)));
  const [ativo, setAtivo] = useState(null);
  const chave = (a) => a.cat + ':' + a.pos;
  const virar = (c) => setAberto((s) => { const n = new Set(s); if (n.has(c)) n.delete(c); else n.add(c); return n; });
  return (
    <aside className="dc-painel-rev dc-painel-dir dc-acess" data-painel-acessibilidade aria-label="Acessibilidade">
      <header><b>Acessibilidade</b><span className="dc-coms-n" data-acess-total>{lista.length}</span><span style={{ flex: 1 }} /><button type="button" className="btn sm ic" aria-label="Fechar o painel" title="Fechar" onClick={aoFechar}><Icone n="n:x" /></button></header>
      {!lista.length ? <p className="dc-acess-ok" data-acess-ok><Icone n="check" />Nenhum problema de acessibilidade encontrado. Quem tem deficiência deve conseguir ler este documento.</p> : (
        <div className="dc-acess-lista">
          {TIPOS.map(([t, nomeT]) => {
            const doTipo = lista.filter((a) => a.tipo === t); if (!doTipo.length) return null;
            const cats = [...new Set(doTipo.map((a) => a.cat))];
            return (
              <section key={t} data-acess-tipo={t}>
                <h4 className={'dc-acess-t t-' + t}>{nomeT}</h4>
                {cats.map((c) => {
                  const itens = doTipo.filter((a) => a.cat === c), ab = aberto.has(c);
                  return (
                    <div key={c} className="dc-acess-cat" data-acess-cat={c}>
                      <button type="button" className="dc-acess-cab" aria-expanded={ab} onClick={() => virar(c)}><Icone n={ab ? 'setaBaixo' : 'setaDir'} /><span>{CATEGORIAS[c]}</span><span className="dc-coms-n">{itens.length}</span></button>
                      {ab && <ul>{itens.map((a) => (
                        <li key={chave(a)} className={ativo === chave(a) ? 'ativo' : ''} data-acess-item={c}>
                          <button type="button" className="dc-acess-ir" onClick={() => { setAtivo(chave(a)); escolher(ed, a); }}>{a.nome}</button>
                          {ativo === chave(a) && <div className="dc-acess-acoes">
                            <p className="dc-pr-resumo">{POR_QUE[c]}</p>
                            {a.acoes.map((x) => <button key={x} type="button" className="btn sm" data-acess-acao={x} onClick={() => agir(ed, a, x)}>{NOMES_ACAO[x]}</button>)}
                          </div>}
                        </li>))}</ul>}
                    </div>
                  );
                })}
              </section>
            );
          })}
        </div>
      )}
      <p className="dc-pr-resumo">O painel confere de novo a cada mudança no texto. Clique num item para ir até ele e ver o que fazer.</p>
    </aside>
  );
}

/** remove o que a categoria achou (cada uma é um passo no Desfazer) */
function remover(ed, id, tirarVersoes) {
  if (id === 'comentarios') {
    if (ed.revisao && ed.revisao.comentarios().length) ed.comando('revisao.excluirTodos');
    if (ed.alteracoes && ed.alteracoes.lista().length) ed.comando('revisao.aceitarTodas');
    tirarVersoes();
  } else if (id === 'propriedades') ed.gravarPartes(semInfoPessoal, 'Remover Informações Pessoais');
  else if (id === 'xml') ed.gravarPartes(semXmlPersonalizado, 'Remover Dados XML Personalizados');
  else if (id === 'cabecalhos') { ed.fecharCabecalho(); ed.view.dispatch(trSemCabecalhos(ed.view.state.tr)); ed.gravarPartes(semPartesCabRod, 'Remover Cabeçalhos e Rodapés'); }
  else if (id === 'oculto' || id === 'invisivel') ed.view.dispatch(trSemOcultos(ed.view.state.tr, id));
}
export function JanelaInspecionar({ ed, versoes, tirarVersoes, aoFechar }) {
  const ler = () => inspecionar({ doc: ed.view.state.doc, partes: ed.partes(), comentarios: ed.revisao ? ed.revisao.comentarios().length : 0, alteracoes: ed.alteracoes ? ed.alteracoes.lista().length : 0, versoes: versoes() });
  const [marcados, setMarcados] = useState(() => new Set(ler().map((c) => c.id)));
  const [res, setRes] = useState(null);
  const inspecionarJa = () => setRes(ler());
  const tirar = (id) => { remover(ed, id, tirarVersoes); setTimeout(() => setRes(ler()), 0); };
  const cats = res ? res.filter((c) => marcados.has(c.id)) : ler();
  return (
    <Janela titulo="Inspetor de Documento" icone="n:inspecionar" subtitulo={res ? 'Resultado da inspeção' : 'O que procurar dentro do arquivo'} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-inspecionar"
      rodape={<><span style={{ flex: 1 }} />
        {res && <button type="button" className="btn sm" data-insp-de-novo onClick={inspecionarJa}>Inspecionar de Novo</button>}
        <button type="button" className={'btn sm' + (res ? ' primary' : '')} onClick={aoFechar}>Fechar</button>
        {!res && <button type="button" className="btn sm primary" data-insp-ok disabled={!marcados.size} onClick={inspecionarJa}>Inspecionar</button>}</>}>
      <div className="janela-c" data-janela-inspecionar>
        <p className="dc-pr-resumo dc-insp-nota">Algumas remoções não voltam depois de salvar o arquivo. Se precisar do original, use antes Arquivo › Histórico de Versões.</p>
        <section className="rg-cartao dc-insp">
          {cats.map((c) => (
            <div key={c.id} className="dc-insp-l" data-insp={c.id}>
              {!res ? <label className="dc-marca"><input type="checkbox" checked={marcados.has(c.id)} onChange={() => setMarcados((s) => { const n = new Set(s); if (n.has(c.id)) n.delete(c.id); else n.add(c.id); return n; })} /><b>{c.nome}</b></label>
                : <span className={'dc-insp-ic ' + (c.achados.length ? 'achou' : 'ok')}><Icone n={c.achados.length ? 'aviso' : 'check'} /></span>}
              <div className="dc-insp-txt">
                {res && <b>{c.nome}</b>}
                <span className="dc-pr-resumo">{!res ? c.desc : c.achados.length ? 'Encontrado: ' + c.achados.join(', ') + '.' : 'Nada encontrado.'}</span>
              </div>
              {res && !!c.achados.length && <button type="button" className="btn sm" data-insp-remover={c.id} onClick={() => tirar(c.id)}>Remover Tudo</button>}
            </div>
          ))}
        </section>
      </div>
    </Janela>
  );
}

export function JanelaCompatibilidade({ ed, aoFechar }) {
  const [versoes, setVersoes] = useState(() => new Set(VERSOES.map(([v]) => v)));
  const lista = useMemo(() => verificarCompatibilidade(corpoXml(ed.corpo()), ed.partes(), [...versoes]), [ed, versoes]);
  return (
    <Janela titulo="Verificador de Compatibilidade" icone="n:compatibilidade" subtitulo={modoCompatibilidade(ed.parte('word/settings.xml'))} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-compat"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" onClick={aoFechar}>OK</button></>}>
      <div className="janela-c" data-janela-compat>
        <section className="rg-cartao">
          <span className="rg-cab">Versões para mostrar</span>
          <div className="dc-compat-v">{VERSOES.map(([v, nome]) => <label key={v} className="dc-marca"><input type="checkbox" data-compat-versao={v} checked={versoes.has(v)} onChange={() => setVersoes((s) => { const n = new Set(s); if (n.has(v)) n.delete(v); else n.add(v); return n; })} /> {nome}</label>)}</div>
        </section>
        <section className="rg-cartao">
          <span className="rg-cab">Resumo</span>
          {!lista.length ? <p className="dc-pr-resumo" data-compat-ok>Nenhum problema de compatibilidade: as versões escolhidas mostram este documento como ele está.</p> : (
            <table className="dc-compat-t"><thead><tr><th>Recurso</th><th>Vezes</th>{VERSOES.filter(([v]) => versoes.has(v)).map(([v]) => <th key={v}>{v === '97' ? '97-2003' : v}</th>)}</tr></thead>
              <tbody>{lista.map((r) => <tr key={r.id} data-compat={r.id}><td><b>{r.nome}</b><span className="dc-pr-resumo">{r.o}</span></td><td>{r.n}</td>{VERSOES.filter(([v]) => versoes.has(v)).map(([v]) => <td key={v} className={r.some.includes(v) ? 'perde' : ''}>{r.some.includes(v) ? <Icone n="aviso" /> : ''}</td>)}</tr>)}</tbody></table>
          )}
        </section>
      </div>
    </Janela>
  );
}
