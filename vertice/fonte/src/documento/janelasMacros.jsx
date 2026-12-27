/* Vértice Docs · Documento (v0.6.208, etapa 0.8.13b): as janelas de Macros e Personalizar Teclado, como no Word.
   Gravar Macro (nome, tecla de atalho, descrição), Macros (Executar, Renomear e, na lixeira, Excluir) e Personalizar Teclado
   (comando ou macro, Teclas atuais, nova tecla, Atualmente atribuída a, Atribuir, Remover, Redefinir Tudo). Estilo Camadas. */
import { useMemo, useState } from 'react';
import { Janela, Icone } from '../ui/comum.jsx';

import { COMANDOS, PorId, valeNoModulo, chegaNa } from '../nucleo/comandos.js';
import { ATALHOS } from '../nucleo/dicas.js';
import { comboDe, comboValido, quemTem, teclasDe, atribuir, remover, gravarAtalhos, nomeValido, resumo } from './macrosDoc.js';

export const PADROES_DOC = ATALHOS.docx || {};
const nomeDoAlvo = (a) => (!a ? '' : a.startsWith('macro:') ? 'Macro ' + a.slice(6) : (PorId[a.slice(4)] || {}).nome || a.slice(4));

/** o campo que pega a tecla: aperte a combinação; Backspace sozinho limpa */
function CampoTecla({ valor, aoMudar, rotulo = 'Pressione a nova tecla de atalho' }) {
  return (
    <label className="campo rg-campo"><span>{rotulo}</span>
      <input type="text" readOnly value={valor} placeholder="Aperte as teclas (ex.: Ctrl+Shift+K)" data-captura data-campo="novaTecla"
        onKeyDown={(e) => {
          if (e.key === 'Tab' || e.key === 'Escape') return;
          e.preventDefault(); e.stopPropagation();
          if (e.key === 'Backspace' && !e.ctrlKey && !e.altKey) { aoMudar(''); return; }
          const c = comboDe(e); if (c) aoMudar(c);
        }} />
    </label>
  );
}
const Aviso = ({ combo, atalhos }) => {
  if (!combo) return null;
  if (!comboValido(combo)) return <p className="dc-dica" data-tecla-aviso>Use Ctrl ou Alt junto (ou uma tecla F): {combo} fica para escrever.</p>;
  const q = quemTem(combo, atalhos, PADROES_DOC);
  return <p className="dc-dica" data-tecla-atual>Atualmente atribuída a: <b>{q ? nomeDoAlvo(q) : '[sem atribuição]'}</b></p>;
};

export function JanelaGravarMacro({ dados, aoOk, aoFechar }) {
  const [nome, setNome] = useState(dados.nome), [desc, setDesc] = useState(''), [combo, setCombo] = useState('');
  const atalhos = dados.atalhos || {}, existe = (dados.nomes || []).includes(nome);
  const erro = !nomeValido(nome) ? 'O nome começa com letra e tem só letras, números e _ (sem espaço).' : existe ? 'Já existe uma macro com esse nome.' : combo && !comboValido(combo) ? 'Essa tecla fica para escrever.' : '';
  const rodape = <><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!!erro} onClick={() => aoOk({ nome, desc, combo })}>OK</button></>;
  return (
    <Janela titulo="Gravar Macro" icone="n:macroGravar" subtitulo="Grava os comandos e o que você digitar, até Parar Gravação" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape}>
      <div className="janela-c" data-janela-gravar-macro>
        <section className="rg-cartao"><span className="rg-cab">MACRO</span>
          <label className="campo rg-campo"><span>Nome da macro</span><input type="text" value={nome} maxLength={80} data-foco data-campo="nomeMacro" onChange={(e) => setNome(e.target.value.replace(/\s+/g, '_'))} /></label>
          <label className="campo rg-campo"><span>Descrição</span><input type="text" value={desc} maxLength={200} data-campo="descMacro" onChange={(e) => setDesc(e.target.value)} /></label>
        </section>
        <section className="rg-cartao"><span className="rg-cab">ATRIBUIR MACRO A: TECLADO</span>
          <CampoTecla valor={combo} aoMudar={setCombo} rotulo="Tecla de atalho (se quiser)" />
          <Aviso combo={combo} atalhos={atalhos} />
        </section>
        {erro && <p className="dc-dica" data-erro-macro>{erro}</p>}
        <p className="dc-dica">Os cliques do mouse no texto não entram na gravação (como no Word): para andar no texto, use o teclado ou os comandos.</p>
      </div>
    </Janela>
  );
}

