/* Vértice Docs · Planilha (v0.6.316): Ir Para Especial, Preencher Série e Criar Nomes a partir da Seleção, como no Excel. Sem tela. */
import { Lote, contorno, filtrada, juntarTrechos } from './operacoes.js';
import { chave, lerChave, MAX_COL, MAX_LIN, letraCol } from './ref.js';
import { faixasDe } from './regras.js';
import { ehErro } from './valores.js';
import { ehFormatoData } from './formato.js';
import { estiloDe, validarNomeDefinido } from './modelo.js';

export const TIPOS_IR = [['branco', 'Em branco'], ['constantes', 'Constantes', 1], ['formulas', 'Fórmulas', 1], ['visiveis', 'Somente células visíveis'], ['regiao', 'Região atual'], ['ultima', 'Última célula'], ['difLinha', 'Diferenças por linha'], ['difColuna', 'Diferenças por coluna'], ['comentarios', 'Comentários'], ['condicional', 'Formatação condicional'], ['validacao', 'Validação de dados']];
export const VALORES_IR = [['numero', 'Números'], ['texto', 'Texto'], ['logico', 'Verdadeiro ou falso'], ['erro', 'Erros']];
export const MAX_AREAS = 2000;

/** células soltas → retângulos: junta na linha e depois as linhas iguais de cima para baixo */
export function areasDe(cels) {
  const por = new Map(); for (const [l, c] of cels) { let x = por.get(l); if (!x) por.set(l, (x = [])); x.push(c); } const abertas = new Map(), out = [];
  for (const l of [...por.keys()].sort((a, b) => a - b)) { const agora = new Set(); for (const [a, b] of juntarTrechos(por.get(l).map((c) => [c, c]))) { const k = a + ':' + b, u = abertas.get(k); agora.add(k); if (u && u.l2 === l - 1) u.l2 = l; else { const f = { l1: l, c1: a, l2: l, c2: b }; abertas.set(k, f); out.push(f); } } for (const k of abertas.keys()) if (!agora.has(k)) abertas.delete(k); }
  return out;
}
const cheio = (x) => !!x && (x.v !== undefined && x.v !== '' || x.f != null || !!x.im);
/** a região em volta da célula: até a linha e a coluna vazias (Ctrl+Shift+*) */
export function regiaoAtual(aba, l, c) {
  const usadas = new Map(); let L = 0, C = 0; for (const k in aba.cel) if (cheio(aba.cel[k])) { const p = lerChave(k); if (!p) continue; let s = usadas.get(p.l); if (!s) usadas.set(p.l, (s = new Set())); s.add(p.c); L = Math.max(L, p.l); C = Math.max(C, p.c); }
  const f = { l1: l, l2: l, c1: c, c2: c }, linha = (x) => { const s = usadas.get(x); if (s) for (let q = Math.max(0, f.c1 - 1); q <= f.c2 + 1; q++) if (s.has(q)) return true; return false; }, col = (x) => { for (let q = Math.max(0, f.l1 - 1); q <= f.l2 + 1; q++) if (usadas.has(q) && usadas.get(q).has(x)) return true; return false; };
  for (let m = true; m;) { m = false; if (f.l1 > 0 && linha(f.l1 - 1)) { f.l1--; m = true; } if (f.l2 < L && linha(f.l2 + 1)) { f.l2++; m = true; } if (f.c1 > 0 && col(f.c1 - 1)) { f.c1--; m = true; } if (f.c2 < C && col(f.c2 + 1)) { f.c2++; m = true; } } return f;
}
/** tipo: um de TIPOS_IR; de: quais valores (constantes e fórmulas); mesma: só a regra da célula ativa. Uma célula só escolhida = a área usada inteira.
    → { faixas, n } ou { erro } */
