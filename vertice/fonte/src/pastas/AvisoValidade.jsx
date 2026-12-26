/* Vértice Docs v0.6.184 (0.8.5c) · aviso no Início dos documentos externos a vencer (60, 30 e 7 dias) e vencidos.
   "Entendi" guarda o estágio visto (na conta, desde a v0.6.269): o aviso volta no estágio seguinte. Vencido fica até renovar. */
import { useMemo } from 'react';
import { Icone, irPara } from '../ui/comum.jsx';
import { Situacao } from '../ui/gaveta.jsx';
import { verPdfDepois } from '../ui/externos.jsx';
import { avisosDeValidade } from './validade.js'; import { usarVistos, marcar } from './vistos.js'; /* v0.6.269 */
import { pastaVisivel } from '../nucleo/loginCwork.js';
import { loginDoCwork } from '../nucleo/quem.js';

export function AvisoValidade({ fichas }) {
  const vistos = usarVistos();
  const lg = loginDoCwork();
  const itens = useMemo(() => avisosDeValidade((fichas || []).filter((f) => !f.pastaNome || pastaVisivel(lg, f.pastaNome)), vistos), [fichas, vistos, lg]);
  if (!itens.length) return null;
  const vencidos = itens.filter((x) => x.s.estado === 'vencido').length, aVencer = itens.length - vencidos;
  const titulo = [vencidos ? `${vencidos} ${vencidos === 1 ? 'documento externo vencido' : 'documentos externos vencidos'}` : '', aVencer ? `${aVencer} ${aVencer === 1 ? 'vence' : 'vencem'} em breve` : ''].filter(Boolean).join(' · ');
  return (
    <section className="ext-avisos" aria-label="Validade dos documentos externos" data-ext-avisos>
      <div className="ext-avisos-cab"><Icone n="aviso" /><span>{titulo}</span>
        {aVencer > 0 && <button type="button" className="btn sm" data-ext-entendi title="Esconde os avisos de agora; eles voltam aos 30 e aos 7 dias. Vencido fica até renovar." onClick={() => marcar(itens)}>Entendi</button>}
      </div>
      <ul>
        {itens.slice(0, 6).map(({ f, s }) => (
          <li key={f.id} data-ext-aviso={f.id} data-estado={s.estado}>
            <Situacao tom={s.tom}>{s.texto}</Situacao><b title={f.nome}>{f.nome}</b>
            <button type="button" className="btn sm" onClick={() => { verPdfDepois(f.id); irPara('externos'); }}>Ver</button>
          </li>
        ))}
      </ul>
      {itens.length > 6 && <button type="button" className="pst-link" onClick={() => irPara('externos')}>E mais {itens.length - 6} em Documentos externos</button>}
    </section>
  );
}
