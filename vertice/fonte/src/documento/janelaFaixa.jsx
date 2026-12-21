/* Vértice Docs · Documento (v0.6.209, etapa 0.8.13c): a janela Personalizar a Faixa de Opções, como a do Word.
   À esquerda os comandos; no meio Adicionar e Remover; à direita as Guias Principais (caixa de marcar = aparece), com os grupos.
   Nova Guia, Novo Grupo, Renomear, subir e descer, Redefinir e o atalho para Personalizar Teclado. Fica neste aparelho. */
import { useMemo, useState } from 'react';
import { Janela, Icone } from '../ui/comum.jsx';
import { COMANDOS, PorId, valeNoModulo, chegaNa } from '../nucleo/comandos.js';
import { abasDoModulo } from '../ui/faixa.jsx';
import { abasNaOrdem, faixaVazia, novoId } from '../ui/faixaPessoal.js';

const copia = (c) => JSON.parse(JSON.stringify(c));
const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');

export function JanelaFaixa({ dados, aoOk, aoFechar, aoTeclado }) {
  const [c, setC] = useState(() => copia(dados.cfg));
  const [busca, setBusca] = useState(''), [cmd, setCmd] = useState(''), [sel, setSel] = useState({ aba: 'inicio' }), [nome, setNome] = useState('');
  const base = useMemo(() => abasDoModulo('docx', { cru: true }), []);
  const comandos = useMemo(() => COMANDOS.filter((x) => valeNoModulo(x, 'docx') && !chegaNa(x, 'docx') && !/^(valor|app)\./.test(x.id) && x.nome).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')), []);
  const lista = comandos.filter((x) => !busca || norm(x.nome).includes(norm(busca)));
  const abas = abasNaOrdem(base, c).filter((a) => !a.contexto);
  const nova = (id) => c.novas.find((n) => n.id === id);
  const mudar = (f) => setC((o) => { const n = copia(o); f(n); return n; });
  const abaSel = abas.find((a) => a.id === sel.aba), novaSel = nova(sel.aba);
  const grupoSel = novaSel && sel.g != null ? novaSel.grupos[sel.g] : null;
  const ordemAtual = () => abas.filter((a) => a.id !== 'arquivo').map((a) => a.id);

  const adicionar = () => mudar((n) => { const t = n.novas.find((x) => x.id === sel.aba); const g = t && t.grupos[sel.g ?? 0]; if (g && cmd && !g.cmds.includes(cmd)) g.cmds.push(cmd); });
  const remover = () => {
    if (novaSel && sel.g != null && sel.i != null) { mudar((n) => { n.novas.find((x) => x.id === sel.aba).grupos[sel.g].cmds.splice(sel.i, 1); }); setSel({ aba: sel.aba, g: sel.g }); return; }
    if (novaSel && sel.g != null) { mudar((n) => { n.novas.find((x) => x.id === sel.aba).grupos.splice(sel.g, 1); }); setSel({ aba: sel.aba }); return; }
    if (novaSel) { mudar((n) => { n.novas = n.novas.filter((x) => x.id !== sel.aba); n.ordem = n.ordem.filter((x) => x !== sel.aba); }); setSel({ aba: 'inicio' }); return; }
    if (sel.grupo) mudar((n) => { n.gruposEscondidos[sel.aba + '|' + sel.grupo] = true; });
  };
  const novaGuia = () => { const id = novoId(c); mudar((n) => { n.novas.push({ id, nome: 'Nova Guia', depoisDe: sel.aba || 'inicio', grupos: [{ nome: 'Novo Grupo', cmds: [] }] }); if (n.ordem.length) { const k = n.ordem.indexOf(sel.aba); n.ordem.splice(k + 1, 0, id); } }); setSel({ aba: id, g: 0 }); setNome('Nova Guia'); };
  const novoGrupo = () => { if (!novaSel) return; mudar((n) => { n.novas.find((x) => x.id === sel.aba).grupos.push({ nome: 'Novo Grupo', cmds: [] }); }); setSel({ aba: sel.aba, g: novaSel.grupos.length }); setNome('Novo Grupo'); };
  const renomear = () => {
    const t = nome.trim().slice(0, 40); if (!t) return;
    mudar((n) => {
      const x = n.novas.find((q) => q.id === sel.aba);
      if (x && sel.g != null) x.grupos[sel.g].nome = t; else if (x) x.nome = t; else if (sel.aba !== 'arquivo') n.nomes[sel.aba] = t;
    });
  };
  const mover = (d) => {
    if (novaSel && sel.g != null && sel.i != null) { mudar((n) => { const g = n.novas.find((x) => x.id === sel.aba).grupos[sel.g].cmds, j = sel.i + d; if (j < 0 || j >= g.length) return; [g[sel.i], g[j]] = [g[j], g[sel.i]]; }); setSel({ ...sel, i: Math.max(0, Math.min(grupoSel.cmds.length - 1, sel.i + d)) }); return; }
    if (novaSel && sel.g != null) { mudar((n) => { const gs = n.novas.find((x) => x.id === sel.aba).grupos, j = sel.g + d; if (j < 0 || j >= gs.length) return; [gs[sel.g], gs[j]] = [gs[j], gs[sel.g]]; }); setSel({ aba: sel.aba, g: Math.max(0, Math.min(novaSel.grupos.length - 1, sel.g + d)) }); return; }
    if (sel.aba === 'arquivo') return;
    const o = ordemAtual(), k = o.indexOf(sel.aba), j = k + d;
    if (k < 0 || j < 0 || j >= o.length) return;
    [o[k], o[j]] = [o[j], o[k]]; mudar((n) => { n.ordem = o; });
  };
  const marcar = (a, v) => mudar((n) => { if (v) delete n.escondidas[a]; else n.escondidas[a] = true; });
  const marcarGrupo = (a, g, v) => mudar((n) => { const k = a + '|' + g; if (v) delete n.gruposEscondidos[k]; else n.gruposEscondidos[k] = true; });
  const escolher = (s, nm) => { setSel(s); setNome(nm); };

  const rodape = <><button type="button" className="btn sm" data-faixa-redefinir onClick={() => { setC(faixaVazia()); setSel({ aba: 'inicio' }); }}>Redefinir</button>
    <button type="button" className="btn sm" data-faixa-teclado onClick={aoTeclado}>Atalhos de teclado: Personalizar…</button><span style={{ flex: 1 }} />
    <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk(c)}>OK</button></>;
  return (
    <Janela titulo="Personalizar a Faixa de Opções" icone="n:personalizarFaixa" subtitulo="Vale no Documento, neste aparelho" aoFechar={aoFechar} classe="rg-jan dc-jan rg-larga dc-jan-faixa" rodape={rodape}>
      <div className="janela-c dc-pf" data-janela-faixa>
        <section className="rg-cartao"><span className="rg-cab">ESCOLHER COMANDOS EM: TODOS OS COMANDOS</span>
          <input type="search" placeholder="Procurar comando" value={busca} data-campo="buscaFaixa" onChange={(e) => setBusca(e.target.value)} />
          <div className="dc-macro-lista dc-pf-lista" role="listbox" aria-label="Comandos">
            {lista.slice(0, 400).map((x) => <button key={x.id} type="button" role="option" aria-selected={x.id === cmd} className={'dc-macro-it dc-pf-cmd' + (x.id === cmd ? ' on' : '')} data-pf-cmd={x.id} onClick={() => setCmd(x.id)} onDoubleClick={() => { setCmd(x.id); adicionar(); }}><b>{x.nome}</b></button>)}
          </div>
        </section>
        <div className="dc-pf-meio">
          <button type="button" className="btn sm" data-faixa-adicionar disabled={!cmd || !novaSel} title={novaSel ? '' : 'Escolha um grupo de uma guia sua (Nova Guia)'} onClick={adicionar}>Adicionar »</button>
          <button type="button" className="btn sm" data-faixa-remover disabled={!(novaSel || sel.grupo)} onClick={remover}>« Remover</button>
        </div>
        <section className="rg-cartao"><span className="rg-cab">PERSONALIZAR A FAIXA DE OPÇÕES: GUIAS PRINCIPAIS</span>
          <div className="dc-macro-lista dc-pf-arvore" role="tree" aria-label="Guias">
            {abas.map((a) => {
              const n = nova(a.id), aberta = sel.aba === a.id, vis = a.id === 'arquivo' || !c.escondidas[a.id];
              return (
                <div key={a.id} role="treeitem" aria-expanded={aberta} className="dc-pf-aba">
                  <div className={'dc-pf-linha' + (aberta && sel.g == null && !sel.grupo ? ' on' : '')}>
                    <label className="dc-pf-ck"><input type="checkbox" checked={vis} disabled={a.id === 'arquivo'} aria-label={'Mostrar a guia ' + a.nome} data-pf-ver={a.id} onChange={(e) => marcar(a.id, e.target.checked)} /></label>
                    <button type="button" className="dc-pf-nome" data-pf-aba={a.id} onClick={() => escolher({ aba: a.id }, a.nome)}>{a.nome}{n ? ' (Personalizada)' : ''}</button>
                  </div>
                  {aberta && (n ? n.grupos.map((g, gi) => (
                    <div key={gi} className="dc-pf-sub">
                      <div className={'dc-pf-linha' + (sel.g === gi && sel.i == null ? ' on' : '')}><button type="button" className="dc-pf-nome" data-pf-grupo={g.nome} onClick={() => escolher({ aba: a.id, g: gi }, g.nome)}>{g.nome} (Personalizado)</button></div>
                      {g.cmds.map((id, i) => <div key={id} className={'dc-pf-linha dc-pf-cmdl' + (sel.g === gi && sel.i === i ? ' on' : '')}><button type="button" className="dc-pf-nome" data-pf-item={id} onClick={() => escolher({ aba: a.id, g: gi, i }, nome)}>{(PorId[id] || {}).nome || id}</button></div>)}
                    </div>)) : a.grupos.map((g) => (
                    <div key={g.nome} className={'dc-pf-linha dc-pf-sub' + (sel.grupo === g.nome ? ' on' : '')}>
                      <label className="dc-pf-ck"><input type="checkbox" checked={!c.gruposEscondidos[a.id + '|' + g.nome]} aria-label={'Mostrar o grupo ' + g.nome} data-pf-ver-grupo={g.nome} onChange={(e) => marcarGrupo(a.id, g.nome, e.target.checked)} /></label>
                      <button type="button" className="dc-pf-nome" data-pf-grupo={g.nome} onClick={() => escolher({ aba: a.id, grupo: g.nome }, g.nome)}>{g.nome}</button>
                    </div>)))}
                </div>
              );
            })}
          </div>
          <div className="dc-macro-nome dc-pf-botoes">
            <button type="button" className="btn sm" data-faixa-nova-guia onClick={novaGuia}>Nova Guia</button>
            <button type="button" className="btn sm" data-faixa-novo-grupo disabled={!novaSel} onClick={novoGrupo}>Novo Grupo</button>
            <button type="button" className="iconbtn" aria-label="Subir" title="Subir" data-faixa-subir onClick={() => mover(-1)}><Icone n="setaCima" /></button>
            <button type="button" className="iconbtn" aria-label="Descer" title="Descer" data-faixa-descer onClick={() => mover(1)}><Icone n="setaBaixo" /></button>
          </div>
          <div className="dc-macro-nome">
            <input type="text" value={nome} maxLength={40} data-campo="nomeFaixa" disabled={sel.aba === 'arquivo' || (sel.grupo && !novaSel) || sel.i != null} aria-label="Nome" onChange={(e) => setNome(e.target.value)} />
            <button type="button" className="btn sm" data-faixa-renomear disabled={sel.aba === 'arquivo' || (sel.grupo && !novaSel) || sel.i != null || !nome.trim()} onClick={renomear}>Renomear</button>
          </div>
          {abaSel && !novaSel && <p className="dc-dica">Para pôr comandos, crie uma Nova Guia: os grupos das guias do Word só aparecem ou somem.</p>}
        </section>
      </div>
    </Janela>
  );
}
