/* Vértice Docs · Documento (v0.6.154, 0.7.7a): a janela Fonte do Word (abas Fonte e Avançado, com a prévia), Colar Especial e o painel
   da Área de Transferência. Carregam só quando abrem. */
import { useEffect, useRef, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { cssEfeitos, familiaCss } from './estilos.js';
import { LIGADURAS, ESP_NUMEROS, FORMAS_NUMERO } from './fonteDoc.js';
import { itensCopiados, ouvirCopiados, tirarCopiado, limparCopiados, MAX_ITENS } from './transferenciaDoc.js';

const parar = { onKeyDown: (e) => { if (e.key !== 'Escape' && e.key !== 'Enter') e.stopPropagation(); }, onKeyUp: (e) => e.stopPropagation() };
const num = (s) => { const n = Number(String(s ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const TAMANHOS = [8, 9, 10, 10.5, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];
const ESTILOS = [['normal', 'Normal'], ['italico', 'Itálico'], ['negrito', 'Negrito'], ['negritoItalico', 'Negrito Itálico']];

function Marca({ rotulo, v, k, set, dado }) { return <label className="dc-marca"><input type="checkbox" checked={!!v[k]} data-campo={dado || k} onChange={(e) => set(k, e.target.checked)} /> {rotulo}</label>; }

/** a prévia: o mesmo desenho da folha (cssEfeitos) */
function previaCss(v) {
  const r = { fonte: v.fonte, pt: Math.min(36, num(v.pt) || 11), negrito: v.negrito, italico: v.italico, cor: v.cor, sublinhado: !!v.uEstilo, uEstilo: v.uEstilo, uCor: v.uCor, tachado: v.tachado, tachadoDuplo: v.tachadoDuplo, posicao: v.posicao, versalete: v.versalete, caps: v.caps, oculto: false, contorno: v.contorno, sombra: v.sombra, relevo: v.relevo, baixoRelevo: v.baixoRelevo, enfase: v.enfase, escala: num(v.escala) || 100, espaco: num(v.espaco) || 0, elevar: num(v.elevar) || 0, lig: v.lig, numEsp: v.numEsp, numForma: v.numForma, conjEst: Number(v.conjEst) || 0, altCtx: v.altCtx };
  const deco = [r.sublinhado && 'underline', (r.tachado || r.tachadoDuplo) && 'line-through'].filter(Boolean).join(' ') || 'none';
  const base = `font-family:${familiaCss(r.fonte || 'Calibri')};font-size:${r.posicao ? r.pt * 0.65 : r.pt}pt;font-weight:${r.negrito ? 700 : 400};font-style:${r.italico ? 'italic' : 'normal'};text-decoration:${deco};color:${r.cor || '#000'};${r.caps ? 'text-transform:uppercase;' : ''}${r.posicao ? `vertical-align:${r.posicao};` : ''}`;
  const css = base + cssEfeitos(r);
  return Object.fromEntries(css.split(';').filter(Boolean).map((d) => { const i = d.indexOf(':'); const k = d.slice(0, i).trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase()).replace(/^Webkit/, 'Webkit'); return [k, d.slice(i + 1).trim()]; }));
}

/* v0.6.210 (0.8.14a): a lista do Word (campo em cima, lista embaixo): o que se digita no campo marca e mostra o item parecido */
function ListaWord({ rotulo, valor, itens, aoMudar, dado, somenteLista = false, entrada = {} }) {
  const ref = useRef(null);
  const norm = (t) => String(t).toLowerCase();
  const alvo = itens.find(([k, n]) => norm(n) === norm(valor) || norm(k) === norm(valor)) || itens.find(([, n]) => norm(n).startsWith(norm(valor)));
  useEffect(() => { const el = ref.current && alvo && ref.current.querySelector(`[data-item="${CSS.escape(String(alvo[0]))}"]`); if (el) el.scrollIntoView({ block: 'nearest' }); }, [alvo && alvo[0]]); // eslint-disable-line react-hooks/exhaustive-deps
  const nome = (k) => (itens.find(([x]) => x === k) || [k, k])[1];
  return (
    <div className="dc-lw">
      <label className="dc-lw-rot" htmlFor={'lw-' + dado}>{rotulo}</label>
      <input id={'lw-' + dado} type="text" value={somenteLista ? nome(valor) : valor} readOnly={somenteLista} data-campo={dado} {...entrada} onChange={(e) => aoMudar(e.target.value)} {...parar} />
      <div className="dc-lw-lista" role="listbox" aria-label={rotulo} ref={ref} data-lista={dado}>
        {itens.map(([k, n]) => <button key={k} type="button" role="option" aria-selected={!!alvo && alvo[0] === k} className={'dc-lw-it' + (alvo && alvo[0] === k ? ' on' : '')} data-item={k} tabIndex={-1} onClick={() => aoMudar(k)}>{n}</button>)}
      </div>
    </div>
  );
}

/** v0.6.210: Efeitos de Texto… (botão da janela Fonte, como no Word): Contorno, Sombra, Relevo, Baixo-relevo e o Sinal de ênfase */
function JanelaEfeitosTexto({ v, enfases, aoOk, aoFechar }) {
  const [e, setE] = useState({ contorno: v.contorno, sombra: v.sombra, relevo: v.relevo, baixoRelevo: v.baixoRelevo, enfase: v.enfase });
  const set = (k, x) => setE((o) => { const n = { ...o, [k]: x }; if ((k === 'relevo' || k === 'baixoRelevo') && x) { n.contorno = false; n[k === 'relevo' ? 'baixoRelevo' : 'relevo'] = false; } if (k === 'contorno' && x) { n.relevo = false; n.baixoRelevo = false; } return n; });
  return (
    <Janela titulo="Efeitos de Texto" icone="n:efeitosTexto" subtitulo="Contorno, sombra, relevo e sinal de ênfase" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-efeitos"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-efeitos-ok onClick={() => aoOk(e)}>OK</button></>}>
      <div className="janela-c" data-janela-efeitos-texto>
        <section className="rg-cartao"><span className="rg-cab">EFEITOS</span>
          <div className="dc-fonte-grade">
            <Marca rotulo="Contorno" v={e} k="contorno" set={set} /><Marca rotulo="Relevo" v={e} k="relevo" set={set} />
            <Marca rotulo="Sombra" v={e} k="sombra" set={set} /><Marca rotulo="Baixo-relevo" v={e} k="baixoRelevo" set={set} />
          </div>
          <label className="campo rg-campo"><span>Sinal de ênfase</span><select value={e.enfase} data-campo="enfase" onChange={(x) => set('enfase', x.target.value)}>{enfases.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
        </section>
      </div>
    </Janela>
  );
}

export function JanelaFonteDoc({ dados, aoOk, aoPadrao, aoFechar }) {
  const ini = { ...dados, estilo: dados.negrito && dados.italico ? 'negritoItalico' : dados.negrito ? 'negrito' : dados.italico ? 'italico' : 'normal' };
  const [v, setV] = useState(ini), [aba, setAba] = useState('fonte'), [confirmar, setConfirmar] = useState(false), [efeitos, setEfeitos] = useState(false);
  const set = (k, x) => setV((o) => {
    const n = { ...o, [k]: x };
    if (k === 'estilo') { n.negrito = /negrito/i.test(x); n.italico = /talico/i.test(x); }
    if (k === 'tachado' && x) n.tachadoDuplo = false; if (k === 'tachadoDuplo' && x) n.tachado = false;
    if (k === 'caps' && x) n.versalete = false; if (k === 'versalete' && x) n.caps = false;
    if (k === 'sup') { n.posicao = x ? 'super' : ''; } if (k === 'sub') { n.posicao = x ? 'sub' : ''; }
    return n;
  });
  const saida = () => { const o = { ...v }; delete o.estilo; delete o.fontes; delete o.sublinhados; delete o.enfases; delete o.amostra; for (const k of ['pt', 'escala', 'espaco', 'elevar', 'kern']) o[k] = num(v[k]) ?? ini[k]; o.conjEst = Number(v.conjEst) || 0; return o; };
  const amostra = dados.amostra || 'Calibri';
  const espTipo = (num(v.espaco) || 0) > 0 ? 'expandido' : (num(v.espaco) || 0) < 0 ? 'condensado' : 'normal';
  const posTipo = (num(v.elevar) || 0) > 0 ? 'elevado' : (num(v.elevar) || 0) < 0 ? 'rebaixado' : 'normal';
  const fontes = (dados.fontes || []).map((f) => [f, f]), tamanhos = TAMANHOS.map((t) => [String(t).replace('.', ','), String(t).replace('.', ',')]);
  return (
    <Janela titulo="Fonte" icone="n:janelaFonte" subtitulo={amostra.length > 30 ? amostra.slice(0, 30) + '…' : amostra} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-fonte"
      rodape={<><button type="button" className="btn sm" data-fonte-padrao onClick={() => setConfirmar(true)}>Definir como Padrão</button><button type="button" className="btn sm" data-fonte-efeitos onClick={() => setEfeitos(true)}>Efeitos de Texto…</button><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk(saida())}>OK</button></>}>
      <div className="janela-c" data-janela-fonte>
        <div className="rg-seg" role="tablist" aria-label="Abas da janela Fonte">
          <button type="button" role="tab" className={'btn sm' + (aba === 'fonte' ? ' on' : '')} aria-pressed={aba === 'fonte'} data-aba-fonte="fonte" onClick={() => setAba('fonte')}>Fonte</button>
          <button type="button" role="tab" className={'btn sm' + (aba === 'avancado' ? ' on' : '')} aria-pressed={aba === 'avancado'} data-aba-fonte="avancado" onClick={() => setAba('avancado')}>Avançado</button>
        </div>
        {aba === 'fonte' ? <>
          <section className="rg-cartao dc-fonte-cartao">
            <div className="dc-lw-tres">
              <ListaWord rotulo="Fonte:" valor={v.fonte} itens={fontes} dado="fonte" aoMudar={(x) => set('fonte', x)} />
              <ListaWord rotulo="Estilo da fonte:" valor={v.estilo} itens={ESTILOS} dado="estilo" somenteLista aoMudar={(x) => set('estilo', x)} />
              <ListaWord rotulo="Tamanho:" valor={String(v.pt).replace('.', ',')} itens={tamanhos} dado="pt" entrada={{ inputMode: 'decimal' }} aoMudar={(x) => set('pt', x)} />
            </div>
            <div className="dc-fonte-linha3">
              <label className="campo rg-campo"><span>Cor da fonte:</span><span className="dc-cor-linha"><input type="color" value={v.cor || '#000000'} data-campo="cor" onChange={(e) => set('cor', e.target.value)} /><button type="button" className="btn sm" data-campo="corAuto" onClick={() => set('cor', '')}>Automática</button></span></label>
              <label className="campo rg-campo"><span>Estilo de sublinhado:</span><select value={v.uEstilo} data-campo="uEstilo" onChange={(e) => set('uEstilo', e.target.value)}>{dados.sublinhados.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
              <label className="campo rg-campo"><span>Cor do sublinhado:</span><input type="color" disabled={!v.uEstilo} value={v.uCor || v.cor || '#000000'} data-campo="uCor" onChange={(e) => set('uCor', e.target.value)} /></label>
            </div>
          </section>
          <section className="rg-cartao"><span className="rg-cab">EFEITOS</span>
            <div className="dc-fonte-grade dc-fonte-efeitos">
              <Marca rotulo="Tachado" v={v} k="tachado" set={set} /><Marca rotulo="Versalete" v={v} k="versalete" set={set} />
              <Marca rotulo="Tachado duplo" v={v} k="tachadoDuplo" set={set} /><Marca rotulo="Todas em maiúsculas" v={v} k="caps" set={set} />
              <label className="dc-marca"><input type="checkbox" checked={v.posicao === 'super'} data-campo="sup" onChange={(e) => set('sup', e.target.checked)} /> Sobrescrito</label><Marca rotulo="Oculto" v={v} k="oculto" set={set} />
              <label className="dc-marca"><input type="checkbox" checked={v.posicao === 'sub'} data-campo="sub" onChange={(e) => set('sub', e.target.checked)} /> Subscrito</label>
            </div>
          </section>
        </> : <>
          <section className="rg-cartao"><span className="rg-cab">ESPAÇAMENTO DE CARACTERES</span>
            <div className="dc-fonte-grade">
              <label className="campo rg-campo"><span>Escala (%)</span><input inputMode="numeric" value={v.escala} data-campo="escala" onChange={(e) => set('escala', e.target.value)} {...parar} /></label><span />
              <label className="campo rg-campo"><span>Espaçamento</span><select value={espTipo} data-campo="espTipo" onChange={(e) => set('espaco', e.target.value === 'normal' ? 0 : e.target.value === 'expandido' ? Math.abs(num(v.espaco) || 1) : -Math.abs(num(v.espaco) || 1))}><option value="normal">Normal</option><option value="expandido">Expandido</option><option value="condensado">Condensado</option></select></label>
              <label className="campo rg-campo"><span>Por (pt)</span><input inputMode="decimal" value={Math.abs(num(v.espaco) || 0)} disabled={espTipo === 'normal'} data-campo="espaco" onChange={(e) => set('espaco', (espTipo === 'condensado' ? -1 : 1) * Math.abs(num(e.target.value) || 0))} {...parar} /></label>
              <label className="campo rg-campo"><span>Posição</span><select value={posTipo} data-campo="posTipo" onChange={(e) => set('elevar', e.target.value === 'normal' ? 0 : e.target.value === 'elevado' ? Math.abs(num(v.elevar) || 3) : -Math.abs(num(v.elevar) || 3))}><option value="normal">Normal</option><option value="elevado">Elevado</option><option value="rebaixado">Rebaixado</option></select></label>
              <label className="campo rg-campo"><span>Por (pt)</span><input inputMode="decimal" value={Math.abs(num(v.elevar) || 0)} disabled={posTipo === 'normal'} data-campo="elevar" onChange={(e) => set('elevar', (posTipo === 'rebaixado' ? -1 : 1) * Math.abs(num(e.target.value) || 0))} {...parar} /></label>
            </div>
            <label className="dc-marca"><input type="checkbox" checked={(num(v.kern) || 0) > 0} data-campo="kernLiga" onChange={(e) => set('kern', e.target.checked ? 12 : 0)} /> Kerning para fontes de {num(v.kern) > 0 ? v.kern : 12} pt ou mais</label>
          </section>
          <section className="rg-cartao" data-opentype><span className="rg-cab">RECURSOS OPENTYPE</span>
            <div className="dc-fonte-grade">
              <label className="campo rg-campo"><span>Ligaduras</span><select value={v.lig || ''} data-campo="lig" onChange={(e) => set('lig', e.target.value)}>{LIGADURAS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
              <label className="campo rg-campo"><span>Espaçamento de números</span><select value={v.numEsp || ''} data-campo="numEsp" onChange={(e) => set('numEsp', e.target.value)}>{ESP_NUMEROS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
              <label className="campo rg-campo"><span>Formas de número</span><select value={v.numForma || ''} data-campo="numForma" onChange={(e) => set('numForma', e.target.value)}>{FORMAS_NUMERO.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
              <label className="campo rg-campo"><span>Conjuntos estilísticos</span><select value={String(v.conjEst || 0)} data-campo="conjEst" onChange={(e) => set('conjEst', Number(e.target.value))}><option value="0">Padrão</option>{Array.from({ length: 20 }, (_, i) => <option key={i + 1} value={String(i + 1)}>{i + 1}</option>)}</select></label>
            </div>
            <Marca rotulo="Usar Alternativas Contextuais" v={v} k="altCtx" set={set} />
          </section>
        </>}
        <section className="rg-cartao"><span className="rg-cab">VISUALIZAÇÃO</span><div className="dc-fonte-previa" data-fonte-previa><span style={previaCss(v)}>{amostra}</span></div>
          <p className="dc-dica">{v.oculto ? 'Texto oculto: só aparece com Mostrar Tudo (¶) e não sai na impressão.' : 'A fonte e o tamanho que não existem neste aparelho aparecem com a mais parecida.'}</p></section>
        {confirmar && <section className="rg-cartao rg-alerta nivel-information" data-fonte-confirmar><h3>Definir como Padrão</h3><p className="dc-dica">O estilo Normal deste documento passa a usar esta fonte (como no Word, "Somente este documento?").</p>
          <span style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}><button type="button" className="btn sm" onClick={() => setConfirmar(false)}>Cancelar</button><button type="button" className="btn sm primary" data-fonte-padrao-ok onClick={() => aoPadrao(saida())}>Somente este documento</button></span></section>}
      </div>
      {efeitos && <JanelaEfeitosTexto v={v} enfases={dados.enfases} aoFechar={() => setEfeitos(false)} aoOk={(e) => { setV((o) => ({ ...o, ...e })); setEfeitos(false); }} />}
    </Janela>
  );
}

export function JanelaColarEspecial({ dados, aoOk, aoFechar }) {
  const [f, setF] = useState(dados.formatos[0][0]);
  return (
    <Janela titulo="Colar Especial" icone="colar" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk(f)}>OK</button></>}>
      <div className="janela-c" data-janela-colar-especial>
        <section className="rg-cartao"><h3>Como</h3>
          <select size={Math.max(2, dados.formatos.length)} value={f} data-campo="formato" className="dc-idioma-lista" aria-label="Como colar" onChange={(e) => setF(e.target.value)} onDoubleClick={() => aoOk(f)}>{dados.formatos.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
        </section>
        {dados.previa && <section className="rg-cartao"><h3>O que foi copiado</h3><p className="dc-dica" data-colar-previa>{dados.previa}{dados.previa.length >= 160 ? '…' : ''}</p></section>}
        {dados.origem && <p className="dc-dica">{dados.origem}</p>}
      </div>
    </Janela>
  );
}

export function PainelTransferencia({ ed, aoFechar }) {
  const [l, setL] = useState(itensCopiados());
  useEffect(() => ouvirCopiados(() => setL(itensCopiados())), []);
  return (
    <aside className="dc-painel-rev dc-painel-dir" data-painel-transferencia aria-label="Área de Transferência">
      <header><b>Área de Transferência</b><span className="dc-coms-n" data-transf-total>{l.length}</span><span style={{ flex: 1 }} /><button type="button" className="btn sm ic" aria-label="Fechar o painel" title="Fechar" onClick={aoFechar}><Icone n="n:x" /></button></header>
      <div className="dc-ps-acoes" style={{ display: 'flex', gap: 6 }}>
        <button type="button" className="btn sm" data-transf="todos" disabled={!l.length} onClick={() => ed.comando('transferencia.colarTodos')}>Colar Tudo</button>
        <button type="button" className="btn sm" data-transf="limpar" disabled={!l.length} onClick={() => limparCopiados()}>Limpar Tudo</button>
      </div>
      <p className="dc-nota">Clique num item para colar no cursor. Ficam os últimos {MAX_ITENS} copiados ou recortados nos documentos, só enquanto o app está aberto.</p>
      {!l.length ? <p className="dc-nota" data-transf-vazio>Nada copiado ainda. Copie (Ctrl+C) ou recorte (Ctrl+X) um trecho do documento.</p> : (
        <ul className="dc-transf-lista">
          {l.map((x) => <li key={x.id} data-transf-item>
            <button type="button" className="dc-transf-it" title={x.texto.slice(0, 300)} onMouseDown={(e) => e.preventDefault()} onClick={() => ed.comando('transferencia.colar|' + x.id)}>{x.texto.trim() || '(imagem ou objeto)'}</button>
            <button type="button" className="btn sm ic" aria-label="Excluir do painel" title="Excluir" data-transf-excluir onClick={() => tirarCopiado(x.id)}><Icone n="n:lixeira" /></button>
          </li>)}
        </ul>)}
    </aside>
  );
}
