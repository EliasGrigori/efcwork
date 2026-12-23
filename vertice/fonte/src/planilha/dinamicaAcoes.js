/* Vértice Docs v0.6.228 (0.8.25, PD-06) — Tabela dinâmica: gravar uma mudança de campos ou de filtro. Usado pelo painel (dinamicaUi.jsx)
   e pelos botões da segmentação (segmentacaoUi.jsx), que podem estar em outra aba. */
import * as T from './dinamica.js';
import { aplicarMud } from './tabelaViva.js';
import { abaDaRef, cobreOutra, expandir, recolher } from './dinamicasVarias.js'; /* v0.6.233 */

/** A que veio do Excel passa a ser do Vértice (o arquivo salvo leva a feita aqui). */
export const semXl = (r) => { const { xl: _x, ...d } = r.din; return { ...r, din: d }; };

/** v0.6.234: a mesma mudança em mais de uma tabela dinâmica (botões e linha do tempo com conexões): lista = [{ ref, novo }]. Vale para todas ou para nenhuma. */
export function aplicarDins({ c: c0, lista, motor, mudar, avisar, perguntar, somenteLeitura, rotulo, mais = null, depois = null }) {
  if (lista.length === 1) { aplicarDin({ c: c0, abaId: lista[0].ref, novo: lista[0].novo, motor, mudar, avisar, perguntar, somenteLeitura, rotulo, mais, depois }); return; }
  if (somenteLeitura) { avisar('Seu perfil não permite esta ação.', { ic: 'aviso' }); return; }
  let at = mais ? aplicarMud(c0, mais) : c0, tudo = { ...(mais || {}) }, cobre = 0, doExcel = false; /* mais (a lista de botões) entra antes: converter a que veio do Excel também mexe nela */
  for (const { ref, novo } of lista) {
    const c = expandir(at), aba = c.abas[ref], antes = T.arrumarDin(aba.din); let x;
    try { x = T.calcularDinamica(c, motor, T.guardarOcultos(c, ref, antes, T.arrumarDin(novo))); } catch (e) { x = { erro: 'Não deu para montar o resumo: ' + (e.message || e) }; }
    if (x.erro) { avisar(x.erro, { ic: 'aviso', longo: true }); return; }
    if (cobreOutra(at, ref, x.area)) { avisar(`Na aba ${c.abas[abaDaRef(ref)].nome}, um resumo passaria por cima de outra tabela dinâmica. Mude uma delas de lugar antes.`, { ic: 'aviso', longo: true }); return; }
    cobre += T.porCima(aba, x.area, antes.area).length; doExcel = doExcel || (antes.xl && !antes.xl.igual);
    const mud = recolher(at, T.mudancasDaDinamica(c, ref, semXl(x)) || {}); tudo = { ...tudo, ...mud }; at = aplicarMud(at, mud);
  }
  const gravar = () => { if (Object.keys(tudo).length && mudar(tudo, rotulo, 'editou', { din: true }) === false) return; if (depois) depois(); };
  if (!cobre && !doExcel) { gravar(); return; }
  perguntar({ titulo: cobre ? 'Trocar o que está embaixo?' : 'Refazer no formato do Vértice?', texto: (cobre ? `Os resumos vão ocupar ${cobre === 1 ? 'uma célula com conteúdo' : cobre + ' células com conteúdo'}. ` : 'Uma destas tabelas dinâmicas veio do Excel com outro desenho e vai ser refeita do jeito daqui. ') + 'Dá para desfazer com Ctrl+Z.', confirmar: cobre ? 'Trocar' : 'Refazer', perigo: !!cobre, aoConfirmar: gravar });
}

/** Refaz o resumo da aba abaId com os campos novos e grava (um Ctrl+Z desfaz). mais = outras mudanças para gravar junto; depois = chamado se gravou. */
export function aplicarDin({ c: c0, abaId, motor, mudar, avisar, perguntar, somenteLeitura, novo, rotulo, mais = null, depois = null }) {
  if (somenteLeitura) { avisar('Seu perfil não permite esta ação.', { ic: 'aviso' }); return; }
  const junto = mais ? recolher(c0, mais) : {}, c1 = mais ? aplicarMud(c0, junto) : c0; /* v0.6.234: mais entra antes: os botões que vieram do Excel não se perdem */
  const c = expandir(c1), aba = c.abas[abaId], antes = T.arrumarDin(aba.din), doExcel = antes.xl && !antes.xl.igual;
  let x; try { x = T.calcularDinamica(c, motor, T.guardarOcultos(c, abaId, antes, T.arrumarDin(novo))); } catch (e) { x = { erro: 'Não deu para montar o resumo: ' + (e.message || e) }; }
  if (x.erro) { avisar(x.erro, { ic: 'aviso', longo: true }); return; }
  const gravar = () => { const mud = { ...junto, ...recolher(c1, T.mudancasDaDinamica(c, abaId, semXl(x)) || {}) }; if (Object.keys(mud).length && mudar(mud, rotulo, 'editou', { din: true }) === false) return; if (depois) depois(); };
  if (cobreOutra(c0, abaId, x.area)) { avisar('O resumo passaria por cima de outra tabela dinâmica desta aba. Mude uma delas de lugar (botão de três pontos do painel) ou filtre antes.', { ic: 'aviso', longo: true }); return; }
  const cobre = T.porCima(aba, x.area, antes.area);
  if (!cobre.length && doExcel) { perguntar({ titulo: 'Refazer no formato do Vértice?', texto: 'Esta tabela dinâmica veio do Excel com outro desenho. Ao mudar aqui, o Vértice refaz o resumo do jeito dele: grupos numa coluna só, itens em ordem e as cores daqui. Dá para desfazer com Ctrl+Z.', confirmar: 'Refazer', aoConfirmar: gravar }); return; }
  if (!cobre.length) { gravar(); return; }
  perguntar({ titulo: 'Trocar o que está embaixo?', texto: `O resumo vai ocupar ${cobre.length === 1 ? 'a célula ' + cobre[0] + ', que tem conteúdo' : cobre.length + ' células com conteúdo (' + cobre.slice(0, 4).join(', ') + (cobre.length > 4 ? '...' : '') + ')'}. Dá para desfazer com Ctrl+Z.`, confirmar: 'Trocar', perigo: true, aoConfirmar: gravar });
}
