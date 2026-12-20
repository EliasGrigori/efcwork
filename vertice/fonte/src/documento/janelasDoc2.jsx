/* Vértice Docs · Documento (v0.6.108, 5ª parte da v0.7.0): as janelas Parágrafo, Configurar Página e Definir valor da numeração,
   com os mesmos campos do Word em português (cm para recuo e margem, pt para espaçamento). Só o que a pessoa mudou é gravado. */
import { useEffect, useRef, useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { PAPEIS_DOC } from './listasDoc.js';

const CM = 72 / 2.54;
const TW_CM = 1440 / 2.54;
const fmt = (n, casas = 2) => (Math.round(n * 10 ** casas) / 10 ** casas).toString().replace('.', ',');
const num = (t) => { const n = Number(String(t).replace(',', '.').replace(/[^\d.-]/g, '')); return String(t).trim() !== '' && Number.isFinite(n) ? n : null; };

function Numero({ rotulo, valor, setValor, unidade, dado, min, desligado }) {
  return (
    <label className="campo rg-campo dc-num">
      <span>{rotulo}</span>
      <span className="dc-num-c">
        <input type="text" inputMode="decimal" value={valor} data-campo={dado} disabled={desligado} onChange={(e) => setValor(e.target.value)}
          onBlur={() => { const n = num(valor); if (n != null && min != null && n < min) setValor(fmt(min)); }} />
        <small>{unidade}</small>
      </span>
    </label>
  );
}
const Escolha = ({ rotulo, valor, setValor, opcoes, dado }) => (
  <label className="campo rg-campo"><span>{rotulo}</span>
    <select value={valor} data-campo={dado} onChange={(e) => setValor(e.target.value)}>{opcoes.map(([v, n]) => <option key={v} value={v}>{n}</option>)}</select>
  </label>
);
const Marca = ({ rotulo, valor, setValor, dado }) => (
  <label className="dc-marca"><input type="checkbox" checked={valor} data-campo={dado} onChange={(e) => setValor(e.target.checked)} /> {rotulo}</label>
);
const Rodape = ({ aoFechar, ok, rotuloOk = 'OK' }) => (
  <>
    <span style={{ flex: 1 }} />
    <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
    <button type="button" className="btn sm primary" data-janela-ok onClick={ok}>{rotuloOk}</button>
  </>
);

/* v0.6.211 (0.8.14b): a Visualização da janela Parágrafo, como no Word: o parágrafo de antes e o de depois em cinza-claro e o
   parágrafo com o recuo, o alinhamento e o espaçamento escolhidos em cinza-escuro (a folha de 16 cm de texto vira a caixa) */
export function PreviaParagrafo({ v }) {
  const n = (x) => num(x) || 0, larg = 16, pct = (cm) => Math.max(0, Math.min(45, (cm / larg) * 100));
  const esq = pct(n(v.esq)), dir = pct(n(v.dir)), prim = v.especial === 'primeira' ? pct(n(v.por)) : v.especial === 'deslocamento' ? -pct(n(v.por)) : 0;
  const passo = v.entre === '1,5' ? 1.5 : v.entre === 'duplo' ? 2 : v.entre === 'multiplos' ? Math.max(0.6, Math.min(3, n(v.em) || 1)) : v.entre === 'exatamente' || v.entre === 'pelomenos' ? Math.max(0.6, Math.min(3, (n(v.em) || 12) / 12)) : 1;
  const alin = v.alin === 'center' ? 'center' : v.alin === 'right' ? 'flex-end' : 'flex-start', just = v.alin === 'both' || v.alin === 'distribute';
  const tamanhos = [100, 96, 98, 93, 62];
  const linha = (w, i) => {
    const ini = i === 0 ? Math.max(0, esq + prim) : esq, cheia = just && i < tamanhos.length - 1 ? 100 : w, util = 100 - ini - dir;
    return <i key={i} className="dc-pp-l at" data-pp-linha={i} style={{ marginLeft: alin === 'flex-start' ? ini + '%' : 0, marginRight: alin === 'flex-end' ? dir + '%' : 0, width: ((cheia * util) / 100) + '%', marginTop: i ? (passo - 1) * 6 + 'px' : 0, alignSelf: alin }} />;
  };
  return (
    <div className="dc-pp" data-previa-paragrafo aria-label="Visualização do parágrafo" role="img">
      {[100, 100, 70].map((w, i) => <i key={'a' + i} className="dc-pp-l" style={{ width: w + '%' }} />)}
      <span style={{ height: Math.min(12, n(v.antes) * 0.4) }} />
      {tamanhos.map(linha)}
      <span style={{ height: Math.min(12, n(v.depois) * 0.4) }} />
      {[100, 100, 55].map((w, i) => <i key={'d' + i} className="dc-pp-l" style={{ width: w + '%' }} />)}
    </div>
  );
}

/** Parágrafo (Página Inicial › Parágrafo e Layout › Parágrafo, na setinha do canto) */
export function JanelaParagrafo({ par, aoOk, aoFechar, aoTabs, aoPadrao }) { /* v0.6.155: as duas abas do Word e o botão Tabulação */
  const ent0 = !par.linha ? 'multiplos' : par.linha.tipo === 'exata' ? 'exatamente' : par.linha.tipo === 'minima' ? 'pelomenos'
    : Math.abs(par.linha.mult - 1) < 0.01 ? 'simples' : Math.abs(par.linha.mult - 1.5) < 0.01 ? '1,5' : Math.abs(par.linha.mult - 2) < 0.01 ? 'duplo' : 'multiplos';
  const em0 = !par.linha ? '1' : par.linha.tipo === 'auto' ? fmt(par.linha.mult) : fmt(par.linha.pt, 1);
  const esp0 = (par.primeira || 0) > 0 ? 'primeira' : (par.primeira || 0) < 0 ? 'deslocamento' : 'nenhum';
  const ini = {
    alin: { both: 'both', center: 'center', right: 'right', end: 'right' }[par.alin] || 'left',
    esq: fmt((par.esq || 0) / CM), dir: fmt((par.dir || 0) / CM), especial: esp0, por: fmt(Math.abs(par.primeira || 0) / CM),
    antes: fmt(par.antes || 0, 1), depois: fmt(par.depois || 0, 1), entre: ent0, em: em0,
    contextual: !!par.contextual, viuvas: par.viuvas !== false, manterProx: !!par.manterProx, manterLinhas: !!par.manterLinhas, quebraAntes: !!par.quebraAntes,
    nivelTopico: String(par.nivelTopico ?? 9), espelhar: !!par.espelhar, rtl: !!par.rtl, semNumLinha: !!par.semNumLinha, semHifen: !!par.semHifen,
    recolhido: !!par.recolhido, ajusteApertado: par.ajusteApertado || '', /* v0.6.211 */
  };
  if (par.alin === 'distribute') ini.alin = 'distribute';
  const [aba, setAba] = useState('recuos');
  const [v, setV] = useState(ini), [confirmar, setConfirmar] = useState(false);
  const muda = (k) => (x) => setV((o) => ({ ...o, [k]: x }));
  const mudou = () => {
    const m = {};
    if (v.alin !== ini.alin) m.alin = v.alin;
    for (const k of ['esq', 'dir', 'antes', 'depois']) if (v[k] !== ini[k] && num(v[k]) != null) m[k] = num(v[k]);
    if (v.especial !== ini.especial || v.por !== ini.por) { m.especial = v.especial; m.por = num(v.por) || 0; }
    if (v.entre !== ini.entre || v.em !== ini.em) { m.entre = v.entre; m.em = num(v.em) || 1; }
    for (const k of ['contextual', 'viuvas', 'manterProx', 'manterLinhas', 'quebraAntes', 'espelhar', 'rtl', 'semNumLinha', 'semHifen']) if (v[k] !== ini[k]) m[k] = v[k];
    if (v.nivelTopico !== ini.nivelTopico) m.nivelTopico = Number(v.nivelTopico);
    if (v.recolhido !== ini.recolhido) m.recolhido = v.recolhido; if (v.ajusteApertado !== ini.ajusteApertado) m.ajusteApertado = v.ajusteApertado;
    return m;
  };
  const ok = () => aoOk(mudou());
  /* Definir como Padrão: tudo o que a janela mostra vai para o estilo Normal (como no Word) */
  const tudo = () => ({ ...mudou(), alin: v.alin, esq: num(v.esq) || 0, dir: num(v.dir) || 0, especial: v.especial, por: num(v.por) || 0, antes: num(v.antes) || 0, depois: num(v.depois) || 0, entre: v.entre, em: num(v.em) || 1, contextual: v.contextual });
  const usaEm = v.entre === 'multiplos' || v.entre === 'exatamente' || v.entre === 'pelomenos';
  return (
    <Janela titulo="Parágrafo" icone="aesq" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-par" rodape={<>{aoTabs && <button type="button" className="btn sm" data-paragrafo-tabs onClick={aoTabs}>Tabulação…</button>}{aoPadrao && <button type="button" className="btn sm" data-paragrafo-padrao onClick={() => setConfirmar(true)}>Definir como Padrão</button>}<Rodape aoFechar={aoFechar} ok={ok} /></>}>
      <div className="janela-c" data-janela-paragrafo>
        <div className="rg-seg" role="tablist" aria-label="Abas da janela Parágrafo">
          <button type="button" role="tab" className={'btn sm' + (aba === 'recuos' ? ' on' : '')} aria-pressed={aba === 'recuos'} data-aba-paragrafo="recuos" onClick={() => setAba('recuos')}>Recuos e espaçamento</button>
          <button type="button" role="tab" className={'btn sm' + (aba === 'quebras' ? ' on' : '')} aria-pressed={aba === 'quebras'} data-aba-paragrafo="quebras" onClick={() => setAba('quebras')}>Quebras de linha e de página</button>
        </div>
        {aba === 'recuos' ? <>
        <section className="rg-cartao"><h3>Geral</h3>
          <div className="dc-grade">
            <Escolha rotulo="Alinhamento" valor={v.alin} setValor={muda('alin')} dado="alin" opcoes={[['left', 'Esquerda'], ['center', 'Centralizado'], ['right', 'Direita'], ['both', 'Justificado'], ['distribute', 'Distribuído']]} />
            <Escolha rotulo="Nível do tópico" valor={v.nivelTopico} setValor={muda('nivelTopico')} dado="nivelTopico" opcoes={[['9', 'Corpo de Texto'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((n) => [String(n), 'Nível ' + (n + 1)])]} />
            <Escolha rotulo="Direção" valor={v.rtl ? 'rtl' : 'ltr'} setValor={(x) => muda('rtl')(x === 'rtl')} dado="direcao" opcoes={[['ltr', 'Da esquerda para a direita'], ['rtl', 'Da direita para a esquerda']]} />
            <label className="dc-marca"><input type="checkbox" checked={v.recolhido && v.nivelTopico !== '9'} disabled={v.nivelTopico === '9'} data-campo="recolhido" onChange={(e) => muda('recolhido')(e.target.checked)} /> Recolhido por padrão</label>
          </div>
        </section>
        <section className="rg-cartao"><h3>Recuo</h3>
          <div className="dc-grade">
            <Numero rotulo="Esquerda" valor={v.esq} setValor={muda('esq')} unidade="cm" dado="esq" />
            <Numero rotulo="Direita" valor={v.dir} setValor={muda('dir')} unidade="cm" dado="dir" />
            <Escolha rotulo="Especial" valor={v.especial} setValor={muda('especial')} dado="especial" opcoes={[['nenhum', '(nenhum)'], ['primeira', 'Primeira linha'], ['deslocamento', 'Deslocamento']]} />
            <Numero rotulo="Em" valor={v.especial === 'nenhum' ? '' : v.por} setValor={muda('por')} unidade="cm" dado="por" min={0} desligado={v.especial === 'nenhum'} /> {/* v0.6.211: o Em fica sempre ao lado do Especial (apagado sem Especial), como no Word */}
          </div>
          <Marca rotulo="Espelhar recuos (interno e externo, para frente e verso)" valor={v.espelhar} setValor={muda('espelhar')} dado="espelhar" />
        </section>
        <section className="rg-cartao"><h3>Espaçamento</h3>
          <div className="dc-grade">
            <Numero rotulo="Antes" valor={v.antes} setValor={muda('antes')} unidade="pt" dado="antes" min={0} />
            <Numero rotulo="Depois" valor={v.depois} setValor={muda('depois')} unidade="pt" dado="depois" min={0} />
            <Escolha rotulo="Entre linhas" valor={v.entre} setValor={muda('entre')} dado="entre" opcoes={[['simples', 'Simples'], ['1,5', '1,5 linha'], ['duplo', 'Duplo'], ['pelomenos', 'Pelo menos'], ['exatamente', 'Exatamente'], ['multiplos', 'Múltiplos']]} />
            {usaEm && <Numero rotulo="Em" valor={v.em} setValor={muda('em')} unidade={v.entre === 'multiplos' ? '' : 'pt'} dado="em" min={0} />}
          </div>
          <Marca rotulo="Não adicionar espaço entre parágrafos do mesmo estilo" valor={v.contextual} setValor={muda('contextual')} dado="contextual" />
        </section>
        <section className="rg-cartao"><span className="rg-cab">VISUALIZAÇÃO</span><PreviaParagrafo v={v} /></section>
        </> : <>
        <section className="rg-cartao"><h3>Paginação</h3>
          <Marca rotulo="Controle de linhas órfãs/viúvas" valor={v.viuvas} setValor={muda('viuvas')} dado="viuvas" />
          <Marca rotulo="Manter com o próximo" valor={v.manterProx} setValor={muda('manterProx')} dado="manterProx" />
          <Marca rotulo="Manter linhas juntas" valor={v.manterLinhas} setValor={muda('manterLinhas')} dado="manterLinhas" />
          <Marca rotulo="Quebra de página antes" valor={v.quebraAntes} setValor={muda('quebraAntes')} dado="quebraAntes" />
        </section>
        <section className="rg-cartao"><h3>Exceções de formatação</h3>
          <Marca rotulo="Suprimir números de linha" valor={v.semNumLinha} setValor={muda('semNumLinha')} dado="semNumLinha" />
          <Marca rotulo="Não hifenizar" valor={v.semHifen} setValor={muda('semHifen')} dado="semHifen" />
        </section>
        <section className="rg-cartao"><span className="rg-cab">OPÇÕES DE CAIXA DE TEXTO</span>
          <Escolha rotulo="Ajuste apertado" valor={v.ajusteApertado} setValor={muda('ajusteApertado')} dado="ajusteApertado" opcoes={[['', 'Nenhum'], ['allLines', 'Todas'], ['firstAndLastLine', 'Primeira e última linhas'], ['firstLineOnly', 'Somente a primeira linha'], ['lastLineOnly', 'Somente a última linha']]} />
        </section>
        <section className="rg-cartao"><span className="rg-cab">VISUALIZAÇÃO</span><PreviaParagrafo v={v} /></section>
        </>}
        {confirmar && <section className="rg-cartao rg-alerta nivel-information" data-paragrafo-confirmar><h3>Definir como Padrão</h3><p className="dc-dica">O estilo Normal deste documento passa a usar este parágrafo (como no Word, "Somente este documento?").</p>
          <span style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}><button type="button" className="btn sm" onClick={() => setConfirmar(false)}>Cancelar</button><button type="button" className="btn sm primary" data-paragrafo-padrao-ok onClick={() => aoPadrao(tudo())}>Somente este documento</button></span></section>}
      </div>
    </Janela>
  );
}

/** Configurar Página (Layout › Configurar Página, na setinha do canto; "Margens Personalizadas" e "Mais Tamanhos de Papel") */
export function JanelaPagina({ pg, aoOk, aoFechar }) {
  const c = (tw) => fmt(tw / TW_CM);
  const ini = { t: c(pg.m.t || 1417), b: c(pg.m.b || 1417), l: c(pg.m.l || 1701), r: c(pg.m.r || 1701), orient: pg.orientacao, papel: pg.papel || 'outro', w: c(pg.w), h: c(pg.h), cab: c(pg.cab), rod: c(pg.rod), aplicar: 'secao', vAlign: pg.vAlign || 'top', bidi: !!pg.bidi, gTipo: (pg.grade && pg.grade.tipo) || 'nenhuma', gLinhas: String((pg.grade && pg.grade.linhas) || 44), gChars: String((pg.grade && pg.grade.chars) || 40) }; /* v0.6.157: Alinhamento vertical; v0.6.169: Direção da seção e Grade do documento */
  const [v, setV] = useState(ini);
  const muda = (k) => (x) => setV((o) => ({ ...o, [k]: x }));
  const ref = useRef(null);
  useEffect(() => { const el = ref.current && ref.current.querySelector(`[data-secao="${pg.aba}"]`); if (el) { el.scrollIntoView({ block: 'nearest' }); const i = el.querySelector('input,select'); if (i) i.focus(); } }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const escolherPapel = (k) => setV((o) => {
    if (k === 'outro') return { ...o, papel: k };
    const p = PAPEIS_DOC[k], deitada = o.orient === 'paisagem';
    return { ...o, papel: k, w: c(deitada ? p.h : p.w), h: c(deitada ? p.w : p.h) };
  });
  const virar = (o2) => setV((o) => (o.orient === o2 ? o : { ...o, orient: o2, w: o.h, h: o.w, t: o.l, r: o.t, b: o.r, l: o.b }));
  const ok = () => {
    const tw = (t) => Math.round(Math.max(0, num(t) ?? 0) * TW_CM);
    const valores = { margens: { t: tw(v.t), b: tw(v.b), l: tw(v.l), r: tw(v.r) }, w: tw(v.w), h: tw(v.h), cab: tw(v.cab), rod: tw(v.rod), aplicar: v.aplicar, ...(v.vAlign !== ini.vAlign ? { vAlign: v.vAlign } : {}), ...(v.bidi !== ini.bidi ? { bidi: v.bidi } : {}),
      ...(v.gTipo !== ini.gTipo || v.gLinhas !== ini.gLinhas || v.gChars !== ini.gChars ? { grade: { tipo: v.gTipo, linhas: Math.max(1, Math.min(200, Math.round(num(v.gLinhas) || 1))), chars: Math.max(1, Math.min(200, Math.round(num(v.gChars) || 1))) } } : {}) };
    if (valores.w < 1440 || valores.h < 1440) return;
    aoOk(valores);
  };
  return (
    <Janela titulo="Configurar Página" icone="margens" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<Rodape aoFechar={aoFechar} ok={ok} />}>
      <div className="janela-c" ref={ref} data-janela-pagina>
        <section className="rg-cartao" data-secao="margens"><h3>Margens</h3>
          <div className="dc-grade">
            <Numero rotulo="Superior" valor={v.t} setValor={muda('t')} unidade="cm" dado="t" min={0} />
            <Numero rotulo="Inferior" valor={v.b} setValor={muda('b')} unidade="cm" dado="b" min={0} />
            <Numero rotulo="Esquerda" valor={v.l} setValor={muda('l')} unidade="cm" dado="l" min={0} />
            <Numero rotulo="Direita" valor={v.r} setValor={muda('r')} unidade="cm" dado="r" min={0} />
          </div>
          <div className="dc-seg" role="radiogroup" aria-label="Orientação">
            {[['retrato', 'Retrato'], ['paisagem', 'Paisagem']].map(([k, n]) => <button key={k} type="button" role="radio" aria-checked={v.orient === k} className={'btn sm' + (v.orient === k ? ' on' : '')} data-orient={k} onClick={() => virar(k)}>{n}</button>)}
          </div>
        </section>
        <section className="rg-cartao" data-secao="papel"><h3>Papel</h3>
          <Escolha rotulo="Tamanho do papel" valor={v.papel} setValor={escolherPapel} dado="papel" opcoes={[...Object.entries(PAPEIS_DOC).map(([k, p]) => [k, `${p.nome} (${p.dica})`]), ['outro', 'Personalizado']]} />
          <div className="dc-grade">
            <Numero rotulo="Largura" valor={v.w} setValor={(x) => setV((o) => ({ ...o, w: x, papel: 'outro' }))} unidade="cm" dado="w" min={2.54} />
            <Numero rotulo="Altura" valor={v.h} setValor={(x) => setV((o) => ({ ...o, h: x, papel: 'outro' }))} unidade="cm" dado="h" min={2.54} />
          </div>
        </section>
        <section className="rg-cartao" data-secao="layout"><h3>Da borda até</h3>
          <div className="dc-grade">
            <Numero rotulo="Cabeçalho" valor={v.cab} setValor={muda('cab')} unidade="cm" dado="cab" min={0} />
            <Numero rotulo="Rodapé" valor={v.rod} setValor={muda('rod')} unidade="cm" dado="rod" min={0} />
          </div>
          <Escolha rotulo="Alinhamento vertical" valor={v.vAlign} setValor={muda('vAlign')} dado="vAlign" opcoes={[['top', 'Superior'], ['center', 'Centralizado'], ['both', 'Justificado'], ['bottom', 'Inferior']]} />
          <Escolha rotulo="Direção da seção" valor={v.bidi ? 'rtl' : 'ltr'} setValor={(x) => setV((o) => ({ ...o, bidi: x === 'rtl' }))} dado="bidi" opcoes={[['ltr', 'Da esquerda para a direita'], ['rtl', 'Da direita para a esquerda']]} />
        </section>
        <section className="rg-cartao" data-secao="grade"><h3>Grade do documento</h3>{/* v0.6.169 (0.8.1a): a 4.ª aba do Word */}
          <Escolha rotulo="Grade" valor={v.gTipo} setValor={muda('gTipo')} dado="gTipo" opcoes={[['nenhuma', 'Sem grade'], ['lines', 'Especificar só a grade de linhas'], ['linesAndChars', 'Especificar grades de linhas e caracteres'], ['snapToChars', 'Texto ajustado à grade de caracteres']]} />
          {v.gTipo !== 'nenhuma' && <div className="dc-grade">
            <Numero rotulo="Linhas por página" valor={v.gLinhas} setValor={muda('gLinhas')} dado="gLinhas" min={1} />
            {v.gTipo !== 'lines' && <Numero rotulo="Caracteres por linha" valor={v.gChars} setValor={muda('gChars')} dado="gChars" min={1} />}
          </div>}
        </section>
        {pg.secoes > 1 && <section className="rg-cartao" data-secao="aplicar"><Escolha rotulo="Aplicar a" valor={v.aplicar} setValor={muda('aplicar')} dado="aplicar" opcoes={[['secao', 'Esta seção'], ['documento', 'No documento inteiro']]} /></section>}{/* v0.6.139: como o Word */}
      </div>
    </Janela>
  );
}

/** Definir valor da numeração (Numeração › Definir Valor de Numeração) */
export function JanelaValorLista({ dados, aoOk, aoFechar }) {
  const [modo, setModo] = useState('nova');
  const [valor, setValor] = useState(String(dados.valor || 1));
  const ok = () => aoOk({ modo, valor: num(valor) || 1 });
  return (
    <Janela titulo="Definir valor da numeração" icone="numerada" aoFechar={aoFechar} classe="rg-jan dc-jan" rodape={<Rodape aoFechar={aoFechar} ok={ok} />}>
      <div className="janela-c" data-janela-valor>
        <section className="rg-cartao">
          <label className="dc-marca"><input type="radio" name="dc-valor" checked={modo === 'nova'} data-campo="nova" onChange={() => setModo('nova')} /> Iniciar nova lista</label>
          <label className="dc-marca"><input type="radio" name="dc-valor" checked={modo === 'continuar'} data-campo="continuar" onChange={() => setModo('continuar')} /> Continuar da lista anterior</label>
          {modo === 'nova' && <Numero rotulo="Definir valor para" valor={valor} setValor={setValor} unidade="" dado="valor" min={0} />}
        </section>
      </div>
    </Janela>
  );
}
