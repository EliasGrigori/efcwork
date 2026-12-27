/* Vértice Docs · Documento (v0.6.156, 0.7.7c): o painel de Estilos (ao lado, como o do Word; no celular embaixo) com o Inspetor de
   Estilo, e as janelas Criar/Modificar Estilo, Gerenciar Estilos e Aplicar Estilos. Carregam só quando abrem. */
import { useEffect, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { listaDeEstilos, podeExcluir, RAPIDOS, nomePt } from './estilosDoc.js';
import { familiaCss } from './estilos.js';

const parar = { onKeyDown: (e) => { if (e.key !== 'Escape' && e.key !== 'Enter') e.stopPropagation(); }, onKeyUp: (e) => e.stopPropagation() };
const NOME_P = { 'w:jc': 'Alinhamento', 'w:spacing': 'Espaçamento', 'w:ind': 'Recuo', 'w:keepNext': 'Manter com o próximo', 'w:keepLines': 'Manter linhas juntas', 'w:pageBreakBefore': 'Quebra de página antes', 'w:widowControl': 'Órfãs e viúvas', 'w:pBdr': 'Bordas', 'w:shd': 'Sombreamento', 'w:tabs': 'Tabulações', 'w:outlineLvl': 'Nível do tópico', 'w:framePr': 'Letra capitular', 'w:bidi': 'Direção', 'w:contextualSpacing': 'Sem espaço entre iguais', 'w:mirrorIndents': 'Espelhar recuos', 'w:suppressAutoHyphens': 'Não hifenizar', 'w:suppressLineNumbers': 'Sem números de linha' };
const NOME_R = { 'w:rFonts': 'Fonte', 'w:sz': 'Tamanho', 'w:b': 'Negrito', 'w:i': 'Itálico', 'w:u': 'Sublinhado', 'w:color': 'Cor', 'w:highlight': 'Realce', 'w:strike': 'Tachado', 'w:dstrike': 'Tachado duplo', 'w:caps': 'Maiúsculas', 'w:smallCaps': 'Versalete', 'w:vertAlign': 'Posição', 'w:spacing': 'Espaçamento', 'w:w': 'Escala', 'w:position': 'Elevado', 'w:shd': 'Sombreamento', 'w:bdr': 'Borda', 'w:vanish': 'Oculto', 'w:outline': 'Contorno', 'w:shadow': 'Sombra', 'w:emboss': 'Relevo', 'w:imprint': 'Baixo-relevo', 'w:em': 'Ênfase' };
const nomes = (x, raiz, mapa, fora) => [...new Set([...String(x || '').replace(new RegExp(`^<${raiz}>|</${raiz}>$`, 'g'), '').matchAll(/<(w:\w+)\b[^>]*?(?:\/>|>[\s\S]*?<\/\1>)/g)].map((m) => m[1]).filter((n) => !fora.includes(n)).map((n) => mapa[n] || n.slice(2)))];

/** como está o parágrafo e o texto do cursor (para o Inspetor e para acender o estilo na lista) */
function doCursor(ed) {
  const s = ed.view.state, par = s.selection.$from.parent, pPr = (par.attrs && par.attrs.pPr) || '';
  const marks = s.selection.empty ? (s.storedMarks || s.selection.$from.marks()) : (() => { let m = []; s.doc.nodesBetween(s.selection.from, s.selection.to, (n) => { if (!m.length && n.isText) m = n.marks; return !m.length; }); return m; })();
  const rPr = ((marks.find((m) => m.type.name === 'formato') || {}).attrs || {}).rPr || '';
  return { pStyle: (/<w:pStyle w:val="([^"]*)"/.exec(pPr) || [])[1] || '', rStyle: (/<w:rStyle w:val="([^"]*)"/.exec(rPr) || [])[1] || '', pDireto: nomes(pPr, 'w:pPr', NOME_P, ['w:pStyle', 'w:numPr', 'w:sectPr', 'w:rPr', 'w:pPrChange']), rDireto: nomes(rPr, 'w:rPr', NOME_R, ['w:rStyle', 'w:lang', 'w:bCs', 'w:iCs', 'w:szCs', 'w:noProof']) };
}
/** a prévia do nome na lista (fonte, tamanho até 16, negrito, itálico e cor do estilo) */
function previa(ed, st) {
  try {
    const E = ed.geometria && ed.geometria.E; if (!E) return {};
    const pf = E.paragrafo(st.tipo === 'paragraph' ? `<w:pPr><w:pStyle w:val="${st.id}"/></w:pPr>` : '', { semNumero: true });
    const r = st.tipo === 'character' ? E.trecho(pf.r, `<w:rPr><w:rStyle w:val="${st.id}"/></w:rPr>`) : pf.r;
    return { fontFamily: familiaCss(r.fonte), fontSize: Math.min(16, Math.max(10, r.pt || 11)) + 'pt', fontWeight: r.negrito ? 700 : 400, fontStyle: r.italico ? 'italic' : 'normal', color: r.cor || undefined, textTransform: r.caps ? 'uppercase' : undefined, fontVariant: r.versalete ? 'small-caps' : undefined };
  } catch { return {}; }
}

/* v0.6.212 (0.8.14c): as Opções do Painel de Estilos e o Desabilitar Estilos Vinculados ficam neste aparelho, como no Word */
const CHAVE_OP = 'vertice-painel-estilos';
const lerOp = () => { try { return { mostrar: 'recomendados', ordem: 'recomendado', semVinculo: false, ...(JSON.parse(localStorage.getItem(CHAVE_OP) || '{}') || {}) }; } catch { return { mostrar: 'recomendados', ordem: 'recomendado', semVinculo: false }; } };
const gravarOp = (o) => { try { localStorage.setItem(CHAVE_OP, JSON.stringify(o)); } catch { /* sem guardar */ } };

export function PainelEstilos({ ed, aoFechar }) {
  const [, setTick] = useState(0), [ver, setVer] = useState(true), [op, setOp0] = useState(lerOp), [opcoes, setOpcoes] = useState(false), [inspetor, setInspetor] = useState(false), [menu, setMenu] = useState(null);
  const setOp = (n) => { const o = { ...op, ...n }; setOp0(o); gravarOp(o); };
  const todos = op.mostrar === 'documento' || op.mostrar === 'todos';
  useEffect(() => { let s = ed.view.state, x = ed.parte('word/styles.xml'); const t = setInterval(() => { const s2 = ed.view.state, x2 = ed.parte('word/styles.xml'); if (s2 !== s || x2 !== x) { s = s2; x = x2; setTick((k) => k + 1); } }, 500); return () => clearInterval(t); }, [ed]);
  const xml = ed.parte('word/styles.xml') || '', c = doCursor(ed);
  const usados = new Set(); ed.view.state.doc.descendants((n) => { if (n.attrs && n.attrs.pPr) { const m = /<w:pStyle w:val="([^"]*)"/.exec(n.attrs.pPr); if (m) usados.add(m[1]); } if (n.isText) for (const k of n.marks) { const m = k.attrs && /<w:rStyle w:val="([^"]*)"/.exec(k.attrs.rPr || ''); if (m) usados.add(m[1]); } return true; });
  const conta = {}; ed.view.state.doc.descendants((n) => { if (n.type.name === 'paragrafo') { const m = /<w:pStyle w:val="([^"]*)"/.exec(n.attrs.pPr || ''); const k = m ? m[1] : '§normal'; conta[k] = (conta[k] || 0) + 1; } if (n.isText) for (const k of n.marks) { const m = k.attrs && /<w:rStyle w:val="([^"]*)"/.exec(k.attrs.rPr || ''); if (m) conta[m[1]] = (conta[m[1]] || 0) + 1; } return true; }); /* v0.6.212: "Selecionar Todas as n Ocorrências" */
  const vale = (s) => (op.mostrar === 'emUso' ? usados.has(s.id) || (s.padrao && s.tipo === 'paragraph') : todos || s.rapido || (s.padrao && s.tipo === 'paragraph') || usados.has(s.id) || s.proprio);
  const doDoc = listaDeEstilos(xml), temNome = new Set(doDoc.map((s) => s.nome.toLowerCase()));
  /* v0.6.212: Todos os Estilos também mostra os estilos do Word que o arquivo ainda não tem (criados ao usar, como na galeria) */
  const extras = op.mostrar === 'todos' ? RAPIDOS.filter((r) => !temNome.has(r.nome.toLowerCase())).map((r) => ({ id: '§' + r.nome, nome: r.nome, pt: nomePt(r.nome), tipo: r.tipo, virtual: true })) : [];
  const lista = doDoc.concat(extras).filter((s) => s.nome.toLowerCase() !== 'default paragraph font' && !(s.tipo === 'character' && s.vinculo) && vale(s)) /* a Fonte Parág. Padrão fica escondida, como no Word */.sort((a, b) => (op.ordem === 'alfabetica' ? a.pt.localeCompare(b.pt, 'pt-BR') : (b.padrao - a.padrao) || a.pt.localeCompare(b.pt, 'pt-BR')));
  const normal = (listaDeEstilos(xml).find((s) => s.padrao) || {}).id || 'Normal', atualP = c.pStyle || normal;
  const cmd = (x) => { setMenu(null); ed.comando(x); };
  const ocorr = (st) => (conta[st.id] || 0) + (st.padrao && st.tipo === 'paragraph' ? conta['§normal'] || 0 : 0);
  const nomeDe = (id) => (listaDeEstilos(xml).find((s) => s.id === id) || { pt: id }).pt;
  return (
    <aside className="dc-painel-rev dc-painel-dir dc-painel-estilos" data-painel-estilos aria-label="Estilos">
      <header><b>Estilos</b><span style={{ flex: 1 }} /><button type="button" className="dc-painel-x" aria-label="Fechar o painel" title="Fechar" onClick={aoFechar}><Icone n="n:x" /></button></header>
      <ul className="dc-est-lista" role="listbox" aria-label="Estilos do documento">
        <li data-estilo-limpar-tudo><button type="button" className="dc-est-nome" onMouseDown={(e) => e.preventDefault()} onClick={() => cmd('formatar.limpar')}><span>Limpar Tudo</span></button></li> {/* v0.6.212: como no Word */}
        {lista.map((s) => (
          <li key={s.id} className={(s.id === atualP || s.id === c.rStyle) ? 'on' : undefined} data-estilo={s.id}>
            <button type="button" className="dc-est-nome" role="option" aria-selected={s.id === atualP || s.id === c.rStyle} onMouseDown={(e) => e.preventDefault()} onClick={() => cmd(s.virtual ? 'estilos.rapido|' + s.nome + (op.semVinculo ? '' : '|vinc') : 'estilos.aplicar|' + s.id + (op.semVinculo ? '' : '|vinc'))}><span style={ver ? previa(ed, s) : undefined}>{s.pt}</span><small aria-label={s.tipo === 'character' ? 'estilo de caractere' : 'estilo de parágrafo'}>{s.tipo === 'character' ? 'a' : (s.vinculo && !op.semVinculo ? '¶a' : '¶')}</small></button>
            {!s.virtual && <button type="button" className="dc-est-seta" aria-label={'Opções de ' + s.pt} title="Opções" data-estilo-menu={s.id} aria-expanded={menu === s.id} onMouseDown={(e) => e.preventDefault()} onClick={() => setMenu(menu === s.id ? null : s.id)}><Icone n="chevronBaixo" /></button>}
            {menu === s.id && <div className="dc-est-menu" role="menu">
              <button type="button" role="menuitem" data-estilo-atualizar onMouseDown={(e) => e.preventDefault()} onClick={() => cmd('estilos.atualizar|' + s.id)}>Atualizar {s.pt} para Corresponder à Seleção</button>
              <button type="button" role="menuitem" data-estilo-modificar onClick={() => cmd('estilos.modificar|' + s.id)}>Modificar…</button>
              <button type="button" role="menuitem" data-estilo-selecionar disabled={!ocorr(s)} onMouseDown={(e) => e.preventDefault()} onClick={() => cmd('estilos.selecionarTodas|' + s.id)}>{ocorr(s) ? `Selecionar Todas as ${ocorr(s)} Ocorrência${ocorr(s) === 1 ? '' : 's'}` : 'Selecionar Todas: Sem Dados'}</button>
              <button type="button" role="menuitem" data-estilo-galeria disabled={!s.rapido} onClick={() => cmd('estilos.removerGaleria|' + s.id)}>Remover da Galeria de Estilos</button>
              <button type="button" role="menuitem" data-estilo-excluir disabled={!podeExcluir(s)} onClick={() => cmd('estilos.excluir|' + s.id)}>Excluir {s.pt}…</button>
            </div>}
          </li>))}
      </ul>
      <label className="dc-marca"><input type="checkbox" checked={ver} data-estilos-previa onChange={(e) => setVer(e.target.checked)} /> Mostrar Visualização</label>
      <label className="dc-marca"><input type="checkbox" checked={op.semVinculo} data-estilos-vinculados onChange={(e) => setOp({ semVinculo: e.target.checked })} /> Desabilitar Estilos Vinculados</label>
      {opcoes && <section className="dc-est-opcoes" data-estilos-opcoes-caixa><b>Opções do Painel de Estilos</b>
        <label className="campo rg-campo"><span>Estilos a mostrar</span><select value={op.mostrar} data-campo="mostrarEstilos" onChange={(e) => setOp({ mostrar: e.target.value })}><option value="recomendados">Recomendados</option><option value="emUso">Em Uso</option><option value="documento">No Documento Atual</option><option value="todos">Todos os Estilos</option></select></label>
        <label className="campo rg-campo"><span>Classificar</span><select value={op.ordem} data-campo="ordemEstilos" onChange={(e) => setOp({ ordem: e.target.value })}><option value="recomendado">Como Recomendado</option><option value="alfabetica">Alfabética</option></select></label>
        <button type="button" className="btn sm" onClick={() => setOpcoes(false)}>OK</button></section>}
      {inspetor && <section className="dc-est-inspetor" data-inspetor>
        <b>Formatação do parágrafo</b><p data-insp-par>{nomeDe(atualP)}{c.pDireto.length ? ' + ' + c.pDireto.join(', ') : ''}</p>
        <button type="button" className="btn sm" data-insp-limpar-par disabled={!c.pDireto.length} onMouseDown={(e) => e.preventDefault()} onClick={() => ed.comando('estilos.limparPar')}>Limpar formatação do parágrafo</button>
        <b>Formatação do texto</b><p data-insp-car>{c.rStyle ? nomeDe(c.rStyle) : 'Fonte Parág. Padrão'}{c.rDireto.length ? ' + ' + c.rDireto.join(', ') : ''}</p>
        <span style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}><button type="button" className="btn sm" data-insp-limpar-car disabled={!c.rDireto.length} onMouseDown={(e) => e.preventDefault()} onClick={() => ed.comando('estilos.limparCar')}>Limpar formatação do texto</button>{c.rStyle && <button type="button" className="btn sm" onMouseDown={(e) => e.preventDefault()} onClick={() => ed.comando('estilos.limparEstiloCar')}>Tirar o estilo do texto</button>}</span>
      </section>}
      <footer className="dc-est-rodape">
        <button type="button" className="btn sm ic" aria-label="Novo Estilo" title="Novo Estilo" data-estilo-novo onClick={() => ed.comando('estilos.novo')}><Icone n="n:novoEstilo" /></button>
        <button type="button" className={'btn sm ic' + (inspetor ? ' on' : '')} aria-pressed={inspetor} aria-label="Inspetor de Estilo" title="Inspetor de Estilo" data-estilo-inspetor onClick={() => setInspetor((x) => !x)}><Icone n="n:inspetorEstilo" /></button>
        <button type="button" className="btn sm ic" aria-label="Gerenciar Estilos" title="Gerenciar Estilos" data-estilo-gerenciar onClick={() => ed.comando('estilos.gerenciar')}><Icone n="n:gerenciarEstilos" /></button>
        <span style={{ flex: 1 }} /><button type="button" className="dc-est-link" data-estilos-opcoes aria-expanded={opcoes} onClick={() => setOpcoes((x) => !x)}>Opções…</button>
      </footer>
    </aside>
  );
}

