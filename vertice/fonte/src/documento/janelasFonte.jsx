/* Vértice Docs · Documento (v0.6.154, 0.7.7a): a janela Fonte do Word (abas Fonte e Avançado, com a prévia), Colar Especial e o painel
   da Área de Transferência. Carregam só quando abrem. */
import { useEffect, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { cssEfeitos, familiaCss } from './estilos.js';
import { itensCopiados, ouvirCopiados, tirarCopiado, limparCopiados, MAX_ITENS } from './transferenciaDoc.js';

const parar = { onKeyDown: (e) => { if (e.key !== 'Escape' && e.key !== 'Enter') e.stopPropagation(); }, onKeyUp: (e) => e.stopPropagation() };
const num = (s) => { const n = Number(String(s ?? '').replace(',', '.')); return Number.isFinite(n) ? n : null; };
const TAMANHOS = [8, 9, 10, 10.5, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];
const ESTILOS = [['normal', 'Normal'], ['italico', 'Itálico'], ['negrito', 'Negrito'], ['negritoItalico', 'Negrito Itálico']];

function Marca({ rotulo, v, k, set, dado }) { return <label className="dc-marca"><input type="checkbox" checked={!!v[k]} data-campo={dado || k} onChange={(e) => set(k, e.target.checked)} /> {rotulo}</label>; }

/** a prévia: o mesmo desenho da folha (cssEfeitos) */
function previaCss(v) {
  const r = { fonte: v.fonte, pt: Math.min(36, num(v.pt) || 11), negrito: v.negrito, italico: v.italico, cor: v.cor, sublinhado: !!v.uEstilo, uEstilo: v.uEstilo, uCor: v.uCor, tachado: v.tachado, tachadoDuplo: v.tachadoDuplo, posicao: v.posicao, versalete: v.versalete, caps: v.caps, oculto: false, contorno: v.contorno, sombra: v.sombra, relevo: v.relevo, baixoRelevo: v.baixoRelevo, enfase: v.enfase, escala: num(v.escala) || 100, espaco: num(v.espaco) || 0, elevar: num(v.elevar) || 0 };
  const deco = [r.sublinhado && 'underline', (r.tachado || r.tachadoDuplo) && 'line-through'].filter(Boolean).join(' ') || 'none';
  const base = `font-family:${familiaCss(r.fonte || 'Calibri')};font-size:${r.posicao ? r.pt * 0.65 : r.pt}pt;font-weight:${r.negrito ? 700 : 400};font-style:${r.italico ? 'italic' : 'normal'};text-decoration:${deco};color:${r.cor || '#000'};${r.caps ? 'text-transform:uppercase;' : ''}${r.posicao ? `vertical-align:${r.posicao};` : ''}`;
  const css = base + cssEfeitos(r);
  return Object.fromEntries(css.split(';').filter(Boolean).map((d) => { const i = d.indexOf(':'); const k = d.slice(0, i).trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase()).replace(/^Webkit/, 'Webkit'); return [k, d.slice(i + 1).trim()]; }));
}