export function irEspecial({ c, abaId, motor, faixas, ativa, tipo, de = ['numero', 'texto', 'logico', 'erro'], mesma = false }) {
  const aba = c.abas[abaId]; let lMax = 0, cMax = 0; for (const k in aba.cel) { const p = lerChave(k); if (p) { lMax = Math.max(lMax, p.l); cMax = Math.max(cMax, p.c); } } for (const k in aba.com || {}) { const p = lerChave(k); if (p) { lMax = Math.max(lMax, p.l); cMax = Math.max(cMax, p.c); } }
  const uma = faixas.length === 1 && faixas[0].l1 === faixas[0].l2 && faixas[0].c1 === faixas[0].c2, onde = (uma ? [{ l1: 0, c1: 0, l2: lMax, c2: cMax }] : faixas).map((f) => ({ ...f })), corta = (f) => ({ l1: f.l1, c1: f.c1, l2: Math.min(f.l2, lMax), c2: Math.min(f.c2, cMax) }), nada = { erro: 'Nenhuma célula foi encontrada.' }, fim = (l) => { const n = l.reduce((q, f) => q + (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1), 0); return !l.length ? nada : l.length > MAX_AREAS ? { erro: `São ${l.length.toLocaleString('pt-BR')} pedaços separados, e o limite é ${MAX_AREAS.toLocaleString('pt-BR')}. Escolha uma área menor.` } : { faixas: l, n }; };
  if (tipo === 'ultima') return { faixas: [{ l1: lMax, l2: lMax, c1: cMax, c2: cMax }], n: 1 }; if (tipo === 'regiao') { const f = regiaoAtual(aba, ativa.l, ativa.c); return { faixas: [f], n: (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) }; }
  if (tipo === 'visiveis') { const out = [], so = (a, b, some) => { const r = []; let i = a; for (let x = a; x <= b + 1; x++) if (x > b || some(x)) { if (x > i) r.push([i, x - 1]); i = x + 1; } return r; }; for (const f of onde) { const g = f.l2 > lMax + 5000 ? { ...f, l2: Math.max(f.l1, lMax) } : f; for (const [a, b] of so(g.l1, g.l2, (l) => !!(aba.ocL && aba.ocL[l]))) for (const [p, q] of so(g.c1, Math.min(g.c2, f.c1 + 1000), (k) => !!(aba.ocC && aba.ocC[k]))) out.push({ l1: a, l2: b, c1: p, c2: q }); } return fim(out); }
  if (tipo === 'condicional' || tipo === 'validacao') { const rs = (tipo === 'condicional' ? aba.cf : aba.val) || [], q = mesma ? rs.filter((r) => faixasDe(r.fx).some((f) => ativa.l >= f.l1 && ativa.l <= f.l2 && ativa.c >= f.c1 && ativa.c <= f.c2)) : rs, out = []; for (const r of q) for (const f of faixasDe(r.fx)) for (const o of uma ? [{ l1: 0, c1: 0, l2: MAX_LIN - 1, c2: MAX_COL - 1 }] : onde) { const g = { l1: Math.max(f.l1, o.l1), l2: Math.min(f.l2, o.l2), c1: Math.max(f.c1, o.c1), c2: Math.min(f.c2, o.c2) }; if (g.l1 <= g.l2 && g.c1 <= g.c2 && !out.some((z) => z.l1 <= g.l1 && z.l2 >= g.l2 && z.c1 <= g.c1 && z.c2 >= g.c2)) out.push(g); } return fim(out); }
  const cels = []; if (tipo === 'comentarios') { for (const k in aba.com || {}) { const p = lerChave(k); if (p && onde.some((f) => p.l >= f.l1 && p.l <= f.l2 && p.c >= f.c1 && p.c <= f.c2)) cels.push([p.l, p.c]); } return fim(areasDe(cels)); }
  const area = onde.map(corta).filter((f) => f.l1 <= f.l2 && f.c1 <= f.c2); if (!area.length) return nada; if (area.reduce((q, f) => q + (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1), 0) > 3e6) return { erro: 'A área é grande demais. Escolha uma parte.' };
  const some = filtrada(aba), quer = new Set(de), cl = (v) => (ehErro(v) || (v && typeof v === 'object' && v.e) ? 'erro' : typeof v === 'number' ? 'numero' : typeof v === 'boolean' ? 'logico' : 'texto'), val = (l, k) => motor.valor(abaId, l, k), igual = (a, b) => (a == null ? '' : typeof a === 'string' ? a.toLowerCase() : a) === (b == null ? '' : typeof b === 'string' ? b.toLowerCase() : b);
  for (const f of area) for (let l = f.l1; l <= f.l2; l++) { if (some(l)) continue; for (let k = f.c1; k <= f.c2; k++) {
    const x = aba.cel[chave(l, k)];
    if (tipo === 'branco') { if (!cheio(x) && (val(l, k) == null || val(l, k) === '')) cels.push([l, k]); } else if (tipo === 'constantes') { if (x && x.f == null && x.v !== undefined && x.v !== '' && quer.has(cl(x.v))) cels.push([l, k]); } else if (tipo === 'formulas') { if (x && x.f != null && quer.has(cl(val(l, k)))) cels.push([l, k]); }
    else if (tipo === 'difLinha') { const b = ativa.c >= f.c1 && ativa.c <= f.c2 ? ativa.c : f.c1; if (k !== b && !igual(val(l, k), val(l, b))) cels.push([l, k]); } else if (tipo === 'difColuna') { const b = ativa.l >= f.l1 && ativa.l <= f.l2 ? ativa.l : f.l1; if (l !== b && !igual(val(l, k), val(b, k))) cels.push([l, k]); }
  } }
  return fim(areasDe(cels));
}

