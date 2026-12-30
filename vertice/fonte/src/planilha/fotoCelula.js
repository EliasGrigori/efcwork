/* Vértice Docs v0.6.232 — Planilha: foto dentro da célula (o "Colocar na Célula" do Excel 365).
   Guardada na própria célula: cel.im = { src (data:), w, h, a? (descrição) }. Anda junto ao copiar, mover, classificar e filtrar; some
   se a célula ganhar um valor. Ao salvar, vai para o Excel como imagem na célula (richData), e a do Excel aparece aqui. */
import { imagemValida } from './objetos.js';
import { atributos, escapar, desescapar, XML_CAB } from './xlsx/xml.js';
import { lerRichRels } from './xlsx/relsFoto.js';

export const temFoto = (x) => !!x && !!x.im && x.v === undefined && x.f == null;
/** A foto inteira na célula, no meio, sem deformar. */
export function caberFoto(im, x, y, w, h, folga = 2) {
  const W = Math.max(1, w - 2 * folga), H = Math.max(1, h - 2 * folga), k = Math.min(W / (im.w || 1), H / (im.h || 1)), lw = im.w * k, lh = im.h * k;
  return { x: x + (w - lw) / 2, y: y + (h - lh) / 2, w: lw, h: lh };
}

/* ---- na grade ---- */
const prontas = new Map();
/** A imagem já aberta para o canvas; se ainda não abriu, pede e avisa quando der (vt-foto-pronta) */
function aberta(src) {
  const e = prontas.get(src); if (e) return e.ok ? e.img : null;
  const img = new Image(), q = { img, ok: false }; if (prontas.size > 400) prontas.clear(); prontas.set(src, q);
  img.onload = () => { q.ok = true; dispatchEvent(new Event('vt-foto-pronta')); }; img.src = src; return null;
}
export function desenharFoto(ctx, im, x, y, w, h, z = 1) {
  const r = caberFoto(im, x, y, w, h, 2 * z), img = aberta(im.src);
  if (img) { ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(img, r.x, r.y, r.w, r.h); ctx.restore(); } else { ctx.fillStyle = 'rgba(127,127,127,.18)'; ctx.fillRect(r.x, r.y, r.w, r.h); }
}
/** Na impressão e no PDF */
export const svgDaFoto = (im) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${im.w} ${im.h}" width="${im.w}" height="${im.h}"><image href="${im.src}" xlink:href="${im.src}" width="${im.w}" height="${im.h}" preserveAspectRatio="none"/></svg>`;

