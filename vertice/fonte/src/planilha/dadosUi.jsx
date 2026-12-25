/* EFCdocs — Planilha (v0.6.3): janelas de Classificar, Remover duplicados e Travar modelo, e o menu da seta do filtro. */
import { useMemo, useRef, useState, useLayoutEffect } from 'react';
import { tarefa, tudo } from '../nucleo/tarefa.js';
import { Icone, Janela, usarEsc } from '../ui/comum.jsx';
import { letraCol } from './ref.js';
import { atributosDe, embaralharSenha, PERMISSOES } from './protecao.js'; import './hipoteses.css'; /* v0.6.242 */

/** Nome da coluna para mostrar: "Coluna B (Nome)" quando tem cabeçalho. */
export const rotuloColuna = (cc, cab, titulo) => `Coluna ${letraCol(cc)}${cab && titulo ? ' (' + String(titulo).slice(0, 28) + ')' : ''}`;

/* ---------- v0.6.24.1 (DL02): uma coluna só com dados ao lado, como o "Aviso de classificação" do Excel ---------- */
export function JanelaExpandirOrdem({ coluna, area, aoEscolher, aoFechar }) {
  const [exp, setExp] = useState(true);
  return (
    <Janela titulo="Aviso de classificação" icone="classificar" subtitulo={`Há dados ao lado de ${coluna}`} aoFechar={aoFechar} classe="pl-jdados" rodape={(
      <>
        <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-foco data-expandir-ok onClick={() => aoEscolher(exp)}>Classificar</button>
      </>
    )}>
      <div className="janela-c rg-corpo" data-expandir-ordem-janela>
        <section className="rg-cartao">
          <span className="rg-cab">Os dados ao lado não serão classificados se você continuar só com a coluna</span>
          <label className="dd-col"><input type="radio" name="expandir" checked={exp} data-expandir-ordem="expandir" onChange={() => setExp(true)} /><span>Expandir a seleção para {area} (as linhas ficam juntas)</span></label>
          <label className="dd-col"><input type="radio" name="expandir" checked={!exp} data-expandir-ordem="so" onChange={() => setExp(false)} /><span>Continuar só com {coluna}</span></label>
        </section>
      </div>
    </Janela>
  );
}

