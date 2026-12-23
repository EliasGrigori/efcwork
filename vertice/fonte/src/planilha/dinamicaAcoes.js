/* Vértice Docs v0.6.228 (0.8.25, PD-06) — Tabela dinâmica: gravar uma mudança de campos ou de filtro. Usado pelo painel (dinamicaUi.jsx)
   e pelos botões da segmentação (segmentacaoUi.jsx), que podem estar em outra aba. */
import * as T from './dinamica.js';
import { cobreOutra, expandir, recolher } from './dinamicasVarias.js'; /* v0.6.233 */

/** A que veio do Excel passa a ser do Vértice (o arquivo salvo leva a feita aqui). */
export const semXl = (r) => { const { xl: _x, ...d } = r.din; return { ...r, din: d }; };

/** Refaz o resumo da aba abaId com os campos novos e grava (um Ctrl+Z desfaz). mais = outras mudanças para gravar junto; depois = chamado se gravou. */
export function aplicarDin({ c: c0, abaId, motor, mudar, avisar, perguntar, somenteLeitura, novo, rotulo, mais = null, depois = null }) {
  if (somenteLeitura) { avisar('Seu perfil não permite esta ação.', { ic: 'aviso' }); return; }
  const c = expandir(c0), aba = c.abas[abaId], antes = T.arrumarDin(aba.din), doExcel = antes.xl && !antes.xl.igual;
  let x; try { x = T.calcularDinamica(c, motor, T.guardarOcultos(c, abaId, antes, T.arrumarDin(novo))); } catch (e) { x = { erro: 'Não deu para montar o resumo: ' + (e.message || e) }; }
  if (x.erro) { avisar(x.erro, { ic: 'aviso', longo: true }); return; }
  const gravar = () => { const mud = { ...(T.mudancasDaDinamica(c, abaId, semXl(x)) || {}), ...(mais || {}) }; if (Object.keys(mud).length && mudar(recolher(c0, mud), rotulo, 'editou', { din: true }) === false) return; if (depois) depois(); };
  if (cobreOutra(c0, abaId, x.area)) { avisar('O resumo passaria por cima de outra tabela dinâmica desta aba. Mude uma delas de lugar (botão de três pontos do painel) ou filtre antes.', { ic: 'aviso', longo: true }); return; }
  const cobre = T.porCima(aba, x.area, antes.area);
  if (!cobre.length && doExcel) { perguntar({ titulo: 'Refazer no formato do Vértice?', texto: 'Esta tabela dinâmica veio do Excel com outro desenho. Ao mudar aqui, o Vértice refaz o resumo do jeito dele: grupos numa coluna só, itens em ordem e as cores daqui. Dá para desfazer com Ctrl+Z.', confirmar: 'Refazer', aoConfirmar: gravar }); return; }
  if (!cobre.length) { gravar(); return; }
  perguntar({ titulo: 'Trocar o que está embaixo?', texto: `O resumo vai ocupar ${cobre.length === 1 ? 'a célula ' + cobre[0] + ', que tem conteúdo' : cobre.length + ' células com conteúdo (' + cobre.slice(0, 4).join(', ') + (cobre.length > 4 ? '...' : '') + ')'}. Dá para desfazer com Ctrl+Z.`, confirmar: 'Trocar', perigo: true, aoConfirmar: gravar });
}
