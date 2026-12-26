/* Vértice Docs · v0.6.270: as propostas de revisão que moram no Cwork (porta 'revisoes', vtrev.js dele, Cwork v0.6.104 em diante).
   Sem a porta (Cwork antigo ou fora dele), portaRevisoes() é null e o "Propor mudança" não aparece. */
import { useEffect, useState } from 'react';
import { ponteDoCwork } from '../nucleo/loginCwork.js';

export function portaRevisoes() { try { const p = ponteDoCwork(), r = p && p.revisoes; return r && typeof r.pedir === 'function' && typeof r.listar === 'function' ? r : null; } catch { return null; } }
const lista = (arq) => { try { const p = portaRevisoes(); return p ? p.listar(arq) || [] : []; } catch { return []; } };

/** As propostas deste documento que a pessoa pode ver (as dela; quem decide, as que esperam por ele), da mais nova para a mais velha. */
export function usarRevisoes(arq) {
  const [l, setL] = useState(() => (arq ? lista(arq) : []));
  useEffect(() => {
    const ler = () => setL(arq ? lista(arq) : []); ler();
    let alvo = null; try { alvo = window.parent !== window ? window.parent : null; if (alvo) alvo.addEventListener('cwork:revisoes', ler); } catch { alvo = null; }
    return () => { try { if (alvo) alvo.removeEventListener('cwork:revisoes', ler); } catch { /* o Cwork foi embora */ } };
  }, [arq]);
  return l.slice().sort((a, b) => String(b.em).localeCompare(String(a.em)));
}

/* as respostas que a pessoa já fechou na tela (neste aparelho) */
const VISTAS = 'efcdocs:revisoes-vistas';
export const respostasVistas = () => { try { return new Set(JSON.parse(localStorage.getItem(VISTAS) || '[]')); } catch { return new Set(); } };
export const marcarVista = (id) => { try { localStorage.setItem(VISTAS, JSON.stringify([...respostasVistas(), id].slice(-200))); } catch { /* aparelho cheio: volta a aparecer */ } };