/* ---- Excel ---- */
const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships/', RD = 'http://schemas.microsoft.com/office/spreadsheetml/2017/richdata', CTM = 'application/vnd.ms-excel.';
const bytesDe = (src) => { const s = atob(src.slice(src.indexOf(',') + 1)), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; };
/** Junta as fotos enquanto as células são gravadas: por(im) → o número (vm) da célula. partes(usaMatriz) → o que vai no pacote. */
export function juntarFotos() {
  const nums = new Map(), imgs = new Map(), lista = [], valores = [];
  return {
    get tem() { return valores.length > 0; },
    por(im) {
      const ch = (im.a || '') + '|' + im.src; if (nums.has(ch)) return nums.get(ch);
      if (!imgs.has(im.src)) { const ext = (/^data:image\/(\w+)/.exec(im.src) || [])[1] || 'png'; imgs.set(im.src, lista.length); lista.push({ ext, nome: `xl/media/fotoCel${lista.length + 1}.${ext}`, bytes: bytesDe(im.src) }); }
      valores.push({ i: imgs.get(im.src), a: im.a || '' }); nums.set(ch, valores.length); return valores.length;
    },
    extensoes: () => [...new Set(lista.map((x) => x.ext))],
    tiposRel: () => [['http://schemas.microsoft.com/office/2022/10/relationships/richValueRel', 'richValueRel.xml'], ['http://schemas.microsoft.com/office/2017/06/relationships/rdRichValue', 'rdrichvalue.xml'], ['http://schemas.microsoft.com/office/2017/06/relationships/rdRichValueStructure', 'rdrichvaluestructure.xml'], ['http://schemas.microsoft.com/office/2017/06/relationships/rdRichValueTypes', 'rdRichValueTypes.xml']].map(([t, n], k) => `<Relationship Id="rIdFoto${k + 1}" Type="${t}" Target="richData/${n}"/>`).join(''),
    conteudos: () => [['rdRichValueTypes', 'rdrichvaluetypes'], ['rdrichvalue', 'rdrichvalue'], ['rdrichvaluestructure', 'rdrichvaluestructure'], ['richValueRel', 'richvaluerel']].map(([n, t]) => `<Override PartName="/xl/richData/${n}.xml" ContentType="${CTM}${t}+xml"/>`).join(''),
    arquivos: () => [
      { nome: 'xl/richData/rdrichvalue.xml', dados: `${XML_CAB}<rvData xmlns="${RD}" count="${valores.length}">${valores.map((v) => `<rv s="0"><v>${v.i}</v><v>5</v><v>${escapar(v.a)}</v></rv>`).join('')}</rvData>` },
      { nome: 'xl/richData/rdrichvaluestructure.xml', dados: `${XML_CAB}<rvStructures xmlns="${RD}" count="1"><s t="_localImage"><k n="_rvRel:LocalImageIdentifier" t="i"/><k n="CalcOrigin" t="i"/><k n="Text" t="s"/></s></rvStructures>` },
      { nome: 'xl/richData/rdRichValueTypes.xml', dados: `${XML_CAB}<rvTypesInfo xmlns="${RD}2" xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" mc:Ignorable="x" xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><global><keyFlags>${['_Self', '_DisplayString', '_Flags', '_Format', '_SubLabel', '_Attribution', '_Icon', '_Display', '_CanonicalPropertyNames', '_ClassificationId'].map((k) => `<key name="${k}">${k === '_Self' ? '<flag name="ExcludeFromFile" value="1"/>' : ''}<flag name="ExcludeFromCalcComparison" value="1"/></key>`).join('')}</keyFlags></global></rvTypesInfo>` },
      { nome: 'xl/richData/richValueRel.xml', dados: `${XML_CAB}<richValueRels xmlns="http://schemas.microsoft.com/office/spreadsheetml/2022/richvaluerel" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">${lista.map((_, k) => `<rel r:id="rId${k + 1}"/>`).join('')}</richValueRels>` },
      { nome: 'xl/richData/_rels/richValueRel.xml.rels', dados: `${XML_CAB}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${lista.map((x, k) => `<Relationship Id="rId${k + 1}" Type="${REL}image" Target="../media/${x.nome.split('/').pop()}"/>`).join('')}</Relationships>` },
      ...lista.map((x) => ({ nome: x.nome, dados: x.bytes })),
    ],
    /** o metadata.xml com (ou sem) a parte das fórmulas de matriz */
    metadados(matriz) {
      const tipo = (n, cel) => `<metadataType name="${n}" minSupportedVersion="120000" copy="1" pasteAll="1" pasteValues="1" merge="1" splitFirst="1" rowColShift="1" clearFormats="1" clearComments="1" assign="1" coerce="1"${cel ? ' cellMeta="1"' : ''}/>`, t = matriz ? 2 : 1;
      return `${XML_CAB}<metadata xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:xlrd="${RD}" xmlns:xda="http://schemas.microsoft.com/office/spreadsheetml/2017/dynamicarray"><metadataTypes count="${t}">${matriz ? tipo('XLDAPR', true) : ''}${tipo('XLRICHVALUE')}</metadataTypes>`
        + (matriz ? '<futureMetadata name="XLDAPR" count="1"><bk><extLst><ext uri="{bdbb8cdc-fa1e-496e-a857-3c3f30c029c3}"><xda:dynamicArrayProperties fDynamic="1" fCollapsed="0"/></ext></extLst></bk></futureMetadata>' : '')
        + `<futureMetadata name="XLRICHVALUE" count="${valores.length}">${valores.map((_, i) => `<bk><extLst><ext uri="{3e2802c4-a4d2-4d8b-9148-e3be6c30e623}"><xlrd:rvb i="${i}"/></ext></extLst></bk>`).join('')}</futureMetadata>`
        + (matriz ? '<cellMetadata count="1"><bk><rc t="1" v="0"/></bk></cellMetadata>' : '') + `<valueMetadata count="${valores.length}">${valores.map((_, i) => `<bk><rc t="${t}" v="${i}"/></bk>`).join('')}</valueMetadata></metadata>`;
    },
  };
}
/** As fotos em célula de um arquivo do Excel: Map vm → { src, w, h, a }. paraTexto(bytes, tipo) → data: */
export async function lerFotos(zip, paraTexto) {
  const out = new Map(), T = async (n) => (await zip.texto('xl/' + n)) || '';
  const md = await T('metadata.xml'); if (!/XLRICHVALUE/.test(md)) return out;
  const tipos = [...md.matchAll(/<metadataType\b([^>]*)>/g)].map((m) => atributos(m[1]).name), nt = tipos.indexOf('XLRICHVALUE') + 1;
  const fut = (/<futureMetadata name="XLRICHVALUE"[^>]*>([\s\S]*?)<\/futureMetadata>/.exec(md) || [])[1] || '', rvb = [...fut.matchAll(/<(?:\w+:)?rvb\b([^>]*)>/g)].map((m) => +atributos(m[1]).i);
  const vms = [...((/<valueMetadata\b[^>]*>([\s\S]*?)<\/valueMetadata>/.exec(md) || [])[1] || '').matchAll(/<bk>([\s\S]*?)<\/bk>/g)].map((m) => { const a = atributos((/<rc\b([^>]*)>/.exec(m[1]) || [])[1] || ''); return +a.t === nt ? rvb[+a.v] : null; });
  const est = [...(await T('richData/rdrichvaluestructure.xml')).matchAll(/<s\b([^>]*)>([\s\S]*?)<\/s>/g)].map((m) => ({ t: atributos(m[1]).t, k: [...m[2].matchAll(/<k\b([^>]*)>/g)].map((q) => atributos(q[1]).n) }));
  const rvs = [...(await T('richData/rdrichvalue.xml')).matchAll(/<rv\b([^>]*)>([\s\S]*?)<\/rv>/g)].map((m) => ({ s: +atributos(m[1]).s, v: [...m[2].matchAll(/<v>([\s\S]*?)<\/v>|<v\/>/g)].map((q) => desescapar(q[1] || '')) }));
  const alvos = await lerRichRels(zip), feitas = new Map();
  for (let i = 0; i < vms.length; i++) {
    const rv = vms[i] == null ? null : rvs[vms[i]], s = rv && est[rv.s]; if (!s || s.t !== '_localImage') continue;
    const nome = alvos[+rv.v[s.k.indexOf('_rvRel:LocalImageIdentifier')]]; if (!nome) continue;
    if (!feitas.has(nome)) { const b = await zip.bytes(nome), ext = nome.split('.').pop().toLowerCase(), tipo = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp' }[ext], src = b && tipo ? await paraTexto(b, tipo) : ''; feitas.set(nome, src && imagemValida(src) ? { src, ...tamanhoDe(b, ext) } : null); }
    const f = feitas.get(nome), a = rv.v[s.k.indexOf('Text')]; if (f) out.set(i + 1, { ...f, ...(a ? { a } : {}) });
  }
  return out;
}
/** Largura e altura pelos bytes (PNG, JPEG, GIF); sem saber, 4:3 */
export function tamanhoDe(b, ext) {
  const u16 = (i) => (b[i] << 8) | b[i + 1];
  if (ext === 'png' && b.length > 24) return { w: (u16(16) << 16) | u16(18), h: (u16(20) << 16) | u16(22) };
  if (ext === 'gif' && b.length > 10) return { w: b[6] | (b[7] << 8), h: b[8] | (b[9] << 8) };
  if (/jpe?g/.test(ext)) for (let i = 2; i + 9 < b.length;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: u16(i + 5), w: u16(i + 7) }; i += 2 + u16(i + 2); }
  return { w: 400, h: 300 };
}

