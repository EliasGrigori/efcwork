/* Vértice Docs · Documento (v0.6.250): o gráfico de uma Planilha do Vértice dentro do Documento. Vai como gráfico do Word de verdade
   (word/charts), com o mesmo desenho da planilha e uma pasta do Excel só com as células que ele usa. Sem DOM. */
import { xmlDoGraficoObjeto } from '../planilha/xlsx/graficosXlsx.js';
import { NOME_TIPO } from '../planilha/graficos.js';
import { faixasDe } from '../planilha/regras.js';
import { letraCol } from '../planilha/ref.js';
import { criarZip } from '../planilha/xlsx/zip.js';
import { lerFaixaDoLivro } from '../planilha/xlsx/faixaDoLivro.js';
const CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', NS_S = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, ''), des = (s) => s.replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');

/** os gráficos do livro: [{ aba, id, nome, tipo, vai }]; vai = false: tipo que o Word não aceita aqui (Cascata, Funil...) */
export function graficosDoLivro(c) {
  const out = []; for (const id of c.ordem) { const a = c.abas[id]; if (!a || a.oculta) continue; for (const o of a.objs || []) if (o.tipo === 'grafico' && o.g) out.push({ aba: id, nomeAba: a.nome, id: o.id, nome: o.g.titulo || (o.g.plano && o.g.plano.titulo && o.g.plano.titulo.texto) || o.nome || NOME_TIPO[o.g.t] || 'Gráfico', tipo: NOME_TIPO[o.g.t] || 'Gráfico', vai: o.g.t !== 'cx' }); }
  return out;
}
/** a pasta do Excel com as células usadas pelas fórmulas do gráfico, cada uma no mesmo endereço e na aba de mesmo nome */
export async function pastaDoGrafico(c, motor, xml) {
  const porNome = new Map(c.ordem.map((id) => [c.abas[id].nome.toLowerCase(), id])), abas = new Map();
  for (const m of xml.matchAll(/<(?:\w+:)?f>([^<]*)<\/(?:\w+:)?f>/g)) for (const p of des(m[1]).replace(/^\(|\)$/g, '').split(/,(?=(?:[^']*'[^']*')*[^']*$)/)) {
    const x = /^(?:'((?:[^']|'')+)'|([^!']+))!(.+)$/.exec(p.trim()), id = x && porNome.get((x[1] != null ? x[1].replace(/''/g, "'") : x[2]).toLowerCase()); if (!id) continue;
    for (const f of faixasDe(x[3])) { if ((f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1) > 20000) continue; if (!abas.has(id)) abas.set(id, new Map()); const cel = abas.get(id); for (let l = f.l1; l <= f.l2; l++) for (let k = f.c1; k <= f.c2; k++) { let v; try { v = motor.valor(id, l, k); } catch { v = null; } if (v != null && v !== '' && typeof v !== 'object') { if (!cel.has(l)) cel.set(l, new Map()); cel.get(l).set(k, v); } } }
  }
  if (!abas.size) abas.set(c.ordem[0], new Map());
  const L = [...abas], celula = (l, k, v) => { const r = letraCol(k) + (l + 1); return typeof v === 'number' ? `<c r="${r}"><v>${v}</v></c>` : typeof v === 'boolean' ? `<c r="${r}" t="b"><v>${+v}</v></c>` : `<c r="${r}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`; };
  const ct = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', z = await criarZip([
    { nome: '[Content_Types].xml', dados: CAB + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${ct}sheet.main+xml"/>${L.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${ct}worksheet+xml"/>`).join('')}</Types>` },
    { nome: '_rels/.rels', dados: CAB + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${NS_R}/officeDocument" Target="xl/workbook.xml"/></Relationships>` },
    { nome: 'xl/workbook.xml', dados: CAB + `<workbook xmlns="${NS_S}" xmlns:r="${NS_R}"><sheets>${L.map(([id], i) => `<sheet name="${esc(c.abas[id].nome)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>` },
    { nome: 'xl/_rels/workbook.xml.rels', dados: CAB + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${L.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${NS_R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}</Relationships>` },
    ...L.map(([, cel], i) => ({ nome: `xl/worksheets/sheet${i + 1}.xml`, dados: CAB + `<worksheet xmlns="${NS_S}"><sheetData>${[...cel].sort((a, b) => a[0] - b[0]).map(([l, ks]) => `<row r="${l + 1}">${[...ks].sort((a, b) => a[0] - b[0]).map(([k, v]) => celula(l, k, v)).join('')}</row>`).join('')}</sheetData></worksheet>` })),
  ]);
  let s = ''; for (let i = 0; i < z.length; i += 0x8000) s += String.fromCharCode.apply(null, z.subarray(i, i + 0x8000)); return btoa(s);
}
/** o XML do gráfico para o Word: sem o que é só do Excel ou do Vértice, e com a pasta de dados ligada em rId1 */
export function xmlParaWord(xml) {
  const x = xml.replace(/<(\w+:)?userShapes\b[^>]*\/>/g, '').replace(/<(\w+:)?externalData\b[\s\S]*?<\/\1?externalData>/g, '').replace(/<((?:\w+:)?)extLst>(?:(?!<\/\1extLst>)[\s\S])*<\/\1extLst>(?=\s*<\/(?:\w+:)?chartSpace>\s*$)/, '');
  const pre = (/<\/((?:\w+:)?)chartSpace>\s*$/.exec(x) || ['', 'c:'])[1], rid = /xmlns:r="/.test(x.slice(0, 2000)) ? '' : ` xmlns:r="${NS_R}"`, d = `<${pre}externalData${rid} r:id="rId1"><${pre}autoUpdate val="0"/></${pre}externalData>`, i = x.search(new RegExp(`<${pre}printSettings\\b`));
  return i > 0 ? x.slice(0, i) + d + x.slice(i) : x.replace(/<\/((?:\w+:)?)chartSpace>\s*$/, `${d}</$1chartSpace>`);
}
/** o gráfico que veio do Excel guarda os números de quando foi salvo (ou nenhum): aqui eles saem com os de agora */
export function comValoresDeAgora(xml, c, motor, aba) {
  const porNome = new Map(c.ordem.map((id) => [c.abas[id].nome.toLowerCase(), id])), ler = lerFaixaDoLivro(c, motor, aba, /<(?:\w+:)?plotVisOnly\b[^>]*val="(?:0|false)"/.test(xml));
  return xml.replace(/<((?:\w+:)?)(numRef|strRef)>\s*<\1f>([^<]*)<\/\1f>([\s\S]*?)<\/\1\2>/g, (tudo, p, tipo, f, resto) => {
    const x = /^(?:'((?:[^']|'')+)'|([^'!(,]+))!(.+)$/.exec(des(f).trim()), id = x && porNome.get((x[1] != null ? x[1].replace(/''/g, "'") : x[2]).toLowerCase()), r = id && ler({ aba: id, fx: x[3] }); if (!r) return tudo;
    const nums = r.num.every((v, i) => v != null || !r.txt[i]), nome = nums && (tipo === 'numRef' || r.num.some((v) => v != null)) ? 'num' : 'str', v = nome === 'num' ? r.num : r.txt, fc = (new RegExp(`<${p}formatCode>([^<]*)<`).exec(resto) || [])[1];
    return `<${p}${nome}Ref><${p}f>${f}</${p}f><${p}${nome}Cache>${nome === 'num' ? `<${p}formatCode>${fc || 'General'}</${p}formatCode>` : ''}<${p}ptCount val="${v.length}"/>${v.map((q, i) => (q == null || q === '' ? '' : `<${p}pt idx="${i}"><${p}v>${esc(q)}</${p}v></${p}pt>`)).join('')}</${p}${nome}Cache></${p}${nome}Ref>`;
  });
}
/** o gráfico `obj` da aba: { xml, w, h (pt) } ou { erro } */
export function graficoParaWord(c, motor, aba, obj) {
  const a = c.abas[aba], o = a && (a.objs || []).find((x) => x.id === obj && x.tipo === 'grafico'); if (!o) return { erro: 'O gráfico não está mais na planilha.' };
  if (o.g.t === 'cx') return { erro: 'Este tipo de gráfico ainda não vai para o Documento.' };
  let xml = null; try { xml = xmlDoGraficoObjeto(c, motor, a, aba, o); } catch { xml = null; } if (!xml) return { erro: 'O gráfico está sem dados na planilha.' };
  if (o.g.t === 'excel') xml = comValoresDeAgora(xml, c, motor, aba);
  return { xml: xmlParaWord(xml), w: (o.w || 480) * 0.75, h: (o.h || 290) * 0.75 };
}
