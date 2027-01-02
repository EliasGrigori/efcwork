/* v0.6.336: Temas, Cores e Fontes da planilha. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mudarTema, nomesAtuais, paletaDoTema, trocador, trocarCores } from '../../src/planilha/temaPlanilha.js';
import { coresDoTema } from '../../src/planilha/tabelaEstilo.js';
import { Motor } from '../../src/planilha/motor.js';
import { lerXlsx } from '../../src/planilha/xlsx/ler.js';
import { gravarXlsx } from '../../src/planilha/xlsx/gravar.js';

const amostra = async () => (await lerXlsx(new Uint8Array(readFileSync(new URL('../amostras/amostra-tema.xlsx', import.meta.url))))).conteudo;
const com = (c, mud) => { const n = structuredClone(c); for (const [k, v] of Object.entries(mud)) { const p = k.split('.').slice(1); let o = n; while (p.length > 1) o = o[p.shift()]; if (v === undefined) delete o[p[0]]; else o[p[0]] = v; } return n; };
test('o tema troca a cor do tema e os tons dela; a cor fixa e o original ficam', async () => {
  const c = await amostra(), antes = JSON.stringify(c), r = mudarTema(c, { tema: 'Faceta' }), n = com(c, r.mud), id = n.ordem[0], e = (q, k) => q.estilos[q.abas[id].cel[k].s]; assert.equal(JSON.stringify(c), antes); assert.equal(nomesAtuais(c).tema, 'Office 2007 - 2010'); assert.equal(nomesAtuais(n).tema, 'Faceta'); assert.equal(e(c, 'E1').fundo, '#b9cde5'); assert.notEqual(e(n, 'E1').fundo, '#b9cde5'); assert.equal(e(n, 'E1').cor, '#54a021'); assert.equal(e(n, 'E2').fundo, '#ffff00'); assert.equal(coresDoTema(n)[4], '90C226');
  const s = (q) => q.abas[id].objs[0].g.plano.grupos[0].series.map((x) => x.preench.cor); assert.deepEqual(s(c), ['#4f81bd', '#c0504d']); assert.deepEqual(s(n), ['#90c226', '#54a021']); assert.equal(n.fonteBase, nomesAtuais(n).fontes && n.fonteBase); assert.deepEqual(mudarTema(n, { tema: 'Faceta' }).mud, {});
  /* ida e volta: o arquivo sai com o tema novo, e o XML do gráfico segue o do Excel (aponta para o tema) */
  const g = await gravarXlsx(n, new Motor(n)), v = (await lerXlsx(g.bytes)).conteudo; assert.equal(nomesAtuais(v).cores, 'Faceta'); assert.deepEqual(s(v), ['#90c226', '#54a021']); assert.match(n.abas[id].objs[0].g.xo, /schemeClr val="accent1"/);
});
test('só cores, só fontes, planilha sem tema e a paleta', () => {
  const c = { v: 1, ordem: ['a'], fonteBase: 'Calibri', estilos: [{}, { cor: '#4472c4' }, { fonte: 'Calibri Light', b: true }, { fonte: 'Arial' }], abas: { a: { id: 'a', nome: 'A', cor: '#ed7d31', cel: { A1: { v: 'ab', rt: [{ t: 'a', cor: '#4472c4' }, { t: 'b' }] } } } } }; let r = mudarTema(c, { cores: 'Azul' }).mud; assert.equal(r['conteudo.estilos'][1].cor, '#0f6fc6'); assert.equal(r['conteudo.abas.a.cor'], '#009dd9'); assert.equal(r['conteudo.abas.a.cel.A1'].rt[0].cor, '#0f6fc6'); assert.ok(!('conteudo.fonteBase' in r));
  r = mudarTema(c, { fontes: 'Georgia' }).mud; assert.equal(r['conteudo.fonteBase'], 'Georgia'); assert.equal(r['conteudo.estilos'][2].fonte, 'Georgia'); assert.equal(r['conteudo.estilos'][3].fonte, 'Arial'); assert.equal(r['conteudo.estilos'][1].cor, '#4472c4'); const p = paletaDoTema(c); assert.deepEqual([p.length, p[0].length, p[4][0][0], p[4][1][1]], [10, 6, '#4472c4', 'Destaque 1, mais claro 80%']);
  const f = trocador(coresDoTema(c), coresDoTema(c)); assert.equal(f('#4472c4'), '#4472c4'); const o = { a: ['#111111', { b: 'x' }] }; assert.equal(trocarCores(o, f), o);
});
test('v0.6.340: Efeitos do tema: a forma que segue o tema ganha a sombra; a de efeito próprio fica', async () => {
  const T = await import('../../src/planilha/temaPlanilha.js'), { planilhaVazia, normalizarPlanilha } = await import('../../src/planilha/modelo.js'), { novaForma } = await import('../../src/planilha/formas.js'), c = normalizarPlanilha(planilhaVazia()), id = c.ordem[0], f = novaForma('rect', { l: 0, c: 0 }, 'f1'), g = novaForma('rect', { l: 5, c: 0 }, 'f2'); f.partes[0].efT = 1; delete f.partes[0].efeito; delete g.partes[0].efeito; c.abas[id].objs = [f, g];
  const r = T.mudarTema(c, { efeitos: 'Sombra Extrema' }).mud, o = r[`conteudo.abas.${id}.objs`]; assert.deepEqual(o[0].partes[0].efeito.sombra, { cor: '#000000', alfa: 0.45, blur: 4, dist: 3, dir: 45 }); assert.equal(o[1].partes[0].efeito, undefined); assert.match(r['conteudo.temaXml'], /<a:fmtScheme name="Sombra Extrema">/); assert.equal(T.nomesAtuais({ ...c, temaXml: r['conteudo.temaXml'] }).efeitos, 'Sombra Extrema'); assert.deepEqual(T.efeitoDoTema(r['conteudo.temaXml'].replace(/<a:effectStyleLst>[\s\S]*?<\/a:effectStyleLst>/, ''), 1), undefined);
});
