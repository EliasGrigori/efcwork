/* Vértice Docs · Planilha (v0.6.331): Dados › Análise de Dados (as Ferramentas de Análise do Excel). Conta pura: cada ferramenta monta as células da saída
   (fórmulas ligadas aos dados sempre que dá: mudou o número, o resultado acompanha) e, se pedido, o gráfico. A janela está em excel4Ui.jsx.
   Os nomes, a ordem e as medidas seguem o Excel em português. Saída: { cel: [[l, c, { v | f, e? }]], larg, graf? }; quem chama põe numa aba nova ou numa célula. */
import { letraCol, nomeAbaNaFormula, chave, textoFaixa } from './ref.js';
import { indiceEstilo } from './modelo.js';
import { novaAba } from './hipoteses.js';
import { novoGrafico } from './objetos.js';
import { ehErro } from './valores.js';
import { normInv, comb } from './numerica.js';
import { Lote } from './operacoes.js';

const N3 = '#,##0.0000', PC = '0.00%', CAB = { b: 1, fundo: '#DCE9F5' }, NEG = { b: 1 }, NOTA = { i: 1, cor: '#5f6b73' };

/* campos: a = área, n = número, s = sim/não, e = escolha. Ordem alfabética, como a lista do Excel. */
const ENT = ['ent', 'a', 'Intervalo de entrada'], ROT = ['rot', 's', 'Rótulos na primeira linha', true], ROTL = ['rot', 's', 'Rótulos na primeira linha e na primeira coluna', true], ALFA = ['alfa', 'n', 'Alfa', '0,05'], V1 = ['v1', 'a', 'Variável 1'], V2 = ['v2', 'a', 'Variável 2'], HIP = ['hip', 'n', 'Diferença de média esperada', '0'], POR = ['por', 'e', 'Agrupado por', 'cols', [['cols', 'Colunas'], ['lins', 'Linhas']]], GRAF = ['graf', 's', 'Criar o gráfico', true];
export const FERRAMENTAS = [
  { id: 'anova1', nome: 'Anova: fator único', oque: 'As médias de vários grupos são iguais? Cada grupo numa coluna.', campos: [ENT, POR, ROT, ALFA] },
  { id: 'anova2r', nome: 'Anova: fator duplo com repetição', oque: 'Dois fatores com várias medidas por combinação. Precisa dos rótulos na primeira linha e na primeira coluna.', campos: [ENT, ['rep', 'n', 'Linhas por amostra', '2'], ALFA] },
  { id: 'anova2', nome: 'Anova: fator duplo sem repetição', oque: 'Dois fatores com uma medida por combinação.', campos: [ENT, ROTL, ALFA] },
  { id: 'correl', nome: 'Correlação', oque: 'Quanto cada coluna acompanha a outra, de -1 a 1.', campos: [ENT, POR, ROT] },
  { id: 'covar', nome: 'Covariância', oque: 'Como as colunas variam juntas, na unidade delas.', campos: [ENT, POR, ROT] },
  { id: 'descritiva', nome: 'Estatística descritiva', oque: 'Média, desvio, mínimo, máximo e as outras medidas de cada coluna.', cmd: 'dados.estatistica' },
  { id: 'suave', nome: 'Ajuste exponencial', oque: 'Alisa uma série: o que é mais novo pesa mais.', campos: [ENT, ['amort', 'n', 'Fator de amortecimento', '0,3'], ROT, ['erro', 's', 'Erros padrão', false], GRAF] },
  { id: 'testeF', nome: 'Teste-F: duas amostras para variâncias', oque: 'As duas amostras variam igual?', campos: [V1, V2, ROT, ALFA] },
  { id: 'fourier', nome: 'Análise de Fourier', oque: 'Separa os ciclos de uma série. A quantidade de números precisa ser 2, 4, 8, 16...', campos: [ENT, ROT, ['inv', 's', 'Inversa', false]] },
  { id: 'histograma', nome: 'Histograma', oque: 'Quantos valores caem em cada faixa.', campos: [ENT, ['bloco', 'a', 'Intervalo do bloco (opcional)'], ROT, ['pareto', 's', 'Pareto (do maior para o menor)', false], ['acum', 's', 'Porcentagem cumulativa', true], GRAF] },
  { id: 'movel', nome: 'Média móvel', oque: 'A média dos últimos valores, linha por linha.', campos: [ENT, ['n', 'n', 'Intervalo', '3'], ROT, ['erro', 's', 'Erros padrão', false], GRAF] },
  { id: 'aleatorio', nome: 'Geração de número aleatório', oque: 'Cria números sorteados no tipo de distribuição escolhido.', campos: [['vars', 'n', 'Número de variáveis', '1'], ['qtd', 'n', 'Quantidade de números', '20'], ['dist', 'e', 'Distribuição', 'normal', [['uniforme', 'Uniforme'], ['normal', 'Normal'], ['bernoulli', 'Bernoulli'], ['binomial', 'Binomial'], ['poisson', 'Poisson']]], ['p1', 'n', 'p1', '0'], ['p2', 'n', 'p2', '1'], ['semente', 'n', 'Semente (opcional)', '']] },
  { id: 'ordem', nome: 'Ordem e percentil', oque: 'A posição de cada valor e a porcentagem dos que ficam abaixo.', campos: [ENT, POR, ROT] },
  { id: 'regressao', nome: 'Regressão', oque: 'A reta que melhor explica Y a partir de uma ou mais colunas X.', campos: [['y', 'a', 'Intervalo Y'], ['x', 'a', 'Intervalo X'], ROT, ['zero', 's', 'Constante é zero', false], ['conf', 'n', 'Nível de confiança (%)', '95'], ['resid', 's', 'Resíduos', true], GRAF] },
  { id: 'amostragem', nome: 'Amostragem', oque: 'Sorteia linhas da lista.', cmd: 'dados.amostra' },
  { id: 'tPar', nome: 'Teste-T: duas amostras em par para médias', oque: 'Antes e depois na mesma amostra: a média mudou?', campos: [V1, V2, HIP, ROT, ALFA] },
  { id: 'tIgual', nome: 'Teste-T: duas amostras presumindo variâncias equivalentes', oque: 'Duas amostras diferentes que variam parecido: as médias são iguais?', campos: [V1, V2, HIP, ROT, ALFA] },
  { id: 'tDif', nome: 'Teste-T: duas amostras presumindo variâncias diferentes', oque: 'Duas amostras diferentes que variam diferente: as médias são iguais?', campos: [V1, V2, HIP, ROT, ALFA] },
  { id: 'testeZ', nome: 'Teste-Z: duas amostras para médias', oque: 'As médias são iguais, quando a variância já é conhecida?', campos: [V1, V2, HIP, ['var1', 'n', 'Variância da variável 1 (conhecida)', ''], ['var2', 'n', 'Variância da variável 2 (conhecida)', ''], ROT, ALFA] },
];
export const ferramenta = (id) => FERRAMENTAS.find((x) => x.id === id);
/** os nomes de p1 e p2 em cada distribuição */
export const PARAMETROS = { uniforme: [['Entre', '0'], ['e', '1']], normal: [['Média', '0'], ['Desvio padrão', '1']], bernoulli: [['Valor p', '0,5']], binomial: [['Valor p', '0,5'], ['Número de tentativas', '10']], poisson: [['Lambda', '3']] };

