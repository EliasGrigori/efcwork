/* Vértice Docs v0.6.179 (0.8.4a): o Quadro grande. A contagem (post-its, formas, setas) fica guardada para o mesmo quadro e é
   refeita quando ele muda; quem mexe no resultado não estraga a próxima. O gerador do quadro grande monta um quadro válido. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { conteudoQuadroVazio, novoItem, novaSeta, contagem, listaItens } from '../../src/quadro/modelo.js';

const com = (c, r) => { const it = { ...c.itens }, st = { ...c.setas }; let seq = c.seq; for (const [k, v] of Object.entries(r.mudancas)) { if (k === 'seq') seq = v; else if (k.startsWith('itens.')) it[k.slice(6)] = v; else st[k.slice(6)] = v; } return { ...c, itens: it, setas: st, seq }; };

test('v0.6.179: contagem guardada para o mesmo quadro e refeita quando ele muda', () => {
  let c = conteudoQuadroVazio();
  c = com(c, novoItem(c, 'postit', { texto: 'A' }));
  c = com(c, novoItem(c, 'processo', { texto: 'B' }));
  const a = contagem(c);
  assert.deepEqual(a, { postits: 1, formas: 1, paginas: 0, itens: 2, setas: 0 });
  a.postits = 99; /* mexer no resultado não estraga a próxima */
  assert.equal(contagem(c).postits, 1);
  const [x, y] = listaItens(c).map((i) => i.id);
  const c2 = com(c, novaSeta(c, x, y));
  assert.equal(contagem(c2).setas, 1);
  assert.equal(contagem(c).setas, 0);
  const c3 = com(c2, novoItem(c2, 'pagina', {}));
  assert.deepEqual(contagem(c3), { postits: 1, formas: 1, paginas: 1, itens: 3, setas: 1 });
});

test('v0.6.179: o gerador do quadro grande monta um quadro válido (setas ligando itens que existem; post-its no Kanban)', () => {
  const arq = join(mkdtempSync(join(tmpdir(), 'qg-')), 'q.json');
  execFileSync('node', [new URL('../../scripts/gerar-quadro-grande.mjs', import.meta.url).pathname, arq, '200']);
  const c = JSON.parse(readFileSync(arq, 'utf8'));
  const n = contagem(c);
  assert.ok(n.postits >= 350 && n.formas === 100 && n.paginas === 3, JSON.stringify(n));
  for (const s of Object.values(c.setas)) assert.ok(c.itens[s.de.id] && c.itens[s.para.id]);
  assert.ok(Object.values(c.itens).filter((i) => i.tipo === 'postit').every((i) => i.col && typeof i.ko === 'number'));
});
