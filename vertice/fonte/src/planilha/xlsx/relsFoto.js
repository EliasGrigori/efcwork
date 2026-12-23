/* Vértice Docs v0.6.232 — os alvos (xl/media/...) das imagens em célula, na ordem do richValueRel.xml */
import { atributos } from './xml.js';
export async function lerRichRels(zip) {
  const x = (await zip.texto('xl/richData/richValueRel.xml')) || '', r = (await zip.texto('xl/richData/_rels/richValueRel.xml.rels')) || '', mapa = new Map();
  for (const m of r.matchAll(/<Relationship\b([^>]*)>/g)) { const a = atributos(m[1]); let t = String(a.Target || ''); if (t.startsWith('/')) t = t.slice(1); else { const p = ['xl', 'richData']; for (const q of t.split('/')) { if (q === '..') p.pop(); else if (q !== '.') p.push(q); } t = p.join('/'); } if (a.TargetMode !== 'External') mapa.set(a.Id, t); }
  return [...x.matchAll(/<(?:\w+:)?rel\b([^>]*)>/g)].map((m) => mapa.get(atributos(m[1])['r:id']) || null);
}
