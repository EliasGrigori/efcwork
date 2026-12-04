/* Vértice Docs · Documento (v0.6.126, S1): o pedaço do cabeçalho e rodapé que o editor usa já ao abrir (achar a parte da seção).
   O resto (criar, gravar, modelos, número de página) fica em cabecalhoRodape.js e só carrega quando a pessoa abre o cabeçalho. */
export const refRe = (tipo) => new RegExp(`<w:${tipo}Reference\\b(?=[^>]*w:type="default")[^>]*\\/>`, 'g');

/** o r:id da referência padrão do cabeçalho (tipo 'header') ou do rodapé ('footer') na seção; '' se não tem */
export function referencia(sect, tipo) {
  const m = (String(sect || '').match(refRe(tipo)) || [])[0];
  return m ? (/r:id="([^"]+)"/.exec(m) || [])[1] || '' : '';
}

/** o nome da parte ('word/header1.xml') que a seção usa; '' se não tem */
export function parteDe(sect, rels, tipo) {
  const id = referencia(sect, tipo);
  if (!id) return '';
  const tag = (String(rels || '').match(/<Relationship\b[^>]*\/?>/g) || []).find((t) => new RegExp(`\\bId="${id}"`).test(t));
  const alvo = tag && (/\bTarget="([^"]+)"/.exec(tag) || [])[1];
  return alvo ? 'word/' + alvo.replace(/^\.\//, '').replace(/^\/?word\//, '') : '';
}
