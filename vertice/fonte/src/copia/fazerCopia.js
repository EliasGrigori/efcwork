/* Vértice Docs v0.6.278 — junta a cópia de segurança com o app: o que entra (só o que a pessoa vê), onde fica e a cópia sozinha na pasta. */
import { montarCopia, nomeDaCopia } from './copia.js';
import { marcarCopia, estadoCopia, horaDaPasta } from './quando.js';
import { pastaGuardada, permissao, guardarNaPasta } from './pastaCopia.js';
import { lerOriginal } from '../nucleo/originais.js';
import { loginDoCwork } from '../nucleo/quem.js';
import { pastaVisivel } from '../nucleo/loginCwork.js';
import { VERSAO } from '../nucleo/modelo.js';

/** só leva o que esta pessoa enxerga (dentro do Cwork, as pastas têm dono) */
export const quePodeLevar = (fichas, lg = loginDoCwork()) => fichas.filter((f) => (!f.pastaNome || pastaVisivel(lg, f.pastaNome)) && (!f.lanc || !lg || !lg.semSalvar));
export async function criarCopia(banco, op = {}) { const fichas = quePodeLevar(await banco.fichas()); const r = await montarCopia({ fichas, ler: (id) => banco.backend.um(id), original: lerOriginal, guarda: localStorage, versao: VERSAO, ...op }); return r && { ...r, nome: nomeDaCopia() }; }
/** pedir = dentro de um clique, pode perguntar a permissão. Devolve { ok, falta: 'permissao' | 'pasta', nome, quantos } */
export async function copiaNaPasta(banco, { pedir = false, ...op } = {}) {
  const p = await pastaGuardada(); if (!p) return { falta: 'pasta' }; if (await permissao(p, pedir) !== 'granted') return { falta: 'permissao', nome: p.name };
  const r = await criarCopia(banco, op); if (!r) return { falta: 'parou' }; await guardarNaPasta(p, r.blob, r.nome); const em = new Date().toISOString(); marcarCopia({ em, pastaEm: em, quantos: r.quantos, bytes: r.blob.size, onde: 'pasta', erro: null }); return { ok: true, nome: p.name, quantos: r.quantos, faltou: r.faltou };
}
/** Uma por dia, com o app aberto e parado. Nunca duas abas ao mesmo tempo. */
export async function copiaDoDia(banco) {
  const e = estadoCopia(); if (!e.pasta) return null; const fazer = async (tranca) => { if (tranca === null || !horaDaPasta(estadoCopia(), await banco.fichas())) return null; try { const r = await copiaNaPasta(banco); if (r.falta === 'permissao') marcarCopia({ pedePermissao: true }); else if (r.ok) marcarCopia({ pedePermissao: false }); return r; } catch (x) { marcarCopia({ erro: (x && x.name) || 'erro' }); return { falta: 'erro' }; } };
  return navigator.locks ? navigator.locks.request('vertice-copia', { ifAvailable: true }, fazer) : fazer();
}
