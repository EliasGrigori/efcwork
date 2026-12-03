/* Vértice Docs · Documento (v0.6.120): cortar o texto pelo separador (Converter Texto em Tabela). Sem o ProseMirror aqui:
   a janela usa isto, e a janela não pode puxar o editor antes de um Documento abrir. */
export const SEP = { tab: '\t', pv: ';', virgula: ',' };

/** corta o conteúdo de um parágrafo onde há o separador (os trechos guardam a formatação) */
export function cortar(par, sep) {
  const partes = [[]];
  par.content.forEach((n) => {
    if (!n.isText || !n.text.includes(sep)) { partes[partes.length - 1].push(n); return; }
    n.text.split(sep).forEach((pedaco, k) => { if (k) partes.push([]); if (pedaco) partes[partes.length - 1].push(n.type.schema.text(pedaco, n.marks)); });
  });
  return partes;
}
/** quantas colunas o Word sugere: o maior número de partes de um parágrafo (separado por parágrafos: 1) */
export function colunasSugeridas(pars, v) {
  if (v === 'par') return 1;
  const sep = SEP[v] ?? (String(v || '').startsWith('outro:') ? String(v).slice(6, 7) : null);
  return sep ? Math.max(1, ...pars.map((p) => cortar(p, sep).length)) : 1;
}

