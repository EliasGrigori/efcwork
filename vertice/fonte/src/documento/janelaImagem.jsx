/* Vértice Docs · Documento (v0.6.131, 0.7.3a): a janela Texto Alternativo da imagem, como o painel do Word
   (a descrição para quem usa leitor de tela, ou "decorativa"). Carrega só quando abre. */
import { useEffect, useState } from 'react';
import { Janela, Icone } from '../ui/comum.jsx';

/** dados: { descr, decorativa } */
export function JanelaTextoAlt({ dados, aoOk, aoFechar }) {
  const [descr, setDescr] = useState((dados && dados.descr) || '');
  const [decorativa, setDecorativa] = useState(!!(dados && dados.decorativa));
  const ok = () => aoOk(JSON.stringify({ descr: descr.trim(), decorativa }));
  return (
    <Janela titulo="Texto Alternativo" icone="n:textoAlt" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-alt>
        <section className="rg-cartao">
          <p className="dc-nota">Descreva a imagem para quem não pode vê-la, em uma ou duas frases.</p>
          <textarea rows={4} maxLength={1000} value={descr} disabled={decorativa} autoFocus aria-label="Texto alternativo" onChange={(e) => setDescr(e.target.value)} />
          <label className="dc-marcar"><input type="checkbox" checked={decorativa} data-campo="decorativa" onChange={(e) => setDecorativa(e.target.checked)} /><span>Marcar como decorativa</span></label>
        </section>
      </div>
    </Janela>
  );
}

/* ---- v0.6.133 (0.7.3c): Layout (Mais Opções de Layout, como no Word: Posição, Quebra de Texto, Tamanho) e Compactar Imagens ---- */
const CM = 72 / 2.54;
const cm = (pt) => String(Math.round((pt / CM) * 100) / 100).replace('.', ',');
const pt = (s) => Number(String(s).replace(',', '.')) * CM;
const QUEBRAS = [['inline', 'Alinhado com o Texto'], ['quadrado', 'Quadrado'], ['comprimido', 'Comprimido'], ['atraves', 'Através'], ['superior', 'Superior e Inferior'], ['atras', 'Atrás do Texto'], ['frente', 'Na Frente do Texto']];
const REL_H = [['column', 'Coluna'], ['margin', 'Margem'], ['page', 'Página'], ['character', 'Caractere']];
const REL_V = [['paragraph', 'Parágrafo'], ['margin', 'Margem'], ['page', 'Página'], ['line', 'Linha']];
const ALIN_H = [['left', 'Esquerda'], ['center', 'Centralizado'], ['right', 'Direita']];
const ALIN_V = [['top', 'Superior'], ['center', 'Centralizado'], ['bottom', 'Inferior']];

