/* ajuda do v06247.test.mjs: aplica inserir linha ou coluna de operacoes.js e devolve a aba mudada */
import { aplicarDiff, criarDiff } from '../../src/nucleo/diff.js';
export function montarOp(O, c, id, eixo, i, n) { const r = O.estrutura(c, id, eixo, i, n), mud = r.mud || r; return aplicarDiff({ conteudo: c }, criarDiff({ conteudo: c }, mud)).conteudo.abas[id]; }
