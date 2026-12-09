/* Testes da v0.6.165 (0.8.0a): a equação do Word (OMML) lida, editada e gravada; o desenho em MathML; as galerias. Falha na v0.6.164. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as M from '../../src/documento/equacaoModelo.js';
import { mmlDaEquacao } from '../../src/documento/equacaoMml.js';
import { PRONTAS, ESTRUTURAS_EQ, SIMBOLOS_EQ, modeloPorId, frac, sup } from '../../src/documento/equacaoGalerias.js';

const R = '<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr>';
const r = (t) => `<m:r>${R}<m:t>${t}</m:t></m:r>`;
/* como o Word grava: xmlns na raiz do documento, m:ctrlPr nas propriedades, m:argPr e marcas no meio */
const WORD = `<m:oMathPara><m:oMathParaPr><m:jc m:val="left"/></m:oMathParaPr><m:oMath>${r('x=')}<m:f><m:fPr><m:ctrlPr>${R}</m:ctrlPr></m:fPr><m:num>${r('−b±')}<m:rad><m:radPr><m:degHide m:val="1"/><m:ctrlPr>${R}</m:ctrlPr></m:radPr><m:deg/><m:e><m:sSup><m:e>${r('b')}</m:e><m:sup>${r('2')}</m:sup></m:sSup>${r('−4ac')}</m:e></m:rad></m:num><m:den>${r('2a')}</m:den></m:f><w:bookmarkStart w:id="0" w:name="eq"/><m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="2"/><m:mcJc m:val="center"/></m:mcPr></m:mc></m:mcs></m:mPr><m:mr><m:e>${r('1')}</m:e><m:e>${r('0')}</m:e></m:mr><m:mr><m:e>${r('0')}</m:e><m:e>${r('1')}</m:e></m:mr></m:m></m:oMath></m:oMathPara>`;

test('v0.6.165: lê a equação do Word e grava igual (propriedades, marcas, matriz em linhas)', () => {
  const eq = M.lerEquacao(WORD);
  assert.equal(eq.para, true);
  assert.equal(M.justificacao(eq), 'left');
  const g = M.gravarEquacao(eq);
  assert.ok(g.includes('<m:fPr><m:ctrlPr>') && g.includes('<w:bookmarkStart w:id="0" w:name="eq"/>') && (g.match(/<m:mr>/g) || []).length === 2);
  assert.equal(M.gravarEquacao(M.lerEquacao(g)), g, 'gravar duas vezes dá o mesmo');
  assert.ok(M.textoDaEquacao(eq).startsWith('x=−b±'));
});

test('v0.6.165: cada caractere é um item; o mesmo formato vira um trecho só ao gravar', () => {
  const eq = M.lerEquacao(`<m:oMath>${r('ab')}${r('c')}</m:oMath>`);
  assert.deepEqual(eq.maths[0].row.map((x) => x.c), ['a', 'b', 'c']);
  assert.equal(M.gravarEquacao(eq), `<m:oMath>${r('abc')}</m:oMath>`);
});

test('v0.6.165: o cursor anda pela direita e pela esquerda entrando e saindo da fração; sai da equação no fim', () => {
  const eq = M.lerEquacao(`<m:oMath>${r('x')}<m:f><m:num>${r('a')}</m:num><m:den>${r('b')}</m:den></m:f></m:oMath>`);
  const passos = []; let c = M.inicio();
  while (c) { passos.push(M.chave(c.p) + ':' + c.i); c = M.direita(eq, c); }
  assert.deepEqual(passos, ['0:0', '0:1', '0.1.0:0', '0.1.0:1', '0.1.1:0', '0.1.1:1', '0:2']);
  const volta = []; c = M.fim(eq);
  while (c) { volta.push(M.chave(c.p) + ':' + c.i); c = M.esquerda(eq, c); }
  assert.deepEqual(volta, ['0:2', '0.1.1:1', '0.1.1:0', '0.1.0:1', '0.1.0:0', '0:1', '0:0']);
});

