/* Vértice Docs · Quadro (v0.6.181, 0.8.4c): os comandos de Agrupar (grupos.js) e de Organizar em árvore ou grade e Recolher ramos
   (organizarMapa.js). Quadro.jsx chama no começo do trata, como o trataArrumar. */
import { mudancasAgrupar, mudancasDesagrupar, membrosDo } from './grupos.js';
import { mudancasArvore, mudancasGrade, mudancasRecolher } from './organizarMapa.js';

export function trataOrganizar(id, { c, selecionados, aplicarQ, avisar, setSel, somenteLeitura }) {
  const ok = ['organizar.agrupar', 'organizar.desagrupar', 'organizar.arvore', 'organizar.grade', 'organizar.recolher', 'organizar.expandir'];
  if (!ok.includes(id)) return undefined;
  if (somenteLeitura) return true;
  const erro = (m) => { avisar(m, { ic: 'info' }); return true; };
  if (id === 'organizar.agrupar') {
    const r = mudancasAgrupar(c, selecionados); if (r.erro) return erro(r.erro);
    aplicarQ(r.mud, 'Agrupar', 'moveu'); setSel({ itens: Object.keys(r.mud).map((k) => k.slice(6)), seta: null });
    avisar(`${r.n} itens agrupados: um clique escolhe o grupo e arrastar leva todos. Ctrl+Shift+G desagrupa.`, { ic: 'check' });
    return true;
  }
  if (id === 'organizar.desagrupar') { const r = mudancasDesagrupar(c, selecionados); if (r.erro) return erro(r.erro); aplicarQ(r.mud, 'Desagrupar', 'moveu'); return true; }
  if (id === 'organizar.arvore') { const r = mudancasArvore(c, selecionados); if (r.erro) return erro(r.erro); if (Object.keys(r.mud).length) { aplicarQ(r.mud, 'Organizar em árvore', 'moveu'); if (r.volta) avisar(`Há uma seta que volta para o começo do mapa: organizei a partir de "${r.volta}".`, { ic: 'info', longo: true }); } else avisar('O mapa já está organizado em árvore.', { ic: 'info' }); return true; }
  if (id === 'organizar.grade') { const r = mudancasGrade(c, selecionados); if (r.erro) return erro(r.erro); if (Object.keys(r.mud).length) aplicarQ(r.mud, 'Organizar em grade', 'moveu'); else avisar('Os itens já estão em grade.', { ic: 'info' }); return true; }
  const recolher = id === 'organizar.recolher';
  const r = mudancasRecolher(c, selecionados, recolher); if (r.erro) return erro(r.erro);
  aplicarQ(r.mud, recolher ? 'Recolher ramo' : 'Abrir ramo', 'formatou');
  void membrosDo;
  return true;
}