/* ---------- v0.6.292: plano de fundo da aba (aba.fig = { src, w, h } em pixels), repetido por trás das células como no Excel ---------- */
export async function lerFundo(zip, nome, paraTexto) {
  const b = await zip.bytes(nome), ext = nome.split('.').pop().toLowerCase(), tipo = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', bmp: 'image/bmp' }[ext], src = b && tipo ? await paraTexto(b, tipo) : '';
  return src ? { src, ...tamanhoDe(b, ext) } : null;
}
/** Pinta o fundo dentro do recorte atual; x0, y0 = onde a célula A1 está (com a rolagem). */
export function pintarFundo(ctx, fig, x0, y0, z, { x, y, w, h }) {
  const img = aberta(fig.src); if (!img) return;
  const lw = Math.max(4, fig.w * z), lh = Math.max(4, fig.h * z), ini = (a, o, p) => o + Math.floor((a - o) / p) * p;
  for (let yy = ini(y, y0, lh); yy < y + h; yy += lh) for (let xx = ini(x, x0, lw); xx < x + w; xx += lw) ctx.drawImage(img, xx, yy, lw, lh);
}
/** <picture> da aba ia: { ext, partes: [{ nome, dados }], alvo } */
export function fundoParaXlsx(fig, ia) { const ext = (/^data:image\/(\w+)/.exec(fig.src) || [])[1] || 'png', nome = `imageFundo${ia + 1}.${ext}`; return { ia, ext, alvo: `../media/${nome}`, partes: [{ nome: 'xl/media/' + nome, dados: bytesDe(fig.src) }] }; }