test('v0.6.165: setas para cima e para baixo: numerador e denominador, expoente e base, linhas da matriz', () => {
  const eq = M.lerEquacao(WORD);
  assert.deepEqual(M.vizinhoVertical(eq, [0, 2, 0], 1), [0, 2, 1]);
  assert.deepEqual(M.vizinhoVertical(eq, [0, 2, 1], -1), [0, 2, 0]);
  assert.deepEqual(M.vizinhoVertical(eq, [0, 2, 0, 3, 1, 0, 0], -1), [0, 2, 0, 3, 1, 0, 1], 'da base para o expoente');
  assert.deepEqual(M.vizinhoVertical(eq, [0, 4, 1], 1), [0, 4, 3], 'matriz 2×2: desce uma linha');
  assert.equal(M.vizinhoVertical(eq, [0], 1), null);
});

test('v0.6.165: inserir estrutura com algo escolhido põe o escolhido no lugar principal (fração = em cima, raiz = dentro)', () => {
  let eq = M.lerEquacao(`<m:oMath>${r('a+b')}</m:oMath>`);
  const x = M.inserirItens(eq, { p: [0], i: 3 }, [frac()], { p: [0], a: 0, b: 3 });
  assert.equal(M.gravarEquacao(x.eq).replace(/<m:r>.*?<m:t>(.*?)<\/m:t><\/m:r>/g, '[$1]'), '<m:oMath><m:f><m:num>[a+b]</m:num><m:den></m:den></m:f></m:oMath>');
  assert.deepEqual(x.c, { p: [0, 0, 1], i: 0 }, 'o cursor vai para o primeiro lugar vazio (o de baixo)');
  eq = M.lerEquacao(`<m:oMath>${r('x')}</m:oMath>`);
  const y = M.inserirItens(eq, { p: [0], i: 1 }, [sup()]);
  assert.deepEqual(y.c, { p: [0, 1, 0], i: 0 });
});

test('v0.6.165: Em Linha e Exibição trocam m:oMath e m:oMathPara levando o xmlns; Justificação grava m:jc', () => {
  const nova = M.lerEquacao(`<m:oMath xmlns:m="${M.NS_M}">${r('x')}</m:oMath>`);
  const ex = M.comExibicao(nova, true);
  assert.ok(M.gravarEquacao(ex).startsWith(`<m:oMathPara xmlns:m="${M.NS_M}"><m:oMath>`));
  const j = M.comJustificacao(ex, 'right');
  assert.ok(M.gravarEquacao(j).includes('<m:oMathParaPr><m:jc m:val="right"/></m:oMathParaPr>'));
  assert.equal(M.justificacao(M.comJustificacao(j, 'center')), 'center');
  const lin = M.comExibicao(j, false);
  assert.ok(M.gravarEquacao(lin).startsWith(`<m:oMath xmlns:m="${M.NS_M}">`) && !M.gravarEquacao(lin).includes('oMathPara'));
});

test('v0.6.165: propriedades da estrutura: lê com padrão, troca, põe e tira (antes do m:ctrlPr, como o Word)', () => {
  const s = M.lerEquacao(WORD).maths[0].row[2];
  assert.equal(M.propDe(s, 'm:type', 'bar'), 'bar');
  const s2 = M.comProp(s, 'm:type', 'lin');
  assert.ok(s2.pr.startsWith('<m:fPr><m:type m:val="lin"/><m:ctrlPr>'));
  assert.equal(M.propDe(M.comProp(s2, 'm:type', null), 'm:type', 'bar'), 'bar');
  const rad = s.a[0].row[3];
  assert.equal(M.propDe(rad, 'm:degHide', '0'), '1');
});

test('v0.6.165: desmontar tira a estrutura e deixa o lugar principal; apagar trecho', () => {
  const eq = M.lerEquacao(`<m:oMath>${r('y')}<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg/><m:e>${r('ab')}</m:e></m:rad></m:oMath>`);
  const d = M.desmontar(eq, [0], 1);
  assert.equal(M.textoDaEquacao(d.eq), 'yab'); assert.deepEqual(d.c, { p: [0], i: 3 });
  assert.equal(M.textoDaEquacao(M.apagarTrecho(d.eq, [0], 0, 2).eq), 'b');
});

