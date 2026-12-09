/* Vértice Docs · Documento (v0.6.165, 0.8.0a): o que vai nas listas da aba Equação, como no Word: as equações prontas (as do Word
   e as do controle de qualidade), as estruturas (Fração, Índice, Radical, Integral, Operador Grande, Colchete, Função, Destaque,
   Limite e Log, Operador, Matriz) e os símbolos por grupo. Cada modelo é montado aqui com pecinhas e vira itens da árvore
   (equacaoModelo.js). Carrega só ao abrir uma lista ou ao inserir. */
import { R_PADRAO } from './equacaoModelo.js';

const RP = '<m:rPr><m:sty m:val="p"/></m:rPr>' + R_PADRAO; /* letra em pé (nome de função, d da diferencial, %) */
const t = (s, r = R_PADRAO) => [...s].map((c) => ({ k: 'c', c, r }));
const tp = (s) => t(s, RP);
const L = (tag, row = []) => ({ tag, abre: `<${tag}>`, pr: '', row: Array.isArray(row) ? row : [row] });
const S = (tag, pr, ...a) => ({ k: 's', tag, abre: `<${tag}>`, pr, a });
const pr = (tag, ...props) => (props.filter(Boolean).length ? `<${tag}>${props.filter(Boolean).join('')}</${tag}>` : '');
const v = (nome, val) => `<${nome} m:val="${val}"/>`;
const C = (...partes) => partes.flat();

/* ---- as pecinhas ---- */
export const frac = (n = [], d = [], tipo = null) => S('m:f', pr('m:fPr', tipo && v('m:type', tipo)), L('m:num', n), L('m:den', d));
export const sup = (b = [], s = []) => S('m:sSup', '', L('m:e', b), L('m:sup', s));
export const sub = (b = [], s = []) => S('m:sSub', '', L('m:e', b), L('m:sub', s));
export const subsup = (b = [], s1 = [], s2 = []) => S('m:sSubSup', '', L('m:e', b), L('m:sub', s1), L('m:sup', s2));
export const pre = (b = [], s1 = [], s2 = []) => S('m:sPre', '', L('m:sub', s1), L('m:sup', s2), L('m:e', b));
export const raiz = (e = [], g) => (g === undefined ? S('m:rad', pr('m:radPr', v('m:degHide', '1')), L('m:deg'), L('m:e', e)) : S('m:rad', '', L('m:deg', g), L('m:e', e)));
export function nary(chr, { lim = 'undOvr', semSub = false, semSup = false } = {}, s1 = [], s2 = [], e = []) {
  return S('m:nary', pr('m:naryPr', chr !== '∫' && v('m:chr', chr), v('m:limLoc', lim), semSub && v('m:subHide', '1'), semSup && v('m:supHide', '1')), L('m:sub', s1), L('m:sup', s2), L('m:e', e));
}
export function del(beg, end, args = [[]], sep = null) {
  return S('m:d', pr('m:dPr', beg !== '(' && v('m:begChr', beg), end !== ')' && v('m:endChr', end), sep && v('m:sepChr', sep)), ...args.map((r) => L('m:e', r)));
}
export const func = (nome, e = []) => S('m:func', '', L('m:fName', typeof nome === 'string' ? tp(nome) : nome), L('m:e', e));
export const acc = (chr, e = []) => S('m:acc', pr('m:accPr', v('m:chr', chr)), L('m:e', e));
export const barra = (pos, e = []) => S('m:bar', pr('m:barPr', v('m:pos', pos)), L('m:e', e));
export const grupo = (chr, pos, e = []) => S('m:groupChr', pr('m:groupChrPr', v('m:chr', chr), v('m:pos', pos), v('m:vertJc', pos === 'top' ? 'bot' : 'top')), L('m:e', e));
export const limBaixo = (e = [], l = []) => S('m:limLow', '', L('m:e', e), L('m:lim', l));
export const limCima = (e = [], l = []) => S('m:limUpp', '', L('m:e', e), L('m:lim', l));
export const caixa = (e = []) => S('m:borderBox', '', L('m:e', e));
export const pilha = (...rows) => S('m:eqArr', '', ...rows.map((r) => L('m:e', r)));
export function matriz(lin, col, cel = null) {
  const s = S('m:m', `<m:mPr><m:mcs><m:mc><m:mcPr>${v('m:count', col)}${v('m:mcJc', 'center')}</m:mcPr></m:mc></m:mcs></m:mPr>`);
  for (let i = 0; i < lin; i++) for (let j = 0; j < col; j++) s.a.push(L('m:e', cel ? cel(i, j) : []));
  s.filas = Array(lin).fill(col);
  return s;
}
const xi = sub(t('x'), t('i'));
const xbarra = acc('̅', t('x'));

