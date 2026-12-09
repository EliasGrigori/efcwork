/* Vértice Docs · Documento (v0.6.169, 0.8.1a): o que vem de um Word em chinês ou japonês aparece como lá, só para ver (sem botões,
   como o Word em português, que esconde esses comandos): Guia Fonético (w:ruby: o texto pequeno em cima) e Circundar Caracteres
   (o campo EQ \o\ac(○,字): o caractere dentro do círculo, quadrado, triângulo ou losango). O XML volta igual ao salvar. */
const textoDe = (xml) => [...String(xml || '').matchAll(/<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>/g)].map((m) => m[1]).join('');
const ent = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');

/** o Guia Fonético: { base, guia, pt } ou null */
export function lerRuby(bruto) {
  const m = /<w:ruby>([\s\S]*?)<\/w:ruby>/.exec(bruto || '');
  if (!m) return null;
  const hps = Number((/<w:hps w:val="(\d+)"/.exec(m[1]) || [])[1] || 0) / 2;
  return { base: ent(textoDe((/<w:rubyBase>([\s\S]*?)<\/w:rubyBase>/.exec(m[1]) || [])[1])), guia: ent(textoDe((/<w:rt>([\s\S]*?)<\/w:rt>/.exec(m[1]) || [])[1])), pt: hps || null };
}
/** Circundar Caracteres (campo EQ \o): { forma, texto } ou null */
export function lerCircundar(bruto) {
  const i = /<w:instrText\b[^>]*>([^<]*)<\/w:instrText>/.exec(bruto || '');
  const m = i && /^\s*eq\s+\\o\s*(?:\\a[cdl]\s*)?\(\s*([^,]+?)\s*,\s*([^)]+?)\s*\)\s*$/i.exec(ent(i[1]));
  return m ? { forma: m[1], texto: m[2] } : null;
}
export const ehAsia = (bruto) => /<w:ruby>/.test(bruto || '') || !!lerCircundar(bruto);
export function elementoAsia(doc, bruto) {
  const r = lerRuby(bruto);
  if (r) {
    const e = doc.createElement('ruby'); e.className = 'dc-ruby'; e.setAttribute('data-guia', r.guia);
    e.append(r.base);
    const rt = doc.createElement('rt'); rt.textContent = r.guia; if (r.pt) rt.style.fontSize = r.pt + 'pt';
    e.appendChild(rt);
    return e;
  }
  const c = lerCircundar(bruto);
  if (!c) return null;
  const e = doc.createElement('span'); e.className = 'dc-circundar'; e.setAttribute('data-forma', c.forma);
  e.style.cssText = 'display:inline-grid;place-items:center;vertical-align:middle;line-height:1';
  const f = doc.createElement('span'); f.textContent = c.forma; f.style.cssText = 'grid-area:1/1;font-size:1.45em;line-height:1';
  const t = doc.createElement('span'); t.textContent = c.texto; t.style.cssText = 'grid-area:1/1;font-size:.7em;line-height:1';
  e.append(f, t);
  return e;
}