const ALIN = [['left', 'Esquerda'], ['center', 'Centralizado'], ['right', 'Direita'], ['both', 'Justificado']];
export function JanelaEstiloDoc({ dados, aoOk, aoFechar }) {
  const [v, setV] = useState({ ...dados }); const set = (k, x) => setV((o) => ({ ...o, [k]: x }));
  const par = v.tipo !== 'character', opP = (dados.estilos || []).filter((s) => s.tipo === (par ? 'paragraph' : 'character') && s.id !== dados.id);
  const prev = { fontFamily: familiaCss(v.fonte || 'Calibri'), fontSize: Math.min(24, Number(String(v.pt).replace(',', '.')) || 11) + 'pt', fontWeight: v.negrito ? 700 : 400, fontStyle: v.italico ? 'italic' : 'normal', textDecoration: v.sublinhado ? 'underline' : 'none', color: v.cor || '#000', textAlign: par ? ({ both: 'justify' }[v.alin] || v.alin) : 'left' };
  const saida = () => { const o = { ...v }; delete o.estilos; return o; };
  return (
    <Janela titulo={dados.modo === 'novo' ? 'Criar Novo Estilo' : 'Modificar Estilo'} icone="n:novoEstilo" subtitulo={dados.modo === 'novo' ? 'Com o formato do texto escolhido' : dados.nome} aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!String(v.nome || '').trim()} onClick={() => aoOk(saida())}>OK</button></>}>
      <div className="janela-c" data-janela-estilo>
        <section className="rg-cartao"><h3>Propriedades</h3>
          <div className="dc-grade">
            <label className="campo rg-campo"><span>Nome</span><input value={v.nome} maxLength={60} disabled={dados.modo !== 'novo' && !dados.proprio} data-campo="nome" autoFocus onChange={(e) => set('nome', e.target.value)} {...parar} /></label>
            <label className="campo rg-campo"><span>Tipo de estilo</span><select value={v.tipo} disabled={dados.modo !== 'novo'} data-campo="tipo" onChange={(e) => set('tipo', e.target.value)}><option value="paragraph">Parágrafo</option><option value="character">Caractere</option></select></label>
            <label className="campo rg-campo"><span>Estilo baseado em</span><select value={v.base} data-campo="base" onChange={(e) => set('base', e.target.value)}><option value="">(sem estilo)</option>{opP.map((s) => <option key={s.id} value={s.id}>{s.pt}</option>)}</select></label>
            {par && <label className="campo rg-campo"><span>Estilo do parágrafo seguinte</span><select value={v.prox} data-campo="prox" onChange={(e) => set('prox', e.target.value)}><option value="">(o mesmo)</option>{(dados.estilos || []).filter((s) => s.tipo === 'paragraph').map((s) => <option key={s.id} value={s.id}>{s.pt}</option>)}</select></label>}
          </div>
        </section>
        <section className="rg-cartao"><h3>Formatação</h3>
          <div className="dc-grade">
            <label className="campo rg-campo"><span>Fonte</span><input list="dc-fontes-estilo" value={v.fonte} data-campo="fonte" onChange={(e) => set('fonte', e.target.value)} {...parar} /><datalist id="dc-fontes-estilo">{['Calibri', 'Calibri Light', 'Aptos', 'Arial', 'Cambria', 'Times New Roman', 'Verdana', 'Georgia', 'Courier New'].map((f) => <option key={f} value={f} />)}</datalist></label>
            <label className="campo rg-campo"><span>Tamanho</span><input inputMode="decimal" value={v.pt} data-campo="pt" onChange={(e) => set('pt', e.target.value)} {...parar} /></label>
            <label className="campo rg-campo"><span>Cor</span><span className="dc-cor-linha"><input type="color" value={v.cor || '#000000'} data-campo="cor" onChange={(e) => set('cor', e.target.value)} /><button type="button" className="btn sm" onClick={() => set('cor', '')}>Automática</button></span></label>
          </div>
          <span style={{ display: 'flex', gap: 6 }}>
            {[['negrito', 'Negrito', 'negrito'], ['italico', 'Itálico', 'italico'], ['sublinhado', 'Sublinhado', 'sublinhado']].map(([k, n, ic]) => <button key={k} type="button" className={'btn sm ic' + (v[k] ? ' on' : '')} aria-pressed={!!v[k]} aria-label={n} title={n} data-campo={k} onClick={() => set(k, !v[k])}><Icone n={ic} /></button>)}
          </span>
          {par && <div className="dc-grade">
            <label className="campo rg-campo"><span>Alinhamento</span><select value={v.alin} data-campo="alin" onChange={(e) => set('alin', e.target.value)}>{ALIN.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
            <label className="campo rg-campo"><span>Entre linhas (múltiplo)</span><input inputMode="decimal" value={v.entre} data-campo="entre" onChange={(e) => set('entre', e.target.value)} {...parar} /></label>
            <label className="campo rg-campo"><span>Antes (pt)</span><input inputMode="decimal" value={v.antes} data-campo="antes" onChange={(e) => set('antes', e.target.value)} {...parar} /></label>
            <label className="campo rg-campo"><span>Depois (pt)</span><input inputMode="decimal" value={v.depois} data-campo="depois" onChange={(e) => set('depois', e.target.value)} {...parar} /></label>
            <label className="campo rg-campo"><span>Recuo à esquerda (cm)</span><input inputMode="decimal" value={v.esq} data-campo="esq" onChange={(e) => set('esq', e.target.value)} {...parar} /></label>
            <label className="campo rg-campo"><span>Primeira linha (cm)</span><input inputMode="decimal" value={v.primeira} data-campo="primeira" onChange={(e) => set('primeira', e.target.value)} {...parar} /></label>
          </div>}
          <label className="dc-marca"><input type="checkbox" checked={!!v.rapido} data-campo="rapido" onChange={(e) => set('rapido', e.target.checked)} /> Adicionar à galeria de Estilos</label>
        </section>
        <section className="rg-cartao"><h3>Visualização</h3><div className="dc-fonte-previa" data-estilo-previa style={{ justifyContent: 'flex-start' }}><span style={prev}>{v.nome || 'Estilo'}: o texto com este formato.</span></div></section>
      </div>
    </Janela>
  );
}