/** Monta a saída. x = { c, motor }; q = os campos já lidos (área = { abaId, f }, número = número, s = true/false). → { cel, larg, graf?, nome } ou { erro } */
export function analisar(x, id, q) { try { const r = MONTAR[id](x, q); return r.erro ? r : { ...r, nome: NOMES_ABA[id] || ferramenta(id).nome.split(':')[0] }; } catch (e) { if (e && e.aviso) return { erro: e.aviso }; throw e; } }
const NOMES_ABA = { anova1: 'Anova', anova2: 'Anova', anova2r: 'Anova', suave: 'Ajuste exponencial', fourier: 'Fourier', aleatorio: 'Números aleatórios', ordem: 'Ordem e percentil', tPar: 'Teste-T', tIgual: 'Teste-T', tDif: 'Teste-T', testeZ: 'Teste-Z' };
const nao = (t) => { const e = new Error(t); e.aviso = t; throw e; };

/* ----- ajudas ----- */
const A$ = (l, c) => '$' + letraCol(c) + '$' + (l + 1);
const ref = ({ c }, a, f = a.f) => `${nomeAbaNaFormula(c.abas[a.abaId].nome)}!${A$(f.l1, f.c1)}${f.l1 === f.l2 && f.c1 === f.c2 ? '' : ':' + A$(f.l2, f.c2)}`;
const val = ({ motor }, a, l, c) => { const v = motor.valor(a.abaId, l, c); return v && typeof v === 'object' && !ehErro(v) ? null : v; };
const txt = (v) => (v == null || ehErro(v) ? '' : String(v));
const dosNumeros = (x, a, f) => { const o = []; for (let l = f.l1; l <= f.l2; l++) for (let c = f.c1; c <= f.c2; c++) { const v = val(x, a, l, c); if (typeof v === 'number') o.push(v); } return o; };
/** os grupos da área: [{ nome, f, R }] (cada coluna, ou cada linha), sem o rótulo */
function grupos(x, a, rot, por = 'cols', minimo = 1) {
  const { f } = a, out = [], lins = por === 'lins', d = rot ? 1 : 0;
  for (let i = lins ? f.l1 : f.c1; i <= (lins ? f.l2 : f.c2); i++) { const g = lins ? { l1: i, l2: i, c1: f.c1 + d, c2: f.c2 } : { l1: f.l1 + d, l2: f.l2, c1: i, c2: i }; if (g.l2 < g.l1 || g.c2 < g.c1) nao('A área não tem dados depois do rótulo.'); const t = rot ? txt(lins ? val(x, a, i, f.c1) : val(x, a, f.l1, i)) : ''; out.push({ nome: t || (lins ? `Linha ${i - f.l1 + 1}` : `Coluna ${i - f.c1 + 1}`), f: g, R: ref(x, a, g), n: dosNumeros(x, a, g).length }); }
  for (const g of out) if (g.n < minimo) nao(`${g.nome} não tem ${minimo > 1 ? 'números suficientes' : 'números'}.`); return out;
}
/** uma coluna (ou linha) de números só, sem o rótulo */
function serie(x, a, rot, oQue = 'O intervalo de entrada', minimo = 2) {
  const { f } = a; if (f.l1 !== f.l2 && f.c1 !== f.c2) nao(`${oQue} precisa ser uma coluna só (ou uma linha só).`); const deitada = f.l1 === f.l2, g = { ...f }; if (rot) { if (deitada) g.c1++; else g.l1++; } if (g.l2 < g.l1 || g.c2 < g.c1) nao(`${oQue} não tem dados depois do rótulo.`);
  const n = (g.l2 - g.l1 + 1) * (g.c2 - g.c1 + 1), xs = dosNumeros(x, a, g); if (xs.length < minimo) nao(`${oQue} precisa ter pelo menos ${minimo} números.`); return { nome: (rot && txt(val(x, a, f.l1, f.c1))) || '', f: g, R: ref(x, a, g), n, xs, cheio: xs.length === n, em: (i) => (deitada ? { l: g.l1, c: g.c1 + i } : { l: g.l1 + i, c: g.c1 }), cel: (i) => ref(x, a, deitada ? { l1: g.l1, l2: g.l1, c1: g.c1 + i, c2: g.c1 + i } : { l1: g.l1 + i, l2: g.l1 + i, c1: g.c1, c2: g.c1 }) };
}
const folha = () => { const cel = []; return { cel, t: (l, c, v, e) => cel.push([l, c, { v, e }]), f: (l, c, f, e) => cel.push([l, c, { f, e }]), cab: (l, c, ts) => ts.forEach((v, j) => cel.push([l, c + j, { v, e: CAB }])) }; };
const E = (l, c) => `@${l},${c}@`; /* endereço dentro da própria saída: vira A1 quando se sabe onde ela fica */
const alfaOk = (q) => { if (!(q.alfa > 0 && q.alfa < 1)) nao('O alfa fica entre 0 e 1 (o comum é 0,05).'); };
const nf = (f) => ({ nf: f });
const cru = (n) => (Number.isInteger(n) ? String(n) : String(Number(n.toPrecision(15))));

