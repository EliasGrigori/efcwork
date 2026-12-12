/* v0.6.186 a v0.6.188 (0.8.6, F159) · Gráfico no Quadro: desenho, tabelinha, tipos, ligado à Planilha, contado dos post-its. Dados inventados. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { TIPOS_Q, GRADE_PADRAO_Q, GRADE_QUALIDADE, normalizarGraficoQ, gValido, gradeValida, dadosDaGrade, svgDoGraficoQ, gradeParaTipo, descricaoQ, numeroBr } from '../../src/quadro/graficoQuadro.js';
import { gradeDosPostits, gradeAgora } from '../../src/quadro/graficoPostits.js';
import { gradeDaPlanilha, faixaUsada, mudancasDosLigados, lerFaixaQ } from '../../src/quadro/graficoLigado.js';
import { normalizarQuadro, novoItem, conteudoQuadroVazio, colar, copiar, tamanhoMinimo, TIPOS_ITEM } from '../../src/quadro/modelo.js';
import { COM_TEXTO } from '../../src/quadro/comumQuadro.js';
import { planilhaVazia, normalizarPlanilha } from '../../src/planilha/modelo.js';

test('os 12 tipos: os 8 do Documento e os 4 da qualidade, todos desenham', () => {
  assert.deepEqual(TIPOS_Q.map((t) => t[0]), ['colunas', 'barras', 'linha', 'area', 'pizza', 'rosca', 'dispersao', 'combinado', 'pareto', 'controle', 'histograma', 'velocimetro']);
  for (const [t] of TIPOS_Q) {
    const it = normalizarGraficoQ({ gr: { t, titulo: 'T' }, grade: gradeParaTipo(t, GRADE_PADRAO_Q), w: 420, h: 280 });
    assert.match(svgDoGraficoQ(it), /^<svg[\s\S]*<\/svg>$/, t);
  }
});

test('trocar o tipo com a tabelinha de exemplo troca a tabelinha; com dados da pessoa, não', () => {
  assert.deepEqual(gradeParaTipo('pareto', GRADE_PADRAO_Q), GRADE_QUALIDADE.pareto);
  assert.deepEqual(gradeParaTipo('colunas', GRADE_QUALIDADE.pareto), GRADE_PADRAO_Q);
  const minha = [['', 'Kg'], ['Jan', '3']];
  assert.equal(gradeParaTipo('pareto', minha), minha);
});

test('tabelinha: números do jeito brasileiro; 1ª linha séries, 1ª coluna categorias', () => {
  assert.equal(numeroBr('1.234,5'), 1234.5); assert.equal(numeroBr('2,4'), 2.4); assert.equal(numeroBr('1234.5'), 1234.5); assert.equal(numeroBr('abc'), null);
  const d = dadosDaGrade([['', 'Coletas'], ['Jan', '10'], ['Fev', 14]]);
  assert.deepEqual(d.cats, ['Jan', 'Fev']); assert.equal(d.series.length, 1); assert.deepEqual(d.series[0].vals, [10, 14]);
  assert.match(descricaoQ({ gr: { t: 'colunas', titulo: 'Coletas' }, grade: [['', 'Coletas'], ['Jan', '10'], ['Fev', 14]] }), /Colunas: Coletas, 2 categorias e 1 série/);
});

test('o que vem do arquivo é conferido: tipo desconhecido vira Colunas, cor estranha sai, tabelinha tem limite, ligação sem faixa vira tabelinha', () => {
  const g = gValido({ t: 'radar3d', titulo: 'x'.repeat(300), op: { legenda: 'meio', cores: ['#123456', 'url(x)'], meta: 5, lsc: 'a' } });
  assert.equal(g.t, 'colunas'); assert.equal(g.titulo.length, 120); assert.equal(g.op.legenda, 'baixo'); assert.deepEqual(g.op.cores, ['#123456']); assert.equal(g.op.meta, 5); assert.equal(g.op.lsc, undefined);
  assert.equal(gradeValida(Array(900).fill(['a'])).length, 500);
  assert.equal(gradeValida([Array(40).fill('a')])[0].length, 20);
  const it = normalizarGraficoQ({ origem: 'planilha', lig: { id: 'x', faixa: 'A1:B2;DROP' }, grade: [['a']] });
  assert.equal(it.origem, 'grade'); assert.equal(it.lig, undefined);
  const ok = normalizarGraficoQ({ origem: 'planilha', lig: { id: 'p1', nome: 'P', aba: 'Planilha1', faixa: '$a$1:$b$4' }, grade: [['a']] });
  assert.equal(ok.lig.faixa, 'A1:B4');
  assert.deepEqual(normalizarGraficoQ({ origem: 'postits', conta: { por: 'xyz' } }).conta, { por: 'coluna' });
});

test('no modelo do quadro: item Gráfico, tamanho mínimo, sem escrita direta, a letra estragada não quebra a abertura', () => {
  assert.equal(TIPOS_ITEM.grafico.nome, 'Gráfico');
  const c0 = conteudoQuadroVazio();
  const r = novoItem(c0, 'grafico', { gr: { t: 'pareto' }, grade: GRADE_QUALIDADE.pareto, origem: 'grade' });
  assert.equal(r.item.w, 420); assert.equal(COM_TEXTO(r.item), false); assert.deepEqual(tamanhoMinimo(r.item), { w: 160, h: 110 });
  const c = normalizarQuadro({ itens: { a: { ...r.item, id: 'a', w: 10, fonte: 'grade' }, b: { id: 'b', tipo: 'postit', fonte: 'x' } } });
  assert.equal(c.itens.a.w, 160); assert.equal(c.itens.a.fonte, undefined); assert.equal(c.itens.a.gr.t, 'pareto'); assert.equal(c.itens.b.fonte, undefined);
  const cl = colar({ ...c, seq: 0 }, copiar(c, ['a']));
  const copia = Object.values(cl.mudancas).find((x) => x && x.tipo === 'grafico');
  assert.notEqual(copia.id, 'a'); assert.equal(copia.gr.t, 'pareto');
});

test('contado dos post-its: por coluna do Kanban, por cor, por etiqueta e por situação', () => {
  const c = normalizarQuadro({ itens: [
    { id: 'p1', tipo: 'postit', col: 'c1', cor: 'amarelo' }, { id: 'p2', tipo: 'postit', col: 'c1', cor: 'verde', fr: 'e1' },
    { id: 'p3', tipo: 'postit', col: 'c3', cor: 'amarelo', prazo: '2026-01-01' }, { id: 'p4', tipo: 'postit', col: 'c2', cor: 'amarelo', prazo: '2020-01-01' }],
  colunas: [{ id: 'c1', nome: 'A fazer' }, { id: 'c2', nome: 'Fazendo' }, { id: 'c3', nome: 'Feito' }], etiquetas: [{ id: 'e1', nome: 'Urgente', cor: '#9f1239' }] });
  assert.deepEqual(gradeDosPostits(c, 'coluna'), [['', 'Post-its'], ['A fazer', 2], ['Fazendo', 1], ['Feito', 1]]);
  assert.deepEqual(gradeDosPostits(c, 'cor'), [['', 'Post-its'], ['Amarelo', 3], ['Verde', 1]]);
  assert.deepEqual(gradeDosPostits(c, 'etiqueta'), [['', 'Post-its'], ['Urgente', 1], ['Sem etiqueta', 3]]);
  const s = gradeDosPostits(c, 'situacao', '2026-12-12');
  assert.equal(s[1][0], 'Feito'); assert.equal(s[2][0], 'Vencido'); assert.equal(s[1][1] + s[2][1] + s[3][1], 4);
  assert.deepEqual(gradeAgora(c, { origem: 'postits', conta: { por: 'coluna' } }), gradeDosPostits(c, 'coluna'));
});

const planilha = () => {
  const c = normalizarPlanilha(planilhaVazia()); const cel = c.abas[c.ordem[0]].cel;
  Object.assign(cel, { A1: { v: 'Mês' }, B1: { v: 'Coletas' }, A2: { v: 'Jan' }, B2: { v: 10 }, A3: { v: 'Fev' }, B3: { v: 14 }, A4: { v: 'Total' }, B4: { f: 'SUM(B2:B3)' } });
  return c;
};
test('ligado à Planilha: lê a faixa com as contas da Planilha; sugere a faixa usada; faixa ruim avisa', () => {
  const c = planilha();
  assert.deepEqual(lerFaixaQ('b4:a1'), { l1: 0, c1: 0, l2: 3, c2: 1 });
  assert.equal(faixaUsada(c, 'Planilha1'), 'A1:B4');
  const r = gradeDaPlanilha(c, '', 'A1:B4');
  assert.deepEqual(r.grade, [['Mês', 'Coletas'], ['Jan', 10], ['Fev', 14], ['Total', 24]]);
  assert.match(gradeDaPlanilha(c, '', 'zz').erro, /Faixa inválida/);
  assert.match(gradeDaPlanilha(c, 'Outra', 'A1:B2').erro, /não existe mais/);
  assert.match(gradeDaPlanilha(c, '', 'A1:A900').erro, /grande demais/);
});

test('atualizar as ligadas: muda só o que mudou; a que sumiu fica com os últimos dados e marcada', () => {
  const c = planilha();
  const it = { id: 'g1', tipo: 'grafico', origem: 'planilha', lig: { id: 'p1', nome: 'P', aba: 'Planilha1', faixa: 'A1:B4', em: 'x' }, grade: [['velho']] };
  const r1 = mudancasDosLigados([it], new Map([['p1', { conteudo: c, nome: 'Coletas' }]]), 'agora');
  assert.equal(r1.atualizados, 1); const novo = r1.mudancas['itens.g1'];
  assert.equal(novo.grade[3][1], 24); assert.equal(novo.lig.em, 'agora'); assert.equal(novo.lig.nome, 'Coletas');
  assert.deepEqual(mudancasDosLigados([novo], new Map([['p1', { conteudo: c, nome: 'Coletas' }]])).mudancas, {}, 'sem mudança não grava');
  const r3 = mudancasDosLigados([novo], new Map([['p1', null]]));
  assert.equal(r3.sumiram, 1); assert.equal(r3.mudancas['itens.g1'].lig.sumiu, true); assert.equal(r3.mudancas['itens.g1'].grade[3][1], 24);
});

test('defeito corrigido: pizza com uma fatia de 100% e as outras em zero aparece (era um desenho vazio)', () => {
  const it = normalizarGraficoQ({ gr: { t: 'pizza' }, grade: [['', 'Post-its'], ['A fazer', 5], ['Fazendo', 0], ['Feito', 0]], w: 300, h: 220 });
  const svg = svgDoGraficoQ(it);
  assert.match(svg, /data-parte="ponto:0:0"[^>]*\/>|<path d="M[^"]*A[^"]*A[^"]*"[^>]*data-parte="ponto:0:0"/);
  const d = /<path d="([^"]*)"[^>]*data-parte="ponto:0:0"/.exec(svg)[1];
  assert.ok((d.match(/A/g) || []).length >= 2, 'o círculo inteiro tem dois arcos: ' + d);
});