test('v0.6.165: o desenho MathML: fração, raiz, somatório com limites, colchetes que crescem, acento, matriz e lugar vazio', () => {
  const m = mmlDaEquacao(WORD);
  assert.ok(m.includes('text-align:left') && m.includes('<mfrac data-p="0" data-i="2">') && m.includes('<msqrt') && m.includes('<mtable') && m.includes('displaystyle="true"'));
  assert.ok(/<mi data-p="0" data-i="0">x<\/mi><mo data-p="0" data-i="1">=<\/mo>/.test(m));
  const n = mmlDaEquacao(`<m:oMath><m:nary><m:naryPr><m:chr m:val="∑"/><m:limLoc m:val="undOvr"/></m:naryPr><m:sub/><m:sup>${r('n')}</m:sup><m:e/></m:nary><m:d><m:dPr><m:begChr m:val="["/><m:endChr m:val="]"/></m:dPr><m:e>${r('x')}</m:e></m:d><m:acc><m:accPr><m:chr m:val="̅"/></m:accPr><m:e>${r('x')}</m:e></m:acc></m:oMath>`);
  assert.ok(n.includes('<munderover><mo largeop="true" movablelimits="false">∑</mo><mrow data-r="0.0.0" class="eq-vazio">'));
  assert.ok(n.includes('<mo fence="true" stretchy="true">[</mo>') && n.includes('<mover data-p="0" data-i="2" accent="true">') && n.includes('‾'));
  assert.ok(mmlDaEquacao(`<m:oMath xmlns:m="${M.NS_M}"></m:oMath>`).includes('Digite a equação aqui.'));
});

test('v0.6.165: as galerias: 13 prontas (9 do Word e 4 de qualidade), as 11 estruturas e 8 grupos de símbolos, todas gravam e leem de volta', () => {
  assert.equal(PRONTAS.length, 13);
  assert.equal(PRONTAS.filter((p) => p.grupo === 'Controle de qualidade').length, 4);
  assert.deepEqual(Object.keys(ESTRUTURAS_EQ), ['fracao', 'indice', 'radical', 'integral', 'operadorGrande', 'colchete', 'funcao', 'acento', 'limite', 'operador', 'matriz']);
  assert.equal(SIMBOLOS_EQ.length, 8);
  let n = 0;
  for (const id of [...PRONTAS.map((p) => p.id), ...Object.values(ESTRUTURAS_EQ).flat().flatMap((g) => g.itens.map((x) => x.id))]) {
    const eq = { para: false, paraAbre: '', paraPr: '', maths: [{ abre: `<m:oMath xmlns:m="${M.NS_M}">`, row: modeloPorId(id) }] };
    const x = M.gravarEquacao(eq);
    assert.equal(M.gravarEquacao(M.lerEquacao(x)), x, id);
    assert.ok(mmlDaEquacao(x).startsWith('<math'), id);
    n++;
  }
  assert.ok(n > 200, 'modelos: ' + n);
  const bh = M.gravarEquacao({ para: false, maths: [{ abre: '<m:oMath>', row: modeloPorId('quadratica') }] });
  assert.ok(bh.includes('<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr>') && bh.includes('<m:t>−b±</m:t>'));
});

