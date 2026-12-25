/* Vértice Docs · Documento (v0.6.255): os gráficos novos do Office (Cascata, Funil, Histograma, Pareto, Caixa Estreita, Mapa de Árvore e
   Explosão Solar) no documento. O Word guarda assim: word/charts/chartExN.xml com o estilo, as cores e a pasta do Excel; na folha, o
   gráfico numa mc:Choice e, na mc:Fallback, uma foto dele para quem não conhece esses tipos (Word antigo, LibreOffice). */
import { NS_CX, REL_CX, CT_CX, REL_ESTILO, REL_CORES, CT_ESTILO, CT_CORES, lerCx } from '../planilha/xlsx/cxXlsx.js';
import { estiloCx, coresCx } from '../planilha/xlsx/cxPartes.js';
const RELS = 'word/_rels/document.xml.rels', CAB = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n', NS_R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', NS_REL = 'http://schemas.openxmlformats.org/package/2006/relationships';
const texto = (partes, nome) => (partes.find((p) => p.nome === nome) || {}).texto || '', por = (partes, nome, v, campo = 'texto') => [...partes.filter((p) => p.nome !== nome), { nome, [campo]: v }];

/** põe o gráfico novo nas partes: { partes, rId, rImg } (foto: PNG em base64, ou null) */
export function comNovoPartes(partes, xml, xlsxB64, foto = null) {
  const nomes = new Set(partes.map((p) => p.nome)); let n = 1; while (nomes.has(`word/charts/chartEx${n}.xml`)) n++;
  const rels = texto(partes, RELS) || CAB + `<Relationships xmlns="${NS_REL}"></Relationships>`, ids = new Set([...rels.matchAll(/\bId="([^"]+)"/g)].map((m) => m[1])); let k = 1; while (ids.has('rIdGraf' + k)) k++;
  const rId = 'rIdGraf' + k, rImg = foto ? rId + 'foto' : null, tipo = ((lerCx(xml).g || {}).cx || {}).tipo, xl = `Microsoft_Excel_Worksheet_chartEx${n}.xlsx`, img = `media/graficoEx${n}.png`;
  let novas = partes.map((p) => (p.nome === '[Content_Types].xml' ? { ...p, texto: tipos(p.texto || '', n, !!foto) } : p));
  novas = por(novas, RELS, rels.replace(/<\/Relationships>\s*$/, `<Relationship Id="${rId}" Type="${REL_CX}" Target="charts/chartEx${n}.xml"/>${foto ? `<Relationship Id="${rImg}" Type="${NS_R}/image" Target="${img}"/>` : ''}</Relationships>`));
  novas = por(por(por(por(novas, `word/charts/chartEx${n}.xml`, xml), `word/charts/styleEx${n}.xml`, estiloCx(tipo)), `word/charts/colorsEx${n}.xml`, coresCx()), 'word/embeddings/' + xl, xlsxB64, 'b64');
  novas = por(novas, `word/charts/_rels/chartEx${n}.xml.rels`, CAB + `<Relationships xmlns="${NS_REL}"><Relationship Id="rId1" Type="${NS_R}/package" Target="../embeddings/${xl}"/><Relationship Id="rId2" Type="${REL_ESTILO}" Target="styleEx${n}.xml"/><Relationship Id="rId3" Type="${REL_CORES}" Target="colorsEx${n}.xml"/></Relationships>`);
  return { partes: foto ? por(novas, 'word/' + img, foto, 'b64') : novas, rId, rImg };
}
function tipos(ct, n, foto) {
  const mais = [['charts/chartEx', CT_CX], ['charts/styleEx', CT_ESTILO], ['charts/colorsEx', CT_CORES]].map(([q, t]) => `<Override PartName="/word/${q}${n}.xml" ContentType="${t}"/>`).filter((x) => !ct.includes(x)).join('');
  const ext = [['xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], ...(foto ? [['png', 'image/png']] : [])].filter(([e]) => !new RegExp(`Extension="${e}"`, 'i').test(ct)).map(([e, t]) => `<Default Extension="${e}" ContentType="${t}"/>`).join('');
  return ct.replace(/<\/Types>\s*$/, `${ext}${mais}</Types>`);
}
/** o trecho do gráfico novo alinhado com o texto, como o Word grava */
export function trechoNovo({ rId, rImg, cx, cy, id }) {
  const A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"', quadro = (graf) => `<w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:effectExtent l="0" t="0" r="0" b="0"/><wp:docPr id="${id}" name="Gráfico ${id}"/><wp:cNvGraphicFramePr/>${graf}</wp:inline></w:drawing>`;
  const foto = rImg ? quadro(`<a:graphic ${A}><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="${id}" name="Gráfico ${id}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip xmlns:r="${NS_R}" r:embed="${rImg}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic>`) : '';
  return `<w:r><mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006"><mc:Choice xmlns:cx1="http://schemas.microsoft.com/office/drawing/2015/9/8/chartex" Requires="cx1">${quadro(`<a:graphic ${A}><a:graphicData uri="${NS_CX}"><cx:chart xmlns:cx="${NS_CX}" xmlns:r="${NS_R}" r:id="${rId}"/></a:graphicData></a:graphic>`)}</mc:Choice><mc:Fallback>${foto}</mc:Fallback></mc:AlternateContent></w:r>`;
}
/** a foto (PNG, base64) do desenho, no dobro do tamanho; fora do navegador ou se não der, null */
export async function fotoDoSvg(svg, w, h) {
  if (typeof document === 'undefined' || !svg) return null;
  try {
    const img = new Image(), L = Math.max(1, Math.round(w * 8 / 3)), A = Math.max(1, Math.round(h * 8 / 3)); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
    const c = document.createElement('canvas'); c.width = L; c.height = A; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, L, A); g.drawImage(img, 0, 0, L, A); return c.toDataURL('image/png').split(',')[1] || null;
  } catch { return null; }
}
