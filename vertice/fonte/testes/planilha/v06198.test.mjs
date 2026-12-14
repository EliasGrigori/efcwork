/* v0.6.198 (etapa 0.8.10, R51): Colar Especial e Inserir/Excluir células com deslocar, como no Excel 365. Dados inventados. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { colarEspecial } from '../../src/planilha/colarEspecial.js';
import { deslocarCelulas, planoDeslocar } from '../../src/planilha/deslocarCelulas.js';
import { copiar } from '../../src/planilha/operacoes.js';
import { normalizarPlanilha, planilhaVazia } from '../../src/planilha/modelo.js';

const nova = () => { const c = normalizarPlanilha(planilhaVazia()); return { c, a: c.abas.a1 }; };
const aplicar = (c, mud) => { for (const [k, v] of Object.entries(mud)) { const p = k.split('.'); let o = c; for (let i = 1; i < p.length - 1; i++) o = o[p[i]] ??= {}; if (v === undefined) delete o[p[p.length - 1]]; else o[p[p.length - 1]] = v; } };
const um = (f) => ({ l1: f[0], c1: f[1], l2: f[2] ?? f[0], c2: f[3] ?? f[1] });

test('Colar Especial: Valores, Fórmulas e Formatos', () => {
  const { c, a } = nova(); c.estilos.push({ b: 1, nf: '0.00', bd: { t: 1 } });
  Object.assign(a.cel, { A1: { v: 2, s: 1 }, A2: { f: 'A1*3', s: 1 } });
  const clip = copiar(c, 'a1', um([0, 0, 1, 0]), { valor: (x, l) => (l === 0 ? 2 : 6) });
  const val = colarEspecial(c, 'a1', um([0, 2]), clip, { colar: 'valores' }).lote.mudancas();
  assert.deepEqual([val['conteudo.abas.a1.cel.C1'], val['conteudo.abas.a1.cel.C2']], [{ v: 2 }, { v: 6 }]);
  const fo = colarEspecial(c, 'a1', um([0, 2]), clip, { colar: 'formulas' }).lote.mudancas();
  assert.deepEqual(fo['conteudo.abas.a1.cel.C2'], { f: 'C1*3' }, 'a fórmula anda; sem o formato de lá');
  const fm = colarEspecial(c, 'a1', um([0, 2]), clip, { colar: 'formatos' }).lote.mudancas();
  assert.deepEqual(fm['conteudo.abas.a1.cel.C1'], { s: 1 }, 'só o formato');
});
test('Colar Especial: operação com o que já está, ignorar em branco e transpor', () => {
  const { c, a } = nova();
  Object.assign(a.cel, { A1: { v: 10 }, A3: { v: 5 }, C1: { v: 100 }, C2: { v: 7 }, C3: { f: 'B9+1' }, E1: { v: 'texto' } });
  const clip = copiar(c, 'a1', um([0, 0, 2, 0]), { valor: (x, l) => [10, null, 5][l] });
  const motor = { valor: () => 41 };
  const soma = colarEspecial(c, 'a1', um([0, 2]), clip, { colar: 'valores', operacao: 'somar', ignorarBranco: true }, motor).lote.mudancas();
  assert.deepEqual(soma['conteudo.abas.a1.cel.C1'], { v: 110 });
  assert.equal('conteudo.abas.a1.cel.C2' in soma, false, 'em branco não mexe');
  assert.deepEqual(soma['conteudo.abas.a1.cel.C3'], { f: '(B9+1)+5' }, 'fórmula daqui ganha a conta');
  const div = colarEspecial(c, 'a1', um([0, 2]), copiar(c, 'a1', um([1, 0]), { valor: () => null }), { colar: 'valores', operacao: 'dividir' }, motor).lote.mudancas();
  assert.deepEqual(div['conteudo.abas.a1.cel.C1'], { f: '100/0' }, 'dividir por vazio (zero) dá #DIV/0!, como no Excel');
  const txt = colarEspecial(c, 'a1', um([0, 4]), copiar(c, 'a1', um([0, 0]), { valor: () => 10 }), { colar: 'valores', operacao: 'multiplicar' }, motor).lote.mudancas();
  assert.deepEqual(txt['conteudo.abas.a1.cel.E1'], { v: 'texto' }, 'texto daqui fica como está');
  const tr = colarEspecial(c, 'a1', um([5, 0]), clip, { colar: 'valores', transpor: true }, motor);
  assert.deepEqual(tr.area, { l1: 5, c1: 0, l2: 5, c2: 2 }, 'coluna vira linha');
  assert.deepEqual(tr.lote.mudancas()['conteudo.abas.a1.cel.C6'], { v: 5 });
});
test('Colar Especial: Comentários, Validação, Tudo exceto bordas e Larguras da coluna', () => {
  const { c, a } = nova(); c.estilos.push({ b: 1, bd: { t: 1 } }, { cor: '#c00000', bd: { b: 2 } });
  Object.assign(a.cel, { A1: { v: 1, s: 1 }, C1: { v: 9, s: 2 } }); a.com = { A1: { t: 'ver' } }; a.val = [{ id: 'v1', fx: 'A1', t: 'whole', op: 'between', f1: '1', f2: '9' }]; a.larg = { 0: 140 };
  const clip = copiar(c, 'a1', um([0, 0]), { valor: () => 1 });
  const com = colarEspecial(c, 'a1', um([0, 2]), clip, { colar: 'comentarios' }).lote.mudancas();
  assert.deepEqual(com['conteudo.abas.a1.com'], { A1: { t: 'ver' }, C1: { t: 'ver' } }); assert.equal('conteudo.abas.a1.cel.C1' in com, false, 'a célula não muda');
  const val = colarEspecial(c, 'a1', um([0, 2]), clip, { colar: 'validacao' }).lote.mudancas();
  assert.ok(val['conteudo.abas.a1.val'].some((r) => /C1/.test(r.fx)), 'a regra chega na C1');
  const sb = colarEspecial(c, 'a1', um([0, 2]), clip, { colar: 'semBordas' }).lote;
  const s = sb.mudancas()['conteudo.abas.a1.cel.C1'].s; const e = sb.estilos[s];
  assert.equal(e.b, 1); assert.deepEqual(e.bd, { b: 2 }, 'a borda daqui fica');
  const lg = colarEspecial(c, 'a1', um([4, 3]), clip, { colar: 'larguras' }).lote.mudancas();
  assert.deepEqual(lg, { 'conteudo.abas.a1.larg.3': 140 });
});
test('Deslocar células: inserir para baixo e para a direita; excluir para cima e para a esquerda', () => {
  const { c, a } = nova();
  Object.assign(a.cel, { B2: { v: 1 }, B3: { v: 2 }, B4: { v: 3 }, C3: { v: 9 }, D2: { f: 'SUM(B2:B4)' }, D3: { f: 'B3*2' }, D4: { f: 'C3+1' } });
  const baixo = deslocarCelulas(c, 'a1', um([2, 1]), 'baixo').mud['conteudo.abas.a1.cel'];
  assert.deepEqual(baixo.B4, { v: 2 }); assert.equal(baixo.B3, undefined); assert.deepEqual(baixo.C3, { v: 9 }, 'a coluna do lado não anda');
  assert.deepEqual([baixo.D2.f, baixo.D3.f, baixo.D4.f], ['SUM(B2:B5)', 'B4*2', 'C3+1']);
  const cima = deslocarCelulas(c, 'a1', um([2, 1]), 'cima').mud['conteudo.abas.a1.cel'];
  assert.deepEqual([cima.B3, cima.D2.f, cima.D3.f], [{ v: 3 }, 'SUM(B2:B3)', '#REF!*2']);
  const dir = deslocarCelulas(c, 'a1', um([2, 1]), 'direita').mud['conteudo.abas.a1.cel'];
  assert.deepEqual([dir.C3, dir.D3 && dir.D3.v, dir.E3 && dir.E3.f], [{ v: 2 }, 9, 'C3*2'], 'a linha 3 anda uma coluna e a conta acompanha a B3 que andou');
  assert.equal(dir.D4.f, 'D3+1', 'quem apontava para C3 passa a apontar para D3');
  const esq = deslocarCelulas(c, 'a1', um([2, 1]), 'esquerda').mud['conteudo.abas.a1.cel'];
  assert.deepEqual([esq.B3, esq.C3 && esq.C3.f], [{ v: 9 }, '#REF!*2']);
  assert.deepEqual(planoDeslocar(um([1, 1, 3, 2]), 'baixo'), { eixo: 'l', a1: 1, a2: 2, i: 1, n: 3, f: um([1, 1, 3, 2]) });
});
test('Deslocar células: outra aba acompanha; comentário e validação andam; tabela e parte de mesclada não deixam', () => {
  const { c, a } = nova(); c.ordem.push('a2'); c.abas.a2 = { id: 'a2', nome: 'Resumo', cel: { A1: { f: 'Planilha1!B5' } } };
  Object.assign(a.cel, { B5: { v: 4 } }); a.com = { B5: { t: 'ok' } }; a.val = [{ id: 'v', fx: 'B5:B6', t: 'whole' }];
  const r = deslocarCelulas(c, 'a1', um([1, 1]), 'baixo');
  assert.equal(r.mud['conteudo.abas.a2.cel'].A1.f, 'Planilha1!B6');
  assert.deepEqual(r.mud['conteudo.abas.a1.com'], { B6: { t: 'ok' } }); assert.equal(r.mud['conteudo.abas.a1.val'][0].fx, 'B6:B7');
  a.mesc = ['A8:C8'];
  assert.match(deslocarCelulas(c, 'a1', um([1, 1]), 'baixo').erro, /mesclada/);
  a.mesc = undefined; c.tabelas = { t: { nome: 'T', aba: 'a1', l1: 9, c1: 0, l2: 12, c2: 3 } };
  assert.match(deslocarCelulas(c, 'a1', um([1, 1]), 'baixo').erro, /tabela/);
  assert.equal(deslocarCelulas(c, 'a1', um([1, 5]), 'baixo').erro, undefined, 'longe da tabela pode');
  void aplicar;
});