export function JanelaMacros({ dados, aoExecutar, aoRenomear, aoExcluir, aoGravar, aoFechar }) {
  const [l, setL] = useState(dados.macros);
  const [sel, setSel] = useState(l[0] ? l[0].nome : ''), [novo, setNovo] = useState(l[0] ? l[0].nome : '');
  const m = l.find((x) => x.nome === sel);
  const podeRenomear = m && novo !== sel && nomeValido(novo) && !l.some((x) => x.nome === novo);
  const acoes = m ? <button type="button" className="iconbtn" aria-label={`Excluir a macro ${sel}`} title="Excluir" data-macro-excluir onClick={() => { aoExcluir(sel); const r = l.filter((x) => x.nome !== sel); setL(r); setSel(r[0] ? r[0].nome : ''); setNovo(r[0] ? r[0].nome : ''); }}><Icone n="lixeira" /></button> : null;
  const rodape = <><button type="button" className="btn sm" data-macro-gravar onClick={aoGravar}>Gravar Macro…</button><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Fechar</button><button type="button" className="btn sm primary" data-macro-executar disabled={!m} onClick={() => aoExecutar(sel)}>Executar</button></>;
  return (
    <Janela titulo="Macros" icone="n:macros" subtitulo={l.length ? `${l.length} macro${l.length === 1 ? '' : 's'} neste aparelho` : 'Nenhuma macro ainda'} aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={rodape} acoes={acoes}>
      <div className="janela-c" data-janela-macros>
        <section className="rg-cartao"><span className="rg-cab">NOME DA MACRO</span>
          <div className="dc-macro-nome"><input type="text" value={novo} maxLength={80} data-campo="renomear" disabled={!m} title="O nome da macro não tem espaço: ele vira _" onChange={(e) => setNovo(e.target.value.replace(/\s+/g, '_'))} />
            <button type="button" className="btn sm" data-macro-renomear disabled={!podeRenomear} onClick={() => { aoRenomear(sel, novo); setL(l.map((x) => (x.nome === sel ? { ...x, nome: novo } : x))); setSel(novo); }}>Renomear</button></div>
          <div className="dc-macro-lista" role="listbox" aria-label="Macros">
            {l.length ? l.map((x) => (
              <button key={x.nome} type="button" role="option" aria-selected={x.nome === sel} className={'dc-macro-it' + (x.nome === sel ? ' on' : '')} data-macro={x.nome}
                onClick={() => { setSel(x.nome); setNovo(x.nome); }} onDoubleClick={() => aoExecutar(x.nome)}>
                <b>{x.nome}</b><span>{resumo(x)}{x.atalho ? ' · ' + x.atalho : ''}</span>
              </button>)) : <p className="dc-dica">Use Gravar Macro para gravar a primeira.</p>}
          </div>
          {m && <p className="dc-dica" data-macro-desc>{m.desc || 'Sem descrição.'}</p>}
        </section>
      </div>
    </Janela>
  );
}