/* ---------- Classificar ---------- */
export function JanelaClassificar({ faixa, subtitulo, titulos, cabecalho0, colInicial, aoAplicar, aoFechar }) {
  const cols = [];
  for (let cc = faixa.c1; cc <= faixa.c2; cc++) cols.push(cc);
  const [cab, setCab] = useState(cabecalho0);
  const [niveis, setNiveis] = useState([{ col: colInicial != null && colInicial >= faixa.c1 && colInicial <= faixa.c2 ? colInicial : faixa.c1, desc: false }]);
  const [erro, setErro] = useState('');
  const muda = (i, p) => setNiveis((l) => l.map((n, k) => (k === i ? { ...n, ...p } : n)));
  const aplicar = () => { const e = aoAplicar({ niveis, cabecalho: cab }); if (e) setErro(e); };
  return (
    <Janela titulo="Classificar" icone="classificar" subtitulo={subtitulo} aoFechar={aoFechar} classe="pl-jdados" rodape={(
      <>
        <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" data-foco onClick={aplicar}>Pôr em ordem</button>
      </>
    )}>
      <div className="janela-c rg-corpo">
        <section className="rg-cartao">
          <span className="rg-cab">Por qual coluna</span>
          {niveis.map((n, i) => (
            <div key={i} className="dd-nivel" data-nivel={i}>
              <span className="dd-nivel-n">{i === 0 ? 'Primeiro' : 'Depois'}</span>
              <select aria-label={i === 0 ? 'Coluna principal' : 'Coluna seguinte ' + i} value={n.col} onChange={(ev) => muda(i, { col: +ev.target.value })}>
                {cols.map((cc) => <option key={cc} value={cc}>{rotuloColuna(cc, cab, titulos(cc))}</option>)}
              </select>
              <span className="rg-seg" role="group" aria-label="Ordem">
                <button type="button" aria-pressed={!n.desc} onClick={() => muda(i, { desc: false })}>A a Z</button>
                <button type="button" aria-pressed={!!n.desc} onClick={() => muda(i, { desc: true })}>Z a A</button>
              </span>
              {i > 0 && <button type="button" className="iconbtn" aria-label="Tirar este nível" title="Tirar este nível" onClick={() => setNiveis((l) => l.filter((_, k) => k !== i))}><Icone n="x" /></button>}
            </div>
          ))}
          {niveis.length < 3 && cols.length > 1 && (
            <button type="button" className="btn sm dd-mais" onClick={() => setNiveis((l) => [...l, { col: cols.find((cc) => !l.some((n) => n.col === cc)) ?? cols[0], desc: false }])}><Icone n="plus" />Desempatar por outra coluna</button>
          )}
        </section>
        <label className="dd-cab"><input type="checkbox" checked={cab} onChange={(ev) => setCab(ev.target.checked)} /><span>A primeira linha é o cabeçalho (fica no lugar)</span></label>
        <p className="dd-dica">Números vêm antes do texto; células vazias ficam sempre no fim. As fórmulas acompanham a linha delas.</p>
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}

/* ---------- Remover duplicados ---------- */
export function JanelaDuplicados({ faixa, subtitulo, titulos, cabecalho0, contar, aoAplicar, aoFechar }) {
  const cols = [];
  for (let cc = faixa.c1; cc <= faixa.c2; cc++) cols.push(cc);
  const [cab, setCab] = useState(cabecalho0);
  const [marcadas, setMarcadas] = useState(() => new Set(cols));
  const [erro, setErro] = useState('');
  const escolhidas = cols.filter((cc) => marcadas.has(cc));
  /* v0.6.254: em pedaços; na planilha comum fica pronto antes de aparecer. null = ainda contando (useLayoutEffect: na comum, a contagem nova sai antes de a tela piscar) */
  const qual = escolhidas.join(',') + '|' + cab, poucas = (faixa.l2 - faixa.l1) * cols.length < 20000, [conta, setConta] = useState(() => (poucas ? { qual, n: tudo(contar(escolhidas, cab)).length } : {})), quantas = conta.qual === qual ? conta.n : null;
  useLayoutEffect(() => { if (conta.qual === qual) return undefined; const t = tarefa(contar(escolhidas, cab), (r) => setConta({ qual, n: r ? r.length : 0 })); if (poucas) t.terminar(); return () => t.cancelar(); }, [qual]); // eslint-disable-line react-hooks/exhaustive-deps
  const alternar = (cc) => setMarcadas((s) => { const n = new Set(s); if (n.has(cc)) n.delete(cc); else n.add(cc); return n; });
  const aplicar = () => { const e = aoAplicar({ colunas: escolhidas, cabecalho: cab }); if (e) setErro(e); };
  return (
    <Janela titulo="Remover duplicados" icone="dupl" subtitulo={subtitulo} aoFechar={aoFechar} classe="pl-jdados" rodape={(
      <>
        <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
        <button type="button" className="btn sm primary" disabled={!quantas || !escolhidas.length} data-foco onClick={aplicar}>{quantas ? `Remover ${quantas} linha${quantas > 1 ? 's' : ''}` : quantas == null ? 'Contando…' : 'Nada repetido'}</button>
      </>
    )}>
      <div className="janela-c rg-corpo">
        <section className="rg-cartao">
          <span className="rg-cab">Uma linha é repetida quando estas colunas forem iguais</span>
          <div className="dd-cols">
            {cols.map((cc) => (
              <label key={cc} className="dd-col"><input type="checkbox" checked={marcadas.has(cc)} onChange={() => alternar(cc)} /><span>{rotuloColuna(cc, cab, titulos(cc))}</span></label>
            ))}
          </div>
          <div className="dd-atalhos">
            <button type="button" className="btn sm" onClick={() => setMarcadas(new Set(cols))}>Marcar todas</button>
            <button type="button" className="btn sm" onClick={() => setMarcadas(new Set())}>Desmarcar todas</button>
          </div>
        </section>
        <label className="dd-cab"><input type="checkbox" checked={cab} onChange={(ev) => setCab(ev.target.checked)} /><span>A primeira linha é o cabeçalho</span></label>
        <p className="dd-previa" role="status" data-dupl-previa>
          {!escolhidas.length ? 'Marque pelo menos uma coluna.' : quantas ? `${quantas} linha${quantas > 1 ? 's repetidas serão removidas' : ' repetida será removida'}; a primeira de cada grupo fica.` : quantas == null ? 'Contando as linhas repetidas…' : 'Nenhuma linha repetida com estas colunas.'}
        </p>
        <p className="dd-dica">Letras maiúsculas e minúsculas contam como iguais. As linhas de baixo sobem; dá para desfazer.</p>
        {erro && <p className="rg-erro" role="alert">{erro}</p>}
      </div>
    </Janela>
  );
}

/* ---------- Travar modelo ---------- */
export function JanelaTravar({ intervalos = 0, permitidas = null, travada, liberadas, selecao, selecaoLivre, temSelecao, aoTravar, aoDestravar, aoLiberar, aoFechar, somenteLeitura, comSenha, conferirSenha }) {
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  /* v0.6.4: aba que veio do Excel com senha só destrava com a senha certa */
  const destravar = async () => {
    if (comSenha) {
      const ok = await conferirSenha(senha);
      if (ok === null) { setErro('Esta senha foi guardada de um jeito que o Vértice Docs não consegue conferir. Destrave a aba no Excel.'); return; }
      if (!ok) { setErro('Senha incorreta.'); return; }
    }
    aoDestravar();
  };
  /* v0.6.242: senha opcional e a lista do Excel do que continua permitido */
  const [nova, setNova] = useState(''), [repete, setRepete] = useState(''), [marca, setMarca] = useState(() => new Set(PERMISSOES.filter((x) => x[2]).map((x) => x[0]))), [indo, setIndo] = useState(false), dif = nova !== repete;
  const travar = async () => { if (dif || indo) return; let h = {}; if (nova) { setIndo(true); try { h = await embaralharSenha(nova); } catch (e) { setErro(String(e.message || e)); setIndo(false); return; } } aoTravar({ a: { ...h, ...atributosDe(marca) } }); };
  const trocar = (k) => setMarca((m) => { const n = new Set(m); if (n.has(k)) n.delete(k); else n.add(k); /* como no Excel: quem não escolhe as desbloqueadas não escolhe as bloqueadas */ if (k === 'selectLockedCells' && n.has(k)) n.add('selectUnlockedCells'); if (k === 'selectUnlockedCells' && !n.has(k)) n.delete('selectLockedCells'); return n; });
  return (
    <Janela titulo="Proteger planilha" icone="cadeado" subtitulo={travada ? 'Esta aba está protegida' : 'Esta aba está livre'} aoFechar={aoFechar} classe="pl-jdados" rodape={(
      <>
        <button type="button" className="btn sm" onClick={aoFechar}>Fechar</button>
        {!somenteLeitura && (travada
          ? <button type="button" className="btn sm primary" data-foco={comSenha ? undefined : ''} data-destravar onClick={destravar}>Desproteger a aba</button>
          : <button type="button" className="btn sm primary" data-foco disabled={dif || indo} onClick={travar}>{indo ? 'Um instante...' : 'Proteger a aba'}</button>)}
      </>
    )}>
      <div className="janela-c rg-corpo">
        <section className="rg-cartao">
          <span className="rg-cab">Células que ficam livres</span>
          <p className="dd-texto">{liberadas ? `${liberadas} célula${liberadas > 1 ? 's' : ''} liberada${liberadas > 1 ? 's' : ''} para preencher.` : intervalos ? 'Nenhuma célula liberada.' : 'Nenhuma célula liberada ainda: com a aba protegida, nada pode ser mudado.'}</p>
          {intervalos > 0 && <p className="dd-texto" data-travar-inter>E mais {intervalos === 1 ? '1 intervalo' : `${intervalos} intervalos`} em Permitir Edição de Intervalos.</p>}
          {travada && <p className="dd-dica">Desproteja a aba para escolher outras células livres.</p>}
          {travada && comSenha && (
            <label className="dd-campo">Senha da aba
              <input type="password" data-foco data-senha-aba autoComplete="off" value={senha} onChange={(ev) => { setSenha(ev.target.value); setErro(''); }} onKeyDown={(ev) => { if (ev.key === 'Enter') destravar(); }} />
            </label>
          )}
          {erro && <p className="rg-erro" role="alert" data-senha-erro>{erro}</p>}
          {temSelecao && !somenteLeitura && !travada && (
            <div className="dd-atalhos">
              <button type="button" className="btn sm" data-liberar onClick={() => aoLiberar(true)}><Icone n="check" />Liberar {selecao}</button>
              {selecaoLivre && <button type="button" className="btn sm" data-travar-sel onClick={() => aoLiberar(false)}>Bloquear {selecao}</button>}
            </div>
          )}
        </section>
        {!travada && !somenteLeitura && <section className="rg-cartao">
          <div className="hp-dois"><label className="campo-t">Senha (opcional)<input type="password" autoComplete="new-password" data-prot-senha value={nova} onChange={(e) => setNova(e.target.value)} /></label><label className="campo-t">Repita a senha<input type="password" autoComplete="new-password" data-prot-senha2 value={repete} onChange={(e) => setRepete(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') travar(); }} /></label></div>
          {dif && repete && <p className="rg-erro" role="alert">As duas senhas estão diferentes.</p>}{nova && <p className="dd-dica">Guarde bem a senha: nem o Vértice nem o Excel conseguem recuperar.</p>}
          <details className="hp-mais"><summary data-prot-lista>O que continua permitido ({marca.size} de {PERMISSOES.length})</summary><div className="hp-perm">{PERMISSOES.map(([k, n]) => <label key={k} className="hp-mrc"><input type="checkbox" data-perm={k} checked={marca.has(k)} onChange={() => trocar(k)} /><span>{n}</span></label>)}</div></details>
        </section>}
        {travada && permitidas && <p className="dd-dica" data-prot-pode>{permitidas.length ? `Continua permitido: ${permitidas.map((n) => n.charAt(0).toLowerCase() + n.slice(1)).join(', ')}.` : 'Nada mais é permitido nesta aba.'}</p>}
        {!travada && <p className="dd-dica">Com a aba protegida, só as células liberadas aceitam digitação. No Excel o arquivo sai com a mesma proteção.</p>}
      </div>
    </Janela>
  );
}

/* ---------- menu da seta do filtro ---------- */
/* v0.6.24 parte 2: o menu da seta do filtro foi para filtroMenu.jsx (padrão do EFCwork, com os filtros do Excel). */