/* ---------- v0.6.166 (0.8.0b): o formato linear (Unicode do Word e LaTeX) ---------- */
import { montar, linear, temMontagem } from '../../src/documento/equacaoLinear.js';
const curto = (row) => M.gravarLinha(row).replace(/<m:r>(?:<m:rPr>.*?<\/m:rPr>)?<w:rPr>.*?<\/w:rPr><m:t(?: xml:space="preserve")?>(.*?)<\/m:t><\/m:r>/g, '[$1]').replace(/<m:(\w+)Pr>.*?<\/m:\1Pr>/g, '');
test('v0.6.166: Unicode do Word monta fração, índices, raiz, somatório, função, matriz, acento e \\palavras', () => {
  const casos = {
    'a/b': '<m:f><m:num>[a]</m:num><m:den>[b]</m:den></m:f>',
    '(a+b)/c': '<m:f><m:num>[a+b]</m:num><m:den>[c]</m:den></m:f>',
    'x_i^2': '<m:sSubSup><m:e>[x]</m:e><m:sub>[i]</m:sub><m:sup>[2]</m:sup></m:sSubSup>',
    'mc^2': '[m]<m:sSup><m:e>[c]</m:e><m:sup>[2]</m:sup></m:sSup>',
    '10^3': '<m:sSup><m:e>[10]</m:e><m:sup>[3]</m:sup></m:sSup>',
    '√(3&x)': '<m:rad><m:deg>[3]</m:deg><m:e>[x]</m:e></m:rad>',
    '∑_(i=1)^n▒x_i': '<m:nary><m:sub>[i=1]</m:sub><m:sup>[n]</m:sup><m:e><m:sSub><m:e>[x]</m:e><m:sub>[i]</m:sub></m:sSub></m:e></m:nary>',
    'sin x': '<m:func><m:fName>[sin]</m:fName><m:e>[x]</m:e></m:func>',
    '■(1&0@0&1)': '<m:m><m:mr><m:e>[1]</m:e><m:e>[0]</m:e></m:mr><m:mr><m:e>[0]</m:e><m:e>[1]</m:e></m:mr></m:m>',
    '\\alpha+\\beta': '[α+β]',
    'x\\bar': '<m:acc><m:e>[x]</m:e></m:acc>',
    '(a)': '<m:d><m:e>[a]</m:e></m:d>',
  };
  for (const [t, esperado] of Object.entries(casos)) assert.equal(curto(montar(t, 'unicode')), esperado, t);
});
test('v0.6.166: LaTeX monta \\frac, ^{}, \\sqrt[3]{}, \\sum_{}^{}, pmatrix, \\left( \\right), \\lim_{} e \\text{}', () => {
  const casos = {
    '\\frac{a}{b}': '<m:f><m:num>[a]</m:num><m:den>[b]</m:den></m:f>',
    'x^{2}+\\sqrt[3]{y}': '<m:sSup><m:e>[x]</m:e><m:sup>[2]</m:sup></m:sSup>[+]<m:rad><m:deg>[3]</m:deg><m:e>[y]</m:e></m:rad>',
    '\\sum_{i=1}^{n} x_i': '<m:nary><m:sub>[i=1]</m:sub><m:sup>[n]</m:sup><m:e><m:sSub><m:e>[x]</m:e><m:sub>[i]</m:sub></m:sSub></m:e></m:nary>',
    '\\begin{pmatrix}a&b\\\\c&d\\end{pmatrix}': '<m:d><m:e><m:m><m:mr><m:e>[a]</m:e><m:e>[b]</m:e></m:mr><m:mr><m:e>[c]</m:e><m:e>[d]</m:e></m:mr></m:m></m:e></m:d>',
    '\\left(\\frac{1}{2}\\right)': '<m:d><m:e><m:f><m:num>[1]</m:num><m:den>[2]</m:den></m:f></m:e></m:d>',
    '\\lim_{n\\to\\infty} a_n': '<m:func><m:fName><m:limLow><m:e>[lim]</m:e><m:lim>[n→∞]</m:lim></m:limLow></m:fName><m:e><m:sSub><m:e>[a]</m:e><m:sub>[n]</m:sub></m:sSub></m:e></m:func>',
  };
  for (const [t, esperado] of Object.entries(casos)) assert.equal(curto(montar(t, 'latex')), esperado, t);
  assert.ok(M.gravarLinha(montar('\\text{se } x', 'latex')).includes('<m:rPr><m:nor/></m:rPr>'));
});
test('v0.6.166: Linear e Profissional vão e voltam iguais (as prontas e as estruturas, nos dois formatos)', () => {
  let n = 0;
  for (const id of ['quadratica', 'binomial', 'fourier', 'media', 'desvio', 'cv', 'erro', 'pitagoras', 'taylor', 'mat.2x3', 'rd.g', 'ix.subsup', 'cs.2', 'lm.lim']) {
    for (const f of ['unicode', 'latex']) {
      const row = modeloPorId(id), t1 = linear(row, f), t2 = linear(montar(t1, f), f);
      assert.equal(t2, t1, `${id} (${f}): ${t1}`);
      n++;
    }
  }
  assert.equal(n, 28);
  assert.ok(temMontagem('x^2', 'unicode') && temMontagem('\\frac{1}{2}', 'latex') && !temMontagem('x+1', 'unicode'));
});
