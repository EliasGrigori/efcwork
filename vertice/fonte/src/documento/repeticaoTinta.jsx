/* Vértice Docs · Documento (v0.6.168, 0.8.0d): a barra da Repetição da Tinta, como a do Word: voltar um traço, reproduzir ou
   pausar, avançar um traço, a régua do andamento (arrastar leva a qualquer ponto) e fechar. Esc fecha (em pilha). */
import { useEffect, useState } from 'react';
import { Icone, usarEsc } from '../ui/comum.jsx';

export function BarraRepeticao({ controle, aoFechar }) {
  const [, setTique] = useState(0);
  useEffect(() => controle.ouvir(() => setTique((t) => t + 1)), [controle]);
  useEffect(() => () => controle.fechar(), [controle]);
  usarEsc(aoFechar, true);
  const { fr, tocando } = controle.estado();
  return (
    <div className="dc-rep-barra" role="toolbar" aria-label="Repetição da Tinta" data-barra-repeticao data-rep-estado={tocando ? 'tocando' : 'parado'}>
      <button type="button" className="btn sm ic" data-rep-voltar title="Voltar um traço" aria-label="Voltar um traço" onClick={() => controle.voltar()}><Icone n="vozAnterior" /></button>
      <button type="button" className="btn sm ic primary" data-rep-play title={tocando ? 'Pausar' : 'Reproduzir'} aria-label={tocando ? 'Pausar' : 'Reproduzir'} onClick={() => (tocando ? controle.pausar() : controle.tocar())}><Icone n={tocando ? 'vozPausar' : 'vozTocar'} /></button>
      <button type="button" className="btn sm ic" data-rep-avancar title="Avançar um traço" aria-label="Avançar um traço" onClick={() => controle.avancar()}><Icone n="vozProximo" /></button>
      <input type="range" min="0" max="1000" step="1" value={Math.round(fr * 1000)} data-rep-regua aria-label="Andamento da repetição" onChange={(e) => { controle.pausar(); controle.ir(Number(e.target.value) / 1000); }} />
      <button type="button" className="btn sm ic" data-rep-fechar title="Fechar (Esc)" aria-label="Fechar a Repetição da Tinta" onClick={aoFechar}><Icone n="n:x" /></button>
    </div>
  );
}
