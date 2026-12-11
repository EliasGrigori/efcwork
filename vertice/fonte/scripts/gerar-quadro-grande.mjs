/* Vértice Docs v0.6.179 (0.8.4a): monta um quadro grande de teste (dados inventados) com as regras do próprio app (modelo.js):
   N post-its em grade (os 500 primeiros também no Kanban, nas 3 colunas), um mapa mental de 150 cartões ligados por setas, um
   fluxograma de 100 formas, 2 raias, 3 páginas e textos soltos. Sai um JSON com o conteúdo do quadro.
   Uso: node scripts/gerar-quadro-grande.mjs <saída.json> [post-its=1000] */
import { writeFileSync } from 'node:fs';
import { conteudoQuadroVazio, novoItem, novaSeta } from '../src/quadro/modelo.js';

const saida = process.argv[2] || 'quadro-grande.json';
const N = Number(process.argv[3] || 1000);
let semente = 11;
const sorte = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
const c = conteudoQuadroVazio();
let id = 0;
const aplicar = (r) => { for (const [k, v] of Object.entries(r.mudancas)) { if (k === 'seq') c.seq = v; else { const [, chave] = k.split('.'); (k.startsWith('itens.') ? c.itens : c.setas)[chave] = v; } } return r.item || r.seta; };
const item = (tipo, campos) => aplicar(novoItem(c, tipo, campos, { id: 'g' + (++id).toString(36) }));
const seta = (de, para, campos = {}) => aplicar(novaSeta(c, de, para, campos, { id: 's' + (++id).toString(36) }));
const SETORES = ['Packing', 'Câmara fria', 'Laboratório', 'Campo 1', 'Campo 2', 'Expedição'];
const CORES = ['amarelo', 'verde', 'azul', 'rosa', 'laranja', 'lilas'];

/* fundo: 2 raias e 3 páginas */
item('raia', { x: -60, y: -260, w: 4200, h: 200, texto: 'Raia do recebimento' });
item('raia', { x: -60, y: -40, w: 4200, h: 200, texto: 'Raia da expedição' });
for (let k = 0; k < 3; k++) item('pagina', { x: 4400 + k * 620, y: -260, w: 560, h: 380, texto: 'Página ' + (k + 1) });
/* post-its em grade (40 por linha) */
const colunas = c.colunas.map((k) => k.id);
for (let i = 0; i < N; i++) {
  const linha = Math.floor(i / 40), col = i % 40;
  item('postit', { x: col * 200, y: 240 + linha * 160, texto: `Inspeção ${i + 1}: ${SETORES[i % SETORES.length]} (lote ${100 + (i % 37)})`, cor: CORES[i % CORES.length], ...(i < 500 ? { col: colunas[i % 3] } : {}) });
}
const baseY = 240 + Math.ceil(N / 40) * 160 + 200;
/* mapa mental: raiz, 5 ramos, 29 folhas em cada (150 cartões) */
const raiz = item('postit', { x: 2400, y: baseY + 1200, texto: 'Plano da safra (mapa)', cor: 'laranja' });
for (let r = 0; r < 5; r++) {
  const ramo = item('postit', { x: 2700 + r * 900, y: baseY + 200, texto: 'Ramo ' + (r + 1), cor: 'verde' });
  seta(raiz.id, ramo.id);
  for (let f = 0; f < 29; f++) { const folha = item('postit', { x: 2700 + r * 900 + 220 * (f % 3), y: baseY + 400 + Math.floor(f / 3) * 170, texto: `Tarefa ${r + 1}.${f + 1}`, cor: 'azul' }); seta(ramo.id, folha.id); }
}
/* fluxograma: 100 formas ligadas em fila */
let ant = null;
const FORMAS = ['inicio', 'processo', 'decisao', 'dados'];
for (let k = 0; k < 100; k++) {
  const f = item(k === 0 ? 'inicio' : FORMAS[1 + (k % 3)], { x: (k % 20) * 210, y: baseY + 2400 + Math.floor(k / 20) * 160, texto: 'Passo ' + (k + 1) });
  if (ant) seta(ant.id, f.id, { rotulo: k % 7 === 0 ? 'Sim' : '' });
  ant = f;
}
/* setas soltas entre post-its vizinhos (para chegar a ~350 no total) */
const ps = Object.values(c.itens).filter((x) => x.tipo === 'postit' && x.y < baseY);
for (let k = 0; k < 96 && k * 9 + 1 < ps.length; k++) seta(ps[k * 9].id, ps[k * 9 + 1].id);
for (let k = 0; k < 20; k++) item('texto', { x: 8200 + (k % 4) * 240, y: 240 + Math.floor(k / 4) * 80, texto: 'Observação ' + (k + 1) + ' (texto solto)' });
void sorte;
writeFileSync(saida, JSON.stringify(c));
console.log(`${Object.keys(c.itens).length} itens, ${Object.keys(c.setas).length} setas, ${(JSON.stringify(c).length / 1024).toFixed(0)} KB em ${saida}`);
