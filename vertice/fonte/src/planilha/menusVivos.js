/* Vértice Docs · Planilha (v0.6.333): as listas da faixa que mudam com o uso: os estilos de célula da pessoa e as funções usadas recentemente. */
import { ler, gravar } from '../nucleo/armazem.js';
import { FUNCOES } from './nomesFuncoes.js';
import { CORES, TEMAS } from '../documento/temasDoc.js';

/* v0.6.338: as cores do WordArt da planilha */
export const WORDART = [['azul', 'Azul', '#4472c4'], ['laranja', 'Laranja', '#ed7d31'], ['verde', 'Verde', '#70ad47'], ['dourado', 'Dourado', '#d9a300'], ['vermelho', 'Vermelho', '#c00000'], ['roxo', 'Roxo', '#7030a0'], ['cinza', 'Cinza', '#7f7f7f'], ['preto', 'Preto', '#1f1f1f']];
export const VIVO = { estilos: [], tema: null, aba: null };
/* v0.6.340: Modo de Exibição de Planilha: o Padrão e os modos desta aba */
export const itensDosModos = () => { const a = VIVO.aba || {}, l = Array.isArray(a.modosP) ? a.modosP : []; return [{ cab: 'Modo de Exibição de Planilha' }, { id: 'exibir.modosAba|padrao', nome: 'Padrão' }, ...l.map((m) => ({ id: 'exibir.modosAba|' + m.id, nome: m.nome, dica: m.nome + '|Os filtros deste modo não mexem no Padrão.' })), 'exibir.modoNovo', ...(l.length ? ['exibir.modosAba'] : []), '-', 'exibir.modosPersonalizados']; };
/* v0.6.336: os temas do Office, com a cor do primeiro destaque (as cores e as fontes inteiras estão em ../documento/temasDoc.js) */
export const TEMAS_PL = Object.entries(TEMAS).map(([nome, [c]]) => ({ nome, cor: '#' + CORES[c].accent1 }));
export const itensDosEstilos = () => (VIVO.estilos.length ? [{ cab: 'Personalizado' }, ...VIVO.estilos.map((q, i) => ({ id: 'formatar.estiloCelula|p:' + i, nome: q.nome, cor: q.e.fundo || q.e.cor || '#ffffff', dica: q.nome + '|Estilo feito nesta planilha.' })), '-'] : []);

const CHAVE = 'planilha-fn-recentes', PADRAO = ['SUM', 'AVERAGE', 'IF', 'COUNT', 'MAX', 'MIN', 'SUMIF', 'XLOOKUP', 'PMT', 'STDEV.S'];
const limpa = (l) => (Array.isArray(l) ? l.filter((x) => typeof x === 'string').slice(0, 10) : []);
export function usadasRecentemente() { let l = []; try { l = limpa(ler(CHAVE, [])); } catch { /* sem onde guardar */ } return [...new Set([...l, ...PADRAO])].slice(0, 10); }
export function anotarUso(en) { if (!en || !FUNCOES.some((f) => f.en === en)) return; try { gravar(CHAVE, [en, ...limpa(ler(CHAVE, [])).filter((x) => x !== en)].slice(0, 10)); } catch { /* fica sem a lista */ } }
export const itensRecentes = () => [...usadasRecentemente().map((en) => FUNCOES.find((f) => f.en === en)).filter(Boolean).map((f) => ({ id: 'formula.inserir|' + f.en, nome: f.pt, dica: f.pt + '|' + f.desc })), '-', { id: 'formula.inserir', nome: 'Inserir função…', fim: true }];
