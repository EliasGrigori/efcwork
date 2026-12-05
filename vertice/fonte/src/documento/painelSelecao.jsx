/* Vértice Docs · Documento (v0.6.135, 0.7.3e): o Painel de Seleção, como o do Word: as formas, imagens, caixas de texto e grupos
   flutuantes do documento (o de cima primeiro), com o nome (duplo clique renomeia), o olho para Mostrar ou Ocultar, Mostrar Todos,
   Ocultar Todos e as setas para Avançar e Recuar. Carrega só quando abre. */
import { useEffect, useState } from 'react';
import { Icone } from '../ui/comum.jsx';

const ICONE = { imagem: 'imagem', forma: 'n:formasDoc', grupo: 'n:agruparObj' };
export function PainelSelecao({ ed, n, aoFechar }) {
  const [lista, setLista] = useState([]);
  const [editando, setEditando] = useState(null);
  const [nome, setNome] = useState('');
  const escolhido = ed.objetos.escolhidos();
  useEffect(() => { /* relê a lista quando o documento muda (a cada segundo, só com o painel aberto) */
    let vivo = true; const ler = () => ed.objetos.lista().then((l) => { if (vivo) setLista(l); });
    ler(); const t = setInterval(ler, 1000);
    return () => { vivo = false; clearInterval(t); };
  }, [ed, n]);
  const refazer = () => ed.objetos.lista().then(setLista);
  const ordem = (pos, cmd) => { ed.objetos.selecionar(pos); ed.comando(cmd); setTimeout(refazer, 80); };
  return (
    <aside className="dc-painel-sel" data-painel-selecao aria-label="Seleção">
      <header><b>Seleção</b><button type="button" className="btn sm ic" aria-label="Fechar o painel" title="Fechar" onClick={aoFechar}><Icone n="n:x" /></button></header>
      <div className="dc-ps-acoes">
        <button type="button" className="btn sm" data-ps="mostrar" onClick={() => ed.objetos.todos(false).then(refazer)}>Mostrar Todos</button>
        <button type="button" className="btn sm" data-ps="ocultar" onClick={() => ed.objetos.todos(true).then(refazer)}>Ocultar Todos</button>
      </div>
      {!lista.length ? <p className="dc-nota">Nenhuma forma ou imagem flutuante nesta página. Imagens alinhadas com o texto não aparecem aqui, como no Word.</p> : (
        <ul role="listbox" aria-label="Objetos do documento">
          {lista.map((o) => (
            <li key={o.pos} role="option" aria-selected={escolhido.includes(o.pos)} className={[escolhido.includes(o.pos) && 'on', o.oculto && 'oculto'].filter(Boolean).join(' ') || undefined} data-ps-item={o.nome}>
              {editando === o.pos ? ( /* v0.6.143 (Grok 4): o campo fica fora do botão (o Espaço não fecha), começa com o nome escolhido e as teclas não vão para a folha */
                <span className="dc-ps-nome dc-ps-editando">
                  <Icone n={ICONE[o.tipo] || 'n:formasDoc'} />
                  <input autoFocus value={nome} aria-label="Nome do objeto" onFocus={(e) => e.currentTarget.select()} onChange={(e) => setNome(e.target.value)} onBlur={() => { ed.objetos.renomear(o.pos, nome).then(refazer); setEditando(null); }}
                    onKeyDown={(e) => { e.stopPropagation(); if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { e.preventDefault(); setEditando(null); } }} onKeyUp={(e) => e.stopPropagation()} onKeyPress={(e) => e.stopPropagation()} />
                </span>
              ) : (
                <button type="button" className="dc-ps-nome" onClick={() => ed.objetos.selecionar(o.pos)} onDoubleClick={() => { setEditando(o.pos); setNome(o.nome); }}>
                  <Icone n={ICONE[o.tipo] || 'n:formasDoc'} />
                  <span className={o.oculto ? 'oculto' : undefined}>{o.nome}</span>
                </button>
              )}
              <button type="button" className="btn sm ic" data-ps-olho aria-pressed={!o.oculto} aria-label={o.oculto ? 'Mostrar ' + o.nome : 'Ocultar ' + o.nome} title={o.oculto ? 'Mostrar' : 'Ocultar'} onClick={() => ed.objetos.ocultar(o.pos, !o.oculto).then(refazer)}><Icone n={o.oculto ? 'n:olhoFechado' : 'n:olho'} /></button>
            </li>
          ))}
        </ul>
      )}
      <footer>
        <button type="button" className="btn sm" aria-label="Avançar o escolhido" title="Avançar" disabled={!escolhido.length} onClick={() => ordem(escolhido[0], 'imagemDoc.avancar|avancar')}><Icone n="n:avancar" /><span className="dc-ps-rot">Avançar</span></button>
        <button type="button" className="btn sm" aria-label="Recuar o escolhido" title="Recuar" disabled={!escolhido.length} onClick={() => ordem(escolhido[0], 'imagemDoc.recuar|recuar')}><Icone n="n:recuar" /><span className="dc-ps-rot">Recuar</span></button>
      </footer>
    </aside>
  );
}
