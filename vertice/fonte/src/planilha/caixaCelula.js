/* Vértice Docs · Planilha (v0.6.333): a Caixa de Seleção do Excel 365, que mora na célula (Inserir › Caixa de Seleção).
   A célula guarda VERDADEIRO ou FALSO e o estilo ganha ck; a grade, o papel e o PDF desenham a caixinha no lugar do texto.
   Conta pura, sem tela: o desenho da grade recebe o ctx. */
import { Lote, mudarEstilo, filtrada, passosLimparConteudo } from './operacoes.js';
import { estiloDe, celOuHerdada } from './modelo.js';
import { chave, MAX_COL, MAX_LIN } from './ref.js';

const MUITAS = 20000;
const area = (f) => (f.l2 - f.l1 + 1) * (f.c2 - f.c1 + 1);
function* celulas(f) { for (let l = f.l1; l <= Math.min(f.l2, MAX_LIN - 1); l++) for (let k = f.c1; k <= Math.min(f.c2, MAX_COL - 1); k++) yield [l, k]; }
export const temCaixa = (c, aba, l, k) => { const cel = aba.cel[chave(l, k)]; return !!estiloDe(c, celOuHerdada(aba, l, k, cel)).ck; };
/** A caixa da célula: { v: marcada, conta: vem de uma fórmula, vazia } ou null (sem caixa, ou com outro valor escrito). */
export function caixaEm(c, abaId, motor, l, k) {
  const aba = c.abas[abaId]; if (!temCaixa(c, aba, l, k)) return null;
  const cel = aba.cel[chave(l, k)], v = motor ? motor.valor(abaId, l, k) : cel && cel.v; if (v != null && typeof v !== 'boolean') return null;
  return { v: v === true, conta: !!(cel && cel.f != null) || (v != null && !(cel && cel.v !== undefined)), vazia: v == null };
}
/** Inserir › Caixa de Seleção: as vazias ganham FALSO; as que já têm valor ficam com ele (só VERDADEIRO e FALSO viram caixinha). */
export function inserirCaixas(c, abaId, faixas) {
  const n = faixas.reduce((a, f) => a + area(f), 0); if (n > MUITAS) return { erro: `Escolha até ${MUITAS.toLocaleString('pt-BR')} células de cada vez.` };
  const lote = mudarEstilo(c, abaId, faixas, (e) => ({ ...e, ck: true })), aba = c.abas[abaId], some = filtrada(aba); let texto = 0;
  for (const f of faixas) for (const [l, k] of celulas(f)) { if (some(l)) continue; const ch = chave(l, k), cel = lote.pegar(abaId, ch) || {}; if (cel.f != null) continue; if (cel.v === undefined || cel.v === '') lote.por(abaId, ch, { ...cel, v: false }); else if (typeof cel.v !== 'boolean') texto++; }
  return { lote, texto };
}
/** Espaço ou clique: se todas estão marcadas, desmarca; senão marca todas. null = não há caixa que mude aqui. */
export function alternarCaixas(c, abaId, motor, faixas) {
  const aba = c.abas[abaId], some = filtrada(aba), alvo = []; let contas = 0;
  for (const f of faixas) { if (area(f) > MUITAS) { for (const ch of Object.keys(aba.cel)) { const m = /^([A-Z]+)(\d+)$/.exec(ch); if (!m) continue; const l = +m[2] - 1, k = [...m[1]].reduce((a, q) => a * 26 + q.charCodeAt(0) - 64, 0) - 1; if (l >= f.l1 && l <= f.l2 && k >= f.c1 && k <= f.c2) por(l, k); } } else for (const [l, k] of celulas(f)) por(l, k); }
  function por(l, k) { if (some(l)) return; const q = caixaEm(c, abaId, motor, l, k); if (!q) return; if (q.conta) { contas++; return; } alvo.push([l, k, q.v]); }
  if (!alvo.length) return contas ? { contas } : null;
  const v = !alvo.every((a) => a[2]), lote = new Lote(c); for (const [l, k] of alvo) { const ch = chave(l, k); lote.por(abaId, ch, { ...(aba.cel[ch] || {}), v }); }
  return { lote, v, n: alvo.length };
}
/** Delete, como no Excel: com alguma marcada, desmarca; com todas desmarcadas, tira as caixas. undefined = aqui não há caixa. */
export function apagarCaixas(c, abaId, faixas) {
  const aba = c.abas[abaId], some = filtrada(aba), com = []; let marcada = false;
  if (!c.estilos.some((e) => e && e.ck)) return undefined;
  for (const f of faixas) { if (area(f) > MUITAS) return undefined; for (const [l, k] of celulas(f)) { if (some(l) || !temCaixa(c, aba, l, k)) continue; const cel = aba.cel[chave(l, k)]; com.push([l, k]); if (cel && cel.f == null && cel.v === true) marcada = true; } }
  if (!com.length) return undefined;
  const it = passosLimparConteudo(c, abaId, faixas); let r = it.next(); while (!r.done) r = it.next(); const lote = r.value;
  for (const [l, k] of com) {
    const ch = chave(l, k), cel = lote.pegar(abaId, ch) || {};
    if (marcada) { const era = aba.cel[ch]; lote.por(abaId, ch, { ...cel, ...(era && typeof era.v === 'boolean' && era.f == null ? { v: false } : era && era.f == null && era.v === undefined ? {} : { v: false }) }); continue; }
    const { ck, ...e } = estiloDe({ estilos: lote.estilos }, cel), s = lote.estilo(e), nc = { ...cel }; if (s) nc.s = s; else delete nc.s; lote.por(abaId, ch, nc);
  }
  return { lote, marcada };
}
/* ---------- desenho ---------- */
/** O quadradinho dentro da célula (x, y, w, h e o tamanho da letra, tudo na mesma medida). */
export function lugarDaCaixa({ x, y, w, h, tam, al, av, pad = 3, ind = 0 }) {
  const s = Math.max(3, Math.min(tam * 1.02, h - pad * 0.6, w - pad * 0.6)), p = pad + (ind > 0 && al !== 'c' ? ind : 0);
  const cx = al === 'e' ? x + p : al === 'd' ? x + w - p - s : x + (w - s) / 2, cy = av === 't' ? y + pad : av === 'm' || av === 'c' ? y + (h - s) / 2 : y + h - s - Math.max(pad * 0.7, (Math.min(h, tam * 1.5) - s) / 2);
  return { x: cx, y: Math.max(y, cy), s };
}
const CERTO = [[0.24, 0.52], [0.43, 0.71], [0.77, 0.32]];
export function desenharCaixa(ctx, { x, y, s }, v, cor, fundo, fraca = false) {
  const r = s * 0.2, w = Math.max(1, s * 0.09); ctx.save(); if (fraca) ctx.globalAlpha = 0.4;
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x + w / 2, y + w / 2, s - w, s - w, r) : ctx.rect(x + w / 2, y + w / 2, s - w, s - w);
  if (v) { ctx.fillStyle = cor; ctx.fill(); } ctx.strokeStyle = cor; ctx.lineWidth = w; ctx.stroke();
  if (v) { ctx.beginPath(); CERTO.forEach(([a, b], i) => (i ? ctx.lineTo(x + a * s, y + b * s) : ctx.moveTo(x + a * s, y + b * s))); ctx.strokeStyle = fundo; ctx.lineWidth = Math.max(1, s * 0.13); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
}
export const svgDaCaixa = (v, cor = '#000000', fundo = '#ffffff') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><rect x="5" y="5" width="90" height="90" rx="20" fill="${v ? cor : 'none'}" stroke="${cor}" stroke-width="9"/>${v ? `<path d="M${CERTO.map(([a, b]) => a * 100 + ' ' + b * 100).join('L')}" fill="none" stroke="${fundo}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round"/>` : ''}</svg>`;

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