export function JanelaFonteDoc({ dados, aoOk, aoPadrao, aoFechar }) {
  const ini = { ...dados, estilo: dados.negrito && dados.italico ? 'negritoItalico' : dados.negrito ? 'negrito' : dados.italico ? 'italico' : 'normal' };
  const [v, setV] = useState(ini), [aba, setAba] = useState('fonte'), [confirmar, setConfirmar] = useState(false);
  const set = (k, x) => setV((o) => {
    const n = { ...o, [k]: x };
    if (k === 'estilo') { n.negrito = /negrito/i.test(x); n.italico = /talico/i.test(x); }
    if (k === 'tachado' && x) n.tachadoDuplo = false; if (k === 'tachadoDuplo' && x) n.tachado = false;
    if (k === 'caps' && x) n.versalete = false; if (k === 'versalete' && x) n.caps = false;
    if (k === 'sup') { n.posicao = x ? 'super' : ''; } if (k === 'sub') { n.posicao = x ? 'sub' : ''; }
    if ((k === 'relevo' || k === 'baixoRelevo') && x) { n.contorno = false; n[k === 'relevo' ? 'baixoRelevo' : 'relevo'] = false; }
    if (k === 'contorno' && x) { n.relevo = false; n.baixoRelevo = false; }
    return n;
  });
  const saida = () => { const o = { ...v }; delete o.estilo; delete o.fontes; delete o.sublinhados; delete o.enfases; delete o.amostra; for (const k of ['pt', 'escala', 'espaco', 'elevar', 'kern']) o[k] = num(v[k]) ?? ini[k]; return o; };
  const amostra = dados.amostra || 'Calibri';
  const espTipo = (num(v.espaco) || 0) > 0 ? 'expandido' : (num(v.espaco) || 0) < 0 ? 'condensado' : 'normal';
  const posTipo = (num(v.elevar) || 0) > 0 ? 'elevado' : (num(v.elevar) || 0) < 0 ? 'rebaixado' : 'normal';
  return (
    <Janela titulo="Fonte" icone="n:janelaFonte" subtitulo={amostra.length > 30 ? amostra.slice(0, 30) + '…' : amostra} aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-fonte"
      rodape={<><button type="button" className="btn sm" data-fonte-padrao onClick={() => setConfirmar(true)}>Definir como Padrão</button><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk(saida())}>OK</button></>}>
      <div className="janela-c" data-janela-fonte>
        <div className="rg-seg" role="tablist" aria-label="Abas da janela Fonte">
          <button type="button" role="tab" className={'btn sm' + (aba === 'fonte' ? ' on' : '')} aria-pressed={aba === 'fonte'} data-aba-fonte="fonte" onClick={() => setAba('fonte')}>Fonte</button>
          <button type="button" role="tab" className={'btn sm' + (aba === 'avancado' ? ' on' : '')} aria-pressed={aba === 'avancado'} data-aba-fonte="avancado" onClick={() => setAba('avancado')}>Avançado</button>
        </div>
        {aba === 'fonte' ? <>
          <section className="rg-cartao"><h3>Fonte</h3>
            <div className="dc-grade">
              <label className="campo rg-campo" style={{ gridColumn: '1 / -1' }}><span>Fonte</span><input list="dc-fontes-lista" value={v.fonte} data-campo="fonte" onChange={(e) => set('fonte', e.target.value)} {...parar} /><datalist id="dc-fontes-lista">{(dados.fontes || []).map((f) => <option key={f} value={f} />)}</datalist></label>
              <label className="campo rg-campo"><span>Estilo da fonte</span><select value={v.estilo} data-campo="estilo" onChange={(e) => set('estilo', e.target.value)}>{ESTILOS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
              <label className="campo rg-campo"><span>Tamanho</span><input list="dc-tamanhos-lista" inputMode="decimal" value={v.pt} data-campo="pt" onChange={(e) => set('pt', e.target.value)} {...parar} /><datalist id="dc-tamanhos-lista">{TAMANHOS.map((t) => <option key={t} value={String(t).replace('.', ',')} />)}</datalist></label>
            </div>
            <div className="dc-grade">
              <label className="campo rg-campo"><span>Cor da fonte</span><span className="dc-cor-linha"><input type="color" value={v.cor || '#000000'} data-campo="cor" onChange={(e) => set('cor', e.target.value)} /><button type="button" className="btn sm" data-campo="corAuto" onClick={() => set('cor', '')}>Automática</button></span></label>
              <label className="campo rg-campo"><span>Estilo de sublinhado</span><select value={v.uEstilo} data-campo="uEstilo" onChange={(e) => set('uEstilo', e.target.value)}>{dados.sublinhados.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
              <label className="campo rg-campo"><span>Cor do sublinhado</span><input type="color" disabled={!v.uEstilo} value={v.uCor || v.cor || '#000000'} data-campo="uCor" onChange={(e) => set('uCor', e.target.value)} /></label>
            </div>
          </section>
          <section className="rg-cartao"><h3>Efeitos</h3>
            <div className="dc-fonte-grade">
              <Marca rotulo="Tachado" v={v} k="tachado" set={set} /><Marca rotulo="Versalete" v={v} k="versalete" set={set} />
              <Marca rotulo="Tachado duplo" v={v} k="tachadoDuplo" set={set} /><Marca rotulo="Todas em maiúsculas" v={v} k="caps" set={set} />
              <label className="dc-marca"><input type="checkbox" checked={v.posicao === 'super'} data-campo="sup" onChange={(e) => set('sup', e.target.checked)} /> Sobrescrito</label><Marca rotulo="Oculto" v={v} k="oculto" set={set} />
              <label className="dc-marca"><input type="checkbox" checked={v.posicao === 'sub'} data-campo="sub" onChange={(e) => set('sub', e.target.checked)} /> Subscrito</label>
            </div>
          </section>
          <section className="rg-cartao"><h3>Efeitos de texto</h3>
            <div className="dc-fonte-grade">
              <Marca rotulo="Contorno" v={v} k="contorno" set={set} /><Marca rotulo="Relevo" v={v} k="relevo" set={set} />
              <Marca rotulo="Sombra" v={v} k="sombra" set={set} /><Marca rotulo="Baixo-relevo" v={v} k="baixoRelevo" set={set} />
            </div>
            <label className="campo rg-campo"><span>Sinal de ênfase</span><select value={v.enfase} data-campo="enfase" onChange={(e) => set('enfase', e.target.value)}>{dados.enfases.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          </section>
        </> : <>
          <section className="rg-cartao"><h3>Espaçamento de caracteres</h3>
            <label className="campo rg-campo"><span>Escala (%)</span><input inputMode="numeric" value={v.escala} data-campo="escala" onChange={(e) => set('escala', e.target.value)} {...parar} /></label>
            <div className="dc-fonte-grade">
              <label className="campo rg-campo"><span>Espaçamento</span><select value={espTipo} data-campo="espTipo" onChange={(e) => set('espaco', e.target.value === 'normal' ? 0 : e.target.value === 'expandido' ? Math.abs(num(v.espaco) || 1) : -Math.abs(num(v.espaco) || 1))}><option value="normal">Normal</option><option value="expandido">Expandido</option><option value="condensado">Condensado</option></select></label>
              <label className="campo rg-campo"><span>Por (pt)</span><input inputMode="decimal" value={Math.abs(num(v.espaco) || 0)} disabled={espTipo === 'normal'} data-campo="espaco" onChange={(e) => set('espaco', (espTipo === 'condensado' ? -1 : 1) * Math.abs(num(e.target.value) || 0))} {...parar} /></label>
              <label className="campo rg-campo"><span>Posição</span><select value={posTipo} data-campo="posTipo" onChange={(e) => set('elevar', e.target.value === 'normal' ? 0 : e.target.value === 'elevado' ? Math.abs(num(v.elevar) || 3) : -Math.abs(num(v.elevar) || 3))}><option value="normal">Normal</option><option value="elevado">Elevado</option><option value="rebaixado">Rebaixado</option></select></label>
              <label className="campo rg-campo"><span>Por (pt)</span><input inputMode="decimal" value={Math.abs(num(v.elevar) || 0)} disabled={posTipo === 'normal'} data-campo="elevar" onChange={(e) => set('elevar', (posTipo === 'rebaixado' ? -1 : 1) * Math.abs(num(e.target.value) || 0))} {...parar} /></label>
            </div>
            <label className="dc-marca"><input type="checkbox" checked={(num(v.kern) || 0) > 0} data-campo="kernLiga" onChange={(e) => set('kern', e.target.checked ? 12 : 0)} /> Kerning para fontes de {num(v.kern) > 0 ? v.kern : 12} pt ou mais</label>
          </section>
        </>}
        <section className="rg-cartao"><h3>Visualização</h3><div className="dc-fonte-previa" data-fonte-previa><span style={previaCss(v)}>{amostra}</span></div>
          <p className="dc-dica">{v.oculto ? 'Texto oculto: só aparece com Mostrar Tudo (¶) e não sai na impressão.' : 'A fonte e o tamanho que não existem neste aparelho aparecem com a mais parecida.'}</p></section>
        {confirmar && <section className="rg-cartao rg-alerta nivel-information" data-fonte-confirmar><h3>Definir como Padrão</h3><p className="dc-dica">O estilo Normal deste documento passa a usar esta fonte (como no Word, "Somente este documento?").</p>
          <span style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}><button type="button" className="btn sm" onClick={() => setConfirmar(false)}>Cancelar</button><button type="button" className="btn sm primary" data-fonte-padrao-ok onClick={() => aoPadrao(saida())}>Somente este documento</button></span></section>}
      </div>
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