/* ---- Equação › as prontas (as do Word e as do controle de qualidade) ---- */
export const PRONTAS = [
  { id: 'circulo', grupo: 'Do Word', nome: 'Área do Círculo', itens: () => C(t('A='), t('π'), sup(t('r'), t('2'))) },
  { id: 'binomial', grupo: 'Do Word', nome: 'Teorema Binomial', itens: () => C(sup(del('(', ')', [t('x+a')]), t('n')), t('='), nary('∑', {}, t('k=0'), t('n'), C(del('(', ')', [[frac(t('n'), t('k'), 'noBar')]]), sup(t('x'), t('k')), sup(t('a'), t('n−k'))))) },
  { id: 'expansao', grupo: 'Do Word', nome: 'Expansão de uma Soma', itens: () => C(sup(del('(', ')', [t('1+x')]), t('n')), t('=1+'), frac(t('nx'), tp('1!')), t('+'), frac(C(t('n'), del('(', ')', [t('n−1')]), sup(t('x'), t('2'))), tp('2!')), t('+⋯')) },
  { id: 'fourier', grupo: 'Do Word', nome: 'Série de Fourier', itens: () => C(t('f'), del('(', ')', [t('x')]), t('='), sub(t('a'), t('0')), t('+'), nary('∑', {}, t('n=1'), t('∞'), [del('(', ')', [C(sub(t('a'), t('n')), func('cos', [frac(t('nπx'), t('L'))]), t('+'), sub(t('b'), t('n')), func('sin', [frac(t('nπx'), t('L'))]))])])) },
  { id: 'pitagoras', grupo: 'Do Word', nome: 'Teorema de Pitágoras', itens: () => C(sup(t('a'), t('2')), t('+'), sup(t('b'), t('2')), t('='), sup(t('c'), t('2'))) },
  { id: 'quadratica', grupo: 'Do Word', nome: 'Fórmula Quadrática (Bhaskara)', itens: () => C(t('x='), frac(C(t('−b±'), raiz(C(sup(t('b'), t('2')), t('−4ac')))), t('2a'))) },
  { id: 'taylor', grupo: 'Do Word', nome: 'Série de Taylor', itens: () => C(sup(t('e'), t('x')), t('=1+'), frac(t('x'), tp('1!')), t('+'), frac(sup(t('x'), t('2')), tp('2!')), t('+'), frac(sup(t('x'), t('3')), tp('3!')), t('+⋯,    −∞<x<∞')) },
  { id: 'trig1', grupo: 'Do Word', nome: 'Identidade Trigonométrica 1', itens: () => C(func('sin', t('α')), t('±'), func('sin', t('β')), t('=2'), func('sin', C(frac(t('1'), t('2')), del('(', ')', [t('α±β')]))), func('cos', C(frac(t('1'), t('2')), del('(', ')', [t('α∓β')])))) },
  { id: 'trig2', grupo: 'Do Word', nome: 'Identidade Trigonométrica 2', itens: () => C(func('cos', t('α')), t('+'), func('cos', t('β')), t('=2'), func('cos', C(frac(t('1'), t('2')), del('(', ')', [t('α+β')]))), func('cos', C(frac(t('1'), t('2')), del('(', ')', [t('α−β')])))) },
  { id: 'media', grupo: 'Controle de qualidade', nome: 'Média', itens: () => C(xbarra, t('='), frac(t('1'), t('n')), nary('∑', {}, t('i=1'), t('n'), [xi])) },
  { id: 'desvio', grupo: 'Controle de qualidade', nome: 'Desvio Padrão (amostra)', itens: () => C(t('s='), raiz([frac([nary('∑', {}, t('i=1'), t('n'), [sup(del('(', ')', [C(xi, t('−'), xbarra)]), t('2'))])], t('n−1'))])) },
  { id: 'cv', grupo: 'Controle de qualidade', nome: 'Coeficiente de Variação', itens: () => C(tp('CV'), t('='), frac(t('s'), [xbarra]), t('×100'), tp('%')) },
  { id: 'erro', grupo: 'Controle de qualidade', nome: 'Erro Relativo', itens: () => C(sub(t('E'), t('r')), t('='), frac(C(del('|', '|', [C(sub(t('x'), tp('med')), t('−'), sub(t('x'), tp('ref')))])), [sub(t('x'), tp('ref'))]), t('×100'), tp('%')) },
];