function Eixo({ titulo, e, setE, rels, alins, rotuloOff }) {
  const porAlin = !!e.alin;
  const relsAlin = rels.filter(([k]) => k !== 'character' && k !== 'paragraph' && k !== 'line');
  return (
    <fieldset className="dc-layout-eixo" data-eixo={titulo}>
      <legend>{titulo}</legend>
      <label className="dc-marcar"><input type="radio" checked={porAlin} onChange={() => setE({ ...e, alin: alins[0][0], de: relsAlin.some(([k]) => k === e.de) ? e.de : 'margin' })} /><span>Alinhamento</span></label>
      <div className="dc-layout-lin">
        <select disabled={!porAlin} value={e.alin || alins[0][0]} data-campo={titulo + '-alin'} aria-label={'Alinhamento ' + titulo} onChange={(ev) => setE({ ...e, alin: ev.target.value })}>{alins.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
        <span>relativo a</span>
        <select disabled={!porAlin} value={porAlin ? e.de : 'margin'} aria-label={'Relativo a ' + titulo} onChange={(ev) => setE({ ...e, de: ev.target.value })}>{relsAlin.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
      </div>
      <label className="dc-marcar"><input type="radio" checked={!porAlin} onChange={() => setE({ ...e, alin: null, off: e.off || 0 })} /><span>Posição absoluta</span></label>
      <div className="dc-layout-lin">
        <input type="text" inputMode="decimal" disabled={porAlin} value={cm(e.off || 0)} data-campo={titulo + '-off'} aria-label={'Posição ' + titulo + ' em cm'} onChange={(ev) => setE({ ...e, off: pt(ev.target.value) || 0 })} /><span>cm {rotuloOff}</span>
        <select disabled={porAlin} value={e.de} aria-label={'Posição relativa a ' + titulo} onChange={(ev) => setE({ ...e, de: ev.target.value })}>{rels.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
      </div>
    </fieldset>
  );
}

/** dados: { quebra, H, V, dist: {t,b,l,r} (pt), w, h (pt), rot (graus), x } */
export function JanelaLayoutImagem({ dados, aoOk, aoFechar }) {
  const [aba, setAba] = useState('posicao');
  const [quebra, setQuebra] = useState(dados.quebra);
  const [H, setH] = useState(dados.H);
  const [V, setV] = useState(dados.V);
  const [dist, setDist] = useState(dados.dist);
  const [tam, setTam] = useState({ w: cm(dados.w), h: cm(dados.h), trava: true });
  const [rot, setRot] = useState(String(Math.round(dados.rot * 10) / 10).replace('.', ','));
  const flut = quebra !== 'inline';
  const mudaTam = (eixo, v) => {
    if (!tam.trava) return setTam({ ...tam, [eixo]: v });
    const n = pt(v);
    if (!(n > 0)) return setTam({ ...tam, [eixo]: v });
    const k = n / (eixo === 'w' ? dados.w : dados.h);
    setTam({ ...tam, w: eixo === 'w' ? v : cm(dados.w * k), h: eixo === 'h' ? v : cm(dados.h * k) });
  };
  const ok = () => aoOk(JSON.stringify({ quebra, H: flut ? H : null, V: flut ? V : null, dist: flut ? dist : null, w: pt(tam.w) || dados.w, h: pt(tam.h) || dados.h, rot: Number(String(rot).replace(',', '.')) || 0 }));
  const campoDist = (k, nome) => <label className="campo rg-campo" key={k}><span>{nome}</span><input type="text" inputMode="decimal" disabled={!flut || quebra === 'atras' || quebra === 'frente'} value={cm(dist[k])} data-campo={'dist-' + k} onChange={(e) => setDist({ ...dist, [k]: pt(e.target.value) || 0 })} /></label>;
  return (
    <Janela titulo="Layout" icone="n:posicaoObj" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-layout>
        <div className="dc-seg" role="tablist" aria-label="Partes do layout">
          {[['posicao', 'Posição'], ['quebra', 'Quebra de Texto'], ['tamanho', 'Tamanho']].map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={aba === k} className={'btn sm' + (aba === k ? ' on' : '')} data-aba={k} onClick={() => setAba(k)}>{n}</button>)}
        </div>
        {aba === 'posicao' && (flut ? <section className="rg-cartao">
          <Eixo titulo="Horizontal" e={H} setE={setH} rels={REL_H} alins={ALIN_H} rotuloOff="à direita de" />
          <Eixo titulo="Vertical" e={V} setE={setV} rels={REL_V} alins={ALIN_V} rotuloOff="abaixo de" />
        </section> : <p className="dc-nota">A imagem está alinhada com o texto: escolha outra quebra de texto para mudar a posição.</p>)}
        {aba === 'quebra' && <section className="rg-cartao">
          <div className="dc-layout-quebras" role="radiogroup" aria-label="Quebra de texto">
            {QUEBRAS.map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={quebra === k} className={quebra === k ? 'on' : undefined} data-quebra={k} onClick={() => setQuebra(k)}><Icone n={'n:' + { inline: 'qbInline', quadrado: 'qbQuadrado', comprimido: 'qbComprimido', atraves: 'qbAtraves', superior: 'qbSuperior', atras: 'qbAtras', frente: 'qbFrente' }[k]} /><span>{n}</span></button>)}
          </div>
          <div className="dc-layout-dist"><span className="dc-nota">Distância do texto (cm)</span>{campoDist('t', 'Superior')}{campoDist('b', 'Inferior')}{campoDist('l', 'Esquerda')}{campoDist('r', 'Direita')}</div>
        </section>}
        {aba === 'tamanho' && <section className="rg-cartao dc-layout-tam">
          <label className="campo rg-campo"><span>Altura (cm)</span><input type="text" inputMode="decimal" value={tam.h} data-campo="altura" onChange={(e) => mudaTam('h', e.target.value)} /></label>
          <label className="campo rg-campo"><span>Largura (cm)</span><input type="text" inputMode="decimal" value={tam.w} data-campo="largura" onChange={(e) => mudaTam('w', e.target.value)} /></label>
          <label className="dc-marcar"><input type="checkbox" checked={tam.trava} onChange={(e) => setTam({ ...tam, trava: e.target.checked })} /><span>Bloquear proporção</span></label>
          <label className="campo rg-campo"><span>Rotação (graus)</span><input type="text" inputMode="decimal" value={rot} data-campo="rotacao" onChange={(e) => setRot(e.target.value)} /></label>
        </section>}
      </div>
    </Janela>
  );
}

/** Compactar Imagens: só esta ou todas, apagar as áreas cortadas e a resolução; mostra quanto o documento diminui */
const RESOLUCOES = [[0, 'Manter a resolução original'], [220, 'Alta (220 ppp): melhor para imprimir'], [150, 'Média (150 ppp): boa para a maioria'], [96, 'Baixa (96 ppp): tela e e-mail, arquivo menor']];
export function JanelaCompactar({ simular, aoOk, aoFechar }) {
  const [so, setSo] = useState(true);
  const [cortadas, setCortadas] = useState(true);
  const [ppp, setPpp] = useState(150);
  const [conta, setConta] = useState(null);
  const opc = { todas: !so, cortadas, ppp };
  useEffect(() => {
    let vivo = true;
    setConta(null);
    simular(JSON.stringify(opc)).then((r) => { if (vivo) setConta(r); }).catch(() => { if (vivo) setConta({ antes: 0, depois: 0 }); });
    return () => { vivo = false; };
  }, [so, cortadas, ppp]); // eslint-disable-line react-hooks/exhaustive-deps
  const kb = (b) => (b >= 1024 * 1024 ? String(Math.round(b / 104857.6) / 10).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
  return (
    <Janela titulo="Compactar Imagens" icone="n:compactar" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={() => aoOk(JSON.stringify(opc))}>OK</button></>}>
      <div className="janela-c" data-janela-compactar>
        <section className="rg-cartao">
          <label className="dc-marcar"><input type="checkbox" checked={so} data-campo="so" onChange={(e) => setSo(e.target.checked)} /><span>Aplicar somente a esta imagem</span></label>
          <label className="dc-marcar"><input type="checkbox" checked={cortadas} data-campo="cortadas" onChange={(e) => setCortadas(e.target.checked)} /><span>Excluir áreas cortadas das imagens</span></label>
        </section>
        <section className="rg-cartao" role="radiogroup" aria-label="Resolução">
          <span className="dc-gi-cab">Resolução</span>
          {RESOLUCOES.map(([k, n]) => <label key={k} className="dc-marcar"><input type="radio" name="ppp" checked={ppp === k} data-ppp={k} onChange={() => setPpp(k)} /><span>{n}</span></label>)}
        </section>
        <p className="dc-nota" data-conta aria-live="polite">{!conta ? 'Calculando…' : conta.antes ? `As imagens passam de ${kb(conta.antes)} para ${kb(conta.depois)}.` : 'As imagens já estão do tamanho certo para essa resolução.'}</p>
      </div>
    </Janela>
  );
}

/** v0.6.134 (0.7.3d): Formatar Forma (o painel do Word numa janela): Preenchimento e Linha, e Caixa de Texto.
    dados: { fundo, alfa, linha: { cor, w, traco } | null, ancora, vert, ins: {l,t,r,b} (pt), texto, linhaSo } */
export function JanelaFormatarForma({ dados, aoOk, aoFechar }) {
  const [aba, setAba] = useState('preenchimento');
  const [semFundo, setSemFundo] = useState(!dados.fundo);
  const [fundo, setFundo] = useState(dados.fundo || '#4472C4');
  const [transp, setTransp] = useState(Math.round((1 - (dados.alfa == null ? 1 : dados.alfa)) * 100));
  const [grad, setGrad] = useState(dados.grad ? { on: true, tipo: dados.grad.tipo, ang: Math.round(dados.grad.ang), c2: dados.grad.cores[1] } : { on: false, tipo: 'linear', ang: 90, c2: '#1F3864' }); /* v0.6.158: Gradiente */
  const [semLinha, setSemLinha] = useState(!dados.linha);
  const [linha, setLinha] = useState(dados.linha || { cor: '#000000', w: 0.75, traco: 'solid' });
  const [ancora, setAncora] = useState(dados.ancora || 't');
  const [vert, setVert] = useState(dados.vert || 'horz');
  const [ins, setIns] = useState(dados.ins || { l: 7.2, t: 3.6, r: 7.2, b: 3.6 });
  const ok = () => aoOk(JSON.stringify({ ...(dados.linhaSo ? {} : { fundo: semFundo ? '' : fundo, alfa: 1 - transp / 100, ...(!semFundo && grad.on ? { grad: { tipo: grad.tipo, ang: Number(grad.ang) || 0, cores: [fundo, grad.c2] } } : {}) }), linha: semLinha ? { cor: '' } : { cor: linha.cor, w: Number(String(linha.w).replace(',', '.')) || 0.75, traco: linha.traco }, ...(dados.linhaSo ? {} : { ancora, vert, ins }) }));
  const campoIns = (k, nome) => <label className="campo rg-campo" key={k}><span>{nome}</span><input type="text" inputMode="decimal" value={cm(ins[k])} data-campo={'ins-' + k} onChange={(e) => setIns({ ...ins, [k]: pt(e.target.value) || 0 })} /></label>;
  return (
    <Janela titulo="Formatar Forma" icone="n:painelForma" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-forma>
        {!dados.linhaSo && <div className="dc-seg" role="tablist" aria-label="Partes da forma" style={{ gridTemplateColumns: '1fr 1fr' }}>
          {[['preenchimento', 'Preenchimento e Linha'], ['texto', 'Caixa de Texto']].map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={aba === k} className={'btn sm' + (aba === k ? ' on' : '')} data-aba={k} onClick={() => setAba(k)}>{n}</button>)}
        </div>}
        {aba === 'preenchimento' && <>
          {!dados.linhaSo && <section className="rg-cartao dc-forma-campos">
            <span className="dc-gi-cab">Preenchimento</span>
            <label className="dc-marcar"><input type="checkbox" checked={semFundo} data-campo="sem-fundo" onChange={(e) => setSemFundo(e.target.checked)} /><span>Sem preenchimento</span></label>
            <label className="campo rg-campo"><span>Tipo</span><select disabled={semFundo} value={grad.on ? 'gradiente' : 'solido'} data-campo="tipo-fundo" onChange={(e) => setGrad({ ...grad, on: e.target.value === 'gradiente' })}><option value="solido">Sólido</option><option value="gradiente">Gradiente</option></select></label>
            <label className="campo rg-campo"><span>{grad.on ? 'Cor 1' : 'Cor'}</span><input type="color" disabled={semFundo} value={fundo} data-campo="fundo" onChange={(e) => setFundo(e.target.value)} /></label>
            {grad.on && !semFundo && <>
              <label className="campo rg-campo"><span>Cor 2</span><input type="color" value={grad.c2} data-campo="grad-c2" onChange={(e) => setGrad({ ...grad, c2: e.target.value })} /></label>
              <label className="campo rg-campo"><span>Jeito</span><select value={grad.tipo} data-campo="grad-tipo" onChange={(e) => setGrad({ ...grad, tipo: e.target.value })}><option value="linear">Linear</option><option value="radial">Radial (do centro)</option></select></label>
              {grad.tipo === 'linear' && <label className="campo rg-campo"><span>Ângulo (°)</span><input type="text" inputMode="numeric" value={grad.ang} data-campo="grad-ang" onChange={(e) => setGrad({ ...grad, ang: e.target.value.replace(/[^\d]/g, '').slice(0, 3) })} /></label>}
              <span className="dc-ggr-previa" data-previa-gradiente style={{ background: grad.tipo === 'radial' ? `radial-gradient(circle, ${fundo}, ${grad.c2})` : `linear-gradient(${(Number(grad.ang) || 0) + 90}deg, ${fundo}, ${grad.c2})` }} />
            </>}
            <label className="campo rg-campo"><span>Transparência</span><span className="dc-transp"><input type="range" min="0" max="100" disabled={semFundo || grad.on} value={transp} data-campo="transp" onChange={(e) => setTransp(Number(e.target.value))} /><b>{transp}%</b></span></label>
          </section>}
          <section className="rg-cartao dc-forma-campos">
            <span className="dc-gi-cab">Linha</span>
            <label className="dc-marcar"><input type="checkbox" checked={semLinha} data-campo="sem-linha" onChange={(e) => setSemLinha(e.target.checked)} /><span>Sem linha</span></label>
            <label className="campo rg-campo"><span>Cor</span><input type="color" disabled={semLinha} value={linha.cor} data-campo="linha-cor" onChange={(e) => setLinha({ ...linha, cor: e.target.value })} /></label>
            <label className="campo rg-campo"><span>Espessura (pt)</span><input type="text" inputMode="decimal" disabled={semLinha} value={String(linha.w).replace('.', ',')} data-campo="linha-w" onChange={(e) => setLinha({ ...linha, w: e.target.value })} /></label>
            <label className="campo rg-campo"><span>Traço</span><select disabled={semLinha} value={linha.traco === 'sysDash' || linha.traco === 'lgDash' ? 'dash' : linha.traco} data-campo="linha-traco" onChange={(e) => setLinha({ ...linha, traco: e.target.value })}>{[['solid', 'Contínuo'], ['dash', 'Tracejado'], ['sysDot', 'Pontilhado'], ['dashDot', 'Traço e ponto']].map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          </section>
        </>}
        {aba === 'texto' && <section className="rg-cartao dc-forma-campos">
          <label className="campo rg-campo"><span>Alinhamento vertical</span><select value={ancora} data-campo="ancora" onChange={(e) => setAncora(e.target.value)}><option value="t">Em cima</option><option value="ctr">No meio</option><option value="b">Embaixo</option></select></label>
          <label className="campo rg-campo"><span>Direção do texto</span><select value={vert} data-campo="vert" onChange={(e) => setVert(e.target.value)}><option value="horz">Horizontal</option><option value="vert">Girar 90°</option><option value="vert270">Girar 270°</option></select></label>
          <div className="dc-layout-dist"><span className="dc-gi-cab">Margens internas (cm)</span>{campoIns('l', 'Esquerda')}{campoIns('r', 'Direita')}{campoIns('t', 'Superior')}{campoIns('b', 'Inferior')}</div>
        </section>}
      </div>
    </Janela>
  );
}
