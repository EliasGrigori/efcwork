/* Vértice Docs v0.6.186 a v0.6.188 (etapa 0.8.6, F159) · Gráfico no Quadro. Parte sem tela (testada no node).
   Decisões do Elias (12/12/2026): tipos do Documento e da qualidade; dados numa tabelinha (como no Documento), ligados a uma
   Planilha (atualiza sozinho ao abrir o quadro e quando a Planilha é salva) ou contados dos próprios post-its.
   O desenho é o mesmo da Planilha e do Documento (graficoPlano.js e desenhoGrafico.js).

   Item do quadro: { tipo: 'grafico', x, y, w, h, z, texto (descrição para leitor de tela),
     gr: { t, titulo, op: { legenda, rotulos, meta, lsc, lic, eixoX, eixoY, cores, empilhado, min, max }, estilo? },
     grade: [[célula]] (a 1ª linha são os nomes das séries; a 1ª coluna, as categorias; célula = texto ou número),
     origem: 'grade' | 'planilha' | 'postits' (de onde vêm os dados; 'fonte' já é a letra do item),
     lig?: { id, nome, aba, faixa, em } (v0.6.187: de qual Planilha vieram os dados e quando foram lidos; sumiu?: true),
     conta?: { por: 'coluna' | 'cor' | 'etiqueta' | 'situacao', so?: 'postit' } (v0.6.188: o que contar nos post-its) } */
import { dadosDaFaixa, TIPOS_GRAFICO, NOME_TIPO, fxSeguro } from '../planilha/graficos.js';
import { construir, aplicarPacote, fxDoEstilo, fxDoLayout, pacoteCores, PALETAS } from '../planilha/graficoPlano.js';
import { svgDoPlano, TEMA_CLARO } from '../planilha/desenhoGrafico.js';

/** os 12 tipos: os 8 do Documento e os da qualidade (Pareto, Carta de controle, Histograma, Velocímetro) */
export const TIPOS_Q = [['colunas', 'Colunas'], ['barras', 'Barras'], ['linha', 'Linha'], ['area', 'Área'], ['pizza', 'Pizza'], ['rosca', 'Rosca'], ['dispersao', 'Dispersão (X Y)'], ['combinado', 'Colunas + Linha'],
  ['pareto', 'Pareto'], ['controle', 'Carta de controle'], ['histograma', 'Histograma'], ['velocimetro', 'Velocímetro']];
const TIPOS_OK = new Set(TIPOS_GRAFICO.map((t) => t[0]));
export const DA_QUALIDADE = new Set(['pareto', 'controle', 'histograma', 'velocimetro']);
export const GRADE_PADRAO_Q = [['', 'Série 1', 'Série 2', 'Série 3'], ['Categoria 1', '4,3', '2,4', '2'], ['Categoria 2', '2,5', '4,4', '2'], ['Categoria 3', '3,5', '1,8', '3'], ['Categoria 4', '4,5', '2,8', '5']];
/* a tabelinha da qualidade (uma série só): Pareto com causas, Carta e Histograma com medidas, Velocímetro com um valor */
export const GRADE_QUALIDADE = {
  pareto: [['', 'Ocorrências'], ['Falta de treinamento', '18'], ['Equipamento sem calibração', '11'], ['Embalagem danificada', '7'], ['Atraso do fornecedor', '4'], ['Outros', '2']],
  controle: [['', 'Medida'], ['Amostra 1', '10,2'], ['Amostra 2', '9,8'], ['Amostra 3', '10,5'], ['Amostra 4', '10,1'], ['Amostra 5', '9,6'], ['Amostra 6', '10,9'], ['Amostra 7', '10,0'], ['Amostra 8', '9,9']],
  histograma: [['', 'Medida'], ['Amostra 1', '10,2'], ['Amostra 2', '9,8'], ['Amostra 3', '10,5'], ['Amostra 4', '10,1'], ['Amostra 5', '9,6'], ['Amostra 6', '10,9'], ['Amostra 7', '10,0'], ['Amostra 8', '9,9'], ['Amostra 9', '10,3'], ['Amostra 10', '9,7']],
  velocimetro: [['', 'Resultado'], ['Atual', '72']],
};
export const MAX_L = 500, MAX_C = 20, MAX_TXT = 80;
export const LEGENDAS = [['baixo', 'Inferior'], ['dir', 'Direita'], ['cima', 'Superior'], ['esq', 'Esquerda'], ['nao', 'Nenhuma']];