/* ---- as estruturas (cada lista com os grupos dela, como no Word) ---- */
const d = (nome, ...xs) => ({ nome, itens: xs });
const m = (id, nome, itens) => ({ id, nome, itens });
const integral = (chr, nm) => [m(chr + '.0', nm, () => [nary(chr, { lim: 'subSup', semSub: true, semSup: true })]), m(chr + '.1', nm + ' com Limites', () => [nary(chr, { lim: 'subSup' })]), m(chr + '.2', nm + ' com Limites Empilhados', () => [nary(chr, { lim: 'undOvr' })])];
const grande = (chr, nm) => [m(chr + '.0', nm, () => [nary(chr, { semSub: true, semSup: true })]), m(chr + '.1', nm + ' com Limite Inferior', () => [nary(chr, { semSup: true })]), m(chr + '.2', nm + ' com Limites', () => [nary(chr)]), m(chr + '.3', nm + ' com Limite Inferior ao Lado', () => [nary(chr, { lim: 'subSup', semSup: true })]), m(chr + '.4', nm + ' com Limites ao Lado', () => [nary(chr, { lim: 'subSup' })])];
const parDe = (b, e, nm) => m('d' + b + e, nm, () => [del(b, e)]);
const fn = (nomes, inv = false) => nomes.map((n) => m((inv ? 'inv.' : 'fn.') + n, inv ? n + '⁻¹' : n, () => [func(inv ? [sup(tp(n), t('−1'))] : n)]));
const acento = (chr, nm) => m('acc.' + chr.codePointAt(0).toString(16), nm, () => [acc(chr)]);
const mat = (l, c) => m(`mat.${l}x${c}`, `Matriz Vazia ${l}×${c}`, () => [matriz(l, c)]);
const ident = (n) => m('id.' + n, `Matriz Identidade ${n}×${n}`, () => [matriz(n, n, (i, j) => t(i === j ? '1' : '0'))]);
const colmat = (b, e, nm) => m('cm.' + b + e, nm, () => [del(b, e, [[matriz(2, 2)]])]);
const ch = (c, nm) => m('ch.' + c, nm, () => t(c));

