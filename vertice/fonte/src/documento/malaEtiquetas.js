/* Vértice Docs · Documento (v0.6.164, 0.7.9c): Envelopes e Etiquetas, como no Word (Correspondências › Criar e Iniciar Mala Direta).
   As etiquetas Pimaco vêm da tabela de medidas dos fabricantes (margem superior, lateral, distâncias, altura, largura, por linha
   e linhas por folha, em cm) e há a Personalizada. A folha de etiquetas é uma tabela de células de tamanho fixo, como a do Word;
   na mala direta, cada etiqueta depois da primeira começa com «Próximo Registro». Parte sem tela (testada no node). */
import { filhos, escapar } from './docx/xmlBruto.js';
import { campoCodigoXml } from './malaDireta.js';

export const PAPEIS = { carta: { nome: 'Carta (21,59 × 27,94 cm)', larg: 21.59, alt: 27.94, w: 12240, h: 15840 }, a4: { nome: 'A4 (21 × 29,7 cm)', larg: 21, alt: 29.7, w: 11906, h: 16838 } };
/* [id, nome, papel, margem superior, margem lateral, distância vertical, distância horizontal, altura, largura, por linha, linhas] */
const T = [
  ['6180', 'Pimaco 6080 / 6180 / 6280', 'carta', 1.27, 0.48, 2.54, 6.98, 2.54, 6.67, 3, 10],
  ['6181', 'Pimaco 6181 / 6281', 'carta', 1.27, 0.4, 2.54, 10.68, 2.54, 10.16, 2, 10],
  ['6182', 'Pimaco 6182 / 6282', 'carta', 2.12, 0.4, 3.39, 10.68, 3.39, 10.16, 2, 7],
  ['6183', 'Pimaco 6183 / 6283', 'carta', 1.27, 0.4, 5.08, 10.68, 5.08, 10.16, 2, 5],
  ['6184', 'Pimaco 6184', 'carta', 1.27, 0.4, 8.47, 10.68, 8.47, 10.16, 2, 3],
  ['6185', 'Pimaco 6085 / 6185 / 6285 (folha inteira)', 'carta', 0, 0, 27.94, 21.59, 27.94, 21.59, 1, 1],
  ['6186', 'Pimaco 6186', 'carta', 0.16, 0.16, 13.81, 21.27, 13.81, 21.27, 1, 2],
  ['6187', 'Pimaco 6187 / 6287', 'carta', 1.27, 1.45, 1.27, 4.75, 1.27, 4.44, 4, 20],
  ['6188', 'Pimaco 6188', 'carta', 0.16, 0.16, 13.81, 10.64, 13.81, 10.64, 2, 2],
  ['6089', 'Pimaco 6089', 'carta', 1.27, 1.45, 1.69, 4.75, 1.69, 4.44, 4, 15],
  ['8296', 'Pimaco 8296', 'carta', 1.27, 0.32, 7.62, 6.98, 6.98, 6.98, 3, 3],
  ['8099F', 'Pimaco 8099F', 'carta', 2.33, 2.72, 4.66, 8.38, 4.66, 7.78, 2, 5],
  ['A4249', 'Pimaco A4249', 'a4', 1.35, 0.8, 1.5, 2.8, 1.5, 2.6, 7, 18],
  ['A4350', 'Pimaco A4350', 'a4', 0.9, 0.47, 5.58, 10.16, 5.58, 9.9, 2, 5],
  ['A4351', 'Pimaco A4351', 'a4', 1.07, 0.45, 2.12, 4.07, 2.12, 3.82, 5, 13],
  ['A4256', 'Pimaco A4256', 'a4', 0.88, 0.72, 2.54, 6.61, 2.54, 6.35, 3, 11],
  ['A4362', 'Pimaco A4362', 'a4', 1.29, 0.47, 3.39, 10.16, 3.39, 9.9, 2, 8],
  ['A4363', 'Pimaco A4263 / A4363', 'a4', 1.52, 0.47, 3.81, 10.16, 3.81, 9.9, 2, 7],
  ['A4365', 'Pimaco A4365', 'a4', 1.3, 0.47, 6.78, 10.16, 6.78, 9.9, 2, 4],
  ['A4367', 'Pimaco A4267 / A4367 (folha inteira)', 'a4', 0.43, 0.5, 28.85, 20, 28.85, 20, 1, 1],
];
export const ETIQUETAS = T.map(([id, nome, papel, sup, lat, dv, dh, alt, larg, col, lin]) => ({ id, nome, papel, sup, lat, dv, dh, alt, larg, col, lin }));
export const ETIQUETA_PADRAO = 'A4256';
export const etiquetaPorId = (id) => ETIQUETAS.find((e) => e.id === id) || null;
/** confere uma etiqueta Personalizada: devolve o erro (texto) ou '' */
export function erroDaEtiqueta(e) {
  const p = PAPEIS[e.papel] || PAPEIS.a4;
  if (!(e.larg > 0 && e.alt > 0 && e.col >= 1 && e.lin >= 1)) return 'Altura, largura, etiquetas por linha e linhas precisam ser maiores que zero.';
  if (e.dh < e.larg && e.col > 1) return 'A distância horizontal não pode ser menor que a largura da etiqueta.';
  if (e.dv < e.alt && e.lin > 1) return 'A distância vertical não pode ser menor que a altura da etiqueta.';
  if (e.lat + (e.col - 1) * e.dh + e.larg > p.larg + 0.01) return 'As etiquetas não cabem na largura da folha.';
  if (e.sup + (e.lin - 1) * e.dv + e.alt > p.alt + 0.01) return 'As etiquetas não cabem na altura da folha.';
  return '';
}
const tw = (cm) => Math.max(0, Math.round(cm * 567));
/** o w:sectPr da folha de etiquetas (papel e margens da etiqueta) */
export function sectEtiqueta(e) {
  const p = PAPEIS[e.papel] || PAPEIS.a4;
  const dir = Math.max(0, p.larg - e.lat - (e.col - 1) * e.dh - e.larg), baixo = Math.max(0, p.alt - e.sup - (e.lin - 1) * e.dv - e.alt - 0.2); /* 2 mm a menos: o parágrafo vazio depois da tabela (o Word exige um) cabe na mesma folha */
  return `<w:sectPr><w:pgSz w:w="${p.w}" w:h="${p.h}"/><w:pgMar w:top="${tw(e.sup)}" w:right="${tw(dir)}" w:bottom="${tw(baixo)}" w:left="${tw(e.lat)}" w:header="0" w:footer="0" w:gutter="0"/><w:cols w:space="708"/></w:sectPr>`;
}
const PPR = '<w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>';
/** o texto (linhas) como parágrafos de etiqueta */
export const paragrafosDe = (texto) => String(texto || '').split('\n').map((l) => `<w:p>${PPR}${l ? `<w:r><w:t xml:space="preserve">${escapar(l)}</w:t></w:r>` : ''}</w:p>`).join('') || `<w:p>${PPR}</w:p>`;
/** a tabela de etiquetas; conteudo(i) devolve os parágrafos da etiqueta i (0, 1, 2...) ou null para vazia */
export function tabelaEtiquetas(e, conteudo) {
  const gap = e.col > 1 ? Math.max(0, e.dh - e.larg) : 0, cols = [];
  for (let c = 0; c < e.col; c++) { cols.push(['et', e.larg]); if (gap > 0.01 && c < e.col - 1) cols.push(['vao', gap]); }
  const larguraTotal = cols.reduce((s, [, w]) => s + tw(w), 0);
  let i = 0, linhas = '';
  for (let l = 0; l < e.lin; l++) {
    const h = l < e.lin - 1 ? e.dv : e.alt;
    linhas += `<w:tr><w:trPr><w:cantSplit/><w:trHeight w:val="${tw(h)}" w:hRule="exact"/></w:trPr>` + cols.map(([t, w]) => {
      const tc = `<w:tcPr><w:tcW w:w="${tw(w)}" w:type="dxa"/></w:tcPr>`;
      if (t === 'vao') return `<w:tc>${tc}<w:p>${PPR}</w:p></w:tc>`;
      const x = conteudo(i++); return `<w:tc>${tc}${x || `<w:p>${PPR}</w:p>`}</w:tc>`;
    }).join('') + '</w:tr>';
  }
  return `<w:tbl><w:tblPr><w:tblW w:w="${larguraTotal}" w:type="dxa"/><w:tblLayout w:type="fixed"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="85" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="85" w:type="dxa"/></w:tblCellMar><w:tblLook w:val="0000" w:firstRow="0" w:lastRow="0" w:firstColumn="0" w:lastColumn="0" w:noHBand="0" w:noVBand="0"/></w:tblPr><w:tblGrid>${cols.map(([, w]) => `<w:gridCol w:w="${tw(w)}"/>`).join('')}</w:tblGrid>${linhas}</w:tbl>`;
}
const PROXIMO = campoCodigoXml('NEXT', '«Próximo Registro»');
/** põe «Próximo Registro» no começo dos parágrafos da etiqueta (depois do w:pPr do primeiro) */
export const comProximo = (pars) => { const f = filhos(pars)[0]; if (!f || f.nome !== 'w:p') return `<w:p>${PPR}${PROXIMO}</w:p>` + pars; const m = /^<w:p\b[^>]*>(<w:pPr>[\s\S]*?<\/w:pPr>|<w:pPr\/>)?/.exec(pars); return m[0] + PROXIMO + pars.slice(m[0].length); };
/** o corpo (miolo do w:body) da folha de etiquetas: mesma etiqueta, uma só (linha, coluna) ou a da mala (com Próximo Registro) */
export function corpoEtiquetas(e, { modo = 'pagina', texto = '', linha = 1, coluna = 1, primeira = null } = {}) {
  const pars = primeira || paragrafosDe(texto), alvo = (linha - 1) * e.col + (coluna - 1);
  const tab = tabelaEtiquetas(e, (i) => (modo === 'mala' ? (i === 0 ? pars : comProximo(pars)) : modo === 'unica' ? (i === alvo ? pars : null) : pars));
  return tab + '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="14" w:lineRule="exact"/></w:pPr></w:p>' + sectEtiqueta(e);
}
/** Atualizar Etiquetas: o conteúdo da primeira etiqueta da tabela (sem o Próximo Registro do começo) */
export function primeiraEtiqueta(tblXml) {
  const tbl = filhos(tblXml)[0]; if (!tbl || tbl.nome !== 'w:tbl') return null;
  const tr = filhos(tblXml, tbl.dentroIni, tbl.dentroFim).find((f) => f.nome === 'w:tr'); if (!tr) return null;
  const tc = filhos(tblXml, tr.dentroIni, tr.dentroFim).find((f) => f.nome === 'w:tc'); if (!tc) return null;
  return filhos(tblXml, tc.dentroIni, tc.dentroFim).filter((f) => f.nome !== 'w:tcPr').map((f) => tblXml.slice(f.ini, f.fim)).join('').replace(/<w:fldSimple w:instr=" NEXT ">[\s\S]*?<\/w:fldSimple>/g, '');
}

