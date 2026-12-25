/* Vértice Docs · Documento (v0.6.145, 0.7.5b): o Painel de Revisão e as Opções de Controle de Alterações, como no Word.
   O painel lista as alterações (inserido, excluído, formatação, parágrafo) e os comentários, com quem fez e quando; clicar leva
   até lá, e cada alteração tem Aceitar e Rejeitar. As Opções: o que mostrar, como exibir e o nome que vai nas alterações.
   Carregam só quando abrem. */
import { instante } from './comentariosXml.js'; /* v0.6.257 */
import { useEffect, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { corDoAutor, MODOS } from './revisaoModo.js';
import { loginDoCwork } from '../nucleo/quem.js';

const NOME = { ins: 'Inserido', del: 'Excluído', formato: 'Formatado', paragrafo: 'Parágrafo', ilha: 'Alterado' };
const quando = (d) => { const t = instante(d); if (!t) return ''; const x = new Date(t), p = (n) => String(n).padStart(2, '0'); return `${p(x.getDate())}/${p(x.getMonth() + 1)} ${p(x.getHours())}:${p(x.getMinutes())}`; };

export function PainelRevisao({ ed, n, aoFechar }) {
  const [, setTick] = useState(0);
  useEffect(() => { const a = ed.revisao.ouvir(() => setTick((t) => t + 1)); const b = ed.alteracoes.ouvir(() => setTick((t) => t + 1)); return () => { a(); b(); }; }, [ed]);
  const alts = ed.alteracoes.lista(), coms = ed.revisao.lista().filter((c) => c.pos !== Infinity);
  const itens = [...alts.map((a) => ({ ...a, k: 'a' + a.de + ':' + a.ate + a.tipo })), ...coms.map((c) => ({ tipo: 'comentario', de: c.pos, ate: c.pos, autor: c.autor, data: c.data, texto: c.texto, id: c.id, k: 'c' + c.id }))].sort((a, b) => a.de - b.de);
  const conta = (t) => alts.filter((a) => a.tipo === t).length;
  const resumo = [[conta('ins'), 'inserção', 'inserções'], [conta('del'), 'exclusão', 'exclusões'], [conta('formato') + alts.filter((a) => a.tipo === 'paragrafo' || a.tipo === 'ilha').length, 'outra', 'outras'], [coms.length, 'comentário', 'comentários']].filter(([q]) => q).map(([q, um, v]) => `${q} ${q === 1 ? um : v}`).join(', ');
  const json = (o) => JSON.stringify(o);
  void n;
  return (
    <aside className="dc-painel-rev" data-painel-revisao aria-label="Revisões">
      <header><b>Revisões</b><span className="dc-coms-n" data-pr-total>{alts.length + coms.length}</span><span style={{ flex: 1 }} /><button type="button" className="btn sm ic" aria-label="Fechar o painel" title="Fechar" onClick={aoFechar}><Icone n="n:x" /></button></header>
      <p className="dc-pr-resumo">{resumo || 'Nenhuma alteração nem comentário.'}</p>
      {!!itens.length && (
        <ul>
          {itens.map((x) => (
            <li key={x.k} data-pr-item={x.tipo}>
              <button type="button" className="dc-pr-ir" onClick={() => (x.tipo === 'comentario' ? (ed.revisao.escolher(x.id, { rolar: true })) : ed.comando('revisao.irItem|' + json({ de: x.de, ate: x.ate })))}>
                <span className="dc-pr-tit"><i className="dc-pr-cor" style={{ background: corDoAutor(x.autor) }} aria-hidden="true" />{x.autor || 'Autor'} <span className="dc-pr-tipo">{x.tipo === 'comentario' ? 'Comentou' : NOME[x.tipo]}{x.data ? ' · ' + quando(x.data) : ''}</span></span>
                <span className={'dc-pr-txt' + (x.tipo === 'del' ? ' del' : '')}>{x.texto || ' '}</span>
              </button>
              {x.tipo !== 'comentario' && ed.view.editable && (
                <span className="dc-pr-acoes">
                  <button type="button" className="btn sm" data-pr-aceitar onClick={() => ed.comando('revisao.decidirItem|' + json({ de: x.de, ate: x.ate, aceitar: true }))}><Icone n="check" />Aceitar</button>
                  <button type="button" className="btn sm" data-pr-rejeitar onClick={() => ed.comando('revisao.decidirItem|' + json({ de: x.de, ate: x.ate, aceitar: false }))}><Icone n="x" />Rejeitar</button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}

export function JanelaOpcoesRevisao({ dados, aoOk, aoFechar }) {
  const [modo, setModo] = useState(dados.modo || 'simples');
  const [com, setCom] = useState(dados.comentarios !== false);
  const [ins, setIns] = useState(dados.tipos ? dados.tipos.insercoes !== false : true);
  const [fmt, setFmt] = useState(dados.tipos ? dados.tipos.formatacao !== false : true);
  const [nome, setNome] = useState(dados.nome && dados.nome !== 'Autor' ? dados.nome : '');
  const logado = !!loginDoCwork();
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk({ modo, comentarios: com, insercoes: ins, formatacao: fmt, nome: logado ? '' : nome.trim() })}>OK</button></>;
  return (
    <Janela titulo="Opções de Controle de Alterações" icone="n:opcoesRev" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-opcoes-rev>
        <section className="rg-cartao"><h3>Mostrar</h3>
          <label className="dc-marca"><input type="checkbox" checked={com} data-campo="comentarios" onChange={(e) => setCom(e.target.checked)} /> Comentários</label>
          <label className="dc-marca"><input type="checkbox" checked={ins} data-campo="insercoes" onChange={(e) => setIns(e.target.checked)} /> Inserções e exclusões</label>
          <label className="dc-marca"><input type="checkbox" checked={fmt} data-campo="formatacao" onChange={(e) => setFmt(e.target.checked)} /> Formatação</label>
        </section>
        <section className="rg-cartao"><h3>Exibir para revisão</h3>
          <select value={modo} data-campo="modo" aria-label="Exibir para revisão" onChange={(e) => setModo(e.target.value)}>{Object.entries(MODOS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select>
        </section>
        <section className="rg-cartao"><h3>Nome de usuário</h3>
          {logado ? <p className="dc-dica">O nome vem da sua conta do Cwork: {dados.nome}.</p>
            : <label className="campo rg-campo"><span>Nome que aparece nas alterações e nos comentários deste aparelho</span><input value={nome} maxLength={60} data-campo="nome" onChange={(e) => setNome(e.target.value)} placeholder="Seu nome" /></label>}
        </section>
      </div>
    </Janela>
  );
}
