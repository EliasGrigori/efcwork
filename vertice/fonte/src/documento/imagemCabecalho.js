/* Vértice Docs · Documento (v0.6.293): imagem dentro do cabeçalho e do rodapé (o logotipo), como no Word.
   Enquanto o cabeçalho está aberto, a figura nova fica ligada ao documento com um número só dela (rIdCab1, rIdCab2...). Ao gravar, a
   ligação vai para a parte do cabeçalho (word/_rels/header1.xml.rels), porque lá cada parte tem as ligações próprias. Sem tela. */
const RELS = 'word/_rels/document.xml.rels', TIPO = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/image';
const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
export const PREFIXO_CAB = 'rIdCab';
const texto = (ps, n) => (ps.find((p) => p.nome === n) || {}).texto || '';
const com = (ps, nome, t) => (ps.some((p) => p.nome === nome) ? ps.map((p) => (p.nome === nome ? { nome, texto: t } : p)) : [...ps, { nome, texto: t }]);

/** o trecho tem figura posta com o cabeçalho aberto? */
export const temNova = (xml) => /"rIdCab\d+"/.test(String(xml || ''));
/** Leva as figuras novas do que vai no cabeçalho para as ligações da parte: { partes, dentro } */
export function figurasNaParte(partes, nomeParte, dentro) {
  if (!temNova(dentro)) return { partes, dentro };
  const nomeRels = nomeParte.replace(/^word\//, 'word/_rels/') + '.rels', doDoc = texto(partes, RELS);
  let rels = texto(partes, nomeRels) || CAB + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>', out = dentro;
  if (/<Relationships\b[^>]*\/>\s*$/.test(rels)) rels = rels.replace(/\s*\/>\s*$/, '></Relationships>');
  for (const id of new Set([...dentro.matchAll(/"(rIdCab\d+)"/g)].map((m) => m[1]))) {
    const rel = new RegExp(`<Relationship\\b[^>]*\\bId="${id}"[^>]*/>`).exec(doDoc), alvo = rel && (/\bTarget="([^"]+)"/.exec(rel[0]) || [])[1]; if (!alvo) continue;
    const ja = [...rels.matchAll(/<Relationship\b[^>]*\/>/g)].find((m) => m[0].includes(`Target="${alvo}"`)); let novo = ja && (/\bId="([^"]+)"/.exec(ja[0]) || [])[1];
    if (!novo) { let k = 1; while (rels.includes(`Id="rIdFig${k}"`)) k++; novo = 'rIdFig' + k; rels = rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${novo}" Type="${TIPO}" Target="${alvo}"/></Relationships>`); }
    out = out.split(`"${id}"`).join(`"${novo}"`);
  }
  return { partes: com(partes, nomeRels, rels), dentro: out };
}
/** Fecha a edição: tira do documento as ligações de passagem e a figura que ninguém usou. */
export function limparDePassagem(partes) {
  const rels = texto(partes, RELS); if (!/Id="rIdCab\d+"/.test(rels)) return partes;
  const alvos = []; const novo = rels.replace(/<Relationship\b[^>]*\bId="rIdCab\d+"[^>]*\/>/g, (r) => { alvos.push((/\bTarget="([^"]+)"/.exec(r) || [])[1]); return ''; });
  const ps = com(partes, RELS, novo), usado = (a) => ps.some((p) => /\.rels$/.test(p.nome) && (p.texto || '').includes(`Target="${a}"`));
  return ps.filter((p) => !alvos.some((a) => p.nome === 'word/' + a && !usado(a)));
}
