/* Vértice Docs v0.6.278 — no Início, uma linha quando faz tempo que não se guarda uma cópia; e a cópia do dia na pasta escolhida. */
import { useEffect, useRef, useState } from 'react';
import { Icone } from '../ui/comum.jsx';
import { ehDemo } from '../nucleo/armazem.js';
import { estadoCopia, marcarCopia, horaDeLembrar } from './quando.js';
import './lembrete.css';

export function LembreteCopia({ fichas, cx }) {
  const [e, setE] = useState(estadoCopia); useEffect(() => { const f = () => setE(estadoCopia()); addEventListener('vt-copia', f); return () => removeEventListener('vt-copia', f); }, []);
  if (ehDemo() || !cx.pode('arquivo.criar')) return null; const d = e.pasta && e.pedePermissao ? 'permissao' : horaDeLembrar(e, fichas); if (d === null) return null;
  return (
    <div className="copia-lembra" role="note" data-copia-lembra>
      <Icone n="aviso" /><span>{d === 'permissao' ? <>A cópia de segurança do dia espera a sua permissão para gravar na pasta <b>{e.pasta}</b>.</> : d === 'nunca' ? 'Seus arquivos estão só neste aparelho. Guarde uma cópia de segurança.' : <>Sua última cópia de segurança tem <b>{d} dias</b>.</>}</span>
      <button type="button" className="btn sm" onClick={() => cx.executar('app.copia')}>Ver</button>
      <button type="button" className="btn sm" onClick={() => marcarCopia({ adiado: Date.now(), pedePermissao: false })}>Lembrar depois</button>
    </div>
  );
}
/** A cópia do dia: com o app aberto e à vista, uns segundos depois de abrir e de hora em hora. */
export function usarCopiaDoDia(banco, demo) {
  const b = useRef(banco); b.current = banco;
  useEffect(() => {
    if (demo) return undefined; if (!estadoCopia().desde) marcarCopia({ desde: Date.now() });
    const ver = () => { if (document.visibilityState === 'visible' && estadoCopia().pasta) import('./fazerCopia.js').then((m) => m.copiaDoDia(b.current)).catch(() => {}); };
    const t = setTimeout(ver, 25000), i = setInterval(ver, 3600000); return () => { clearTimeout(t); clearInterval(i); };
  }, [demo]);
}