export function JanelaTeclado({ dados, aoFechar }) {
  const [atalhos, setAtalhos] = useState(dados.atalhos || {});
  const [cat, setCat] = useState('comandos'), [busca, setBusca] = useState(''), [alvo, setAlvo] = useState(''), [atual, setAtual] = useState(''), [combo, setCombo] = useState('');
  const comandos = useMemo(() => COMANDOS.filter((c) => valeNoModulo(c, 'docx') && !chegaNa(c, 'docx') && !/^(valor|app)\./.test(c.id) && c.nome).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')), []);
  const norm = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const lista = cat === 'macros' ? dados.macros.map((m) => ({ a: 'macro:' + m.nome, n: m.nome })) : comandos.map((c) => ({ a: 'cmd:' + c.id, n: c.nome })).filter((x) => !busca || norm(x.n).includes(norm(busca)));
  const teclas = alvo ? teclasDe(alvo, atalhos, PADROES_DOC) : [];
  const podeAtribuir = alvo && combo && comboValido(combo) && quemTem(combo, atalhos, PADROES_DOC) !== alvo;
  const rodape = <><button type="button" className="btn sm" data-teclado-redefinir onClick={() => { gravarAtalhos({}); setAtalhos({}); setAtual(''); }}>Redefinir Tudo</button><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" data-janela-ok onClick={aoFechar}>Fechar</button></>;
  return (
    <Janela titulo="Personalizar Teclado" icone="n:teclado" subtitulo="Os atalhos ficam neste aparelho e valem no Documento" aoFechar={aoFechar} classe="rg-jan dc-jan rg-larga" rodape={rodape}>
      <div className="janela-c rg-duas" data-janela-teclado>
        <section className="rg-cartao"><span className="rg-cab">ESPECIFIQUE UM COMANDO</span>
          <div className="rg-seg" role="group" aria-label="Categorias">
            <button type="button" aria-pressed={cat === 'comandos'} data-cat="comandos" onClick={() => { setCat('comandos'); setAlvo(''); }}>Todos os Comandos</button>
            <button type="button" aria-pressed={cat === 'macros'} data-cat="macros" onClick={() => { setCat('macros'); setAlvo(''); }}>Macros</button>
          </div>
          {cat === 'comandos' && <input type="search" placeholder="Procurar comando" value={busca} data-campo="buscaComando" onChange={(e) => setBusca(e.target.value)} />}
          <div className="dc-macro-lista dc-tec-lista" role="listbox" aria-label="Comandos">
            {lista.slice(0, 400).map((x) => <button key={x.a} type="button" role="option" aria-selected={x.a === alvo} className={'dc-macro-it' + (x.a === alvo ? ' on' : '')} data-alvo={x.a} onClick={() => { setAlvo(x.a); setAtual(''); }}><b>{x.n}</b></button>)}
            {!lista.length && <p className="dc-dica">{cat === 'macros' ? 'Nenhuma macro ainda.' : 'Nenhum comando com esse nome.'}</p>}
          </div>
        </section>
        <section className="rg-cartao"><span className="rg-cab">ESPECIFIQUE A TECLA DE ATALHO</span>
          <p className="dc-dica" data-alvo-escolhido>{alvo ? nomeDoAlvo(alvo) : 'Escolha um comando ou uma macro à esquerda.'}</p>
          <span className="rg-sub">Teclas atuais</span>
          <div className="dc-macro-lista dc-tec-atuais" role="listbox" aria-label="Teclas atuais" data-teclas-atuais>
            {teclas.map((t) => <button key={t} type="button" role="option" aria-selected={t === atual} className={'dc-macro-it' + (t === atual ? ' on' : '')} data-tecla={t} onClick={() => setAtual(t)}><b>{t}</b></button>)}
            {alvo && !teclas.length && <p className="dc-dica">Nenhuma.</p>}
          </div>
          <CampoTecla valor={combo} aoMudar={setCombo} />
          <Aviso combo={combo} atalhos={atalhos} />
          <div className="dc-macro-nome">
            <button type="button" className="btn sm primary" data-teclado-atribuir disabled={!podeAtribuir} onClick={() => { setAtalhos(atribuir(combo, alvo, atalhos)); setCombo(''); }}>Atribuir</button>
            <button type="button" className="btn sm" data-teclado-remover disabled={!atual} onClick={() => { setAtalhos(remover(atual, PADROES_DOC, atalhos)); setAtual(''); }}>Remover</button>
          </div>
        </section>
      </div>
    </Janela>
  );
}