/* ---------- Preencher Série ---------- */
export const TIPOS_SERIE = [['linear', 'Linear (soma)'], ['cresce', 'Crescimento (multiplica)'], ['data', 'Data']], UNIDADES = [['dia', 'Dia'], ['util', 'Dia da semana (sem sábado e domingo)'], ['mes', 'Mês'], ['ano', 'Ano']];
const DIA = 86400000, BASE = Date.UTC(1899, 11, 30), somaMes = (s, n) => { const d = new Date(BASE + Math.floor(s) * DIA), q = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + n, 1)), ult = new Date(Date.UTC(q.getUTCFullYear(), q.getUTCMonth() + 1, 0)).getUTCDate(); return Math.round((Date.UTC(q.getUTCFullYear(), q.getUTCMonth(), Math.min(d.getUTCDate(), ult)) - BASE) / DIA) + (s % 1); };
function* termos(v0, { tipo, un, passo, limite }) {
  let v = v0; const passou = (x) => limite != null && (tipo === 'cresce' ? (Math.abs(passo) >= 1 ? x > limite : x < limite) : passo >= 0 ? x > limite : x < limite);
  for (let i = 1; ; i++) { if (tipo === 'cresce') v = v0 * passo ** i; else if (tipo === 'linear') v = v0 + passo * i; else if (un === 'mes') v = somaMes(v0, passo * i); else if (un === 'ano') v = somaMes(v0, passo * i * 12); else if (un === 'util') { let r = Math.abs(Math.trunc(passo)); while (r > 0) { v += Math.sign(passo); const d = (Math.floor(v) + 6) % 7; if (d !== 0 && d !== 6) r--; } } else v = v0 + passo * i; v = tipo === 'data' ? v : Number(v.toPrecision(15)); if (passou(v) || !Number.isFinite(v)) return; yield v; }
}
/** f: a faixa; op: { em: 'colunas'|'linhas', tipo, un, passo, limite }. O começo é a primeira célula de cada coluna (ou linha). Uma célula só: precisa de limite. */
export function preencherSerie(c, abaId, f, op) {
  const lote = new Lote(c), aba = c.abas[abaId], col = op.em === 'colunas', some = filtrada(aba), so1 = f.l1 === f.l2 && f.c1 === f.c2; if (!Number.isFinite(op.passo)) return { erro: 'Escreva o incremento.' }; if ((so1 || (col ? f.l1 === f.l2 : f.c1 === f.c2)) && op.limite == null) return { erro: `Escolha mais células ${col ? 'para baixo' : 'para o lado'} ou escreva o limite.` };
  if (op.passo === 0 && op.limite != null && so1) return { erro: 'Com incremento zero a série não chega ao limite.' }; let n = 0, area = { ...f }, sem = 0;
  for (let i = col ? f.c1 : f.l1; i <= (col ? f.c2 : f.l2); i++) {
    if (!col && some(i)) continue; const a = col ? f.l1 : f.c1, k0 = col ? chave(a, i) : chave(i, a), x = aba.cel[k0]; if (!x || x.f != null || typeof x.v !== 'number') { sem++; continue; } const livre = (col ? f.l1 === f.l2 : f.c1 === f.c2), ate = livre ? Math.min((col ? MAX_LIN : MAX_COL) - 1, a + 20000) : col ? f.l2 : f.c2; let p = a;
    for (const v of termos(x.v, op)) { do p++; while (p <= ate && col && some(p)); if (p > ate) break; const k = col ? chave(p, i) : chave(i, p), y = aba.cel[k] || {}, z = { ...y, v }; for (const q of ['f', 'da', 'lg', 'rt', 'im']) delete z[q]; if (x.s) z.s = x.s; lote.por(abaId, k, z); n++; area = contorno([area, col ? { l1: p, l2: p, c1: i, c2: i } : { l1: i, l2: i, c1: p, c2: p }]); }
  }
  return n ? { lote, n, area } : { erro: sem ? 'A primeira célula precisa ter um número ou uma data digitada.' : 'Nada para preencher com esse incremento e esse limite.' };
}
/** o palpite do Excel: incremento pela diferença entre as duas primeiras células; data quando a primeira é data */
export function palpiteDaSerie(c, abaId, f) { const aba = c.abas[abaId], em = f.l2 - f.l1 >= f.c2 - f.c1 ? 'colunas' : 'linhas', a = aba.cel[chave(f.l1, f.c1)], b = aba.cel[em === 'colunas' ? chave(f.l1 + 1, f.c1) : chave(f.l1, f.c1 + 1)], data = !!a && ehFormatoData(estiloDe(c, a).nf || ''), dentro = em === 'colunas' ? f.l2 > f.l1 : f.c2 > f.c1; return { em, tipo: data ? 'data' : 'linear', un: 'dia', passo: a && b && dentro && typeof a.v === 'number' && typeof b.v === 'number' && b.v !== a.v ? Number((b.v - a.v).toPrecision(12)) : 1 }; }