const ehNum = (v) => typeof v === 'number' && Number.isFinite(v);
/** número escrito do jeito brasileiro (1.234,5) ou do jeito do Excel (1234.5); o resto é texto */
export function numeroBr(v) {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  const t = String(v ?? '').trim();
  if (!t) return null;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$|^-?\d+(,\d+)?$/.test(t)) return Number(t.replace(/\./g, '').replace(',', '.'));
  if (/^-?\d*\.\d+$/.test(t)) return Number(t);
  return null;
}

/** a tabelinha limpa: até 500 linhas e 20 colunas, células de texto curto ou número */
export function gradeValida(grade) {
  if (!Array.isArray(grade)) return null;
  const g = grade.slice(0, MAX_L).filter(Array.isArray).map((l) => l.slice(0, MAX_C).map((x) => (ehNum(x) ? x : String(x ?? '').slice(0, MAX_TXT))));
  return g.length ? g : null;
}

/** o g do gráfico limpo (só o que o Quadro usa) */
export function gValido(g) {
  const o = g && typeof g === 'object' ? g : {};
  const op = o.op && typeof o.op === 'object' ? o.op : {};
  const num = (v) => (ehNum(v) ? v : undefined);
  const out = {
    t: TIPOS_OK.has(o.t) ? o.t : 'colunas',
    titulo: typeof o.titulo === 'string' ? o.titulo.slice(0, 120) : '',
    op: {
      legenda: LEGENDAS.some(([k]) => k === op.legenda) ? op.legenda : 'baixo',
      rotulos: !!op.rotulos,
    },
  };
  for (const k of ['meta', 'lsc', 'lic', 'min', 'max']) if (num(op[k]) !== undefined) out.op[k] = op[k];
  for (const k of ['eixoX', 'eixoY']) if (typeof op[k] === 'string' && op[k].trim()) out.op[k] = op[k].slice(0, 60);
  if (op.empilhado === '100') out.op.empilhado = '100'; else if (op.empilhado === true) out.op.empilhado = true;
  if (Array.isArray(op.cores)) { const c = op.cores.filter((x) => /^#[0-9a-f]{6}$/i.test(x)).slice(0, 8); if (c.length) out.op.cores = c; }
  if (op.sentido === 'menor') out.op.sentido = 'menor';
  const fx = fxSeguro(o.fx); if (fx && Object.keys(fx).length) out.fx = fx; if (o.porLinhas) out.porLinhas = true; /* v0.6.264: Formatar gráfico, como na Planilha */
  if (typeof o.estilo === 'string' && /^[\w-]{1,20}$/.test(o.estilo)) out.estilo = o.estilo;
  return out;
}

const LIG_OK = (l) => l && typeof l === 'object' && typeof l.id === 'string' && /^[\w-]{1,64}$/.test(l.id) && typeof l.faixa === 'string' && /^\$?[A-Za-z]{1,3}\$?\d{1,7}(:\$?[A-Za-z]{1,3}\$?\d{1,7})?$/.test(l.faixa);
const CONTAS = ['coluna', 'cor', 'etiqueta', 'situacao'];
/** confere o item gráfico que veio do arquivo, do .vquadro ou da área de transferência (muda o próprio objeto) */
export function normalizarGraficoQ(it) {
  it.gr = gValido(it.gr);
  it.origem = ['planilha', 'postits'].includes(it.origem) ? it.origem : 'grade';
  it.grade = gradeValida(it.grade) || (it.origem === 'grade' ? GRADE_PADRAO_Q.map((l) => [...l]) : [['']]);
  if (it.origem === 'planilha') {
    if (LIG_OK(it.lig)) it.lig = { id: it.lig.id, nome: String(it.lig.nome || '').slice(0, 120), aba: String(it.lig.aba || '').slice(0, 31), ...(typeof it.lig.abaId === 'string' && /^[\w-]{1,64}$/.test(it.lig.abaId) ? { abaId: it.lig.abaId } : {}), faixa: it.lig.faixa.toUpperCase().replace(/\$/g, ''), em: typeof it.lig.em === 'string' ? it.lig.em.slice(0, 30) : '', ...(it.lig.sumiu ? { sumiu: it.lig.sumiu === 'aba' ? 'aba' : true } : {}) };
    else { it.origem = 'grade'; delete it.lig; }
  } else delete it.lig;
  if (it.origem === 'postits') it.conta = { por: CONTAS.includes(it.conta && it.conta.por) ? it.conta.por : 'coluna' };
  else delete it.conta;
  return it;
}

/** a tabelinha (grade) vira os dados do desenho: categorias e séries */
export function dadosDaGrade(grade, porLinhas = false) {
  const g = (grade || []).filter((l) => l.some((x) => String(x ?? '').trim() !== ''));
  if (!g.length) return { cats: [], series: [] };
  const nC = Math.max(1, ...g.map((l) => l.length));
  const ler = (l, c) => { const x = (g[l] || [])[c]; const n = numeroBr(x); return n != null ? n : String(x ?? '').trim() || null; };
  return dadosDaFaixa({ l1: 0, l2: g.length - 1, c1: 0, c2: nC - 1 }, ler, (l, c) => String((g[l] || [])[c] ?? ''), porLinhas);
}

/** o plano do desenho (mesmo motor da Planilha), com a legenda também em cima e à esquerda (como no Documento) */
export function planoDoGraficoQ(it, grade = it.grade) {
  const g = gValido(it.gr);
  const d = dadosDaGrade(grade, g.porLinhas);
  const op = { ...g.op, legenda: g.op.legenda === 'nao' ? 'nao' : g.op.legenda === 'dir' ? 'dir' : 'baixo' };
  const P = construir({ t: g.t, titulo: g.titulo, op, fx: g.fx || null }, d);
  if (!g.titulo && !(g.fx && g.fx.titulo && g.fx.titulo.texto)) P.titulo = null;
  if (P.legenda && !(g.fx && g.fx.legenda && g.fx.legenda.pos) && ['cima', 'esq'].includes(g.op.legenda)) P.legenda.pos = g.op.legenda === 'cima' ? 't' : 'l';
  return P;
}

/* ---------- v0.6.264: Formatar gráfico (a janela da Planilha) ---------- */
const POS_LEG = { cima: 't', esq: 'l', dir: 'r', baixo: 'b' }, LEG_POS = { t: 'cima', l: 'esq', r: 'dir', b: 'baixo' };
/** o g do quadro como a janela da Planilha espera (a legenda em cima e à esquerda vai na formatação) */
export function paraJanelaG(gr) {
  const g = gValido(gr), fx = { ...(g.fx || {}) }; if (['cima', 'esq'].includes(g.op.legenda) && !(fx.legenda && fx.legenda.pos)) fx.legenda = { ...(fx.legenda || {}), pos: POS_LEG[g.op.legenda] };
  return { ...g, dados: { aba: '', fx: '' }, op: { ...g.op, legenda: g.op.legenda === 'nao' ? 'nao' : g.op.legenda === 'dir' ? 'dir' : 'baixo' }, ...(Object.keys(fx).length ? { fx } : {}) };
}
/** e de volta */
export function daJanelaG(g) {
  const fx = g.fx || {}, op = { ...g.op }; for (const k of Object.keys(op)) if (op[k] === undefined || op[k] === '') delete op[k];
  op.legenda = fx.legenda === null ? 'nao' : fx.legenda && fx.legenda.pos ? LEG_POS[fx.legenda.pos] || op.legenda : op.legenda;
  return gValido({ t: g.t, titulo: g.titulo, op, fx: g.fx, estilo: g.estilo, porLinhas: g.porLinhas });
}
/** os menus da faixa (título, legenda, rótulos) por cima da formatação já feita */
export function comMenuG(gr, o) {
  const g = gValido(gr), out = { ...g, ...('titulo' in o ? { titulo: o.titulo } : {}), op: { ...g.op, ...(o.op || {}) } }; if (!g.fx) return out;
  const fx = JSON.parse(JSON.stringify(g.fx));
  if ('titulo' in o) { if (fx.titulo === null) delete fx.titulo; else if (fx.titulo) delete fx.titulo.texto; }
  if (o.op && 'legenda' in o.op && fx.legenda !== undefined) fx.legenda = o.op.legenda === 'nao' ? null : { ...(fx.legenda || {}), pos: POS_LEG[o.op.legenda] };
  if (o.op && 'rotulos' in o.op) { if (fx.rotulos !== undefined) fx.rotulos = o.op.rotulos ? { ...(fx.rotulos || {}), val: true } : null; for (const s of Object.values(fx.series || {})) if (s && 'rotulos' in s) { if (o.op.rotulos) s.rotulos = { ...(s.rotulos || {}), val: true }; else s.rotulos = null; } }
  return { ...out, fx };
}
/** estilo rápido, layout rápido, paleta e tirar a formatação */
export function comPacoteG(gr, tipo, id, grade) {
  const g = paraJanelaG(gr), it = { gr, grade }, P = planoDoGraficoQ(it, grade), n = Math.max(1, dadosDaGrade(grade, g.porLinhas).series.length);
  if (tipo === 'limpar') { const r = gValido(gr); delete r.fx; delete r.estilo; delete r.op.cores; return r; }
  if (tipo === 'estilo') return daJanelaG(aplicarPacote(g, fxDoEstilo(id, n), { estilo: id }));
  if (tipo === 'layout') return daJanelaG(aplicarPacote(g, fxDoLayout(id, { titulo: g.titulo || 'Título do gráfico' })));
  const p = PALETAS.find(([k]) => k === id); return p ? daJanelaG(aplicarPacote(g, pacoteCores(P, p[2]), { op: { ...g.op, cores: p[2].slice() } })) : gValido(gr);
}

const CACHE = new Map();
/** o desenho do gráfico (SVG em texto), no tamanho do item. grade: a tabelinha já resolvida (a dos post-its é contada fora). */
export function svgDoGraficoQ(it, { grade = it.grade, w = it.w, h = it.h, tema = TEMA_CLARO } = {}) {
  const k = JSON.stringify([it.gr, grade, Math.round(w), Math.round(h), tema === TEMA_CLARO]);
  if (CACHE.has(k)) return CACHE.get(k);
  let svg = '';
  try { svg = svgDoPlano(planoDoGraficoQ(it, grade), { w, h, tema, rotulo: (NOME_TIPO[gValido(it.gr).t] || 'Gráfico') + (it.gr && it.gr.titulo ? ': ' + it.gr.titulo : '') }); } catch { svg = ''; }
  if (CACHE.size > 120) CACHE.clear();
  CACHE.set(k, svg);
  return svg;
}
/** o mesmo desenho como endereço de imagem (para o PNG, o PDF e a impressão do quadro) */
export const urlDoGraficoQ = (it, opc) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgDoGraficoQ(it, opc).replace(/^<svg\b(?![^>]*xmlns=)/, '<svg xmlns="http://www.w3.org/2000/svg"'));

/** a tabelinha boa para o tipo escolhido (ao trocar de Colunas para Pareto com a tabelinha de exemplo, ela troca junto) */
export function gradeParaTipo(t, grade) {
  const ehExemplo = (gr) => JSON.stringify(gr) === JSON.stringify(GRADE_PADRAO_Q) || Object.values(GRADE_QUALIDADE).some((x) => JSON.stringify(x) === JSON.stringify(gr));
  if (!ehExemplo(grade)) return grade;
  return (GRADE_QUALIDADE[t] || GRADE_PADRAO_Q).map((l) => [...l]);
}

/** a descrição do gráfico para o leitor de tela (texto alternativo automático) */
export function descricaoQ(it) {
  const g = gValido(it.gr), d = dadosDaGrade(it.grade, g.porLinhas);
  return `${NOME_TIPO[g.t] || 'Gráfico'}${g.titulo ? ': ' + g.titulo : ''}, ${d.cats.length} ${d.cats.length === 1 ? 'categoria' : 'categorias'} e ${d.series.length} ${d.series.length === 1 ? 'série' : 'séries'}`;
}