/* linha de ANOVA: gl, MQ, F, valor-P e F crítico */
const linhaAnova = (o, l, nome, sq, gl, lErro, alfa) => { o.t(l, 0, nome); o.f(l, 1, sq, nf(N3)); o.f(l, 2, gl); if (lErro == null) return; o.f(l, 3, `${E(l, 1)}/${E(l, 2)}`, nf(N3)); if (lErro === l) return; o.f(l, 4, `${E(l, 3)}/${E(lErro, 3)}`, nf(N3)); o.f(l, 5, `F.DIST.RT(${E(l, 4)},${E(l, 2)},${E(lErro, 2)})`, nf('0.0000')); o.f(l, 6, `F.INV.RT(${cru(alfa)},${E(l, 2)},${E(lErro, 2)})`, nf(N3)); };
const CABA = ['Fonte da variação', 'SQ', 'gl', 'MQ', 'F', 'valor-P', 'F crítico'];
const conclusao = (o, l, lP, colP, alfa, sim, naoT) => o.f(l, 0, `IF(${E(lP, colP)}<${cru(alfa)},"${sim}","${naoT}")`, NOTA);

const MONTAR = {
  anova1(x, q) {
    alfaOk(q); const gs = grupos(x, q.ent, q.rot, q.por), k = gs.length, o = folha(); if (k < 2) nao('São precisos pelo menos dois grupos.'); if (gs.reduce((s, g) => s + g.n, 0) <= k) nao('Faltam repetições: cada grupo precisa de mais de um número.');
    o.t(0, 0, 'Anova: fator único', NEG); o.t(2, 0, 'RESUMO', NEG); o.cab(3, 0, ['Grupo', 'Contagem', 'Soma', 'Média', 'Variância']);
    gs.forEach((g, i) => { const l = 4 + i; o.t(l, 0, g.nome); o.f(l, 1, `COUNT(${g.R})`); o.f(l, 2, `SUM(${g.R})`); o.f(l, 3, `AVERAGE(${g.R})`, nf(N3)); o.f(l, 4, g.n > 1 ? `VAR.S(${g.R})` : '0', nf(N3)); });
    const a = 4 + k + 2, e = a + 1, t = a + 3, todos = gs.map((g) => g.R).join(','), ns = `${E(4, 1)}:${E(3 + k, 1)}`; o.t(a - 1, 0, 'ANOVA', NEG); o.cab(a, 0, CABA);
    linhaAnova(o, e, 'Entre grupos', `${E(t, 1)}-${E(e + 1, 1)}`, String(k - 1), e + 1, q.alfa); linhaAnova(o, e + 1, 'Dentro dos grupos', gs.map((g) => `DEVSQ(${g.R})`).join('+'), `SUM(${ns})-${k}`, e + 1); linhaAnova(o, t, 'Total', `DEVSQ(${todos})`, `SUM(${ns})-1`, null);
    conclusao(o, t + 2, e, 5, q.alfa, 'As médias são diferentes: o valor-P ficou abaixo do alfa.', 'Não dá para dizer que as médias são diferentes: o valor-P ficou acima do alfa.'); return { cel: o.cel, larg: { 0: 190 } };
  },
  anova2(x, q) {
    alfaOk(q); const d = q.rot ? 1 : 0, { f } = q.ent, a0 = q.ent, g = { l1: f.l1 + d, c1: f.c1 + d, l2: f.l2, c2: f.c2 }, r = g.l2 - g.l1 + 1, k = g.c2 - g.c1 + 1, o = folha(); if (r < 2 || k < 2) nao('São precisas pelo menos duas linhas e duas colunas de números.'); if (dosNumeros(x, a0, g).length !== r * k) nao('Todas as células da área precisam ter número.');
    o.t(0, 0, 'Anova: fator duplo sem repetição', NEG); o.cab(2, 0, ['RESUMO', 'Contagem', 'Soma', 'Média', 'Variância']); let l = 3; const linha = (t, R) => { o.t(l, 0, t); o.f(l, 1, `COUNT(${R})`); o.f(l, 2, `SUM(${R})`); o.f(l, 3, `AVERAGE(${R})`, nf(N3)); o.f(l, 4, `VAR.S(${R})`, nf(N3)); l++; };
    for (let i = 0; i < r; i++) linha((d && txt(val(x, a0, g.l1 + i, f.c1))) || `Linha ${i + 1}`, ref(x, a0, { l1: g.l1 + i, l2: g.l1 + i, c1: g.c1, c2: g.c2 })); const lc = ++l; for (let j = 0; j < k; j++) linha((d && txt(val(x, a0, f.l1, g.c1 + j))) || `Coluna ${j + 1}`, ref(x, a0, { l1: g.l1, l2: g.l2, c1: g.c1 + j, c2: g.c1 + j }));
    const T = ref(x, a0, g), CF = `SUM(${T})^2/${r * k}`, a = l + 2, L = a + 1; o.t(a - 1, 0, 'ANOVA', NEG); o.cab(a, 0, CABA);
    linhaAnova(o, L, 'Linhas', `SUMSQ(${E(3, 2)}:${E(2 + r, 2)})/${k}-${CF}`, String(r - 1), L + 2, q.alfa); linhaAnova(o, L + 1, 'Colunas', `SUMSQ(${E(lc, 2)}:${E(lc + k - 1, 2)})/${r}-${CF}`, String(k - 1), L + 2, q.alfa); linhaAnova(o, L + 2, 'Erro', `${E(L + 3, 1)}-${E(L, 1)}-${E(L + 1, 1)}`, String((r - 1) * (k - 1)), L + 2); linhaAnova(o, L + 3, 'Total', `DEVSQ(${T})`, String(r * k - 1), null); return { cel: o.cel, larg: { 0: 190 } };
  },
  anova2r(x, q) {
    alfaOk(q); const n = Math.trunc(q.rep), { f } = q.ent, a0 = q.ent, L0 = f.l1 + 1, C0 = f.c1 + 1, k = f.c2 - f.c1, tl = f.l2 - f.l1; if (n < 2) nao('São precisas pelo menos 2 linhas por amostra (com uma só, use a Anova sem repetição).'); if (k < 2) nao('São precisas pelo menos duas colunas de números, além da coluna dos rótulos.'); if (tl % n || tl / n < 2) nao(`A área tem ${tl} linhas de dados: não dá para dividir em amostras de ${n} linhas.`);
    const s = tl / n, o = folha(), B = (i1, i2, j1, j2) => ref(x, a0, { l1: L0 + i1, l2: L0 + i2, c1: C0 + j1, c2: C0 + j2 }); if (dosNumeros(x, a0, { l1: L0, l2: f.l2, c1: C0, c2: f.c2 }).length !== tl * k) nao('Todas as células da área precisam ter número (fora os rótulos).');
    o.t(0, 0, 'Anova: fator duplo com repetição', NEG); o.cab(2, 0, ['RESUMO', ...Array.from({ length: k }, (_, j) => txt(val(x, a0, f.l1, C0 + j)) || `Coluna ${j + 1}`), 'Total']); let l = 3; const som = [];
    const bloco = (t, i1, i2) => { o.t(l, 0, t, NEG); l++; som.push(l + 1); [['Contagem', 'COUNT'], ['Soma', 'SUM'], ['Média', 'AVERAGE'], ['Variância', 'VAR.S']].forEach(([tt, fn], m) => { o.t(l, 0, tt); for (let j = 0; j <= k; j++) o.f(l, 1 + j, `${fn}(${j < k ? B(i1, i2, j, j) : B(i1, i2, 0, k - 1)})`, m > 1 ? nf(N3) : undefined); l++; }); l++; };
    for (let i = 0; i < s; i++) bloco(txt(val(x, a0, L0 + i * n, f.c1)) || `Amostra ${i + 1}`, i * n, i * n + n - 1); bloco('Total', 0, tl - 1);
    const T = B(0, tl - 1, 0, k - 1), CF = `SUM(${T})^2/${tl * k}`, a = l + 1, L = a + 1, lt = som[s]; o.t(a - 1, 0, 'ANOVA', NEG); o.cab(a, 0, CABA);
    linhaAnova(o, L, 'Amostra', `(${som.slice(0, s).map((q2) => `${E(q2, k + 1)}^2`).join('+')})/${k * n}-${CF}`, String(s - 1), L + 3, q.alfa); linhaAnova(o, L + 1, 'Colunas', `SUMSQ(${E(lt, 1)}:${E(lt, k)})/${s * n}-${CF}`, String(k - 1), L + 3, q.alfa);
    linhaAnova(o, L + 2, 'Interações', `(${som.slice(0, s).map((q2) => `SUMSQ(${E(q2, 1)}:${E(q2, k)})`).join('+')})/${n}-${CF}-${E(L, 1)}-${E(L + 1, 1)}`, String((s - 1) * (k - 1)), L + 3, q.alfa); linhaAnova(o, L + 3, 'Dentro', `${E(L + 4, 1)}-${E(L, 1)}-${E(L + 1, 1)}-${E(L + 2, 1)}`, String(s * k * (n - 1)), L + 3); linhaAnova(o, L + 4, 'Total', `DEVSQ(${T})`, String(tl * k - 1), null); return { cel: o.cel, larg: { 0: 190 } };
  },
  correl: (x, q) => matriz(x, q, (a, b) => `CORREL(${a},${b})`, () => '1', 'Correlação'), covar: (x, q) => matriz(x, q, (a, b) => `COVARIANCE.P(${a},${b})`, (a) => `VAR.P(${a})`, 'Covariância'),
  suave(x, q) {
    if (!(q.amort > 0 && q.amort < 1)) nao('O fator de amortecimento fica entre 0 e 1 (o comum é de 0,2 a 0,3).'); const s = serie(x, q.ent, q.rot), o = folha(), d = cru(q.amort), a = cru(1 - q.amort); if (!s.cheio) nao('A série tem célula vazia ou texto no meio.');
    o.cab(0, 0, ['Ponto', s.nome || 'Dados', 'Previsto', ...(q.erro ? ['Erro padrão'] : [])]); for (let i = 0; i < s.n; i++) { const l = i + 1; o.t(l, 0, i + 1); o.f(l, 1, s.cel(i)); o.f(l, 2, i === 0 ? 'NA()' : i === 1 ? E(1, 1) : `${a}*${E(l - 1, 1)}+${d}*${E(l - 1, 2)}`, nf(N3)); if (q.erro) o.f(l, 3, i < 4 ? 'NA()' : `SQRT(SUMXMY2(${E(l - 3, 1)}:${E(l - 1, 1)},${E(l - 3, 2)}:${E(l - 1, 2)})/3)`, nf(N3)); }
    return { cel: o.cel, larg: { 1: 110, 2: 110, 3: 110 }, graf: q.graf ? { t: 'linha', titulo: 'Ajuste exponencial', f: { l1: 0, c1: 0, l2: s.n, c2: 2 } } : null };
  },
  movel(x, q) {
    const k = Math.trunc(q.n), s = serie(x, q.ent, q.rot), o = folha(); if (!s.cheio) nao('A série tem célula vazia ou texto no meio.'); if (!(k >= 2 && k <= s.n)) nao(`O intervalo fica entre 2 e ${s.n} (a quantidade de números).`);
    o.cab(0, 0, ['Ponto', s.nome || 'Dados', 'Média móvel', ...(q.erro ? ['Erro padrão'] : [])]); for (let i = 0; i < s.n; i++) { const l = i + 1; o.t(l, 0, i + 1); o.f(l, 1, s.cel(i)); o.f(l, 2, i < k - 1 ? 'NA()' : `AVERAGE(${E(l - k + 1, 1)}:${E(l, 1)})`, nf(N3)); if (q.erro) o.f(l, 3, i < 2 * k - 2 ? 'NA()' : `SQRT(SUMXMY2(${E(l - k + 1, 1)}:${E(l, 1)},${E(l - k + 1, 2)}:${E(l, 2)})/${k})`, nf(N3)); }
    return { cel: o.cel, larg: { 1: 110, 2: 110, 3: 110 }, graf: q.graf ? { t: 'linha', titulo: 'Média móvel', f: { l1: 0, c1: 0, l2: s.n, c2: 2 } } : null };
  },
  testeF(x, q) {
    alfaOk(q); const [a, b] = duas(x, q), o = folha(); o.t(0, 0, 'Teste-F: duas amostras para variâncias', NEG); o.cab(2, 0, ['', a.nome, b.nome]); tres(o, a, b); o.t(6, 0, 'gl'); o.f(6, 1, `${E(5, 1)}-1`); o.f(6, 2, `${E(5, 2)}-1`); o.t(7, 0, 'F'); o.f(7, 1, `${E(4, 1)}/${E(4, 2)}`, nf(N3));
    o.t(8, 0, 'P(F<=f) uni-caudal'); o.f(8, 1, `IF(${E(7, 1)}<1,F.DIST(${E(7, 1)},${E(6, 1)},${E(6, 2)},TRUE),F.DIST.RT(${E(7, 1)},${E(6, 1)},${E(6, 2)}))`, nf('0.0000')); o.t(9, 0, 'F crítico uni-caudal'); o.f(9, 1, `IF(${E(7, 1)}<1,F.INV(${cru(q.alfa)},${E(6, 1)},${E(6, 2)}),F.INV.RT(${cru(q.alfa)},${E(6, 1)},${E(6, 2)}))`, nf(N3));
    conclusao(o, 11, 8, 1, q.alfa, 'As variâncias são diferentes: use o Teste-T de variâncias diferentes.', 'Não dá para dizer que as variâncias são diferentes: serve o Teste-T de variâncias equivalentes.'); return { cel: o.cel, larg: { 0: 210, 1: 130, 2: 130 } };
  },
  tPar(x, q) {
    alfaOk(q); const [a, b] = duas(x, q), o = folha(); if (a.n !== b.n) nao('No teste em par, as duas variáveis precisam ter a mesma quantidade de linhas.'); if (!a.cheio || !b.cheio) nao('No teste em par não pode haver célula vazia nem texto no meio.');
    o.t(0, 0, 'Teste-T: duas amostras em par para médias', NEG); o.cab(2, 0, ['', a.nome, b.nome]); tres(o, a, b); o.t(6, 0, 'Correlação de Pearson'); o.f(6, 1, `PEARSON(${a.R},${b.R})`, nf(N3)); o.t(7, 0, 'Hipótese da diferença de média'); o.t(7, 1, q.hip); o.t(8, 0, 'gl'); o.f(8, 1, `${E(5, 1)}-1`);
    o.t(9, 0, 'Stat t'); o.f(9, 1, `(${E(3, 1)}-${E(3, 2)}-${E(7, 1)})/SQRT((${E(4, 1)}+${E(4, 2)}-2*${E(6, 1)}*SQRT(${E(4, 1)}*${E(4, 2)}))/${E(5, 1)})`, nf(N3)); return caudaT(o, 9, 8, q.alfa);
  },
  tIgual(x, q) {
    alfaOk(q); const [a, b] = duas(x, q), o = folha(); o.t(0, 0, 'Teste-T: duas amostras presumindo variâncias equivalentes', NEG); o.cab(2, 0, ['', a.nome, b.nome]); tres(o, a, b); o.t(6, 0, 'Variância agrupada'); o.f(6, 1, `((${E(5, 1)}-1)*${E(4, 1)}+(${E(5, 2)}-1)*${E(4, 2)})/(${E(5, 1)}+${E(5, 2)}-2)`, nf(N3)); o.t(7, 0, 'Hipótese da diferença de média'); o.t(7, 1, q.hip); o.t(8, 0, 'gl'); o.f(8, 1, `${E(5, 1)}+${E(5, 2)}-2`);
    o.t(9, 0, 'Stat t'); o.f(9, 1, `(${E(3, 1)}-${E(3, 2)}-${E(7, 1)})/SQRT(${E(6, 1)}*(1/${E(5, 1)}+1/${E(5, 2)}))`, nf(N3)); return caudaT(o, 9, 8, q.alfa);
  },
  tDif(x, q) {
    alfaOk(q); const [a, b] = duas(x, q), o = folha(), p = (k) => `(${E(4, k)}/${E(5, k)})`; o.t(0, 0, 'Teste-T: duas amostras presumindo variâncias diferentes', NEG); o.cab(2, 0, ['', a.nome, b.nome]); tres(o, a, b); o.t(6, 0, 'Hipótese da diferença de média'); o.t(6, 1, q.hip);
    o.t(7, 0, 'gl'); o.f(7, 1, `ROUND((${p(1)}+${p(2)})^2/(${p(1)}^2/(${E(5, 1)}-1)+${p(2)}^2/(${E(5, 2)}-1)),0)`); o.t(8, 0, 'Stat t'); o.f(8, 1, `(${E(3, 1)}-${E(3, 2)}-${E(6, 1)})/SQRT(${p(1)}+${p(2)})`, nf(N3)); return caudaT(o, 8, 7, q.alfa);
  },
  testeZ(x, q) {
    alfaOk(q); if (!(q.var1 > 0) || !(q.var2 > 0)) nao('Diga a variância conhecida das duas variáveis (número maior que zero).'); const [a, b] = duas(x, q), o = folha(), al = cru(q.alfa); o.t(0, 0, 'Teste-Z: duas amostras para médias', NEG); o.cab(2, 0, ['', a.nome, b.nome]);
    o.t(3, 0, 'Média'); o.f(3, 1, `AVERAGE(${a.R})`, nf(N3)); o.f(3, 2, `AVERAGE(${b.R})`, nf(N3)); o.t(4, 0, 'Variância conhecida'); o.t(4, 1, q.var1); o.t(4, 2, q.var2); o.t(5, 0, 'Observações'); o.f(5, 1, `COUNT(${a.R})`); o.f(5, 2, `COUNT(${b.R})`); o.t(6, 0, 'Hipótese da diferença de média'); o.t(6, 1, q.hip);
    o.t(7, 0, 'z'); o.f(7, 1, `(${E(3, 1)}-${E(3, 2)}-${E(6, 1)})/SQRT(${E(4, 1)}/${E(5, 1)}+${E(4, 2)}/${E(5, 2)})`, nf(N3)); [['P(Z<=z) uni-caudal', `1-NORM.S.DIST(ABS(${E(7, 1)}),TRUE)`], ['z crítico uni-caudal', `NORM.S.INV(1-${al})`], ['P(Z<=z) bi-caudal', `2*${E(8, 1)}`], ['z crítico bi-caudal', `NORM.S.INV(1-${al}/2)`]].forEach(([t, f], i) => { o.t(8 + i, 0, t); o.f(8 + i, 1, f, nf('0.0000')); });
    conclusao(o, 13, 10, 1, q.alfa, 'As médias são diferentes (bi-caudal).', 'Não dá para dizer que as médias são diferentes (bi-caudal).'); return { cel: o.cel, larg: { 0: 230, 1: 130, 2: 130 } };
  },
  fourier(x, q) {
    const s = serie(x, q.ent, q.rot), n = s.n, o = folha(); if (!q.inv && !s.cheio) nao('A série tem célula vazia ou texto no meio.'); if (n & (n - 1)) nao(`A quantidade de números precisa ser 2, 4, 8, 16, 32... (aqui são ${n}).`); if (n > 4096) nao('Até 4.096 números.');
    let re = Float64Array.from(s.xs.length === n ? s.xs : Array(n).fill(0)), im = new Float64Array(n); [re, im] = fft(re, im, q.inv ? 1 : -1); o.cab(0, 0, [q.inv ? 'Inversa' : 'Fourier', 'Magnitude']); const z = (v) => (Math.abs(v) < 1e-12 ? 0 : Number((q.inv ? v / n : v).toPrecision(15)));
    for (let i = 0; i < n; i++) { const a = z(re[i]), b = z(im[i]); o.t(i + 1, 0, b === 0 ? a : `${a === 0 ? '' : ptNum(a)}${b > 0 && a !== 0 ? '+' : ''}${b === 1 ? '' : b === -1 ? '-' : ptNum(b)}i`); o.t(i + 1, 1, Number(Math.hypot(a, b).toPrecision(15)), nf(N3)); } return { cel: o.cel, larg: { 0: 260, 1: 110 } };
  },
  histograma(x, q) {
    const a = q.ent, d = q.rot ? 1 : 0, g = { ...a.f, l1: a.f.l1 + d }; if (g.l2 < g.l1) nao('A área não tem dados depois do rótulo.'); const xs = dosNumeros(x, a, g), R = ref(x, a, g), o = folha(); if (!xs.length) nao('A área de entrada não tem números.'); let bs, celB = null;
    if (q.bloco) { const s = serie(x, q.bloco, q.rot && typeof val(x, q.bloco, q.bloco.f.l1, q.bloco.f.c1) !== 'number', 'O intervalo do bloco', 1); bs = s.xs.slice().sort((p, r) => p - r); celB = bs; } else { const mi = Math.min(...xs), ma = Math.max(...xs), k = Math.max(1, Math.floor(Math.sqrt(xs.length))); bs = ma > mi ? Array.from({ length: k }, (_, i) => Number((mi + i * (ma - mi) / k).toPrecision(12))) : [mi]; } void celB;
    if (bs.length > 500) nao('Blocos demais: até 500.'); const n = bs.length, conta = (i) => xs.filter((v) => (i === 0 ? v <= bs[0] : i === n ? v > bs[n - 1] : v > bs[i - 1] && v <= bs[i])).length, ac = q.acum ? 1 : 0;
    o.cab(0, 0, ['Bloco', 'Frequência', ...(ac ? ['% cumulativo'] : [])]); const cn = bs.map(cru), fx = (i) => (i === 0 ? `COUNTIF(${R},"<="&${cn[0]})` : i === n ? `COUNTIF(${R},">"&${cn[n - 1]})` : `COUNTIF(${R},"<="&${cn[i]})-COUNTIF(${R},"<="&${cn[i - 1]})`);
    let ord = Array.from({ length: n + 1 }, (_, i) => i); if (q.pareto) ord = ord.sort((p, r) => conta(r) - conta(p) || p - r); ord.forEach((i, k) => { const l = k + 1; o.t(l, 0, i === n ? 'Mais' : bs[i]); o.f(l, 1, fx(i)); if (ac) o.f(l, 2, `SUM(${E(1, 1)}:${E(l, 1)})/COUNT(${R})`, nf(PC)); });
    return { cel: o.cel, larg: { 0: 110, 1: 110, 2: 120 }, graf: q.graf ? { t: ac ? 'combinado' : 'colunas', titulo: 'Histograma', f: { l1: 0, c1: 0, l2: n + 1, c2: 1 + ac } } : null };
  },
  ordem(x, q) {
    const gs = grupos(x, q.ent, q.rot, q.por), o = folha(); gs.forEach((g, j) => { const f = g.f, ps = []; let p = 0; for (let l = f.l1; l <= f.l2; l++) for (let c = f.c1; c <= f.c2; c++) { p++; const v = val(x, q.ent, l, c); if (typeof v === 'number') ps.push([p, v]); } ps.sort((a, b) => b[1] - a[1] || a[0] - b[0]); const n = ps.length, k0 = j * 5; o.cab(0, k0, ['Ponto', g.nome, 'Ordem', 'Porcentagem']);
      ps.forEach(([pt, v], i) => { const pos = ps.findIndex((z) => z[1] === v), abaixo = ps.filter((z) => z[1] < v).length; o.t(i + 1, k0, pt); o.t(i + 1, k0 + 1, v); o.t(i + 1, k0 + 2, pos + 1); o.t(i + 1, k0 + 3, n > 1 ? Math.floor(abaixo / (n - 1) * 1e4 + 1e-9) / 1e4 : 1, nf(PC)); }); }); return { cel: o.cel, larg: {} };
  },
  aleatorio(x, q) {
    const k = Math.trunc(q.vars), n = Math.trunc(q.qtd); if (!(k >= 1 && k <= 50)) nao('O número de variáveis fica entre 1 e 50.'); if (!(n >= 1 && n * k <= 50000)) nao('A quantidade de números fica entre 1 e 50.000 no total.'); const sorte = gerador(q.semente), { p1, p2, dist } = q, o = folha(); let um;
    if (dist === 'uniforme') { if (!(p2 > p1)) nao('O segundo limite precisa ser maior que o primeiro.'); um = () => p1 + sorte() * (p2 - p1); } else if (dist === 'normal') { if (!(p2 > 0)) nao('O desvio padrão precisa ser maior que zero.'); um = () => p1 + p2 * normInv(Math.min(1 - 1e-16, Math.max(1e-16, sorte()))); } else if (dist === 'bernoulli') { if (!(p1 >= 0 && p1 <= 1)) nao('O valor p fica entre 0 e 1.'); um = () => (sorte() < p1 ? 1 : 0); } else if (dist === 'binomial') { const m = Math.trunc(p2); if (!(p1 >= 0 && p1 <= 1)) nao('O valor p fica entre 0 e 1.'); if (!(m >= 1 && m <= 1000)) nao('O número de tentativas fica entre 1 e 1.000.'); um = () => { let s = 0; for (let i = 0; i < m; i++) if (sorte() < p1) s++; return s; }; } else { if (!(p1 > 0 && p1 <= 500)) nao('O lambda fica entre 0 e 500.'); um = () => { let s = 0, t = 0; for (;;) { t -= Math.log(1 - sorte()); if (t > p1) return s; s++; } }; }
    o.cab(0, 0, Array.from({ length: k }, (_, j) => `Variável ${j + 1}`)); for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) o.t(i + 1, j, Number(um().toPrecision(15)), dist === 'uniforme' || dist === 'normal' ? nf(N3) : undefined); return { cel: o.cel, larg: {} };
  },
  regressao(x, q) {
    const s = serie(x, q.y, q.rot, 'O intervalo Y', 3), fX = q.x.f, d = q.rot ? 1 : 0, g = { ...fX, l1: fX.l1 + d }, k = g.c2 - g.c1 + 1, o = folha(); if (q.y.f.c1 !== q.y.f.c2) nao('O intervalo Y precisa ser uma coluna só.'); if (g.l2 - g.l1 + 1 !== s.n) nao('Y e X precisam ter a mesma quantidade de linhas.'); if (k > 16) nao('Até 16 colunas em X, como no Excel.'); if (!s.cheio || dosNumeros(x, q.x, g).length !== s.n * k) nao('Há célula vazia ou texto em Y ou em X.'); if (s.n <= k + (q.zero ? 0 : 1)) nao('Faltam dados: são precisas mais linhas do que colunas de X.'); if (!(q.conf > 0 && q.conf < 100)) nao('O nível de confiança fica entre 0 e 100.');
    const X = ref(x, q.x, g), LN = (i, j) => `INDEX(LINEST(${s.R},${X},${q.zero ? 'FALSE' : 'TRUE'},TRUE),${i},${j})`, nm = Array.from({ length: k }, (_, j) => (d && txt(val(x, q.x, fX.l1, g.c1 + j))) || `Variável X ${j + 1}`), al = cru(Number((1 - q.conf / 100).toPrecision(12))), cf = String(q.conf).replace('.', ',') + '%';
    o.t(0, 0, 'RESUMO DOS RESULTADOS', NEG); o.cab(2, 0, ['Estatística de regressão', '']); [['R múltiplo', `SQRT(${E(4, 1)})`], ['R-Quadrado', LN(3, 1)], ['R-quadrado ajustado', `1-(1-${E(4, 1)})*${s.n - (q.zero ? 0 : 1)}/${E(12, 1)}`], ['Erro padrão', LN(3, 2)], ['Observações', `COUNT(${s.R})`]].forEach(([t, f], i) => { o.t(3 + i, 0, t); o.f(3 + i, 1, f, i < 4 ? nf(N3) : undefined); });
    o.t(9, 0, 'ANOVA', NEG); o.cab(10, 0, ['', 'gl', 'SQ', 'MQ', 'F', 'F de significação']); o.t(11, 0, 'Regressão'); o.f(11, 1, String(k)); o.f(11, 2, LN(5, 1), nf(N3)); o.f(11, 3, `${E(11, 2)}/${E(11, 1)}`, nf(N3)); o.f(11, 4, `${E(11, 3)}/${E(12, 3)}`, nf(N3)); o.f(11, 5, `F.DIST.RT(${E(11, 4)},${E(11, 1)},${E(12, 1)})`, nf('0.0000')); o.t(12, 0, 'Resíduo'); o.f(12, 1, LN(4, 2)); o.f(12, 2, LN(5, 2), nf(N3)); o.f(12, 3, `${E(12, 2)}/${E(12, 1)}`, nf(N3)); o.t(13, 0, 'Total'); o.f(13, 1, `${E(11, 1)}+${E(12, 1)}`); o.f(13, 2, `${E(11, 2)}+${E(12, 2)}`, nf(N3));
    o.cab(15, 0, ['', 'Coeficientes', 'Erro padrão', 'Stat t', 'valor-P', `${cf} inferiores`, `${cf} superiores`]); const lin = (l, t, j) => { o.t(l, 0, t); if (j == null) { o.t(l, 1, 0); return; } o.f(l, 1, LN(1, j), nf(N3)); o.f(l, 2, LN(2, j), nf(N3)); o.f(l, 3, `${E(l, 1)}/${E(l, 2)}`, nf(N3)); o.f(l, 4, `T.DIST.2T(ABS(${E(l, 3)}),${E(12, 1)})`, nf('0.0000')); for (const [c, sg] of [[5, '-'], [6, '+']]) o.f(l, c, `${E(l, 1)}${sg}T.INV.2T(${al},${E(12, 1)})*${E(l, 2)}`, nf(N3)); };
    lin(16, 'Interseção', q.zero ? null : k + 1); nm.forEach((t, j) => lin(17 + j, t, k - j)); let l = 17 + k + 1, graf = null;
    if (q.resid || q.graf) { o.t(l, 0, 'RESULTADOS DE RESÍDUOS', NEG); l++; const um = k === 1 && q.graf; o.cab(l, 0, um ? [nm[0], s.nome || 'Y', 'Y previsto', ...(q.resid ? ['Resíduos', 'Resíduos padrão'] : [])] : ['Observação', s.nome || 'Y', 'Y previsto', ...(q.resid ? ['Resíduos', 'Resíduos padrão'] : [])]); const l0 = l + 1, lf = l + s.n;
      for (let i = 0; i < s.n; i++) { const r = l0 + i; if (um) o.f(r, 0, ref(x, q.x, { l1: g.l1 + i, l2: g.l1 + i, c1: g.c1, c2: g.c1 })); else o.t(r, 0, i + 1); o.f(r, 1, s.cel(i)); o.f(r, 2, `${E(16, 1)}+${nm.map((_, j) => `${E(17 + j, 1)}*${ref(x, q.x, { l1: g.l1 + i, l2: g.l1 + i, c1: g.c1 + j, c2: g.c1 + j })}`).join('+')}`, nf(N3)); if (q.resid) { o.f(r, 3, `${E(r, 1)}-${E(r, 2)}`, nf(N3)); o.f(r, 4, `${E(r, 3)}/SQRT(DEVSQ(${E(l0, 3)}:${E(lf, 3)})/${s.n - 1})`, nf(N3)); } }
      if (q.graf) graf = { t: um ? 'dispersao' : 'linha', titulo: um ? 'Ajuste da linha' : 'Y e Y previsto', f: { l1: l, c1: 0, l2: lf, c2: 2 } }; }
    return { cel: o.cel, larg: { 0: 210, 1: 120, 2: 120, 3: 120, 4: 120, 5: 130, 6: 130 }, graf };
  },
};
const ptNum = (n) => String(n).replace('.', ',');
function matriz(x, q, fora, diag, tit) { const gs = grupos(x, q.ent, q.rot, q.por, 2), o = folha(); if (gs.length < 2) nao('São precisas pelo menos duas colunas de números.'); o.cab(0, 0, [tit, ...gs.map((g) => g.nome)]); gs.forEach((g, i) => { o.t(i + 1, 0, g.nome, NEG); for (let j = 0; j <= i; j++) o.f(i + 1, j + 1, i === j ? diag(g.R) : fora(gs[j].R, g.R), nf(N3)); }); return { cel: o.cel, larg: { 0: 150 } }; }
const duas = (x, q) => { const a = serie(x, q.v1, q.rot, 'A variável 1'), b = serie(x, q.v2, q.rot, 'A variável 2'); a.nome = a.nome || 'Variável 1'; b.nome = b.nome || 'Variável 2'; return [a, b]; };
const tres = (o, a, b) => [['Média', 'AVERAGE', N3], ['Variância', 'VAR.S', N3], ['Observações', 'COUNT']].forEach(([t, fn, f], i) => { o.t(3 + i, 0, t); o.f(3 + i, 1, `${fn}(${a.R})`, f && nf(f)); o.f(3 + i, 2, `${fn}(${b.R})`, f && nf(f)); });
function caudaT(o, lt, lg, alfa) { const t = `ABS(${E(lt, 1)})`, g = E(lg, 1), al = cru(alfa); [['P(T<=t) uni-caudal', `T.DIST.RT(${t},${g})`], ['t crítico uni-caudal', `T.INV.2T(${cru(alfa * 2)},${g})`], ['P(T<=t) bi-caudal', `T.DIST.2T(${t},${g})`], ['t crítico bi-caudal', `T.INV.2T(${al},${g})`]].forEach(([n, f], i) => { o.t(lt + 1 + i, 0, n); o.f(lt + 1 + i, 1, f, nf('0.0000')); }); conclusao(o, lt + 6, lt + 3, 1, alfa, 'As médias são diferentes (bi-caudal): o P ficou abaixo do alfa.', 'Não dá para dizer que as médias são diferentes (bi-caudal): o P ficou acima do alfa.'); return { cel: o.cel, larg: { 0: 230, 1: 130, 2: 130 } }; }
function fft(re, im, s) { const n = re.length; if (n === 1) return [re, im]; const h = n / 2, p = [new Float64Array(h), new Float64Array(h), new Float64Array(h), new Float64Array(h)]; for (let i = 0; i < h; i++) { p[0][i] = re[2 * i]; p[1][i] = im[2 * i]; p[2][i] = re[2 * i + 1]; p[3][i] = im[2 * i + 1]; } const [ar, ai] = fft(p[0], p[1], s), [br, bi] = fft(p[2], p[3], s), R = new Float64Array(n), I = new Float64Array(n); for (let i = 0; i < h; i++) { const a = s * 2 * Math.PI * i / n, c = Math.cos(a), d = Math.sin(a), x = c * br[i] - d * bi[i], y = c * bi[i] + d * br[i]; R[i] = ar[i] + x; I[i] = ai[i] + y; R[i + h] = ar[i] - x; I[i + h] = ai[i] - y; } return [R, I]; }
/** com semente, a mesma sequência sempre (mulberry32); sem, sorteio novo */
function gerador(s) { if (s == null || !Number.isFinite(s)) return Math.random; let a = Math.trunc(s) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
void comb; void chave;

/** Põe a saída numa aba nova (destino null) ou a partir de uma célula ({ abaId, l, c }). → { mud, id?, nome?, area, cheias } */
export function gravarAnalise(c, abaId, r, destino) {
  const l0 = destino ? destino.l : 0, c0 = destino ? destino.c : 0, fx = (f) => f.replace(/@(\d+),(\d+)@/g, (_, l, k) => letraCol(+k + c0) + (+l + l0 + 1)); let L = 0, C = 0; for (const [l, k] of r.cel) { if (l > L) L = l; if (k > C) C = k; }
  const area = { l1: l0, c1: c0, l2: l0 + L, c2: c0 + C }; if (area.l2 >= 1048576 || area.c2 >= 16384) return { erro: 'Não cabe a partir dessa célula.' };
  const graf = (nomeAba, at) => (r.graf ? novoGrafico({ t: r.graf.t, titulo: r.graf.titulo, dados: { aba: nomeAba, fx: textoFaixa({ l1: r.graf.f.l1 + l0, l2: r.graf.f.l2 + l0, c1: r.graf.f.c1 + c0, c2: r.graf.f.c2 + c0 }) }, op: { legenda: 'baixo' } }, at) : null);
  if (!destino) { let estilos = c.estilos; const cel = {}; for (const [l, k, x] of r.cel) { let s = 0; if (x.e) { const q = indiceEstilo(estilos, x.e); estilos = q.estilos; s = q.s; } if (x.f == null && x.v === '' && !s) continue; cel[chave(l, k)] = { ...(x.f != null ? { f: fx(x.f) } : x.v === '' ? {} : { v: x.v }), ...(s ? { s } : {}) }; } const a = novaAba(c, abaId, r.nome, cel, r.larg, estilos); const g = graf(a.nome, { l: 1, c: C + 2, w: 560, h: 320 }); if (g) a.mud[`conteudo.abas.${a.id}`].objs = [g]; return { ...a, area, cheias: 0 }; }
  const lote = new Lote(c), alvo = c.abas[destino.abaId]; let cheias = 0; for (const [l, k, x] of r.cel) { const ch = chave(l + l0, k + c0), y = alvo.cel[ch]; if (y && (y.f != null || (y.v != null && y.v !== ''))) cheias++; const s = x.e ? lote.estilo(x.e) : 0; lote.por(destino.abaId, ch, x.f == null && x.v === '' ? (s ? { s } : undefined) : { ...(x.f != null ? { f: fx(x.f) } : { v: x.v }), ...(s ? { s } : {}) }); }
  const mud = lote.mudancas(), g = graf(alvo.nome, { l: l0, c: c0 + C + 2, w: 560, h: 320 }); if (g) mud[`conteudo.abas.${destino.abaId}.objs`] = [...(alvo.objs || []), g]; return { mud, area, cheias, id: destino.abaId };
}