/* ---------- Envelopes ---------- */
export const ENVELOPES = [
  ['10', 'Tamanho 10 (10,48 × 24,13 cm)', 24.13, 10.48], ['DL', 'DL (11 × 22 cm)', 22, 11], ['C5', 'C5 (16,2 × 22,9 cm)', 22.9, 16.2], ['C4', 'C4 (22,9 × 32,4 cm)', 32.4, 22.9],
  ['C6', 'C6 (11,4 × 16,2 cm)', 16.2, 11.4], ['Monarch', 'Monarch (9,84 × 19,05 cm)', 19.05, 9.84], ['6.75', 'Tamanho 6 3/4 (9,21 × 16,51 cm)', 16.51, 9.21],
].map(([id, nome, larg, alt]) => ({ id, nome, larg, alt }));
export const ENVELOPE_PADRAO = 'DL';
/** a posição automática do endereço do destinatário (como o "Automático" do Word): esquerda e superior em cm */
export const posicaoAuto = (env) => ({ esq: Math.round(env.larg * 0.42 * 10) / 10, sup: Math.round(env.alt * 0.45 * 10) / 10 });
const MARGEM_ENV = 1.27;
/** o corpo de um envelope: remetente no canto e o destinatário na posição (os parágrafos do destinatário podem vir prontos, com campos) */
export function corpoEnvelope(env, { destinatario = '', remetente = '', omitir = false, esq, sup, destPars = null } = {}) {
  const auto = posicaoAuto(env), x = esq != null && esq !== '' ? Number(esq) : auto.esq, y = sup != null && sup !== '' ? Number(sup) : auto.sup;
  const linhasRem = omitir ? [] : String(remetente || '').split('\n').filter((l, i, a) => l || i < a.length - 1);
  const rem = linhasRem.map((l) => `<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/></w:pPr>${l ? `<w:r><w:t xml:space="preserve">${escapar(l)}</w:t></w:r>` : ''}</w:p>`).join('');
  const antes = Math.max(0, y - MARGEM_ENV - linhasRem.length * 0.5);
  const ind = tw(Math.max(0, x - MARGEM_ENV));
  const pars = destPars || paragrafosDe(destinatario);
  let primeiro = true;
  const dest = pars.replace(/<w:p\b([^>]*)>(<w:pPr>([\s\S]*?)<\/w:pPr>)?/g, (m0, at, _pp, dentro) => {
    const sp = primeiro ? `<w:spacing w:before="${tw(antes)}" w:after="0" w:line="240" w:lineRule="auto"/>` : '<w:spacing w:before="0" w:after="0" w:line="240" w:lineRule="auto"/>'; primeiro = false;
    const resto = String(dentro || '').replace(/<w:spacing\b[^>]*\/>/g, '').replace(/<w:ind\b[^>]*\/>/g, '');
    return `<w:p${at}><w:pPr>${sp}<w:ind w:left="${ind}"/>${resto}</w:pPr>`;
  });
  return rem + dest;
}
/** o w:sectPr do envelope (paisagem, no tamanho dele) */
export const sectEnvelope = (env) => `<w:sectPr><w:pgSz w:w="${tw(env.larg)}" w:h="${tw(env.alt)}" w:orient="landscape"/><w:pgMar w:top="${tw(MARGEM_ENV)}" w:right="${tw(MARGEM_ENV)}" w:bottom="${tw(MARGEM_ENV)}" w:left="${tw(MARGEM_ENV)}" w:header="0" w:footer="0" w:gutter="0"/><w:cols w:space="708"/></w:sectPr>`;
/** "Adicionar ao Documento": o envelope numa seção própria antes do texto */
export const envelopeAntes = (env, o) => corpoEnvelope(env, o) + `<w:p><w:pPr>${sectEnvelope(env)}</w:pPr></w:p>`;