/* ---------- nomes a partir da seleção ---------- */
/** o título → nome que o Excel aceita */
export const nomeDoTitulo = (t) => { let s = String(t ?? '').trim().replace(/[^\wÀ-ÿ.]+/g, '_').replace(/^_+(?=[A-Za-zÀ-ÿ])|_+$/g, ''); if (!s) return ''; if (!/^[A-Za-zÀ-ÿ_]/.test(s)) s = '_' + s; if (lerChave(s) || /^[A-Za-z]{1,3}\d+$/.test(s) || /^[RrCc]\d*$/.test(s)) s += '_'; return s.slice(0, 255); };
/** onde: { cima, esquerda, baixo, direita } → { itens: [{ nome, f }], ruins: [títulos que não servem] } */
export function nomesDaSelecao(c, f, onde, textoDe) {
  const itens = [], ruins = [], l1 = f.l1 + (onde.cima ? 1 : 0), l2 = f.l2 - (onde.baixo ? 1 : 0), c1 = f.c1 + (onde.esquerda ? 1 : 0), c2 = f.c2 - (onde.direita ? 1 : 0); if (l1 > l2 || c1 > c2) return { itens, ruins, erro: 'Escolha os títulos junto com os dados.' };
  const poe = (t, g) => { const bruto = String(textoDe(t.l, t.c) ?? '').trim(), n = nomeDoTitulo(bruto); if (!n) return; if (itens.some((x) => x.nome.toLowerCase() === n.toLowerCase()) || validarNomeDefinido(n, { ...c, nomes: {} })) { ruins.push(bruto || letraCol(t.c)); return; } itens.push({ nome: n, f: g, ja: !!(c.nomes || {})[n.toLowerCase()] }); };
  for (const [sim, l] of [[onde.cima, f.l1], [onde.baixo, f.l2]]) if (sim) for (let k = c1; k <= Math.min(c2, c1 + 500); k++) poe({ l, c: k }, { l1, l2, c1: k, c2: k }); for (const [sim, k] of [[onde.esquerda, f.c1], [onde.direita, f.c2]]) if (sim) for (let l = l1; l <= Math.min(l2, l1 + 500); l++) poe({ l, c: k }, { l1: l, l2: l, c1, c2 }); return { itens, ruins };
}