export const ESTRUTURAS_EQ = {
  fracao: [d('Frações', m('fr.bar', 'Fração Empilhada', () => [frac()]), m('fr.skw', 'Fração Inclinada', () => [frac([], [], 'skw')]), m('fr.lin', 'Fração Linear', () => [frac([], [], 'lin')]), m('fr.nobar', 'Fração Sem Barra', () => [frac([], [], 'noBar')])),
    d('Frações Comuns', m('fr.dydx', 'Diferencial', () => [frac(t('dy'), t('dx'))]), m('fr.Dy', 'Delta Y sobre Delta X', () => [frac(t('Δy'), t('Δx'))]), m('fr.parcial', 'Diferencial Parcial', () => [frac(t('∂y'), t('∂x'))]), m('fr.delta', 'Delta Pequeno', () => [frac(t('δy'), t('δx'))]), m('fr.pi2', 'Pi sobre 2', () => [frac(t('π'), t('2'))]))],
  indice: [d('Sobrescritos e Subscritos', m('ix.sup', 'Sobrescrito', () => [sup()]), m('ix.sub', 'Subscrito', () => [sub()]), m('ix.subsup', 'Subscrito-Sobrescrito', () => [subsup()]), m('ix.pre', 'Subscrito-Sobrescrito à Esquerda', () => [pre()])),
    d('Índices Comuns', m('ix.xy2', 'Subscrito-Sobrescrito', () => [subsup(t('x'), t('y'), t('2'))]), m('ix.e', 'e elevado a −iωt', () => [sup(t('e'), t('−iωt'))]), m('ix.x2', 'x ao Quadrado', () => [sup(t('x'), t('2'))]), m('ix.Y', 'Índice à Esquerda', () => [pre(t('Y'), t('1'), t('n'))]))],
  radical: [d('Radicais', m('rd.q', 'Raiz Quadrada', () => [raiz()]), m('rd.g', 'Radical com Grau', () => [raiz([], [])]), m('rd.2', 'Raiz Quadrada com Grau', () => [raiz([], t('2'))]), m('rd.3', 'Raiz Cúbica', () => [raiz([], t('3'))])),
    d('Radicais Comuns', m('rd.bhaskara', 'Fórmula Quadrática', () => [frac(C(t('−b±'), raiz(C(sup(t('b'), t('2')), t('−4ac')))), t('2a'))]), m('rd.ab', 'Raiz de a² + b²', () => [raiz(C(sup(t('a'), t('2')), t('+'), sup(t('b'), t('2'))))]))],
  integral: [d('Integrais', ...integral('∫', 'Integral'), ...integral('∬', 'Integral Dupla'), ...integral('∭', 'Integral Tripla')),
    d('Integrais de Contorno', ...integral('∮', 'Integral de Contorno'), ...integral('∯', 'Integral de Superfície'), ...integral('∰', 'Integral de Volume')),
    d('Diferenciais', m('df.x', 'Diferencial x', () => C(tp('d'), t('x'))), m('df.y', 'Diferencial y', () => C(tp('d'), t('y'))), m('df.t', 'Diferencial teta', () => C(tp('d'), t('θ'))))],
  operadorGrande: [d('Somatórios', ...grande('∑', 'Somatório')), d('Produtos e Coprodutos', ...grande('∏', 'Produto'), ...grande('∐', 'Coproduto')),
    d('Uniões e Interseções', ...grande('⋃', 'União'), ...grande('⋂', 'Interseção')), d('Outros Operadores Grandes', ...grande('⋁', 'Ou Lógico'), ...grande('⋀', 'E Lógico')),
    d('Operadores Grandes Comuns', m('og.k', 'Somatório em k', () => [nary('∑', { semSup: true }, t('k'), [], [del('(', ')', [[frac(t('n'), t('k'), 'noBar')]])])]), m('og.i', 'Somatório de i = 0 a n', () => [nary('∑', {}, t('i=0'), t('n'))]), m('og.prod', 'Produto de k = 1 a n', () => [nary('∏', {}, t('k=1'), t('n'), [sub(t('A'), t('k'))])]), m('og.uniao', 'União de n = 1 a m', () => [nary('⋃', {}, t('n=1'), t('m'), [del('(', ')', [C(sub(t('X'), t('n')), t('∩'), sub(t('Y'), t('n')))])])]))],
  colchete: [d('Colchetes', parDe('(', ')', 'Parênteses'), parDe('[', ']', 'Colchetes'), parDe('{', '}', 'Chaves'), parDe('⟨', '⟩', 'Colchetes Angulares'), parDe('⌊', '⌋', 'Chão'), parDe('⌈', '⌉', 'Teto'), parDe('|', '|', 'Barras Verticais'), parDe('‖', '‖', 'Barras Verticais Duplas'), parDe('[', '[', 'Colchetes Abertos à Direita'), parDe(']', ']', 'Colchetes Abertos à Esquerda'), parDe(']', '[', 'Colchetes Invertidos'), parDe('⟦', '⟧', 'Colchetes Duplos')),
    d('Colchetes com Separadores', m('ds.p', 'Parênteses com Separador', () => [del('(', ')', [[], []])]), m('ds.c', 'Chaves com Separador', () => [del('{', '}', [[], []])]), m('ds.a', 'Colchetes Angulares com Separador', () => [del('⟨', '⟩', [[], []])]), m('ds.a3', 'Colchetes Angulares com Dois Separadores', () => [del('⟨', '⟩', [[], [], []])])),
    d('Colchetes Simples', parDe('(', '', 'Parêntese de Abertura'), parDe('', ')', 'Parêntese de Fechamento'), parDe('[', '', 'Colchete de Abertura'), parDe('', ']', 'Colchete de Fechamento'), parDe('{', '', 'Chave de Abertura'), parDe('', '}', 'Chave de Fechamento'), parDe('|', '', 'Barra de Abertura'), parDe('', '|', 'Barra de Fechamento')),
    d('Casos e Pilhas', m('cs.2', 'Casos (duas condições)', () => [del('{', '', [[pilha([], [])]])]), m('pl.2', 'Pilha de Dois Objetos', () => [pilha([], [])]), m('pl.3', 'Pilha de Três Objetos', () => [pilha([], [], [])])),
    d('Colchetes Comuns', m('cc.casos', 'Casos', () => C(t('f'), del('(', ')', [t('x')]), t('='), del('{', '', [[pilha(t('−x,  x<0'), t('x,  x≥0'))]]))), m('cc.bin', 'Coeficiente Binomial', () => [del('(', ')', [[frac(t('n'), t('k'), 'noBar')]])]), m('cc.ang', 'Coeficiente Binomial com Colchetes Angulares', () => [del('⟨', '⟩', [[frac(t('n'), t('k'), 'noBar')]])]))],
  funcao: [d('Funções Trigonométricas', ...fn(['sin', 'cos', 'tan', 'csc', 'sec', 'cot'])), d('Funções Inversas', ...fn(['sin', 'cos', 'tan', 'csc', 'sec', 'cot'], true)),
    d('Funções Hiperbólicas', ...fn(['sinh', 'cosh', 'tanh', 'csch', 'sech', 'coth'])), d('Funções Hiperbólicas Inversas', ...fn(['sinh', 'cosh', 'tanh', 'csch', 'sech', 'coth'], true)),
    d('Funções Comuns', m('fc.sin', 'Seno de teta', () => [func('sin', t('θ'))]), m('fc.cos', 'Cosseno de 2x', () => [func('cos', t('2x'))]), m('fc.tan', 'Fórmula da Tangente', () => C(func('tan', t('θ')), t('='), frac([func('sin', t('θ'))], [func('cos', t('θ'))]))))],
  acento: [d('Destaques', acento('̇', 'Ponto'), acento('̈', 'Ponto Duplo'), acento('⃛', 'Ponto Triplo'), acento('̂', 'Circunflexo'), acento('̌', 'Caron'), acento('́', 'Agudo'), acento('̀', 'Grave'), acento('̆', 'Breve'), acento('̃', 'Til'), acento('̅', 'Barra'), acento('̿', 'Barra Dupla'),
    m('gc.cima', 'Chave Superior', () => [grupo('⏞', 'top')]), m('gc.baixo', 'Chave Inferior', () => [grupo('⏟', 'bot')]), acento('⃖', 'Seta para a Esquerda Acima'), acento('⃗', 'Seta para a Direita Acima'), acento('⃡', 'Seta Dupla Acima')),
    d('Fórmulas em Caixa', m('cx.caixa', 'Fórmula em Caixa', () => [caixa()]), m('cx.formula', 'Fórmula em Caixa com Exemplo', () => [caixa(C(sup(t('a'), t('2')), t('='), sup(t('b'), t('2')), t('+'), sup(t('c'), t('2'))))])),
    d('Barra Superior e Barra Inferior', m('br.top', 'Barra Superior', () => [barra('top')]), m('br.bot', 'Barra Inferior', () => [barra('bot')])),
    d('Destaques Comuns', m('ac.ab', 'Vetor AB', () => [acc('⃗', t('AB'))]), m('ac.xbar', 'x Barra (média)', () => [acc('̅', t('x'))]), m('ac.xy', 'Barra sobre x ⊕ y', () => [barra('top', t('x⊕y'))]))],
  limite: [d('Funções', m('lg.base', 'Logaritmo na Base n', () => [func([sub(tp('log'), [])])]), m('lg.log', 'Logaritmo', () => [func('log')]), m('lm.lim', 'Limite', () => [func([limBaixo(tp('lim'), [])])]), m('lm.min', 'Mínimo', () => [func([limBaixo(tp('min'), [])])]), m('lm.max', 'Máximo', () => [func([limBaixo(tp('max'), [])])]), m('lg.ln', 'Logaritmo Natural', () => [func('ln')])),
    d('Limites Comuns', m('lc.e', 'Limite de (1 + 1/n)ⁿ', () => [func([limBaixo(tp('lim'), t('n→∞'))], [sup(del('(', ')', [C(t('1+'), frac(t('1'), t('n')))]), t('n'))])]), m('lc.max', 'Máximo de x e elevado a −x²', () => [func([limBaixo(tp('max'), t('0≤x≤1'))], C(t('x'), sup(t('e'), C(t('−'), sup(t('x'), t('2'))))))]))],
  operador: [d('Operadores Básicos', ch('≔', 'Dois-pontos Igual'), ch('⩵', 'Igual Igual'), ch('+=', 'Mais Igual'), ch('−=', 'Menos Igual'), ch('≝', 'Igual por Definição'), ch('≞', 'Medido por'), ch('≜', 'Delta Igual a'), ch('≟', 'Questionado'), ch('≐', 'Aproxima-se do Limite')),
    d('Estruturas de Operadores', m('op.esqB', 'Seta para a Esquerda Embaixo', () => [grupo('←', 'bot')]), m('op.dirB', 'Seta para a Direita Embaixo', () => [grupo('→', 'bot')]), m('op.esqC', 'Seta para a Esquerda Acima', () => [grupo('←', 'top')]), m('op.dirC', 'Seta para a Direita Acima', () => [grupo('→', 'top')]),
      m('op.dEsqB', 'Seta Dupla para a Esquerda Embaixo', () => [grupo('⇐', 'bot')]), m('op.dDirB', 'Seta Dupla para a Direita Embaixo', () => [grupo('⇒', 'bot')]), m('op.dEsqC', 'Seta Dupla para a Esquerda Acima', () => [grupo('⇐', 'top')]), m('op.dDirC', 'Seta Dupla para a Direita Acima', () => [grupo('⇒', 'top')]),
      m('op.texto', 'Seta com Texto Acima', () => [limCima(t('→'), [])]), m('op.textoB', 'Seta com Texto Embaixo', () => [limBaixo(t('→'), [])]), m('op.duas', 'Seta com Texto Acima e Embaixo', () => [limBaixo([limCima(t('→'), [])], [])])),
    d('Estruturas de Operadores Comuns', m('oc.yields', 'Produz', () => [limCima(t('→'), tp('produz'))]), m('oc.delta', 'Delta Igual', () => [limCima(t('='), t('Δ'))]))],
  matriz: [d('Matrizes Vazias', mat(1, 2), mat(2, 1), mat(1, 3), mat(3, 1), mat(2, 2), mat(2, 3), mat(3, 2), mat(3, 3)),
    d('Pontos', ch('⋯', 'Reticências Centradas'), ch('…', 'Reticências na Linha de Base'), ch('⋮', 'Reticências Verticais'), ch('⋱', 'Reticências na Diagonal Descendente'), ch('⋰', 'Reticências na Diagonal Ascendente')),
    d('Matrizes Identidade', ident(2), ident(3)),
    d('Matrizes com Colchetes', colmat('(', ')', 'Matriz Vazia com Parênteses'), colmat('[', ']', 'Matriz Vazia com Colchetes'), colmat('|', '|', 'Matriz Vazia com Barras (determinante)'), colmat('‖', '‖', 'Matriz Vazia com Barras Duplas'))],
};
export const NOMES_ESTRUTURAS = { fracao: 'Fração', indice: 'Índice', radical: 'Radical', integral: 'Integral', operadorGrande: 'Operador Grande', colchete: 'Colchete', funcao: 'Função', acento: 'Destaque', limite: 'Limite e Log', operador: 'Operador', matriz: 'Matriz' };

