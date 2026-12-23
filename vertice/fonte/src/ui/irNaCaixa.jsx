/* Vértice Docs · faixa (v0.6.230, Grok 163.4): o número digitado no alto da lista de uma caixa (o registro da Mala Direta):
   abrir a caixa, escrever 3 e apertar Enter. */
import { useState } from 'react';

export function IrNaCaixa({ c, ir }) {
  const [t, setT] = useState(''), max = c.opcoes().length;
  const vai = () => { const n = Math.round(Number(t)); if (t && Number.isFinite(n) && max) ir(`${c.cmd}|${Math.max(1, Math.min(max, n))}`); };
  return (
    <span className="rb-lista-ir">
      <input data-foco-lista data-ir-caixa inputMode="numeric" value={t} aria-label={`${c.nome} (número, de 1 a ${max})`} placeholder={`${c.nome} nº (1 a ${max})`}
        onChange={(e) => setT(e.target.value.replace(/\D/g, '').slice(0, 6))} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); vai(); } }} />
    </span>
  );
}