export function JanelaGerenciarEstilos({ dados, cmd, aoFechar }) {
  const [sel, setSel] = useState(dados.estilos[0] ? dados.estilos[0].id : ''), [so, setSo] = useState(false);
  const l = dados.estilos.filter((s) => !so || s.rapido), atual = dados.estilos.find((s) => s.id === sel);
  return (
    <Janela titulo="Gerenciar Estilos" icone="n:gerenciarEstilos" subtitulo={`${dados.estilos.length} estilos neste documento`} aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><button type="button" className="btn sm" data-gerenciar-novo onClick={() => cmd('estilos.novo')}>Novo Estilo…</button><span style={{ flex: 1 }} /><button type="button" className="btn sm primary" data-janela-ok onClick={aoFechar}>Fechar</button></>}>
      <div className="janela-c" data-janela-gerenciar>
        <label className="dc-marca"><input type="checkbox" checked={so} onChange={(e) => setSo(e.target.checked)} /> Só os da galeria (recomendados)</label>
        <select size={10} className="dc-idioma-lista" data-campo="estilos" aria-label="Estilos" value={sel} onChange={(e) => setSel(e.target.value)}>{l.map((s) => <option key={s.id} value={s.id}>{s.pt}{s.tipo === 'character' ? '  (caractere)' : ''}</option>)}</select>
        <span style={{ display: 'flex', gap: 6 }}><button type="button" className="btn sm" disabled={!atual} data-gerenciar-modificar onClick={() => cmd('estilos.modificar|' + sel)}>Modificar…</button><button type="button" className="btn sm perigo" disabled={!atual || !atual.podeExcluir} data-gerenciar-excluir onClick={() => cmd('estilos.excluir|' + sel)}>Excluir</button></span>
      </div>
    </Janela>
  );
}

export function JanelaAplicarEstilos({ dados, aoOk, aoModificar, aoFechar }) {
  const [t, setT] = useState((dados.estilos.find((s) => s.id === dados.atual) || { pt: '' }).pt);
  const achado = dados.estilos.find((s) => s.pt.toLowerCase() === t.trim().toLowerCase());
  return (
    <Janela titulo="Aplicar Estilos" icone="n:estilosDoc" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><button type="button" className="btn sm" disabled={!achado} onClick={() => aoModificar(achado.id)}>Modificar…</button><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok disabled={!achado} onClick={() => aoOk(achado.id)}>Aplicar</button></>}>
      <div className="janela-c" data-janela-aplicar-estilos>
        <label className="campo rg-campo"><span>Nome do estilo</span><input list="dc-aplicar-estilos" value={t} data-campo="nome" autoFocus onChange={(e) => setT(e.target.value)} onFocus={(e) => e.currentTarget.select()} {...parar} /><datalist id="dc-aplicar-estilos">{dados.estilos.map((s) => <option key={s.id} value={s.pt} />)}</datalist></label>
        <p className="dc-dica">Ctrl+Shift+S abre esta janela. Escreva as primeiras letras do nome e escolha.</p>
      </div>
    </Janela>
  );
}
