/* Vértice Docs · Documento (v0.6.162, 0.7.9): o que a faixa precisa saber da Mala Direta do documento aberto (os campos para o
   Inserir Campo de Mesclagem e os registros para a caixa do Visualizar). O Documento atualiza; a faixa só lê. */
export const MALA_FAIXA = { campos: [], registros: [] };
export function definirMalaFaixa(campos, registros) { MALA_FAIXA.campos = campos || []; MALA_FAIXA.registros = registros || []; }
