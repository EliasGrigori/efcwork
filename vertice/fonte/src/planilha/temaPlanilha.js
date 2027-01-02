/* Vértice Docs · Planilha (v0.6.336): Layout da Página › Temas, Cores e Fontes, como no Excel. Trocar o tema muda as cores que vêm do tema
   (e os tons delas) nas células, tabelas, gráficos, formas e regras de cor; a cor escolhida fora do tema fica como está.
   Conta pura, sem tela: devolve as mudanças de uma vez (um Desfazer volta tudo). */
import { assinaturaForma, formaSemMudanca } from './formas.js'; import { EFEITOS, comEfeitos, efeitosAtuais } from '../documento/temasDoc.js';
import { CORES, FONTES, TEMAS, comCores, comFontes, comTema, temaAtual } from '../documento/temasDoc.js';
import { aplicarTint } from './xlsx/estilos.js';
import { coresDoTema } from './tabelaEstilo.js';
import { TEMA_XML } from './xlsx/temaPadrao.js';
import { assinaturaPlano } from './xlsx/graficosXlsx.js';

export const NOMES_TEMAS = Object.keys(TEMAS), NOMES_CORES = Object.keys(CORES), NOMES_FONTES = Object.keys(FONTES);
export const coresDe = (qual, n) => { const c = qual === 'fontes' ? null : CORES[qual === 'tema' ? TEMAS[n][0] : n]; return c ? [c.dk2, c.accent1, c.accent2, c.accent3, c.accent4, c.accent5, c.accent6] : null; }, fontesDe = (qual, n) => (qual === 'cores' ? null : FONTES[qual === 'tema' ? TEMAS[n][1] : n]);
/** os tons que o Excel oferece para cada cor do tema (a paleta) e os que as tabelas e os gráficos usam */
const TONS = [0, 0.9, 0.8, 0.75, 0.6, 0.5, 0.4, 0.25, 0.2, 0.1, 0.05, -0.05, -0.1, -0.15, -0.25, -0.35, -0.5, -0.75, -0.9];
export const TONS_PALETA = { acento: [0, 0.8, 0.6, 0.4, -0.25, -0.5], claro: [0, -0.05, -0.15, -0.25, -0.35, -0.5], escuro: [0, 0.5, 0.35, 0.25, 0.15, 0.05], claro2: [0, -0.1, -0.25, -0.5, -0.75, -0.9], escuro2: [0, 0.9, 0.75, 0.5, 0.25, 0.1] };
const NOMES = ['Branco', 'Preto', 'Claro 2', 'Escuro 2', 'Destaque 1', 'Destaque 2', 'Destaque 3', 'Destaque 4', 'Destaque 5', 'Destaque 6'];
/** A paleta do tema, em colunas: [[['#rrggbb', 'Destaque 1, mais claro 80%'], …6], …10] */
export function paletaDoTema(c) {
  const t = coresDoTema(c); return NOMES.map((n, i) => TONS_PALETA[i === 0 ? 'claro' : i === 1 ? 'escuro' : i === 2 ? 'claro2' : i === 3 ? 'escuro2' : 'acento'].map((q) => ['#' + aplicarTint(t[i], q).toLowerCase(), n + (q ? `, mais ${q > 0 ? 'claro' : 'escuro'} ${Math.round(Math.abs(q) * 100)}%` : '')]));
}
const perto = (a, b) => { for (let i = 0; i < 6; i += 2) if (Math.abs(parseInt(a.slice(i, i + 2), 16) - parseInt(b.slice(i, i + 2), 16)) > 1) return false; return true; };
/** função que troca uma cor '#rrggbb' do tema de antes pela do tema novo (as que não são do tema voltam iguais) */
export function trocador(antes, depois) {
  const pares = []; for (let i = 2; i < 12; i++) if (antes[i] !== depois[i]) for (const t of TONS) pares.push([aplicarTint(antes[i], t), aplicarTint(depois[i], t)]); const guarda = new Map();
  return (h) => { const k = h.slice(1).toUpperCase(); if (guarda.has(k)) return guarda.get(k) || h; const p = pares.find((q) => q[0] === k) || pares.find((q) => perto(q[0], k)), r = p ? '#' + p[1].toLowerCase() : ''; guarda.set(k, r); return r || h; };
}
const RX = /^#[0-9a-f]{6}$/i;
/** troca as cores num pedaço do modelo, sem mexer no original; o mesmo objeto volta quando nada mudou */
export function trocarCores(x, f) {
  if (typeof x === 'string') return RX.test(x) ? f(x) : x; if (!x || typeof x !== 'object') return x; if (Array.isArray(x)) { let n = null; for (let i = 0; i < x.length; i++) { const v = trocarCores(x[i], f); if (v !== x[i]) { if (!n) n = x.slice(); n[i] = v; } } return n || x; }
  let n = null; for (const k of Object.keys(x)) { if (k === 'src' || k === 'xo' || k === 'id') continue; const v = trocarCores(x[k], f); if (v !== x[k]) { if (!n) n = { ...x }; n[k] = v; } } return n || x;
}
export const temaDaPlanilha = (c) => temaAtual(c.temaXml || TEMA_XML);
/** os nomes de agora, pelas cores e fontes que valem (o nome escrito no arquivo nem sempre diz a verdade) */
export function nomesAtuais(c) { const t = temaDaPlanilha(c), ac = [1, 2, 3, 4, 5, 6].map((i) => t.cores['accent' + i]).join(), cores = NOMES_CORES.find((n) => [1, 2, 3, 4, 5, 6].map((i) => CORES[n]['accent' + i]).join() === ac && CORES[n].dk2 === t.cores.dk2) || '', fontes = NOMES_FONTES.find((n) => FONTES[n][0] === t.maior && FONTES[n][1] === t.menor) || ''; return { efeitos: efeitosAtuais(c.temaXml || TEMA_XML), cores, fontes, tema: (TEMAS[t.nome] && TEMAS[t.nome][0] === cores && TEMAS[t.nome][1] === fontes && t.nome) || NOMES_TEMAS.find((n) => TEMAS[n][0] === cores && TEMAS[n][1] === fontes) || '' }; }
/* v0.6.340: os efeitos do tema (sombra e brilho) nas formas que seguem o tema; reflexo e sombra de dentro vão no arquivo e aparecem no Excel */
export const NOMES_EFEITOS = Object.keys(EFEITOS);
export function efeitoDoTema(xml, i, cor) {
  const l = [...((/<a:effectStyleLst>([\s\S]*?)<\/a:effectStyleLst>/.exec(xml || '') || [])[1] || '').matchAll(/<a:effectStyle>([\s\S]*?)<\/a:effectStyle>/g)], x = (l[i - 1] || [])[1] || '', at = (q, n) => +(new RegExp(`\\s${n}="(-?\\d+)"`).exec(q || '') || [])[1] || 0, al = (q) => (at((/<a:alpha\b[^>]*>/.exec(q) || [''])[0], 'val') || 100000) / 100000, s = /<a:outerShdw\b[^>]*>[\s\S]*?<\/a:outerShdw>/.exec(x), g = /<a:glow\b[^>]*>[\s\S]*?<\/a:glow>/.exec(x), o = {};
  if (s) o.sombra = { cor: '#000000', alfa: al(s[0]), blur: at(s[0], 'blurRad') / 12700, dist: at(s[0], 'dist') / 12700, dir: at(s[0], 'dir') / 60000 }; if (g) o.brilho = { cor: cor || '#4472c4', alfa: al(g[0]), raio: at(g[0], 'rad') / 12700 }; return Object.keys(o).length ? o : undefined;
}
function mudarEfeitos(c, nome) {
  const xml = c.temaXml || TEMA_XML, novo = comEfeitos(xml, nome); if (novo === xml) return { mud: {} }; const mud = { 'conteudo.temaXml': novo };
  for (const id of c.ordem) { const objs = c.abas[id].objs; if (!objs || !objs.some((o) => o.partes && o.partes.some((p) => p.efT))) continue; mud[`conteudo.abas.${id}.objs`] = objs.map((o) => { if (!o.partes || !o.partes.some((p) => p.efT)) return o; const n = { ...o, partes: o.partes.map((p) => { if (!p.efT) return p; const { efeito, ...r } = p, e = efeitoDoTema(novo, p.efT, p.preench && p.preench.cor); void efeito; return e ? { ...r, efeito: e } : r; }) }; return formaSemMudanca(o) ? { ...n, xoSig: assinaturaForma(n, { estavel: true }) } : n; }); }
  return { mud };
}
/** o = { tema } ou { cores } ou { fontes } (os nomes). → { mud, cores: quantas coisas mudaram de cor } */
export function mudarTema(c, o) {
  if (o.efeitos) return mudarEfeitos(c, o.efeitos);
  const xml = c.temaXml || TEMA_XML, novo = o.tema ? comTema(xml, o.tema) : o.cores ? comCores(xml, o.cores) : comFontes(xml, o.fontes); if (novo === xml) return { mud: {} }; const mud = { 'conteudo.temaXml': novo };
  const t0 = temaAtual(xml), t1 = temaAtual(novo); let estilos = c.estilos;
  if (t0.menor !== t1.menor || t0.maior !== t1.maior) { const base = c.fonteBase || 'Calibri'; if (base === t0.menor || !c.fonteBase || o.fontes || o.tema) mud['conteudo.fonteBase'] = t1.menor; estilos = estilos.map((e) => (e && e.fonte && (e.fonte === t0.menor || e.fonte === t0.maior || e.fonte === base) ? { ...e, fonte: e.fonte === t0.maior && t0.maior !== t0.menor ? t1.maior : t1.menor } : e)); }
  if (!o.fontes) {
    const f = trocador(coresDoTema(c), coresDoTema({ temaXml: novo })); estilos = trocarCores(estilos, f); if (c.tabelas) { const t = trocarCores(c.tabelas, f); if (t !== c.tabelas) mud['conteudo.tabelas'] = t; } if (c.estCel) { const t = trocarCores(c.estCel, f); if (t !== c.estCel) mud['conteudo.estCel'] = t; }
    for (const id of c.ordem) {
      const a = c.abas[id], p = `conteudo.abas.${id}.`; for (const k of ['cf', 'mini', 'cor', 'painel', 'seg', 'tempo']) if (a[k]) { const v = trocarCores(a[k], f); if (v !== a[k]) mud[p + k] = v; }
      /* gráfico e forma do Excel: o XML guardado aponta para o tema, então continua valendo com as cores novas */
      if (a.objs) { const v = a.objs.map((q) => { const n = trocarCores(q, f); if (n !== q && q.g && q.g.xo && q.g.plano && assinaturaPlano(q.g.plano) === q.g.xoSig) return { ...n, g: { ...n.g, xoSig: assinaturaPlano(n.g.plano) } }; return n; }); if (v.some((q, i) => q !== a.objs[i])) mud[p + 'objs'] = v; }
      for (const k of Object.keys(a.cel)) { const x = a.cel[k]; if (x && x.rt) { const rt = trocarCores(x.rt, f); if (rt !== x.rt) mud[`${p}cel.${k}`] = { ...x, rt }; } }
    }
  }
  if (estilos !== c.estilos && estilos.some((e, i) => e !== c.estilos[i])) mud['conteudo.estilos'] = estilos; return { mud };
}
