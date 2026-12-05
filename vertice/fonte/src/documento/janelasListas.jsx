/* Vértice Docs · Documento (v0.6.112, fecha a v0.7.0): as três janelas de listas do Word.
   Definir Novo Marcador, Definir Novo Formato de Número e Definir Nova Lista de Vários Níveis, com prévia.
   O que sai daqui vai para o numbering.xml (partesDoc.js, nivelProprio) e volta igual no Word. */
import { useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { SIMBOLOS_MARCADOR, ESTILOS_NUMERO, ALINHAMENTOS_LISTA, FONTES_DOC, CORES_DOC, NIVEIS_PADRAO, rotuloDoNivel } from './listasDoc.js';

const cm = (tw) => Math.round((tw / 567) * 100) / 100;
const tw = (c) => Math.round(Math.max(0, Math.min(20, Number(String(c).replace(',', '.')) || 0)) * 567);
const fmtCm = (tw0) => String(cm(tw0)).replace('.', ',');

function Rodape({ aoFechar, aoOk, valido = true }) {
  return <><span style={{ flex: 1 }} />
    <button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button>
    <button type="button" className="btn sm primary" data-janela-ok disabled={!valido} onClick={aoOk}>OK</button></>;
}

/** fonte, cor e negrito do número ou do marcador (o botão Fonte… do Word) */
function CamposLetra({ v, set, negrito = true }) {
  return (
    <div className="dc-grade">
      <label className="campo rg-campo col"><span>Fonte</span>
        <select value={v.fonte || ''} data-campo="fonte" onChange={(e) => set({ fonte: e.target.value })}>
          <option value="">A do texto</option>{FONTES_DOC.map((f) => <option key={f} value={f}>{f}</option>)}
        </select></label>
      <label className="campo rg-campo col"><span>Cor</span>
        <select value={v.cor || ''} data-campo="cor" onChange={(e) => set({ cor: e.target.value })}>
          <option value="">Automática</option>{CORES_DOC.map(([h, n]) => <option key={h} value={h}>{n}</option>)}
        </select></label>
      {negrito && <label className="dc-marca"><input type="checkbox" checked={!!v.negrito} data-campo="negrito" onChange={(e) => set({ negrito: e.target.checked })} />Negrito</label>}
    </div>
  );
}

function CampoAlinhar({ v, set }) {
  return (
    <label className="campo rg-campo col"><span>Alinhamento</span>
      <select value={v.jc || 'left'} data-campo="jc" onChange={(e) => set({ jc: e.target.value })}>
        {ALINHAMENTOS_LISTA.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
      </select></label>
  );
}

/** prévia: linhas de texto cinza com o marcador ou o número de cada item */
function Previa({ linhas }) {
  /* o texto de todos os itens começa no mesmo lugar (como a tabulação do Word): a coluna do número tem a largura do maior */
  const larg = Math.max(...linhas.map((l) => String(l.rotulo).length)) * 8 + 8;
  return (
    <div className="dc-lst-previa" data-previa aria-label="Prévia">
      {linhas.map((l, i) => (
        <div key={i} className="dc-lst-l" style={{ paddingLeft: `${Math.max(0, l.esq - l.pend) / 20}px` }}>
          <span className="dc-lst-m" data-rotulo style={{ minWidth: `${Math.max(12, l.pend / 20, larg)}px`, fontFamily: l.fonte || undefined, color: l.cor ? '#' + l.cor : undefined, fontWeight: l.negrito ? 700 : undefined, textAlign: l.jc === 'center' ? 'center' : l.jc === 'right' ? 'right' : 'left' }}>{l.rotulo}</span>
          <span className="dc-lst-t" style={{ width: `${60 - i * 6}%` }} />
        </div>
      ))}
    </div>
  );
}

export function JanelaNovoMarcador({ dados, aoOk, aoFechar }) {
  const atual = dados.niveis && dados.niveis[0] && dados.niveis[0].fmt === 'bullet' ? dados.niveis[0] : null;
  const [v, setV] = useState(() => ({ txt: atual ? atual.txt : '•', fonte: atual ? atual.fonte : '', cor: atual ? atual.cor : '', jc: atual ? atual.jc : 'left', esq: atual ? atual.esq : 720, pend: atual ? atual.pend : 360 }));
  const set = (o) => setV({ ...v, ...o });
  const simbolo = [...(v.txt || '')][0] || '';
  const ok = () => aoOk({ tipo: 'marcadores', niveis: [{ fmt: 'bullet', txt: simbolo, jc: v.jc, esq: v.esq, pend: v.pend, fonte: v.fonte, cor: v.cor }] });
  return (
    <Janela titulo="Definir Novo Marcador" icone="lista" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-lst" rodape={<Rodape aoFechar={aoFechar} aoOk={ok} valido={!!simbolo} />}>
      <div className="janela-c" data-janela-lista="marcador">
        <section className="rg-cartao">
          <h3>Caractere de marcador</h3>
          <div className="dc-lst-simbolos" role="group" aria-label="Símbolos">
            {SIMBOLOS_MARCADOR.map((s) => <button key={s} type="button" className={'btn sm' + (s === simbolo ? ' on' : '')} aria-pressed={s === simbolo} data-simbolo={s} onClick={() => set({ txt: s })}>{s}</button>)}
          </div>
          <label className="campo rg-campo"><span>Outro símbolo</span>
            <input type="text" value={simbolo} maxLength={2} data-campo="simbolo" onChange={(e) => set({ txt: e.target.value })} /></label>
        </section>
        <section className="rg-cartao"><h3>Fonte e alinhamento</h3><CamposLetra v={v} set={set} negrito={false} /><CampoAlinhar v={v} set={set} /></section>
        <section className="rg-cartao"><h3>Visualização</h3>
          <Previa linhas={[0, 1, 2].map(() => ({ rotulo: simbolo, esq: v.esq, pend: v.pend, fonte: v.fonte, cor: v.cor, jc: v.jc }))} /></section>
      </div>
    </Janela>
  );
}

/** o texto do Word (ex.: "Etapa %1:") em antes, número e depois */
const partir = (txt, i) => {
  const t = String(txt ?? ''), a = t.indexOf('%'), z = t.lastIndexOf('%');
  if (a < 0) return { antes: t, meio: `%${i + 1}`, depois: '' };
  return { antes: t.slice(0, a), meio: t.slice(a, z + 2), depois: t.slice(z + 2) };
};
const meioCom = (i, incluir) => (incluir ? Array.from({ length: i + 1 }, (_, k) => `%${k + 1}`).join('.') : `%${i + 1}`);

export function JanelaNovoNumero({ dados, aoOk, aoFechar }) {
  const atual = dados.niveis && dados.niveis[0] && dados.niveis[0].fmt !== 'bullet' ? dados.niveis[0] : null;
  const p0 = partir(atual ? atual.txt : '%1.', 0);
  const [v, setV] = useState(() => ({ fmt: atual ? atual.fmt : 'decimal', antes: p0.antes, depois: p0.depois, fonte: atual ? atual.fonte : '', cor: atual ? atual.cor : '', negrito: atual ? atual.negrito : false, jc: atual ? atual.jc : 'left', esq: atual ? atual.esq : 720, pend: atual ? atual.pend : 360 }));
  const set = (o) => setV({ ...v, ...o });
  const txt = v.antes + '%1' + v.depois;
  const ok = () => aoOk({ tipo: 'numerada', niveis: [{ fmt: v.fmt, txt, jc: v.jc, esq: v.esq, pend: Math.max(v.pend, 360), fonte: v.fonte, cor: v.cor, negrito: v.negrito }] });
  return (
    <Janela titulo="Definir Novo Formato de Número" icone="numerada" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-lst" rodape={<Rodape aoFechar={aoFechar} aoOk={ok} />}>
      <div className="janela-c" data-janela-lista="numero">
        <section className="rg-cartao">
          <h3>Formato do número</h3>
          <label className="campo rg-campo col"><span>Estilo de número</span>
            <select value={v.fmt} data-campo="fmt" onChange={(e) => set({ fmt: e.target.value })}>{ESTILOS_NUMERO.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          <div className="dc-grade">
            <label className="campo rg-campo col"><span>Texto antes do número</span><input type="text" value={v.antes} maxLength={30} data-campo="antes" placeholder="ex.: Etapa " onChange={(e) => set({ antes: e.target.value.replace(/%/g, '') })} /></label>
            <label className="campo rg-campo col"><span>Texto depois do número</span><input type="text" value={v.depois} maxLength={30} data-campo="depois" placeholder="ex.: :" onChange={(e) => set({ depois: e.target.value.replace(/%/g, '') })} /></label>
          </div>
          <CamposLetra v={v} set={set} />
          <CampoAlinhar v={v} set={set} />
        </section>
        <section className="rg-cartao"><h3>Visualização</h3>
          <Previa linhas={[1, 2, 3].map((n) => ({ rotulo: rotuloDoNivel(txt, [{ fmt: v.fmt }], [n]), esq: v.esq, pend: Math.max(v.pend, 360), fonte: v.fonte, cor: v.cor, negrito: v.negrito, jc: v.jc }))} /></section>
      </div>
    </Janela>
  );
}

export function JanelaNovaNiveis({ dados, aoOk, aoFechar }) {
  const [ns, setNs] = useState(() => {
    const pad = NIVEIS_PADRAO(), atuais = dados.niveis || [];
    return pad.map((d, i) => {
      const a = atuais[i] && atuais[i].fmt !== 'bullet' ? atuais[i] : d;
      const p = partir(a.txt, i);
      return { ...a, antes: p.antes, depois: p.depois, meio: p.meio, incluir: p.meio !== `%${i + 1}` };
    });
  });
  const [nv, setNv] = useState(Math.min(8, Math.max(0, dados.nivel || 0)));
  const v = ns[nv];
  const set = (o) => setNs(ns.map((d, i) => (i === nv ? { ...d, ...o, ...('incluir' in o ? { meio: meioCom(i, o.incluir) } : {}) } : d)));
  const txtDe = (d) => d.antes + d.meio + d.depois;
  const ok = () => aoOk({ tipo: 'niveis', niveis: ns.map((d) => ({ fmt: d.fmt, txt: txtDe(d), jc: d.jc, esq: d.esq, pend: d.pend, fonte: d.fonte, cor: d.cor, negrito: d.negrito })) });
  /* prévia: um item de cada nível até o escolhido (e um abaixo): 1., 1.1., 1.1.1. */
  const linhas = [];
  const conta = [];
  const ate = Math.min(8, Math.max(2, nv + 1));
  for (let i = 0; i <= ate; i++) {
    conta[i] = (conta[i] || 0) + 1; conta.length = i + 1;
    const d = ns[i];
    linhas.push({ rotulo: rotuloDoNivel(txtDe(d), ns, conta), esq: d.esq, pend: d.pend, fonte: d.fonte, cor: d.cor, negrito: d.negrito, jc: d.jc });
  }
  return (
    <Janela titulo="Definir Nova Lista de Vários Níveis" icone="numerada" aoFechar={aoFechar} classe="rg-jan dc-jan dc-jan-lst" rodape={<Rodape aoFechar={aoFechar} aoOk={ok} />}>
      <div className="janela-c" data-janela-lista="niveis">
        <section className="rg-cartao">
          <h3>Nível a mudar</h3>
          <div className="dc-lst-niveis" role="tablist" aria-label="Nível">
            {ns.map((_, i) => <button key={i} type="button" role="tab" aria-selected={i === nv} className={'btn sm' + (i === nv ? ' on' : '')} data-nivel={i + 1} onClick={() => setNv(i)}>{i + 1}</button>)}
          </div>
        </section>
        <section className="rg-cartao">
          <h3>Formato do número do nível {nv + 1}</h3>
          <label className="campo rg-campo col"><span>Estilo de número</span>
            <select value={v.fmt} data-campo="fmt" onChange={(e) => { /* v0.6.143 (Grok 8): letra ou romano num nível de baixo fica só com o número dele (a), não 1.a); a caixa continua para quem quiser */ const f = e.target.value; set(nv > 0 && v.incluir && f !== 'decimal' && f !== 'decimalZero' ? { fmt: f, incluir: false } : { fmt: f }); }}>{ESTILOS_NUMERO.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
          <div className="dc-grade">
            <label className="campo rg-campo col"><span>Texto antes</span><input type="text" value={v.antes} maxLength={30} data-campo="antes" onChange={(e) => set({ antes: e.target.value.replace(/%/g, '') })} /></label>
            <label className="campo rg-campo col"><span>Texto depois</span><input type="text" value={v.depois} maxLength={30} data-campo="depois" onChange={(e) => set({ depois: e.target.value.replace(/%/g, '') })} /></label>
          </div>
          {nv > 0 && <label className="dc-marca"><input type="checkbox" checked={v.incluir} data-campo="incluir" onChange={(e) => set({ incluir: e.target.checked })} />Mostrar os números dos níveis de cima (como 1.1.1)</label>}
          <CamposLetra v={v} set={set} />
        </section>
        <section className="rg-cartao">
          <h3>Posição</h3>
          <div className="dc-grade">
            <CampoAlinhar v={v} set={set} />
            {/* em cm com vírgula, como no Word em português; o campo guarda o que a pessoa digita (key troca ao mudar de nível) */}
            <label className="campo rg-campo col"><span>Alinhado em (cm)</span><input type="text" inputMode="decimal" key={'a' + nv} defaultValue={fmtCm(v.esq - v.pend)} data-campo="alinhado" onChange={(e) => { if (!/^\s*\d+([.,]\d*)?\s*$/.test(e.target.value)) return; const a = tw(e.target.value); set({ esq: a + v.pend }); }} /></label>
            <label className="campo rg-campo col"><span>Recuo do texto em (cm)</span><input type="text" inputMode="decimal" key={'r' + nv} defaultValue={fmtCm(v.esq)} data-campo="recuo" onChange={(e) => { if (!/^\s*\d+([.,]\d*)?\s*$/.test(e.target.value)) return; const r = tw(e.target.value), a = v.esq - v.pend; set({ esq: Math.max(r, a), pend: Math.max(0, Math.max(r, a) - a) }); }} /></label>
          </div>
          <p className="dc-info-nota">Número em {fmtCm(v.esq - v.pend)} cm; texto em {fmtCm(v.esq)} cm, a partir da margem.</p>
        </section>
        <section className="rg-cartao"><h3>Visualização</h3><Previa linhas={linhas} /></section>
      </div>
    </Janela>
  );
}
