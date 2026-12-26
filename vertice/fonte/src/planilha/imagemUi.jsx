/* Vértice Docs v0.6.191 (etapa 0.8.7, F136): a imagem da Planilha na grade e a janela Imagem com Tamanho, Cortar, Girar,
   Moldura e Texto alternativo (como o Formato da Imagem do Documento). A prévia mostra cada mudança na hora. */
import { vistaDaImagem } from '../nucleo/figuras.js';
import { useMemo, useState } from 'react';
import { Icone, Janela } from '../ui/comum.jsx';
import { estilosDaImagem, limparAparencia, comCorte, girada, espelhada, tamanhoOriginal, MOLDURAS, CORES_MOLDURA } from './imagemAparencia.js';

/** A imagem na grade: o quadro (girado), a foto dentro (cortada e espelhada) e a moldura por cima. */
export function ImagemNaGrade({ o, w, h, z = 1 }) {
  const e = estilosDaImagem(o, w, h, z);
  return (
    <span className="pl-img-quadro" style={e.quadro}>
      <img src={vistaDaImagem(o.src)} alt={o.nome || ''} draggable={false} style={e.foto} />
      {e.moldura && <span className="pl-img-moldura" style={e.moldura} aria-hidden="true" />}
    </span>
  );
}

const pctTxt = (v) => String(Math.round((v || 0) * 1000) / 10).replace('.', ',');
const pctNum = (s) => { const n = Number(String(s).replace(',', '.')); return Number.isFinite(n) ? Math.max(0, Math.min(90, n)) / 100 : 0; };