/* ---- os símbolos, nos grupos do Word ---- */
const sep = (s) => [...s.replace(/\s+/g, '')];
export const SIMBOLOS_EQ = [
  { id: 'basica', nome: 'Matemática Básica', l: sep('± ∞ = ≠ ~ × ÷ ! ∝ < ≪ > ≫ ≤ ≥ ∓ ≅ ≈ ≡ ∀ ∁ ∂ √ ∛ ∜ ∪ ∩ ∅ % ° ℉ ℃ ∆ ∇ ∃ ∄ ∈ ∋ ← ↑ → ↓ ↔ ∴ + − ¬ α β γ δ ε ϵ θ ϑ μ π ρ σ τ φ ω ∗ ∙ ⋮ ⋯ ⋰ ⋱ ℵ ℶ ∎') },
  { id: 'gregas', nome: 'Letras Gregas', l: sep('α β γ δ ε ϵ ζ η θ ϑ ι κ λ μ ν ξ ο π ϖ ρ ϱ σ ς τ υ φ ϕ χ ψ ω Α Β Γ Δ Ε Ζ Η Θ Ι Κ Λ Μ Ν Ξ Ο Π Ρ Σ Τ Υ Φ Χ Ψ Ω') },
  { id: 'letras', nome: 'Símbolos Semelhantes a Letras', l: sep('∀ ∁ ℂ ∂ ð ℇ ϝ ℱ ℊ ℋ ℌ ℍ ℎ ℏ ı ℑ ȷ ℒ ℓ ℕ ℘ ℙ ℚ ℛ ℜ ℝ ℤ ℧ Å ℬ ℭ ℯ ℰ ℳ ℴ ℵ ℶ ℷ ℸ') },
  { id: 'operadores', nome: 'Operadores', l: sep('+ − ± ∓ ∙ × ∗ ÷ / ∘ ⊕ ⊖ ⊗ ⊘ ⊙ ⋅ ∩ ∪ ⊎ ⊓ ⊔ ∧ ∨ ⊼ ⊽ ⋏ ⋎ ⋒ ⋓ ⊞ ⊟ ⊠ ⊡ ⊲ ⊳ ⋄ ⋆ ⋈ ⋉ ⋊ ∸ ∔ ≀ ∖ = ≠ < > ≤ ≥ ≡ ∼ ≃ ≈ ≅ ∝ ≪ ≫ ∈ ∋ ⊂ ⊃ ⊆ ⊇ ≺ ≻ ≼ ≽ ⊏ ⊐ ⊑ ⊒ ∥ ⊥ ⊢ ⊣ ≍ ≔ ≕ ≝ ≞ ≜ ≟ ≐ ≗ ≙ ≚ ≛') },
  { id: 'setas', nome: 'Setas', l: sep('← → ↑ ↓ ↔ ↕ ⇐ ⇒ ⇑ ⇓ ⇔ ⇕ ⟵ ⟶ ⟷ ⟸ ⟹ ⟺ ↦ ⟼ ↤ ↖ ↗ ↘ ↙ ↚ ↛ ↮ ⇍ ⇏ ⇎ ↩ ↪ ↼ ⇀ ↽ ⇁ ⇋ ⇌ ⇄ ⇆ ⇇ ⇉ ⇈ ⇊ ↶ ↷ ↺ ↻ ⊸ ↜ ↝ ↞ ↠ ↢ ↣ ↫ ↬ ⇝') },
  { id: 'negadas', nome: 'Relações Negadas', l: sep('≠ ≮ ≯ ≰ ≱ ≢ ≁ ≄ ≉ ≇ ≭ ≨ ≩ ⊀ ⊁ ⋠ ⋡ ∉ ∌ ⊄ ⊅ ⊈ ⊉ ⊊ ⊋ ⋢ ⋣ ⋦ ⋧ ⋨ ⋩ ⋪ ⋫ ⋬ ⋭ ∤ ∦ ⊬ ⊭ ⊮ ⊯ ∄') },
  { id: 'scripts', nome: 'Scripts', l: sep('𝒜 ℬ 𝒞 𝒟 ℰ ℱ 𝒢 ℋ ℐ 𝒥 𝒦 ℒ ℳ 𝒩 𝒪 𝒫 𝒬 ℛ 𝒮 𝒯 𝒰 𝒱 𝒲 𝒳 𝒴 𝒵 𝔄 𝔅 ℭ 𝔇 𝔈 𝔉 𝔊 ℌ ℑ 𝔍 𝔎 𝔏 𝔐 𝔑 𝔒 𝔓 𝔔 ℜ 𝔖 𝔗 𝔘 𝔙 𝔚 𝔛 𝔜 ℨ 𝔸 𝔹 ℂ 𝔻 𝔼 𝔽 𝔾 ℍ 𝕀 𝕁 𝕂 𝕃 𝕄 ℕ 𝕆 ℙ ℚ ℝ 𝕊 𝕋 𝕌 𝕍 𝕎 𝕏 𝕐 ℤ') },
  { id: 'geometria', nome: 'Geometria', l: sep('∟ ∠ ∡ ∢ ⊾ ⊿ ⋕ ⊥ ∤ ∥ ∦ ∶ ∷ ∴ ∵ ∎ ⊡ △ ▭ ▱ ○ ◊ □ ⊙ ⊚ ⊛ ∺ ∻') },
];

/** os itens do modelo pelo id (equação pronta ou estrutura) */
export function modeloPorId(id) {
  const p = PRONTAS.find((x) => x.id === id);
  if (p) return p.itens();
  for (const grupos of Object.values(ESTRUTURAS_EQ)) for (const g of grupos) { const x = g.itens.find((y) => y.id === id); if (x) return x.itens(); }
  return null;
}
export const caractereNovo = (c, r = R_PADRAO) => ({ k: 'c', c, r });
