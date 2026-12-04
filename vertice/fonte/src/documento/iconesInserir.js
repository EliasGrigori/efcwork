/* Vértice Docs · Documento (v0.6.136, 0.7.3f): Inserir › Ícones. Cada ícone (Tabler Icons, MIT, iconesDoc.js) entra como imagem do
   Word com as duas figuras, como o Word 2016 em diante grava: a PNG (que todo programa lê) e a SVG (a:extLst com asvg:svgBlip), que fica
   nítida em qualquer tamanho. 2,54 cm, preto, alinhado com o texto. Carrega só no uso. */
import ICONES from './iconesDoc.js';
import { comMidiaDoc, trechoImagem } from './imagemDoc.js';

export { ICONES };
const RELS = 'word/_rels/document.xml.rels';
const texto = (partes, nome) => (partes.find((p) => p.nome === nome) || {}).texto || '';
const comParte = (partes, nome, xml) => (partes.some((p) => p.nome === nome) ? partes.map((p) => (p.nome === nome ? { nome, texto: xml } : p)) : [...partes, { nome, texto: xml }]);

/** o SVG completo do ícone, na cor pedida */
export function svgDoIcone(nome, cor = '#000000', px = 96) {
  for (const [, l] of ICONES) for (const [k, , corpo] of l) if (k === nome) return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" fill="none" stroke="${cor}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${corpo}</svg>`;
  return null;
}
const b64 = (s) => btoa(unescape(encodeURIComponent(s)));
/** a cópia em PNG (256 px) do ícone */
function png(svg) {
  return new Promise((ok, erro) => {
    const im = new Image();
    im.onload = () => { const c = document.createElement('canvas'); c.width = 256; c.height = 256; c.getContext('2d').drawImage(im, 0, 0, 256, 256); const u = c.toDataURL('image/png'); ok(u.slice(u.indexOf(',') + 1)); };
    im.onerror = () => erro(new Error('Não deu para desenhar o ícone.'));
    im.src = 'data:image/svg+xml;base64,' + b64(svg);
  });
}
/** a SVG no pacote (word/media/iconeN.svg, o tipo e a ligação) */
function comSvg(partes, svg) {
  const nomes = new Set(partes.map((p) => p.nome));
  let n = 1; while (nomes.has(`word/media/icone${n}.svg`)) n++;
  let novas = [...partes, { nome: `word/media/icone${n}.svg`, b64: b64(svg) }];
  const ct = texto(novas, '[Content_Types].xml');
  if (ct && !/Extension="svg"/i.test(ct)) novas = comParte(novas, '[Content_Types].xml', ct.replace(/<\/Types>\s*$/, '<Default Extension="svg" ContentType="image/svg+xml"/></Types>'));
  const rels = texto(novas, RELS), ids = new Set([...rels.matchAll(/\bId="([^"]+)"/g)].map((m) => m[1]));
  let k = 1; while (ids.has('rIdSvg' + k)) k++;
  novas = comParte(novas, RELS, rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="rIdSvg${k}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/icone${n}.svg"/></Relationships>`));
  return { partes: novas, rId: 'rIdSvg' + k };
}
/** os trechos dos ícones pedidos e as partes novas: { partes, trechos } */
export async function trechosDosIcones(partes, nomes, proximoId, cor = '#000000') {
  let novas = partes;
  const trechos = [];
  for (const nome of nomes) {
    const svg = svgDoIcone(nome, cor);
    if (!svg) continue;
    const p = comMidiaDoc(novas, await png(svg), 'png');
    const s = comSvg(p.partes, svg);
    novas = s.partes;
    let t = trechoImagem({ rId: p.rId, cx: 914400, cy: 914400, id: proximoId(), nome: 'Ícone ' + nome, descr: '' });
    t = t.replace(/(<a:blip\b[^>]*?)\/>/, `$1><a:extLst><a:ext uri="{96DAC541-7B7A-43D3-8B79-37D633B846F1}"><asvg:svgBlip xmlns:asvg="http://schemas.microsoft.com/office/drawing/2016/SVG/main" r:embed="${s.rId}"/></a:ext></a:extLst></a:blip>`);
    trechos.push(t);
  }
  return { partes: novas, trechos };
}
