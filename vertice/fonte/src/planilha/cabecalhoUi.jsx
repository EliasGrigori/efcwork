/* Vértice Docs v0.6.292 · cabeçalho e rodapé na janela Imprimir: texto, letra, figura (logotipo), primeira página e páginas pares diferentes. */
import { useRef, useState } from 'react';
import { Icone } from '../ui/comum.jsx';
import { CM } from './impressao.js';
import { comTextoDoLado, comLetraDoLado, comImagemDoLado, letraDoLado } from './cabecalhoPagina.js';
import { lerImagem } from './imagem.js';

const CAMPOS = [['&[Página]', 'Página'], ['&[Páginas]', 'Total de páginas'], ['&[Data]', 'Data'], ['&[Hora]', 'Hora'], ['&[Aba]', 'Aba'], ['&[Arquivo]', 'Arquivo']];
const LADOS = [['e', 'Esquerda'], ['c', 'Centro'], ['d', 'Direita']], ROT = { cab: 'Cabeçalho', rod: 'Rodapé' }, VAZIO = { e: '', c: '', d: '' };
const TAMS = [8, 9, 10, 11, 12, 14, 16, 18, 20, 24, 28];

export function CabecalhoRodape({ imp, muda }) {
  const [foco, setFoco] = useState({ onde: 'rod', lado: 'c' });
  const [qual, setQual] = useState('');
  const [erro, setErro] = useState('');
  const arq = useRef(null);
  const suf = (qual === '1' && imp.cab1) || (qual === 'P' && imp.cabP) ? qual : '';
  const k = (onde) => onde + suf, q = (onde) => imp[k(onde)] || VAZIO, Q = q(foco.onde), letra = letraDoLado(Q, foco.lado), im = Q.img && Q.img[foco.lado];
  const poe = (onde, novo) => muda({ [k(onde)]: novo });
  const texto = (onde, lado, t) => poe(onde, comTextoDoLado(q(onde), lado, t));
  const liga = (campo, liga2) => { const [c, r] = ['cab' + campo, 'rod' + campo]; muda(liga2 ? { [c]: { ...VAZIO }, [r]: { ...VAZIO } } : { [c]: undefined, [r]: undefined }); setQual(liga2 ? campo : ''); };
  const figura = async (f) => {
    if (!f) return; setErro('');
    try {
      const g = await lerImagem(f, { semWebp: true }); if (!g || !g.src) throw new Error('Não deu para ler essa imagem.');
      const w0 = (g.w || 200) * 0.75, h0 = (g.h || 80) * 0.75, livre = ((foco.onde === 'cab' ? imp.marg.t - imp.marg.cab : imp.marg.b - imp.marg.rod) - 0.1) * CM, z = Math.min(1, Math.max(livre, 0.8 * CM) / h0, (6 * CM) / w0);
      poe(foco.onde, comImagemDoLado(Q, foco.lado, { src: g.src, w: Math.round(w0 * z * 10) / 10, h: Math.round(h0 * z * 10) / 10 }));
    } catch (e) { setErro(String(e.message || e)); }
  };
  const altura = (cm) => { const h = Math.max(0.3, Math.min(15, cm)) * CM; poe(foco.onde, { ...Q, img: { ...Q.img, [foco.lado]: { ...im, h: Math.round(h * 10) / 10, w: Math.round((im.w / im.h) * h * 10) / 10 } } }); };
  const linha = (onde) => (
    <div className="imp-cr">
      <span className="imp-cr-rot">{ROT[onde]}</span>
      {LADOS.map(([lado, nome]) => (
        <input key={lado} value={q(onde)[lado]} placeholder={nome} aria-label={`${ROT[onde]}: ${nome}`} data-imp-cr={onde + lado} maxLength={255} className={foco.onde === onde && foco.lado === lado ? 'foco' : ''} onChange={(ev) => texto(onde, lado, ev.target.value)}
          onFocus={() => setFoco({ onde, lado })} />
      ))}
    </div>
  );
  const semFoco = (ev) => ev.preventDefault();
  const tem = !!Q[foco.lado], bt = (c, rot, ic) => <button type="button" className="iconbtn" aria-pressed={letra[c]} aria-label={rot} title={rot} data-imp-letra={c} disabled={!tem} onMouseDown={semFoco} onClick={() => poe(foco.onde, comLetraDoLado(Q, foco.lado, { [c]: !letra[c] }))}><Icone n={ic} /></button>;
  return (
    <section className="rg-cartao" data-imp-sec="cabecalho">
      <span className="rg-cab">Cabeçalho e rodapé</span>
      {(imp.cab1 || imp.cabP) && (
        <div className="rg-seg imp-seg" role="group" aria-label="Quais páginas">
          {[['', imp.cabP ? 'Páginas ímpares' : 'As outras'], ...(imp.cabP ? [['P', 'Páginas pares']] : []), ...(imp.cab1 ? [['1', 'Primeira']] : [])].map(([v, r]) => <button key={v} type="button" aria-pressed={suf === v} data-imp-quais={v || 'todas'} onClick={() => setQual(v)}>{r}</button>)}
        </div>
      )}
      {linha('cab')}
      {linha('rod')}
      <div className="imp-letra" role="group" aria-label={`Letra: ${ROT[foco.onde].toLowerCase()}, ${LADOS.find((x) => x[0] === foco.lado)[1].toLowerCase()}`}>
        <small>{ROT[foco.onde]}, {LADOS.find((x) => x[0] === foco.lado)[1].toLowerCase()}:</small>
        {bt('b', 'Negrito', 'negrito')}{bt('i', 'Itálico', 'italico')}{bt('u', 'Sublinhado', 'sublinhado')}
        <select aria-label="Tamanho da letra" data-imp-letra="tam" disabled={!tem} value={letra.tam || ''} onChange={(ev) => poe(foco.onde, comLetraDoLado(Q, foco.lado, { tam: +ev.target.value || 0 }))}><option value="">Tamanho</option>{[...new Set([...TAMS, ...(letra.tam ? [letra.tam] : [])])].sort((a, b) => a - b).map((t) => <option key={t} value={t}>{t}</option>)}</select>
        <input type="color" aria-label="Cor da letra" title="Cor da letra" data-imp-letra="cor" disabled={!tem} value={letra.cor || '#333333'} onChange={(ev) => poe(foco.onde, comLetraDoLado(Q, foco.lado, { cor: ev.target.value }))} />
      </div>
      <div className="imp-campos" role="group" aria-label="Inserir campo">
        {CAMPOS.map(([c, nome]) => <button key={c} type="button" className="btn sm" onMouseDown={semFoco} onClick={() => texto(foco.onde, foco.lado, (Q[foco.lado] ? Q[foco.lado] + ' ' : '') + c)}>+ {nome}</button>)}
        <button type="button" className="btn sm" data-imp-figura onMouseDown={semFoco} onClick={() => arq.current.click()}>+ {im ? 'Trocar imagem' : 'Imagem (logotipo)'}</button>
        <input ref={arq} type="file" accept="image/*" hidden data-imp-figura-arq onChange={(ev) => { figura(ev.target.files[0]); ev.target.value = ''; }} />
      </div>
      {im && (
        <div className="imp-figura" data-imp-figura-tem>
          <img src={im.src} alt="Imagem escolhida" />
          <label><span>Altura (cm)</span><input type="number" min="0.3" max="15" step="0.1" data-imp-figura-alt value={Math.round((im.h / CM) * 10) / 10} onChange={(ev) => { if (+ev.target.value > 0) altura(+ev.target.value); }} /></label>
          <button type="button" className="iconbtn" data-imp-figura-tirar aria-label="Tirar a imagem" title="Tirar a imagem" onClick={() => poe(foco.onde, comImagemDoLado(Q, foco.lado, null))}><Icone n="lixeira" /></button>
        </div>
      )}
      {erro && <p className="rg-erro" role="alert">{erro}</p>}
      <div className="imp-chks">
        <label className="rg-chk"><input type="checkbox" checked={!!imp.cab1} data-imp-dif="1" onChange={(ev) => liga('1', ev.target.checked)} /> Primeira página diferente</label>
        <label className="rg-chk"><input type="checkbox" checked={!!imp.cabP} data-imp-dif="P" onChange={(ev) => liga('P', ev.target.checked)} /> Páginas pares diferentes</label>
      </div>
      <label className="rg-campo"><span>Número da primeira página</span><input type="number" min="0" max="99999" data-imp-num1 placeholder="automático" value={imp.num1 ?? ''} onChange={(ev) => muda({ num1: ev.target.value === '' ? undefined : Math.round(+ev.target.value) })} /></label>
    </section>
  );
}
