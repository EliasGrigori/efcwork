/* v0.6.290: propor mudança no Documento (propostaDoc.js), parte sem tela, nos documentos inventados das amostras. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { conteudoDoDocx } from '../../src/documento/conteudo.js';
import { paragrafosDe, comTexto, itensDe, avaliar, aplicarItens, textoComSinais, paraMostrar, podeTirar, rascunhoDe } from '../../src/documento/propostaDoc.js';
const dir = new URL('../amostras/', import.meta.url), abre = async (n) => (await conteudoDoDocx(new Uint8Array(readFileSync(new URL(n, dir))), { nome: n })).corpo;
const P = (...itens) => ({ tipo: 'p', abre: '<w:p>', pPr: '', bruto: '', assin: '', itens }), T = (texto, rPr = '') => ({ tipo: 'texto', texto, rPr }), N = '<w:rPr><w:b/></w:rPr>';
const corpo = (...blocos) => ({ antes: '', depois: '', blocos }), textos = (c) => paragrafosDe(c).lista.map((x) => x.t);

test('a palavra que ficou guarda a letra; a nova pega a do lado; a imagem nunca se perde', () => {
  const img = { tipo: 'ilha', nome: 'w:r', bruto: '<w:r><w:drawing/></w:r>', texto: '' }, p = P(T('Dosar '), T('100 ppm', N), img, T(' de cloro.')), t = textoComSinais(p);
  assert.equal(paraMostrar(t.t, t.partes), 'Dosar 100 ppm[imagem] de cloro.');
  const q = comTexto(p, t.t.replace('100', '150').replace('de cloro', 'de cloro ativo'));
  assert.deepEqual(q.itens.map((i) => [i.texto, i.rPr]), [['Dosar ', ''], ['150 ppm', N], ['', undefined], [' de cloro ativo.', '']]);
});
test('comentário e indicador sem corpo continuam no lugar', () => {
  const m = { tipo: 'ilha', nome: 'w:bookmarkStart', bruto: '<w:bookmarkStart w:id="1" w:name="a"/>', texto: '' }, q = comTexto(P(T('Um '), m, T('dois três')), 'Um dois quatro');
  assert.deepEqual(q.itens.map((i) => i.nome || i.texto), ['Um ', 'w:bookmarkStart', 'dois quatro']);
});
test('documento que mudou depois da proposta: acha o parágrafo noutro lugar, diz o que já está e o que alguém mexeu', () => {
  const c = corpo(P(T('Primeiro ponto')), P(T('Lavar por 10 minutos em água corrente')), P(T('Enxaguar bem')), P(T('Fim')));
  const l = paragrafosDe(c).lista, it = itensDe(l, { textos: { 2: 'Lavar por 15 minutos em água corrente', 3: null, 4: 'Fim do teste' }, novos: [{ n: 1, texto: 'Novo A' }, { n: 1, texto: 'Novo B' }] });
  assert.deepEqual(it.map((x) => x.cel), ['NA1', 'NB1', 'P2', 'P3', 'P4']);
  assert.deepEqual(textos(aplicarItens(c, avaliar(c, it))), ['Primeiro ponto', 'Novo A', 'Novo B', 'Lavar por 15 minutos em água corrente', 'Fim do teste']);
  const d = corpo(P(T('Capa nova')), c.blocos[0], P(T('Lavar por 12 minutos em água corrente')), c.blocos[2], P(T('Fim do teste'))), a = avaliar(d, it);
  assert.deepEqual(a.map((x) => x.sit), ['ok', 'ok', 'mudou', 'ok', 'ja']); assert.equal(a[2].agora, 'Lavar por 12 minutos em água corrente');
  assert.deepEqual(avaliar(corpo(P(T('Outra coisa'))), it).map((x) => x.sit), ['sem', 'sem', 'sem', 'sem', 'sem']);
  const feito = aplicarItens(c, avaliar(c, it)); assert.ok(avaliar(feito, it).every((x) => x.sit === 'ja' || x.cel === 'P3'));
  const r = rascunhoDe(d, it); assert.deepEqual([r.novos.length, Object.keys(r.textos).length, r.fora], [2, 1, 1]);
});
test('nas amostras: 60 propostas ao acaso por documento, só o que foi pedido muda', async () => {
  let s = 5; const rnd = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }, n = (k) => Math.floor(rnd() * k);
  for (const nome of readdirSync(dir).filter((x) => x.endsWith('.docx'))) {
    const c = await abre(nome), { lista } = paragrafosDe(c); assert.ok(lista.length, nome);
    for (let v = 0; v < 60; v++) {
      const textosR = {}, novos = [], esp = lista.map((x) => [x.t]);
      for (let q = 0; q < 1 + n(4); q++) { const x = lista[n(lista.length)]; if (textosR[x.n] !== undefined) continue; if (rnd() < 0.2 && podeTirar(x)) { textosR[x.n] = null; esp[x.n - 1][0] = null; } else { const i = n(x.t.length + 1), j = Math.min(x.t.length, i + n(9)); const fica = [...x.t.slice(i, j)].filter((ch) => ch >= '\ue000' && ch <= '\uf8ff').join(''), t = x.t.slice(0, i) + fica + 'zz' + n(99) + ' ' + x.t.slice(j); textosR[x.n] = t; esp[x.n - 1][0] = t; } }
      if (rnd() < 0.5) { const x = lista[n(lista.length)]; novos.push({ n: x.n, texto: 'Parágrafo novo ' + v }); esp[x.n - 1].push('Parágrafo novo ' + v); }
      const it = JSON.parse(JSON.stringify(itensDe(lista, { textos: textosR, novos }))), av = avaliar(c, it); assert.ok(av.every((x) => x.sit === 'ok'), nome + JSON.stringify(av.filter((x) => x.sit !== 'ok')));
      const f = aplicarItens(c, av), quer = esp.flat().filter((x) => x !== null);
      /* parágrafos iguais no documento: o alvo pode ser outro de mesmo texto e lugar mais perto; aqui o número é o mesmo */
      assert.deepEqual(textos(f), quer, nome);
      const mexidos = new Set([...Object.keys(textosR).map(Number), ...novos.map((x) => x.n)].map((k) => lista[k - 1].bloco)); const iguais = c.blocos.filter((_, i) => !mexidos.has(i)).map((b) => JSON.stringify(b.bruto)), depois = new Set(f.blocos.map((b) => JSON.stringify(b.bruto))); assert.ok(iguais.every((b) => depois.has(b)), nome + ': outro bloco mudou');
      aplicarItens(c, av, { autor: 'Rui' });
    }
  }
});
