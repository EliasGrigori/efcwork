/* Vértice Docs · Documento (v0.6.132, 0.7.3b): as janelas do Inserir › Texto e Símbolos, como no Word:
   Símbolo (Mais Símbolos, com os Caracteres Especiais), Data e Hora e Linha de Assinatura. Carregam só quando abrem. */
import { useMemo, useState } from 'react';
import { Janela } from '../ui/comum.jsx';
import { CATEGORIAS_SIMBOLO, ESPECIAIS, VER, NOMES_SIMBOLO } from './simbolos.js';
import { FORMATOS_DATA, formatarData } from './dataHora.js';

const codigo = (s) => [...s].map((c) => c.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')).join(' ');
const NOME_ESPECIAL = Object.fromEntries(ESPECIAIS.map(([c, n]) => [c, n]));

/** Símbolo: escolhe e Inserir (a janela continua aberta, como no Word); duplo clique também insere */
export function JanelaSimbolo({ aoInserir, aoFechar }) {
  const [aba, setAba] = useState('simbolos');
  const [cat, setCat] = useState(CATEGORIAS_SIMBOLO[0][0]);
  const [esc, setEsc] = useState(CATEGORIAS_SIMBOLO[0][1][0]);
  const lista = (CATEGORIAS_SIMBOLO.find(([n]) => n === cat) || CATEGORIAS_SIMBOLO[0])[1];
  const fechar = (
    <button type="button" className="btn sm" data-janela-simbolo-fechar onClick={aoFechar}>Fechar</button>
  );
  return (
    <Janela titulo="Símbolo" icone="n:simbolo" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} />{fechar}</>}>
      <div className="janela-c" data-janela-simbolo>
        <div className="dc-seg" role="tablist" aria-label="Símbolos ou Caracteres Especiais">
          {[['simbolos', 'Símbolos'], ['especiais', 'Caracteres Especiais']].map(([k, n]) => <button key={k} type="button" role="tab" aria-selected={aba === k} className={'btn sm' + (aba === k ? ' on' : '')} data-aba={k} onClick={() => { setAba(k); setEsc(k === 'especiais' ? ESPECIAIS[0][0] : lista[0]); }}>{n}</button>)}
        </div>
        {aba === 'simbolos' ? (<>
          <label className="campo rg-campo"><span>Categoria</span>
            <select value={cat} data-campo="categoria" onChange={(e) => { setCat(e.target.value); const l = CATEGORIAS_SIMBOLO.find(([n]) => n === e.target.value)[1]; setEsc(l[0]); }}>{CATEGORIAS_SIMBOLO.map(([n]) => <option key={n} value={n}>{n}</option>)}</select>
          </label>
          <div className="dc-simb-grade" role="listbox" aria-label={cat}>
            {lista.map((s) => <button key={s} type="button" role="option" aria-selected={esc === s} className={esc === s ? 'on' : undefined} data-simbolo={s} title={s} onClick={() => setEsc(s)} onDoubleClick={() => aoInserir(s)}>{s}</button>)}
          </div>
        </>) : (
          <div className="dc-simb-esp" role="listbox" aria-label="Caracteres Especiais">
            {ESPECIAIS.map(([c, n, a]) => <button key={n} type="button" role="option" aria-selected={esc === c} className={esc === c ? 'on' : undefined} data-especial={c} onClick={() => setEsc(c)} onDoubleClick={() => aoInserir(c)}><b>{VER[c] || c}</b><span>{n}</span><small>{a}</small></button>)}
          </div>
        )}
        <div className="dc-simb-pe">
          <span className="dc-simb-ver" aria-hidden="true">{VER[esc] || esc}</span>
          <span className="dc-simb-info" aria-live="polite">{(aba === 'especiais' && NOME_ESPECIAL[esc]) || NOMES_SIMBOLO[esc] || NOME_ESPECIAL[esc] || cat}<small>U+{codigo(esc)}</small></span>
          <button type="button" className="btn sm primary" data-inserir onClick={() => aoInserir(esc)}>Inserir</button>
        </div>
      </div>
    </Janela>
  );
}

/** Data e Hora: os formatos com a data de agora; "Atualizar automaticamente" põe o campo DATE (o Word atualiza ao abrir) */
export function JanelaDataHora({ aoOk, aoFechar }) {
  const agora = useMemo(() => new Date(), []);
  const [fmt, setFmt] = useState(FORMATOS_DATA[0]);
  const [atualizar, setAtualizar] = useState(false);
  const ok = () => aoOk(JSON.stringify({ formato: fmt, texto: formatarData(agora, fmt), atualizar }));
  return (
    <Janela titulo="Data e Hora" icone="n:dataHora" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-data>
        <section className="rg-cartao">
          <div className="dc-datas" role="listbox" aria-label="Formatos disponíveis">
            {FORMATOS_DATA.map((f) => <button key={f} type="button" role="option" aria-selected={fmt === f} className={fmt === f ? 'on' : undefined} data-formato={f} onClick={() => setFmt(f)} onDoubleClick={() => aoOk(JSON.stringify({ formato: f, texto: formatarData(agora, f), atualizar }))}>{formatarData(agora, f)}</button>)}
          </div>
          <label className="dc-marcar"><input type="checkbox" checked={atualizar} data-campo="atualizar" onChange={(e) => setAtualizar(e.target.checked)} /><span>Atualizar automaticamente</span></label>
        </section>
      </div>
    </Janela>
  );
}

/** Linha de Assinatura: quem vai assinar (o "signatário sugerido" do Word), o cargo e o e-mail */
export function JanelaAssinatura({ aoOk, aoFechar }) {
  const [v, setV] = useState({ signatario: '', cargo: '', email: '' });
  const [erro, setErro] = useState('');
  const ok = () => { if (!v.signatario.trim()) { setErro('Escreva o nome de quem vai assinar.'); return; } aoOk(JSON.stringify({ signatario: v.signatario.trim(), cargo: v.cargo.trim(), email: v.email.trim() })); };
  const campo = (k, rotulo, extra = {}) => (
    <label className="campo rg-campo"><span>{rotulo}</span><input type="text" value={v[k]} maxLength={80} data-campo={k} onChange={(e) => setV({ ...v, [k]: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ok(); } }} {...extra} /></label>
  );
  return (
    <Janela titulo="Linha de Assinatura" icone="assinatura" aoFechar={aoFechar} classe="rg-jan dc-jan"
      rodape={<><span style={{ flex: 1 }} /><button type="button" className="btn sm" onClick={aoFechar}>Cancelar</button><button type="button" className="btn sm primary" data-janela-ok onClick={ok}>OK</button></>}>
      <div className="janela-c" data-janela-assinatura>
        <section className="rg-cartao">
          {campo('signatario', 'Quem assina', { autoFocus: true, placeholder: 'Nome completo' })}
          {campo('cargo', 'Cargo')}
          {campo('email', 'E-mail', { inputMode: 'email' })}
          <p className="dc-nota">A linha vai como imagem, com o X, o nome e o cargo embaixo.</p>
          {erro && <p className="dc-erro" role="alert">{erro}</p>}
        </section>
      </div>
    </Janela>
  );
}
