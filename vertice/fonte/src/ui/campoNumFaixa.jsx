/* Vértice Docs · faixa (v0.6.108): campo de número com setinhas (Layout › Parágrafo do Word: Recuo em cm e Espaçamento em pt)
   e a setinha do canto do grupo que abre a janela completa (Parágrafo, Configurar Página). */
import { useEffect, useState } from 'react';
import { Icone } from './comum.jsx';
import { NUMEROS_FAIXA } from './faixaMenus.js';

const mostra = (n, casas) => (n == null || !Number.isFinite(Number(n)) ? '' : String(Math.round(Number(n) * 10 ** casas) / 10 ** casas).replace('.', ','));

export function CampoNumFaixa({ chave, cx }) {
  const c = NUMEROS_FAIXA[chave];
  const v = cx.valorDe ? cx.valorDe(c.valor) : undefined;
  const [texto, setTexto] = useState(mostra(v, c.casas));
  const [editando, setEditando] = useState(false);
  useEffect(() => { if (!editando) setTexto(mostra(v, c.casas)); }, [v, editando, c.casas]);
  const bloq = cx.bloqueado(c.cmd);
  const aplicar = (n) => { if (n == null || !Number.isFinite(n)) return; cx.executar(`${c.cmd}|${Math.min(c.max, Math.max(c.min, n))}`); };
  const lido = () => { const n = Number(String(texto).replace(',', '.').replace(/[^\d.-]/g, '')); return String(texto).trim() === '' ? null : n; };
  const passo = (s) => { const n = (lido() ?? Number(v) ?? 0) + s * c.passo; setEditando(false); aplicar(Math.round(n * 100) / 100); };
  return (
    <span className="rb-num" data-num={chave} data-dica={c.dica} title={bloq || undefined}>
      <span className="rb-num-r">{c.rotulo}</span>
      <input type="text" inputMode="decimal" value={texto} disabled={!!bloq} aria-label={c.nome} data-num-campo={chave}
        onFocus={() => setEditando(true)} onChange={(e) => setTexto(e.target.value)}
        onBlur={() => { setEditando(false); if (texto !== mostra(v, c.casas)) aplicar(lido()); }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { e.preventDefault(); setEditando(false); aplicar(lido()); e.currentTarget.blur(); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); passo(1); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); passo(-1); }
          else if (e.key === 'Escape') { setEditando(false); setTexto(mostra(v, c.casas)); e.currentTarget.blur(); }
        }} />
      <span className="rb-num-u">{c.unidade}</span>
      <span className="rb-num-s">
        <button type="button" tabIndex={-1} aria-label={c.nome + ': mais'} disabled={!!bloq} data-num-mais={chave} onClick={() => passo(1)}><Icone n="chevronBaixo" /></button>
        <button type="button" tabIndex={-1} aria-label={c.nome + ': menos'} disabled={!!bloq} data-num-menos={chave} onClick={() => passo(-1)}><Icone n="chevronBaixo" /></button>
      </span>
    </span>
  );
}

/** a setinha do canto do grupo (abre a janela com tudo do grupo) */
export function LancadorGrupo({ id, nome, cx }) {
  const bloq = cx.bloqueado(id);
  return (
    <button type="button" className="rb-lanca" data-cmd={id} aria-label={nome} title={bloq || nome} disabled={!!bloq} onClick={() => cx.executar(id)}>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="M9 4.5V9H4.5M9 9 3.5 3.5" fill="none" stroke="currentColor" strokeWidth="1.3" /></svg>
    </button>
  );
}
