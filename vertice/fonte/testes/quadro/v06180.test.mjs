/* Vértice Docs v0.6.180 (0.8.4b): o quadro editável em arquivo (.vquadro) e as raias no PDF. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { paraArquivoQuadro, lerArquivoQuadro, FORMATO_QUADRO } from '../../src/quadro/arquivoQuadro.js';
import { folhas, normalizarQuadro } from '../../src/quadro/modelo.js';
import { quadroTudo, IMAGEM_TESTE } from '../../scripts/gerar-quadro-tudo.mjs';
import { PorId } from '../../src/nucleo/comandos.js';

test('v0.6.180: o .vquadro leva o quadro inteiro e volta igual (com a imagem dentro)', () => {
  const c = quadroTudo();
  const txt = paraArquivoQuadro(c, { nome: 'Inspeção', versao: 'v0.6.180', agora: new Date('2026-12-11T12:00:00Z') });
  const o = JSON.parse(txt);
  assert.equal(o.formato, FORMATO_QUADRO); assert.equal(o.v, 1); assert.equal(o.nome, 'Inspeção'); assert.equal(o.exportadoEm, '2026-12-11T12:00:00.000Z');
  const r = lerArquivoQuadro(txt);
  assert.deepEqual(r.conteudo, c);
  assert.equal(r.nome, 'Inspeção'); assert.equal(r.imagensFora, 0);
  assert.ok(Object.values(r.conteudo.itens).some((i) => i.tipo === 'imagem' && i.src === IMAGEM_TESTE));
});

test('v0.6.180: arquivo mexido não traz imagem de fora nem coisa que o quadro não conhece; arquivo errado explica', () => {
  const c = quadroTudo(), o = JSON.parse(paraArquivoQuadro(c, { nome: 'a/b:c' }));
  const img = Object.values(o.conteudo.itens).find((i) => i.tipo === 'imagem');
  img.src = 'https://exemplo.com/x.png';
  o.conteudo.itens.zz = { id: 'zz', tipo: 'script', x: 0, y: 0 };
  const r = lerArquivoQuadro(JSON.stringify(o));
  assert.equal(r.imagensFora, 1); assert.ok(!('src' in r.conteudo.itens[img.id])); assert.ok(!r.conteudo.itens.zz);
  assert.equal(r.nome, 'a-b-c');
  assert.throws(() => lerArquivoQuadro('texto qualquer'), /não é um quadro/);
  assert.throws(() => lerArquivoQuadro(JSON.stringify({ formato: 'outro', conteudo: {} })), /não é um quadro/);
  assert.throws(() => lerArquivoQuadro(JSON.stringify({ formato: FORMATO_QUADRO, v: 2, conteudo: {} })), /versão mais nova/);
  assert.throws(() => lerArquivoQuadro(''), /vazio/);
});

test('v0.6.180: com uma Página no quadro, a raia fora dela vai para a folha "Fora das páginas"; a raia dentro, para a da página', () => {
  const c = normalizarQuadro({ itens: {
    pg: { id: 'pg', tipo: 'pagina', x: 0, y: 0, w: 560, h: 380, z: 0, texto: 'Página 1' },
    r1: { id: 'r1', tipo: 'raia', x: 20, y: 40, w: 500, h: 100, z: -1, texto: 'Dentro' },
    r2: { id: 'r2', tipo: 'raia', x: 0, y: 800, w: 1300, h: 200, z: -2, texto: 'Fora' },
    a: { id: 'a', tipo: 'postit', x: 50, y: 200, w: 170, h: 130, z: 1, texto: 'A' },
  } });
  const f = folhas(c);
  assert.deepEqual(f.map((x) => x.titulo), ['Página 1', 'Fora das páginas']);
  assert.ok(f[0].ids.has('r1') && f[0].ids.has('a') && !f[0].ids.has('r2'));
  assert.ok(f[1].ids.has('r2'));
});

test('v0.6.180: Exportar e Importar o quadro estão no catálogo, só no Quadro', () => {
  for (const id of ['arquivo.exportarQuadro', 'arquivo.importarQuadro']) { assert.ok(PorId[id], id); assert.equal(PorId[id].chega, 'v0.6.180'); assert.deepEqual(PorId[id].mods, ['postits']); }
});
