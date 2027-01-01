/* Vértice Docs · Planilha (v0.6.333): a Caixa de Seleção no arquivo .xlsx (o desenho e as contas estão em ../caixaCelula.js). */
/* ---------- .xlsx ---------- o Excel 365 guarda a caixinha no estilo (xfComplement) e diz o que é numa peça à parte */
export const EXT_CAIXA = '<extLst><ext uri="{C7286773-470A-42A8-94C5-96B5CB345126}" xmlns:xfpb="http://schemas.microsoft.com/office/spreadsheetml/2022/featurepropertybag"><xfpb:xfComplement i="0"/></ext></extLst>';
export const PECA_CAIXA = { nome: 'xl/featurePropertyBag/featurePropertyBag.xml', tipo: 'application/vnd.ms-excel.featurepropertybag+xml', rel: 'http://schemas.microsoft.com/office/2022/11/relationships/FeaturePropertyBag', alvo: 'featurePropertyBag/featurePropertyBag.xml',
  dados: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n<FeaturePropertyBags xmlns="http://schemas.microsoft.com/office/spreadsheetml/2022/featurepropertybag"><bag type="Checkbox"/><bag type="XFControls"><bagId k="CellControl">0</bagId></bag><bag type="XFComplement"><bagId k="XFControls">1</bagId></bag><bag type="XFComplements" extRef="XFComplementsMapperExtRef"><a k="MappedFeaturePropertyBags"><bagId>2</bagId></a></bag></FeaturePropertyBags>' };
/** Quais números de xfComplement são caixinha (pela peça do arquivo). Sem dar para ler, todos. */
export function caixasDaPeca(xml) {
  if (!xml) return null; const bags = [...String(xml).matchAll(/<bag\b([^>]*?)(?:\/>|>([\s\S]*?)<\/bag>)/g)].map((m) => ({ t: (/type="([^"]+)"/.exec(m[1]) || [])[1], d: m[2] || '' })), ids = (d) => [...d.matchAll(/<bagId\b[^>]*>(\d+)<\/bagId>/g)].map((m) => +m[1]);
  const mapa = bags.find((b) => b.t === 'XFComplements'); if (!mapa) return null; const ehCaixa = (i, n = 0) => { const b = bags[i]; return !!b && n < 6 && (b.t === 'Checkbox' || ids(b.d).some((j) => ehCaixa(j, n + 1))); };
  return new Set(ids(mapa.d).map((i, k) => [k, ehCaixa(i)]).filter((q) => q[1]).map((q) => q[0]));
}
