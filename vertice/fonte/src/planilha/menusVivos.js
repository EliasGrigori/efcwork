/* Vértice Docs · Planilha (v0.6.333): as listas da faixa que mudam com o uso: os estilos de célula da pessoa e as funções usadas recentemente. */
import { ler, gravar } from '../nucleo/armazem.js';
import { FUNCOES } from './nomesFuncoes.js';

export const VIVO = { estilos: [] };
export const itensDosEstilos = () => (VIVO.estilos.length ? [{ cab: 'Personalizado' }, ...VIVO.estilos.map((q, i) => ({ id: 'formatar.estiloCelula|p:' + i, nome: q.nome, cor: q.e.fundo || q.e.cor || '#ffffff', dica: q.nome + '|Estilo feito nesta planilha.' })), '-'] : []);

const CHAVE = 'planilha-fn-recentes', PADRAO = ['SUM', 'AVERAGE', 'IF', 'COUNT', 'MAX', 'MIN', 'SUMIF', 'XLOOKUP', 'PMT', 'STDEV.S'];
const limpa = (l) => (Array.isArray(l) ? l.filter((x) => typeof x === 'string').slice(0, 10) : []);
export function usadasRecentemente() { let l = []; try { l = limpa(ler(CHAVE, [])); } catch { /* sem onde guardar */ } return [...new Set([...l, ...PADRAO])].slice(0, 10); }
export function anotarUso(en) { if (!en || !FUNCOES.some((f) => f.en === en)) return; try { gravar(CHAVE, [en, ...limpa(ler(CHAVE, [])).filter((x) => x !== en)].slice(0, 10)); } catch { /* fica sem a lista */ } }
export const itensRecentes = () => [...usadasRecentemente().map((en) => FUNCOES.find((f) => f.en === en)).filter(Boolean).map((f) => ({ id: 'formula.inserir|' + f.en, nome: f.pt, dica: f.pt + '|' + f.desc })), '-', { id: 'formula.inserir', nome: 'Inserir função…', fim: true }];
