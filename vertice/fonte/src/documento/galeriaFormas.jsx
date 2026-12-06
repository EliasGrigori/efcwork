/* Vértice Docs · Documento (v0.6.134, 0.7.3d): Inserir › Formas, como a galeria do Word: os grupos (Linhas, Retângulos, Formas
   Básicas, Setas Largas, Formas de Equação, Fluxograma, Estrelas e Faixas, Textos Explicativos), cada forma desenhada pela própria
   geometria (formasPresets.js, que carrega ao abrir a galeria). Também a galeria da Caixa de Texto e a dos Estilos de Forma. */
import { useEffect, useState } from 'react';
import { caminhosDaForma } from './formasGeo.js';

import { GRUPOS_FORMAS } from './formasLista.js';
import { DIRECOES, SOMBRAS, CORES_BRILHO, TAMANHOS_BRILHO, BISEIS } from './efeitosListas.js'; /* v0.6.158 */
export { GRUPOS_FORMAS };

/* a lista, a geometria e o desenho só carregam ao abrir a galeria (o app não cresce por causa delas) */
let DADOS = null;
function useDados() {
  const [d, setD] = useState(DADOS);
  useEffect(() => { if (!d) Promise.all([import('./formasPresets.js'), import('./formasGeo.js'), import('./formasLista.js')]).then(([p, g, l]) => { DADOS = { P: p.default, caminhosDaForma: g.caminhosDaForma, GRUPOS_FORMAS: l.GRUPOS_FORMAS }; setD(DADOS); }); }, [d]);
  return d;
}
const LINHA = /^(line|straightConnector1|bentConnector3|curvedConnector3)$/;
function Mini({ prst, P, caminhosDaForma }) {
  const [g, extra] = prst.split(':');
  const def = P && P[g];
  if (!def) return <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="1" fill="none" stroke="currentColor" /></svg>;
  const linha = LINHA.test(g), w = 20, h = linha ? 16 : g === 'leftBrace' || g === 'rightBrace' || g === 'leftBracket' || g === 'rightBracket' ? 18 : 15;
  const { caminhos } = caminhosDaForma(def, linha && g === 'line' ? 18 : w, h);
  return (
    <svg viewBox={`-2 -2 ${w + 4} ${h + 4}`} width="24" height="22" aria-hidden="true">
      {extra && <defs><marker id={'gf' + prst.replace(':', '')} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10Z" fill="currentColor" /></marker></defs>}
      {caminhos.map((c, i) => <path key={i} d={c.d} fill={c.fill === 'none' || linha ? 'none' : 'var(--dc-gf-fundo, #dbe5f4)'} stroke={c.stroke ? 'currentColor' : 'none'} strokeWidth="1.1" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
        markerEnd={extra && i === caminhos.length - 1 ? `url(#gf${prst.replace(':', '')})` : undefined} markerStart={extra === 'setadupla' && i === caminhos.length - 1 ? `url(#gf${prst.replace(':', '')})` : undefined} />)}
    </svg>
  );
}

/** a galeria das formas. cmd: 'inserir.formaDoc' (Inserir › Formas) ou 'formaDoc.trocar' (Alterar Forma, sem as linhas) */
export function GaleriaFormas({ executar, fechar, bloq, cmd = 'inserir.formaDoc' }) {
  const D = useDados();
  if (!D) return <div className="dc-gf" data-galeria-formas={cmd} aria-busy="true"><span className="dc-gi-cab">Carregando as formas…</span></div>;
  const { P, caminhosDaForma, GRUPOS_FORMAS } = D;
  const grupos = cmd === 'formaDoc.trocar' ? GRUPOS_FORMAS.filter(([n]) => n !== 'Linhas') : GRUPOS_FORMAS;
  return (
    <div className="dc-gf" data-galeria-formas={cmd} role="group" aria-label="Formas">
      {grupos.map(([nome, lista]) => (
        <section key={nome} className="dc-gf-grupo">
          <span className="dc-gi-cab">{nome}</span>
          <div className="dc-gf-grade">
            {lista.map(([k, n]) => <button key={k} type="button" disabled={!!bloq} title={n} aria-label={n} data-forma-gal={k} onClick={() => { fechar(); executar(cmd + '|' + k); }}><Mini prst={k} P={P} caminhosDaForma={caminhosDaForma} /></button>)}
          </div>
        </section>
      ))}
    </div>
  );
}
export const GaleriaAlterarForma = (p) => GaleriaFormas({ ...p, cmd: 'formaDoc.trocar' });

const MINI_CAIXA = {
  simples: { background: '#fff', border: '1px solid #555' }, citacao: { background: '#FFF8E1', fontStyle: 'italic', color: '#7F6000' }, destaque: { background: '#DEEAF6', color: '#1F4E79' },
  atencao: { background: '#FFF2CC', border: '1px solid #BF9000', color: '#7F6000' }, naoConforme: { background: '#FBE4E4', border: '1px solid #C00000', color: '#C00000' },
  barraLateral: { background: '#F2F2F2', color: '#2E6E3C' }, titulo: { background: '#fff', border: '1.5px solid #2E6E3C', color: '#2E6E3C' }, nota: { color: '#595959', fontStyle: 'italic' },
};
/** Inserir › Caixa de Texto: os modelos prontos e Desenhar Caixa de Texto */
export function GaleriaCaixaTexto({ executar, fechar, bloq }) {
  const modelos = [['simples', 'Caixa de Texto Simples'], ['titulo', 'Caixa com Título'], ['destaque', 'Destaque'], ['citacao', 'Citação'], ['atencao', 'Atenção'], ['naoConforme', 'Não Conformidade'], ['barraLateral', 'Barra Lateral'], ['nota', 'Nota']];
  return (
    <div className="dc-gi" data-galeria-caixa role="group" aria-label="Caixas de texto prontas">
      <span className="dc-gi-cab">Modelos prontos</span>
      <div className="dc-gi-grade c2">
        {modelos.map(([k, n]) => <button key={k} type="button" disabled={!!bloq} title={n} aria-label={n} data-caixa-modelo={k} onClick={() => { fechar(); executar('inserir.caixaTexto|' + k); }}>
          <span className="dc-gc-mini" style={MINI_CAIXA[k]}><b /><i /><i /></span><small>{n}</small></button>)}
      </div>
    </div>
  );
}

const CORES_EST = [['dk1', '#000000', 'Preto'], ['accent1', '#4472C4', 'Azul'], ['accent2', '#ED7D31', 'Laranja'], ['accent3', '#A5A5A5', 'Cinza'], ['accent4', '#FFC000', 'Ouro'], ['accent5', '#5B9BD5', 'Azul-claro'], ['accent6', '#70AD47', 'Verde']];
/** Estilos de Forma: 7 cores do tema × cheio, só contorno e claro */
export function GaleriaEstilosForma({ executar, fechar, bloq }) {
  const clara = (h) => '#' + [1, 3, 5].map((i) => { const v = parseInt(h.slice(i, i + 2), 16); return Math.round(v + (255 - v) * 0.8).toString(16).padStart(2, '0'); }).join('');
  return (
    <div className="dc-gi" data-galeria-estilos-forma role="group" aria-label="Estilos de forma">
      {[['cheio', 'Preenchimento sólido'], ['contorno', 'Só o contorno'], ['claro', 'Efeito claro']].map(([t, nt]) => (
        <section key={t}><span className="dc-gi-cab">{nt}</span>
          <div className="dc-gi-grade c7">
            {CORES_EST.map(([k, h, n]) => <button key={k} type="button" disabled={!!bloq} title={`${nt}: ${n}`} aria-label={`${nt}: ${n}`} data-estilo-forma={k + ':' + t} onClick={() => { fechar(); executar(`formaDoc.estilo|${k}:${t}`); }}>
              <span className="dc-gef" style={t === 'cheio' ? { background: h, color: '#fff', borderColor: h } : t === 'contorno' ? { background: '#fff', color: '#000', borderColor: h } : { background: clara(h), color: '#000', borderColor: h }}>Abc</span></button>)}
          </div>
        </section>
      ))}
    </div>
  );
}

/* ---- v0.6.158 (0.7.7e): Preenchimento › Gradiente e Efeitos de Forma (Sombra, Brilho, Bisel), como as galerias do Word ---- */
const misturaHex = (hex, alvo, k) => '#' + [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(v + (alvo - v) * k).toString(16).padStart(2, '0'); }).join('');
/** Gradiente: Variações Claras e Escuras nas 9 direções, a partir da cor de agora */
export function GaleriaGradiente({ executar, fechar, bloq, valor }) {
  const base = (valor && valor.fundo && valor.fundo.cor) || '#4472C4';
  const css = (v, ang) => { const [a, b] = v === 'claro' ? [misturaHex(base, 255, 0.6), base] : [base, misturaHex(base, 0, 0.45)]; return ang == null ? `radial-gradient(circle, ${a}, ${b})` : `linear-gradient(${ang + 90}deg, ${a}, ${b})`; };
  return (
    <div className="dc-gi" data-galeria-gradiente role="group" aria-label="Gradiente">
      <button type="button" className="dc-gi-sem" disabled={!!bloq} data-gradiente="nenhum" onClick={() => { fechar(); executar('formaDoc.gradiente|nenhum'); }}>Sem Gradiente</button>
      {[['claro', 'Variações Claras'], ['escuro', 'Variações Escuras']].map(([v, nv]) => (
        <section key={v}><span className="dc-gi-cab">{nv}</span>
          <div className="dc-gi-grade c3">
            {DIRECOES.map(([k, n, ang]) => <button key={k} type="button" disabled={!!bloq} title={n} aria-label={`${nv}: ${n}`} data-gradiente={v + ':' + k} onClick={() => { fechar(); executar(`formaDoc.gradiente|${v}:${k}`); }}>
              <span className="dc-gef dc-ggr" style={{ background: css(v, ang) }} /></button>)}
          </div>
        </section>
      ))}
    </div>
  );
}
/** Efeitos de Forma: Sombra (Externa e Interna), Brilho (cores × tamanhos) e Bisel, numa galeria com três partes */
export function GaleriaEfeitosForma({ executar, fechar, bloq, valor }) {
  const [parte, setParte] = useState('sombra');
  const k = (valor && valor.efeitosK) || {}, base = (valor && valor.fundo && valor.fundo.cor) || '#4472C4';
  const item = (cmd, v, nome, estilo, on, extra = null) => <button key={v} type="button" disabled={!!bloq} title={nome} aria-label={nome} className={on ? 'on' : undefined} aria-pressed={on} data-efeito={cmd + ':' + v} onClick={() => { fechar(); executar(`formaDoc.${cmd}|${v}`); }}><span className="dc-gef dc-gefx" style={estilo}>{extra}</span></button>;
  const sombra = ([kk, n, tipo, dist, dir, blur]) => { const dx = Math.cos(dir * Math.PI / 180) * dist, dy = Math.sin(dir * Math.PI / 180) * dist; return item('sombra', kk, n, { background: base, boxShadow: `${tipo === 'int' ? 'inset ' : ''}${dx.toFixed(1)}px ${dy.toFixed(1)}px ${blur}px rgba(0,0,0,${tipo === 'int' ? 0.55 : 0.45})` }, k.sombra === kk); };
  return (
    <div className="dc-gi" data-galeria-efeitos-forma role="group" aria-label="Efeitos de forma">
      <div className="rg-seg" role="tablist" aria-label="Efeito">{[['sombra', 'Sombra'], ['brilho', 'Brilho'], ['bisel', 'Bisel']].map(([p, n]) => <button key={p} type="button" role="tab" aria-selected={parte === p} aria-pressed={parte === p} data-parte-efeito={p} onClick={() => setParte(p)}>{n}</button>)}</div>
      {parte === 'sombra' && <>
        <button type="button" className="dc-gi-sem" disabled={!!bloq} data-efeito="sombra:nenhuma" onClick={() => { fechar(); executar('formaDoc.sombra|nenhuma'); }}>Sem Sombra</button>
        <span className="dc-gi-cab">Externa</span><div className="dc-gi-grade c3">{SOMBRAS.filter((s) => s[2] === 'ext').map(sombra)}</div>
        <span className="dc-gi-cab">Interna</span><div className="dc-gi-grade c3">{SOMBRAS.filter((s) => s[2] === 'int').map(sombra)}</div>
      </>}
      {parte === 'brilho' && <>
        <button type="button" className="dc-gi-sem" disabled={!!bloq} data-efeito="brilho:nenhum" onClick={() => { fechar(); executar('formaDoc.brilho|nenhum'); }}>Sem Brilho</button>
        <span className="dc-gi-cab">Variações de Brilho</span>
        <div className="dc-gi-grade c6">{TAMANHOS_BRILHO.flatMap((pt) => CORES_BRILHO.map(([c, nc]) => item('brilho', `${c}:${pt}`, `Brilho: ${pt} pt; ${nc}`, { background: base, boxShadow: `0 0 ${Math.round(pt * 0.9)}px ${Math.round(pt * 0.35)}px #${c}99` }, k.brilho === `${c}:${pt}`)))}</div>
      </>}
      {parte === 'bisel' && <>
        <button type="button" className="dc-gi-sem" disabled={!!bloq} data-efeito="bisel:nenhum" onClick={() => { fechar(); executar('formaDoc.bisel|nenhum'); }}>Sem Bisel</button>
        <span className="dc-gi-cab">Bisel</span>
        <div className="dc-gi-grade c4">{BISEIS.map(([kk, n], i) => item('bisel', kk, n, { background: `radial-gradient(circle at ${30 + (i % 4) * 5}% 28%, ${misturaHex(base, 255, 0.55)}, ${base} ${45 + (i % 3) * 10}%, ${misturaHex(base, 0, 0.35)})`, boxShadow: 'inset 1px 1px 1px rgba(255,255,255,.6), inset -1px -1px 2px rgba(0,0,0,.35)' }, k.bisel === kk))}</div>
      </>}
    </div>
  );
}