export function JanelaImagem({ atual, aoSalvar, aoTrocar, aoExcluir, aoFechar }) {
  const [nome, setNome] = useState(atual.nome || '');
  const [ap, setAp] = useState(() => ({ w: atual.w, h: atual.h, ...limparAparencia(atual) }));
  const [corteTxt, setCorteTxt] = useState(() => { const c = atual.corte || {}; return { t: pctTxt(c.t), b: pctTxt(c.b), l: pctTxt(c.l), r: pctTxt(c.r) }; });
  const [w, setW] = useState(String(Math.round(atual.w)));
  const razao = ap.h / ap.w;
  const orig = useMemo(() => tamanhoOriginal(atual), [atual]);
  const mudaCorte = (k, v) => {
    const txt = { ...corteTxt, [k]: v };
    setCorteTxt(txt);
    const novo = comCorte({ ...atual, ...ap }, { t: pctNum(txt.t), b: pctNum(txt.b), l: pctNum(txt.l), r: pctNum(txt.r) });
    setAp((a) => ({ ...a, ...novo })); setW(String(novo.w));
  };
  const semCorte = () => { setCorteTxt({ t: '0', b: '0', l: '0', r: '0' }); const n = comCorte({ ...atual, ...ap }, null); setAp((a) => ({ ...a, ...n, corte: undefined })); setW(String(n.w)); };
  const mudaLarg = (v) => { setW(v); const n = Math.max(24, Math.min(4000, Number(v) || 0)); if (n >= 24) setAp((a) => ({ ...a, w: n, h: Math.max(24, Math.round(n * razao)) })); };
  const ok = () => { const a = limparAparencia(ap); aoSalvar({ nome: nome.trim(), w: ap.w, h: ap.h, corte: a.corte, rot: a.rot, fh: a.fh, fv: a.fv, moldura: a.moldura }); };
  const m = ap.moldura;
  const larg = m ? m.larg : 0;
  /* prévia: a imagem (girada) cabe em 196×140, com a mesma conta da grade */
  const rad = ((ap.rot || 0) * Math.PI) / 180, cs = Math.abs(Math.cos(rad)), sn = Math.abs(Math.sin(rad));
  const bw = ap.w * cs + ap.h * sn, bh = ap.w * sn + ap.h * cs;
  const k = Math.min(196 / bw, 140 / bh, 1), pw = Math.round(ap.w * k), ph = Math.round(ap.h * k);
  return (
    <Janela titulo="Imagem" icone="imagem" subtitulo="Cortar, girar e moldura" aoFechar={aoFechar} classe="pl-jimg"
      acoes={<button type="button" className="iconbtn pl-jimg-lixeira" data-im-excluir aria-label="Excluir a imagem" title="Excluir a imagem" onClick={aoExcluir}><Icone n="lixeira" /></button>}
      rodape={(
        <>
          <button type="button" className="btn sm" data-im-trocar onClick={aoTrocar}><Icone n="imagem" />Trocar imagem</button>
          <span style={{ flex: 1 }} />
          <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
          <button type="button" className="btn sm primary" data-im-ok onClick={ok}>OK</button>
        </>
      )}>
      <div className="janela-c pl-jimg-corpo">
        <div className="pl-jimg-esq">
          <div className="pl-jimg-previa" data-im-previa aria-label="Prévia da imagem">
            <span className="pl-jimg-caixa" style={{ width: Math.round(bw * k), height: Math.round(bh * k) }}>
              <span className="pl-jimg-palco" style={{ width: pw, height: ph }}><ImagemNaGrade o={{ ...atual, ...ap }} w={pw} h={ph} z={k} /></span>
            </span>
            <small>{Math.round(ap.w)} × {Math.round(ap.h)} px{ap.rot ? ` · girada ${String(ap.rot).replace('.', ',')}°` : ''}</small>
          </div>
          <section className="rg-cartao">
            <label className="rg-campo col"><span>Largura (px) · a altura acompanha</span><input type="number" min={24} max={4000} value={w} data-im-w data-foco onChange={(ev) => mudaLarg(ev.target.value)} /></label>
            <label className="rg-campo col"><span>Texto alternativo</span><input value={nome} data-im-nome maxLength={200} placeholder="o que a imagem mostra" onChange={(ev) => setNome(ev.target.value)} /></label>
          </section>
        </div>
        <div className="pl-jimg-campos">
          <section className="rg-cartao">
            <span className="pl-jimg-cab"><span className="rg-cab">Cortar (% de cada lado)</span>{ap.corte && <button type="button" className="btn sm" data-im-semcorte title={`Volta a foto inteira (${Math.round(orig.w)} × ${Math.round(orig.h)} px neste tamanho)`} onClick={semCorte}><Icone n="n:cortar" />Tirar o corte</button>}</span>
            <div className="pl-jimg-corte">
              {[['t', 'Em cima'], ['b', 'Embaixo'], ['l', 'Esquerda'], ['r', 'Direita']].map(([c, n]) => (
                <label key={c} className="rg-campo col"><span>{n}</span><input type="text" inputMode="decimal" value={corteTxt[c]} data-im-corte={c} onChange={(ev) => mudaCorte(c, ev.target.value)} /></label>
              ))}
            </div>
          </section>
          <section className="rg-cartao">
            <span className="rg-cab">Girar</span>
            <div className="pl-jimg-girar" role="group" aria-label="Girar e espelhar">
              <button type="button" className="btn sm" data-im-girar="-90" title="Girar 90° à esquerda" onClick={() => setAp((a) => ({ ...a, ...girada(a, -90) }))}><Icone n="n:gir90e" />90° à esquerda</button>
              <button type="button" className="btn sm" data-im-girar="90" title="Girar 90° à direita" onClick={() => setAp((a) => ({ ...a, ...girada(a, 90) }))}><Icone n="n:gir90d" />90° à direita</button>
              <button type="button" className="btn sm" data-im-espelhar="h" aria-pressed={!!ap.fh} title="Inverter na horizontal" onClick={() => setAp((a) => ({ ...a, ...espelhada(a, 'h') }))}><Icone n="n:invH" />Inverter na horizontal</button>
              <button type="button" className="btn sm" data-im-espelhar="v" aria-pressed={!!ap.fv} title="Inverter na vertical" onClick={() => setAp((a) => ({ ...a, ...espelhada(a, 'v') }))}><Icone n="n:invV" />Inverter na vertical</button>
            </div>
          </section>
          <section className="rg-cartao">
            <span className="rg-cab">Moldura</span>
            <div className="rg-seg pl-jimg-mold" role="group" aria-label="Espessura da moldura">
              {MOLDURAS.map(([v, n]) => <button key={n} type="button" aria-pressed={v === 0 ? !m : !!m && Math.abs(larg - v) < 0.01} data-im-moldura={v} onClick={() => setAp((a) => ({ ...a, moldura: v ? { cor: (a.moldura && a.moldura.cor) || '#000000', larg: v } : undefined }))}>{n}</button>)}
            </div>
            {m && (
              <span className="pl-jimg-cores" role="group" aria-label="Cor da moldura">
                {CORES_MOLDURA.map((c) => <button key={c} type="button" className="st-tom" aria-pressed={m.cor === c} aria-label={'Cor ' + c} data-im-cor={c} style={{ background: c, borderColor: c === '#ffffff' ? 'var(--border)' : c }} onClick={() => setAp((a) => ({ ...a, moldura: { ...a.moldura, cor: c } }))} />)}
                <input type="color" value={m.cor} aria-label="Outra cor" title="Outra cor" data-im-outra onChange={(ev) => setAp((a) => ({ ...a, moldura: { ...a.moldura, cor: ev.target.value.toLowerCase() } }))} />
              </span>
            )}
          </section>
        </div>
      </div>
    </Janela>
  );
}
